const postgres = require('postgres');

const sql = postgres(process.env.DATABASE_URL, {
  ssl: 'require',
  max: 5,
  connect_timeout: 15,
});

async function verificarConexion() {
  await sql`SELECT 1`;
}

module.exports = { sql, verificarConexion };
