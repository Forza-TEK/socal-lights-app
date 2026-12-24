-- Grok handoff, 2026-12-24: refused as a duplicate of the 5-course dinner at the same address and day. Read on the temeculawines.org event page.
INSERT INTO events (id,name,county,city,type,start_date,end_date,status,free,price,hours,lat,lng,blurb,url,season,venue,address)
VALUES ('midnight-in-the-vines-2026','Midnight in the Vines: New Year''s Eve at South Coast Winery','Riverside','Temecula','nye','2026-12-31','2026-12-31','confirmed',0,'From $95','9:30pm–1:30am',33.534803421228,-117.054673127476,'New Year''s Eve party with a DJ, dancing, late-night bites and a midnight countdown at South Coast Winery.','https://www.temeculawines.org/event/15/midnight-in-the-vines-new-years-eve-celebration-12-31-2026/','newyear','South Coast Winery Resort & Spa','34843 Rancho California Rd, Temecula, CA 92591')
ON CONFLICT(id) DO UPDATE SET name=excluded.name, county=excluded.county, city=excluded.city,
  type=excluded.type, start_date=excluded.start_date, end_date=excluded.end_date, status=excluded.status,
  free=excluded.free, price=excluded.price, hours=excluded.hours, lat=excluded.lat, lng=excluded.lng,
  blurb=excluded.blurb, url=excluded.url, season=excluded.season,
  venue=excluded.venue, address=excluded.address, updated_at=datetime('now');
