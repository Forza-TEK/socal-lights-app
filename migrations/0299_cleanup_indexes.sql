-- Indexes for the "delete old rows" and "count this network's codes" statements that run on every sign-in, throttled send and "lights are on" report.
-- Without them D1 reads every row of the table each time (sessions live 30 days, send_throttle holds 48 hours of rows), which costs rows-read on the busiest write paths.
-- Additive and safe to run twice.
CREATE INDEX IF NOT EXISTS sessions_expires ON sessions(expires_at);
CREATE INDEX IF NOT EXISTS login_codes_ip ON login_codes(ip, created_at);
CREATE INDEX IF NOT EXISTS login_codes_created ON login_codes(created_at);
CREATE INDEX IF NOT EXISTS submit_log_created ON submit_log(created_at);
CREATE INDEX IF NOT EXISTS send_throttle_created ON send_throttle(created_at);
CREATE INDEX IF NOT EXISTS lights_on_day ON lights_on(day);
