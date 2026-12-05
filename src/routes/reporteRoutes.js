const express = require('express');
const controller = require('../controllers/reporteController');
const { autenticar } = require('../services/tokenService');

const router = express.Router();
router.get('/personas', autenticar, (req, res, next) => {
  Promise.resolve(controller.personas(req, res)).catch(next);
});

module.exports = router;
