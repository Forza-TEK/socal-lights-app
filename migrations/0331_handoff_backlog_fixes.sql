-- Two fixes left over from Grok's older handoff notes. Both pages were read on 2026-12-22.
-- 21 Oceanfront Christmas Eve dinner: the page says Thursday, December 24, 2026, 1:30 PM to 8:30 PM.
UPDATE events SET hours='1:30pm–8:30pm', updated_at=datetime('now') WHERE id='grok-christmas-eve-dinner-at-e1037b';
-- Laguna Beach Patriots Day Parade: the organizer says Saturday March 13th, 2027, 11am, Downtown Laguna Beach.
UPDATE events SET status='confirmed', hours='11am', url='https://www.lagunabeachparade.com/', updated_at=datetime('now') WHERE id='laguna-patriots-parade';
