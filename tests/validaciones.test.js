const test = require('node:test');
const assert = require('node:assert/strict');
const validation = require('../src/services/validaciones');

test('validates person fields and calculates age', () => {
  const person = validation.persona({
    nombre: '  Ana ', apellido: 'Pérez', fechaNacimiento: '1990-02-01', ciudad: 'Bogotá',
  });
  assert.equal(person.nombre, 'Ana');
  assert.ok(validation.calcularEdad(person.fechaNacimiento) >= 35);
});

test('rejects future dates, invalid phone and non-http profile URLs', () => {
  assert.throws(() => validation.fechaNacimiento('2999-01-01'), { status: 400 });
  assert.throws(() => validation.telefono('12345'), { status: 400 });
  assert.throws(() => validation.url('javascript:alert(1)', 'urlPerfil'), { status: 400 });
});

test('accepts the allowed phone formats and types', () => {
  assert.equal(validation.telefono('+123456789'), '+123456789');
  assert.equal(validation.tipoTelefono('Celular'), 'Celular');
});
