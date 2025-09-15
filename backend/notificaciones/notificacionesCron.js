const pool = require('../db/connection');
const axios = require('axios');

const enviarNotificaciones = async (req, res) => {
  try {
    const [registros] = await pool.query(`
      SELECT 
        p.nombre, 
        p.telefono, 
        p.apikey_callmebot,
        rv.fecha_proxima,
        rv.dosis_proxima,
        v.nombre_vacuna
      FROM registro_vacunacion rv
      JOIN pacientes p ON rv.id_pacientes = p.id_pacientes
      JOIN vacunas v ON rv.id_vacunas = v.id_vacunas
      WHERE DATE(rv.fecha_proxima) = CURDATE() + INTERVAL 1 DAY
    `);

    for (const reg of registros) {
      if (!reg.apikey_callmebot || !reg.telefono) continue;

      const mensaje = `Hola ${reg.nombre}, recuerde que tiene una cita de vacunación (${reg.nombre_vacuna} - ${reg.dosis_proxima}) programada para mañana.`;

      const url = `https://api.callmebot.com/whatsapp.php?phone=${reg.telefono}&text=${encodeURIComponent(mensaje)}&apikey=${reg.apikey_callmebot}`;
          try {
        await axios.get(url);
        console.log(`✅ Mensaje enviado a ${reg.nombre}`);

        // Guardar en tabla notificaciones_enviadas
        await pool.query(`
          INSERT INTO notificaciones_enviadas (id_pacientes, telefono, mensaje)
          VALUES (?, ?, ?)
        `, [reg.id_pacientes, reg.telefono, mensaje]);

      } catch (errorEnvio) {
        console.error(`❌ Error al enviar mensaje a ${reg.nombre}:`, errorEnvio.message);
      }
    }

    console.log('✅ Notificaciones enviadas correctamente');
    if (res) res.status(200).json({ mensaje: 'Notificaciones enviadas' });
  } catch (error) {
    console.error('❌ Error al enviar notificaciones:', error);
    if (res) res.status(500).json({ mensaje: 'Error al enviar notificaciones' });
  }
};

module.exports = enviarNotificaciones;
