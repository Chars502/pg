import React, { useEffect, useState } from 'react'; 
import axios from 'axios';
import { Container, Row, Col, Form, Button, Table } from 'react-bootstrap';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, CartesianGrid } from 'recharts';

const Reportes = () => {
  const [datos, setDatos] = useState([]);
  const [vacunas, setVacunas] = useState([]);
  const [sectores, setSectores] = useState([]);
  const [filtros, setFiltros] = useState({
    vacuna: [],
    desde: '',
    hasta: '',
    area_sector: ''
  });

  const [vacunasPorFecha, setVacunasPorFecha] = useState([]);
  const [dosisPorVacuna, setDosisPorVacuna] = useState([]);
  const [vacunadosPorSector, setVacunadosPorSector] = useState([]);

  const [paginaActual, setPaginaActual] = useState(1);
  const registrosPorPagina = 10;

  useEffect(() => {
    cargarFiltros();
    cargarDatos();
    cargarGraficos();
  }, []);

  const cargarFiltros = async () => {
    try {
      const [vacs, sects] = await Promise.all([
        axios.get('http://localhost:3001/api/vacunas'),
        axios.get('http://localhost:3001/api/reportes/sectores')
      ]);
      setVacunas(vacs.data);
      setSectores(sects.data);
    } catch (err) {
      console.error('Error al cargar filtros', err);
    }
  };

  const cargarDatos = async () => {
    try {
      const params = {
        ...filtros,
        vacuna: filtros.vacuna.join(',')
      };
      const res = await axios.get('http://localhost:3001/api/reportes', { params });
      setDatos(res.data);
      setPaginaActual(1);
    } catch (err) {
      console.error('Error al obtener datos', err);
    }
  };

  const cargarGraficos = async () => {
    try {
      const params = {
        ...filtros,
        vacuna: filtros.vacuna.join(','),
      };

      const [resFecha, resDosis, resSector] = await Promise.all([
        axios.get('http://localhost:3001/api/reportes/vacunas-por-fecha?agrupacion=mensual', { params }),
        axios.get('http://localhost:3001/api/reportes/dosis-por-vacuna', { params }),
        axios.get('http://localhost:3001/api/reportes/vacunados-por-sector', { params })
      ]);

      setVacunasPorFecha(resFecha.data);
      setDosisPorVacuna(resDosis.data);
      setVacunadosPorSector(resSector.data);
    } catch (error) {
      console.error('Error al cargar datos de gráficos:', error);
    }
  };

  const handleChange = (e) => {
    setFiltros({ ...filtros, [e.target.name]: e.target.value });
  };

  const handleVacunaChange = (e) => {
    const opciones = Array.from(e.target.selectedOptions).map(option => option.value);
    if (opciones.includes("TODAS")) {
      const todas = vacunas.map(v => String(v.id_vacunas));
      setFiltros({ ...filtros, vacuna: todas });
    } else {
      setFiltros({ ...filtros, vacuna: opciones });
    }
  };

  const exportarPDF = () => {
    window.open('http://localhost:3001/api/reportes/exportar/pdf', '_blank');
  };

  const exportarExcel = () => {
    window.open('http://localhost:3001/api/reportes/exportar/excel', '_blank');
  };

  const aplicarFiltros = () => {
    cargarDatos();
    cargarGraficos(); // ✅ Se actualizan los gráficos con los filtros
  };

  const indiceUltimo = paginaActual * registrosPorPagina;
  const indicePrimero = indiceUltimo - registrosPorPagina;
  const datosPagina = datos.slice(indicePrimero, indiceUltimo);
  const totalPaginas = Math.ceil(datos.length / registrosPorPagina);

  const cambiarPagina = (pagina) => {
    setPaginaActual(pagina);
  };

  return (
    <Container className="mt-4">
      <h2 className="text-center">📊 Reportes de Vacunación</h2>

      <Row className="my-3">
        <Col md={3}>
          <Form.Control as="select" multiple value={filtros.vacuna} onChange={handleVacunaChange}>
            <option value="TODAS">-- Todas las vacunas --</option>
            {vacunas.map(v => (
              <option key={v.id_vacunas} value={v.id_vacunas}>{v.nombre_vacuna}</option>
            ))}
          </Form.Control>
          <small className="text-muted">Ctrl + clic para seleccionar varias vacunas</small>
        </Col>

        <Col md={2}><Form.Control type="date" name="desde" value={filtros.desde} onChange={handleChange} /></Col>
        <Col md={2}><Form.Control type="date" name="hasta" value={filtros.hasta} onChange={handleChange} /></Col>

        <Col md={3}>
          <Form.Control
            list="sectores"
            name="area_sector"
            placeholder="Área o sector"
            value={filtros.area_sector}
            onChange={handleChange}
          />
          <datalist id="sectores">
            {sectores.map((s, i) => (
              <option key={i} value={s.area_sector} />
            ))}
          </datalist>
        </Col>

        <Col md={2}><Button variant="primary" onClick={aplicarFiltros}>Filtrar</Button></Col>
      </Row>

      <Row className="mb-3">
        <Col><Button variant="success" onClick={exportarExcel}>📥 Exportar Excel</Button></Col>
        <Col><Button variant="danger" onClick={exportarPDF}>📄 Exportar PDF</Button></Col>
      </Row>

      <h5 className="mt-5">📆 Total de vacunas aplicadas por mes</h5>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={vacunasPorFecha}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="fecha" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="total" fill="#00C49F" name="Total Aplicadas" />
        </BarChart>
      </ResponsiveContainer>

      <h5 className="mt-5">💉 Total de dosis por tipo de vacuna</h5>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart
          width={600}
          height={300}
          data={dosisPorVacuna}
          margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="nombre_vacuna" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="total" fill="#1890ff" name="Dosis Aplicadas" />
        </BarChart>
      </ResponsiveContainer>

      <h5 className="mt-5">🏘️ Sectores con más vacunados</h5>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart width={400} height={300}>
          <Pie
            data={vacunadosPorSector}
            dataKey="total"
            nameKey="area_sector"
            cx="50%"
            cy="50%"
            outerRadius={100}
            fill="#8884d8"
            label
          />
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>

      <h4 className="mt-5">📋 Detalle de Reportes</h4>
      <Table striped bordered hover>
        <thead>
          <tr>
            <th>Paciente</th>
            <th>Edad</th>
            <th>Género</th>
            <th>DPI</th>
            <th>Dirección</th>
            <th>Área/Sector</th>
            <th>Vacuna</th>
            <th>Dosis</th>
            <th>Próxima Dosis</th>
            <th>Fecha Aplicación</th>
            <th>Fecha Próxima</th>
            <th>Responsable</th>
            <th>Cargo</th>
          </tr>
        </thead>
        <tbody>
          {datosPagina.map((d, i) => (
            <tr key={i}>
              <td>{d.nombre_paciente}</td>
              <td>{d.edad}</td>
              <td>{d.genero}</td>
              <td>{d.dpi}</td>
              <td>{d.direccion}</td>
              <td>{d.area_sector}</td>
              <td>{d.nombre_vacuna}</td>
              <td>{d.dosis}</td>
              <td>{d.dosis_proxima || '-'}</td>
              <td>{d.fecha_aplicacion}</td>
              <td>{d.fecha_proxima || '-'}</td>
              <td>{d.responsable}</td>
              <td>{d.cargo}</td>
            </tr>
          ))}
        </tbody>
      </Table>

      <div className="d-flex justify-content-center mt-3">
        <nav>
          <ul className="pagination">
            {[...Array(totalPaginas)].map((_, index) => (
              <li key={index} className={`page-item ${paginaActual === index + 1 ? 'active' : ''}`}>
                <button className="page-link" onClick={() => cambiarPagina(index + 1)}>
                  {index + 1}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </Container>
  );
};

export default Reportes;
