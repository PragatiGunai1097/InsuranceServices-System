const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host:     process.env.DB_HOST     || 'localhost',
  port:     parseInt(process.env.DB_PORT || '3333'),
  user:     process.env.DB_USER     || 'root',
  password: process.env.DB_PASSWORD || 'sa',
  database: process.env.DB_NAME     || 'secureguard_db',
  waitForConnections: true,
  charset: 'utf8mb4',
  connectionLimit:    10,
  queueLimit:         0,
  timezone: '+00:00',
});

async function testConnection() {
  try {
    const conn = await pool.getConnection();
    console.log('✅ MySQL connected successfully');
    conn.release();
  } catch (err) {
    console.error('❌ MySQL connection error:', err.message);
    process.exit(1);
  }
}

module.exports = { pool, testConnection };
