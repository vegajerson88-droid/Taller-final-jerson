const express = require('express');
const controller = require('../controllers/personalController');
const { autenticar } = require('../services/tokenService');

const router = express.Router();
const asyncRoute = handler => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);

router.use(autenticar);

router.get('/usuarios', asyncRoute(controller.usuarios));
router.get('/usuarios/:id', asyncRoute(controller.usuario));
router.post('/usuarios', asyncRoute(controller.crearUsuario));
router.put('/usuarios/:id', asyncRoute(controller.actualizarUsuario));
router.delete('/usuarios/:id', asyncRoute(controller.eliminarUsuario));

router.get('/telefonos', asyncRoute(controller.telefonos));
router.get('/telefonos/usuario/:usuarioId', asyncRoute(controller.telefonosUsuario));
router.post('/telefonos', asyncRoute(controller.crearTelefono));
router.put('/telefonos/:id', asyncRoute(controller.actualizarTelefono));
router.delete('/telefonos/:id', asyncRoute(controller.eliminarTelefono));

router.get('/redes-sociales', asyncRoute(controller.redes));
router.post('/redes-sociales', asyncRoute(controller.crearRed));
router.put('/redes-sociales/:id', asyncRoute(controller.actualizarRed));
router.delete('/redes-sociales/:id', asyncRoute(controller.eliminarRed));

router.get('/perfiles-sociales', asyncRoute(controller.perfiles));
router.get('/perfiles-sociales/usuario/:usuarioId', asyncRoute(controller.perfilesUsuario));
router.post('/perfiles-sociales', asyncRoute(controller.crearPerfil));
router.put('/perfiles-sociales/:redSocialId/:usuarioId', asyncRoute(controller.actualizarPerfil));
router.delete('/perfiles-sociales/:redSocialId/:usuarioId', asyncRoute(controller.eliminarPerfil));

module.exports = router;
