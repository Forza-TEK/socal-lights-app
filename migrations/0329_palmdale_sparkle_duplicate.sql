-- Palmdale Sparkle on the Square was listed twice (same name, dates, hours and street address): Grok's Nov 21 note.
-- Keep the older id, take the 2026 web page and photo from the newer row (the older link is the 2025 press release), delete the newer row.
-- A row with an order or an organizer's submission is never deleted.
-- validate: allow-destructive (updates and deletes single rows guarded by id)
UPDATE events SET url=COALESCE((SELECT url FROM events WHERE id='grok-sparkle-on-the-square-8dc680'), url),
  image=COALESCE((SELECT image FROM events WHERE id='grok-sparkle-on-the-square-8dc680' AND image<>''), image), updated_at=datetime('now')
 WHERE id='g7-palmdale-sparkle-on-the-square';
UPDATE intake_events SET status='unpublished', reason='duplicate of an older listing' WHERE id='grok-sparkle-on-the-square-8dc680';
DELETE FROM events WHERE id='grok-sparkle-on-the-square-8dc680' AND EXISTS (SELECT 1 FROM events WHERE id='g7-palmdale-sparkle-on-the-square')
 AND id NOT IN (SELECT event_id FROM feature_orders WHERE event_id IS NOT NULL) AND NOT EXISTS (SELECT 1 FROM event_submissions WHERE event_id='grok-sparkle-on-the-square-8dc680');
