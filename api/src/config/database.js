const { Pool } = require('pg');
const config = require('./index');

const isLocal = !config.databaseUrl || /localhost|127\.0\.0\.1/.test(config.databaseUrl);

const pool = new Pool({
  connectionString: config.databaseUrl,
  ssl: isLocal ? undefined : { rejectUnauthorized: false },
});

// Hosted Postgres closes idle connections. Without a listener, that error would
// crash the process; the pool replaces the dropped connection by itself.
pool.on('error', (err) => {
  console.error('Idle database connection dropped:', err.message);
});

module.exports = { pool, query: (text, params) => pool.query(text, params) };
