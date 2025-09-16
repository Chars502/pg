import React from 'react';
import logo from '../assets/mspas-logo.jpg';
const API_URL = process.env.REACT_APP_BACKEND_URL ;
const Home = () => {
  return (
    <div className="container d-flex flex-column align-items-center justify-content-center min-vh-100 bg-light p-4 rounded shadow-lg">
      <img
        src={logo}
        alt="Logo del Centro de Salud"
        className="img-fluid mb-4"
        style={{ maxWidth: '280px' }}
      />

      <h2 className="text-center fw-bold mb-4">
        Bienvenido al Sistema de Vacunación del Centro de Salud
      </h2>

      <div className="text-center px-3 px-md-5">
        <p className="lead text-justify mb-3">
          <strong>Misión:</strong> Brindar servicios de salud de calidad mediante un control eficiente y seguro del proceso de vacunación,
          garantizando la trazabilidad, seguridad y acceso equitativo a la atención médica.
        </p>

        <p className="lead text-justify">
          <strong>Visión:</strong> Ser un centro de salud referente en la gestión de vacunas, apoyándonos en la tecnología para mejorar la cobertura,
          seguimiento y prevención de enfermedades a través de una atención personalizada y oportuna.
        </p>
      </div>
    </div>
  );
};

export default Home;
