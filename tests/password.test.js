const test = require('node:test');
const assert = require('node:assert/strict');
const { hashPassword, verifyPassword } = require('../src/services/password');

test('password scrypt can be verified without storing plaintext', async () => {
  const encoded = await hashPassword('Correcta123');
  assert.notEqual(encoded, 'Correcta123');
  assert.match(encoded, /^scrypt\$/);
  assert.equal(await verifyPassword('Correcta123', encoded), true);
  assert.equal(await verifyPassword('Incorrecta123', encoded), false);
});
