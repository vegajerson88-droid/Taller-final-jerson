const express = require('express');
const cors = require('cors');
const authRoutes = require('../routes/authRoutes');
const { manejadorErrores, AppError } = require('../utils/errores');

const app = express();
const origins = (process.env.CORS_ORIGINS || '*').split(',').map(value => value.trim());

app.use(cors({ origin: origins.includes('*') ? '*' : origins }));
app.use(express.json({ limit: '32kb' }));
app.get('/', (req, res) => res.json({ servicio: 'autenticacion', estado: 'activo' }));
app.use('/api/auth', authRoutes);
app.use((req, res, next) => next(new AppError(404, 'Ruta no encontrada')));
app.use(manejadorErrores);

module.exports = app;
