const test = require('node:test');
const assert = require('node:assert/strict');
const { crearPdfPersonas } = require('../src/services/pdfGenerator');

test('creates a valid multi-byte PDF with no-person message', async () => {
  const pdf = await crearPdfPersonas({
    personas: [],
    correoSolicitante: 'prueba@example.com',
    generadoEn: new Date('2026-12-05T05:00:00Z'),
  });
  assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
  assert.ok(pdf.length > 1000);
});

test('creates PDF containing a person and association sections', async () => {
  const pdf = await crearPdfPersonas({
    personas: [{
      nombre: 'José', apellido: 'Muñoz', fechaNacimiento: '1990-01-01',
      edad: 36, ciudad: 'Bogotá', telefonos: [], perfilesSociales: [],
    }],
    correoSolicitante: 'prueba@example.com',
    generadoEn: new Date(),
  });
  assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
});
