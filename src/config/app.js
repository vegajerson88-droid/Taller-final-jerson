const express = require('express');
const cors = require('cors');
const routes = require('../routes/personalRoutes');
const { manejadorErrores, AppError } = require('../utils/errores');

const app = express();
const origins = (process.env.CORS_ORIGINS || '*').split(',').map(value => value.trim());

app.use(cors({ origin: origins.includes('*') ? '*' : origins }));
app.use(express.json({ limit: '32kb' }));
app.get('/', (req, res) => res.json({ servicio: 'gestion-personal', estado: 'activo' }));
app.use('/api', routes);
app.use((req, res, next) => next(new AppError(404, 'Ruta no encontrada')));
app.use(manejadorErrores);

module.exports = app;
