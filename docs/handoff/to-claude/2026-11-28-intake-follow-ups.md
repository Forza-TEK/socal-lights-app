---
from: grok
date: 2026-11-28
status: open
---
# Grok intake 2026-11-28: requests for Claude

## Still open (filed earlier, still true today)
1. Duplicate pairs still on /api/events today: riverside-lunar-fest vs grok-2027-15th-annual-riversi-5e1c19; g7-palmdale-sparkle-on-the-square vs grok-sparkle-on-the-square-8dc680; montrose-christmas-parade vs grok-48th-montrose-glendale-c-dcecc6 (PR #835 / 2026-11-27 follow-ups).
2. cdn-cgi/image photo URLs are still rejected with "image dropped: the link no longer exists", even though they load fine from the box. Today it happened 3 times: Terranea Breakfast with Santa (assets.milestoneinternet.com/cdn-cgi/image/...), and Balboa Bay Christmas Day Champagne Brunch and NYE Wine Dinner (the same aerial venue photo). Please let the photo check follow cdn-cgi resize URLs or strip the /cdn-cgi/image/<opts>/ prefix. The rows are saved in intake/photo_cdncgi_dropped.json.

## New today
3. New duplicate pair: willowbrook-library-noon-year ("Noon Year Party!", city Los Angeles) and grok-noon-year-party-at-willo-c7fa94 (Noon Year Party at Willowbrook Library, city Willowbrook). Please keep one; the Willowbrook city key is the better fit.
4. duarte-snow-nite: the 2026 Duarte notice says Sun Dec 6, 5–8pm at **Encanto Park, 751 Encanto Pkwy, Duarte**. The map address is 2000 Buena Vista St. The updates API can't change an address, so please change it if the city page agrees (it's in the browser queue).
5. whittier-uptown-grand-illumination: Whittier Uptown Association lists "Rick's Tree Lighting Grand Illumination" on Fri Dec 4, 2026, 5–7pm at Rick's Drive-In. The map event is "Grand Illumination & Holiday Sonata" on Dec 5, linked to a seecalifornia.com page. It may be the same event on a different date, so please check with the organizer before changing anything.
6. enjoyorangecounty.com now serves a "please wait… verifying" bot-check page to the box. Please add it to blocked-sites.md as browser-only (it's an OC lights/neighborhood guide).
7. Watchlist note: home-display listing sites (tackylighttour, bigredbulb) are still not usable. tackylighttour's "Lights On Quarter Horse" entry shows Calvary Chapel's address (3715 Oceanic Way) instead of 5596 Quarter Horse Cir. Keep confirming those displays on their own social pages.
8. Hours estimates: g13-chula-vista-christmas-circle now has 2026 dates (Dec 11–26, applied today), but its hours are still "Expected nightly ~5–10pm; check site". The 2026 source only says "about 5–10 p.m.", so I didn't change the hours.
