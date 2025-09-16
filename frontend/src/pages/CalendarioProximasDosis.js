import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Container, Modal, Button } from 'react-bootstrap';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import bootstrap5Plugin from '@fullcalendar/bootstrap5';
import '@fullcalendar/core/locales/es';
import 'bootstrap/dist/css/bootstrap.min.css';
import '../styles/Calendario.css';
const API_URL = process.env.REACT_APP_BACKEND_URL ;
const CalendarioProximasDosis = () => {
  const [eventos, setEventos] = useState([]);
  const [eventoSeleccionado, setEventoSeleccionado] = useState(null);
  const [mostrarModal, setMostrarModal] = useState(false);

  useEffect(() => {
    const cargarEventos = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/vacunacion/proximas`);
        const eventosFormateados = res.data.map((registro) => ({
          title: registro.aplicada
            ? `~~${registro.nombre} - ${registro.vacuna}~~` // ✅ Nombre tachado si ya se aplicó
            : `${registro.nombre} - ${registro.vacuna}`,
          date: registro.fecha_proxima,
          classNames: registro.aplicada ? 'evento-tachado' : '',
          extendedProps: {
            nombre: registro.nombre,
            telefono: registro.telefono,
            direccion: registro.direccion,
            vacuna: registro.vacuna,
            dosis_proxima: registro.dosis_proxima,
            aplicada: registro.aplicada
          }
        }));
        setEventos(eventosFormateados);
      } catch (error) {
        console.error('Error al cargar próximas dosis:', error);
      }
    };

    cargarEventos();
  }, []);

  const abrirModal = (info) => {
    const { extendedProps, start } = info.event;
    setEventoSeleccionado({
      ...extendedProps,
      fecha: start.toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })
    });
    setMostrarModal(true);
  };

  return (
    <Container className="calendar-container">
      <h2 className="text-center calendar-title">📅 Calendario de Próximas Dosis</h2>

      <FullCalendar
        plugins={[dayGridPlugin, bootstrap5Plugin]}
        themeSystem="bootstrap5"
        initialView="dayGridMonth"
        locale="es"
        events={eventos}
        headerToolbar={{
          start: 'title',
          center: '',
          end: 'today,prev,next'
        }}
        buttonText={{
          today: 'today',
          prev: '❮',
          next: '❯'
        }}
        firstDay={1}
        dayMaxEventRows={3}
        moreLinkClick="popover"
        eventClick={abrirModal}
        height="auto"
      />

      {/* MODAL */}
      <Modal show={mostrarModal} onHide={() => setMostrarModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Detalle de Próxima Dosis</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {eventoSeleccionado && (
            <div>
              <p><strong>Nombre:</strong> {eventoSeleccionado.nombre}</p>
              <p><strong>Teléfono:</strong> {eventoSeleccionado.telefono}</p>
              <p><strong>Dirección:</strong> {eventoSeleccionado.direccion}</p>
              <hr />
              <p><strong>Vacuna:</strong> {eventoSeleccionado.vacuna}</p>
              <p><strong>Dosis que se aplicará:</strong> {eventoSeleccionado.dosis_proxima}</p>
              <p><strong>Fecha de aplicación:</strong> {eventoSeleccionado.fecha}</p>
              {eventoSeleccionado.aplicada && (
                <p className="text-success"><strong>✅ Esta dosis ya fue aplicada</strong></p>
              )}
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setMostrarModal(false)}>Cerrar</Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default CalendarioProximasDosis;
