const { randomBytes, randomInt, createHash, timingSafeEqual } = require('node:crypto');
const { sql } = require('../config/database');
const Cuenta = require('../models/Cuenta');
const { AppError } = require('../utils/errores');
const { validarCorreo, validarRegistro } = require('./validaciones');
const { hashPassword, verifyPassword } = require('./password');
const { emitir } = require('./tokenService');
const { enviarVerificacion } = require('./emailService');
const { estrategia } = require('./proveedoresOAuth');

const sha256 = value => createHash('sha256').update(value).digest('hex');
const asCuenta = row => new Cuenta({
  id: row.id, correo: row.email, nombre: row.name, verificada: Boolean(row.verified_at),
});

async function enviarCodigo(cuenta) {
  const codigo = String(randomInt(0, 1000000)).padStart(6, '0');
  const hash = sha256(codigo);
  const expires = new Date(Date.now() + 15 * 60 * 1000);
  await sql.begin(async tx => {
    await tx`UPDATE authentication.email_verifications SET consumed_at = now()
      WHERE account_id = ${cuenta.id} AND consumed_at IS NULL`;
    await tx`INSERT INTO authentication.email_verifications (account_id, code_hash, expires_at, attempts)
      VALUES (${cuenta.id}, ${hash}, ${expires}, 0)`;
  });
  await enviarVerificacion(cuenta, codigo);
}

async function registrar(input) {
  const data = validarRegistro(input || {});
  const passwordHash = await hashPassword(data.password);
  let rows;
  try {
    rows = await sql`INSERT INTO authentication.accounts (email, name, password_hash)
      VALUES (${data.correo}, ${data.nombre}, ${passwordHash}) RETURNING id, email, name, verified_at`;
  } catch (error) {
    if (error.code === '23505') throw new AppError(409, 'El correo ya está registrado');
    throw error;
  }
  const cuenta = asCuenta(rows[0]);
  try {
    await enviarCodigo(cuenta);
  } catch (error) {
    console.error('Falló el envío de correo de verificación:', error);
    throw new AppError(503, 'La cuenta se creó, pero no se pudo enviar el correo. Solicite el reenvío.');
  }
  return cuenta;
}

async function verificarCorreo({ correo, codigo }) {
  const email = validarCorreo(correo);
  if (typeof codigo !== 'string' || !/^\d{6}$/.test(codigo)) {
    throw new AppError(400, 'Datos inválidos', [{ campo: 'codigo', mensaje: 'Debe ser un código de 6 dígitos' }]);
  }
  const found = await sql`SELECT v.id, v.code_hash, v.expires_at, v.attempts
    FROM authentication.email_verifications v
    JOIN authentication.accounts a ON a.id = v.account_id
    WHERE a.email = ${email} AND v.consumed_at IS NULL ORDER BY v.created_at DESC LIMIT 1`;
  if (!found.length) throw new AppError(400, 'Código inválido, usado o vencido');
  const item = found[0];
  if (new Date(item.expires_at) <= new Date() || item.attempts >= 5) {
    await sql`UPDATE authentication.email_verifications SET consumed_at = now() WHERE id = ${item.id}`;
    throw new AppError(400, 'Código inválido, usado o vencido');
  }
  const submittedHash = Buffer.from(sha256(codigo));
  const storedHash = Buffer.from(item.code_hash);
  if (!timingSafeEqual(submittedHash, storedHash)) {
    await sql`UPDATE authentication.email_verifications
      SET attempts = attempts + 1, consumed_at = CASE WHEN attempts + 1 >= 5 THEN now() ELSE consumed_at END
      WHERE id = ${item.id} AND consumed_at IS NULL AND expires_at > now() AND attempts < 5`;
    throw new AppError(400, 'Código de verificación incorrecto');
  }
  const accountId = await sql.begin(async tx => {
    const consumed = await tx`UPDATE authentication.email_verifications SET consumed_at = now()
      WHERE id = ${item.id} AND consumed_at IS NULL AND expires_at > now() AND attempts < 5
      RETURNING account_id`;
    if (!consumed.length) return null;
    await tx`UPDATE authentication.accounts SET verified_at = now() WHERE id = ${consumed[0].account_id}`;
    return consumed[0].account_id;
  });
  if (!accountId) throw new AppError(400, 'Código inválido, usado o vencido');
  return { mensaje: 'Correo verificado correctamente' };
}

