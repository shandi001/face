const express = require('express');
const { register, confirmSave, getStudents } = require('../controllers/userController');
const router = express.Router();

router.post('/confirm-save', confirmSave);
router.get('/students', getStudents);

module.exports = router;
