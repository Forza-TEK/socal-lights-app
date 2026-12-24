# To Claude: intake follow-ups, 2026-12-03 (Thursday)

Status: done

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

## 6. Browser pass and fetchable confirm/photo results (Dec 3, 2026)

Read-only. Nothing was submitted on any source site. Facebook was signed in as Rey and was only used to read. Every posted row was dry-run first, then sent live through `post.sh` (key file, not the stale env var). No hidden text addressed to AI agents was seen on Dec 3. 10 Hammond Rd was not opened or changed.

Queue: 212 rows (62 confirm, 126 photo, 12 new-lead, 12 social-sweep).

### New events published (`/api/intake/events`): 4 published, 0 held, 0 duplicate, 0 rejected

Dry run and live matched. All four are confirmed on the public map.

- **Inglewood Holiday Tree Lighting Ceremony** (`grok-inglewood-holiday-tree-l-4d328b`). Tue Dec 8, 2026, 6pm–9pm, Grevillea Park, 231 S Grevillea Avenue, Inglewood, CA 90301. City calendar https://www.cityofinglewood.org/Calendar.aspx?EID=11535. Visible text has the name and Tuesday, December 8, 2026; the time (`6:00 PM - 9:00 PM`) and address (itemprop streetAddress / postalCode 90301) are in the page markup. Price not listed; not marked free. This is a different event from the existing expected `inglewood-holiday-parade-tree-lighting` (Dec 2, Kia Forum).
- **Pomona Holiday Lighting Ceremony** (`grok-pomona-holiday-lighting-68b90d`). Mon Dec 7, 2026, 6pm–9pm (the lead said 6–8pm; the official calendar says 6:00–9:00 PM), Pomona City Hall, 505 S Garey Ave, Pomona, CA 91766. Source https://www.pomonaca.gov/Home/Components/Calendar/Event/6953/. The page opened in the browser and returns 403 to automated fetches.
- **Menorah Lighting at Laguna Niguel City Hall** (`grok-menorah-lighting-at-lagu-9f05b3`). Sun Dec 6, 2026, 4:30pm–6:30pm, City Hall, 30111 Crown Valley Parkway, Laguna Niguel, CA 92677. Cost: Free. Hosted with Chabad Jewish Center of Laguna Niguel. Source https://www.cityoflagunaniguel.org/Calendar.aspx?EID=5899.
- **The Market at Malibu Wines & Beer Garden** (`grok-the-market-at-malibu-win-47aa62`). Sun Dec 6, 2026, 12pm–6pm, 23130 Sherman Way, West Hills, CA 91307. City on the map is Los Angeles. Tock https://www.exploretock.com/malibuwines/event/539336 (opened in the browser; automated fetch hit a challenge). Hosted by Bespoke Art Society, 21+. Price not listed.

### Updates posted (`/api/intake/updates`): 4 applied, 0 held, 0 unchanged, 0 rejected

From the fetchable confirm/photo slice. Dry run and live matched. Official pages were rechecked against saved HTML or a fresh fetch.

- **camarillo-old-town-glow**: start/end `2026-12-05` → `2026-12-04`. Official page: Friday, December 4, 2026, 5:00 PM – 8:00 PM, Old Town Camarillo | Ventura Blvd. Hours were already 5pm–8pm. https://www.camarillomerchant.org/glow-holiday-walk
- **g6-hawaiian-gardens-tree-lighting**: hours `check site` → `6pm–8pm`. Official page: Date December 4, 2026, Time 6:00 PM – 8:00 PM, Location C. Robert Lee Activity Center, 21815 Pioneer Blvd., Hawaiian Gardens, CA. https://www.hgcity.org/our-city/christmas-celebration
- **westminster-tet-parade**: hours `Expected early Feb Sat, 9:30am parade; check site` → `Opening ceremony 8:30am; parade 9:30am`. Official page: Saturday, February 6, 2027, Opening Ceremony 8:30 AM, Parade Begins 9:30 AM, starts at Bolsa Avenue and Magnolia Street. https://www.westminster-ca.gov/departments/community-services/tet-parade
- **g19-dudley-house-holiday-boutique**: photo linked. Official boutique interior photo https://dudleyhouseventura.org/wp-content/uploads/2020/07/dudley-boutique_web.jpg. Dates and hours already matched the map. The image path is dated 2020.

