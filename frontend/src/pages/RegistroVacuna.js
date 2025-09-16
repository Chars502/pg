import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { Form, Button, Container, Row, Col, Alert } from 'react-bootstrap';
import Swal from 'sweetalert2';
import { AuthContext } from '../auth/AuthContext';
import moment from 'moment-timezone'; // al inicio del archivo
const API_URL = process.env.REACT_APP_BACKEND_URL ;
const RegistroVacuna = () => {
  const { usuario } = useContext(AuthContext);
  const [todosPacientes, setTodosPacientes] = useState([]);
  const [todosVacunas, setTodosVacunas] = useState([]);
  const [filtroPacientes, setFiltroPacientes] = useState([]);
  const [filtroVacunas, setFiltroVacunas] = useState([]);
  const [mostrarProximaFecha, setMostrarProximaFecha] = useState(false);
  const [vacunaEsUnica, setVacunaEsUnica] = useState(false);
  const [dosisSugerida, setDosisSugerida] = useState('');
  const [dosisAplicadas, setDosisAplicadas] = useState([]);
  const [proximaPermitida, setProximaPermitida] = useState(true);
  const [error, setError] = useState('');

  const [busquedaPaciente, setBusquedaPaciente] = useState('');
  const [busquedaVacuna, setBusquedaVacuna] = useState('');

  const fechaHoyGuatemala = moment().tz('America/Guatemala').format('YYYY-MM-DD');

  const [formulario, setFormulario] = useState({
    id_pacientes: '',
    id_vacunas: '',
    dosis: '',
    fecha_aplicacion: fechaHoyGuatemala,
    fecha_proxima: '',
    lugar_vacunacion: 'Puesto de Salud',
    observaciones: '',
    responsable: usuario?.nombre || '',
    cargo: usuario?.cargo || ''
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [pacRes, vacRes] = await Promise.all([
          axios.get(`${API_URL}/api/pacientes`),
          axios.get(`${API_URL}/api/vacunas`)
        ]);
        setTodosPacientes(pacRes.data);
        setTodosVacunas(vacRes.data);
      } catch (err) {
        console.error('❌ Error al cargar datos:', err);
        setError('No se pudo cargar la información inicial.');
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    setFiltroPacientes(
      busquedaPaciente.length > 0
        ? todosPacientes.filter(p =>
            p.nombre.toLowerCase().includes(busquedaPaciente.toLowerCase()) ||
            p.dpi.toLowerCase().includes(busquedaPaciente.toLowerCase())
          )
        : []
    );
  }, [busquedaPaciente, todosPacientes]);

  useEffect(() => {
    setFiltroVacunas(
      busquedaVacuna.length > 0
        ? todosVacunas.filter(v =>
            v.nombre_vacuna.toLowerCase().includes(busquedaVacuna.toLowerCase())
          )
        : []
    );
  }, [busquedaVacuna, todosVacunas]);

  const handlePacienteSelect = (paciente) => {
    setFormulario(prev => ({ ...prev, id_pacientes: paciente.id_pacientes }));
    setBusquedaPaciente(`${paciente.nombre} - DPI: ${paciente.dpi}`);
    setFiltroPacientes([]);
    if (formulario.id_vacunas) {
      validarDosis(paciente.id_pacientes, formulario.id_vacunas);
    }
  };

  const handleVacunaSelect = (vacuna) => {
    const vacunaId = vacuna.id_vacunas;
    setFormulario(prev => ({ ...prev, id_vacunas: vacunaId }));
    setBusquedaVacuna(vacuna.nombre_vacuna);
    setFiltroVacunas([]);
    if (formulario.id_pacientes) {
      validarDosis(formulario.id_pacientes, vacunaId);
    }
  };

  const validarDosis = async (id_pacientes, id_vacunas) => {
    if (!id_pacientes || !id_vacunas) return;

    try {
      const res = await axios.get(`${API_URL}/api/vacunacion/dosis/${id_pacientes}/${id_vacunas}`);
      const { cantidad_dosis, dosis_aplicadas, ultima_fecha_proxima } = res.data;

      setDosisAplicadas(dosis_aplicadas || []);
      const sugerida =
        cantidad_dosis === 0 ? '1ra' :
        cantidad_dosis === 1 ? '2da' :
        cantidad_dosis === 2 ? '3ra' : 'Refuerzo';
      setDosisSugerida(sugerida);

      const vacunaSeleccionada = todosVacunas.find(v => v.id_vacunas === parseInt(id_vacunas));
      const requiereProxima = vacunaSeleccionada?.requiere_proxima_dosis === 1;

      setMostrarProximaFecha(requiereProxima);
      setVacunaEsUnica(!requiereProxima);

      if (!requiereProxima && cantidad_dosis > 0) {
        Swal.fire({
          icon: 'warning',
          title: 'Advertencia',
          text: 'Este paciente ya recibió esta vacuna de dosis única.',
        });
        return;
      }

      if (requiereProxima) {
        const hoy = new Date();
        const fechaProx = ultima_fecha_proxima ? new Date(ultima_fecha_proxima) : null;
        setProximaPermitida(!fechaProx || hoy >= fechaProx);
      }

      setFormulario(prev => ({
        ...prev,
        dosis: requiereProxima ? sugerida : 'Única',
        fecha_proxima: requiereProxima ? prev.fecha_proxima : ''
      }));

    } catch (error) {
      console.error('Error al validar dosis:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormulario({ ...formulario, [name]: value });
  };

  const handleSubmit = async (e) => {
  e.preventDefault();

  if (!formulario.id_pacientes || !formulario.id_vacunas || !usuario?.id_usuario) {
    return Swal.fire('Error', 'Complete todos los campos necesarios.', 'error');
  }

  if (!proximaPermitida) {
    return Swal.fire('Error', 'No se puede aplicar esta dosis antes de la fecha programada.', 'error');
  }

  if (mostrarProximaFecha && !formulario.fecha_proxima) {
    return Swal.fire('Error', 'Debe ingresar la fecha de la próxima dosis.', 'error');
  }

  if (!formulario.observaciones.trim()) {
    return Swal.fire('Error', 'Debe ingresar una observación.', 'error');
  }

  if (dosisAplicadas.includes(formulario.dosis)) {
    return Swal.fire('Error', `La dosis ${formulario.dosis} ya fue aplicada.`, 'error');
  }

  try {
    await axios.post(`${API_URL}/api/vacunacion/registrar`, {
      ...formulario,
      id_usuario: usuario.id_usuario
    });

    Swal.fire('Éxito', 'Vacunación registrada exitosamente.', 'success');
    resetFormulario();

  } catch (err) {
    console.error('❌ Error al guardar:', err);
    setError('Hubo un problema al registrar la vacunación.');
  }
};


  const resetFormulario = () => {
    setFormulario({
      id_pacientes: '',
      id_vacunas: '',
      dosis: '',
      fecha_aplicacion: fechaHoyGuatemala,
      fecha_proxima: '',
      lugar_vacunacion: 'Puesto de Salud',
      observaciones: '',
      responsable: usuario?.nombre || '',
      cargo: usuario?.cargo || ''
    });
    setBusquedaPaciente('');
    setBusquedaVacuna('');
    setMostrarProximaFecha(false);
    setVacunaEsUnica(false);
    setDosisAplicadas([]);
    setProximaPermitida(true);
    setError('');
  };

  return (
    <Container className="mt-4">
      <h2 className="text-center mb-4">Registro de Vacunación</h2>
      {error && <Alert variant="danger">{error}</Alert>}
      <Form onSubmit={handleSubmit}>
        <Row>
          <Col md={6}>
            <Form.Group className="mb-2">
              <Form.Label>Buscar Paciente</Form.Label>
              <Form.Control
                type="text"
                value={busquedaPaciente}
                placeholder="Escriba el nombre o DPI"
                onChange={(e) => setBusquedaPaciente(e.target.value)}
                autoComplete="off"
              />
              {busquedaPaciente && filtroPacientes.length > 0 && (
                <div className="border rounded p-1" style={{ maxHeight: '150px', overflowY: 'auto' }}>
                  {filtroPacientes.map(p => (
                    <div key={p.id_pacientes} className="py-1 px-2 bg-light border-bottom"
                      style={{ cursor: 'pointer', fontSize: '0.9rem' }}
                      onClick={() => handlePacienteSelect(p)}>
                      {p.nombre} - DPI: {p.dpi}
                    </div>
                  ))}
                </div>
              )}
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Buscar Vacuna</Form.Label>
              <Form.Control
                type="text"
                value={busquedaVacuna}
                placeholder="Escriba el nombre de la vacuna"
                onChange={(e) => setBusquedaVacuna(e.target.value)}
                autoComplete="off"
              />
              {busquedaVacuna && filtroVacunas.length > 0 && (
                <div className="border rounded p-1" style={{ maxHeight: '120px', overflowY: 'auto' }}>
                  {filtroVacunas.map(v => (
                    <div key={v.id_vacunas} className="py-1 px-2 bg-light border-bottom"
                      style={{ cursor: 'pointer', fontSize: '0.9rem' }}
                      onClick={() => handleVacunaSelect(v)}>
                      {v.nombre_vacuna}
                    </div>
                  ))}
                </div>
              )}
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Dosis</Form.Label>
              <Form.Control type="text" name="dosis" value={formulario.dosis} readOnly />
              {dosisSugerida && <Form.Text className="text-info">Dosis sugerida: {dosisSugerida}</Form.Text>}
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Fecha de Aplicación</Form.Label>
              <Form.Control type="date" name="fecha_aplicacion" value={formulario.fecha_aplicacion} onChange={handleChange} required />
            </Form.Group>

            {mostrarProximaFecha && (
              <Form.Group className="mb-2">
                <Form.Label>Fecha de Próxima Dosis</Form.Label>
                <Form.Control type="date" name="fecha_proxima" value={formulario.fecha_proxima} onChange={handleChange} />
              </Form.Group>
            )}
          </Col>

          <Col md={6}>
            <Form.Group className="mb-2">
              <Form.Label>Lugar de Vacunación</Form.Label>
              <Form.Select name="lugar_vacunacion" value={formulario.lugar_vacunacion} onChange={handleChange}>
                <option value="Puesto de Salud">Puesto de Salud</option>
                <option value="Jornada de Vacunación">Jornada de Vacunación</option>
                <option value="Otro">Otro</option>
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Observaciones</Form.Label>
              <Form.Control as="textarea" rows={3} name="observaciones" value={formulario.observaciones} onChange={handleChange} />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Responsable</Form.Label>
              <Form.Control type="text" name="responsable" value={formulario.responsable} readOnly />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Cargo</Form.Label>
              <Form.Control type="text" name="cargo" value={formulario.cargo} readOnly />
            </Form.Group>
          </Col>
        </Row>

        <Button variant="primary" type="submit">Registrar Vacunación</Button>
      </Form>
    </Container>
  );
};

export default RegistroVacuna;
