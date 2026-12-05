const { AppError } = require('../utils/errores');

function validarCorreo(value) {
  const correo = typeof value === 'string' ? value.trim().toLowerCase() : '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
    throw new AppError(400, 'Datos inválidos', [{ campo: 'correo', mensaje: 'Debe ser un correo válido' }]);
  }
  return correo;
}

function validarRegistro({ correo, password, nombre }) {
  const normalizedEmail = validarCorreo(correo);
  const detalles = [];
  if (typeof password !== 'string' || password.length < 8 || !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) || !/\d/.test(password)) {
    detalles.push({ campo: 'password', mensaje: 'Debe tener mínimo 8 caracteres, mayúscula, minúscula y número' });
  }
  if (typeof nombre !== 'string' || nombre.trim().length < 1 || nombre.trim().length > 150) {
    detalles.push({ campo: 'nombre', mensaje: 'Es obligatorio y admite máximo 150 caracteres' });
  }
  if (detalles.length) throw new AppError(400, 'Datos inválidos', detalles);
  return { correo: normalizedEmail, password, nombre: nombre.trim() };
}

module.exports = { validarCorreo, validarRegistro };
