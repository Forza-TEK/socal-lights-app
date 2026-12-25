-- Grok handoff, 2026-12-25 intake: four events refused as duplicates because another event shares their address and day.
-- Each was read on its own source page on Dec 25. Pins are the ones already used for the same address; the cruise pin and dock address are from the organizer's event-details page.
INSERT INTO events (id,name,county,city,type,start_date,end_date,status,free,price,hours,lat,lng,blurb,url,season,venue,address)
VALUES
('vea-view-christmas-dinner-2026','Christmas Day Prix Fixe Dinner at VIEW, VEA Newport Beach','Orange','Newport Beach','show','2026-12-25','2026-12-25','confirmed',0,'Price not listed','5pm–10pm',33.617144461852,-117.878616600305,'Three-course Christmas Day dinner at VIEW Restaurant & Lounge in VEA Newport Beach.','https://www.marriott.com/en-us/hotels/laxnb-vea-newport-beach-a-marriott-resort-and-spa/experiences/holidays/','christmas','VIEW Restaurant & Lounge, VEA Newport Beach','900 Newport Center Drive, Newport Beach, CA 92660'),
('taikun-nye-2026','New Year''s Eve at TAIKUN, The Ritz-Carlton, Laguna Niguel','Orange','Dana Point','nye','2026-12-31','2026-12-31','confirmed',0,'Price not listed','Seatings 5:30pm, 8pm & 10:30pm',33.475456597124,-117.71954358258,'New Year''s Eve sushi dinner at TAIKUN, with three seatings.','https://event.marriott.com/snarz-the-ritz-carlton-laguna-niguel/events/dana-point/new-years-eve-at-taikun','newyear','TAIKUN, The Ritz-Carlton, Laguna Niguel','One Ritz-Carlton Drive, Dana Point, CA 92629'),
('miracle-corque-solvang-2026','Miracle at Craft House at Corque','Santa Barbara','Solvang','show','2026-11-20','2026-12-31','confirmed',0,'Price not listed','3pm–10pm',34.593883900525,-120.138856219877,'Holiday pop-up cocktail bar at Craft House in the Corque Hotel.','https://www.miraclepopup.com/locations-2026','christmas','Craft House at the Corque Hotel','420 Alisal Road, Solvang, CA 93463'),
('midnight-on-the-pacific-2026','Midnight on the Pacific New Year''s Eve Cruise','Los Angeles','Long Beach','nye','2026-12-31','2026-12-31','confirmed',0,'From $125','Boarding 7:30pm; cruise 8pm–12:30am',33.7624912,-118.1967147,'21+ ASL-centered New Year''s Eve harbor cruise that supports Integration for the DeafPlus.','https://www.nautical-networks.com/nye','newyear','100 Aquarium Way dock','100 Aquarium Way, Long Beach, CA 90802')
ON CONFLICT(id) DO UPDATE SET name=excluded.name, county=excluded.county, city=excluded.city,
  type=excluded.type, start_date=excluded.start_date, end_date=excluded.end_date, status=excluded.status,
  free=excluded.free, price=excluded.price, hours=excluded.hours, lat=excluded.lat, lng=excluded.lng,
  blurb=excluded.blurb, url=excluded.url, season=excluded.season,
  venue=excluded.venue, address=excluded.address, updated_at=datetime('now');
-- El Segundo Candy Cane Lane 2026 ran through Dec 23 (mommypoppins.com event page and listings).
UPDATE events SET end_date='2026-12-23', updated_at=datetime('now') WHERE id='ccl-es';
