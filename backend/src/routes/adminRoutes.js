const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware'); // hanya protect
const authorize = require('../middlewares/authorize');         // role check
const db = require('../config/database');
const { Parser } = require('json2csv');

// 🔹 GET LOGIN LOGS (ADMIN ONLY)
router.get(
  '/login-logs',
  protect,
  authorize('admin'),
  async (req, res) => {
    try {
      const snapshot = await db
        .collection('login_logs')
        .orderBy('created_at', 'desc')
        .limit(50)
        .get();

      const logs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      res.json(logs);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Server error" });
    }
  }
);


// 🔹 ADMIN DASHBOARD (ADMIN ONLY)
router.get(
  '/dashboard',
  protect,
  authorize('admin'),
  (req, res) => {
    res.json({
      message: "Welcome Admin",
      data: "Ini data khusus admin"
    });
  }
);

router.get(
    '/statistics',
    protect,
    authorize('admin'),
    async (req, res) => {
        try {
            // 1️⃣ Total Users
            const usersSnapshot = await db.collection('users').get();
            const totalUsers = usersSnapshot.size;

            // 2️⃣ Total Admin & Student
            let totalAdmin = 0;
            let totalStudent = 0;

            usersSnapshot.forEach(doc => {
                const role = doc.data().role;
                if (role === "admin") totalAdmin++;
                if (role === "student") totalStudent++;
            });

            // 3️⃣ Total Login Semua
            const loginSnapshot = await db.collection('login_logs').get();
            const totalLogins = loginSnapshot.size;

            // 4️⃣ Login Hari Ini
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            const todaySnapshot = await db
                .collection('login_logs')
                .where('created_at', '>=', today)
                .get();

            const todayLogins = todaySnapshot.size;

            res.json({
                totalUsers,
                totalAdmin,
                totalStudent,
                totalLogins,
                todayLogins
            });

        } catch (error) {
            console.error("Dashboard error:", error);
            res.status(500).json({ message: "Gagal mengambil statistik" });
        }
    }
);

router.get(
    '/statistics',
    protect,
    authorize('admin'),
    async (req, res) => {
        try {
            // 1️⃣ Total Users
            const usersSnapshot = await db.collection('users').get();
            const totalUsers = usersSnapshot.size;

            // 2️⃣ Total Admin & Student
            let totalAdmin = 0;
            let totalStudent = 0;

            usersSnapshot.forEach(doc => {
                const role = doc.data().role;
                if (role === "admin") totalAdmin++;
                if (role === "student") totalStudent++;
            });

            // 3️⃣ Total Login Semua
            const loginSnapshot = await db.collection('login_logs').get();
            const totalLogins = loginSnapshot.size;

            // 4️⃣ Login Hari Ini
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            const todaySnapshot = await db
                .collection('login_logs')
                .where('created_at', '>=', today)
                .get();

            const todayLogins = todaySnapshot.size;

            res.json({
                totalUsers,
                totalAdmin,
                totalStudent,
                totalLogins,
                todayLogins
            });

        } catch (error) {
            console.error("Dashboard error:", error);
            res.status(500).json({ message: "Gagal mengambil statistik" });
        }
    }
);
router.get(
    '/login-chart',
    protect,
    authorize('admin'),
    async (req, res) => {
        try {
            const today = new Date();
            const sevenDaysAgo = new Date();
            sevenDaysAgo.setDate(today.getDate() - 6);
            sevenDaysAgo.setHours(0, 0, 0, 0);

            // Ambil login 7 hari terakhir
            const snapshot = await db
                .collection('login_logs')
                .where('created_at', '>=', sevenDaysAgo)
                .get();

            // Siapkan array tanggal 7 hari terakhir
            const dateMap = {};

            for (let i = 0; i < 7; i++) {
                const d = new Date();
                d.setDate(today.getDate() - i);
                const dateKey = d.toISOString().split('T')[0];
                dateMap[dateKey] = 0;
            }

            // Hitung jumlah login per hari
            snapshot.forEach(doc => {
                const data = doc.data();
                const date = data.created_at.toDate
                    ? data.created_at.toDate()
                    : new Date(data.created_at);

                const dateKey = date.toISOString().split('T')[0];

                if (dateMap[dateKey] !== undefined) {
                    dateMap[dateKey]++;
                }
            });

            // Format untuk chart (urut dari lama ke baru)
            const chartData = Object.keys(dateMap)
                .sort()
                .map(date => ({
                    date,
                    total: dateMap[date]
                }));

            res.json(chartData);

        } catch (error) {
            console.error("Chart error:", error);
            res.status(500).json({ message: "Gagal mengambil data chart" });
        }
    }
);

