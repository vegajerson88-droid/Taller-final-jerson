require('dotenv').config();
const app = require('./config/app');

const port = Number(process.env.PORT || 3002);
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET debe tener al menos 32 caracteres');
}
if (!process.env.GESTION_SERVICE_URL) throw new Error('Falta configurar GESTION_SERVICE_URL');

const server = app.listen(port, () => console.log(`Servicio de reportes activo en el puerto ${port}`));

function shutdown() {
  server.close(() => process.exit(0));
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
