const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { checkLiveness } = require('../controllers/livenessController');

console.log("Liveness routes loaded");

// Endpoint untuk Liveness Check
router.post('/', protect, checkLiveness);

module.exports = router;
