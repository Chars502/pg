import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Form, Button, Table, Container, Card, Row, Col } from 'react-bootstrap';
import Swal from 'sweetalert2';
const API_URL = process.env.REACT_APP_BACKEND_URL ;
const AgregarVacuna = () => {
  const [vacunas, setVacunas] = useState([]);
  const [idVacuna, setIdVacuna] = useState(null);
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [requiereProximaDosis, setRequiereProximaDosis] = useState(false);
  const [dosisPorVida, setDosisPorVida] = useState('');
  const [dosisAnuales, setDosisAnuales] = useState('');
  const [modoEdicion, setModoEdicion] = useState(false);
  const [paginaActual, setPaginaActual] = useState(1);
  const vacunasPorPagina = 5;

  useEffect(() => {
    cargarVacunas();
  }, []);

  const cargarVacunas = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/vacunas`);
      setVacunas(res.data);
    } catch (error) {
      console.error('Error al cargar vacunas', error);
    }
  };

  const limpiarFormulario = () => {
    setIdVacuna(null);
    setNombre('');
    setDescripcion('');
    setRequiereProximaDosis(false);
    setDosisPorVida('');
    setDosisAnuales('');
    setModoEdicion(false);
  };

  const manejarEnvio = async (e) => {
    e.preventDefault();

    const nuevaVacuna = {
      nombre_vacuna: nombre,
      descripcion,
      requiere_proxima_dosis: requiereProximaDosis ? 1 : 0,
      dosis_vida_total: dosisPorVida || null,
      dosis_anuales_recomendadas: dosisAnuales || null,
    };

    try {
      if (modoEdicion) {
        await axios.put(
          `${API_URL}/api/vacunas/${idVacuna}`,
          nuevaVacuna,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('token')}`,
            },
          }
        );
        Swal.fire('Actualizado', 'Vacuna actualizada correctamente', 'success');
      } else {
        await axios.post(`${API_URL}/api/vacunas`, nuevaVacuna, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });
        Swal.fire('Registrado', 'Vacuna registrada correctamente', 'success');
      }
      limpiarFormulario();
      cargarVacunas();
    } catch (error) {
      console.error(error);
      Swal.fire('Error', 'Ocurrió un error', 'error');
    }
  };

  const indexInicial = (paginaActual - 1) * vacunasPorPagina;
  const vacunasPaginadas = vacunas.slice(indexInicial, indexInicial + vacunasPorPagina);

  return (
    <Container className="py-4">
      <h3 className="mb-4 text-center">Gestión de Vacunas</h3>

      <Card className="mb-4 shadow-sm p-4">
        <h5 className="mb-3">
          {modoEdicion ? 'Editar Vacuna' : 'Registrar Nueva Vacuna'}
        </h5>

        <Form onSubmit={manejarEnvio}>
          <Row>
            <Col md={6} className="mb-3">
              <Form.Label>Nombre de la vacuna</Form.Label>
              <Form.Control
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                required
              />
            </Col>

            <Col md={6} className="mb-3">
              <Form.Label>Descripción</Form.Label>
              <Form.Control
                type="text"
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
              />
            </Col>

            <Col md={4} className="mb-3">
              <Form.Label>Dosis por vida</Form.Label>
              <Form.Control
                type="number"
                value={dosisPorVida}
                onChange={(e) => setDosisPorVida(e.target.value)}
              />
            </Col>

            <Col md={4} className="mb-3">
              <Form.Label>Dosis anuales</Form.Label>
              <Form.Control
                type="number"
                value={dosisAnuales}
                onChange={(e) => setDosisAnuales(e.target.value)}
              />
            </Col>

            <Col md={4} className="d-flex align-items-center mt-4">
              <Form.Check
                type="checkbox"
                label="¿Requiere próxima dosis?"
                checked={requiereProximaDosis}
                onChange={(e) => setRequiereProximaDosis(e.target.checked)}
              />
            </Col>
          </Row>

          <div className="mt-3">
            <Button type="submit" variant="primary" className="me-2">
              {modoEdicion ? 'Actualizar' : 'Registrar'}
            </Button>
            {modoEdicion && (
              <Button variant="secondary" onClick={limpiarFormulario}>
                Cancelar
              </Button>
            )}
          </div>
        </Form>
      </Card>

      <Card className="shadow-sm p-4">
        <h5 className="mb-3">Vacunas Registradas</h5>
        <div className="table-responsive">
          <Table striped bordered hover responsive>
            <thead className="table-dark text-center">
              <tr>
                <th>#</th>
                <th>Nombre</th>
                <th>Descripción</th>
                <th>¿Requiere próxima dosis?</th>
                <th>Dosis por vida</th>
                <th>Dosis anuales</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody className="text-center">
              {vacunasPaginadas.map((vacuna, index) => (
                <tr key={vacuna.id_vacunas}>
                  <td>{indexInicial + index + 1}</td>
                  <td>{vacuna.nombre_vacuna}</td>
                  <td>{vacuna.descripcion || '---'}</td>
                  <td>{vacuna.requiere_proxima_dosis === 1 ? 'Sí' : 'No'}</td>
                  <td>{vacuna.dosis_vida_total ?? '---'}</td>
                  <td>{vacuna.dosis_anuales_recomendadas ?? '---'}</td>
                  <td>
                    <Button
                      variant="warning"
                      size="sm"
                      onClick={() => {
                        setModoEdicion(true);
                        setIdVacuna(vacuna.id_vacunas);
                        setNombre(vacuna.nombre_vacuna);
                        setDescripcion(vacuna.descripcion || '');
                        setRequiereProximaDosis(vacuna.requiere_proxima_dosis === 1);
                        setDosisPorVida(vacuna.dosis_vida_total || '');
                        setDosisAnuales(vacuna.dosis_anuales_recomendadas || '');
                      }}
                    >
                      Editar
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>

        {/* Paginación */}
        <div className="d-flex justify-content-between mt-3">
          <Button
            variant="secondary"
            onClick={() => setPaginaActual(paginaActual - 1)}
            disabled={paginaActual === 1}
          >
            Anterior
          </Button>
          <span>Página {paginaActual}</span>
          <Button
            variant="secondary"
            onClick={() => setPaginaActual(paginaActual + 1)}
            disabled={paginaActual * vacunasPorPagina >= vacunas.length}
          >
            Siguiente
          </Button>
        </div>
      </Card>
    </Container>
  );
};

export default AgregarVacuna;
