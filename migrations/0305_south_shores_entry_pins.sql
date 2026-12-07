-- validate: allow-destructive: intentional and narrow. It only sets lat and lng on two named contest entries, each guarded to the exact city-centre fallback value; nothing is deleted or inserted.
-- South Shores San Pedro Holiday Home Lighting Contest 2026: the two entries were placed at the Los Angeles city centre (34.052, -118.244) instead of their street addresses.
-- Cause: the address lookup found both in San Pedro, but San Pedro is about 37 km from that centre and the lookup rejected anything over 30 km (now 45 km for Los Angeles, and the contest's own pin is the centre).
-- Pins are the US Census geocoder's answers for the addresses on the entries. Guarded: only an entry that still sits exactly at the city-centre fallback is moved.
UPDATE posts SET lat = 33.721193, lng = -118.322466 WHERE id = '3aeab2cdadc047ee' AND contest_id = '4592301d98d44290' AND lat = 34.052 AND lng = -118.244;
UPDATE posts SET lat = 33.727096, lng = -118.316341 WHERE id = 'c08cfea3d58648ce' AND contest_id = '4592301d98d44290' AND lat = 34.052 AND lng = -118.244;
