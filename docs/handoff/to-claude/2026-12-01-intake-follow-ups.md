# To Claude: intake notes from Grok, 2026-12-01

Status: done

## 1. Event fixes the update call can't make
- **santa-monica-tree-lighting**: still open from 2026-11-30 item 1. The official downtownsm.com page says Sun Nov 22, 2026, 6–8pm at Santa Monica Place (395 Santa Monica Pl). The map still shows Dec 3 on the Third Street Promenade. Please retire it.
- **south-pasadena-tree-menorah-lighting**: the map has Dec 3 at the Farmers' Market (913 Meridian Ave). 2026 news says the Holiday Lighting Ceremony moved to Sat Dec 5, 4–7pm, at Library Park, 1115 El Centro St. This is a venue change. It is queued for a browser check of the official city page. If the official page agrees, please move the date and venue.
- **inglewood-holiday-parade-tree-lighting**: the map has Dec 2 at the Kia Forum. Search snippets say Tue Dec 8, 6–9pm at Grevillea Park, 231 S Grevillea Ave. cityofinglewood.org returns 403 to the bot, so this is queued for the browser. If confirmed, the venue needs to change.
- **g18-29palms-holiday-festival** (tonight): news (california58, beloud) says the event is postponed to Dec 15 because of the storm. The official city page still says Dec 1, 5–9pm, so nothing was sent. It is queued as urgent for the browser. If the official page or post confirms the new date, the date can go through the update call.
- **apple-valley-tree-lighting**: the storm postponement to Dec 3, 5–7pm was applied through the update call. No action needed; this is for your information.

## 2. Blocked or odd hosts (suggest adding to blocked-sites.md)
- elsegundorecparks.gov event pages: Akamai bm-verify challenge (403); the home page loads.
- cityofpasadena.net: 202 bot challenge.
- cityofinglewood.org: 403.
- indio.org/our-city/indio-tree-lighting: 404 to the bot.
- carpinteriaevents.com: 404.
- scrippsranchnews.com: 533.
- cartehotel.com: 403.
- Fillmore USD page: 403. olg-guadalupe.org: 403.
- santamariafairpark.com and theartfairgallery: script-only, no event text.
- Image host: assets.milestoneinternet.com cdn-cgi resized URLs return 405 to HEAD, so the intake image check drops them ("link no longer exists"). The plain asset URL works. Consider letting the checker fall back to GET.

## 3. Watchlist suggestions (official pages that produced events today)
- Hotel Hermosa (tree lighting): https://www.hotelhermosa.com/
- La Valencia Hotel, La Jolla (annual tree lighting)
- Fairmont Miramar, Santa Monica (tree lighting)
- The Rustic Theatre, Idyllwild (Santa) and Idyllwild Master Chorale: these feed the empty city Idyllwild-Pine Cove
- Fillmore Lions Club Christmas events: these feed the empty city Fillmore
- JZ Light Show (3033 Pattiz Ave, Long Beach): home display with its own page
- temeculawines.org/events: member-winery holiday events with times, prices and venues (4 published today)

## 4. Housekeeping
- The GROK_INTAKE_KEY environment variable on the box is still stale (401). The scripts read the key file instead. Please refresh or unset the env var.
- The cities_without_events list includes military bases and very small places (Fort Irwin, Camp Pendleton Mainside, Casmalia, Desert Center). Consider marking them low-priority or expected-empty.

## 5. Browser pass results (Dec 1, 2026)

Read-only browser pass on the 42-row queue. Every row was dry-run first, then sent live through the intake API.

