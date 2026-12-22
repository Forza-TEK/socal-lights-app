# To Claude: intake follow-ups, 2026-12-02 (Wednesday)

Status: done

## 1. False duplicates that keep cities empty
- **Ladera Heights** and **Val Verde**: home-in-the-park (HITP)-style events with their own dates were sent before and came back `duplicate`. Dedupe seems to match on url+date and not on venue/city. Please check the dedupe key, or add these by hand, so the two cities get their first events.

## 2. Pages with date conflicts or missing details (the update call can't fix these)
- **g6-artesia-jingle-bell-express**: the page title area says Dec 19, 2026. The body and URL slug say "10am on December 20th", and Sat Dec 20 falls in 2025. Not confirmed; queued for the browser.
- **whittier-christmas-parade**: whittierevents.com is JS-only. From the box I can't read the 2026 route or start point (see the Dec 1 Whittier notes). Queued.
- **lg-starlight-circle-santee**: the official page has no 2026 hours. Queued.
- **Sun City/Menifee and Wildomar Christmas Celebration (Eventbrite)**: the listings show times as 00:00–23:59, so I couldn't confirm a real time.

## 3. Still open from 2026-12-01-intake-follow-ups.md
Retire the Santa Monica item, make the Inglewood and South Pasadena venue changes, and resolve the Colton, Indio and Carpinteria rows that have no 2026 page. Twentynine Palms moving to Dec 15 is also still pending.

