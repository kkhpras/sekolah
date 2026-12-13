# JalanKita — Pelaporan Kerusakan Jalan berbasis WebGIS

Aplikasi full-stack partisipatif untuk pelaporan kerusakan jalan. Warga menandai
lokasi kerusakan di peta, mengirim laporan (kategori, deskripsi, foto), dan
melacak status penanganannya. Admin memverifikasi, memproses, dan menyelesaikan
laporan melalui dashboard.

## Tech stack (strict)

| Bagian | Teknologi |
| --- | --- |
| Frontend | HTML5, JavaScript (ES2020+), React.js 18, Vite 5, Tailwind CSS 3, Leaflet.js + OpenStreetMap tiles |
| Backend | Node.js + Express 4, JWT (`jsonwebtoken`), `cors` |
| Database | PostgreSQL 17 + PostGIS 3.5.2 (raw `pg` driver — NO ORM) |
| Auth | JWT (8h), password hashing pakai `crypto.scrypt` bawaan Node (NO bcrypt) |
| Package manager | npm |

**Tidak dipakai** (sesuai permintaan): Next.js, Prisma, TypeScript, AWS, Google,
MongoDB, SQLite, Redis, ORM, Bootstrap, Material UI, axios (pakai `fetch`).

## Struktur

```
jalankita/
├── server/                         # Node.js + Express backend
│   ├── package.json
│   ├── .env.example
│   ├── src/
│   │   ├── env.js                  # loader .env tanpa dotenv
│   │   ├── db.js                   # pg.Pool singleton
│   │   ├── auth.js                 # JWT + crypto.scrypt hashing
│   │   ├── index.js                # Express app, port 5000
│   │   ├── routes/
│   │   │   ├── reports.js          # endpoint publik
│   │   │   └── admin.js            # endpoint admin (JWT)
│   │   └── migrations/001_init.sql # schema + PostGIS
│   └── scripts/
│       ├── migrate.js
│       └── seed.js
├── client/                         # React + Vite frontend
│   ├── package.json
│   ├── vite.config.js              # port 5173, proxy /api -> 5000
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── index.html
│   └── src/
│       ├── main.jsx
│       ├── App.jsx                 # hash routing + nav + footer
│       ├── index.css
│       ├── api.js                  # fetch wrapper
│       ├── pages/{Home,Track,Admin}.jsx
│       └── components/{MapView,ReportForm,StatusBadge}.jsx
└── README.md
```

## Database

Skema (lihat `server/src/migrations/001_init.sql`):

```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  display_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE reports (
  id SERIAL PRIMARY KEY,
  ticket TEXT UNIQUE NOT NULL,
  category TEXT NOT NULL,
  description TEXT,
  reporter_name TEXT,
  status TEXT NOT NULL DEFAULT 'Baru',
  photo_url TEXT,
  geom geography(Point, 4326) NOT NULL,          -- PostGIS
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX reports_geom_idx   ON reports USING GIST (geom);
CREATE INDEX reports_status_idx ON reports (status);
CREATE INDEX reports_ticket_idx ON reports (ticket);
```

Tiket dibuat server-side per hari: `JK-YYYYMMDD-XXXX` (urutan aman terhadap
concurrency memakai `pg_advisory_xact_lock`).

## Konfigurasi & menjalankan

### 1. Database (PostgreSQL + PostGIS)

Untuk setup lokal di WSL Ubuntu, jalankan PostgreSQL + PostGIS dengan Docker
Compose (file compose disimpan di `~/proyek/docker-compose.yml`):

```bash
cd ~/proyek
docker compose up -d
```

Port `5433` di localhost diteruskan ke port PostgreSQL `5432` di container.
Atur `PGHOST=127.0.0.1`, `PGPORT=5433`, `PGUSER=postgres`,
`PGDATABASE=jalankita`, dan `PGPASSWORD` sesuai nilai
`POSTGRES_PASSWORD` pada `~/proyek/.env` di `server/.env`.
Volume Docker menyimpan data database di antara restart container.

### 2. Backend

```bash
cd jalankita/server
cp .env.example .env            # isi JWT_SECRET dan ADMIN_PASSWORD
npm install                     # pg, express, cors, jsonwebtoken
npm run migrate                 # buat tabel & indeks
npm run seed                    # admin (username admin; password dari ADMIN_PASSWORD) + 5 laporan demo Jakarta
npm run dev                     # http://localhost:5000
```

### 3. Frontend

```bash
cd jalankita/client
npm install                     # react, react-dom, leaflet, vite, tailwind, postcss, autoprefixer
npm run dev                     # http://localhost:5173 (proxy /api -> 5000)
```

Buka `http://localhost:5173` di browser.

## API endpoints

| Method | Path | Keterangan | Auth |
| --- | --- | --- | --- |
| GET | `/api/health` | Health check + cek PostGIS | - |
| GET | `/api/reports?status=&category=` | Daftar laporan (GeoJSON geom) | - |
| GET | `/api/reports/:id` | Detail laporan | - |
| GET | `/api/reports/track/:ticket` | Lacak berdasarkan tiket | - |
| POST | `/api/reports` | Buat laporan baru `{ category, description, reporter_name, photo_url, lat, lng }` | - |
| POST | `/api/admin/login` | `{ username, password }` -> `{ token, user }` (JWT 8h) | - |
| GET | `/api/admin/reports` | Semua laporan (termasuk reporter_name & ticket) | JWT |
| PATCH | `/api/admin/reports/:id/status` | `{ status }` ∈ {Baru, Verifikasi, Diproses, Selesai} | JWT |
| GET | `/api/admin/stats` | Hitung total, per-status, per-kategori | JWT |

Setiap laporan dikembalikan dengan `geom` sebagai GeoJSON
(`ST_AsGeoJSON(geom)::json`). Saat membuat, lokasi disimpan dengan
`ST_SetSRID(ST_MakePoint(lng, lat), 4326)::geography`.

## Akun admin

- Username admin: `admin`; password ditetapkan melalui `ADMIN_PASSWORD` di `server/.env`.
- Laporan demo: 5 titik di Jakarta (Sudirman, Thamrin, Gajah Mada, dst.)
  kategori: Lubang, Retak, Ambles, Pothole, Retak.

## Catatan teknis

- Tidak memakai `dotenv`; `.env` dimuat oleh `server/src/env.js` (zero-dependency).
- Warna penanda pada peta: Baru=merah, Verifikasi=oranye, Diproses=biru, Selesai=hijau.
- Tema: navy `#1F3A5F` (primer) + hijau `#2E7D32` (aksen).
- Frontend memakai hash routing (`#/`, `#/track`, `#/admin`) tanpa library router.
- Sticky footer memakai `min-h-screen flex flex-col` + `mt-auto` pada footer.
