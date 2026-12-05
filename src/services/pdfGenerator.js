const PDFDocument = require('pdfkit');

function texto(doc, label, value) {
  doc.font('Helvetica-Bold').text(label, { continued: true });
  doc.font('Helvetica').text(` ${value ?? ''}`);
}

function crearPdfPersonas({ personas, correoSolicitante, generadoEn }) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margins: { top: 48, bottom: 58, left: 48, right: 48 },
      bufferPages: true,
      info: { Title: 'Reporte de personal', Author: 'Microservicio de reportes' },
    });
    const chunks = [];
    doc.on('data', chunk => chunks.push(chunk));
    doc.on('error', reject);
    doc.on('end', () => resolve(Buffer.concat(chunks)));

    doc.font('Helvetica-Bold').fontSize(20).text('Reporte de personal', { align: 'center' });
    doc.moveDown(0.7);
    doc.fontSize(10);
    texto(doc, 'Generado:', generadoEn.toLocaleString('es-CO', { timeZone: 'America/Bogota' }));
    texto(doc, 'Solicitado por:', correoSolicitante || 'No disponible');
    texto(doc, 'Total de personas activas:', personas.length);
    doc.moveDown();

    if (personas.length === 0) {
      doc.font('Helvetica').fontSize(12).text('No hay personas activas registradas.');
    } else {
      personas.forEach((persona, index) => {
        doc.font('Helvetica-Bold').fontSize(13)
          .text(`${index + 1}. ${persona.nombre || ''} ${persona.apellido || ''}`.trim());
        doc.moveDown(0.25);
        doc.font('Helvetica').fontSize(10);
        texto(doc, 'Fecha de nacimiento:', persona.fechaNacimiento || 'No disponible');
        texto(doc, 'Edad:', persona.edad ?? 'No disponible');
        texto(doc, 'Ciudad:', persona.ciudad || 'No disponible');
        doc.moveDown(0.35);

        doc.font('Helvetica-Bold').text('Teléfonos');
        doc.font('Helvetica');
        if (!Array.isArray(persona.telefonos) || persona.telefonos.length === 0) {
          doc.text('Sin registros');
        } else {
          persona.telefonos.forEach(phone => {
            doc.text(`• ${phone.numero} | ${phone.tipo} | ${phone.activo ? 'Activo' : 'Inactivo'}`);
          });
        }
        doc.moveDown(0.35);

        doc.font('Helvetica-Bold').text('Perfiles sociales');
        doc.font('Helvetica');
        if (!Array.isArray(persona.perfilesSociales) || persona.perfilesSociales.length === 0) {
          doc.text('Sin registros');
        } else {
          persona.perfilesSociales.forEach(profile => {
            doc.text(`${profile.nombreRed || 'Red social'}: ${profile.urlPerfil || ''}`, {
              width: doc.page.width - doc.page.margins.left - doc.page.margins.right,
              link: profile.urlPerfil,
            });
          });
        }
        doc.moveDown(0.8);
      });
    }

    const range = doc.bufferedPageRange();
    for (let page = range.start; page < range.start + range.count; page += 1) {
      doc.switchToPage(page);
      doc.font('Helvetica').fontSize(9).fillColor('#555555')
        .text(`Página ${page + 1} de ${range.count}`,
          doc.page.margins.left,
          doc.page.height - 38,
          { width: doc.page.width - doc.page.margins.left - doc.page.margins.right, align: 'center' });
    }
    doc.end();
  });
}

module.exports = { crearPdfPersonas };
