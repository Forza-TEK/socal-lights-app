-- Grok handoff, 2026-12-31 intake.
-- Huntington Park vigil: fix the capitalization of the name (the intake API cannot change names).
UPDATE events SET name='Vigilia ¡Declaración Profética 2027!', updated_at=datetime('now')
WHERE id='grok-vigilia-declaracion-prof-a5f5a5';
-- Address cleanup for 32 events published on Dec 31: 6 repeated "city, CA ZIP" and 26 that had only street and ZIP.
-- Each update is guarded by the old address, so a row changed since then is left alone. Pins do not move.
UPDATE events SET address='750 Front Street, San Diego, CA 92101', updated_at=datetime('now') WHERE id='grok-18-new-year-s-eve-party-dd9e5a' AND address='750 Front Street, San Diego, CA 92101, San Diego, CA 92101';
UPDATE events SET address='2280 Lillie Avenue, Summerland, CA 93067', updated_at=datetime('now') WHERE id='grok-godmothers-grow-rituals-3597fd' AND address='2280 Lillie Avenue, Summerland, CA 93067, Summerland, CA 93067';
UPDATE events SET address='755 Monterey Street, San Luis Obispo, CA 93401', updated_at=datetime('now') WHERE id='grok-new-queers-eve-at-slo-ci-287857' AND address='755 Monterey Street, San Luis Obispo, CA 93401, San Luis Obispo, CA 93401';
UPDATE events SET address='2560 Laning Road, Suite 103, San Diego, CA 92106', updated_at=datetime('now') WHERE id='grok-new-years-eve-at-breathe-b7f66a' AND address='2560 Laning Road, #Suite 103, San Diego, CA 92106, San Diego, CA 92106';
UPDATE events SET address='208 East Broadway, Vista, CA 92084', updated_at=datetime('now') WHERE id='grok-phoenix-rising-new-year-31562f' AND address='208 East Broadway, Vista, CA 92084, Vista, CA 92084';
UPDATE events SET address='3600 Norconian Dr, Norco, CA 92860', updated_at=datetime('now') WHERE id='grok-valentine-cookie-decorat-1a3618' AND address='3600 Norconian Dr, Norco, CA 92860, Norco, CA 92860';
UPDATE events SET address='13601 Ironbark Road, Bakersfield, CA 93311', updated_at=datetime('now') WHERE id='grok-2026-2027-trout-fishing-b3dc4a' AND address='13601 Ironbark Road 93311';
UPDATE events SET address='1024 N G St, San Bernardino, CA 92410', updated_at=datetime('now') WHERE id='grok-alter-nights-new-year-s-e47cb0' AND address='1024 N G St 92410';
UPDATE events SET address='143 S Cedros Ave Ste T, Solana Beach, CA 92075', updated_at=datetime('now') WHERE id='grok-atomic-groove-s-new-year-450e8b' AND address='143 S Cedros Ave Ste T 92075';
UPDATE events SET address='31424 Mulholland Hwy, Malibu, CA 90265', updated_at=datetime('now') WHERE id='grok-cielo-farms-barn-wine-ba-7e3fb2' AND address='31424 Mulholland Hwy 90265';
UPDATE events SET address='1073 N Mt Vernon Ave, San Bernardino, CA 92411', updated_at=datetime('now') WHERE id='grok-come-celebrate-new-year-facf39' AND address='1073 N Mt Vernon Ave 92411';
UPDATE events SET address='125 E Tahquitz Canyon Way Ste 108, Palm Springs, CA 92262', updated_at=datetime('now') WHERE id='grok-eartha-i-m-still-here-st-cd1dac' AND address='125 E Tahquitz Canyon Way Ste 108 92262';
UPDATE events SET address='14239 Hawthorne Blvd, Hawthorne, CA 90250', updated_at=datetime('now') WHERE id='grok-fiesta-de-ano-nuevo-bien-290943' AND address='14239 Hawthorne Blvd 90250';
UPDATE events SET address='4128 Falcon Avenue, Long Beach, CA 90807', updated_at=datetime('now') WHERE id='grok-free-new-year-s-eve-coun-8df300' AND address='4128 Falcon Avenue 90807';
UPDATE events SET address='6617 Wilson Ave, Huntington Park, CA 90001', updated_at=datetime('now') WHERE id='grok-gran-fiesta-de-ano-nuevo-ae8f2c' AND address='6617 Wilson Ave 90001';
UPDATE events SET address='41150 Via Europa, Temecula, CA 92591', updated_at=datetime('now') WHERE id='grok-igloo-di-vino-dining-exp-5a1d44' AND address='41150 Via Europa 92591';
UPDATE events SET address='22925 Bartolome, Mission Viejo, CA 92692', updated_at=datetime('now') WHERE id='grok-lake-mission-viejo-polar-7c1cd1' AND address='22925 Bartolome 92692';
UPDATE events SET address='285 W Huntington Dr, Arcadia, CA 91007', updated_at=datetime('now') WHERE id='grok-lunar-new-year-celebrati-8f9188' AND address='285 W Huntington Dr 91007';
UPDATE events SET address='18025 Bloomfield Ave, Cerritos, CA 90703', updated_at=datetime('now') WHERE id='grok-lunar-new-year-concert-a-ac180c' AND address='18025 Bloomfield Ave 90703';
UPDATE events SET address='5095 6th St, Carpinteria, CA 93013', updated_at=datetime('now') WHERE id='grok-monkey-drop-new-years-ev-8d226a' AND address='5095 6th St 93013';
UPDATE events SET address='1110 Prospect Street, La Jolla, CA 92037', updated_at=datetime('now') WHERE id='grok-new-year-s-day-brunch-at-93dd48' AND address='1110 Prospect Street 92037';
UPDATE events SET address='285 North Palm Canyon Drive, Palm Springs, CA 92262', updated_at=datetime('now') WHERE id='grok-new-year-s-day-drag-brun-058a32' AND address='285 North Palm Canyon Drive 92262';
UPDATE events SET address='1901 Newport Blvd, Costa Mesa, CA 92627', updated_at=datetime('now') WHERE id='grok-new-year-s-day-sound-bat-bb3199' AND address='1901 Newport Blvd 92627';
UPDATE events SET address='1319 W Renaissance Pkwy, Rialto, CA 92376', updated_at=datetime('now') WHERE id='grok-noon-year-s-eve-balloon-6c4457' AND address='1319 W Renaissance Pkwy 92376';
UPDATE events SET address='40242 La Quinta Ln, Unit 101, Palmdale, CA 93551', updated_at=datetime('now') WHERE id='grok-nye-decades-dj-night-88a816' AND address='40242 La Quinta Ln, Unit 101 93551';
UPDATE events SET address='13625 Moorpark Street, Los Angeles, CA 91423', updated_at=datetime('now') WHERE id='grok-rain-check-new-year-s-ev-bc3c38' AND address='13625 Moorpark Street 91423';
UPDATE events SET address='3100 E Imperial Hwy, Lynwood, CA 90262', updated_at=datetime('now') WHERE id='grok-reyes-rosca-y-alegria-7828a8' AND address='3100 E Imperial Hwy 90262';
UPDATE events SET address='5380 3/4 University Drive, Irvine, CA 92612', updated_at=datetime('now') WHERE id='grok-tanaka-farms-strawberry-2294b8' AND address='5380 3/4 University Drive 92612';
UPDATE events SET address='5380 3/4 University Drive, Irvine, CA 92612', updated_at=datetime('now') WHERE id='grok-tanaka-farms-strawberry-2b901d' AND address='5380 3/4 University Drive 92612';
UPDATE events SET address='320 S Mission Dr, San Gabriel, CA 91776', updated_at=datetime('now') WHERE id='grok-the-23rd-chinese-america-93f031' AND address='320 S Mission Dr 91776';
UPDATE events SET address='6423 Santa Fe Ave, Huntington Park, CA 90255', updated_at=datetime('now') WHERE id='grok-vigilia-declaracion-prof-a5f5a5' AND address='6423 Santa Fe Ave 90255';
UPDATE events SET address='2710 Manchester Ave, Cardiff, CA 92007', updated_at=datetime('now') WHERE id='grok-wings-over-wetlands-3dfd4a' AND address='2710 Manchester Ave 92007';
