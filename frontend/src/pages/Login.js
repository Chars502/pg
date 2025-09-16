import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { AuthContext } from "../auth/AuthContext";
import {
  Container,
  Form,
  Button,
  Card,
  Alert,
  Row,
  Col,
  InputGroup,
} from "react-bootstrap";
import { FaUser, FaLock } from "react-icons/fa";
import mspasLogo from "../assets/mspas-logo.jpg"; // ✅ Ajusta la ruta si tu logo está en otra carpeta
const API_URL = process.env.REACT_APP_BACKEND_URL ;
export default function Login() {
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [error, setError] = useState(null);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    try {
      const response = await axios.post(`${API_URL}/api/auth/login`, {
        correo,
        contrasena,
      });

      const { token, usuario } = response.data;
      login(usuario, token);
      navigate("/home");

    } catch (err) {
      console.error("Error al iniciar sesión:", err);
      
      // ✅ Extrae mensaje desde el backend si lo hay
      const mensaje = err.response?.data?.mensaje || 'Error al iniciar sesión';
      setError(mensaje);
    }
  };

  return (
    <Container fluid className="d-flex align-items-center justify-content-center vh-100 bg-light">
      <Row className="w-100 justify-content-center">
        <Col xs={10} sm={8} md={6} lg={4}>
          <Card className="shadow p-4">
            <div className="text-center mb-4">
              <img
                src={mspasLogo}
                alt="Logo MSPAS"
                style={{
                  width: "120px",
                  height: "auto",
                  objectFit: "contain",
                  marginBottom: "10px",
                }}
              />
              <h3 className="mt-2">Iniciar Sesión</h3>
              <p className="text-muted" style={{ fontSize: "0.9rem" }}>
                Sistema de Registro y Control de Vacunación
              </p>
            </div>

            {error && <Alert variant="danger">{error}</Alert>}

            <Form onSubmit={handleSubmit}>
              <Form.Group className="mb-3" controlId="formCorreo">
                <Form.Label>Correo electrónico</Form.Label>
                <InputGroup>
                  <InputGroup.Text>
                    <FaUser />
                  </InputGroup.Text>
                  <Form.Control
                    type="email"
                    placeholder="Ingrese su correo"
                    value={correo}
                    onChange={(e) => setCorreo(e.target.value)}
                    required
                  />
                </InputGroup>
              </Form.Group>

              <Form.Group className="mb-4" controlId="formContrasena">
                <Form.Label>Contraseña</Form.Label>
                <InputGroup>
                  <InputGroup.Text>
                    <FaLock />
                  </InputGroup.Text>
                  <Form.Control
                    type="password"
                    placeholder="Ingrese su contraseña"
                    value={contrasena}
                    onChange={(e) => setContrasena(e.target.value)}
                    required
                  />
                </InputGroup>
              </Form.Group>

              <Button variant="primary" type="submit" className="w-100">
                Entrar
              </Button>
            </Form>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}
