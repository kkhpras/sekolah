// Admin (JWT-protected) endpoints: login, list reports, change status, stats.
const express = require('express');
const { pool } = require('../db');
const { authRequired, signToken, verifyPassword } = require('../auth');

const router = express.Router();

const VALID_STATUSES = ['Baru', 'Verifikasi', 'Diproses', 'Selesai'];

const REPORT_COLUMNS = `
  id, ticket, category, description, reporter_name, status, photo_url,
  ST_AsGeoJSON(geom)::json AS geom,
  created_at, updated_at
`;

// POST /api/admin/login  -> { token, user }
router.post('/login', async (req, res, next) => {
  try {
    const body = req.body || {};
    const username = (body.username || '').toString().trim();
    const password = body.password == null ? '' : String(body.password);
    if (!username || !password) {
      return res.status(400).json({ error: 'username & password wajib diisi' });
    }
    const { rows } = await pool.query(
      'SELECT id, username, password_hash, display_name, role FROM users WHERE username = $1',
      [username]
    );
    if (rows.length === 0 || !verifyPassword(password, rows[0].password_hash)) {
      return res.status(401).json({ error: 'Username atau password salah' });
    }
    const u = rows[0];
    const token = signToken({ sub: u.id, username: u.username, role: u.role });
    res.json({
      token,
      user: { id: u.id, username: u.username, display_name: u.display_name, role: u.role },
    });
  } catch (err) {
    next(err);
  }
});

// Everything below requires a valid JWT.
router.use(authRequired);

// GET /api/admin/reports?status=&category=  -> all reports incl. reporter_name & ticket
router.get('/reports', async (req, res, next) => {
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

// PATCH /api/admin/reports/:id/status  -> { status } in {Baru,Verifikasi,Diproses,Selesai}
router.patch('/reports/:id/status', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'id laporan tidak valid' });
    }
    const status = (req.body?.status || '').toString().trim();
    if (!VALID_STATUSES.includes(status)) {
      return res
        .status(400)
        .json({ error: `status harus salah satu dari: ${VALID_STATUSES.join(', ')}` });
    }
    const { rows } = await pool.query(
      `
      UPDATE reports SET status = $1, updated_at = NOW()
      WHERE id = $2
      RETURNING ${REPORT_COLUMNS}
      `,
      [status, id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Laporan tidak ditemukan' });
    }
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/stats  -> counts per status + per category + total
router.get('/stats', async (req, res, next) => {
  try {
    const byStatus = await pool.query(
      `SELECT status, COUNT(*)::int AS count FROM reports GROUP BY status ORDER BY status`
    );
    const byCategory = await pool.query(
      `SELECT category, COUNT(*)::int AS count FROM reports GROUP BY category ORDER BY count DESC, category`
    );
    const total = await pool.query(`SELECT COUNT(*)::int AS total FROM reports`);
    // ensure all four statuses are present even if zero
    const statusMap = Object.fromEntries(byStatus.rows.map((r) => [r.status, r.count]));
    const by_status = VALID_STATUSES.map((s) => ({ status: s, count: statusMap[s] || 0 }));
    res.json({
      total: total.rows[0].total,
      by_status,
      by_category: byCategory.rows,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
