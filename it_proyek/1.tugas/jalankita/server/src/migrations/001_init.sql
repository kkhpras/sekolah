-- JalanKita initial schema (PostgreSQL 17 + PostGIS 3.5.2)
-- Run via scripts/migrate.js

-- Ensure the spatial extension is available in this database.
CREATE EXTENSION IF NOT EXISTS postgis;

-- Admin users (JWT-authenticated)
CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  username      TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  display_name  TEXT NOT NULL,
  role          TEXT NOT NULL DEFAULT 'admin',
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- Citizen road-damage reports. Each report has a point geometry (lon/lat, SRID 4326).
CREATE TABLE IF NOT EXISTS reports (
  id            SERIAL PRIMARY KEY,
  ticket        TEXT UNIQUE NOT NULL,
  category      TEXT NOT NULL,
  description   TEXT,
  reporter_name TEXT,
  status        TEXT NOT NULL DEFAULT 'Baru',
  photo_url     TEXT,
  geom          geography(Point, 4326) NOT NULL,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- Spatial + lookup indexes
CREATE INDEX IF NOT EXISTS reports_geom_idx    ON reports USING GIST (geom);
CREATE INDEX IF NOT EXISTS reports_status_idx  ON reports (status);
CREATE INDEX IF NOT EXISTS reports_ticket_idx  ON reports (ticket);
