-- A contest's pin on the map used to be its city's centre only (functions/_lib/contests.js listOnMap), so a contest in a neighborhood of a big city sat in the middle of the city.
-- contests.map_lat / map_lng hold an optional custom pin; listOnMap uses it when both are set, so it survives every re-publish (editing, approving, putting back live). Add-only.
ALTER TABLE contests ADD COLUMN map_lat REAL;
ALTER TABLE contests ADD COLUMN map_lng REAL;

-- South Shores San Pedro Holiday Home Lighting Contest 2026 (organizer Andy Dowdell, South Shores Community Association, request of 2026-12-07):
-- the pin sat at the Los Angeles city centre (34.052, -118.244, downtown). Moved to the centre of South Shores, the corner of Anchovy Ave and W 25th St, San Pedro.
-- The organizer gave the Plus Code PMGH+CH4 (Los Angeles); it decodes to 33.72601, -118.32105 (checked against the street: South Anchovy Ave in 90732 is at about 33.7287, -118.3193).
-- The map event is changed here too so the pin moves now, without waiting for the next re-publish.
UPDATE contests SET map_lat = 33.72601, map_lng = -118.32105 WHERE id = '4592301d98d44290' AND slug = 'south-shores-san-pedro-holiday-home-ligh' AND map_lat IS NULL;
UPDATE events SET lat = 33.72601, lng = -118.32105 WHERE id = 'c-south-shores-san-pedro-holiday-home-li';
