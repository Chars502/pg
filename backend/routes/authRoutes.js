// authRoutes.js
const express = require('express');
const router = express.Router();
const { login } = require('../controllers/authController');
const verificarToken = require('../middlewares/authMiddleware');

// Solo login aquí
router.post('/login', login);

module.exports = router;
