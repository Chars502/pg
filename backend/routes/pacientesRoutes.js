const express = require('express');
const router = express.Router();
const { registrarPaciente, obtenerHistorialPaciente, obtenerDepartamentos, obtenerMunicipiosPorDepartamento, obtenerSugerencias,
actualizarPaciente } = require('../controllers/pacientesController');
const pool = require('../db/connection');

// POST: Registrar paciente + historial clínico
router.post('/registrar', registrarPaciente);
router.get('/historial/:criterio', obtenerHistorialPaciente);
router.get('/departamentos', obtenerDepartamentos);
router.get('/municipios/:id_departamento', obtenerMunicipiosPorDepartamento);
router.get('/sugerencias/:texto', obtenerSugerencias);
router.put('/:dpi', actualizarPaciente);


// GET: Obtener lista de pacientes (para formulario de vacunación)
router.get('/', async (req, res) => {
  try {
    const [pacientes] = await pool.query('SELECT id_pacientes, nombre, dpi FROM pacientes');
    res.json(pacientes);
  } catch (error) {
    console.error('❌ Error al obtener pacientes:', error);
    res.status(500).json({ mensaje: 'Error al cargar pacientes' });
  }
});
router.get('/areas-sectores', async (req, res) => {
  try {
    const [areas] = await pool.query(`
      SELECT DISTINCT area_sector 
      FROM pacientes 
      WHERE area_sector IS NOT NULL AND area_sector <> ''
    `);
    res.json(areas);
  } catch (error) {
    console.error('❌ Error al obtener áreas/sectores:', error);
    res.status(500).json({ mensaje: 'Error al obtener áreas/sectores' });
  }
});

module.exports = router;
