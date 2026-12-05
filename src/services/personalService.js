const repository = require('../models/personalRepository');
const Persona = require('../models/Persona');
const Telefono = require('../models/Telefono');
const RedSocial = require('../models/RedSocial');
const PerfilSocial = require('../models/PerfilSocial');
const validation = require('./validaciones');
const { AppError } = require('../utils/errores');

function personaDTO(row) {
  return {
    ...new Persona(row).toJSON(),
    telefonos: (row.telefonos || []).map(phone => new Telefono(phone).toJSON()),
    perfilesSociales: (row.perfilesSociales || []).map(profile => new PerfilSocial(profile).toJSON()),
  };
}

function telefonoDTO(row) {
  return new Telefono(row).toJSON();
}

function redDTO(row) {
  return new RedSocial(row).toJSON();
}

function perfilDTO(row) {
  return new PerfilSocial(row).toJSON();
}

function mapearError(error) {
  if (error.code === '23503') throw new AppError(400, 'La referencia indicada no existe o no está activa');
  if (error.code === '23505') throw new AppError(409, 'El registro ya existe o está relacionado con otro');
  throw error;
}

async function listarPersonas() {
  return (await repository.listarPersonas()).map(personaDTO);
}

async function obtenerPersona(id) {
  const row = await repository.obtenerPersona(validation.idPositivo(id));
  if (!row) throw new AppError(404, 'Persona no encontrada');
  return personaDTO(row);
}

async function crearPersona(input) {
  return personaDTO(await repository.crearPersona(validation.persona(input)));
}

async function actualizarPersona(id, input) {
  const row = await repository.actualizarPersona(validation.idPositivo(id), validation.persona(input));
  if (!row) throw new AppError(404, 'Persona no encontrada');
  return personaDTO(row);
}

async function eliminarPersona(id) {
  if (!await repository.eliminarPersona(validation.idPositivo(id))) throw new AppError(404, 'Persona no encontrada');
  return { mensaje: 'Persona eliminada' };
}

async function listarTelefonos(usuarioId) {
  const id = usuarioId === undefined ? undefined : validation.idPositivo(usuarioId, 'usuarioId');
  return (await repository.listarTelefonos(id)).map(telefonoDTO);
}

async function crearTelefono(input) {
  try {
    return telefonoDTO(await repository.crearTelefono(validation.datosTelefono(input)));
  } catch (error) { mapearError(error); }
}

async function actualizarTelefono(id, input) {
  try {
    const row = await repository.actualizarTelefono(validation.idPositivo(id), validation.datosTelefono(input));
    if (!row) throw new AppError(404, 'Teléfono no encontrado');
    return telefonoDTO(row);
  } catch (error) { mapearError(error); }
}

async function eliminarTelefono(id) {
  if (!await repository.eliminarTelefono(validation.idPositivo(id))) throw new AppError(404, 'Teléfono no encontrado');
  return { mensaje: 'Teléfono eliminado' };
}

async function listarRedes() {
  return (await repository.listarRedes()).map(redDTO);
}

async function crearRed(input) {
  try {
    return redDTO(await repository.crearRed(validation.redSocial(input)));
  } catch (error) { mapearError(error); }
}

async function actualizarRed(id, input) {
  try {
    const row = await repository.actualizarRed(validation.idPositivo(id), validation.redSocial(input));
    if (!row) throw new AppError(404, 'Red social no encontrada');
    return redDTO(row);
  } catch (error) { mapearError(error); }
}

async function eliminarRed(id) {
  try {
    if (!await repository.eliminarRed(validation.idPositivo(id))) throw new AppError(404, 'Red social no encontrada');
    return { mensaje: 'Red social eliminada' };
  } catch (error) { mapearError(error); }
}

async function listarPerfiles(usuarioId) {
  const id = usuarioId === undefined ? undefined : validation.idPositivo(usuarioId, 'usuarioId');
  return (await repository.listarPerfiles(id)).map(perfilDTO);
}

async function crearPerfil(input) {
  try {
    return perfilDTO(await repository.crearPerfil(validation.perfilSocial(input)));
  } catch (error) { mapearError(error); }
}

async function actualizarPerfil(redSocialId, usuarioId, input) {
  const data = validation.perfilSocial({
    redSocialId, usuarioId, urlPerfil: input?.urlPerfil,
  });
  const row = await repository.actualizarPerfil(data.redSocialId, data.usuarioId, data.urlPerfil);
  if (!row) throw new AppError(404, 'Perfil social no encontrado');
  return perfilDTO(row);
}

async function eliminarPerfil(redSocialId, usuarioId) {
  if (!await repository.eliminarPerfil(
    validation.idPositivo(redSocialId, 'redSocialId'),
    validation.idPositivo(usuarioId, 'usuarioId'),
  )) throw new AppError(404, 'Perfil social no encontrado');
  return { mensaje: 'Perfil social eliminado' };
}

module.exports = {
  listarPersonas, obtenerPersona, crearPersona, actualizarPersona, eliminarPersona,
  listarTelefonos, crearTelefono, actualizarTelefono, eliminarTelefono,
  listarRedes, crearRed, actualizarRed, eliminarRed,
  listarPerfiles, crearPerfil, actualizarPerfil, eliminarPerfil,
};
