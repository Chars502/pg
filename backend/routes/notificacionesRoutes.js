const express = require('express');
const router = express.Router();
const enviarNotificaciones = require('../notificaciones/notificacionesCron');

router.get('/enviar-notificaciones', enviarNotificaciones);

module.exports = router;
