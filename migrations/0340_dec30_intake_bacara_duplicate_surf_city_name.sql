-- Grok handoff, 2026-12-30 intake.
-- The Ritz-Carlton Bacara's Bubbles & Bourbon: Midnight on the Riviera (Dec 31) was listed twice on the same pin.
-- Keep the row from the hotel's own Eventbrite listing (Goleta); delete the row from the Santa Barbara Independent listing.
-- A row with an order or an organizer's submission is never deleted.
-- validate: allow-destructive (deletes one row guarded by id)
UPDATE intake_events SET status='unpublished', reason='duplicate of an older listing' WHERE id='grok-nye-bubbles-bourbon-midn-03de14';
DELETE FROM events WHERE id='grok-nye-bubbles-bourbon-midn-03de14' AND EXISTS (SELECT 1 FROM events WHERE id='grok-bubbles-bourbon-midnight-6f049f')
 AND id NOT IN (SELECT event_id FROM feature_orders WHERE event_id IS NOT NULL) AND NOT EXISTS (SELECT 1 FROM event_submissions WHERE event_id='grok-nye-bubbles-bourbon-midn-03de14');
-- Surf City Splash moved to Jan 2-3, 2027 (date already updated live), so the name no longer says New Year's Day.
UPDATE events SET name='Surf City Splash Ocean Plunge', updated_at=datetime('now')
WHERE id='grok-surf-city-splash-new-yea-9f9ede';