async function reenviar(correo) {
  const email = validarCorreo(correo);
  const rows = await sql`SELECT id, email, name, verified_at FROM authentication.accounts WHERE email = ${email}`;
  if (!rows.length) throw new AppError(404, 'No existe una cuenta con ese correo');
  if (rows[0].verified_at) throw new AppError(400, 'La cuenta ya está verificada');
  try {
    await enviarCodigo(asCuenta(rows[0]));
  } catch (error) {
    console.error('Falló el reenvío de verificación:', error);
    throw new AppError(503, 'No se pudo enviar el correo de verificación');
  }
  return { mensaje: 'Se envió un nuevo código de verificación' };
}

async function login({ correo, password }) {
  const email = validarCorreo(correo);
  const rows = await sql`SELECT id, email, name, password_hash, verified_at
    FROM authentication.accounts WHERE email = ${email}`;
  const row = rows[0];
  const valid = row && row.password_hash && await verifyPassword(password || '', row.password_hash);
  if (!valid) throw new AppError(401, 'Correo o contraseña incorrectos');
  if (!row.verified_at) throw new AppError(403, 'La cuenta no está verificada');
  const cuenta = asCuenta(row);
  return { token: emitir(cuenta), cuenta: cuenta.toJSON() };
}

async function crearEstado(provider) {
  const state = randomBytes(32).toString('base64url');
  await sql`INSERT INTO authentication.oauth_states (provider, state_hash, expires_at)
    VALUES (${provider}, ${sha256(state)}, ${new Date(Date.now() + 10 * 60 * 1000)})`;
  return state;
}

async function consumirEstado(provider, state) {
  if (typeof state !== 'string') throw new AppError(400, 'Falta el parámetro state');
  const rows = await sql`UPDATE authentication.oauth_states SET consumed_at = now()
    WHERE provider = ${provider} AND state_hash = ${sha256(state)}
      AND consumed_at IS NULL AND expires_at > now()
    RETURNING id`;
  if (!rows.length) throw new AppError(400, 'El parámetro state es inválido, usado o vencido');
}

async function autorizarUrl(provider) {
  const config = estrategia(provider);
  const clientId = config.clientId();
  const callback = config.callback();
  if (!clientId || !callback) throw new AppError(503, `El proveedor ${provider} no está configurado`);
  const state = await crearEstado(provider);
  const url = new URL(config.authorize);
  url.search = new URLSearchParams({
    client_id: clientId,
    redirect_uri: callback,
    response_type: 'code',
    scope: config.scopes,
    state,
  });
  if (provider === 'google') url.searchParams.set('access_type', 'online');
  return url.toString();
}

async function tokenProveedor(provider, code) {
  const config = estrategia(provider);
  const clientId = config.clientId();
  const clientSecret = config.clientSecret();
  const callback = config.callback();
  if (!clientId || !clientSecret || !callback) {
    throw new AppError(503, `El proveedor ${provider} no está configurado`);
  }
  const credentials = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    redirect_uri: callback,
    code,
    ...(provider === 'google' ? { grant_type: 'authorization_code' } : {}),
  });
  const response = await fetch(config.token, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Accept: 'application/json',
    },
    body: credentials,
  });
  if (!response.ok) throw new AppError(502, `El proveedor ${provider} rechazó la autorización`);
  return response.json();
}

