const { AppError } = require('../utils/errores');

function fallo(campo, mensaje) {
  throw new AppError(400, 'Datos inválidos', [{ campo, mensaje }]);
}

function texto(value, campo, max, required = true) {
  if (typeof value !== 'string' || (required && !value.trim()) || value.trim().length > max) {
    fallo(campo, `Debe ser texto${required ? ' obligatorio' : ''} de máximo ${max} caracteres`);
  }
  return value.trim();
}

function idPositivo(value, campo = 'id') {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) fallo(campo, 'Debe ser un entero positivo');
  return parsed;
}

function fechaNacimiento(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    fallo('fechaNacimiento', 'Use una fecha real con formato AAAA-MM-DD');
  }
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.valueOf()) || date.toISOString().slice(0, 10) !== value) {
    fallo('fechaNacimiento', 'Debe ser una fecha real');
  }
  if (date > new Date(new Date().toISOString().slice(0, 10))) {
    fallo('fechaNacimiento', 'No puede ser futura');
  }
  return value;
}

function calcularEdad(value) {
  const today = new Date();
  const birth = new Date(`${value}T00:00:00Z`);
  let age = today.getUTCFullYear() - birth.getUTCFullYear();
  if (today.getUTCMonth() < birth.getUTCMonth() ||
      (today.getUTCMonth() === birth.getUTCMonth() && today.getUTCDate() < birth.getUTCDate())) age -= 1;
  return age;
}

function telefono(value) {
  if (typeof value !== 'string' || !/^\+?\d{7,15}$/.test(value)) {
    fallo('numero', 'Debe tener entre 7 y 15 dígitos, con + inicial opcional');
  }
  return value;
}

function tipoTelefono(value) {
  const allowed = ['Celular', 'Fijo', 'Trabajo', 'Otro'];
  if (!allowed.includes(value)) fallo('tipo', `Debe ser uno de: ${allowed.join(', ')}`);
  return value;
}

function url(value, campo) {
  if (typeof value !== 'string' || !/^https?:\/\/\S+$/i.test(value)) {
    fallo(campo, 'Debe iniciar por http:// o https://');
  }
  try {
    new URL(value);
  } catch {
    fallo(campo, 'Debe ser una dirección web válida');
  }
  return value;
}

function persona(input = {}) {
  return {
    nombre: texto(input.nombre, 'nombre', 100),
    apellido: texto(input.apellido, 'apellido', 100),
    fechaNacimiento: fechaNacimiento(input.fechaNacimiento),
    ciudad: texto(input.ciudad, 'ciudad', 100),
  };
}

function datosTelefono(input = {}) {
  if (input.activo !== undefined && typeof input.activo !== 'boolean') {
    fallo('activo', 'Debe ser un valor booleano');
  }
  return {
    usuarioId: idPositivo(input.usuarioId, 'usuarioId'),
    numero: telefono(input.numero),
    tipo: tipoTelefono(input.tipo),
    activo: input.activo === undefined ? true : input.activo,
  };
}

function redSocial(input = {}) {
  return { nombre: texto(input.nombre, 'nombre', 80) };
}

function perfilSocial(input = {}) {
  return {
    redSocialId: idPositivo(input.redSocialId, 'redSocialId'),
    usuarioId: idPositivo(input.usuarioId, 'usuarioId'),
    urlPerfil: url(input.urlPerfil, 'urlPerfil'),
  };
}

module.exports = {
  texto, idPositivo, fechaNacimiento, calcularEdad, telefono, tipoTelefono, url,
  persona, datosTelefono, redSocial, perfilSocial,
};
