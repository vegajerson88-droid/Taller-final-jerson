const { sql } = require('../config/database');

async function listarPersonas() {
  return sql`
    SELECT u.id, u.nombre, u.apellido, u.fecha_nacimiento::text AS "fechaNacimiento", u.ciudad,
      COALESCE(json_agg(DISTINCT jsonb_build_object(
        'id', t.id, 'usuarioId', t.usuario_id, 'numero', t.numero, 'tipo', t.tipo, 'activo', t.activo
      )) FILTER (WHERE t.id IS NOT NULL), '[]'::json) AS telefonos,
      COALESCE(json_agg(DISTINCT jsonb_build_object(
        'redSocialId', p.red_social_id, 'usuarioId', p.usuario_id, 'urlPerfil', p.url_perfil,
        'nombreRed', r.nombre
      )) FILTER (WHERE p.usuario_id IS NOT NULL), '[]'::json) AS "perfilesSociales"
    FROM personal_management.usuario u
    LEFT JOIN personal_management.telefono t ON t.usuario_id = u.id
    LEFT JOIN personal_management.perfil_social p ON p.usuario_id = u.id
    LEFT JOIN personal_management.red_social r ON r.id = p.red_social_id
    WHERE u.estado = 1
    GROUP BY u.id
    ORDER BY u.id`;
}

async function obtenerPersona(id) {
  const rows = await sql`
    SELECT u.id, u.nombre, u.apellido, u.fecha_nacimiento::text AS "fechaNacimiento", u.ciudad,
      COALESCE((SELECT json_agg(jsonb_build_object(
        'id', t.id, 'usuarioId', t.usuario_id, 'numero', t.numero, 'tipo', t.tipo, 'activo', t.activo
      )) FROM personal_management.telefono t WHERE t.usuario_id = u.id), '[]'::json) AS telefonos,
      COALESCE((SELECT json_agg(jsonb_build_object(
        'redSocialId', p.red_social_id, 'usuarioId', p.usuario_id, 'urlPerfil', p.url_perfil,
        'nombreRed', r.nombre
      )) FROM personal_management.perfil_social p
      JOIN personal_management.red_social r ON r.id = p.red_social_id
      WHERE p.usuario_id = u.id), '[]'::json) AS "perfilesSociales"
    FROM personal_management.usuario u
    WHERE u.id = ${id} AND u.estado = 1`;
  return rows[0] || null;
}

async function crearPersona(persona) {
  const rows = await sql`INSERT INTO personal_management.usuario
    (nombre, apellido, fecha_nacimiento, ciudad, estado)
    VALUES (${persona.nombre}, ${persona.apellido}, ${persona.fechaNacimiento}, ${persona.ciudad}, 1)
    RETURNING id, nombre, apellido, fecha_nacimiento::text AS "fechaNacimiento", ciudad`;
  return rows[0];
}

async function actualizarPersona(id, persona) {
  const rows = await sql`UPDATE personal_management.usuario
    SET nombre = ${persona.nombre}, apellido = ${persona.apellido},
      fecha_nacimiento = ${persona.fechaNacimiento}, ciudad = ${persona.ciudad}
    WHERE id = ${id} AND estado = 1
    RETURNING id, nombre, apellido, fecha_nacimiento::text AS "fechaNacimiento", ciudad`;
  return rows[0] || null;
}

async function eliminarPersona(id) {
  const rows = await sql`UPDATE personal_management.usuario SET estado = 0
    WHERE id = ${id} AND estado = 1 RETURNING id`;
  return Boolean(rows.length);
}

async function listarTelefonos(usuarioId) {
  if (usuarioId) {
    return sql`SELECT id, usuario_id AS "usuarioId", numero, tipo, activo
      FROM personal_management.telefono WHERE usuario_id = ${usuarioId} ORDER BY id`;
  }
  return sql`SELECT id, usuario_id AS "usuarioId", numero, tipo, activo
    FROM personal_management.telefono
    ORDER BY id`;
}

async function obtenerTelefono(id) {
  const rows = await sql`SELECT id, usuario_id AS "usuarioId", numero, tipo, activo
    FROM personal_management.telefono WHERE id = ${id}`;
  return rows[0] || null;
}

async function crearTelefono(input) {
  const rows = await sql`INSERT INTO personal_management.telefono (usuario_id, numero, tipo, activo)
    VALUES (${input.usuarioId}, ${input.numero}, ${input.tipo}, ${input.activo})
    RETURNING id, usuario_id AS "usuarioId", numero, tipo, activo`;
  return rows[0];
}

