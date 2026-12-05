const jwt = require('jsonwebtoken');
const { AppError } = require('../utils/errores');

function autenticar(req, res, next) {
  try {
    const match = (req.get('authorization') || '').match(/^Bearer\s+(.+)$/i);
    if (!match) throw new Error('missing');
    req.cuenta = jwt.verify(match[1], process.env.JWT_SECRET, { algorithms: ['HS256'] });
    next();
  } catch {
    next(new AppError(401, 'Token ausente, inválido o expirado'));
  }
}

module.exports = { autenticar };
