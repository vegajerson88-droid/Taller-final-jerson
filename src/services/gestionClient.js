const { AppError } = require('../utils/errores');

function obtenerUrlGestion() {
  const base = process.env.GESTION_SERVICE_URL;
  if (!base) throw new AppError(503, 'El servicio de gestión no está configurado');
  let url;
  try {
    url = new URL('/api/usuarios', base);
  } catch {
    throw new AppError(503, 'La dirección del servicio de gestión no es válida');
  }
  const localHost = ['localhost', '127.0.0.1'].includes(url.hostname);
  if (url.protocol !== 'https:' && !(localHost && url.protocol === 'http:')) {
    throw new AppError(503, 'El servicio de gestión debe utilizar HTTPS');
  }
  return url;
}

async function obtenerPersonas(authorization) {
  const url = obtenerUrlGestion();
  const timeoutMs = Number(process.env.GESTION_TIMEOUT_MS || 90000);
  let response;
  try {
    response = await fetch(url, {
      headers: { Authorization: authorization, Accept: 'application/json' },
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (error) {
    console.error('Falló la comunicación con gestión de personal:', error);
    throw new AppError(503, 'El servicio de gestión no respondió a tiempo');
  }
  if (!response.ok) throw new AppError(502, 'El servicio de gestión devolvió un error');
  let people;
  try {
    people = await response.json();
  } catch {
    throw new AppError(502, 'El servicio de gestión devolvió una respuesta inválida');
  }
  if (!Array.isArray(people)) throw new AppError(502, 'El servicio de gestión devolvió datos inválidos');
  return people;
}

module.exports = { obtenerPersonas };
