-- Grok handoff, 2027-01-01 intake.
-- Europa Village: the winery's own site gives 41150 Via Europa, Temecula, CA 92591
-- (https://www.europavillage.com/contact-us/). Three rows carried the old Rancho California Road address.
-- Each update is guarded by the old address, so a row changed since then is left alone. Pins do not move.
UPDATE events SET address='41150 Via Europa, Temecula, CA 92591', updated_at=datetime('now') WHERE id='grok-galentine-s-girls-night-e068db' AND address='32641 Rancho California Road, Temecula, CA 92591';
UPDATE events SET address='41150 Via Europa, Temecula, CA 92591', updated_at=datetime('now') WHERE id='grok-a-parisian-new-year-s-ev-a1df8a' AND address='32641 Rancho California Road, Temecula, CA 92591';
UPDATE events SET address='41150 Via Europa, Temecula, CA 92591', updated_at=datetime('now') WHERE id='grok-the-naughty-list-lounge-8806f2' AND address='32641 Rancho California Road, Temecula, CA 92591';
-- The two igloo rows had a pin about 2 km north-east of the winery. Move them to the pin the other
-- Europa Village rows use (33.5221, -117.0864). Guarded by the old pin.
UPDATE events SET lat=33.522126859504, lng=-117.086356172541, updated_at=datetime('now') WHERE id='vp-europa-igloo-di-vino' AND lat=33.5389 AND lng=-117.0738;
UPDATE events SET lat=33.522126859504, lng=-117.086356172541, updated_at=datetime('now') WHERE id='grok-igloo-di-vino-dining-exp-5a1d44' AND lat=33.5389 AND lng=-117.0738;
-- Ontario Lunar Festival: the organizer gives the Ontario Sports Empire street address
-- (https://www.calfestival.com/ontario-lunar-festival). The pin does not move.
UPDATE events SET address='3150 S Home Run Way, Ontario, CA 91761', updated_at=datetime('now') WHERE id='grok-2027-1st-annual-ontario-e4d1ab' AND address='East Riverside Drive and South Vineyard Avenue, Ontario, CA 91761';
-- Newport Dunes: the Fire & Lights Festival closed for the season because of weather
-- (https://www.newportdunes.com/event/fire-lights-festival-2026/). Only the hours text changes.
UPDATE events SET hours='Lights nightly from dusk; festival closed for the season (weather)', updated_at=datetime('now') WHERE id='newport-dunes-lighting-of-the-bay' AND hours='Lights nightly from dusk; festival Thu–Sun 4pm–9pm (closed Dec 24, 25, 31)';
