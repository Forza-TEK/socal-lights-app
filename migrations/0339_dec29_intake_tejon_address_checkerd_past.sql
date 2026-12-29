-- Grok handoff, 2026-12-29 intake.
-- Hard Rock Casino Tejon: show the casino's official street address. The geocoder does not know it, so the pin stays where it is.
UPDATE events SET address='1777 Garone Farm Road, Mettler, CA 93313', updated_at=datetime('now')
WHERE id='grok-new-year-s-eve-drone-sho-1b7d96';
-- A band night in the Sidewinders lounge, refused as a duplicate of the casino's New Year's Eve party in the Pipa Event Center.
-- Read on the casino's Sidewinders page on Dec 29; the casino lists times in Arizona time. Pin and photo are the ones already used for this address.
INSERT INTO events (id,name,county,city,type,start_date,end_date,status,free,price,hours,lat,lng,blurb,url,season,venue,address,image)
VALUES
('checkerd-past-sidewinders-nye-2026','Checker''d Past at Sidewinders, Quechan Casino Resort','Imperial','Winterhaven','nye','2026-12-31','2026-12-31','confirmed',0,'Price not listed','9:30pm–1:30am (Arizona time)',32.738761589311,-114.718578917223,'Live band Checker''d Past plays the Sidewinders lounge on New Year''s Eve.','https://playqcr.com/sidewindersentertainment/','newyear','Sidewinders at Quechan Casino Resort','525 Algodones Road, Winterhaven, CA 92283','https://playqcr.com/wp-content/uploads/2026/06/Quechan_Building_700.jpg')
ON CONFLICT(id) DO UPDATE SET name=excluded.name, county=excluded.county, city=excluded.city,
  type=excluded.type, start_date=excluded.start_date, end_date=excluded.end_date, status=excluded.status,
  free=excluded.free, price=excluded.price, hours=excluded.hours, lat=excluded.lat, lng=excluded.lng,
  blurb=excluded.blurb, url=excluded.url, season=excluded.season,
  venue=excluded.venue, address=excluded.address, image=excluded.image, updated_at=datetime('now');
