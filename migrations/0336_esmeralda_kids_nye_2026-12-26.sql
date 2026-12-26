-- Grok handoff, 2026-12-26 intake: a kids' New Year's Eve program refused as a duplicate of the adults' party at the same resort.
-- Read on the resort's own activities page on Dec 26. Pin is the one already used for this address.
INSERT INTO events (id,name,county,city,type,start_date,end_date,status,free,price,hours,lat,lng,blurb,url,season,venue,address)
VALUES
('esmeralda-kids-nye-2026','New Year''s Eve Kids'' Celebration, Renaissance Esmeralda','Riverside','Indian Wells','family','2026-12-31','2026-12-31','confirmed',0,'$50 per child','6pm–9pm',33.721617113481,-116.33000820048,'Supervised New Year''s Eve games, crafts, music and dinner for children ages 5–13.','https://reniw.247activities.com/services/12-days-of-esmeralda','newyear','Renaissance Esmeralda Resort & Spa','44400 Indian Wells Ln, Indian Wells, CA 92210')
ON CONFLICT(id) DO UPDATE SET name=excluded.name, county=excluded.county, city=excluded.city,
  type=excluded.type, start_date=excluded.start_date, end_date=excluded.end_date, status=excluded.status,
  free=excluded.free, price=excluded.price, hours=excluded.hours, lat=excluded.lat, lng=excluded.lng,
  blurb=excluded.blurb, url=excluded.url, season=excluded.season,
  venue=excluded.venue, address=excluded.address, updated_at=datetime('now');
-- The Tapley nativity card pointed at a photo on a domain that no longer resolves; the card now shows the stock photo.
UPDATE events SET image='', updated_at=datetime('now') WHERE id='g15-tapley-walkthrough-nativity' AND image LIKE 'https://temeculavalleyspotlight.com/%';
