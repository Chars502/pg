const verificarRolAdmin = (req, res, next) => {
  const usuario = req.usuario;

  if (!usuario || usuario.rol !== 'ADMIN') {
    return res.status(403).json({ mensaje: 'Acceso denegado. Se requiere rol ADMIN' });
  }

  next();
};

module.exports = verificarRolAdmin;
