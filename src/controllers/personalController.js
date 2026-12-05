const service = require('../services/personalService');

async function usuarios(req, res) {
  res.json(await service.listarPersonas());
}

async function usuario(req, res) {
  res.json(await service.obtenerPersona(req.params.id));
}

async function crearUsuario(req, res) {
  res.status(201).json(await service.crearPersona(req.body));
}

async function actualizarUsuario(req, res) {
  res.json(await service.actualizarPersona(req.params.id, req.body));
}

async function eliminarUsuario(req, res) {
  res.json(await service.eliminarPersona(req.params.id));
}

async function telefonos(req, res) {
  res.json(await service.listarTelefonos());
}

async function telefonosUsuario(req, res) {
  res.json(await service.listarTelefonos(req.params.usuarioId));
}

async function crearTelefono(req, res) {
  res.status(201).json(await service.crearTelefono(req.body));
}

async function actualizarTelefono(req, res) {
  res.json(await service.actualizarTelefono(req.params.id, req.body));
}

async function eliminarTelefono(req, res) {
  res.json(await service.eliminarTelefono(req.params.id));
}

async function redes(req, res) {
  res.json(await service.listarRedes());
}

async function crearRed(req, res) {
  res.status(201).json(await service.crearRed(req.body));
}

async function actualizarRed(req, res) {
  res.json(await service.actualizarRed(req.params.id, req.body));
}

async function eliminarRed(req, res) {
  res.json(await service.eliminarRed(req.params.id));
}

async function perfiles(req, res) {
  res.json(await service.listarPerfiles());
}

async function perfilesUsuario(req, res) {
  res.json(await service.listarPerfiles(req.params.usuarioId));
}

async function crearPerfil(req, res) {
  res.status(201).json(await service.crearPerfil(req.body));
}

async function actualizarPerfil(req, res) {
  res.json(await service.actualizarPerfil(req.params.redSocialId, req.params.usuarioId, req.body));
}

async function eliminarPerfil(req, res) {
  res.json(await service.eliminarPerfil(req.params.redSocialId, req.params.usuarioId));
}

module.exports = {
  usuarios, usuario, crearUsuario, actualizarUsuario, eliminarUsuario,
  telefonos, telefonosUsuario, crearTelefono, actualizarTelefono, eliminarTelefono,
  redes, crearRed, actualizarRed, eliminarRed,
  perfiles, perfilesUsuario, crearPerfil, actualizarPerfil, eliminarPerfil,
};
