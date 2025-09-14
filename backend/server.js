const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const authRoutes = require('./routes/authRoutes');
const usuariosRoutes = require('./routes/usuariosRoutes');
const vacunasRoutes = require('./routes/vacunasRoutes');


require('dotenv').config();
const pacientesRoutes = require('./routes/pacientesRoutes');
const vacunacionRoutes = require('./routes/vacunacionRoutes');
const reportesRoutes = require('./routes/reportesRoutes');


dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/pacientes', pacientesRoutes);
app.use('/api/vacunacion', vacunacionRoutes);
app.use('/api', reportesRoutes);
app.use('/api', usuariosRoutes);
app.use('/api', vacunasRoutes);


app.use('/api/auth', authRoutes);
app.use('/api/vacunas', vacunasRoutes); // obtiene vacunas

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Servidor backend corriendo en el puerto ${PORT}`);
});
