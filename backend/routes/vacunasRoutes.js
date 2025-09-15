// backend/routes/vacunasRoutes.js

const express = require('express');
const router = express.Router();
const verificarToken = require('../middlewares/authMiddleware');
const verificarRolAdmin = require('../middlewares/verificarRolAdmin');
const {
  obtenerVacunas,
  crearVacuna,
  actualizarVacuna
} = require('../controllers/vacunasController');

// ✅ Obtener todas las vacunas (público o con token si lo deseas)
router.get('/', obtenerVacunas);

// ✅ Crear nueva vacuna (solo ADMIN)
router.post('/', verificarToken, verificarRolAdmin, crearVacuna);

// ✅ Editar vacuna existente (solo ADMIN)
router.put('/:id', verificarToken, verificarRolAdmin, actualizarVacuna);

module.exports = router;
