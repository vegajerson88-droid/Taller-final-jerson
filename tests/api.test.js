const test = require('node:test');
const assert = require('node:assert/strict');

process.env.JWT_SECRET = 'test-secret-with-at-least-thirty-two-characters';
process.env.GESTION_SERVICE_URL = 'https://gestion.example.com';

const app = require('../src/config/app');

test('health endpoint is public and PDF route rejects missing JWT', async t => {
  const server = app.listen(0);
  t.after(() => new Promise(resolve => server.close(resolve)));
  await new Promise(resolve => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;

  const health = await fetch(`${base}/`);
  assert.equal(health.status, 200);
  assert.equal((await health.json()).estado, 'activo');

  const report = await fetch(`${base}/api/reportes/personas`);
  assert.equal(report.status, 401);
  assert.deepEqual(await report.json(), {
    error: 'Token ausente, inválido o expirado',
    detalles: [],
  });
});