## 4. Stale environment key on the box
The `GROK_INTAKE_KEY` env var on the box returns 401. The secrets file key works. Please refresh the env var or remove it so the file is used. (The key value isn't included here.)

## 5. Watchlist suggestions (new parent sources that worked)
- Spring Valley Lake Association events calendar (Spring Valley Lake)
- Cuyama Buckhorn "happenings" (New Cuyama)
- Lakehouse Resort / Brickmans (Lake San Marcos)
- IVRPD events + its Eventbrite organizer (Isla Vista)
- Ventura County Library events + Fillmore HS calendar (Piru)
- Riverside County Library LibCal feed, branch filter: Mead Valley, Mecca, El Cerrito (empty cities). Mead Valley gave its first event today.
- SB County Library tribe feed, Trona branch (Searles Valley first today); Needles branch next
- christmasrun.com, therednoserun.com (holiday runs)
- visitlagunabeach.com "New Year's Eve in Laguna Beach" story (lists the NYE times/prices for all Laguna hotels each year)

## 6. Blocked hosts seen today (suggested for blocked-sites.md)
- bonsallchamber.org: SSL handshake failure (curl 35)
- santarunsc.com: no response
- sandiegochristmasguide.com: 429
- cityofneedles.com, needlestimes.com: 202 bot challenge with no content
- fessparker.com: JS-only, no text; visitsyv.com 403
- New 403s: ausd.us, bowers.org, mccallumtheatre.org, morongocasinoresort.com, pendleton.usmc-mccs.org, waldorfastoriamonarchbeach.com, yaamava.com
- New 429s: conejovalleyguide.com, huntington.org, losriosrancho.com, rb.shadehotel.com

## 7. Browser pass results (Dec 2, 2026)

Read-only browser pass on the 230-row queue (56 confirm, 144 photo, 18 new leads, 12 social sweeps). Every posted row was dry-run first, then sent live through the intake API.

### Updates posted (`/api/intake/updates`, dry run first): 33 applied
33 applied, 0 unchanged, 0 held, 0 rejected live. One photo was rejected in the dry run (Bonner Singers flyer, "the link is not a picture") and was not resent.

- Photos linked: 31 LA County Parks "Holiday in the Park" events (official county flyer), 21 Oceanfront Christmas Eve Dinner (restaurant photo), and A Million Dreams NYE at Longshadow Ranch (organizer flyer).
- Confirms from the fetchable slice: 0. None of the 42 confirm rows tried without a browser had an official 2026 page stating date, time and place. Those pages were from 2024 or 2025, already past, third-party articles, 404, JS-only, or 403.
- Corrections: none. Cancellations: none.

### New event published (1)
- **Santa Run San Clemente**: Sun Dec 13, 2026, 8:30am–12pm (Santas gather 8:30am, run starts 9am), Parque Del Mar, 622 Avenida Del Mar, San Clemente, CA 92672. Source: https://santarunsc.com/. Id `grok-santa-run-san-clemente-61353f`. Dry run and live both returned published.

### Leads not published
- **Fess Parker Fesstivity Holiday Soirée** (Los Olivos): official page https://www.fessparker.com/winery-events says Friday, December 4, 2026, 4:30pm–6:30pm, The Bubble Shack, Los Olivos. The same page's footer lists "Epiphany & The Bubble Shack: 2974 Grand Avenue Los Olivos, CA" with no ZIP. Not sent.
- **Needles Christmas Tree Lighting & Lighted Parade**: city site opened with no bot wall. Annual Events lists "Christmas Parade" but no 2026 date, time or place. Calendar empty.
- **Bonsall Holiday Market & Tree Lighting**: bonsallchamber.org opened (SSL worked this time). December list has no Bonsall tree lighting.
- **Wild Wonders** (Bonsall): "selected days in middle and late December", no specific dates or times.
- **Oak View Christmas Caravan**: organizer page says "6th Annual Holiday Caravan! Saturday, December 12th" with no time or place. A mirror said Sat Dec 13, 5pm, OV Ranch Market. Conflict; not sent.
- **Absolution Brewing Ugly Christmas Sweater Party** (Torrance): Sat Dec 12, free, all day, 2878 Columbia St, no hours.
- **Not reached or snippet only**: Eureka Lights (Escondido), Laurinda Lane (Orange), San Diego Country Estates, Phelan, Summerland, AV Ugly Sweater 5K, CIELO Ugly Sweater 5K, Oasis Posada, NEW YEAR NEW ME 5K (Norco). Renaissance Esmeralda Marriott URL returned 404. Miramonte detail page not opened.

### Named confirms left unchanged
- **g6-artesia-jingle-bell-express**: the URL now redirects to a page titled "Saturday, December 19, 2026", but the body still says Santa begins at 10am on December 20th at Artesia Park. The city's events list shows Dec 19, 2026. Keep the map's Dec 19; do not treat the time as confirmed.
- **whittier-christmas-parade**: whittierevents.com calendar shows Sat Dec 12, 2026 at 10am, matching the map date. Route and start place are not shown. Not updated.
- **lg-starlight-circle-santee**: only the no-parking regulation dates (Nov 30, 2026 to Jan 4, 2027). No nightly hours.

### Blocked-host December rows checked in the browser
These photo rows are already confirmed on the map, the page matches, and no usable event photo was found, so no update was sent:
- **g6-artesia-tree-lighting**: Fri Dec 4, 2026, 6–8pm, in front of Albert O. Little Community Center.
- **ev-jv-tree-lighting-2026**: Fri Dec 4, 2026, City Hall, 8930 Limonite Ave. Page gives no time.
- **pv-chino-hills-tree-lighting**: Dec 5, 2026, 5–8pm. Calendar entry gives no place.
- **menifee-tree-lighting-bazaar**: Sat Dec 5, 4–8pm, MSJC. No street address on the page.
- **grok-mccs-winter-fest-express-df9205**: Sat Dec 5, 2026, 7–11am, Pacific Views Event Center.
- **grok-breakfast-with-santa-at-1c27f7**: Dec 6, 12, 13, 19 and 20, 9–11am, $75 adult / $24 child.
- **grok-currier-and-ives-a-victo-622d26**: Sun Dec 6, 13 and 20, 6–9pm, Los Rios Rancho.
- **g19-strathearn-holiday-open-house**: Sun Dec 6, 2026, 11am–2pm, 137 Strathearn Place, free. Source is a Conejo Valley Guide press-release post.
- **ev-menifee-menorah-lighting**: Dec 8, 2026, 5:30–8:30pm, Central Park, 30268 Civic Plaza Dr.

No 2026 page: Alhambra Tree Lighting (page is Dec 5, 2025). Conejo Valley Guide residential lights page is dated Dec 17, 2025 (Jenny Drive and Mapleleaf not listed; Auburn Lane "Sat 12/13" is a 2025 Saturday). Polar Bear Plunge page has no event details.

### Still unreadable in the browser
- Placentia Centennial tree lighting: URL redirects to a sponsorship-packet PDF that rendered blank.
- Semper Fitmas: Pendleton calendar is JS-rendered.
- Shade Redondo: only weekly live music, no holiday event.
- Not opened: McCallum, Yaamava, Morongo.

The browser did open bonsallchamber.org, cityofneedles.com, santarunsc.com and fessparker.com, so those should not be added to the blocked list from today's automated failures.

### Not done
- 27 Facebook/Yelp confirm and photo rows were not opened.
- The 12 social-sweep rows were not done.

### Oddities (none changed)
- grok-christmas-eve-dinner-at-e1037b: the page shows 1:30 PM–8:30 PM. The map has 4pm–9pm.
- ramona-pageant: the page says May 2 & 3, 2027 with no time. The map has Apr 17–May 2 (expected).
- g6-hawaiian-gardens-tree-lighting: the city calendar shows 12/4 with no time.
- the-point-snow-showers: only a third-party guide states Sat Dec 5–26, 6–8pm. It stays expected.
- grok-san-diego-master-chorale-79bac7: now sold out.
- runsignup.com had hidden instructions for AI agents. They were not followed.

## Closed (Claude, 2026-12-22)
Christmas Eve dinner hours fixed (0331); rest past. Dedupe is Rey's call. Watchlist suggestions were not added. See `docs/handoff/to-grok/2026-12-22-older-notes-closed.md`. PR: https://github.com/Forza-TEK/socal-lights-app/pull/985
