import { NavLink, useNavigate } from "react-router-dom";
import "./Menu.css";
import logo from "../assets/mspas-logo.jpg";
import { useState, useContext } from "react";
import { AuthContext } from "../auth/AuthContext";
import {
  FaHome,
  FaUserPlus,
  FaSyringe,
  FaClipboardList,
  FaSearch,
  FaCalendarAlt,
  FaChartBar,
  FaUsers,
  FaSignOutAlt,
} from "react-icons/fa";

export default function Menu() {
  const [isOpen, setIsOpen] = useState(false);
  const { logout, usuario } = useContext(AuthContext);
  const navigate = useNavigate();

  const toggleMenu = () => setIsOpen(!isOpen);

  const closeMenu = () => {
    if (window.innerWidth <= 768) {
      setIsOpen(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <>
      <button className="menu-toggle" onClick={toggleMenu}>
        ☰
      </button>

      <div className={`sidebar ${isOpen ? "open" : ""}`}>
        <div className="sidebar-header text-center">
          <img src={logo} alt="Logo MSPAS" className="logo-img" />
          <p className="sidebar-subtitle">
            Sistema de Registro y <br />
            Optimización de Procesos de Vacunación
          </p>
        </div>

        <ul className="nav flex-column mt-3">
          <li>
            <NavLink to="/home" className="nav-link" onClick={closeMenu}>
              <FaHome className="me-2" /> Inicio
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/registrar-paciente"
              className="nav-link"
              onClick={closeMenu}
            >
              <FaUserPlus className="me-2" /> Registrar Paciente
            </NavLink>
          </li>

          <li>
            <NavLink
              to="/registro-vacuna"
              className="nav-link"
              onClick={closeMenu}
            >
              <FaClipboardList className="me-2" /> Registro de Vacuna
            </NavLink>
          </li>



          {usuario?.rol === "ADMIN" && (
            <li>
              <NavLink
                to="/agregar-vacuna"
                className="nav-link"
                onClick={closeMenu}
              >
                <FaSyringe className="me-2" /> Agregar Vacuna
              </NavLink>
            </li>
          )}

          <li>
            <NavLink to="/consulta" className="nav-link" onClick={closeMenu}>
              <FaSearch className="me-2" /> Consulta
            </NavLink>
          </li>
          <li>
            <NavLink to="/agenda" className="nav-link" onClick={closeMenu}>
              <FaCalendarAlt className="me-2" /> Agenda
            </NavLink>
          </li>
          <li>
            <NavLink to="/reportes" className="nav-link" onClick={closeMenu}>
              <FaChartBar className="me-2" /> Reportes
            </NavLink>
          </li>
          {usuario?.rol === "ADMIN" && (
            <li>
              <NavLink
                to="/usuarios"
                className="nav-link"
                onClick={closeMenu}
              >
                <FaUsers className="me-2" /> Usuarios
              </NavLink>
            </li>
          )}
        </ul>

        <div className="logout-section mt-auto">
          <button
            className="btn btn-outline-light w-100"
            onClick={handleLogout}
          >
            <FaSignOutAlt className="me-2" /> Cerrar sesión
          </button>
        </div>
      </div>
    </>
  );
}