router.get(
    '/login-chart-range',
    protect,
    authorize('admin'),
    async (req, res) => {
        try {
            const { start, end } = req.query;

            if (!start || !end) {
                return res.status(400).json({
                    message: "Parameter start dan end diperlukan"
                });
            }

            const startDate = new Date(start);
            const endDate = new Date(end);

            // Set end ke akhir hari
            endDate.setHours(23, 59, 59, 999);

            const snapshot = await db
                .collection('login_logs')
                .where('created_at', '>=', startDate)
                .where('created_at', '<=', endDate)
                .get();

            // Map tanggal
            const dateMap = {};

            let currentDate = new Date(startDate);

            while (currentDate <= endDate) {
                const dateKey = currentDate.toISOString().split('T')[0];
                dateMap[dateKey] = 0;
                currentDate.setDate(currentDate.getDate() + 1);
            }

            snapshot.forEach(doc => {
                const data = doc.data();
                const date = data.created_at.toDate
                    ? data.created_at.toDate()
                    : new Date(data.created_at);

                const dateKey = date.toISOString().split('T')[0];

                if (dateMap[dateKey] !== undefined) {
                    dateMap[dateKey]++;
                }
            });

            const chartData = Object.keys(dateMap)
                .sort()
                .map(date => ({
                    date,
                    total: dateMap[date]
                }));

            res.json(chartData);

        } catch (error) {
            console.error("Range chart error:", error);
            res.status(500).json({
                message: "Gagal mengambil data chart range"
            });
        }
    }
);

router.get(
    '/login-logs',
    protect,
    authorize('admin'),
    async (req, res) => {
        try {
            const limit = parseInt(req.query.limit) || 10;
            const lastCreatedAt = req.query.lastCreatedAt;

            let query = db
                .collection('login_logs')
                .orderBy('created_at', 'desc')
                .limit(limit);

            // Jika ada cursor (halaman berikutnya)
            if (lastCreatedAt) {
                query = query.startAfter(new Date(lastCreatedAt));
            }

            const snapshot = await query.get();

            const logs = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));

            // Ambil cursor terakhir
            const lastDoc = snapshot.docs[snapshot.docs.length - 1];
            const nextCursor = lastDoc
                ? lastDoc.data().created_at.toDate().toISOString()
                : null;

            res.json({
                logs,
                nextCursor
            });

        } catch (error) {
            console.error("Pagination error:", error);
            res.status(500).json({ message: "Gagal mengambil login logs" });
        }
    }
);

router.get(
    '/export-login-logs',
    protect,
    authorize('admin'),
    async (req, res) => {
        try {
            const { start, end } = req.query;

            let query = db.collection('login_logs').orderBy('created_at', 'desc');

            // Optional filter by date range
            if (start && end) {
                const startDate = new Date(start);
                const endDate = new Date(end);
                endDate.setHours(23, 59, 59, 999);

                query = query
                    .where('created_at', '>=', startDate)
                    .where('created_at', '<=', endDate);
            }

            const snapshot = await query.get();

            const logs = snapshot.docs.map(doc => {
                const data = doc.data();
                return {
                    id: doc.id,
                    email: data.email,
                    role: data.role,
                    login_method: data.login_method,
                    created_at: data.created_at.toDate
                        ? data.created_at.toDate().toISOString()
                        : new Date(data.created_at).toISOString()
                };
            });

            const fields = [
                'id',
                'email',
                'role',
                'login_method',
                'created_at'
            ];

            const parser = new Parser({ fields });
            const csv = parser.parse(logs);

            res.header('Content-Type', 'text/csv');
            res.attachment('login_logs.csv');
            res.send(csv);

        } catch (error) {
            console.error("Export error:", error);
            res.status(500).json({ message: "Gagal export login logs" });
        }
    }
);

module.exports = router;
