const db = require('../config/database');
const generateToken = require('../utils/generateToken');


exports.faceLogin = async (req, res) => {
    try {
        const { email } = req.body;

        // 1️⃣ Cari user berdasarkan email
        const snapshot = await db
            .collection('users')
            .where('email', '==', email)
            .limit(1)
            .get();

        if (snapshot.empty) {
            return res.status(404).json({ message: "User tidak ditemukan" });
        }

        const userDoc = snapshot.docs[0];
        const user = userDoc.data();

        // 2️⃣ Generate token (pakai util kamu)
        const token = generateToken({
            id: userDoc.id,
            role: user.role,
            email: user.email
        });

        // 3️⃣ Simpan login log
        await db.collection('login_logs').add({
            user_id: userDoc.id,
            email: user.email,
            role: user.role,
            login_method: "face",
            created_at: new Date()
        });

        res.json({
            message: "Login berhasil",
            token
        });

    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({ message: "Login gagal" });
    }
};
