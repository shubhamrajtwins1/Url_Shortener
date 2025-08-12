// src/utils/id.js
const { customAlphabet } = require('nanoid');
// url-friendly alphabet
const alphabet = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const nanoid = customAlphabet(alphabet, 8);

async function generateUniqueCode(db, attempts = 5) {
  for (let i = 0; i < attempts; i++) {
    const code = nanoid();
    const { rows } = await db.query('SELECT id FROM urls WHERE short_code = $1', [code]);
    if (rows.length === 0) return code;
  }
  // fallback: append timestamp
  return `x${Date.now().toString(36)}`;
}

module.exports = { generateUniqueCode };