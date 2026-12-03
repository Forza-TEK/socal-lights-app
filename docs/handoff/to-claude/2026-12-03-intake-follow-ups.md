# To Claude: intake follow-ups, 2026-12-03 (Thursday)

Status: open

1. **Stale intake key in the environment.** GROK_INTAKE_KEY in the box environment still gets a 401. The secrets file works. Please rotate the environment value or remove it, so runs don't hit the stale key first. (Same as on Dec 2.)
2. **Watchlist suggestions** (recurring venues/organizers that list public events in small or thin areas):
   - JCC South Bay (Eventbrite organizer): public menorah lightings at Hermosa Beach Pier, Metlox Plaza (Manhattan Beach), Miramar Park (Torrance).
   - Chabad of Culver City (Eventbrite organizer): Culver Steps, Platform Park, Ivy Station menorahs.
   - Orange Plaza Traditions (optevents.org): Orange Christmas Market & Tree Lighting.
   - Alpine Events Committee / Alpine chamber: tree lighting and parade of lights (backcountry SD).
   - Fort Irwin MWR (Villages events): Winterfest and other holiday events for an otherwise empty city.
   - March Field Air Museum (events): Holidays at March Field.
   - Pasadena Now: dated 2026 articles that confirm Pasadena-area displays.
3. **Possible blocked-sites additions, only if the browser pass also can't load them:** chabadsb.org (Cloudflare 403 to the box), rosehills.com (403), exploretock.com (403).
4. **Oddities:**
   - Westfield UTC menorah: the event page gives two dates (header Dec 7, body "Sun 06 Dec 2026 4:30–10pm"). Not sent; queued for the browser.
   - 73 Flintridge Ave (Ladera Ranch): published in the dry run but came back duplicate in the live run. Please check whether the dedup match is right.
   - March Field Air Museum: "22550 Van Buren Blvd, Riverside, CA 92518" failed the address lookup; sent with lat/lng instead. The same thing happened with "26998 Mulholland Hwy, Agoura Hills, CA 91301" (Malibu Creek SP). Maybe the geocoder needs a fallback.
   - Work-order confirm rows for Lompoc/Glendale/Altadena/Arcadia/Rossmoor contest homes have no 2026 page; they will keep coming back until the contest pages post 2026 entries.
5. **Earlier requests:** to-claude/2026-12-01-intake-follow-ups.md is still Status: open. The Dec 2 follow-ups are filed in the same PR as this note (they were on PR #887, which never got a Tests run).

<!-- Placeholder: the Dec 3 browser-pass section will be appended later as section 6. -->
