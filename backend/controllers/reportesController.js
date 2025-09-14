const pool = require('../db/connection');
const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit-table');
const { convert } = require('html-to-text');

// 📊 Reportes con filtros
const obtenerReportes = async (req, res) => {
  const { vacuna, desde, hasta, area_sector } = req.query;

  try {
    let query = `
      SELECT 
        p.nombre AS nombre_paciente,
        p.edad,
        p.genero,
        p.dpi,
        p.direccion,
        p.area_sector,
        v.nombre_vacuna,
        rv.dosis,
        rv.dosis_proxima,
        DATE_FORMAT(rv.fecha_aplicacion, '%Y-%m-%d') AS fecha_aplicacion,
        DATE_FORMAT(rv.fecha_proxima, '%Y-%m-%d') AS fecha_proxima,
        rv.responsable,
        u.cargo
      FROM registro_vacunacion rv
      JOIN pacientes p ON rv.id_pacientes = p.id_pacientes
      JOIN vacunas v ON rv.id_vacunas = v.id_vacunas
      JOIN usuario u ON rv.id_usuario = u.id_usuario
      WHERE 1=1
    `;

    const params = [];

    if (vacuna) {
      const vacunaIds = vacuna.split(',').map(id => parseInt(id));
      query += ` AND rv.id_vacunas IN (${vacunaIds.map(() => '?').join(',')})`;
      params.push(...vacunaIds);
    }

    if (desde) {
      query += ' AND rv.fecha_aplicacion >= ?';
      params.push(desde);
    }

    if (hasta) {
      query += ' AND rv.fecha_aplicacion <= ?';
      params.push(hasta);
    }

    if (area_sector) {
      query += ' AND p.area_sector LIKE ?';
      params.push(`%${area_sector}%`);
    }

    const [result] = await pool.query(query, params);
    res.json(result);
  } catch (error) {
    console.error('❌ Error al obtener reportes:', error);
    res.status(500).json({ mensaje: 'Error al obtener reportes' });
  }
};

// 🟢 Exportar Excel
const exportarExcel = async (req, res) => {
  try {
    const [data] = await pool.query(`
      SELECT 
        p.nombre AS nombre_paciente,
        p.edad,
        p.genero,
        p.dpi,
        p.direccion,
        p.area_sector,
        v.nombre_vacuna,
        rv.dosis,
        rv.dosis_proxima,
        rv.fecha_aplicacion,
        rv.fecha_proxima,
        rv.responsable,
        u.cargo
      FROM registro_vacunacion rv
      JOIN pacientes p ON rv.id_pacientes = p.id_pacientes
      JOIN vacunas v ON rv.id_vacunas = v.id_vacunas
      JOIN usuario u ON rv.id_usuario = u.id_usuario
    `);

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Reporte');

    worksheet.columns = [
      { header: 'Paciente', key: 'nombre_paciente', width: 20 },
      { header: 'Edad', key: 'edad', width: 8 },
      { header: 'Género', key: 'genero', width: 10 },
      { header: 'DPI', key: 'dpi', width: 18 },
      { header: 'Dirección', key: 'direccion', width: 20 },
      { header: 'Área/Sector', key: 'area_sector', width: 15 },
      { header: 'Vacuna', key: 'nombre_vacuna', width: 20 },
      { header: 'Dosis', key: 'dosis', width: 10 },
      { header: 'Próxima Dosis', key: 'dosis_proxima', width: 15 },
      { header: 'Fecha Aplicación', key: 'fecha_aplicacion', width: 15 },
      { header: 'Fecha Próxima', key: 'fecha_proxima', width: 15 },
      { header: 'Responsable', key: 'responsable', width: 20 },
      { header: 'Cargo', key: 'cargo', width: 15 },
    ];

    data.forEach(item => worksheet.addRow(item));

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=reporte_vacunacion.xlsx');

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error('❌ Error al exportar Excel:', error);
    res.status(500).json({ mensaje: 'Error al exportar Excel' });
  }
};

