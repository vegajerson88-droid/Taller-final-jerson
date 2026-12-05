const test = require('node:test');
const assert = require('node:assert/strict');
const validation = require('../src/services/validaciones');
const Persona = require('../src/models/Persona');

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

test('domain model validates setters and exposes no writable public fields', () => {
  const person = new Persona({
    id: 1, nombre: 'Ana', apellido: 'Gómez', fechaNacimiento: '1992-05-14', ciudad: 'Bogotá',
  });
  assert.equal(person.toJSON().nombre, 'Ana');
  assert.equal(Object.keys(person).length, 0);
  assert.throws(() => { person.estado = 2; }, TypeError);
});
