const pool = require('../db/connection');
const bcrypt = require('bcrypt');
const jwt = require("jsonwebtoken");

const login = async (req, res) => {
  let { correo, contrasena } = req.body;

  try {
    const correoLimpio = correo.trim().toLowerCase();

    // 🔄 Obtener usuario + nombre del rol
    const [rows] = await pool.query(`
      SELECT u.*, r.nombre_rol
      FROM usuario u
      JOIN roles r ON u.id_rol = r.id_rol
      WHERE u.correo = ?
    `, [correoLimpio]);

    if (rows.length === 0) {
      return res.status(401).json({ mensaje: 'Correo no registrado' });
    }

    const usuario = rows[0];

    // ✅ Verificar si está deshabilitado
    if (usuario.estado === 0) {
      return res.status(403).json({ mensaje: 'Usuario deshabilitado. No puede iniciar sesión.' });
    }

    // 🔐 Verificar contraseña
    const esValida = await bcrypt.compare(contrasena, usuario.password);

    if (!esValida) {
      return res.status(401).json({ mensaje: 'Contraseña incorrecta' });
    }

    // 🔐 Generar token JWT
    const token = jwt.sign(
      {
        id: usuario.id_usuario,
        nombre: usuario.nombre,
        rol: usuario.nombre_rol,
        cargo: usuario.cargo
      },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    res.json({
      token,
      usuario: {
        id_usuario: usuario.id_usuario,
        nombre: usuario.nombre,
        rol: usuario.nombre_rol,
        correo: usuario.correo,
        cargo: usuario.cargo
      }
    });

  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ mensaje: 'Error al iniciar sesión' });
  }
};

module.exports = { login };
