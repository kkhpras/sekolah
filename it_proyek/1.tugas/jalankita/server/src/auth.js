// Authentication helpers: JWT sign/verify + password hashing with Node's
// built-in crypto.scrypt (NO bcrypt dependency, strictly inside the allowed stack).
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  throw new Error('JWT_SECRET harus diatur di environment sebelum server dijalankan.');
}
const JWT_EXPIRES_IN = '8h';

// ---- password hashing (scrypt, salted) ----
// Stored format: "scrypt:<saltHex>:<hashHex>"
function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64);
  return `scrypt:${salt.toString('hex')}:${hash.toString('hex')}`;
}

function verifyPassword(password, stored) {
  if (typeof stored !== 'string') return false;
  const parts = stored.split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const salt = Buffer.from(parts[1], 'hex');
  const expected = Buffer.from(parts[2], 'hex');
  if (expected.length === 0) return false;
  const hash = crypto.scryptSync(password, salt, expected.length);
  return crypto.timingSafeEqual(hash, expected);
}

// ---- JWT ----
function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

function authRequired(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : null;
  if (!token) {
    return res.status(401).json({ error: 'Token tidak ditemukan. Silakan login.' });
  }
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    return next();
  } catch (_e) {
    return res.status(401).json({ error: 'Token tidak valid atau kedaluwarsa.' });
  }
}

module.exports = {
  JWT_SECRET,
  JWT_EXPIRES_IN,
  hashPassword,
  verifyPassword,
  signToken,
  authRequired,
};
