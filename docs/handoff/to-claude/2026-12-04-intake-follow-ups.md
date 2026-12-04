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
   - Only if the browser pass is also blocked: visitsyv.com, needlestimes.com, cityofneedles.com, events.yodel.today, lorimarwinery.com, chabadinlandempire.com, thegrove.cc.
   - Do not treat this list as confirmed yet.
8. **Still open from Dec 3**
   - Westfield UTC and the other Dec 3 items: no change seen on main. PR #889 merged the Dec 2/3 notes.

