const pool = require('../db/connection');
const moment = require('moment-timezone');
const zonaHoraria = 'America/Guatemala';

// ✅ Calcular la siguiente dosis
const calcularDosisProxima = (actual) => {
  switch (actual.toLowerCase()) {
    case "1ra": return "2da";
    case "2da": return "3ra";
    case "3ra": return "Refuerzo";
    default: return "Finalizado";
  }
};

// ✅ Obtener dosis aplicadas y última fecha
const obtenerCantidadDosis = async (req, res) => {
  const { id_paciente, id_vacuna } = req.params;

  try {
    const [resultado] = await pool.query(
      `SELECT dosis, fecha_proxima, fecha_aplicacion
       FROM registro_vacunacion
       WHERE id_pacientes = ? AND id_vacunas = ?
       ORDER BY fecha_aplicacion ASC`,
      [id_paciente, id_vacuna]
    );

    const dosis_aplicadas = resultado.map(r => r.dosis);
    const cantidad_dosis = resultado.length;

    const ultima_fecha_proxima = resultado
      .map(r => r.fecha_proxima)
      .filter(f => f !== null)
      .sort()
      .pop() || null;

    res.json({ cantidad_dosis, dosis_aplicadas, ultima_fecha_proxima });
  } catch (error) {
    console.error("❌ Error al obtener cantidad de dosis:", error);
    res.status(500).json({ mensaje: "Error al obtener la cantidad de dosis" });
  }
};

// ✅ Registrar vacunación con validaciones completas
const registrarVacunacion = async (req, res) => {
  try {
    const {
      id_pacientes,
      id_vacunas,
      dosis,
      id_usuario,
      fecha_aplicacion,
      fecha_proxima,
      lugar_vacunacion,
      observaciones,
      responsable
    } = req.body;

    if (!id_usuario) {
      return res.status(400).json({ mensaje: 'ID de usuario no proporcionado' });
    }

    // Obtener info de la vacuna
    const [vacunaData] = await pool.query(`SELECT * FROM vacunas WHERE id_vacunas = ?`, [id_vacunas]);
    if (vacunaData.length === 0) {
      return res.status(404).json({ mensaje: 'Vacuna no encontrada' });
    }
    const vacuna = vacunaData[0];
    const nombreVacuna = vacuna.nombre_vacuna.toLowerCase();
    const isInfluenza = nombreVacuna.includes("influenza");
    const isCovid = nombreVacuna.includes("covid");

    // ✅ Validar límite anual solo para Influenza
    if (isInfluenza && vacuna.dosis_anuales_recomendadas > 0) {
      const [dosisAnuales] = await pool.query(`
        SELECT COUNT(*) AS total FROM registro_vacunacion
        WHERE id_pacientes = ? AND id_vacunas = ? AND YEAR(fecha_aplicacion) = YEAR(?)
      `, [id_pacientes, id_vacunas, fecha_aplicacion]);

      if (dosisAnuales[0].total >= vacuna.dosis_anuales_recomendadas) {
        return res.status(400).json({ mensaje: 'Ya se aplicaron todas las dosis permitidas este año para esta vacuna.' });
      }
    }

    // ✅ Validar si ya existe la misma dosis
    const [verificacion] = await pool.query(`
      SELECT * FROM registro_vacunacion
      WHERE id_pacientes = ? AND id_vacunas = ? AND dosis = ?
    `, [id_pacientes, id_vacunas, dosis]);

    if (verificacion.length > 0) {
      return res.status(400).json({ mensaje: `La dosis ${dosis} ya fue registrada para esta vacuna.` });
    }

    // ✅ Validar fecha_proxima si aplica (vacunas múltiples dosis)
    if (vacuna.requiere_proxima_dosis === 1) {
      const [ultima] = await pool.query(`
        SELECT fecha_proxima FROM registro_vacunacion
        WHERE id_pacientes = ? AND id_vacunas = ?
        ORDER BY fecha_aplicacion DESC LIMIT 1
      `, [id_pacientes, id_vacunas]);

      const ultimaFecha = ultima[0]?.fecha_proxima;
      const requiereProxima = vacuna.requiere_proxima_dosis === 1;
if (requiereProxima && ultimaFecha) {
  const hoy = moment.tz(fecha_aplicacion, zonaHoraria).toDate();
  const proximaFecha = moment.tz(ultimaFecha, zonaHoraria).toDate();
  if (hoy < proximaFecha) {
    return res.status(400).json({ mensaje: `No se puede aplicar esta dosis antes del ${proximaFecha.toISOString().split('T')[0]}.` });
  }
}

    }

    const dosis_proxima = calcularDosisProxima(dosis);

    // ✅ Guardar en la base de datos
    await pool.query(`
      INSERT INTO registro_vacunacion
      (id_pacientes, id_vacunas, dosis, id_usuario, fecha_aplicacion, fecha_proxima, lugar_vacunacion, observaciones, responsable, dosis_proxima)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      id_pacientes,
      id_vacunas,
      dosis,
      id_usuario,
      fecha_aplicacion,
      fecha_proxima || null,
      lugar_vacunacion,
      observaciones,
      responsable,
      dosis_proxima
    ]);

    res.status(200).json({ mensaje: 'Vacunación registrada correctamente' });

  } catch (error) {
    console.error('❌ Error al registrar vacunación:', error);
    res.status(500).json({ mensaje: 'Error al registrar la vacunación' });
  }
};

// ✅ Obtener próximas dosis futuras
// ✅ Ver próximas dosis incluyendo fechas pasadas
const obtenerProximasDosis = async (req, res) => {
  try {
    const [registros] = await pool.query(`
      SELECT 
        p.nombre,
        p.telefono,
        p.direccion,
        v.nombre_vacuna AS vacuna,
        rv.fecha_proxima,
        rv.dosis_proxima,
        rv.dosis,
        rv.id_pacientes,
        rv.id_vacunas
      FROM registro_vacunacion rv
      JOIN pacientes p ON p.id_pacientes = rv.id_pacientes
      JOIN vacunas v ON v.id_vacunas = rv.id_vacunas
      WHERE rv.fecha_proxima IS NOT NULL
      ORDER BY rv.fecha_proxima ASC
    `);

    const resultados = [];

    for (const r of registros) {
      const [verificacion] = await pool.query(`
        SELECT * FROM registro_vacunacion
        WHERE id_pacientes = ? AND id_vacunas = ? AND dosis = ?
      `, [r.id_pacientes, r.id_vacunas, r.dosis_proxima]);

      resultados.push({
        nombre: r.nombre,
        telefono: r.telefono,
        direccion: r.direccion,
        vacuna: r.vacuna,
        fecha_proxima: r.fecha_proxima,
        dosis_proxima: r.dosis_proxima,
        aplicada: verificacion.length > 0 // ✅ true si ya fue aplicada
      });
    }

    res.json(resultados);
  } catch (error) {
    console.error("❌ Error al obtener próximas dosis:", error);
    res.status(500).json({ mensaje: "Error al obtener próximas dosis" });
  }
};


module.exports = {
  registrarVacunacion,
  obtenerCantidadDosis,
  obtenerProximasDosis
};
