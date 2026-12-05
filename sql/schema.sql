CREATE TABLE IF NOT EXISTS travel_requests (
 id uuid PRIMARY KEY,
 duplicate_key text NOT NULL,
 payload text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 next_attempt timestamptz NOT NULL DEFAULT now(),
 attempts integer NOT NULL DEFAULT 0,
 delivered_at timestamptz
);
CREATE INDEX IF NOT EXISTS travel_requests_dedupe ON travel_requests (duplicate_key, created_at DESC);
CREATE INDEX IF NOT EXISTS travel_requests_pending ON travel_requests (next_attempt) WHERE delivered_at IS NULL;
CREATE TABLE IF NOT EXISTS travel_request_limits (
 bucket text NOT NULL,
 window_start timestamptz NOT NULL,
 hits integer NOT NULL DEFAULT 1,
 PRIMARY KEY (bucket, window_start)
);
