const { obtenerPersonas } = require('./gestionClient');
const { crearPdfPersonas } = require('./pdfGenerator');

async function generarReportePersonas(authorization, correoSolicitante) {
  const personas = await obtenerPersonas(authorization);
  return crearPdfPersonas({
    personas,
    correoSolicitante,
    generadoEn: new Date(),
  });
}

module.exports = { generarReportePersonas };
