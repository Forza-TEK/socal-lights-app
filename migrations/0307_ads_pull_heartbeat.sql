-- Heartbeat row for the daily Meta ads pull (cron Worker job "ads-pull", POST /api/ads/pull), so it is not reported stale on day one. Schema-free: one row, nothing else touched.
INSERT OR IGNORE INTO job_heartbeats (job) VALUES ('ads-pull');
