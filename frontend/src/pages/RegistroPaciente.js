import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Form, Button, Container, Row, Col, Alert } from 'react-bootstrap';
import Swal from 'sweetalert2';
const API_URL = process.env.REACT_APP_BACKEND_URL ;
const RegistroPaciente = () => {
  const [formulario, setFormulario] = useState({
    nombre: '',
    dpi: '',
    fecha_nac: '',
    edad: '',
    genero: '',
    direccion: '',
    area_sector: '',
    telefono: '',
    id_departamento: '',
    id_municipio: '',
    diagnosticos: '',
    alergias: '',
    enfermedades_cronicas: '',
    notas_adicionales: '',
    apikey_callmebot: '' ,// ✅ CAMPO AÑADIDO
    desea_notificacion: false, // ✅ Nuevo campo
  });

  const [departamentos, setDepartamentos] = useState([]);
  const [municipios, setMunicipios] = useState([]);
  const [sugerenciasArea, setSugerenciasArea] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    obtenerDepartamentos();
    obtenerAreasSectores();
  }, []);

  useEffect(() => {
    if (formulario.id_departamento) {
      obtenerMunicipios(formulario.id_departamento);
    } else {
      setMunicipios([]);
    }
  }, [formulario.id_departamento]);

  const obtenerDepartamentos = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/pacientes/departamentos`);
      setDepartamentos(res.data);
    } catch (error) {
      console.error('Error al cargar departamentos', error);
    }
  };

  const obtenerMunicipios = async (id) => {
    try {
      const res = await axios.get(`${API_URL}/api/pacientes/municipios/${id}`);
      setMunicipios(res.data);
    } catch (error) {
      console.error('Error al cargar municipios', error);
    }
  };

  const obtenerAreasSectores = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/pacientes/areas-sectores`);
      setSugerenciasArea(res.data.map(area => area.area_sector));
    } catch (error) {
      console.error('Error al cargar áreas/sectores', error);
    }
  };

  const calcularEdad = (fechaNacimiento) => {
    const hoy = new Date();
    const nacimiento = new Date(fechaNacimiento);
    const diffTiempo = hoy.getTime() - nacimiento.getTime();
    const dias = Math.floor(diffTiempo / (1000 * 60 * 60 * 24));
    if (dias < 30) return `${dias} día${dias !== 1 ? 's' : ''}`;
    const meses = (hoy.getFullYear() - nacimiento.getFullYear()) * 12 + (hoy.getMonth() - nacimiento.getMonth());
    if (meses < 12) return `${meses} mes${meses !== 1 ? 'es' : ''}`;
    let años = hoy.getFullYear() - nacimiento.getFullYear();
    if (hoy.getMonth() < nacimiento.getMonth() || (hoy.getMonth() === nacimiento.getMonth() && hoy.getDate() < nacimiento.getDate())) años--;
    return `${años} año${años !== 1 ? 's' : ''}`;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const nuevoFormulario = { ...formulario, [name]: value };
    if (name === 'fecha_nac') {
      nuevoFormulario.edad = calcularEdad(value);
    }
    setFormulario(nuevoFormulario);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      // Validar DPI
      if (!/^\d{13}$/.test(formulario.dpi)) {
        Swal.fire({
          icon: 'error',
          title: 'DPI inválido',
          text: 'El DPI debe contener exactamente 13 dígitos numéricos.',
        });
        return;
      }

      // Validar teléfono
      if (!/^[3-5]\d{7}$/.test(formulario.telefono)) {
        Swal.fire({
          icon: 'error',
          title: 'Teléfono inválido',
          text: 'El teléfono debe tener 8 dígitos y comenzar con 3, 4 o 5.',
        });
        return;
      }
if (formulario.desea_notificacion) {
  if (!formulario.telefono || !formulario.apikey_callmebot) {
    Swal.fire({
      icon: 'warning',
      title: 'Faltan datos para notificación',
      text: 'Para enviar notificaciones por WhatsApp, debe completar el número de teléfono y la API Key de CallMeBot.',
    });
    return;
  }
}

      await axios.post(`${API_URL}/api/pacientes/registrar`, formulario);
      Swal.fire('Éxito', 'Paciente registrado correctamente', 'success');

      setFormulario({
        nombre: '', dpi: '', fecha_nac: '', edad: '', genero: '',
        direccion: '', area_sector: '', telefono: '', id_departamento: '', id_municipio: '',
        diagnosticos: '', alergias: '', enfermedades_cronicas: '', notas_adicionales: '', 
        desea_notificacion: false,
        apikey_callmebot: '' // ✅ REINICIO
      });

      setMunicipios([]);
      setError('');

    } catch (err) {
      if (err.response && err.response.status === 409) {
        Swal.fire('Atención', err.response.data.mensaje, 'warning');
      } else {
        console.error(err);
        setError('Error al registrar paciente.');
      }
    }
  };

  return (
    <Container className="mt-4">
      <h2 className="mb-4 text-center">Registro de Paciente</h2>

      {error && <Alert variant="danger">{error}</Alert>}

      <Form onSubmit={handleSubmit}>
        <Row>
          <Col md={6}>
            <Form.Group controlId="nombre" className="mb-3">
              <Form.Label>Nombre completo</Form.Label>
              <Form.Control
                type="text"
                name="nombre"
                value={formulario.nombre}
                onChange={(e) => {
                  const valor = e.target.value;
                  if (/^[a-zA-ZÁÉÍÓÚÜÑáéíóúüñ\s]*$/.test(valor)) {
                    setFormulario({ ...formulario, nombre: valor });
                  }
                }}
                placeholder="Ingrese el nombre completo"
                required
              />
              {formulario.nombre && !/^[a-zA-ZÁÉÍÓÚÜÑáéíóúüñ\s]+$/.test(formulario.nombre) && (
                <small className="text-danger">El nombre solo debe contener letras.</small>
              )}
            </Form.Group>

            <Form.Group controlId="dpi" className="mb-3">
              <Form.Label>DPI</Form.Label>
              <Form.Control
                type="text"
                name="dpi"
                value={formulario.dpi}
                onChange={(e) => {
                  const valor = e.target.value;
                  if (/^\d{0,13}$/.test(valor)) {
                    setFormulario({ ...formulario, dpi: valor });
                  }
                }}
                maxLength={13}
                placeholder="Ingrese el DPI (13 dígitos)"
                required
              />
              {formulario.dpi && formulario.dpi.length !== 13 && (
                <small className="text-danger">El DPI debe tener exactamente 13 dígitos.</small>
              )}
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Fecha de nacimiento</Form.Label>
              <Form.Control type="date" name="fecha_nac" value={formulario.fecha_nac} onChange={handleChange} required />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Edad</Form.Label>
              <Form.Control type="text" name="edad" value={formulario.edad} readOnly />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Género</Form.Label>
              <Form.Select name="genero" value={formulario.genero} onChange={handleChange} required>
                <option value="">Seleccione</option>
                <option value="MASCULINO">Masculino</option>
                <option value="FEMENINO">Femenino</option>
                <option value="OTRO">Otro</option>
              </Form.Select>
            </Form.Group>

            <Form.Group controlId="telefono" className="mb-3">
              <Form.Label>Teléfono</Form.Label>
              <Form.Control
                type="text"
                name="telefono"
                value={formulario.telefono}
                onChange={(e) => {
                  const valor = e.target.value.replace(/\D/g, '');
                  if (valor.length <= 8) {
                    setFormulario({ ...formulario, telefono: valor });
                  }
                }}
                maxLength={8}
                placeholder="Ingrese número de teléfono (8 dígitos)"
                required
              />
              {formulario.telefono &&
                (!/^[3-5]\d{7}$/.test(formulario.telefono)) && (
                  <small className="text-danger">
                    El teléfono debe tener 8 dígitos y comenzar con 3, 4 o 5.
                  </small>
                )}
            </Form.Group>

            <Form.Group controlId="desea_notificacion" className="mb-3">
  <Form.Check
    type="checkbox"
    label="¿Desea recibir notificaciones por WhatsApp?"
    checked={formulario.desea_notificacion}
    onChange={(e) => {
      const desea = e.target.checked;
      setFormulario(prev => ({
        ...prev,
        desea_notificacion: desea,
        apikey_callmebot: desea ? prev.apikey_callmebot : '' // Limpia la API key si se desactiva
      }));
    }}
  />
</Form.Group>


{formulario.desea_notificacion && (
  <Form.Group controlId="apikey_callmebot" className="mb-3">
    <Form.Label>API Key de CallMeBot</Form.Label>
    <Form.Control
      type="text"
      name="apikey_callmebot"
      value={formulario.apikey_callmebot}
      onChange={handleChange}
      placeholder="Ej: 123456"
      required={formulario.desea_notificacion}
    />
    <Form.Text className="text-muted">
      El paciente debe enviar <b>"I allow callmebot to send me messages"</b> al <b>+34 644 87 21 57</b> por WhatsApp para obtener su API Key.
    </Form.Text>
  </Form.Group>
)}


            <Form.Group className="mb-3">
              <Form.Label>Departamento</Form.Label>
              <Form.Select name="id_departamento" value={formulario.id_departamento} onChange={handleChange}>
                <option value="">Seleccione un departamento</option>
                {departamentos.map(dep => (
                  <option key={dep.id_departamento} value={dep.id_departamento}>{dep.nombre}</option>
                ))}
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Municipio</Form.Label>
              <Form.Select name="id_municipio" value={formulario.id_municipio} onChange={handleChange} disabled={!formulario.id_departamento}>
                <option value="">Seleccione un municipio</option>
                {municipios.map(mun => (
                  <option key={mun.id_municipio} value={mun.id_municipio}>{mun.nombre}</option>
                ))}
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Área</Form.Label>
              <Form.Control
                list="listaSectores"
                type="text"
                name="area_sector"
                value={formulario.area_sector}
                onChange={handleChange}
              />
              <datalist id="listaSectores">
                {sugerenciasArea.map((sector, idx) => (
                  <option key={idx} value={sector} />
                ))}
              </datalist>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Dirección o Sector</Form.Label>
              <Form.Control type="text" name="direccion" value={formulario.direccion} onChange={handleChange} />
            </Form.Group>
          </Col>

          <Col md={6}>
            <Form.Group className="mb-3">
              <Form.Label>Diagnósticos</Form.Label>
              <Form.Control as="textarea" rows={2} name="diagnosticos" value={formulario.diagnosticos} onChange={handleChange} />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Alergias</Form.Label>
              <Form.Control as="textarea" rows={2} name="alergias" value={formulario.alergias} onChange={handleChange} />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Enfermedades crónicas</Form.Label>
              <Form.Control as="textarea" rows={2} name="enfermedades_cronicas" value={formulario.enfermedades_cronicas} onChange={handleChange} />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Notas adicionales</Form.Label>
              <Form.Control as="textarea" rows={2} name="notas_adicionales" value={formulario.notas_adicionales} onChange={handleChange} />
            </Form.Group>
          </Col>
        </Row>

        <Button variant="primary" type="submit">Registrar Paciente</Button>
      </Form>
    </Container>
  );
};

export default RegistroPaciente;
