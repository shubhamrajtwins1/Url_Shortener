// src/worker.js
const redis = require('./cache');
const db = require('./db');
const dotenv = require('dotenv');
dotenv.config();

async function handlePayload(payload) {
  try {
    const p = JSON.parse(payload);
    if (p.urlId) {
      await db.query(
        'INSERT INTO url_clicks (url_id, ip, user_agent, referer, created_at) VALUES ($1, $2, $3, $4, to_timestamp($5/1000.0))',
        [p.urlId, p.ip, p.ua, p.referer, p.ts]
      );
    } else {
      const r = await db.query('SELECT id FROM urls WHERE short_code=$1', [p.code]);
      if (r.rows[0]) {
        await db.query(
          'INSERT INTO url_clicks (url_id, ip, user_agent, referer, created_at) VALUES ($1, $2, $3, $4, to_timestamp($5/1000.0))',
          [r.rows[0].id, p.ip, p.ua, p.referer, p.ts]
        );
      }
    }
  } catch (err) {
    console.error('error handling payload', err);
  }
}

async function run() {
  while (true) {
    try {
      const res = await redis.brpop('url_click_events', 0);
      if (res && res[1]) {
        await handlePayload(res[1]);
      }
    } catch (err) {
      console.error('worker loop error', err);
      // small delay to avoid tight error loop
      await new Promise((r) => setTimeout(r, 1000));
    }
  }
}

run().catch((e) => console.error(e));