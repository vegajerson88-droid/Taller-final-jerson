const test = require('node:test');
const assert = require('node:assert/strict');
const { validarCorreo, validarRegistro } = require('../src/services/validaciones');

test('normalizes valid email and validates required registration fields', () => {
  assert.equal(validarCorreo('  Persona@Ejemplo.com '), 'persona@ejemplo.com');
  assert.deepEqual(validarRegistro({
    correo: 'Persona@Ejemplo.com', password: 'ClaveSegura1', nombre: ' Persona ',
  }), { correo: 'persona@ejemplo.com', password: 'ClaveSegura1', nombre: 'Persona' });
});

test('rejects invalid email and weak password', () => {
  assert.throws(() => validarCorreo('no-es-correo'), { status: 400 });
  assert.throws(() => validarRegistro({
    correo: 'persona@ejemplo.com', password: 'simple', nombre: 'Persona',
  }), { status: 400 });
});
