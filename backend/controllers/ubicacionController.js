const pool = require('../db/connection');

const obtenerDepartamentos = async (req, res) => {
  try {
    const [result] = await pool.query('SELECT * FROM departamentos');
    res.json(result);
  } catch (error) {
    console.error('Error al obtener departamentos:', error);
    res.status(500).json({ mensaje: 'Error en el servidor' });
  }
};

const obtenerMunicipiosPorDepartamento = async (req, res) => {
  const { id_departamento } = req.params;
  try {
    const [result] = await pool.query('SELECT * FROM municipios WHERE id_departamento = ?', [id_departamento]);
    res.json(result);
  } catch (error) {
    console.error('Error al obtener municipios:', error);
    res.status(500).json({ mensaje: 'Error en el servidor' });
  }
};

module.exports = { obtenerDepartamentos, obtenerMunicipiosPorDepartamento };
