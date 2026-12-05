const jwt = require('jsonwebtoken');
const { AppError } = require('../utils/errores');

function emitir(cuenta) {
  return jwt.sign({ sub: String(cuenta.id), email: cuenta.correo }, process.env.JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
  });
}

function verificar(token) {
  return jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
}

function autenticar(req, res, next) {
  try {
    const header = req.get('authorization') || '';
    const match = header.match(/^Bearer\s+(.+)$/i);
    if (!match) throw new Error('missing');
    req.cuenta = verificar(match[1]);
    next();
  } catch {
    next(new AppError(401, 'Token ausente, inválido o expirado'));
  }
}

module.exports = { emitir, verificar, autenticar };
