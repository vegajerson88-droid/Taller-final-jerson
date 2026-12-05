const reporteService = require('../services/reporteService');

async function personas(req, res) {
  const pdf = await reporteService.generarReportePersonas(
    req.get('authorization'),
    req.cuenta.email,
  );
  const fecha = new Date().toISOString().slice(0, 10);
  res.status(200)
    .type('application/pdf')
    .set('Content-Disposition', `attachment; filename="reporte_personas_${fecha}.pdf"`)
    .send(pdf);
}

module.exports = { personas };
