-- Owner rejected three held Grok cancellation proposals (voice call, Dec 31, 2026).
-- Same as Admin > From Grok > Updates > "Keep on map": mark the held update dismissed. The events stay on the map unchanged.
-- Only these three event ids, and only rows that are still a held cancellation. Other held cancellations (floatfest-2027, the viewing party, and the rest) are left alone.
-- Idempotent: a second run matches nothing once those rows are no longer held.
UPDATE intake_updates SET status = 'dismissed', acted_at = datetime('now')
WHERE status = 'held' AND kind = 'cancelled'
  AND event_id IN ('solvang-copenhagen-countdown-nye', 'grok-new-year-s-day-unplugged-f2b9c3', 'rose-parade-2027');
