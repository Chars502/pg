const express = require('express');
const router = express.Router();
const { registrarVacunacion,  obtenerCantidadDosis,  obtenerProximasDosis } = require('../controllers/vacunacionController');

router.post('/registrar', registrarVacunacion);
router.get('/dosis/:id_paciente/:id_vacuna', obtenerCantidadDosis);
router.get('/proximas', obtenerProximasDosis);

module.exports = router;
