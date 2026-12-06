// pg Pool singleton. Reads connection params from env (PGHOST, PGPORT, ...).
const { Pool } = require('pg');

const config = {
  user: process.env.PGUSER || 'postgres',
  host: process.env.PGHOST || '/home/z/my-project/pg',
  port: parseInt(process.env.PGPORT || '5433', 10),
  database: process.env.PGDATABASE || 'jalankita',
  // auth=trust in this sandbox, so no password is required.
};

const pool = new Pool(config);

pool.on('error', (err) => {
  console.error('[db] unexpected pool error', err);
});

async function ping() {
  const { rows } = await pool.query('SELECT NOW() AS now, postgis_full_version() AS pgv');
  return rows[0];
}

module.exports = { pool, ping };
