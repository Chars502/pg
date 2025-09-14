const pool = require('../db/connection');
const bcrypt = require('bcrypt');

// Obtener todos los usuarios con nombre del rol
const obtenerUsuarios = async (req, res) => {
  try {
    const [usuarios] = await pool.query(`
      SELECT 
        u.id_usuario, u.nombre, u.correo, u.cargo, r.nombre_rol AS rol, u.estado
      FROM 
        usuario u
      INNER JOIN 
        roles r ON u.id_rol = r.id_rol
    `);
    res.json(usuarios);
  } catch (error) {
    console.error('Error al obtener usuarios:', error);
    res.status(500).json({ mensaje: 'Error al obtener usuarios' });
  }
};

// Crear nuevo usuario
const crearUsuario = async (req, res) => {
  const { nombre, correo, password, cargo, id_rol } = req.body;

  try {
    // Validar que no se repita el correo
    const [existe] = await pool.query('SELECT * FROM usuario WHERE correo = ?', [correo]);
    if (existe.length > 0) {
      return res.status(400).json({ mensaje: 'Ya existe un usuario con este correo' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const [resultado] = await pool.query(
      'INSERT INTO usuario (nombre, correo, password, cargo, id_rol, estado) VALUES (?, ?, ?, ?, ?, 1)',
      [nombre, correo, hashedPassword, cargo, id_rol]
    );

    res.status(201).json({ mensaje: 'Usuario creado exitosamente', id: resultado.insertId });
  } catch (error) {
    console.error('Error al crear usuario:', error);
    res.status(500).json({ mensaje: 'Error al crear usuario', error });
  }
};

// Cambiar estado (habilitar/deshabilitar)
const actualizarEstadoUsuario = async (req, res) => {
  const { id } = req.params;
  const { estado } = req.body;

  try {
    const [result] = await pool.query(
      'UPDATE usuario SET estado = ? WHERE id_usuario = ?',
      [estado, id]
    );
    res.status(200).json({ mensaje: 'Estado actualizado correctamente' });
  } catch (error) {
    console.error('Error al actualizar estado:', error);
    res.status(500).json({ mensaje: 'Error al actualizar el estado', error });
  }
};

// Obtener lista de roles
const obtenerRoles = async (req, res) => {
  try {
    const [roles] = await pool.query('SELECT id_rol, nombre_rol FROM roles');
    res.json(roles);
  } catch (error) {
    console.error('Error al obtener roles:', error);
    res.status(500).json({ mensaje: 'Error al obtener roles', error });
  }
};


// Actualizar usuario
const actualizarUsuario = async (req, res) => {
  const id = req.params.id;
  const { nombre, correo, password, id_rol, cargo } = req.body;

  try {
    let hashedPassword = null;

    // Si se envió una nueva contraseña, encriptarla
    if (password && password.trim() !== '') {
      const salt = await bcrypt.genSalt(10);
      hashedPassword = await bcrypt.hash(password, salt);
    }

    const camposActualizar = {
      nombre,
      correo,
      id_rol,
      cargo,
    };

    if (hashedPassword) {
      camposActualizar.password = hashedPassword;
    }

    await pool.query('UPDATE usuario SET ? WHERE id_usuario = ?', [camposActualizar, id]);

    res.status(200).json({ mensaje: 'Usuario actualizado correctamente' });
  } catch (error) {
    console.error('Error al actualizar usuario:', error);
    res.status(500).json({ mensaje: 'Error al actualizar usuario' });
  }
};


module.exports = {
  obtenerUsuarios,
  actualizarEstadoUsuario,
  crearUsuario,
  obtenerRoles,
  actualizarUsuario,
};