// 🔴 Exportar PDF
const exportarPDF = async (req, res) => {
  try {
    const [data] = await pool.query(`
      SELECT 
        p.nombre AS nombre_paciente,
        p.edad,
        p.genero,
        p.dpi,
        p.direccion,
        p.area_sector,
        v.nombre_vacuna,
        rv.dosis,
        rv.dosis_proxima,
        rv.fecha_aplicacion,
        rv.fecha_proxima,
        rv.responsable,
        u.cargo
      FROM registro_vacunacion rv
      JOIN pacientes p ON rv.id_pacientes = p.id_pacientes
      JOIN vacunas v ON rv.id_vacunas = v.id_vacunas
      JOIN usuario u ON rv.id_usuario = u.id_usuario
    `);

    // Reemplazar todos los valores null por cadena vacía
    const cleanData = data.map(row => {
      const cleaned = {};
      for (const key in row) {
        cleaned[key] = row[key] !== null ? row[key] : '';
      }
      return cleaned;
    });

    const doc = new PDFDocument({ margin: 30, size: 'A4' });

    let buffers = [];
    doc.on('data', buffers.push.bind(buffers));
    doc.on('end', () => {
      const pdfData = Buffer.concat(buffers);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'attachment; filename="reporte_vacunacion.pdf"');
      res.end(pdfData);
    });

    await doc.table({
      title: 'Reporte de Vacunación',
      headers: [
        { label: 'Paciente', property: 'nombre_paciente' },
        { label: 'Edad', property: 'edad' },
        { label: 'Género', property: 'genero' },
        { label: 'DPI', property: 'dpi' },
        { label: 'Dirección', property: 'direccion' },
        { label: 'Área/Sector', property: 'area_sector' },
        { label: 'Vacuna', property: 'nombre_vacuna' },
        { label: 'Dosis', property: 'dosis' },
        { label: 'Próxima Dosis', property: 'dosis_proxima' },
        { label: 'Fecha Aplicación', property: 'fecha_aplicacion' },
        { label: 'Fecha Próxima', property: 'fecha_proxima' },
        { label: 'Responsable', property: 'responsable' },
        { label: 'Cargo', property: 'cargo' },
      ],
      datas: cleanData
    });

    doc.end();

  } catch (error) {
    console.error('❌ Error al exportar PDF:', error);
    res.status(500).json({ mensaje: 'Error al exportar PDF' });
  }
};

// 📍 Sectores
const obtenerSectores = async (req, res) => {
  try {
    const [result] = await pool.query(`
      SELECT DISTINCT area_sector
      FROM pacientes
      WHERE area_sector IS NOT NULL AND area_sector != ''
    `);
    res.json(result);
  } catch (error) {
    console.error('Error al obtener sectores:', error);
    res.status(500).json({ mensaje: 'Error al obtener sectores' });
  }
};

// 📊 1. Total de vacunas aplicadas por día o mes
const obtenerVacunasPorFecha = async (req, res) => {
  const { agrupacion } = req.query; // 'diaria' o 'mensual'

  let dateFormat = '%Y-%m-%d';
  if (agrupacion === 'mensual') {
    dateFormat = '%Y-%m';
  }

  try {
    const [result] = await pool.query(`
      SELECT 
        DATE_FORMAT(fecha_aplicacion, ?) AS fecha,
        COUNT(*) AS total
      FROM registro_vacunacion
      GROUP BY fecha
      ORDER BY fecha ASC
    `, [dateFormat]);

    res.json(result);
  } catch (error) {
    console.error('❌ Error en obtenerVacunasPorFecha:', error);
    res.status(500).json({ mensaje: 'Error al obtener vacunas por fecha' });
  }
};

// 📊 2. Cuántas dosis por vacuna se han aplicado
const obtenerDosisPorVacuna = async (req, res) => {
  try {
    const [result] = await pool.query(`
      SELECT 
        v.nombre_vacuna,
        COUNT(*) AS total
      FROM registro_vacunacion rv
      JOIN vacunas v ON rv.id_vacunas = v.id_vacunas
      GROUP BY v.nombre_vacuna
      ORDER BY total DESC
    `);
    res.json(result);
  } catch (error) {
    console.error('❌ Error en obtenerDosisPorVacuna:', error);
    res.status(500).json({ mensaje: 'Error al obtener dosis por vacuna' });
  }
};

// 📊 3. Sectores con más vacunados
const obtenerVacunadosPorSector = async (req, res) => {
  try {
    const [result] = await pool.query(`
      SELECT 
        p.area_sector,
        COUNT(*) AS total
      FROM registro_vacunacion rv
      JOIN pacientes p ON rv.id_pacientes = p.id_pacientes
      WHERE p.area_sector IS NOT NULL AND p.area_sector != ''
      GROUP BY p.area_sector
      ORDER BY total DESC
    `);
    res.json(result);
  } catch (error) {
    console.error('❌ Error en obtenerVacunadosPorSector:', error);
    res.status(500).json({ mensaje: 'Error al obtener vacunados por sector' });
  }
};

module.exports = {
  obtenerReportes,
  exportarExcel,
  exportarPDF,
  obtenerSectores,
  obtenerVacunasPorFecha,
  obtenerDosisPorVacuna,
  obtenerVacunadosPorSector
};
