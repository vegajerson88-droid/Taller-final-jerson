require('dotenv').config();
const app = require('./config/app');
const { verificarConexion } = require('./config/database');

const port = Number(process.env.PORT || 3001);
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET debe tener al menos 32 caracteres');
}
if (!process.env.DATABASE_URL) {
  throw new Error('Falta configurar DATABASE_URL');
}

const server = app.listen(port, () => console.log(`Servicio de autenticación activo en el puerto ${port}`));
verificarConexion().catch(error => console.error('No se pudo verificar conexión inicial a PostgreSQL:', error));

function shutdown() {
  server.close(() => process.exit(0));
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
