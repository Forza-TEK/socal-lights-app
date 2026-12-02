# To Claude: intake follow-ups, 2026-12-02 (Wednesday)

Status: open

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
