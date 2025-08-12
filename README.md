# Url_Shortener
This repository contains a complete, runnable Node.js URL shortener project (Express + Postgres + Redis).

## Setup

1. Copy `.env.example` to `.env` and edit.
2. Run Postgres migrations: `psql $DATABASE_URL -f migrations/001_init.sql`
3. Install deps: `npm ci`
4. Start server: `npm run dev` (or `npm start`)
5. Start worker in another terminal: `npm run worker`

Endpoints:
- POST /api/shorten { "destination": "https://example.com" }
- GET /:code -> redirect
