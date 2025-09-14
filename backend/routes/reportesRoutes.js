const express = require('express');
const router = express.Router();
const {
  obtenerReportes,
  exportarExcel,
  exportarPDF,
  obtenerSectores ,
  obtenerVacunasPorFecha,
  obtenerDosisPorVacuna,
  obtenerVacunadosPorSector
} = require('../controllers/reportesController');

router.get('/reportes', obtenerReportes);
router.get('/reportes/exportar/excel', exportarExcel);
router.get('/reportes/exportar/pdf', exportarPDF); // ✅ Aquí estaba el error
router.get('/reportes/sectores', obtenerSectores); // ✅ nueva ruta

router.get('/vacunas-por-fecha', obtenerVacunasPorFecha);     // agrupacion=diaria o mensual
router.get('/dosis-por-vacuna', obtenerDosisPorVacuna);
router.get('/vacunados-por-sector', obtenerVacunadosPorSector);

module.exports = router;
