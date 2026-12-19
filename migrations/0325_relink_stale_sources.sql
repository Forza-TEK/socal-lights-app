-- Dec 19: two events whose link was broken or outdated (Grok's Dec 18 browser pass). Only links, no dates or text change.
-- Sleepy Hollow Lights (Torrance): the old link was the Discover LA homepage and the page 404s. Houseberry's 2026 guide gives about 6 to 10pm nightly through early January.
UPDATE events SET url='https://www.houseberry.com/blog/torrance-sleepy-hollow-christmas-lights-seaside/', updated_at=datetime('now') WHERE id='sleepy';
-- Merry-tage Court (Scripps Ranch): the old page said "Updated 2018". This guide gives Nightly December 1-31, 2026, Merritage Ct and Stonebridge Pkwy.
UPDATE events SET url='https://theresandiego.com/top-neighborhoods-to-view-christmas-lights-in-san-diego/', updated_at=datetime('now') WHERE id='lg-merry-tage-court-scripps-ranch';
