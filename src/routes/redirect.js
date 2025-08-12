// src/routes/redirect.js
const express = require('express');
const router = express.Router();
const db = require('../db');
const redis = require('../cache');

async function enqueueClick(redisClient, payload) {
  try {
    await redisClient.lpush('url_click_events', JSON.stringify(payload));
  } catch (err) {
    console.error('enqueue click failed', err);
  }
}

router.get('/:code', async (req, res) => {
  const code = req.params.code;
  try {
    // 1) Try cache
    let destination = await redis.get(`short:${code}`);
    if (destination) {
      enqueueClick(redis, { code, ip: req.ip, ua: req.headers['user-agent'], referer: req.get('referer'), ts: Date.now() });
      return res.redirect(302, destination);
    }

    // 2) Fallback to DB
    const { rows } = await db.query('SELECT id, destination FROM urls WHERE short_code=$1', [code]);
    if (!rows[0]) return res.status(404).send('Not found');

    destination = rows[0].destination;

    // prime cache
    await redis.setex(`short:${code}`, 60 * 60 * 24 * 7, destination);

    // increment simple counter
    db.query('UPDATE urls SET clicks = clicks + 1 WHERE id = $1', [rows[0].id]).catch((e) => console.error(e));

    // enqueue detailed event
    enqueueClick(redis, { code, urlId: rows[0].id, ip: req.ip, ua: req.headers['user-agent'], referer: req.get('referer'), ts: Date.now() });

    return res.redirect(302, destination);
  } catch (err) {
    console.error(err);
    res.status(500).send('internal error');
  }
});

module.exports = router;