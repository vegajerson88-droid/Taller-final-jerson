const express = require('express');
const controller = require('../controllers/authController');
const { autenticar } = require('../services/tokenService');

const router = express.Router();
const asyncRoute = handler => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);

router.post('/registro', asyncRoute(controller.registrar));
router.post('/verificar', asyncRoute(controller.verificar));
router.post('/reenviar-verificacion', asyncRoute(controller.reenviar));
router.post('/login', asyncRoute(controller.login));
router.get('/google', asyncRoute((req, res) => controller.iniciarProveedor('google', req, res)));
router.get('/google/callback', asyncRoute((req, res) => controller.callbackProveedor('google', req, res)));
router.get('/facebook', asyncRoute((req, res) => controller.iniciarProveedor('facebook', req, res)));
router.get('/facebook/callback', asyncRoute((req, res) => controller.callbackProveedor('facebook', req, res)));
router.post('/oauth/token', asyncRoute(controller.tokenOAuth));
router.get('/oauth/resultado', asyncRoute(controller.resultado));
router.get('/perfil', autenticar, asyncRoute(controller.perfil));

module.exports = router;
