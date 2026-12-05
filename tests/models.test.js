const test = require('node:test');
const assert = require('node:assert/strict');
const Cuenta = require('../src/models/Cuenta');

test('account domain model hides fields and validates setters', () => {
  const account = new Cuenta({
    id: 1, correo: 'persona@example.com', nombre: 'Persona', verificada: true,
  });
  assert.deepEqual(account.toJSON(), {
    id: 1, correo: 'persona@example.com', nombre: 'Persona', verificada: true,
  });
  assert.equal(Object.keys(account).length, 0);
  assert.throws(() => { account.correo = 'MAYUSCULAS@example.com'; }, TypeError);
});
