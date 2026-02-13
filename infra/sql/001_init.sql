CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'advertiser')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS campaigns (
  id TEXT PRIMARY KEY,
  advertiser_id TEXT NOT NULL REFERENCES users(id),
  name TEXT NOT NULL,
  objective TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('draft', 'active', 'paused', 'archived')),
  daily_budget_micros BIGINT NOT NULL,
  total_budget_micros BIGINT NOT NULL,
  start_at TIMESTAMPTZ NOT NULL,
  end_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ad_groups (
  id TEXT PRIMARY KEY,
  campaign_id TEXT NOT NULL REFERENCES campaigns(id),
  name TEXT NOT NULL,
  bid_strategy TEXT NOT NULL CHECK (bid_strategy IN ('CPC', 'CPM')),
  bid_amount_micros BIGINT NOT NULL,
  targeting JSONB NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('draft', 'active', 'paused')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS creatives (
  id TEXT PRIMARY KEY,
  ad_group_id TEXT NOT NULL REFERENCES ad_groups(id),
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('banner', 'video', 'native')),
  destination_url TEXT NOT NULL,
  asset_url TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('draft', 'active', 'paused')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS utm_templates (
  id TEXT PRIMARY KEY,
  advertiser_id TEXT NOT NULL REFERENCES users(id),
  source TEXT NOT NULL,
  medium TEXT NOT NULL,
  campaign TEXT NOT NULL,
  term TEXT,
  content TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS utm_instances (
  id TEXT PRIMARY KEY,
  creative_id TEXT NOT NULL REFERENCES creatives(id),
  generated_url TEXT NOT NULL,
  utm_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS tracking_events (
  id BIGSERIAL PRIMARY KEY,
  event_type TEXT NOT NULL CHECK (event_type IN ('impression', 'click', 'conversion')),
  timestamp TIMESTAMPTZ NOT NULL,
  request_id TEXT NOT NULL,
  campaign_id TEXT NOT NULL,
  ad_group_id TEXT NOT NULL,
  creative_id TEXT NOT NULL,
  user_id TEXT,
  geo_country TEXT,
  device TEXT,
  cost_micros BIGINT,
  revenue_micros BIGINT
);

CREATE INDEX IF NOT EXISTS idx_tracking_events_timestamp ON tracking_events(timestamp);
CREATE INDEX IF NOT EXISTS idx_tracking_events_campaign ON tracking_events(campaign_id);

CREATE TABLE IF NOT EXISTS ssp_endpoints (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  protocol TEXT NOT NULL CHECK (protocol IN ('openrtb', 'rest')),
  endpoint_url TEXT NOT NULL,
  auth_config JSONB,
  rate_limit_per_second INTEGER NOT NULL DEFAULT 100,
  retry_policy JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS bid_requests (
  id TEXT PRIMARY KEY,
  ssp_id TEXT REFERENCES ssp_endpoints(id),
  request_json JSONB NOT NULL,
  received_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS bid_responses (
  id TEXT PRIMARY KEY,
  bid_request_id TEXT REFERENCES bid_requests(id),
  response_json JSONB NOT NULL,
  bid_price NUMERIC(12,6) NOT NULL,
  won BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