async function iniciarOAuth(provider, { code, state, error }) {
  if (error) throw new AppError(400, 'La autorización fue cancelada por la persona usuaria');
  await consumirEstado(provider, state);
  if (typeof code !== 'string' || !code) throw new AppError(400, 'El proveedor no entregó un código de autorización');
  const config = estrategia(provider);
  const oauthToken = await tokenProveedor(provider, code);
  const profile = await config.perfil(oauthToken.access_token);
  if (!profile.correo) throw new AppError(400, 'El proveedor no entregó un correo electrónico');
  if (!profile.id) throw new AppError(400, 'El proveedor no entregó un identificador de cuenta');
  const correo = validarCorreo(profile.correo);
  if (provider === 'google' && !profile.correoVerificado) throw new AppError(400, 'Google no confirmó el correo electrónico');

  const cuenta = await sql.begin(async tx => {
    let rows = await tx`SELECT a.id, a.email, a.name, a.password_hash, a.verified_at
      FROM authentication.provider_identities p
      JOIN authentication.accounts a ON a.id = p.account_id
      WHERE p.provider = ${provider} AND p.provider_user_id = ${String(profile.id)}
      FOR UPDATE OF a`;
    let row = rows[0];
    const identityAlreadyLinked = Boolean(row);
    if (!row) {
      rows = await tx`SELECT id, email, name, password_hash, verified_at
        FROM authentication.accounts WHERE email = ${correo} FOR UPDATE`;
      row = rows[0];
    }
    if (!row) {
      rows = await tx`INSERT INTO authentication.accounts (email, name, password_hash, verified_at)
        VALUES (${correo}, ${profile.nombre || correo}, NULL, now())
        ON CONFLICT (email) DO NOTHING
        RETURNING id, email, name, password_hash, verified_at`;
      row = rows[0];
      if (!row) {
        rows = await tx`SELECT id, email, name, password_hash, verified_at
          FROM authentication.accounts WHERE email = ${correo} FOR UPDATE`;
        row = rows[0];
      }
    }
    if (!row.verified_at) {
      rows = await tx`UPDATE authentication.accounts SET password_hash = NULL, verified_at = now()
        WHERE id = ${row.id} RETURNING id, email, name, password_hash, verified_at`;
      row = rows[0];
    }
    if (!identityAlreadyLinked) {
      const inserted = await tx`INSERT INTO authentication.provider_identities
          (account_id, provider, provider_user_id)
        VALUES (${row.id}, ${provider}, ${String(profile.id)})
        ON CONFLICT (provider, provider_user_id) DO NOTHING
        RETURNING account_id`;
      if (!inserted.length) {
        const same = await tx`SELECT account_id FROM authentication.provider_identities
          WHERE provider = ${provider} AND provider_user_id = ${String(profile.id)}`;
        if (!same.length || same[0].account_id !== row.id) {
          throw new AppError(409, 'La identidad OAuth ya está vinculada a otra cuenta');
        }
      }
    }
    return asCuenta(row);
  });

  const oneTimeCode = randomBytes(32).toString('base64url');
  await sql`INSERT INTO authentication.oauth_codes (account_id, code_hash, expires_at)
    VALUES (${cuenta.id}, ${sha256(oneTimeCode)}, ${new Date(Date.now() + 5 * 60 * 1000)})`;
  const redirect = new URL(process.env.APP_REDIRECT_URL);
  redirect.searchParams.set('codigo', oneTimeCode);
  return redirect.toString();
}

async function canjearCodigo(codigo) {
  if (typeof codigo !== 'string' || !codigo) throw new AppError(401, 'Código OAuth inválido, usado o vencido');
  const account = await sql.begin(async tx => {
    const rows = await tx`UPDATE authentication.oauth_codes SET consumed_at = now()
      WHERE code_hash = ${sha256(codigo)} AND consumed_at IS NULL AND expires_at > now()
      RETURNING account_id`;
    if (!rows.length) return null;
    const accounts = await tx`SELECT id, email, name, verified_at FROM authentication.accounts WHERE id = ${rows[0].account_id}`;
    return accounts[0] || null;
  });
  if (!account) throw new AppError(401, 'Código OAuth inválido, usado o vencido');
  const cuenta = asCuenta(account);
  return { token: emitir(cuenta), cuenta: cuenta.toJSON() };
}

async function perfil(id) {
  const rows = await sql`SELECT id, email, name, verified_at FROM authentication.accounts WHERE id = ${id}`;
  if (!rows.length) throw new AppError(404, 'Cuenta no encontrada');
  return asCuenta(rows[0]).toJSON();
}

module.exports = {
  registrar, verificarCorreo, reenviar, login, autorizarUrl, iniciarOAuth, canjearCodigo, perfil,
};
