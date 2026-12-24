-- Three map errors from Grok's older intake notes, still live on Dec 21.
-- 1. Riverside Lunar Festival was listed twice. The organizer (calfestival.com) and the Eventbrite listing say Jan 23-24, 2027; the older row said Jan 24-25 (Sun-Mon).
--    Keep the older id, take the dates, hours and web page from the newer row, delete the newer row.
-- 2. Willowbrook Library Noon Year Party was listed twice. Keep the older id, take city and price from the newer row, delete the newer row.
-- 3. Galway Downs: the 2026 event is Winterland, Nov 27 - Dec 30, at 36042 Los Caballos Rd (winterlandatgalwaydowns.com). The map had 2025's name, dates and address.
-- A row with an order or an organizer's submission is never deleted.
-- validate: allow-destructive (updates and deletes single rows guarded by id)
UPDATE events SET start_date='2027-01-23', end_date='2027-01-24', hours='Sat 11am–8pm; Sun 11am–7pm',
  url='https://www.eventbrite.com/e/2027-15th-annual-riverside-lunar-new-year-festival-tickets-2003486349604',
  updated_at=datetime('now')
 WHERE id='riverside-lunar-fest';
UPDATE events SET city='Willowbrook', free=1, price='Free', updated_at=datetime('now') WHERE id='willowbrook-library-noon-year';
UPDATE intake_events SET status='unpublished', reason='duplicate of an older listing'
 WHERE id IN ('grok-2027-15th-annual-riversi-5e1c19','grok-noon-year-party-at-willo-c7fa94');
DELETE FROM events WHERE id='grok-2027-15th-annual-riversi-5e1c19' AND EXISTS (SELECT 1 FROM events WHERE id='riverside-lunar-fest')
 AND id NOT IN (SELECT event_id FROM feature_orders WHERE event_id IS NOT NULL) AND NOT EXISTS (SELECT 1 FROM event_submissions WHERE event_id='grok-2027-15th-annual-riversi-5e1c19');
DELETE FROM events WHERE id='grok-noon-year-party-at-willo-c7fa94' AND EXISTS (SELECT 1 FROM events WHERE id='willowbrook-library-noon-year')
 AND id NOT IN (SELECT event_id FROM feature_orders WHERE event_id IS NOT NULL) AND NOT EXISTS (SELECT 1 FROM event_submissions WHERE event_id='grok-noon-year-party-at-willo-c7fa94');
UPDATE events SET name='Winterland at Galway Downs', start_date='2026-11-27', end_date='2026-12-30', status='confirmed', hours='4pm–10pm; check site',
  free=0, price='Check listing', venue='Galway Downs', address='36042 Los Caballos Rd, Temecula, CA 92592', lat=33.489474, lng=-117.031416,
  blurb='Holiday festival at Galway Downs with ice skating, visits with Santa and weekend concerts.',
  url='https://www.winterlandatgalwaydowns.com/', updated_at=datetime('now')
 WHERE id='g15-galway-downs-winterfest';
