const pool = require('../db/connection');

const obtenerVacunas = async (req, res) => {
  try {
    const [vacunas] = await pool.query(`
      SELECT 
        id_vacunas, 
        nombre_vacuna, 
        descripcion,
        requiere_proxima_dosis, 
        dosis_vida_total, 
        dosis_anuales_recomendadas
      FROM vacunas
    `);
    res.json(vacunas);
  } catch (error) {
    console.error('Error al obtener vacunas', error);
    res.status(500).json({ mensaje: 'Error al obtener vacunas' });
  }
};



// 👉 Crear nueva vacuna
const crearVacuna = async (req, res) => {
  const { nombre_vacuna, descripcion, requiere_proxima_dosis, dosis_vida_total, dosis_anuales_recomendadas } = req.body;

  try {
    const [resultado] = await pool.query(
      `INSERT INTO vacunas 
      (nombre_vacuna, descripcion, requiere_proxima_dosis, dosis_vida_total, dosis_anuales_recomendadas)
      VALUES (?, ?, ?, ?, ?)`,
      [nombre_vacuna, descripcion, requiere_proxima_dosis, dosis_vida_total, dosis_anuales_recomendadas]
    );

    res.status(201).json({
      mensaje: 'Vacuna registrada correctamente',
      id_vacuna: resultado.insertId
    });
  } catch (error) {
    console.error('Error al registrar vacuna:', error);
    res.status(500).json({ mensaje: 'Error al registrar vacuna', error });
  }
};

// 🔁 ACTUALIZAR VACUNA
const actualizarVacuna = async (req, res) => {
  const { id } = req.params;
  const {
    nombre_vacuna,
    descripcion,
    requiere_proxima_dosis,
    dosis_vida_total,
    dosis_anuales_recomendadas,
  } = req.body;

  try {
    const [resultado] = await pool.query(
      `UPDATE vacunas SET
        nombre_vacuna = ?,
        descripcion = ?,
        requiere_proxima_dosis = ?,
        dosis_vida_total = ?,
        dosis_anuales_recomendadas = ?
      WHERE id_vacunas = ?`,
      [
        nombre_vacuna,
        descripcion,
        requiere_proxima_dosis ? 1 : 0,
        dosis_vida_total,
        dosis_anuales_recomendadas,
        id
      ]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ mensaje: 'Vacuna no encontrada' });
    }

    res.status(200).json({ mensaje: 'Vacuna actualizada correctamente' });
  } catch (error) {
    console.error('Error al actualizar vacuna:', error);
    res.status(500).json({ mensaje: 'Error en el servidor' });
  }
};


module.exports = {
  obtenerVacunas,
  crearVacuna,
  actualizarVacuna,
};
