// src/routes/shorten.js
const express = require('express');
const router = express.Router();
const db = require('../db');
const redis = require('../cache');
const { generateUniqueCode } = require('../utils/id');

const TTL = process.env.SHORT_TTL_SECONDS ? parseInt(process.env.SHORT_TTL_SECONDS) : 60 * 60 * 24 * 7;

router.post('/api/shorten', async (req, res) => {
  try {
    const { destination } = req.body;
    if (!destination) return res.status(400).json({ error: 'destination is required' });

    const code = await generateUniqueCode(db);
    const insert = await db.query(
      'INSERT INTO urls (short_code, destination) VALUES ($1, $2) RETURNING id, short_code',
      [code, destination]
    );

    // prime cache
    await redis.setex(`short:${code}`, TTL, destination);

    res.json({ short: code, url: `${process.env.BASE_URL}/${code}` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal' });
  }
});

module.exports = router;