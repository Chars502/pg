const express = require('express');
const router = express.Router();
const { obtenerDepartamentos, obtenerMunicipiosPorDepartamento } = require('../controllers/ubicacionController');

router.get('/departamentos', obtenerDepartamentos);
router.get('/municipios/:id_departamento', obtenerMunicipiosPorDepartamento);

module.exports = router;
