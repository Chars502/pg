const express = require('express');
const router = express.Router();
const verificarToken = require('../middlewares/authMiddleware');
const verificarRolAdmin = require('../middlewares/verificarRolAdmin');
const {
  obtenerVacunas,
  crearVacuna,
  actualizarVacuna // <-- 💡 Agregado
} = require('../controllers/vacunasController');

// Obtener todas las vacunas (acceso público si deseas)
router.get('/', obtenerVacunas);

// Crear nueva vacuna (solo ADMIN)
router.post('/vacunas', verificarToken, verificarRolAdmin, crearVacuna);

// 🔄 Editar vacuna existente (solo ADMIN)
router.put('/vacunas/:id', verificarToken, verificarRolAdmin, actualizarVacuna); // <-- ✅ Nuevo

module.exports = router;
