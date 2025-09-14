import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Menu from "./components/Menu";
import RegistroVacuna from "./pages/RegistroVacuna";
import ConsultaPacientes from "./pages/ConsultaPacientes";
import Reportes from "./pages/Reportes";
import Home from "./pages/Home";
import Login from "./pages/Login";
import { useContext } from "react";
import { AuthContext } from "./auth/AuthContext";
import { FaUserCircle } from "react-icons/fa";
import './App.css';
import './components/Menu.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import RegistroPaciente from './pages/RegistroPaciente';
import CalendarioProximasDosis from './pages/CalendarioProximasDosis';
import Usuarios from './pages/Usuarios'; // ✅ NUEVA IMPORTACIÓN
import PrivateRoute from './components/PrivateRoute';
import AgregarVacuna from './pages/AgregarVacuna';


function App() {
  const { autenticado, usuario } = useContext(AuthContext);
  console.log("👤 Usuario cargado en App.js:", usuario);

  return (
    <Router>
      {autenticado ? (
        <div className="content-area">
          <Menu />
          <div className="main-content">
            {/* 🔹 Topbar con icono y nombre del usuario */}
            <div className="topbar">
              {usuario && (
                <div className="usuario-topbar">
                  <FaUserCircle size={20} style={{ marginRight: "8px" }} />
                  <span>
                    {usuario.nombre}{" "}
                    <span className="usuario-rol">({usuario.rol})</span>
                  </span>
                </div>
              )}
            </div>

            <Routes>
              <Route path="/home" element={<Home />} />
              <Route path="/registrar-paciente" element={<RegistroPaciente />} />
              <Route
  path="/agregar-vacuna"
  element={
    <PrivateRoute rolesPermitidos={['ADMIN']}>
      <AgregarVacuna />
    </PrivateRoute>
  }
/>
              <Route path="/registro-vacuna" element={<RegistroVacuna />} />
              <Route path="/consulta" element={<ConsultaPacientes />} />
              <Route path="/agenda" element={<CalendarioProximasDosis />} />
              <Route path="/reportes" element={<Reportes />} />

{usuario?.rol === "ADMIN" && (
  <Route
    path="/usuarios"
    element={
      <PrivateRoute>
        <Usuarios />
      </PrivateRoute>
    }
  />
)}


              <Route path="/" element={<Home />} />
            </Routes>
          </div>
        </div>
      ) : (
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<Login />} />
        </Routes>
      )}
    </Router>
  );
}

export default App;
