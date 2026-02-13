const express = require('express');
const router = express.Router();
const faceRegisterController = require('../controllers/faceRegisterController');
const faceLoginController = require('../controllers/faceLoginController');
const { protect, authorize } = require('../middlewares/authMiddleware');

// Face registration & recognition
router.post('/register', faceRegisterController.registerFace);
router.post('/recognize', faceRegisterController.recognizeFace);
router.post('/login', faceLoginController.faceLogin);

// Profile (login required)
router.get('/profile', protect, (req, res) => {
    res.json({
        message: 'Akses berhasil',
        user: req.user
    });
});



module.exports = router;
