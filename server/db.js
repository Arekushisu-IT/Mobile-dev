const mysql = require('mysql2/promise');
require('dotenv').config();

const baseConfig = {
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || '3306', 10),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD
};

function getDatabaseName() {
  const databaseName = process.env.DB_NAME || '';

  if (!/^[A-Za-z0-9_-]+$/.test(databaseName)) {
    throw new Error('DB_NAME must contain only letters, numbers, underscores, and hyphens.');
  }

  return databaseName;
}

async function ensureDatabase() {
  const connection = await mysql.createConnection(baseConfig);

  try {
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${getDatabaseName()}\``);
  } finally {
    await connection.end();
  }
}

const pool = mysql.createPool({
  ...baseConfig,
  database: getDatabaseName(),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  connectTimeout: 60000
});

module.exports = { pool, ensureDatabase };