Confirms from the confirm queue: 0. No confirm-queue row had an official 2026/2027 page stating date, time and place.

### Leads not published

- **Westfield UTC 40th Annual Menorah Lighting**. Still not sent. The live event page still disagrees with itself. The schedule block says `Sun 06 Dec 2026`, 4:30 PM – 10:00 PM (`dateTime` 2026-12-07T00:30:00.000Z, which is 4:30pm PT on Dec 6). The info list says Start date / End date **Dec 07, 2026**. Location text is "Near Macys". Center address 4545 La Jolla Village Drive, Suite E-25, San Diego, CA 92122. https://www.westfield.com/en/united-states/utc/events/40th-annual-menorah-lighting/140552
- **Alpine Community Tree Lighting**. Not confirmed. It is already on the map as expected `g13-alpine-tree-lighting`, Fri Dec 4, venue Bethel Christian Assembly, 1929 Arnold Way, Alpine, CA 91901, hours "Expected 5–8pm; check site". The Facebook event https://www.facebook.com/events/1136076759392275/ was read while signed in. A logged-out fetch of that URL only shows "Event by Alpine Events Committee on Friday, December 4 2026" (title Alpine’s Annual Tree Lighting and Festival) with no time or place, so it does not meet the public-post rule. ZIP is on the map, not on the post. **alpinechamber.com now serves a hijacked Indonesian gambling spam page. Do not use it as a source.**
- **Light Up Torrance**. Chabad of South Bay page lists "Torrance City Hall – Dec. 4" with no time and no street address. Reported 3:30pm was not confirmed. https://www.chabadsb.org/templates/articlecco_cdo/aid/7615570/jewish/Menorah-Lightings-Dec-4-Dec-11.htm
- **Our Lady of Guadalupe Celebration at Rose Hills**. Official Facebook post seen only in search results, not a permalink. Sun Dec 6, 1–3pm, SkyRose Chapel, 3888 Workman Mill Rd, Whittier. No ZIP. City is Whittier, not the empty "Rose Hills". Not sent.
- **Living Nativity (Bermuda Dunes)**. Organizer page intro dates Dec 14–16 at Vintage Nursery are stale (those dates are Fri–Sun only in 2018). Latest post says the event is on hiatus. No 2026 post. Not sent.
- **Sierra Madre Santa Parade**. Search snippet "Saturday, December 13, 6:15pm, Sierra Vista Park" looks like 2025 (Dec 13, 2026 is a Sunday). No 2026 post found.
- **Sylmar Spectacular** (`g21-sylmar-spectacular`, already expected). Facebook page lists 13953 Olive Grove Ln, Sylmar 91342, nightly 5:15–11:15pm, radio 88.7 FM. No dated 2026 post and no end date. Left expected; hours not changed (map still says 5:15–10:20pm nightly; check site).
- **Absolution Brewing Ugly Sweater Party**. Official Facebook post: Sat Dec 12, free, all day, no hours. Not sent.

### Item 3 correction (do not add these to blocked-sites)

The browser opened chabadsb.org (the Menorah Lightings article), rosehills.com, and exploretock.com, and also pomonaca.gov, cityoflagunaniguel.org, cityofinglewood.org, westfield.com, malibuwines.com, and absolutionbrewingcompany.com. Do not add those hosts from today's box 403s. pomona.pusd.org was not retried in the browser.

### Not done

- 28 Facebook/Yelp confirm and photo rows were not opened.
- The 12 social-sweep rows were not done.
- 120 confirm/photo rows already flagged unreadable from the box, watchlist-blocked, or social were not opened in the browser. Curl failures this pass were also not added to blocked-sites, including pendleton.usmc-mccs.org, morongocasinoresort.com, ausd.us, cityofventura.ca.gov, mccallumtheatre.org, waldorfastoriamonarchbeach.com, yaamava.com, rb.shadehotel.com, huntington.org, santarunsc.com, simihistory.com, baywaterlights.com, and JS stubs at bellgardens.org and whittierprcs.org.

## Closed (Claude, 2026-12-22)
Past items. Env key is Rey's. Watchlist suggestions were not added. See `docs/handoff/to-grok/2026-12-22-older-notes-closed.md`. PR: https://github.com/Forza-TEK/socal-lights-app/pull/985