async function actualizarTelefono(id, input) {
  const rows = await sql`UPDATE personal_management.telefono
    SET usuario_id = ${input.usuarioId}, numero = ${input.numero}, tipo = ${input.tipo}, activo = ${input.activo}
    WHERE id = ${id}
    RETURNING id, usuario_id AS "usuarioId", numero, tipo, activo`;
  return rows[0] || null;
}

async function eliminarTelefono(id) {
  const rows = await sql`DELETE FROM personal_management.telefono WHERE id = ${id} RETURNING id`;
  return Boolean(rows.length);
}

async function listarRedes() {
  return sql`SELECT id, nombre FROM personal_management.red_social ORDER BY id`;
}

async function obtenerRed(id) {
  const rows = await sql`SELECT id, nombre FROM personal_management.red_social WHERE id = ${id}`;
  return rows[0] || null;
}

async function crearRed(input) {
  const rows = await sql`INSERT INTO personal_management.red_social (nombre)
    VALUES (${input.nombre}) RETURNING id, nombre`;
  return rows[0];
}

async function actualizarRed(id, input) {
  const rows = await sql`UPDATE personal_management.red_social SET nombre = ${input.nombre}
    WHERE id = ${id} RETURNING id, nombre`;
  return rows[0] || null;
}

async function eliminarRed(id) {
  const rows = await sql`DELETE FROM personal_management.red_social WHERE id = ${id} RETURNING id`;
  return Boolean(rows.length);
}

async function listarPerfiles(usuarioId) {
  if (usuarioId) {
    return sql`SELECT p.red_social_id AS "redSocialId", p.usuario_id AS "usuarioId",
        p.url_perfil AS "urlPerfil", r.nombre AS "nombreRed"
      FROM personal_management.perfil_social p
      JOIN personal_management.red_social r ON r.id = p.red_social_id
      WHERE p.usuario_id = ${usuarioId}
      ORDER BY p.usuario_id, p.red_social_id`;
  }
  return sql`SELECT p.red_social_id AS "redSocialId", p.usuario_id AS "usuarioId",
      p.url_perfil AS "urlPerfil", r.nombre AS "nombreRed"
    FROM personal_management.perfil_social p
    JOIN personal_management.red_social r ON r.id = p.red_social_id
    ORDER BY p.usuario_id, p.red_social_id`;
}

async function obtenerPerfil(redSocialId, usuarioId) {
  const rows = await sql`SELECT p.red_social_id AS "redSocialId", p.usuario_id AS "usuarioId",
      p.url_perfil AS "urlPerfil", r.nombre AS "nombreRed"
    FROM personal_management.perfil_social p
    JOIN personal_management.red_social r ON r.id = p.red_social_id
    WHERE p.red_social_id = ${redSocialId} AND p.usuario_id = ${usuarioId}`;
  return rows[0] || null;
}

async function crearPerfil(input) {
  const rows = await sql`INSERT INTO personal_management.perfil_social (red_social_id, usuario_id, url_perfil)
    VALUES (${input.redSocialId}, ${input.usuarioId}, ${input.urlPerfil})
    RETURNING red_social_id AS "redSocialId", usuario_id AS "usuarioId", url_perfil AS "urlPerfil"`;
  return (await obtenerPerfil(rows[0].redSocialId, rows[0].usuarioId));
}

async function actualizarPerfil(redSocialId, usuarioId, urlPerfil) {
  const rows = await sql`UPDATE personal_management.perfil_social SET url_perfil = ${urlPerfil}
    WHERE red_social_id = ${redSocialId} AND usuario_id = ${usuarioId}
    RETURNING red_social_id`;
  return rows.length ? obtenerPerfil(redSocialId, usuarioId) : null;
}

async function eliminarPerfil(redSocialId, usuarioId) {
  const rows = await sql`DELETE FROM personal_management.perfil_social
    WHERE red_social_id = ${redSocialId} AND usuario_id = ${usuarioId}
    RETURNING red_social_id`;
  return Boolean(rows.length);
}

module.exports = {
  listarPersonas, obtenerPersona, crearPersona, actualizarPersona, eliminarPersona,
  listarTelefonos, obtenerTelefono, crearTelefono, actualizarTelefono, eliminarTelefono,
  listarRedes, obtenerRed, crearRed, actualizarRed, eliminarRed,
  listarPerfiles, obtenerPerfil, crearPerfil, actualizarPerfil, eliminarPerfil,
};
