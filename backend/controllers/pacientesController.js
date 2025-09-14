const pool = require('../db/connection');

const obtenerDepartamentos = async (req, res) => {
  try {
    const [departamentos] = await pool.query('SELECT * FROM departamentos');
    res.json(departamentos);
  } catch (error) {
    console.error('Error al obtener departamentos:', error);
    res.status(500).json({ mensaje: 'Error al obtener departamentos' });
  }
};

const obtenerMunicipiosPorDepartamento = async (req, res) => {
  const { id_departamento } = req.params;
  try {
    const [municipios] = await pool.query('SELECT * FROM municipios WHERE id_departamento = ?', [id_departamento]);
    res.json(municipios);
  } catch (error) {
    console.error('Error al obtener municipios:', error);
    res.status(500).json({ mensaje: 'Error al obtener municipios' });
  }
};


// REGISTRAR PACIENTE + HISTORIAL CLÍNICO
const registrarPaciente = async (req, res) => {
  const {
    nombre, dpi, fecha_nac, edad, genero,
    direccion, area_sector, telefono,
    diagnosticos, alergias, enfermedades_cronicas, notas_adicionales,
    id_departamento, id_municipio
  } = req.body;

  const connection = await pool.getConnection();

  // 🔠 Normalizar textos
  const normalizarTexto = (texto) => texto.trim().toUpperCase();
  const direccionNormalizada = normalizarTexto(direccion);
  const areaSectorNormalizada = normalizarTexto(area_sector);

  try {
    await connection.beginTransaction();

    // ✅ Verificar si ya existe el paciente por DPI
    const [pacienteExistente] = await connection.query(
      'SELECT id_pacientes FROM pacientes WHERE dpi = ?',
      [dpi]
    );

    if (pacienteExistente.length > 0) {
      await connection.rollback();
      return res.status(409).json({ mensaje: 'El paciente ya está registrado con este DPI.' });
    }

    // ✅ Validar y formatear teléfono
    const telefonoLimpio = telefono.replace(/\D/g, ''); // eliminar caracteres no numéricos

    if (!/^[3-5]\d{7}$/.test(telefonoLimpio)) {
      await connection.rollback();
      return res.status(400).json({ mensaje: 'Número de teléfono inválido. Debe tener 8 dígitos y empezar con 3, 4 o 5.' });
    }

    const telefonoFormateado = `+502${telefonoLimpio}`; // 🇬🇹 Formato internacional

    // ✔ Insertar nuevo paciente
    const [pacienteResult] = await connection.query(`
      INSERT INTO pacientes (nombre, dpi, fecha_nac, edad, genero, direccion, area_sector, telefono, id_departamento, id_municipio)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      nombre,
      dpi,
      fecha_nac,
      edad,
      genero,
      direccionNormalizada,
      areaSectorNormalizada,
      telefonoFormateado,
      id_departamento,
      id_municipio
    ]);

    const pacienteId = pacienteResult.insertId;

    // ✔ Insertar historial clínico
    await connection.query(`
      INSERT INTO historial_clinico (id_pacientes, diagnosticos, alergias, enfermedades_cronicas, notas_adicionales)
      VALUES (?, ?, ?, ?, ?)
    `, [pacienteId, diagnosticos, alergias, enfermedades_cronicas, notas_adicionales]);

    await connection.commit();
    res.status(200).json({ mensaje: 'Paciente registrado correctamente' });

  } catch (error) {
    await connection.rollback();
    console.error('Error registrando paciente:', error);
    res.status(500).json({ mensaje: 'Error al registrar paciente' });
  } finally {
    connection.release();
  }
};



// GET: Autocompletar sectores ya registrados
const obtenerAreasSectores = async (req, res) => {
  try {
    const [result] = await pool.query(`
      SELECT DISTINCT area_sector
      FROM pacientes
      WHERE area_sector IS NOT NULL AND area_sector <> ''
      ORDER BY area_sector ASC
    `);
    const sectores = result.map(r => r.area_sector);
    res.json(sectores);
  } catch (error) {
    console.error('❌ Error al obtener sectores:', error);
    res.status(500).json({ mensaje: 'Error al obtener sectores' });
  }
};


// Obtener historial de vacunación de un paciente por nombre o DPI
const obtenerHistorialPaciente = async (req, res) => {
  const { criterio } = req.params;

  try {
    const [resultado] = await pool.query(`
      SELECT 
        p.nombre,
        p.dpi,
        p.edad,
        p.genero AS sexo,
        p.direccion,
        p.telefono,
        v.nombre_vacuna AS vacuna,
        rv.dosis,
        rv.fecha_aplicacion,
        rv.fecha_proxima,
        vac.requiere_proxima_dosis AS proxima_dosis,
        rv.lugar_vacunacion AS lugar,
        rv.observaciones,
        rv.responsable,
        u.cargo
      FROM pacientes p
      JOIN registro_vacunacion rv ON p.id_pacientes = rv.id_pacientes
      JOIN vacunas vac ON vac.id_vacunas = rv.id_vacunas
      JOIN vacunas v ON v.id_vacunas = rv.id_vacunas
      JOIN usuario u ON u.id_usuario = rv.id_usuario
      WHERE p.dpi = ? OR p.nombre LIKE ?
      ORDER BY rv.fecha_aplicacion ASC
    `, [criterio, `%${criterio}%`]);

    if (resultado.length === 0) {
      return res.status(404).json({ mensaje: 'Paciente no encontrado o sin historial' });
    }

    res.json(resultado);
  } catch (error) {
    console.error('❌ Error al obtener historial del paciente:', error);
    res.status(500).json({ mensaje: 'Error al obtener historial del paciente' });
  }
};

// GET /api/pacientes/sugerencias/:texto
const obtenerSugerencias = async (req, res) => {
  const { texto } = req.params;

  try {
    const [resultados] = await pool.query(`
      SELECT nombre, dpi 
      FROM pacientes
      WHERE nombre LIKE ? OR dpi LIKE ?
      LIMIT 10
    `, [`%${texto}%`, `%${texto}%`]);

    res.json(resultados);
  } catch (error) {
    console.error('❌ Error al obtener sugerencias:', error);
    res.status(500).json({ mensaje: 'Error al buscar sugerencias' });
  }
};


// 📊 Total de vacunas aplicadas por día o mes
const obtenerVacunasPorFecha = async (req, res) => {
  const { agrupacion = 'diaria' } = req.query; // diaria o mensual

  let formatoFecha = 'DATE(rv.fecha_aplicacion)';
  if (agrupacion === 'mensual') {
    formatoFecha = 'DATE_FORMAT(rv.fecha_aplicacion, "%Y-%m")';
  }

  try {
    const [resultados] = await pool.query(`
      SELECT 
        ${formatoFecha} AS fecha,
        COUNT(*) AS total
      FROM registro_vacunacion rv
      GROUP BY fecha
      ORDER BY fecha ASC
    `);
    res.json(resultados);
  } catch (error) {
    console.error('Error al obtener vacunas por fecha:', error);
    res.status(500).json({ mensaje: 'Error al obtener los datos por fecha' });
  }
};

// 📊 Dosis aplicadas por vacuna
const obtenerDosisPorVacuna = async (req, res) => {
  try {
    const [resultados] = await pool.query(`
      SELECT 
        v.nombre_vacuna,
        COUNT(*) AS total_dosis
      FROM registro_vacunacion rv
      JOIN vacunas v ON rv.id_vacunas = v.id_vacunas
      GROUP BY rv.id_vacunas
      ORDER BY total_dosis DESC
    `);
    res.json(resultados);
  } catch (error) {
    console.error('Error al obtener dosis por vacuna:', error);
    res.status(500).json({ mensaje: 'Error al obtener dosis por vacuna' });
  }
};

// 📊 Sectores con más pacientes vacunados
const obtenerVacunadosPorSector = async (req, res) => {
  try {
    const [resultados] = await pool.query(`
      SELECT 
        p.area_sector,
        COUNT(DISTINCT rv.id_pacientes) AS total_pacientes
      FROM registro_vacunacion rv
      JOIN pacientes p ON rv.id_pacientes = p.id_pacientes
      WHERE p.area_sector IS NOT NULL AND p.area_sector != ''
      GROUP BY p.area_sector
      ORDER BY total_pacientes DESC
    `);
    res.json(resultados);
  } catch (error) {
    console.error('Error al obtener vacunados por sector:', error);
    res.status(500).json({ mensaje: 'Error al obtener vacunados por sector' });
  }
};



// 🔄 Actualizar paciente por DPI
const actualizarPaciente = async (req, res) => {
  const { dpi } = req.params;
  const { nombre, direccion, telefono, edad, sexo } = req.body;

  try {
    const [resultado] = await pool.query(
      `UPDATE pacientes 
       SET nombre = ?, direccion = ?, telefono = ?, edad = ?, genero = ?
       WHERE dpi = ?`,
      [nombre, direccion, telefono, edad, sexo, dpi]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ mensaje: 'Paciente no encontrado' });
    }

    res.json({ mensaje: 'Paciente actualizado correctamente' });
  } catch (error) {
    console.error('❌ Error al actualizar paciente:', error);
    res.status(500).json({ mensaje: 'Error al actualizar paciente' });
  }
};




module.exports = {
  registrarPaciente,
  obtenerHistorialPaciente,
  obtenerDepartamentos,
  obtenerMunicipiosPorDepartamento,
  obtenerAreasSectores,
  obtenerVacunasPorFecha,
  obtenerDosisPorVacuna,
  obtenerVacunadosPorSector,
  obtenerSugerencias,
  actualizarPaciente,
};