import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../auth/AuthContext';
import axios from 'axios';
import Swal from 'sweetalert2';
import 'bootstrap/dist/css/bootstrap.min.css';

const Usuarios = () => {
  const { usuario, token } = useContext(AuthContext);
  const [usuarios, setUsuarios] = useState([]);
  const [roles, setRoles] = useState([]);
  const [paginaActual, setPaginaActual] = useState(1);
  const [editandoUsuario, setEditandoUsuario] = useState(null);

  const registrosPorPagina = 5;
  const totalPaginas = Math.ceil(usuarios.length / registrosPorPagina);
  const usuariosPaginados = usuarios.slice(
    (paginaActual - 1) * registrosPorPagina,
    paginaActual * registrosPorPagina
  );

  const [nuevoUsuario, setNuevoUsuario] = useState({
    nombre: '',
    correo: '',
    password: '',
    cargo: '',
    id_rol: ''
  });

  useEffect(() => {
    obtenerUsuarios();
    obtenerRoles();
  }, []);

  const obtenerUsuarios = async () => {
    try {
      const respuesta = await axios.get('http://localhost:3001/api/usuarios', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsuarios(respuesta.data);
    } catch (error) {
      console.error('Error al obtener usuarios:', error);
    }
  };

  const obtenerRoles = async () => {
    try {
      const respuesta = await axios.get('http://localhost:3001/api/usuarios/roles', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRoles(respuesta.data);
    } catch (error) {
      console.error('Error al obtener roles:', error);
    }
  };

  const cambiarEstado = async (id_usuario, estadoActual) => {
    const nuevoEstado = estadoActual === 1 ? 0 : 1;
    const confirmacion = await Swal.fire({
      title: '¿Estás seguro?',
      text: `¿Deseas ${nuevoEstado === 1 ? 'habilitar' : 'deshabilitar'} este usuario?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, confirmar',
      cancelButtonText: 'Cancelar',
    });

    if (confirmacion.isConfirmed) {
      try {
        await axios.put(
          `http://localhost:3001/api/usuarios/${id_usuario}/estado`,
          { estado: nuevoEstado },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        Swal.fire('¡Éxito!', 'Estado del usuario actualizado.', 'success');
        obtenerUsuarios();
      } catch (error) {
        console.error('Error al actualizar estado:', error);
        Swal.fire('Error', 'No se pudo actualizar el estado del usuario.', 'error');
      }
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === 'id_rol') {
      const selectedRol = value;
      const selectedRolNombre = roles.find(rol => rol.id_rol.toString() === selectedRol)?.nombre_rol;
      setNuevoUsuario(prev => ({
        ...prev,
        id_rol: selectedRol,
        cargo: selectedRolNombre === 'ADMIN' ? 'ADMIN' : ''
      }));
    } else {
      setNuevoUsuario({ ...nuevoUsuario, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:3001/api/usuarios', nuevoUsuario, {
        headers: { Authorization: `Bearer ${token}` },
      });
      Swal.fire('Usuario creado', 'El usuario ha sido registrado exitosamente', 'success');
      setNuevoUsuario({ nombre: '', correo: '', password: '', cargo: '', id_rol: '' });
      obtenerUsuarios();
    } catch (error) {
      Swal.fire('Error', 'No se pudo registrar el usuario', 'error');
    }
  };

  const esAdmin = roles.find(rol => rol.id_rol.toString() === nuevoUsuario.id_rol)?.nombre_rol === 'ADMIN';

  const abrirModalEditar = (usuario) => {
    setEditandoUsuario({ ...usuario, password: '' });
  };

  const cerrarModalEditar = () => {
    setEditandoUsuario(null);
  };

  const handleEditarChange = (e) => {
    const { name, value } = e.target;

    if (name === 'id_rol') {
      const selectedRolNombre = roles.find(rol => rol.id_rol.toString() === value)?.nombre_rol;
      setEditandoUsuario(prev => ({
        ...prev,
        id_rol: value,
        cargo: selectedRolNombre === 'ADMIN' ? 'ADMIN' : prev.cargo
      }));
    } else {
      setEditandoUsuario(prev => ({ ...prev, [name]: value }));
    }
  };

  const guardarCambios = async () => {
    try {
      await axios.put(`http://localhost:3001/api/usuarios/${editandoUsuario.id_usuario}`, editandoUsuario, {
        headers: { Authorization: `Bearer ${token}` },
      });
      Swal.fire('Usuario actualizado', 'Los cambios se han guardado correctamente', 'success');
      obtenerUsuarios();
      cerrarModalEditar();
    } catch (error) {
      Swal.fire('Error', 'No se pudo actualizar el usuario', 'error');
    }
  };

  return (
    <div className="container mt-4">
      <h2 className="mb-4">Gestión de Usuarios</h2>

      {/* Formulario de Registro */}
      <form className="mb-4 border p-4 rounded bg-light" onSubmit={handleSubmit}>
        <h5>Registrar Nuevo Usuario</h5>
        <div className="row">
          <div className="col-md-4 mb-3">
            <label>Nombre</label>
            <input className="form-control" type="text" name="nombre" value={nuevoUsuario.nombre} onChange={handleChange} required />
          </div>
          <div className="col-md-4 mb-3">
            <label>Correo</label>
            <input className="form-control" type="email" name="correo" value={nuevoUsuario.correo} onChange={handleChange} required />
          </div>
          <div className="col-md-4 mb-3">
            <label>Contraseña</label>
            <input className="form-control" type="password" name="password" value={nuevoUsuario.password} onChange={handleChange} required />
          </div>
          <div className="col-md-4 mb-3">
            <label>Rol</label>
            <select className="form-control" name="id_rol" value={nuevoUsuario.id_rol} onChange={handleChange} required>
              <option value="">Seleccione un rol</option>
              {roles.map((rol) => (
                <option key={rol.id_rol} value={rol.id_rol}>{rol.nombre_rol}</option>
              ))}
            </select>
          </div>
          <div className="col-md-4 mb-3">
            <label>Cargo</label>
            <input
              className="form-control"
              type="text"
              name="cargo"
              value={nuevoUsuario.cargo}
              onChange={handleChange}
              required
              disabled={esAdmin}
            />
          </div>
        </div>
        <button className="btn btn-primary" type="submit">Registrar</button>
      </form>

      {/* Tabla de Usuarios */}
      <table className="table table-bordered table-hover">
        <thead className="thead-dark">
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Correo</th>
            <th>Rol</th>
            <th>Cargo</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {usuariosPaginados.map((user) => (
            <tr key={user.id_usuario}>
              <td>{user.id_usuario}</td>
              <td>{user.nombre}</td>
              <td>{user.correo}</td>
              <td>{user.rol}</td>
              <td>{user.cargo}</td>
              <td>{user.estado === 1 ? 'Activo' : 'Inactivo'}</td>
              <td>
                <button className="btn btn-warning btn-sm me-1" onClick={() => abrirModalEditar(user)}>Editar</button>
                <button
                  className={`btn btn-sm ${user.estado === 1 ? 'btn-danger' : 'btn-success'}`}
                  onClick={() => cambiarEstado(user.id_usuario, user.estado)}
                >
                  {user.estado === 1 ? 'Deshabilitar' : 'Habilitar'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Paginación */}
      <div className="d-flex justify-content-center mt-3">
      <nav>
        <ul className="pagination">
          {Array.from({ length: totalPaginas }, (_, index) => (
            <li key={index} className={`page-item ${paginaActual === index + 1 ? 'active' : ''}`}>
              <button className="page-link" onClick={() => setPaginaActual(index + 1)}>{index + 1}</button>
            </li>
          ))}
        </ul>
      </nav>
      </div>
      

      {/* Modal de Edición */}
      {editandoUsuario && (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Editar Usuario</h5>
                <button type="button" className="btn-close" onClick={cerrarModalEditar}></button>
              </div>
              <div className="modal-body">
                <input className="form-control mb-2" type="text" name="nombre" value={editandoUsuario.nombre} onChange={handleEditarChange} />
                <input className="form-control mb-2" type="email" name="correo" value={editandoUsuario.correo} onChange={handleEditarChange} />
                <input className="form-control mb-2" type="password" name="password" value={editandoUsuario.password} onChange={handleEditarChange} placeholder="Contraseña (opcional)" />
                <select className="form-control mb-2" name="id_rol" value={editandoUsuario.id_rol} onChange={handleEditarChange}>
                  <option value="">Seleccione un rol</option>
                  {roles.map((rol) => (
                    <option key={rol.id_rol} value={rol.id_rol}>{rol.nombre_rol}</option>
                  ))}
                </select>
                <input
                  className="form-control mb-2"
                  type="text"
                  name="cargo"
                  value={editandoUsuario.cargo}
                  onChange={handleEditarChange}
                  disabled={roles.find(rol => rol.id_rol.toString() === editandoUsuario.id_rol)?.nombre_rol === 'ADMIN'}
                />
              </div>
              <div className="modal-footer">
                <button className="btn btn-primary" onClick={guardarCambios}>Guardar cambios</button>
                <button className="btn btn-secondary" onClick={cerrarModalEditar}>Cancelar</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Usuarios;
