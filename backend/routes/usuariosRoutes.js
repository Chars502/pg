const express = require('express');
const router = express.Router();
const verificarToken = require('../middlewares/authMiddleware');
const {
  obtenerUsuarios,
  actualizarEstadoUsuario,
  crearUsuario,
  obtenerRoles,
  actualizarUsuario
} = require('../controllers/usuarioController');

// Obtener todos los usuarios
router.get('/usuarios', verificarToken, obtenerUsuarios);

// Crear nuevo usuario
router.post('/usuarios', verificarToken, crearUsuario);

// Cambiar estado
router.put('/usuarios/:id/estado', verificarToken, actualizarEstadoUsuario);

// Obtener roles
router.get('/roles', verificarToken, obtenerRoles);

//Actualizar datos de usuario
router.put('/usuarios/:id', verificarToken,  actualizarUsuario);


module.exports = router;