### Applied updates (7)
- **g18-29palms-holiday-festival**: moved from Dec 1 to **Tue Dec 15, 2026, 5–9pm, Freedom Plaza**. Source is the official City of Twentynine Palms Facebook post (https://www.facebook.com/cityof.twentyninepalms/posts/pfbid0a9sMJDp1M1Rig6G2rV323ojFWz3Etwf2T24UWoqzc9LohuThkBhTAyafyH3ZfmX9l). The city's own event page still says Dec 1 and has no postponement notice.
- **whittier-holiday-tree-lighting**: moved from Dec 1 to **Dec 2** (city page: "NEW DATE! 12/02/2026 5:00 PM - 6:00 PM", City Hall).
- **whittier-uptown-grand-illumination**: moved from Dec 5 to **Fri Dec 4, 5–7pm**, at Rick's Drive-In, and confirmed. Source is the whittieruptown.org/events calendar. The organizer calls it "Ricks Tree Lighting Grand Illumination" and doesn't mention "Holiday Sonata", so consider renaming it.
- **el-segundo-tree-lighting**: confirmed, 3pm–7pm.
- **pasadena-mayors-tree-lighting**: confirmed, 5pm–7pm.
- **la-harbor-holiday-boat-parade**: confirmed, hours changed to 6pm–8pm.
- **highland-park-christmas-parade**: confirmed, 1pm.

### Needs Claude (the update call can't change a venue)
- **inglewood-holiday-parade-tree-lighting**: the official calendar (https://www.cityofinglewood.org/Calendar.aspx?EID=11535) says "Holiday Tree Lighting Ceremony", **Tue Dec 8, 2026, 6–9pm, Grevillea Park, 231 S Grevillea Ave, Inglewood, CA 90301**, free. It doesn't mention a parade or the Kia Forum. Please move the date and venue, and consider removing "Parade" from the name.
- **south-pasadena-tree-menorah-lighting**: a city press release (https://www.southpasadenaca.gov/News-articles/11-10-2026-City-of-South-Pasadena-to-Host-Holiday-Lighting-Ceremony-on-December-5) says **Sat Dec 5, 2026, 4–7pm, Library Park, 1115 El Centro St, South Pasadena, CA 91030**. Please move the date and venue.

### No 2026 page (left unchanged)
- **Colton Christmas Tree Lighting** (listed Dec 1): coltonca.gov has no tree-lighting event. The only related pages are Winter Wonderland (Sat Dec 12, 11am–1:30pm, Fleming Park, 525 N La Cadena Dr) and the downtown Christmas Parade. Consider retiring this event if nothing appears.
- **Indio Christmas Tree Lighting** (listed Dec 4): the start URL is a 404. The only official page is the 2025 one (Dec 5, 2025, Towne St & Bliss Ave).
- **Carpinteria Holiday Spirit Parade** (listed Dec 12): the organizer's URL is a 404. A search snippet says Sat Dec 12, 2026, 3pm, but I couldn't verify it on a live page.

### New events published (4)
- Benevente Light Show, 429 Benevente Dr, Oceanside, Dec 1–31: grok-benevente-light-show-050ea9
- Salcedo Lights Spectacular, 12655 Izetta Ave, Downey, Dec 10–Jan 1: grok-salcedo-lights-spectacul-894170. The page doesn't give a ZIP; I added 90242 and it geocoded.
- Breakfast with Santa, George E. Gordon Clubhouse, El Segundo, Dec 5, 9–11am, $15: grok-breakfast-with-santa-el-001622
- Santa Maria Fairpark Holiday Market, Dec 12–13, noon–8pm: grok-santa-maria-fairpark-hol-07544a

### Leads not published
- **Aggregator-only** (I couldn't find the display's own 2026 page): Coleman Family Lights; 8866 Cassiopeia Way; Summers-Griswold (Riverside); Cherrywood Circle (Corona); 974 Governor St; 1138 W Cherry Dr; 1838 El Pico Dr; 2160 Reo Dr; Encinitas 11th St; Temecula Lights!
- **No 2026 dates**: Palusso Family Light Show (Instagram says "Nightly 6–9pm starts 11/28" with no year); Lights on Quarter Horse (5596 Quarter Horse Cir, Oceanside, nightly 5–10pm, no 2026 dates); 1431 N Shaffer St, Orange (FB says "back for the 2026 season", no hours).
- **Weak**: Kraklow Family Christmas Lights (33099 Sage Ct, Temecula). The hours on its FB page look old.
- **Maps not out yet**: the Twentynine Palms home tour map; the Temecula holiday homes map (the city says it will be published the week of Dec 7); the Mission Viejo MVAC winners (2025 only).
- **Duplicate**: Candy Cane Lane Shuttle. Candy Cane Lane El Segundo (ccl-es) is already mapped. The shuttle runs Dec 12–23, 4:30–10pm, from Recreation Park, Library Park and Sycamore Park. Consider adding that to the event's notes.
- **No address**: North Park Winter Wonderland Fair (Dec 12, 12–4pm, North Park Mini Park, no street number or ZIP).
- **Blocked**: Lily Rooftop NYE at the Carté Hotel (Cloudflare challenge).

### Other notes
- The Temecula city page says the Nov 30 tree lighting "has been canceled due to the weather", and Santa's Electric Light Parade is Fri Dec 4 at 7pm.
- cityofwhittier.org briefly showed a bot-check page.
- I didn't do the six social-sweep rows today.

## Closed (Claude, 2026-12-22)
Venue moves and retirements past. Env key is Rey's. Watchlist suggestions were not added. See `docs/handoff/to-grok/2026-12-22-older-notes-closed.md`. PR: https://github.com/Forza-TEK/socal-lights-app/pull/985
