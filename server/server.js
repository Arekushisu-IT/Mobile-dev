require('dotenv').config();

const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const { pool, ensureDatabase } = require('./db');

const app = express();
const PORT = parseInt(process.env.PORT || '8081', 10);
const allowedOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((value) => value.trim())
  .filter(Boolean);
const allowAllOrigins = allowedOrigins.includes('*');

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowAllOrigins || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }

    callback(new Error(`Origin not allowed by CORS: ${origin}`));
  }
}));
app.use(express.json());

function formatTimestamp(value) {
  return new Date(value).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

function mapRequestRow(row) {
  return {
    id: row.request_id,
    requestDbId: row.id,
    userId: row.user_id,
    userName: row.user_name,
    userEmail: row.user_email,
    type: row.type,
    purpose: row.purpose,
    notes: row.notes,
    address: row.address,
    status: row.status,
    submittedAt: formatTimestamp(row.submitted_at),
    updatedAt: formatTimestamp(row.updated_at)
  };
}

async function ensureTables() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      full_name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      role ENUM('resident', 'admin') NOT NULL DEFAULT 'resident',
      dob DATE NULL,
      contact VARCHAR(20) NULL,
      address TEXT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS requests (
      id INT AUTO_INCREMENT PRIMARY KEY,
      request_id VARCHAR(20) NOT NULL UNIQUE,
      user_id INT NOT NULL,
      user_name VARCHAR(255) NOT NULL,
      user_email VARCHAR(255) NOT NULL,
      type VARCHAR(100) NOT NULL,
      purpose VARCHAR(500) NOT NULL,
      notes TEXT NULL,
      address VARCHAR(500) NOT NULL,
      status ENUM('pending', 'processing', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
      submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      CONSTRAINT fk_requests_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);
}

async function seedDefaultAdmin() {
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@lagao.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
  const [[existingAdmin]] = await pool.query(
    'SELECT id FROM users WHERE email = ? LIMIT 1',
    [adminEmail]
  );

  if (existingAdmin) {
    return;
  }

  const hashedPassword = await bcrypt.hash(adminPassword, 10);
  await pool.query(
    `INSERT INTO users (full_name, email, password, role, address)
     VALUES (?, ?, ?, 'admin', ?)`,
    ['MobSys Administrator', adminEmail, hashedPassword, 'Barangay Lagao, General Santos City']
  );
}

async function nextRequestId(connection) {
  const [[row]] = await connection.query(
    'SELECT id FROM requests ORDER BY id DESC LIMIT 1'
  );
  const nextNumber = (row?.id || 0) + 1;
  return `REQ-${String(nextNumber).padStart(3, '0')}`;
}

app.get('/api/health', async (_req, res) => {
  const [[dbNow]] = await pool.query('SELECT NOW() AS server_time');
  res.json({ success: true, serverTime: dbNow.server_time });
});

app.post('/api/register', async (req, res) => {
  try {
    const { fullName, email, password, dob, contact, address } = req.body;

    if (!fullName || !email || !password) {
      res.status(400).json({ success: false, message: 'Missing required fields.' });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const [[existingUser]] = await pool.query(
      'SELECT id FROM users WHERE email = ? LIMIT 1',
      [normalizedEmail]
    );

    if (existingUser) {
      res.status(409).json({ success: false, message: 'This email is already registered.' });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      `INSERT INTO users (full_name, email, password, role, dob, contact, address)
       VALUES (?, ?, ?, 'resident', ?, ?, ?)`,
      [fullName.trim(), normalizedEmail, hashedPassword, dob || null, contact || null, address || null]
    );

    res.status(201).json({
      success: true,
      user: {
        id: result.insertId,
        name: fullName.trim(),
        email: normalizedEmail,
        role: 'resident',
        address: address || ''
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ success: false, message: 'Unable to register account.' });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ success: false, message: 'Email and password are required.' });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const [[user]] = await pool.query(
      `SELECT id, full_name, email, password, role, address
       FROM users
       WHERE email = ?
       LIMIT 1`,
      [normalizedEmail]
    );

    if (!user) {
      res.status(404).json({ success: false, message: 'Account not found. Please register first.' });
      return;
    }

    const passwordMatches = await bcrypt.compare(password, user.password);
    if (!passwordMatches) {
      res.status(401).json({ success: false, message: 'Incorrect password. Please try again.' });
      return;
    }

    res.json({
      success: true,
      user: {
        id: user.id,
        name: user.full_name,
        email: user.email,
        role: user.role,
        address: user.address || ''
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Unable to log in.' });
  }
});

app.get('/api/requests', async (req, res) => {
  try {
    const { email } = req.query;

    if (!email) {
      res.status(400).json({ success: false, message: 'Email is required.' });
      return;
    }

    const [rows] = await pool.query(
      `SELECT id, request_id, user_id, user_name, user_email, type, purpose, notes, address, status, submitted_at, updated_at
       FROM requests
       WHERE user_email = ?
       ORDER BY submitted_at DESC`,
      [String(email).trim().toLowerCase()]
    );

    res.json({ success: true, requests: rows.map(mapRequestRow) });
  } catch (error) {
    console.error('Fetch user requests error:', error);
    res.status(500).json({ success: false, message: 'Unable to load requests.' });
  }
});

app.get('/api/requests/all', async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, request_id, user_id, user_name, user_email, type, purpose, notes, address, status, submitted_at, updated_at
       FROM requests
       ORDER BY submitted_at DESC`
    );

    res.json({ success: true, requests: rows.map(mapRequestRow) });
  } catch (error) {
    console.error('Fetch all requests error:', error);
    res.status(500).json({ success: false, message: 'Unable to load all requests.' });
  }
});

app.post('/api/requests', async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const { userId, userName, userEmail, type, purpose, notes, address } = req.body;

    if (!userId || !userName || !userEmail || !type || !purpose || !address) {
      res.status(400).json({ success: false, message: 'Missing required request fields.' });
      return;
    }

    await connection.beginTransaction();
    const requestId = await nextRequestId(connection);
    const [result] = await connection.query(
      `INSERT INTO requests (request_id, user_id, user_name, user_email, type, purpose, notes, address)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [requestId, userId, userName, userEmail.trim().toLowerCase(), type, purpose, notes || null, address]
    );

    const [[requestRow]] = await connection.query(
      `SELECT id, request_id, user_id, user_name, user_email, type, purpose, notes, address, status, submitted_at, updated_at
       FROM requests
       WHERE id = ?`,
      [result.insertId]
    );

    await connection.commit();
    res.status(201).json({ success: true, request: mapRequestRow(requestRow) });
  } catch (error) {
    await connection.rollback();
    console.error('Create request error:', error);
    res.status(500).json({ success: false, message: 'Unable to submit request.' });
  } finally {
    connection.release();
  }
});

app.put('/api/requests/:requestId/status', async (req, res) => {
  try {
    const { requestId } = req.params;
    const { status } = req.body;
    const allowedStatuses = ['pending', 'processing', 'approved', 'rejected'];

    if (!allowedStatuses.includes(status)) {
      res.status(400).json({ success: false, message: 'Invalid request status.' });
      return;
    }

    const [result] = await pool.query(
      'UPDATE requests SET status = ? WHERE request_id = ?',
      [status, requestId]
    );

    if (result.affectedRows === 0) {
      res.status(404).json({ success: false, message: 'Request not found.' });
      return;
    }

    const [[requestRow]] = await pool.query(
      `SELECT id, request_id, user_id, user_name, user_email, type, purpose, notes, address, status, submitted_at, updated_at
       FROM requests
       WHERE request_id = ?`,
      [requestId]
    );

    res.json({ success: true, request: mapRequestRow(requestRow) });
  } catch (error) {
    console.error('Update request status error:', error);
    res.status(500).json({ success: false, message: 'Unable to update request status.' });
  }
});

async function start() {
  try {
    await ensureDatabase();
    await ensureTables();
    await seedDefaultAdmin();
    app.listen(PORT, () => {
      console.log(`MobSys backend listening on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Server bootstrap failed:', error);
    process.exit(1);
  }
}

start();
