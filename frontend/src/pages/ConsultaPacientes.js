import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { Table, Container, Form, Alert, Modal, Button } from 'react-bootstrap';
import "../components/Menu.css";
const API_URL = process.env.REACT_APP_BACKEND_URL ;
const ConsultaPacientes = () => {
  const [criterio, setCriterio] = useState('');
  const [datos, setDatos] = useState([]);
  const [error, setError] = useState('');
  const [sugerencias, setSugerencias] = useState([]);
  const [mostrarEditar, setMostrarEditar] = useState(false);
  const [pacienteEditado, setPacienteEditado] = useState({});
  const [dosisVencidas, setDosisVencidas] = useState(0);
  const [conteoPorVacuna, setConteoPorVacuna] = useState({});

  useEffect(() => {
    const timer = setTimeout(() => {
      if (criterio.trim().length >= 4) {
        buscarPaciente();
      } else {
        setDatos([]);
        setError('');
      }
    }, 800);

    return () => clearTimeout(timer);
  }, [criterio]);

  const buscarPaciente = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/pacientes/historial/${criterio}`);
      setDatos(res.data);
      setPacienteEditado(res.data[0]);
      setError('');

      // Contar dosis vencidas
      const hoy = new Date();
      let vencidas = 0;
      const conteo = {};

      res.data.forEach((registro) => {
        const fechaProxima = new Date(registro.fecha_proxima);
        const dosisPosteriorAplicada = res.data.some((r) =>
          r.vacuna === registro.vacuna &&
          parseInt(r.dosis) > parseInt(registro.dosis) &&
          new Date(r.fecha_aplicacion) > fechaProxima
        );
        const vencida = registro.proxima_dosis === 1 && hoy > fechaProxima && !dosisPosteriorAplicada;
        if (vencida) vencidas++;

        // Conteo por vacuna
        if (!conteo[registro.vacuna]) {
          conteo[registro.vacuna] = 1;
        } else {
          conteo[registro.vacuna]++;
        }
      });

      setDosisVencidas(vencidas);
      setConteoPorVacuna(conteo);

      // Alerta visual si hay vencidas
      if (vencidas > 0) {
        Swal.fire({
          icon: 'warning',
          title: '¡Dosis vencidas!',
          text: `Este paciente tiene ${vencidas} dosis vencidas que aún no han sido aplicadas.`,
          confirmButtonColor: '#d33'
        });
      }

    } catch (err) {
      setDatos([]);
      setError('Paciente no encontrado o sin historial registrado.');
      setDosisVencidas(0);
      setConteoPorVacuna({});
    }
  };

  const handleInputChange = async (e) => {
    const valor = e.target.value;
    setCriterio(valor);

    if (valor.length >= 2) {
      try {
        const res = await axios.get(`${API_URL}/api/pacientes/sugerencias/${valor}`);
        setSugerencias(res.data);
      } catch (error) {
        console.error('Error al buscar sugerencias:', error);
        setSugerencias([]);
      }
    } else {
      setSugerencias([]);
    }
  };

  const actualizarCampo = (e) => {
    const { name, value } = e.target;
    setPacienteEditado({ ...pacienteEditado, [name]: value });
  };

  const guardarCambios = async () => {
    if (!pacienteEditado.nombre || !pacienteEditado.direccion || !pacienteEditado.telefono) {
      Swal.fire({
        icon: 'warning',
        title: 'Campos incompletos',
        text: 'Por favor completa todos los campos antes de guardar.',
      });
      return;
    }

    try {
      await axios.put(`${API_URL}/api/pacientes/${pacienteEditado.dpi}`, pacienteEditado);
      setMostrarEditar(false);
      Swal.fire({
        icon: 'success',
        title: 'Actualizado',
        text: 'Datos del paciente actualizados correctamente.',
        confirmButtonColor: '#007bff'
      });
      buscarPaciente();
    } catch (error) {
      console.error('Error al actualizar paciente:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Hubo un error al actualizar los datos.',
        confirmButtonColor: '#d33'
      });
    }
  };

  return (
    <Container className="mt-4 consulta-container">
      <h2 className="text-center mb-4">Consulta de Historial de Vacunación</h2>

      <Form>
        <Form.Control
          type="text"
          placeholder="Buscar por nombre o DPI"
          value={criterio}
          onChange={handleInputChange}
          className="mb-2"
        />
      </Form>

      {criterio && sugerencias.length > 0 && (
        <ul className="list-group mb-3">
          {sugerencias.map((s, i) => (
            <li
              key={i}
              className="list-group-item list-group-item-action"
              style={{ cursor: 'pointer' }}
              onClick={() => {
                setCriterio(s.dpi);
                setSugerencias([]);
              }}
            >
              {s.nombre} ({s.dpi})
            </li>
          ))}
        </ul>
      )}

      {error && <Alert variant="warning">{error}</Alert>}

      {datos.length > 0 && (
        <>
          <div className="mb-3">
            <h5>Nombre: {datos[0].nombre}</h5>
            <p><strong>DPI:</strong> {datos[0].dpi} | <strong>Edad:</strong> {datos[0].edad} | <strong>Sexo:</strong> {datos[0].sexo}</p>
            <p><strong>Dirección:</strong> {datos[0].direccion} | <strong>Teléfono:</strong> {datos[0].telefono}</p>

            <p className="fw-bold text-success">
              Total de vacunas aplicadas: {datos.length}
              {dosisVencidas > 0 && (
                <span className="text-danger ms-3">⚠️ Dosis vencidas sin aplicar: {dosisVencidas}</span>
              )}
            </p>

            {Object.keys(conteoPorVacuna).length > 0 && (
              <div className="ms-3 mt-1">
                {Object.entries(conteoPorVacuna).map(([vacuna, cantidad], index) => (
                  <p key={index} className="mb-0 text-dark">
                    • {vacuna}: {cantidad} dosis
                  </p>
                ))}
              </div>
            )}

            <Button variant="warning" onClick={() => setMostrarEditar(true)}>Editar información del paciente</Button>
          </div>

          <Table striped bordered responsive>
            <thead>
              <tr>
                <th>Vacuna</th>
                <th>Dosis</th>
                <th>Fecha Aplicación</th>
                <th>Próxima Dosis</th>
                <th>Lugar</th>
                <th>Observaciones</th>
                <th>Responsable</th>
                <th>Cargo</th>
              </tr>
            </thead>
            <tbody>
              {datos.map((registro, i) => {
                const fechaProxima = new Date(registro.fecha_proxima);
                const hoy = new Date();

                const dosisPosteriorAplicada = datos.some((r) =>
                  r.vacuna === registro.vacuna &&
                  parseInt(r.dosis) > parseInt(registro.dosis) &&
                  new Date(r.fecha_aplicacion) > fechaProxima
                );

                const vencida = registro.proxima_dosis === 1 && hoy > fechaProxima && !dosisPosteriorAplicada;

                return (
                  <tr key={i} className={vencida ? 'table-danger' : ''}>
                    <td>{registro.vacuna}</td>
                    <td>{registro.dosis}</td>
                    <td>{registro.fecha_aplicacion}</td>
                    <td>
                      {registro.proxima_dosis === 1 ? (
                        <>
                          {registro.fecha_proxima} {vencida && <span className="text-danger fw-bold">⚠️</span>}
                        </>
                      ) : 'N/A'}
                    </td>
                    <td>{registro.lugar}</td>
                    <td>{registro.observaciones}</td>
                    <td>{registro.responsable}</td>
                    <td>{registro.cargo}</td>
                  </tr>
                );
              })}
            </tbody>
          </Table>

          <Modal show={mostrarEditar} onHide={() => setMostrarEditar(false)} centered>
            <Modal.Header closeButton>
              <Modal.Title>Editar Paciente</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <Form>
                <Form.Group>
                  <Form.Label>Nombre</Form.Label>
                  <Form.Control name="nombre" value={pacienteEditado.nombre} onChange={actualizarCampo} />
                </Form.Group>
                <Form.Group>
                  <Form.Label>Dirección</Form.Label>
                  <Form.Control name="direccion" value={pacienteEditado.direccion} onChange={actualizarCampo} />
                </Form.Group>
                <Form.Group>
                  <Form.Label>Teléfono</Form.Label>
                  <Form.Control name="telefono" value={pacienteEditado.telefono} onChange={actualizarCampo} />
                </Form.Group>
                <Form.Group>
                  <Form.Label>Edad</Form.Label>
                  <Form.Control name="edad" value={pacienteEditado.edad} onChange={actualizarCampo} />
                </Form.Group>
                <Form.Group>
                  <Form.Label>Sexo</Form.Label>
                  <Form.Select name="sexo" value={pacienteEditado.sexo} onChange={actualizarCampo}>
                    <option value="Masculino">Masculino</option>
                    <option value="Femenino">Femenino</option>
                  </Form.Select>
                </Form.Group>
              </Form>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setMostrarEditar(false)}>Cancelar</Button>
              <Button variant="primary" onClick={guardarCambios}>Guardar Cambios</Button>
            </Modal.Footer>
          </Modal>
        </>
      )}
    </Container>
  );
};

export default ConsultaPacientes;
