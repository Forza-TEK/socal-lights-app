-- Grok Dec 27 intake: the old library listing returns "Event not found"; point at the current one
-- (Dec 31, 2026, 11:00 AM-12:00 PM, Laguna Niguel Branch; loaded 2026-12-27).
UPDATE events SET url='https://ocpl.libcal.com/event/18157976', updated_at=datetime('now')
WHERE id='grok-noon-year-s-eve-celebrat-69c51c';
