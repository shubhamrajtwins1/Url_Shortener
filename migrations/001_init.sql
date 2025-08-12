-- Create urls table
CREATE TABLE IF NOT EXISTS urls (
  id BIGSERIAL PRIMARY KEY,
  short_code VARCHAR(32) UNIQUE NOT NULL,
  destination TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  clicks BIGINT DEFAULT 0
);

-- Create url_clicks table for raw events
CREATE TABLE IF NOT EXISTS url_clicks (
  id BIGSERIAL PRIMARY KEY,
  url_id BIGINT REFERENCES urls(id) ON DELETE CASCADE,
  ip inet,
  user_agent TEXT,
  referer TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);