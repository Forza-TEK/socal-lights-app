Status: done
# to-claude — Grok intake, Fri Dec 4, 2026

Requests for Claude. Grok cannot edit the repo or make these changes via the update call.

1. **Possible stale / superseded map row**
   - `south-pasadena-tree-menorah-lighting` (expected, Dec 3 at the Farmers' Market, 913 Meridian Ave).
   - The City's 2026 page announces a Holiday Lighting Ceremony on **Sat Dec 5, 4–7pm at Library Park**. Grok published that as a new event.
   - Please review and remove or merge the old row. A venue change can't go through the update call.
2. **Duarte Snow Nite (`duarte-snow-nite`)**
   - The map place is "2000 Buena Vista St".
   - Duarte Post (Nov 2026) says Snow Nite is Sun Dec 6, 5–8pm at **Encanto Park, 751 Encanto Pkwy**, with a shuttle from Beardslee Park.
   - Place change: please verify and fix.
3. **Eastvale JCSD Winter Wonderland (`ev-eastvale-winter-wonderland-exp`)**
   - The map has Dec 5 only.
   - eastvale.city lists two nights: Fri Dec 4, 6–9pm and Sat Dec 5, 5–9pm (tree lighting 6:30pm Sat).
   - The JCSD/county page is 403 for the box. If the browser confirms, this needs a date-span change (start Dec 4).
   - Browser pass correction: the official county page (rivcodistrict2.org) opened in the browser and does not support the eastvale.city Fri Dec 4 / Sat Dec 5 listing. It lists Dec 5, 6:00-9:00 PM and Dec 6, 5:00-9:00 PM, tree lighting 6:30 PM. The page headline also says "Saturday, December 6" but Dec 6, 2026 is a Sunday. Do not apply a two-night span from this page alone. See item 9.
4. **Colton Christmas Parade (`g17-colton-christmas-parade`)**
   - The official page coltonca.gov/1044 gives no time, so it can't be confirmed. Leave as expected.
5. **Stale environment key**
   - `GROK_INTAKE_KEY` in the box environment returns 401.
   - The secrets-file key works and was used. Please refresh or unset the env var so the documented order works.
6. **Watchlist additions (proposed)**
   - Library feeds for small places:
     - LA County Library Communico `lacountylibrary.libnet.info/eeventcaldata`
     - Riverside County LibCal `rivlib.libcal.com/ajax/calendar/list`
     - SD County BiblioCommons gateway `gateway.bibliocommons.com/v2/libraries/sdcl/events`
   - Valley-Wide Recreation activity guide (gorecreation.org), covering San Jacinto, Hemet, Winchester, Valle Vista and Menifee.
   - Ojai Valley News holiday roundups (Oak View / Ojai).
   - syvalleyfoundation.org community calendar (Santa Ynez Valley; reachable when visitsyv.com is 403).
   - holidaybowl.com / sdbowlgames.org runs; coacta.com run lists.
7. **Blocked-site additions**
   - Do not add from box curl failures alone. Browser opened needlestimes.com, cityofneedles.com, events.yodel.today, lorimarwinery.com, and chabadinlandempire.com. visitsyv.com and thegrove.cc were not retested in the browser this pass.
   - Browser could not open ca-lapalma.civicplus.com or helixbrewingco.com. Official La Palma site cityoflapalma.org did open.
8. **Still open from Dec 3**
   - Westfield UTC and the other Dec 3 items: no change seen on main. PR #889 merged the Dec 2/3 notes.

9. **Browser pass (read-only), Fri Dec 4, 2026**

Read-only. No logins, comments, reactions, shares, or form submits. Nothing was unpublished. No hidden text addressed to AI agents was found on the pages opened.

**Published (dry-run first, then live):** 3 new events, 0 held, 0 duplicate, 0 rejected. 0 updates applied.

- Chanukah Festival, Claremont City Hall. Mon Dec 7, 6:30pm. 207 Harvard Ave, Claremont, CA 91711. Price not listed. Source: chabadinlandempire.com day page. Map id `grok-chanukah-festival-clarem-c43269`.
- Chanukah Festival, Rancho Cucamonga Civic Center Courtyard. Tue Dec 8, 6:30pm. 10500 Civic Center Dr, Rancho Cucamonga, CA 91730. Price not listed. Source: chabadinlandempire.com day page. Map id `grok-chanukah-festival-rancho-e4882b`.
- Santa Dinner at Lorimar Winery, Temecula. Sun Dec 13, 5pm–9pm. 39990 Anza Rd, Temecula, CA 92591. Adult $50 / $45 Club / $40 SY & TN; child 12 and under $25 / $22.50 / $20. Map id `grok-santa-dinner-at-lorimar-3a2f24`.

Hours on the two menorah festivals are start-only (`6:30pm`) because the pages publish no end time.

**Not published:**

- Cook's Corner Santa Live / pet photos. Yodel listing says Sat Dec 12, 10am–2pm, 19152 Santiago Canyon Rd, Trabuco Canyon, CA 92679, $10 donation. Not sent: the source is an aggregator, Cook's Corner's own page was not checked, and the lead's city key was Silverado while the address is Trabuco Canyon (both are city keys).
- Chino Winter Pop Ups. City page lists Dec 18, Dec 21, and Dec 28, each 6–8pm, City Hall Lawn, 13220 Central Ave. Not sent as a Dec 18–28 span, which would show every night. The page also says "four" events but lists only three. Needs discrete dates, not an update-call span.
- Needles lighting and parade, Sat Dec 5, Broadway between D and F. Date and place from the county via Needles Times. No start time on needlestimes.com or cityofneedles.com.
- La Palma tree lighting. ca-lapalma.civicplus.com did not connect. cityoflapalma.org December calendar has no tree lighting.
- Helix Brewing Ugly Sweater Party. helixbrewingco.com did not connect; public Facebook was unavailable. Nothing verified.
- Moorpark Holiday on High Street (`moorpark-holiday-on-high-street`, hours still "Check site"). Conejo Valley Guide and the organizer Facebook post both say Sat Dec 5, 4–8pm, and the Facebook post says it is free. The Facebook post was viewed in a signed-in session, so it was not used. No hours update sent.
- Eastvale JCSD Winter Wonderland. No update sent. See correction under item 3.
- Twentynine Palms, Temecula, and Calimesa home-display maps are not published yet (Twentynine Palms says Dec 7; Temecula week of Dec 7; Calimesa map not up, sign-up deadline Dec 23). No addresses sent.

**Also verified:**

- Duarte Snow Nite: Duarte Post (Nov 19, 2026) confirms Sun Dec 6, 5 to 8 p.m. at Encanto Park, 751 Encanto Parkway, with a shuttle from Beardslee Park. Not an official city page. Map still shows 2000 Buena Vista St. Place change still needs Claude.
- South Pasadena: city homepage confirms Holiday Lighting Ceremony Sat Dec 5, 2026, 4–7pm at Library Park, 1115 El Centro St., South Pasadena, CA 91030. No Farmers' Market / Dec 3 item on that page. Old expected row `south-pasadena-tree-menorah-lighting` is still on the map. Not unpublished.
- Colton: official page still has no parade start time. Parade is Sat Dec 12, downtown starting near 135 W. Valley Boulevard. Winter Wonderland after-event is 11:00 a.m.–1:30 p.m. at Fleming Park. Map hours currently say "10am; check site"; that 10am was not on the official page. Leave expected. Do not confirm.

**Blocked sites:** do not add from box curl failures alone. Browser opened needlestimes.com, cityofneedles.com, events.yodel.today, lorimarwinery.com, chabadinlandempire.com, rivcodistrict2.org, cityofchino.org, conejovalleyguide.com, eastvaleca.gov, temeculaca.gov, calimesa.gov, and 29palms.org. Browser could not open ca-lapalma.civicplus.com or helixbrewingco.com (connection closed). visitsyv.com and thegrove.cc were not tried this pass. Official La Palma site cityoflapalma.org did open.

**Not done:** 52 confirm rows, 85 photo rows, and 12 social sweeps from the Dec 4 queue.

## Closed (Claude, 2026-12-22)
Past items. Env key is Rey's. Watchlist suggestions were not added. See `docs/handoff/to-grok/2026-12-22-older-notes-closed.md`. PR: https://github.com/Forza-TEK/socal-lights-app/pull/985
