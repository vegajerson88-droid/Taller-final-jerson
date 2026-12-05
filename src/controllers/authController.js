const authService = require('../services/authService');
const { AppError } = require('../utils/errores');

async function registrar(req, res) {
  const cuenta = await authService.registrar(req.body);
  res.status(201).json({ mensaje: 'Cuenta creada. Revise su correo para verificarla.', cuenta });
}

async function verificar(req, res) {
  res.json(await authService.verificarCorreo(req.body || {}));
}

async function reenviar(req, res) {
  res.json(await authService.reenviar(req.body?.correo));
}

async function login(req, res) {
  res.json(await authService.login(req.body || {}));
}

async function iniciarProveedor(provider, req, res) {
  res.redirect(await authService.autorizarUrl(provider));
}

async function callbackProveedor(provider, req, res) {
  const destination = await authService.iniciarOAuth(provider, req.query);
  res.redirect(destination);
}

async function resultado(req, res) {
  const codigo = typeof req.query.codigo === 'string' ? req.query.codigo : '';
  res.type('html').send(`<!doctype html><html lang="es"><meta charset="utf-8"><title>Autorización completada</title><body><h1>Autorización completada</h1><p>Código de un solo uso (válido por 5 minutos):</p><code>${escapeHtml(codigo)}</code></body></html>`);
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[char]));
}

async function tokenOAuth(req, res) {
  const codigo = req.body?.codigo;
  if (typeof codigo !== 'string') throw new AppError(400, 'El campo codigo es obligatorio');
  res.json(await authService.canjearCodigo(codigo));
}

async function perfil(req, res) {
  res.json(await authService.perfil(req.cuenta.sub));
}

module.exports = {
  registrar, verificar, reenviar, login, iniciarProveedor, callbackProveedor,
  resultado, tokenOAuth, perfil,
};
