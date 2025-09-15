// backend/routes/reportesRoutes.js
const express = require('express');
const router = express.Router();
const {
  obtenerReportes,
  exportarExcel,
  exportarPDF,
  obtenerSectores,
  obtenerVacunasPorFecha,
  obtenerDosisPorVacuna,
  obtenerVacunadosPorSector
} = require('../controllers/reportesController');

// Estas rutas ya están bien si usas app.use('/api/reportes', reportesRoutes)
router.get('/', obtenerReportes);
router.get('/exportar/excel', exportarExcel);
router.get('/exportar/pdf', exportarPDF);
router.get('/sectores', obtenerSectores);

router.get('/vacunas-por-fecha', obtenerVacunasPorFecha);
router.get('/dosis-por-vacuna', obtenerDosisPorVacuna);
router.get('/vacunados-por-sector', obtenerVacunadosPorSector);


module.exports = router;
