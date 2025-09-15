// backend/server.js

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const cron = require('node-cron');
const moment = require('moment-timezone');

dotenv.config();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Rutas
const authRoutes = require('./routes/authRoutes');
const usuariosRoutes = require('./routes/usuariosRoutes');
const vacunasRoutes = require('./routes/vacunasRoutes');
const pacientesRoutes = require('./routes/pacientesRoutes');
const vacunacionRoutes = require('./routes/vacunacionRoutes');
const reportesRoutes = require('./routes/reportesRoutes');
const notificacionesRoutes = require('./routes/notificacionesRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/vacunas', vacunasRoutes);
app.use('/api/pacientes', pacientesRoutes);
app.use('/api/vacunacion', vacunacionRoutes);
app.use('/api/reportes', reportesRoutes);
app.use('/api/notificaciones', notificacionesRoutes);

// Notificaciones automáticas con node-cron
const enviarNotificacionesWhatsApp = require('./notificaciones/notificacionesCron');

// Programar tarea a las 7:00 AM hora de Guatemala
cron.schedule('0 7 * * *', async () => {
  console.log(`⏰ Ejecutando tarea programada: ${moment().tz("America/Guatemala").format('YYYY-MM-DD HH:mm:ss')}`);
  await enviarNotificacionesWhatsApp();
}, {
  timezone: 'America/Guatemala'
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`✅ Servidor backend corriendo en el puerto ${PORT}`);
});
