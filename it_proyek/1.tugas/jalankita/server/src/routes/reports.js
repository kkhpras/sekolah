// Public report endpoints: list, get by id, track by ticket, create.
const express = require('express');
const { pool } = require('../db');

const router = express.Router();

const REPORT_COLUMNS = `
  id, ticket, category, description, reporter_name, status, photo_url,
  ST_AsGeoJSON(geom)::json AS geom,
  created_at, updated_at
`;

function parseLatLng(body) {
  const lat = Number(body?.lat);
  const lng = Number(body?.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  return { lat, lng };
}

// Generate the next ticket for "today" inside the current transaction.
// Format: JK-YYYYMMDD-XXXX  (4-digit zero-padded sequence per day, concurrency-safe)
async function nextTicket(client) {
  // Serialize ticket generation across concurrent inserts.
  await client.query(`SELECT pg_advisory_xact_lock(hashtext('jalankita-ticket'))`);
  const { rows } = await client.query(`
    SELECT 'JK-' || to_char(now(), 'YYYYMMDD') || '-'
           || lpad((COUNT(*) + 1)::text, 4, '0') AS ticket
    FROM reports
    WHERE ticket LIKE 'JK-' || to_char(now(), 'YYYYMMDD') || '-%'
  `);
  return rows[0].ticket;
}

// GET /api/reports?status=&category=  -> array of reports
router.get('/', async (req, res, next) => {
  try {
    const { status, category } = req.query;
    const where = [];
    const params = [];
    if (status) {
      params.push(status);
      where.push(`status = $${params.length}`);
    }
    if (category) {
      params.push(category);
      where.push(`category = $${params.length}`);
    }
    const sql = `
      SELECT ${REPORT_COLUMNS}
      FROM reports
      ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
      ORDER BY created_at DESC
    `;
    const { rows } = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/reports/track/:ticket  -> single report by ticket (MUST precede /:id)
router.get('/track/:ticket', async (req, res, next) => {
  try {
    const ticket = (req.params.ticket || '').trim();
    if (!ticket) return res.status(400).json({ error: 'Nomor tiket wajib diisi' });
    const { rows } = await pool.query(
      `SELECT ${REPORT_COLUMNS} FROM reports WHERE ticket = $1`,
      [ticket]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Tiket tidak ditemukan' });
    }
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// GET /api/reports/:id  -> single report
router.get('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(404).json({ error: 'Laporan tidak ditemukan' });
    }
    const { rows } = await pool.query(
      `SELECT ${REPORT_COLUMNS} FROM reports WHERE id = $1`,
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Laporan tidak ditemukan' });
    }
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// POST /api/reports  -> create. body: { category, description, reporter_name, photo_url, lat, lng }
router.post('/', async (req, res, next) => {
  const client = await pool.connect();
  try {
    const body = req.body || {};
    const category = (body.category || '').toString().trim();
    if (!category) return res.status(400).json({ error: 'Kategori wajib diisi' });

    const loc = parseLatLng(body);
    if (!loc) return res.status(400).json({ error: 'lat & lng wajib diisi dan harus valid' });

    const description = body.description ? String(body.description).trim() : null;
    const reporter_name = body.reporter_name ? String(body.reporter_name).trim() : null;
    const photo_url = body.photo_url ? String(body.photo_url).trim() : null;

    await client.query('BEGIN');
    const ticket = await nextTicket(client);
    const { rows } = await client.query(
      `
      INSERT INTO reports (ticket, category, description, reporter_name, photo_url, geom)
      VALUES ($1, $2, $3, $4, $5, ST_SetSRID(ST_MakePoint($6, $7), 4326)::geography)
      RETURNING ${REPORT_COLUMNS}
      `,
      [ticket, category, description, reporter_name, photo_url, loc.lng, loc.lat]
    );
    await client.query('COMMIT');
    res.status(201).json(rows[0]);
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    next(err);
  } finally {
    client.release();
  }
});

module.exports = router;
