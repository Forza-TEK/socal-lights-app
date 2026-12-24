-- Grok handoff, 2026-12-24 intake.
-- Two different events were refused as duplicates because another event shares their address and day.
-- Rumorosa dinner: matched the yacht party at the Sheraton. Grok read the venue page on Dec 24 (the site refuses our bot).
-- Polar Dip: read in the organizer's press release on independent.com.
INSERT INTO events (id,name,county,city,type,start_date,end_date,status,free,price,hours,lat,lng,blurb,url,season,venue,address)
VALUES
('grok-new-year-s-eve-dinner-at-7dc949','New Year''s Eve Dinner at Rumorosa, Sheraton San Diego Resort','San Diego','San Diego','nye','2026-12-31','2026-12-31','confirmed',0,'$95 per adult','5pm–10pm; DJ 9pm–12am',32.726435122125,-117.196707727394,'New Year''s Eve dinner at Rumorosa on Harbor Island, with a DJ from 9pm to midnight.','https://rumorosasd.com/special-events','newyear','Rumorosa, Sheraton San Diego Resort','1380 Harbor Island Drive, San Diego, CA 92101'),
('grok-santa-barbara-polar-dip-2027','Santa Barbara Polar Dip 2027','Santa Barbara','Santa Barbara','family','2027-01-01','2027-01-01','confirmed',1,'Free','11am check-in; dip 11:30am',34.403127333072,-119.697814643153,'Free New Year''s Day ocean plunge at Ledbetter Beach. Sign a waiver to take part in the dip.','https://www.independent.com/posts/polar-dip-2027-new-years-day-ocean-plunge','newyear','Ledbetter Beach','801 Shoreline Dr, Santa Barbara, CA 93109')
ON CONFLICT(id) DO UPDATE SET name=excluded.name, county=excluded.county, city=excluded.city,
  type=excluded.type, start_date=excluded.start_date, end_date=excluded.end_date, status=excluded.status,
  free=excluded.free, price=excluded.price, hours=excluded.hours, lat=excluded.lat, lng=excluded.lng,
  blurb=excluded.blurb, url=excluded.url, season=excluded.season,
  venue=excluded.venue, address=excluded.address, updated_at=datetime('now');
