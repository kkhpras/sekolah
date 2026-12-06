// JalanKita API entry point. Starts Express on PORT (default 5000).
require('./env'); // load .env first (zero-dependency loader)
const express = require('express');
const cors = require('cors');
const { ping } = require('./db');
const reportsRoutes = require('./routes/reports');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = parseInt(process.env.PORT || '5000', 10);
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

// CORS: allow the configured origin + any localhost origin (dev convenience),
// and allow non-browser clients (curl) with no Origin header.
app.use(
  cors({
    origin(origin, cb) {
      if (!origin) return cb(null, true); // curl / server-to-server
      if (origin === CLIENT_ORIGIN) return cb(null, true);
      if (/^http:\/\/localhost(:\d+)?$/.test(origin)) return cb(null, true);
      if (/^http:\/\/127\.0\.0\.1(:\d+)?$/.test(origin)) return cb(null, true);
      return cb(null, false);
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '5mb' }));

// Basic health check (also verifies DB + PostGIS are reachable).
app.get('/api/health', async (req, res) => {
  try {
    const info = await ping();
    res.json({ ok: true, time: new Date().toISOString(), db: info.now, postgis: !!info.pgv });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.use('/api/reports', reportsRoutes);
app.use('/api/admin', adminRoutes);

// 404
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint tidak ditemukan' });
});

// Error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('[error]', err);
  res.status(500).json({ error: 'Kesalahan server', detail: err.message });
});

app.listen(PORT, () => {
  console.log(`JalanKita API listening on http://localhost:${PORT}`);
  console.log(`  CORS origin: ${CLIENT_ORIGIN}`);
  console.log(`  DB: ${process.env.PGUSER || 'postgres'}@${process.env.PGHOST || '/home/z/my-project/pg'}:${process.env.PGPORT || '5433'}/${process.env.PGDATABASE || 'jalankita'}`);
});
