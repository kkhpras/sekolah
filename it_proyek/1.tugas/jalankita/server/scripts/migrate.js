// Apply the SQL migration(s) to the database.
// Splits the .sql file on semicolons and runs each non-empty statement.
require('../src/env');
const fs = require('fs');
const path = require('path');
const { pool } = require('../src/db');

async function run() {
  const file = path.join(__dirname, '..', 'src', 'migrations', '001_init.sql');
  const sql = fs.readFileSync(file, 'utf8');
  const statements = sql
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);

  console.log(`Applying ${statements.length} statement(s) from 001_init.sql ...`);
  for (let i = 0; i < statements.length; i++) {
    const stmt = statements[i];
    const preview = stmt.replace(/\s+/g, ' ').slice(0, 80);
    try {
      await pool.query(stmt);
      console.log(`  [${i + 1}/${statements.length}] OK  ${preview}...`);
    } catch (err) {
      console.error(`  [${i + 1}/${statements.length}] FAIL  ${preview}`);
      throw err;
    }
  }
  console.log('Migration applied successfully.');
  await pool.end();
}

run().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
