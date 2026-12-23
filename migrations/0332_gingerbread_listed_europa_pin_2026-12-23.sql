-- Grok handoff, 2026-12-23 intake.
-- The Gingerbread House Exhibit was hidden from the map by the "Heritage Square Reindeer Garden" post at the same address.
-- They are two different things, so show both (keep_listed = 1, the "both" choice in Admin).
UPDATE events SET keep_listed=1, updated_at=datetime('now') WHERE id='g19-gingerbread-exhibit-oxnard';

-- Candlelight at Europa Village: the official event page gives 41150 Via Europa (pin from that page's map link).
UPDATE events SET address='41150 Via Europa, Temecula, CA 92591', lat=33.5229855, lng=-117.0862851, updated_at=datetime('now') WHERE id='grok-candlelight-christmas-ca-59698c';
