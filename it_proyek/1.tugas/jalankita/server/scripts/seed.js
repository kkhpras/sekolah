// Seed demo data: one admin user + a handful of real Jakarta road-damage reports.
// Idempotent: upserts the admin (re-hashing the password) and only inserts demo
// reports when the reports table is empty (so re-running won't bloat ticket numbers).
require('../src/env');
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
if (!ADMIN_PASSWORD) {
  throw new Error('ADMIN_PASSWORD harus diatur di environment sebelum menjalankan seed.');
}

const { pool } = require('../src/db');
const { hashPassword } = require('../src/auth');

const ADMIN = { username: 'admin', password: ADMIN_PASSWORD, display_name: 'Administrator JalanKita' };

// Real coordinates in Jakarta (lng, lat). Order matches the task description.
const DEMO_REPORTS = [
  { category: 'Lubang',   description: 'Lubang besar di tengah jalan, berbahaya untuk sepeda motor.',          reporter_name: 'Warga Sudirman', lng: 106.82270, lat: -6.19440, status: 'Baru' },
  { category: 'Retak',    description: 'Retakan memanjang sepanjang ~20 meter di jalur cepat.',               reporter_name: 'Pengguna Jalan',  lng: 106.81620, lat: -6.19300, status: 'Verifikasi' },
  { category: 'Ambles',   description: 'Permukaan jalan ambles di dekat persimpangan, genangan saat hujan.',  reporter_name: 'Budi Santoso',    lng: 106.81190, lat: -6.13890, status: 'Diproses' },
  { category: 'Pothole',  description: 'Pothole di jalur kiri, sering tergenang air dan mengganggu arus.',      reporter_name: 'Sari Wulandari', lng: 106.84560, lat: -6.20880, status: 'Selesai' },
  { category: 'Retak',    description: 'Retak halus namun mulai melebar di area pemarkiran pinggir jalan.',    reporter_name: null,              lng: 106.83000, lat: -6.22000, status: 'Baru' },
];

async function nextTicket(client) {
  await client.query(`SELECT pg_advisory_xact_lock(hashtext('jalankita-ticket'))`);
  const { rows } = await client.query(`
    SELECT 'JK-' || to_char(now(), 'YYYYMMDD') || '-'
           || lpad((COUNT(*) + 1)::text, 4, '0') AS ticket
    FROM reports
    WHERE ticket LIKE 'JK-' || to_char(now(), 'YYYYMMDD') || '-%'
  `);
  return rows[0].ticket;
}

async function run() {
  // 1) upsert admin
  const hash = hashPassword(ADMIN.password);
  await pool.query(
    `
    INSERT INTO users (username, password_hash, display_name, role)
    VALUES ($1, $2, $3, 'admin')
    ON CONFLICT (username) DO UPDATE
      SET password_hash = EXCLUDED.password_hash,
          display_name  = EXCLUDED.display_name
    `,
    [ADMIN.username, hash, ADMIN.display_name]
  );
  console.log(`Admin user ready -> ${ADMIN.username}`);

  // 2) seed reports only if table empty
  const { rows } = await pool.query('SELECT COUNT(*)::int AS c FROM reports');
  if (rows[0].c > 0) {
    console.log(`Reports table already has ${rows[0].c} row(s); skipping demo report seed.`);
    await pool.end();
    return;
  }

  for (const r of DEMO_REPORTS) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const ticket = await nextTicket(client);
      await client.query(
        `
        INSERT INTO reports (ticket, category, description, reporter_name, status, geom)
        VALUES ($1, $2, $3, $4, $5, ST_SetSRID(ST_MakePoint($6, $7), 4326)::geography)
        `,
        [ticket, r.category, r.description, r.reporter_name, r.status, r.lng, r.lat]
      );
      await client.query('COMMIT');
      console.log(`  seeded ${ticket}  ${r.status.padEnd(11)} ${r.category.padEnd(9)} (${r.lat}, ${r.lng})`);
    } catch (err) {
      await client.query('ROLLBACK').catch(() => {});
      throw err;
    } finally {
      client.release();
    }
  }
  console.log(`Seeded ${DEMO_REPORTS.length} demo reports.`);
  await pool.end();
}

run().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
