-- Grok's Dec 16 handoff: Redondo Beach PD Santa Sleigh Route 17 (tonight; the intake geocoder rejects lettered-avenue intersections) and the Monrovia carriage rides link (it pointed at an unrelated 2026 PDF).
-- Route 17 start per the city's route maps (news_detail_T11_R489); pin from ArcGIS (StreetInt, 90277).
INSERT INTO events (id,name,county,city,type,start_date,end_date,status,free,price,hours,lat,lng,blurb,url,season,venue,address)
VALUES
('redondo-pd-santa-sleigh-route17','Redondo Beach PD Santa Sleigh – Route 17','Los Angeles','Redondo Beach','parade','2026-12-16','2026-12-16','confirmed',1,'Free','5pm–8pm',33.820157,-118.382605,'Santa rides the Redondo Beach Police Department sleigh with predesignated neighborhood stops tonight; officers and Fire department staff join for photos with Santa.','https://www.redondo.org/news_detail_T11_R489.php','christmas','Route 17 neighborhoods (Redondo Beach)','Avenue G & Palos Verdes Blvd, Redondo Beach, CA 90277')
ON CONFLICT(id) DO UPDATE SET name=excluded.name, start_date=excluded.start_date, end_date=excluded.end_date, hours=excluded.hours, lat=excluded.lat, lng=excluded.lng, blurb=excluded.blurb, url=excluded.url, address=excluded.address, updated_at=datetime('now');
UPDATE events SET url='https://www.monroviaca.gov/Home/Components/News/News/3811/1901', updated_at=datetime('now') WHERE id='g3-monrovia-holiday-carriage-rides';
