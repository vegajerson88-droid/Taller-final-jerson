const express = require('express');
const cors = require('cors');
const routes = require('../routes/reporteRoutes');
const { manejadorErrores, AppError } = require('../utils/errores');

const app = express();
const origins = (process.env.CORS_ORIGINS || '*').split(',').map(value => value.trim());

app.use(cors({ origin: origins.includes('*') ? '*' : origins }));
app.get('/', (req, res) => res.json({ servicio: 'reportes', estado: 'activo' }));
app.use('/api/reportes', routes);
app.use((req, res, next) => next(new AppError(404, 'Ruta no encontrada')));
app.use(manejadorErrores);

module.exports = app;
