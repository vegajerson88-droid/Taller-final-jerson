const test = require('node:test');
const assert = require('node:assert/strict');
const { estrategia } = require('../src/services/proveedoresOAuth');

test('GitHub OAuth uses the registered callback and requests user:email', () => {
  process.env.GITHUB_CLIENT_ID = 'github-client-id';
  process.env.GITHUB_CLIENT_SECRET = 'github-client-secret';
  process.env.GITHUB_CALLBACK_URL = 'https://taller-final-autenticacion.onrender.com/api/auth/github/callback';

  const github = estrategia('github');
  assert.equal(github.clientId(), 'github-client-id');
  assert.equal(github.clientSecret(), 'github-client-secret');
  assert.equal(github.callback(), 'https://taller-final-autenticacion.onrender.com/api/auth/github/callback');
  assert.equal(github.authorize, 'https://github.com/login/oauth/authorize');
  assert.equal(github.token, 'https://github.com/login/oauth/access_token');
  assert.equal(github.scopes, 'user:email');
});

test('GitHub profile selects a verified email and falls back to login for display name', async t => {
  const originalFetch = global.fetch;
  t.after(() => { global.fetch = originalFetch; });
  const requests = [];
  global.fetch = async (url, options) => {
    requests.push({ url, options });
    if (url === 'https://api.github.com/user') {
      return Response.json({ id: 42, login: 'octocat', name: null });
    }
    return Response.json([
      { email: 'private@example.com', primary: true, verified: false },
      { email: 'verified@example.com', primary: false, verified: true },
    ]);
  };

  const profile = await estrategia('github').perfil('access-token');
  assert.deepEqual(profile, {
    id: 42,
    correo: 'verified@example.com',
    nombre: 'octocat',
    correoVerificado: true,
  });
  assert.equal(requests.length, 2);
  assert.ok(requests.every(({ options }) => options.headers.Authorization === 'Bearer access-token'));
});

test('GitHub profile rejects accounts without a verified email', async t => {
  const originalFetch = global.fetch;
  t.after(() => { global.fetch = originalFetch; });
  global.fetch = async url => url === 'https://api.github.com/user'
    ? Response.json({ id: 42, login: 'octocat' })
    : Response.json([{ email: 'unverified@example.com', primary: true, verified: false }]);

  await assert.rejects(estrategia('github').perfil('access-token'), {
    status: 400,
    message: 'GitHub no proporcionó un correo verificado; habilita un correo verificado en tu cuenta e inténtalo de nuevo',
  });
});

test('GitHub profile reports invalid email-list responses', async t => {
  const originalFetch = global.fetch;
  t.after(() => { global.fetch = originalFetch; });
  global.fetch = async url => url === 'https://api.github.com/user'
    ? Response.json({ id: 42, login: 'octocat' })
    : Response.json({ email: 'not-an-array' });

  await assert.rejects(estrategia('github').perfil('access-token'), {
    status: 502,
    message: 'GitHub devolvió una lista de correos inválida',
  });
});
