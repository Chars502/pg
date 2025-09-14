const jwt = require('jsonwebtoken');

const verificarToken = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1]; // Formato: Bearer <token>

  if (!token) {
    return res.status(401).json({ mensaje: "Token no proporcionado" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = {
      id: decoded.id,
      nombre: decoded.nombre,
      rol: decoded.rol,
      cargo: decoded.cargo
    };
    next();
  } catch (error) {
    return res.status(403).json({ mensaje: "Token inválido" });
  }
};

module.exports = verificarToken;
