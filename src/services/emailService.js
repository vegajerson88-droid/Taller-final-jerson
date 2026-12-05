const emailjs = require('@emailjs/nodejs');

async function enviarVerificacion(cuenta, codigo) {
  return emailjs.send(
    process.env.EMAILJS_SERVICE_ID,
    process.env.EMAILJS_TEMPLATE_ID,
    { to_email: cuenta.correo, nombre: cuenta.nombre, codigo },
    { publicKey: process.env.EMAILJS_PUBLIC_KEY, privateKey: process.env.EMAILJS_PRIVATE_KEY },
  );
}

module.exports = { enviarVerificacion };
