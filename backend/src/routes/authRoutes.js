const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware'); // hanya protect
const authorize = require('../middlewares/authorize');         // role check
const db = require('../config/database');
const authController = require('../controllers/authController');
const { Parser } = require('json2csv');
router.post('/refresh', authController.refreshToken);
router.post('/logout', authController.logout);




router.post('/register', authController.registerUser);
router.post('/login', authController.loginWithPassword);
router.post('/login-face', authController.loginWithFace);

router.get('/profile', protect, async (req, res) => {
  try {
    const userDoc = await db.collection('users').doc(req.user.userId).get();

    if (!userDoc.exists) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }

    const userData = userDoc.data();

    res.json({
      message: "Access granted",
      user: {
        id: userDoc.id,
        name: userData.name,
        email: userData.email,
        role: userData.role
      }
    });

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});


// ========== Students (Teacher Only) ==========
router.get('/students', protect, async (req, res) => {
  try {
    if (req.user.role !== 'teacher') return res.status(403).json({ message: "Access denied" });

    const snapshot = await db.collection('users').where('role', '==', 'student').get();
    const students = [];
    snapshot.forEach(doc => students.push({ id: doc.id, ...doc.data() }));

    res.json(students);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// ========== Survey submission ==========
router.post('/survey', protect, async (req, res) => {
  try {
    const { survey_data } = req.body;
    if (!survey_data) return res.status(400).json({ message: "Survey data required" });

    const surveyRef = await db.collection('surveys').add({
      userId: req.user.userId,
      email: req.user.email,
      survey_data,
      created_at: new Date()
    });

    res.status(201).json({ message: "Survey submitted", id: surveyRef.id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Survey submission failed" });
  }
});

router.get('/dashboard', protect, authorize('admin'), (req, res) => {
  res.json({ message: "Welcome Admin", data: "Ini data khusus admin" });
});


module.exports = router;
