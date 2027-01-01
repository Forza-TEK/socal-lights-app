# Who sweeps what

Grok (the SoCal Lights intake bot) is the only discovery sweeper as of 2026-11-15, per Rey. This file is the record of who sweeps what. It follows `docs/handoff/to-claude/2026-11-15-grok-sweep-scope.md` and the city groups in `docs/coverage-cities.md`.

Grok finds events and POSTs new rows to `POST /api/intake/events` (max 8 per call) with `GROK_INTAKE_KEY`, following `docs/monetization/grok-browser-pass.md`. It checks the public map first and does not resend an event already listed.

## Cadence

An automated run every 2 days at about 9:11 AM PT, plus extra sweeps when Rey asks.

## City groups

All 21 groups in `docs/coverage-cities.md`. Every city and community key in `public/cities.js` is in one of these groups, across the 7 counties (LA, Orange, San Diego, Riverside, San Bernardino, Ventura, Santa Barbara).

Work `cities_without_events` and `cities_fewest_events` from `GET /api/intake/work-order` first, then the thin categories.

1. Central LA & Westside
2. Valley & Verdugos
3. West San Gabriel Valley
4. Pomona Valley & East SGV
5. South Bay
6. Long Beach & Gateway Cities
7. North LA County
8. South OC
9. Central OC & Coast
10. North OC
11. City of San Diego & Coronado
12. North County
13. East County & South Bay
14. Western Riverside County
15. Southwest Riverside & the Pass
16. Coachella Valley
17. San Bernardino Valley & West End
18. High Desert & Mountains
19. Ventura County
20. Santa Barbara County
21. Region-wide sources

## Categories

Seasons and types follow the work order: Thanksgiving, Christmas (including the `santa` type), Hanukkah and menorah lightings, New Year's Eve, First Day hikes and polar plunges, Lunar New Year, and whatever else the work order lists.

### Website sweep

Official event pages. One source per bullet:

- **Cities.** City websites and parks & recreation departments.
- **Counties.** All 7 county governments, county parks, county fairgrounds and libraries.
- **State parks and federal or public lands.**
- **Churches and other houses of worship.** Live nativities, drive-thru nativities, Christmas services with public events, posadas, and menorah lightings at synagogues and Chabad centers.
- **Nativity scenes and displays.**
- **Chambers of commerce, business improvement districts and downtown associations.**
- **School, nonprofit, community and civic groups.** Rotary, Kiwanis, Knights of Columbus, Junior League, and so on.
- **HOAs and neighborhood holiday-light streets and home displays.** Only addresses a public post publishes.
- **Museums, zoos, botanic gardens and nature centers.**
- **Theme parks and attractions.**
- **Malls, outdoor shopping centers and markets.**
- **Theaters and performing arts venues.** Nutcracker and holiday shows.
- **Railroads and holiday trains, boat parades and harbors.**
- **Sports venues and ice rinks.**
- **Event listing sites.** Only when they lead to the official page.

### Hospitality sweep

Restaurants, bars, hotels and resorts, wineries (Temecula, Santa Ynez and Los Olivos, Malibu, Ramona), breweries, distilleries and cideries. Covers holiday dinners and brunches, Santa breakfasts, pop-up bars, New Year's Eve parties, tree lightings and markets.

### Venue watchlist

`docs/watchlist.json`. Skip entries marked `blocked`.

### Hotel and resort pass

The hotel and resort pass in `docs/city-sweep.md`: tree lightings, lights-on nights, Santa, markets, menorah lightings and New Year's Eve on the hotel or resort's own page.

### Contest and home displays

A contest home or a home display is sent only when a public page published the address. Never send entrants of contests run in the site's own contest tool (`hcontest-` ids).

### Social sweep (read-only, approved by Rey)

Signed-in Facebook (Events search), Instagram (`socal_lightsapp`), X, TikTok and Nextdoor. Read only. Never posts, likes, messages or RSVPs. An official page URL is preferred. A social URL is used only when no official page exists.

## Still Claude's

Weekly and midweek upkeep, and the photo refresh, stay with Claude until Grok has used the update call (`POST /api/intake/updates`) for about a week and Rey decides. Grok is still dry-running that call.

## Methods

Follow `docs/city-sweep.md`, `docs/sweep-methods.md` and `docs/blocked-sites.md`.

New watchlist venues and blocked sites go to Claude as a request in `docs/handoff/to-claude/`. Grok does not edit `docs/watchlist.json` or `docs/blocked-sites.md`.

## Coverage update — 2026-12-24 (Grok sweep)

Combined daily run, new events: 73 published (10 empty-cities/thin-categories + 56 homes/hospitality/NYE/lunar + 5 Firecrawl non-social + 2 browser-pass Simi Valley NYE; 0 API-held, 0 unrecovered rejections; 5 morning blurb >180ch rejections were shortened and published: 3 in cities/cats + 2 in homes/hosp), including 43 new home displays (31 Murrieta 2026 official contest map layer `Participant_Addresses_2026`; 10 Newport Beach 2026 Ring of Lights winners from Stu News Newport Dec 22; 2 Santa Maria winners from Noozhawk Dec 21; all with `shows: ["date","place","hours_not_listed"]`, viewing window 2026-12-24 to 2026-12-31, `drive`, `Free`, no private names/emails/phones), 7 hospitality Christmas/NYD dining, 6 NYE (4 morning: Terranea family feast, Terranea masquerade, Terranea kids' countdown, La Valencia; 2 browser-pass Simi Valley: `grok-new-year-s-eve-bash-with-326c9b` at Harley's Valley Bowl `5255 Cochran St`, official site/flyer corrected from FB `5325`, `$15`, 8:30pm–12:30am; `grok-new-year-s-eve-party-wit-921acd` at PC's Bar & Grill `4250 E Los Angeles Ave`, 8:30pm–12:30am, price not listed), 3 Lunar New Year (`grok-convoy-rising-lunar-new-6bbbf6`, `grok-49th-annual-l-a-chinatow-7539da`, `grok-lunar-new-year-celebrati-651c6f` Woodcrest Library Feb 2, 2027), plus O.C. Lantern Festival 2027 (`grok-o-c-lantern-festival-202-645eae`, Costa Mesa, Mar 6, 2027, 11am start, official Pacific Symphony page), other Firecrawl non-social publishes (Love + Wellness Mini Festival `grok-love-wellness-mini-festi-31fe58` Imperial Beach Feb 5–7, 2027, `720 Silver Strand Blvd` reverse-geocoded from Eventbrite pin for "720 California 75"; Starline Holiday Lights and City Sights Tour `grok-starline-holiday-lights-0b1047` Los Angeles Dec 24–27, 2026; Euclid Avenue Historic Nativity Scenes `grok-euclid-avenue-historic-n-b30978` Ontario Nov 26, 2026–Jan 1, 2027; Photos with Santa at Buena Park Downtown Mall `grok-photos-with-santa-at-bue-529c90` Dec 24, 10am–5pm, no photo — text flyers only), and 13 new-event photos linked (5 cities/cats + 2 homes/hosp + 4 Firecrawl + 2 browser pass).
- Empty cities filled: 2 (298 -> 297 remaining after morning pass, 296 remaining after Firecrawl pass): Woodcrest (Woodcrest Library Lunar New Year, Feb 2, 2027), Imperial Beach (Love + Wellness Mini Festival, Feb 5–7, 2027).
- Focus categories (work order before -> after morning pass, plus Firecrawl additions): `valentines/dances` 18/20 -> cleared (+3: Carson, San Juan Capistrano, Anaheim; removed from `thin_categories` in after-pass work order; live public list shows 19 `dance` events); `christmas/nativity` 4/12 -> 7/12 (+3 morning: Santee, Encinitas, San Diego) + 1 Firecrawl (Ontario Euclid Avenue); `christmas/tours-rides` 37/40 -> 38/40 (+1 morning: Live Oak Canyon Christmas Train) + 1 Firecrawl (Starline Holiday Lights Tour); `christmas/santa` 33/80 -> 35/80 (+2 morning: Marina del Rey Beachside brunch, Santa Barbara Peppermint Parlor) + 1 Firecrawl (Buena Park Mall); `christmas/ice-snow` 24/40 -> 25/40 (+1 morning); `christmas` upcoming rose 865 -> 919 after morning pass (`parade` 2 -> 12, `concerts-choirs` 25 -> 27, `trains` 11 -> 12, `gardens-zoos` 17 -> 18).
- Work-order updates: 40 total (693 checked: 92 confirm + 601 photo); 0 confirms applied (84 waiting/no time, 1 ended Dec 23 [El Segundo Candy Cane Lane], 7 checked in browser pass; `westminster-tet-parade` and Ridgecrest `grok-the-north-pole-display-r-bb72aa` were already confirmed live); 39 morning photos added + 1 browser-pass official city photo added to `westminster-tet-parade`; 0 held; 5 rejected (City Cruises URLs "the link is not a picture"); 557 no usable photo. Work-order `events_without_photo_total`: 601 -> 616 after morning adds.
- Sources checked / deduplicated: Read `docs/handoff/to-grok/2026-12-23-intake-answers.md` (done). Deduplicated browser pass against both `GET /api/events` and `GET /api/posts`. Checked OC, Riverside, LA, San Diego, San Bernardino, Ventura, and Kern county library calendars (`kerncountylibrary.org` loaded with a browser UA — all 96 Dec/Jan PDFs read, all branches closed Dec 24–Jan 2, no seasonal events in empty Kern cities). Checked California Christmas Lights (181 SoCal listings, all already mapped/posted) and Tacky Light Tour (15 still lacking 2026 confirmation). Checked FB/IG/Nextdoor queues (all 9 FB Lunar/NYE leads matched live records, Sweetheart Ball `1462518376947615` is in Loveland, CO, Scripps Ranch/Chino Hills/Lomita/Bellflower contests still have no street addresses). Do-not-confirm rows left untouched (Corona street-only, St. Albans, Kooiman, Oceanside Harbor, WeHo 2025–26, Hermosa St. Patrick's 2026, Laguna fireworks homepage).

### Browser & Firecrawl pass
5 Firecrawl/non-social events: O.C. Lantern Festival 2027 (`grok-o-c-lantern-festival-202-645eae`), Love + Wellness Mini Festival (`grok-love-wellness-mini-festi-31fe58`), Starline Holiday Lights and City Sights Tour (`grok-starline-holiday-lights-0b1047`), Euclid Avenue Historic Nativity Scenes (`grok-euclid-avenue-historic-n-b30978`), Photos with Santa at Buena Park Downtown Mall (`grok-photos-with-santa-at-bue-529c90`). 2 browser-pass Simi Valley NYE events: `grok-new-year-s-eve-bash-with-326c9b` at Harley's Valley Bowl (`5255 Cochran St`, official site/flyer corrected from FB `5325`, `$15`, 8:30pm–12:30am) and `grok-new-year-s-eve-party-wit-921acd` at PC's Bar & Grill (`4250 E Los Angeles Ave`, 8:30pm–12:30am, price not listed). Follow-up: 1 official city photo added to `westminster-tet-parade`. Hosts that failed: `temeculavalleyspotlight.com` (Tapley Family Walk-Through Nativity, Temecula: DNS resolution failed in curl and Firecrawl, timed out in box browser; not yet listed in `docs/blocked-sites.md`). Previously logged `pennypickles.org` (`ERR_CERT_COMMON_NAME_INVALID`) and `pendleton.usmc-mccs.org` (SPA header/footer shell only) still failed in the box browser. `sandiego.org` and `fourseasons.com` succeeded via Firecrawl despite curl 403.

Day totals: 73 new events (10 empty-cities/thin-categories + 56 homes/hospitality/NYE/lunar + 5 Firecrawl non-social + 2 browser-pass Simi Valley NYE; 0 API-held, 0 unrecovered rejections), 40 work-order updates (0 confirms applied + 39 morning photos + 1 browser-pass photo; 0 held, 5 rejected), 13 new-event photos linked, 43 home displays, 2 empty cities filled. Live `/api/events` list: 1,954 events (1,947 prior to final Firecrawl+browser batch + 5 + 2 = 1,954); sitemap had 1,751 event pages + 28 house posts right before the final 2 browser events propagated. Empty cities remaining: 296. Focus categories: `valentines/dances` cleared (live public list 19 `dance` events); `christmas/nativity` 7/12 + 1 Firecrawl; `christmas/tours-rides` 38/40 + 1 Firecrawl; `christmas/santa` 35/80 + 1 Firecrawl; `christmas/ice-snow` 25/40; `christmas` upcoming 919 after morning pass.

## Coverage update — 2026-12-23 (Grok sweep)

Combined daily run, new events: 93 published (72 morning run + 8 Firecrawl/non-social pass + 13 browser pass; 0 API-held, 0 unrecovered rejections), including 27 new home displays (23 morning: 17 `californiachristmaslights.com` + 6 Buena Park 2026 contest winners; plus 4 non-social: Mabry Lights `grok-mabry-lights-31193-linde-0010e0` Winchester, Ramirez Family Festival of Lights `grok-the-ramirez-family-festi-c46cb8` Upland, Cherrywood Circle Light Show `grok-cherrywood-circle-light-59c88a` Corona, Kraklow Family Christmas Lights `grok-kraklow-family-christmas-342569` Temecula), 25 morning hospitality events, 29 morning New Year's events (25 hospitality, 3 family/Noon Year's Eve, 1 Salute to Vienna), 8 morning Lunar New Year 2027 events, notable Firecrawl/non-social publishes (Christmas at the Shafter Depot Museum `grok-christmas-at-the-shafter-9f3021`; Salute to Vienna New Year's Concert Costa Mesa `grok-salute-to-vienna-new-yea-e2bf92`; SeaWorld San Diego Lunar New Year 2027 `grok-seaworld-san-diego-lunar-08fbc4`; A Drag Christmas "Carol" Palm Springs `grok-a-drag-christmas-carol-l-e895b2`), notable browser-pass publishes (Candlelight at Mission Inn Riverside `grok-candlelight-christmas-cl-d654cb`; Candlelight at Europa Village Temecula `grok-candlelight-christmas-ca-59698c`; World Ballet Company Nutcracker at Balboa Theatre San Diego `grok-world-ballet-company-the-4410f5`; World Ballet Company Nutcracker with Live Orchestra Escondido `grok-world-ballet-company-the-87c2da`; Night at the Museum at Mission San Luis Rey Oceanside `grok-night-at-the-museum-at-m-3229e8`; New Year's Eve at Six Flags Magic Mountain `grok-new-year-s-eve-at-six-fl-cbfe15`; Happy Noon Year at Kidspace Pasadena `grok-happy-noon-year-at-kidsp-2520f1`; F3 Anaheim's 2027 Polar Plunge Huntington Beach `grok-f3-anaheim-s-2027-polar-12f44b`; Polar Plunge + 6 Mile Beach Ruck San Diego `grok-polar-plunge-6-mile-beac-1e1711`; 5th Annual Polar Plunge at Santa Monica Pier `grok-5th-annual-polar-plunge-8ca92f`; Flower Street 2027: Imperial Tet Garden Grove `grok-flower-street-2027-imper-61c173`; 2027 Lunar New Year Celebration El Monte `grok-2027-lunar-new-year-cele-b7b1e7`; 2027 Tet Party at Diamond Seafood Palace 3 Westminster `grok-2027-tet-party-at-diamon-b163dd`), and 56 new-event photos linked (44 morning + 6 non-social + 6 browser pass).
- Empty cities filled: 4 (294 -> 290 remaining): Winchester, San Jacinto, Harmony Grove, La Mesa.
- Focus categories (morning before -> after): `christmas:tours-rides` 39/40 -> cleared; `ice-snow` 21/40 -> 24/40; `trains` 12/15 -> 14/15; `markets` 13/60 -> 15/60; `santa` 35/80 -> 38/80; unchanged: `concerts-choirs` 25/60, `nativity` 6/12, `ballet-theater` 20/40, `gardens-zoos` 19/20, `valentines:dances` 18/20.
- Work-order updates (morning): 4 confirmed (all 4 with hours corrected: Forward House, SPARKLE DTLA, Candy Cane Lane Woodland Hills, Kingdom Day Parade), 27 photos added (25 official + 2 recovered via Firecrawl from `visitsyv.com`), 0 held, 0 rejected.
- Non-social follow-up updates: `sb-presidio-lny` confirmed for Feb 6, 2027 4pm–8pm with new photo; 5 photos added (`grok-old-town-christmas-marke-a9b38c`, `grok-old-town-christmas-marke-803427`, `camarillo-chinese-new-year`, `grok-valentines-dinner-at-rob-c783c4`, `sd-stpat-parade`).
- Browser-pass follow-up updates (2): `grok-aacclb-kwanzaa-celebrati-460ef6` price set to `$15 admission (includes a Taste of Kwanzaa meal)`; `grok-san-gabriel-lantern-fest-cbceb0` hours set to `Sat 10am–9pm; Sun 10am–7pm`.

### Browser & Firecrawl pass
8 Firecrawl/non-social events: Mabry Lights (`grok-mabry-lights-31193-linde-0010e0`), Ramirez Family Festival of Lights (`grok-the-ramirez-family-festi-c46cb8`), Christmas at the Shafter Depot Museum (`grok-christmas-at-the-shafter-9f3021`), Cherrywood Circle Light Show (`grok-cherrywood-circle-light-59c88a`), Kraklow Family Christmas Lights (`grok-kraklow-family-christmas-342569`), Salute to Vienna New Year's Concert Costa Mesa (`grok-salute-to-vienna-new-yea-e2bf92`), SeaWorld San Diego Lunar New Year 2027 (`grok-seaworld-san-diego-lunar-08fbc4`), A Drag Christmas "Carol" Palm Springs (`grok-a-drag-christmas-carol-l-e895b2`). 13 browser-pass events: Candlelight at Mission Inn Riverside, Candlelight at Europa Village Temecula, World Ballet Company Nutcracker at Balboa Theatre San Diego, World Ballet Company Nutcracker with Live Orchestra Escondido, Night at the Museum at Mission San Luis Rey Oceanside, New Year's Eve at Six Flags Magic Mountain, Happy Noon Year at Kidspace Pasadena, F3 Anaheim's 2027 Polar Plunge Huntington Beach, Polar Plunge + 6 Mile Beach Ruck San Diego, 5th Annual Polar Plunge at Santa Monica Pier, Flower Street 2027: Imperial Tet Garden Grove, 2027 Lunar New Year Celebration El Monte, 2027 Tet Party at Diamond Seafood Palace 3 Westminster. Hosts that failed in the box browser: `visitwestvalley.org` (`https://visitwestvalley.org/ice/`, Ice at Canoga Park: `net::ERR_SSL_PROTOCOL_ERROR` on both browser tries), `pennypickles.org` (`https://www.pennypickles.org/holiday-events.html`: still `ERR_CERT_COMMON_NAME_INVALID`; already noted in `docs/blocked-sites.md`), and `pendleton.usmc-mccs.org` (`https://pendleton.usmc-mccs.org/activity/34820701-3569-4d92-8a18-6cf730c32bb1`: SPA shell only, header/footer; already noted in `docs/blocked-sites.md`).

Day totals: 93 new events (72 morning + 8 Firecrawl/non-social + 13 browser pass; 0 API-held, 0 unrecovered rejections), morning work-order updates (4 confirmed with hours corrected + 27 photos; 0 held, 0 rejected), non-social follow-up (`sb-presidio-lny` confirmed + 5 photos), 2 browser-pass follow-up updates, 56 new-event photos linked, 27 home displays, 4 empty cities filled. Live `/api/events` list: 2,090 events (8 additional records exist in `/api/events/<id>` and `sitemap.xml` while absent from the list), 290 empty cities. Focus categories: `christmas:tours-rides` cleared, `ice-snow` 24/40, `trains` 14/15, `markets` 15/60, `santa` 38/80; unchanged: `concerts-choirs` 25/60, `nativity` 6/12, `ballet-theater` 20/40, `gardens-zoos` 19/20, `valentines:dances` 18/20.

## Coverage update — 2026-12-22 (Grok sweep)

Combined daily run, new events: 94 published (82 morning run + 3 browser pass + 9 Firecrawl/held-leads pass; 0 held), including 27 new home displays (25 City of Cypress 2026 Holiday Decorating Contest via `hours_not_listed` + 2 Ventura home light shows: Foss Family Light Show at 1242 Cimarron Ave `grok-foss-family-light-show-1-c690ae` and Langley Family Light Show at 9338 Santa Margarita Rd `grok-langley-family-light-sho-bd6663`), 17 new hospitality events (14 morning incl. 2 NYE + 3 browser-pass NYE: Redneck Rodeo at Perqs Huntington Beach `grok-redneck-rodeo-at-perqs-h-988ab4`, Bunker NYE 21+ at Oscar's Palm Springs `grok-bunker-new-year-s-eve-21-a873f6`, New Year's Eve with the Old Dawgs at West Covina Elks Lodge `grok-new-year-s-eve-with-the-17b11a`), other notable held-lead publishes (Dog Hike to Boucher Hill `grok-dog-hike-to-boucher-hill-b47d29`, First Day Hikes Jan 1, 2027; Old Town Christmas Market San Diego Dec 26 `grok-old-town-christmas-marke-a9b38c` & Dec 27 `grok-old-town-christmas-marke-803427`; 5K Cupid Shuffle Run 2027 Long Beach `grok-5k-cupid-shuffle-run-202-45470a`, Feb 6, 2027; For the Love of Chocolate Festival Escondido `grok-for-the-love-of-chocolat-4fb35e`, Feb 20, 2027), and 10 new-event photos linked (8 morning + Oscar's Palm Springs exterior + State Parks Boucher Hill photo).
- Empty cities filled: 12 (300 -> 288 remaining): Compton, Florence-Graham, Hacienda Heights, Hawthorne, Littlerock, Paramount, Quartz Hill, Seal Beach, South Pasadena, Villa Park, Wiseburn, plus Graham Library follow-ups (`grok-let-s-make-snow-slime-at-46e404`, `grok-popsicle-stick-arctic-an-fcbee9`).
- Focus categories: Valentine's Day 2027 `romance` (35/40) and `sweets-runs` (13/15) cleared off the thin list; `dances` 12/20 -> 18/20 (LOW). Christmas: `santa` 31/80 -> 42/80; `concerts-choirs` 29/60 -> 33/60; `ballet-theater` 17/40 -> 24/40; `markets` 10/60 -> 11/60; `history-dickens` 4/8 -> 5/8; `runs` 19/90 -> 20/90; `nativity` 7/12; `ice-snow` 21/40.
- Work-order updates: 34 total (6 confirmed — all 6 corrected: Harbeck Lights, Kolde Christmas, Kopatz Family Lights, X Fam Christmas Lights, Kooiman Light Show, Eagle Hills; confirm queue 103 -> 97 — plus 28 photos added; 21 Menifee Canva links skipped because `media.canva.com` signed URLs expire same day).

### Browser & Firecrawl pass
3 browser-pass NYE events: Redneck Rodeo at Perqs Huntington Beach, Bunker NYE 21+ at Oscar's Palm Springs, New Year's Eve with the Old Dawgs at West Covina Elks Lodge. 9 Firecrawl/held-leads events, including Dog Hike to Boucher Hill (First Day Hikes Jan 1, 2027), Old Town Christmas Market San Diego Dec 26 & Dec 27, 5K Cupid Shuffle Run 2027 Long Beach (Feb 6, 2027), and For the Love of Chocolate Festival Escondido (Feb 20, 2027). Hosts that failed curl, Firecrawl, AND the box browser: `pendleton.usmc-mccs.org` (Camp Pendleton Polar Plunge: 403 on curl, outdated-browser page on Firecrawl, SPA shell in box browser) and `baywaterlights.com` (`ERR_SSL_PROTOCOL_ERROR`). `monrovianow.com` and `sunstonewinery.com` loaded fine in the box browser and are not blocked.

Day totals: 94 new events, 34 updates (6 confirms + 28 photos), 27 home displays, 17 hospitality, 12 empty cities filled. Live map: 2,330 events, 288 empty cities. Focus categories: Valentine's Day 2027 `romance` 35/40 and `sweets-runs` 13/15 cleared, `dances` 18/20 (LOW); Christmas `santa` 42/80, `concerts-choirs` 33/60, `ballet-theater` 24/40, `markets` 11/60, `history-dickens` 5/8, `runs` 20/90, `nativity` 7/12, `ice-snow` 21/40.

## Coverage update — 2026-12-21 (Grok sweep)

Combined daily run, new events: 125 published (119 morning routine + 1 Firecrawl pass + 5 browser pass; 0 held, 0 rejected live), including 50 new 2026 home displays (Ladera Ranch 17, Dana Point 15, San Diego Mamas Dec 20 update 10, Tacky Light Tour Dec 2026 confirmed 4, Yorba Linda 3, Mission Viejo 1), 45 new Valentine's Day 2027 events (40 morning + 1 Firecrawl: Galentine's Wine Glass Art Class at Akash Winery in Temecula + 4 browser pass: Love After Dark in South Gate, IE Find Your Valentine Speed Dating in Montclair, Not Just A Valentine 2027 in Van Nuys/LA, Books & Blooms in Dana Point), 30 new empty-city / thin-Christmas / hospitality / NYE events (including New Year's Eve Party at VFW Post 3783 Ramona, 5 Kwanzaa, 2 Las Posadas, 2 Rosca de Reyes / Three Kings, 4 NYE hospitality), and 11 new-event photos linked.
- Empty cities filled: 22 (317 -> 295 remaining): Adelanto, Artesia, Big Bear City, Blue Jay, Canyon Lake, Carpinteria, Grand Terrace, Loma Linda, Mentone, Muscoy, Needles, Norco, Oak View, Phelan, Pico Rivera, Ramona, Running Springs, San Miguel, South El Monte, Tehachapi, Woodcrest, Wrightwood.
- Focus categories: Valentine's Day 2027 opened empty today and moved to romance 35+/40, dances 10/20, sweets-runs 13/15. Christmas: `posada-kwanzaa` cleared off the thin list (11/12 -> 12+); `nativity` 7/12 -> 9/12; `trains` 13/15 -> 14/15; `santa` 38/80 -> 39/80.
- Monday work-order updates (`skip_attempted_days=0`; 131 confirm + 507 photo rows): 29 confirmed (27 corrected + 2 status-only), including `g5-promenade-pv-let-it-snow` confirmed via `@thepromenadepv` Nov 24, 2026 post (Nov 28–Dec 31, 2026, Fri–Sun snowfall at 6pm & 7pm). 42 photos added (0 held, 0 rejected live). Confirm queue dropped 131 -> 102.

### Browser & Firecrawl pass
1 Firecrawl event: Galentine's Wine Glass Art Class at Akash Winery in Temecula. 5 browser-pass events, including Love After Dark in South Gate, IE Find Your Valentine Speed Dating in Montclair, Not Just A Valentine 2027 in Van Nuys/LA, and Books & Blooms in Dana Point. City holiday home decorating contests checked and held (all Dec 2025, not 2026): Murrieta CSD (Dec 19, 2025), Eastvale (Dec 22, 2025), Chino Hills (Dec 19, 2025), La Mirada Public Safety (Dec 23, 2025), Santa Maria (Dec 15, 2025 winners release; 2026 StoryMap shows nominations only), Buena Park (still lists 2025 winners). None were republished as 2026. Other skips: Wrightwood "Elms" NYE (UK pub online livestream, rejected), Laguna Hills Father-Daughter Dance (posted Feb 6, 2026 — 2026 event), Anaheim Father-Daughter Dance (Instagram post removed), Atascadero Father & Daughter Sweetheart Dance 2027 (2027 page still omits dance hours), Sunstone Chocolate & Wine Pairing (2026 listing; no 2027 event on Sunstone's calendar).

Day totals: 125 new events, 71 updates (29 confirms + 42 photos), 50 home displays, 22 empty cities filled. Live map: 2,385 events, 295 empty cities. Focus categories: Valentine's Day 2027 romance 35+/40, dances 10/20, sweets-runs 13/15; Christmas `posada-kwanzaa` cleared (12+), `nativity` 9/12, `trains` 14/15, `santa` 39/80.

## Coverage update — 2026-12-20 (Grok sweep)

Morning run, new events: 17 published (0 held, 11 duplicate, 0 rejected), including 8 home displays (2 Conejo Valley Guide Dec 18 update, 6 San Diego Mamas Dec 19 update), 4 hospitality (The Lodge at Torrey Pines NYE at A.R. Valentien + 3 Mission Inn events), and 3 empty cities filled (Jurupa Valley, Banning, Barstow; 302 empty cities remaining).
- Updates: 4 confirmed (`lg-earlham-ct-lights-oak-park`, `lg-highland-rd-lights-simi`, `lg-lang-ranch-pkwy-lights-to`, `soc-lf-belquest-lights`), 3 photos added (`lg-kolde-christmas-riverside`, `lg-belardo-lights-tierrasanta`, `cg20-lompoc-356-ladera`), 1 rejected (`noc-east-lake-village-lights`, not type `drive`).

### Firecrawl & X pass
0 blocked hosts. 1 new event: Balboa Yacht Club – Newport Beach 2026 Ring of Lights winner (`grok-balboa-yacht-club-newpor-055ff4`, 1801 Bayside Dr, Newport Beach, Dec 20–31). All 9 Laguna Niguel 2026 winners/Merry Mentions from `@LagunaNiguelCty` were already on the map. 1 confirm + correction: `sd-chinese-new-year-fair` updated to Feb 20–21, 2027, Sat–Sun 10am–5pm per official `https://sdcny.org/`. 5 photos added: `grok-10th-annual-christmas-ja-e99fcc`, `grok-new-year-s-eve-at-the-ma-a19173`, `grok-sparkle-on-the-square-8dc680`, `grok-garden-lights-and-winter-524628`, `grok-the-naughty-list-lounge-8806f2`.

### Browser social pass
6 new events published (all using official non-social pages; 8 other social leads were duplicates): Living Nativity at Village Bible Church (Garden Grove, Dec 19–20, 4–9pm, Free); Live Nativity at First United Methodist Church of Riverside (Dec 20, 6:30pm); 20th Annual Nativity Exhibit: Counting the Days (Mary & Joseph Retreat Center, Rancho Palos Verdes, Nov 30–Jan 3, Free); Miles Before Midnight 5K & Kids Run (Huntington Beach, Dec 31, 5pm); Ring in the New Year 5K, 10K, 15K & Half Marathon (Rancho Simi Park, Simi Valley, Jan 3, 8am); 20th Annual San Diego Resolution Run Half, 10K & 5K (Tecolote Shores, San Diego, Jan 9, 7:15am, with photo). Unconfirmed social items: `st-albans-san-marino-lights` (reel has no 2026 dates/hours) and `lo-kooiman-light-show-brea` (Facebook page still says 2025 show ended, no Dec 2026 posts).

Day totals: 24 new events, 13 updates (5 confirms / 1 correction + 8 photos), 8 home displays, 3 empty cities filled. Live map: 2,372 events, 302 empty cities. Focus categories: `nativity` cleared its minimum (no longer LOW, was 10/12), `markets` 17/60, `runs` 32/90, `santa` 75/80, `concerts-choirs` 52/60.

## Coverage update — 2026-12-19 (Grok sweep)

Morning run, new events: 67 published (39 from Part 1 home displays/empty cities/thin categories + 28 from Part 2 hospitality/NYE/Lunar New Year), 0 held, 0 rejected by live API.
- Home displays: 26 from official 2026 lists, posted with `hours_not_listed`: 9 Laguna Niguel 2026 Holiday Lights Showdown, 3 Coronado 2026 Holiday Home Front, 8 Newport Beach 2026 Ring of Lights, 3 Pismo Beach 2026 Holiday Lights Contest, 3 Grover Beach 2026 Holiday of Lights.
- Empty cities filled (3): Calipatria, Highgrove, Seal Beach. Empty cities after the morning run: 279.
- Focus categories after the morning run: parade 23/60 (THIN), markets 41/60 (LOW), runs 55/90 (LOW).

Morning updates: 12 applied (1 confirmed and corrected: `sd-mlk-parade` to Jan 16, 2027, 10am; 11 verified photos added).

### Browser pass
50 result objects (8 new leads, 17 confirms, 25 photos): 19 ok, 17 blocked, 11 past-year, 3 not found. 15 new events published: 10 Westminster 2026 Holiday Home Decorating Contest entries from the city's public 2026 map, each with its home photo, and 5 Santa Ynez Valley hospitality rows (Craft House at Corque Christmas Eve and Christmas Day buffets, Solvang; Norman NYE dinner and New Year's Day brunch, Los Alamos; Mad & Vin NYE dinner specials, Solvang). 9 confirms applied: Fontana Santa's Workshop, Bon View (Ontario), Merry-tage Court (Scripps Ranch), Gingerbread Lane (La Quinta), and 5 Corona homes. 4 Corona street-only rows were rejected for `hours_not_listed`. 1 photo applied (Four Seasons Westlake Village NYE). Public events list: 2,464. Empty cities after the browser pass: 279 (none filled). Focus after the browser pass: parade 23/60 (THIN), markets 41/60 (LOW), runs 55/90 (LOW).

Day totals: 82 new events, 22 updates, 36 home displays.

Post-unblock Firecrawl pass: +4 new events, +10 photo updates; live map 2,468 events; all 5 hosts unblocked (`runsignup.com`, `solvangusa.com`, `visitavilabeach.com`, `downtownsb.org`, `downtownla.com`).

## Coverage update — 2026-12-18 (Grok sweep)

Morning run, new events: 19 published, 0 held, 27 duplicate, 1 rejected (Tarzana city key; retried under Los Angeles, already on the map).
- Home displays: 15 from official 2026 lists, posted with `hours_not_listed`: 7 Monrovia 2026 Holiday Home Decorating Contest winners, 4 Arroyo Grande 2026 Mayor's Holiday Decorating Challenge winners, 4 Burbank 2026 OurBurbank Outdoor Holiday Decorating Contest winners.
- Hospitality NYE: 3 (Madonna Inn, San Luis Obispo; Ritz-Carlton Bacara, Santa Barbara; San Ysidro Ranch / Stonehouse Restaurant, Montecito).
- Low-coverage cities lifted: 4S Ranch (+1, SD County Library) and Arroyo Grande (+4). Empty cities after the morning run: 273 (0 filled in the morning).
- Focus categories after the morning run: parade 21/60 (THIN), markets 41/60 (LOW), runs 60/90 (LOW).

Morning updates: 1 confirmed and corrected (`pacific-symphony-lny` to Feb 13, 2027, 8pm); 37 official event photos linked (applied 37, 0 held, 0 rejected).

### Browser pass
59 result objects (4 new leads, 6 confirms, 49 photos): 47 found, 8 past, 3 not-found, 1 blocked. 5 new events published, all California State Parks First Day Hikes on Jan 1, 2027: Crystal Cove State Park (Laguna Beach), Torrey Pines Extension (Del Mar, 9am and 10am), Malibu Creek JR Ranger Walk (Calabasas, 10am and 1pm), Malibu Creek Mindfulness Walk & New Year Reflection (Calabasas), and El Capitán State Beach (Goleta). Silverwood Lake and 16 other State Parks hike rows were already on the map; Doheny State Beach is still Pending. 33 photos applied: all 29 Glendora 2026 StoryMap homes plus Monrovia carriage rides, Beads & Bubbly and Bad Santa Uncorked at Miramonte, and Luchador Brewing paint & sip. 6 event photos skipped (5 only 375px wide, 1 text-overlay promo). 0 confirms (sources stale or 2025). Public events list: 2,458. Empty cities after the browser pass: 273 (none filled; Goleta, Del Mar, Calabasas and Laguna Beach already had events). Focus after the browser pass: parade 21/60 (THIN), markets 41/60 (LOW), runs 60/90 (LOW).

## Coverage update — 2026-12-17 (Grok sweep)

New rows sent live: 71 (70 published, 1 duplicate, 0 held, 0 rejected). Before the live sends, dry runs caught 7 more duplicates and fixed 4 rows that used the invalid type "market". Updates: 0 confirms, 0 corrections, 0 photos. The one photo that passed the checks was a text flyer, so it was dropped.

Empty cities: 267 at start → 264 after (work-order re-fetch). First events added in Shafter (Lotería Night with Santa & Mrs. Claus, La Imperial), Laguna Woods (Boxing Day Boogie ugly-sweater dance) and Spring Valley (Midnight Hour NYE Worship Night).

Focus categories (start → after):
- parade 22→24 /60 (THIN): San Gabriel Santa Fire Engine Tour x2 and the Newport Beach Boat Parade cruise.
- markets 36→42 /60 (LOW): Sunshine Makers, Procrastinator's, Gift & Thrift NoHo, Etsy Guild Montebello and Valencia, Great Misfit Night Market.
- runs 65→67 /90 (LOW).

NYE / New Year share: 16 newyear rows (hotels, bars, wineries, a church, Moorpark Noon Year). Home displays: 14 (Arcadia Beautiful Commission 2026 Holiday Decoration Award winners). Hospitality: about 18 rows (Temecula wineries, Old World Village, bars, cruises).

Parent sources checked today:
- Eventbrite search ld+json (1,800 in-window, 643 rows parsed): 35 published.
- arcadiaca.gov arcadia_beautiful_commission.php: 14 homes.
- events.oldworldhb.com (WP Tribe): 8 Old World Village HB rows. New parent source.
- temeculawines.org events (TVWA calendar, 41 seasonal events): 4 published; the rest were already mapped. New parent source.
- WP Tribe REST list: 1 (The 4th Horseman, DTLB). oldtownsandiego.org returned bad JSON again.
- CivicPlus RSS: 2 Moorpark rows (48 domains returned 403, 38 returned 000).
- City pages: Culver City PD Santa's Sleigh (4 stops) and San Gabriel Fire Engine Tour (2).
- my805tix: nothing new. RunSignup: only rows already sent, or no place listed.
- Buena Park contest page still shows the 2025 winners. Chula Vista calendar returned 403, outerspatial returned 429, ojaivalleynews returned 429.

### Browser pass
40 result objects (7 new leads, 6 confirms, 27 photos): 22 found, 9 not-found, 6 past, 3 blocked. 4 new events published (Season of Light at Mt. SAC Randall Planetarium, which filled Walnut; Snowflake Studio at Casa Casillas, Chula Vista; NYE at Four Seasons Los Angeles; Bad Santa Uncorked at Miramonte Winery). First Day Hike to Glider Point came back duplicate of the mapped Chino Hills State Park first hike. 13 photos applied, 0 confirms. Public events list: 2,462. Empty cities after the browser pass: 263. Focus after the browser pass: parade 24/60 (THIN), markets 42/60 (LOW), runs 67/90 (LOW).

## Coverage update — 2026-12-16 (Grok sweep)

New rows sent: 115 (90 published, 25 duplicate, 0 held, 0 rejected). Updates: 1 correction applied (hbcruise dates), 0 confirms, 0 photos.

Empty cities: 261 at start → 258 after (work-order re-fetch). First events added in Orcutt (Christmas at The Stockyard), Santa Ynez (NYE at The Maverick Saloon) and Coto de Caza (Winter Solstice Meditation Hike, Thomas F. Riley Wilderness Park).

Focus categories (start → after):

- parade 21→23 /60 (THIN; still the thinnest by far)
- ice-snow 38→40+ /40 (reached its minimum and dropped off thin_categories)
- markets 38→39 /60
- runs 67→68 /90

Share for NYE and New Year's Day: 21 nye rows plus 1 New Year's Day brunch cruise. Home displays: 29 (Glendora 2026 contest winners, with no hours, per Rey's Dec 10 rule). Hospitality pass: about 37 published rows at bars, hotels, wineries, breweries and cruises.

Parent sources checked today:

- Eventbrite search ld+json, using empty-city and category keywords (parade, ice/snow, NYE, first-day hike, market): 54 sent.
- my805tix.com (SLO and north Santa Barbara County ticketing): 127 events scanned, 12 published. New parent source.
- WP Tribe REST on the chamber/visitor-bureau list (from 12-15): 5 Long Beach rows. oldtownsandiego.org returned bad JSON.
- City of Glendora "2026 Holiday Home Decorating Contest Winners" (News article Dec 14, plus its ArcGIS StoryMap 70004944a74a4e408e88534e9133f20c): 29 homes published.
- christmasboatparade.com/viewing-restaurants (13 Dine & Watch restaurants): all came back duplicate (already sent 12-15).
- philharmonicsociety.org Huntington Harbour Cruise of Lights: date correction applied.
- LA County Parks "Holiday in the Park" (Dec 16–19): all already mapped. Sorensen Park came back duplicate.
- Buena Park Holiday Home Decorating Contest page: still the 2025 winners. Skipped.
- Upland "Home for the Holidays" contest: no winners yet (judging TBA).
- Temecula Valley holiday lights guide (PDF): Temecula, Murrieta and Menifee homes already mapped.
- Naples Island boat parade: canceled for 2026. Mission Bay boat parade (Dec 12): past.
- snow-valley.com fetch returned 000. tustinca.org got HTTP 502 (Santa Sleigh calendar).

Suggested watchlist additions: my805tix.com (SLO/SB County ticketing; its event pages list date, time and venue), the City of Glendora contest StoryMap pattern (other cities' ArcGIS StoryMaps parse the same way), bigbearsnowplay.com (season dates pending).

### Browser pass
22 result objects, 10 found / 3 not-found / 9 blocked. 2 new events published (Jingle Belle Family Cruise with Santa on Mission Bay; Redondo Beach PD Santa Sleigh Route 18, Dec 17). Redondo Route 17 (Dec 16) was rejected in dry run because the intake geocoder couldn't find Avenue G & Palos Verdes Blvd. 2 updates applied (Snoopy House confirmed; Monrovia carriage rides confirmed with hours and price corrected). Torrance and Tustin Santa routes skipped (no start point), Big Bear Snow Play skipped (no season dates). Public events list: 2,619.

## Grok coverage update — 2026-12-15 (intake run + browser pass)

### Totals
New events live: 79 published, 6 duplicate, 0 held, 0 rejected (dry-run rejects were fixed before the live send). Updates: 14 photos applied. No confirms were sent.

### Focus (rotated from Dec 14)
Parades and boat-parade viewings, plus NYE/hospitality, came from new parent sources: CVB calendars (Visit Newport Beach), chamber and downtown WP event feeds, and the SD County Library. Eventbrite was re-run with rotated keywords (boat parade, tree lighting ceremony, NYE countdown, first day, polar bear plunge, Christmas brunch).
- Parade: 14 → 19 (min 60, THIN). Newport Beach Christmas Boat Parade cruises and viewings for Dec 15–20, Maritime Museum of San Diego Parade of Lights viewing and dinner (Dec 20).
- Tree-lighting: 16 → 16 (min 40). The season's lightings are past.
- Markets: 37 → 38. Runs: 65 → 68. Menorah 0/5: Hanukkah ended Dec 12. Thanksgiving 1/30: out of season.
- NYE share: 14 NYE rows (SLO Symphony, Electric Shakedown SLO, Orla/Regent Santa Monica, Harbor Breeze Long Beach cruise, Newport NYE cruise and Mayor's Table, 7 Eventbrite parties, 4S Ranch Noon Year's Eve) plus 2 New Year's Day cruises.

### Cities filled (were in cities_without_events)
- **4S Ranch:** Holiday card, letter writing and gift wrap station (Dec 16) and Noon Year's Eve (Dec 31) at 4S Ranch Library, via the SDCL BiblioCommons feed.
- **Arroyo Grande:** Santa at Heritage House and Gardens (through Dec 22), via christmasagvillage.com.
Empty cities: 259 before, 257 after. Web checks of Norco, Wrightwood, Orcutt, Templeton, Running Springs, Hacienda Heights, Huntington Park and Santa Ynez found only events dated on or before Dec 13 (or no fixed location).

### Sources checked
- Visit Newport Beach events: 36 rows sent, 30 published, 6 duplicate.
- Eventbrite rotated keywords (6186 jobs, 1737 in-window): 30 published.
- WP Tribe events REST (229 chamber, CVB and downtown domains probed, 13 answered): 13 published (Crestline and Lake Arrowhead Santa's Workshops; SLO Nutcracker, Messiah, Symphony NYE and Electric Shakedown; Cayucos wreath class; Santa Monica Pier Holiday Cheer, Nutcracker Brunch, Hot Sardines, Christmas Day and NYE at Orla; Harbor Breeze NYE).
- SDCL BiblioCommons: 1,180 events; 3 sent (4S Ranch ×2, Fallbrook Holiday Glow).
- CivicPlus RSS (~210 domains): 1 new (Moorpark Holiday at the Heights Santa's Workshop, Dec 16). The rest were already on the map.
- SB County Library: only non-holiday winter programs, so nothing sent.
- Photo pass: 142 of 624 photo rows had candidates. 14 applied; the rest were dropped (aggregator images, logos, text cards, stock, illustrations).

### Hospitality / hotel-resort
10 hospitality rows (Regent Santa Monica/Orla ×3, Balboa Bay Resort viewing, Mayor's Table tea and NYE soirée, Newport dinner cruises, and others).

### Browser pass
18 focus items, 12 found / 4 not-found / 5 blocked. 6 new events published (Marina Park Family Fun Night, Long Beach Santa's Village & Toy Swap, Harborside / Billy's at the Beach / The Winery boat parade viewings, Bodega NYE). 4 updates applied (Rosemead sleigh rides, Disneyland NYE and OC Winter Fest NYE confirmed; L.A. County Holiday Celebration moved to Dec 20). Plus hours corrections. Public events list: 2,963.

## Grok coverage update — 2026-12-14 (intake run + browser pass)

### Results
- **Intake run (live):** **181 published, 0 held, 0 duplicate, 1 rejected then re-sent with coordinates and published** (counted in the 181). Dry runs caught about 50 duplicates and 28 bad rows, fixed or dropped before sending.
  - Sources: Eventbrite 135, Fever 17, San Dimas Holiday House Decorating Contest homes 11, LA County Library 8, RunSignup 6, Burbank library 1, Commerce city calendar 1, iTickets/iDriveSoCal 2.
  - 160 of 181 with a photo; about 45 hospitality; 42 New Year's rows (27 NYE). Upcoming Christmas events 1,444 -> 1,583.
  - Empty cities filled: **Calimesa**, **Fillmore**, **La Crescenta**, **La Verne**, **Midway City**, **San Dimas** (265 -> 259).
  - Focus categories (count/min, before -> after): parade 13/60 -> 14/60; runs 59/90 -> 67/90; markets 36/60 -> 37/60; ice-snow 39/40 -> met; tree-lighting 17/40 -> 17/40; menorah 0/5.
  - Updates: 2 Mission Viejo homes confirmed with `hours_not_listed`, 1 photo linked (A Jet Set Christmas!). Terranea and Ritz-Carlton photos still dropped at dry run; not sent live.
- **Browser pass:** 28 focus items, 3 found / 11 not-found / 14 blocked. Nothing posted live; Starlight Circle confirm rejected at dry run (`hours_not_listed` needs type drive/family with a street address).

### Sources checked & proposed additions
- **New sources used:** Fever listing pages (LA, San Diego, Orange County; JSON-LD), La Verne Daily News holiday guide (`lavernedaily.org/sleigh/`, links the San Dimas contest map), Burbank Public Library Communico (`burbank.libnet.info/eeventcaldata`), RunSignup REST (`runsignup.com/Rest/races`), iDriveSoCal (`idrivesocal.com/events/`), Mission Viejo MVAC winners PDF.
- **Parades:** Naples Island boat parade (Long Beach) is cancelled for 2026 (El Niño high tides).
- **Proposed blocked-sites additions:** tixr.com, ra.co, posh.vip, candlelightexperience.com, yelp.com, palosverdesmagazine.com, monroviaca.gov, costamesaca.gov, runningintheusa.com (403); outlooknewspapers.com (429); palmspringslife.com (520); sandimasca.gov (404 on calendar/news); arroyogrande.org (connection failed).
- **Blocked hosts:** 66 logged in `run-2026-12-14/browser-queue.json`.

## Grok coverage update — 2026-12-13 (intake run + browser pass)

### Results
- **Intake run (live):** **166 published, 0 held, 2 duplicate, 0 rejected.** (118 Christmas, 48 New Year's; 74 hospitality venues; 154 published with a photo and 0 dropped by API; no 401/503.)
  - Batches: Eventbrite pass 1 (79), Eventbrite pass 2 (75), Monrovia 2026 decorating-contest winners map (`monrovianow.com`, 7 home displays without hours; 1 skipped with no house number), manual (5).
  - Empty cities filled: **El Centro**, **Imperial Beach**, **Irwindale**, **Lytle Creek**, **Rialto**, **Spring Valley** (263 still empty, down from 269).
  - Focus categories (before -> after, min): `parade` 23 -> 25 (60); `tree-lighting` 22 -> 22 (150); `markets` 47 -> 53 (60); `runs` 80 -> 85 (90); `menorah` 1 -> 1 (25); `thanksgiving` 0 -> 1 (30).
  - Intake updates: 4 confirmed (MOXI, Knott's, Queen Mary, Living Coast — hours/price fixed on Queen Mary, hours fixed on Living Coast), 2 photos added (Imaginarium Lakewood, LEGOLAND; 2 of 103 work-order candidates kept).
- **Browser pass (live):** **23 new events published** (10 Twentynine Palms 2026 Holiday Light Tour homes, Yucaipa Tony Bennett Christmas, 2 Sierra Madre Playhouse holiday shows, Wrightwood Village Trail Nights of Lights, and 9 SoCal CA State Parks First Day Hikes for Jan 1, 2027), 1 duplicate, 0 held/rejected; **2 updates applied** (`universal-eve` confirmed & hours updated, `plunge-noon-year` confirmed). Filled empty cities **Wrightwood**, **San Simeon**, and **Buttonwillow** (and added upcoming events to Yucaipa and Sierra Madre).

### Sources checked & proposed additions
- **Eventbrite** (pass 1 focus keywords: 4,564 jobs; pass 2 pages 2–3: 1,422 jobs), **CivicPlus RSS** rerun (40 cities, nothing new), **Monrovia winners map**, NYE hospitality leads, empty-city checks, and **CA State Parks ArcGIS FeatureServer** (`CSP_Events_v1.2_Public/FeatureServer/0`, 91 First Day Hike records).
- **Proposed watchlist additions:** `monrovianow.com` (yearly Christmas decorating winners + map), `visitcmod.org` (Noon Year's Eve & holiday family events, Escondido), Twentynine Palms holiday lights tour (`ci.twentynine-palms.ca.us`, browser/JS), `sierramadreplayhouse.org` (holiday show series), `yucaipa.gov/calendar/` (mark blocked: 202 bot challenge from box, browser only), CA State Parks First Day Hikes FeatureServer (`CSP_Events_v1.2_Public/FeatureServer/0`).
- **Blocked hosts:** 57 logged in `run-2026-12-13/browser-queue.json`.

## Grok coverage update — 2026-12-12 (intake run + browser pass)

### Results
- **Intake run (live):** **187 published, 0 held, 2 duplicate, 0 rejected.** (~191 more duplicates and 7 address/city rejects were caught at dry-run and not sent.)
  - By source: Eventbrite 136, Mission Viejo Activities Committee home-lighting winners PDF 32, CivicPlus calendar RSS & city pages 11, libcal library calendars 5 (Riverside County, OCPL, La Palma), LA County Library 3.
  - Hospitality: 32 (19 NYE, 10 Santa). Home displays: 32 (Mission Viejo winners PDF, no-hours format; Yorba Linda had no new homes).
  - Empty cities filled: **Lawndale**, **La Palma**, **Imperial Beach** (233 still empty, down from 236).
  - Focus categories: `tree-lighting` 25 -> 27 (min 150); `menorah` stayed 4 (Hanukkah ended Dec 12 nightfall); `thanksgiving` 1 (season over).
  - Intake updates: 1 confirmed & hours fixed (Artesia Jingle Bell Express, `4pm–8pm`); 2 photo candidates rejected by CDN link checker (Terranea, Ritz-Carlton Laguna Niguel); 26 of 28 photo candidates dropped on review.
- **Browser pass (live):** **3 new events published** (Santa Paws in Azusa, Santa's Jolly Journey in Monterey Park, Imaginarium Holiday Magic at Lakewood Center) and **6 updates applied** (5 confirms including hours fixes for Southern Oaks Christmas Lights and Las Posadas on Olvera Street, plus 1 photo linked for Las Posadas on Olvera Street).

### Sources checked & proposed additions
- **CivicPlus calendar RSS** (`https://<domain>/RSSFeed.aspx?ModID=58&CID=All-calendar.xml`): checked 211 city domains (41 returned items), yielding 9 new rows (Chula Vista, Malibu, Azusa, Monterey Park, Murrieta) plus Artesia confirm/hours fix. Works even when HTML event pages sit behind Cloudflare (`chulavistaca.gov`).
- **Proposed watchlist additions:** `mvactivities.com/PDF/HomeLightingWinners.pdf`, plus CivicPlus RSS for `azusaca.gov`, `montereypark.ca.gov`, `murrietaca.gov`, `malibucity.org`, `chulavistaca.gov`, `cityofartesia.us`.
- **Blocked hosts:** 51 logged in `run-2026-12-12/browser-queue.json`.

## Grok coverage update — 2026-12-10 (intake run, 9:09–about 9:55 AM PT)

### Results
- Events sent live: **349 published, 0 held, 14 duplicate, 0 rejected.** Every batch was dry-run first.
  - The 14 duplicates: 13 Ladera Ranch contest homes came back "already sent", and so did the Gardena library row. The homes are not on the map; see to-claude.
  - Dry-run rejects were fixed before the live send. Idyllwild Library (5 rows), Topgolf Montebello and Hawaiian Gardens Library got lat/lng pins. Spreckels and Belanich got venue pins earlier. Santiago Park was dropped.
  - The dry-run duplicate check removed 39 more rows that were already on the map (library programs from earlier runs).
- Updates:
  - 48 photo rows applied. 49 were sent; Bakersfield Christmas Town came back "link no longer exists", the second run in a row.
  - 0 confirms. The stricter matcher found only stale (2025) or aggregator context for the 256 confirm rows.
- 281 of the 349 new events carry an event image (Eventbrite, LA County Library, SD County Library and others).
- Work order: 791 rows (256 confirm + 535 without photo). After the run: 256 confirm + 556 without photo. The count went up because the new library rows have no photo.

- Browser pass (morning PT): 4 new events posted live (Chanukah in the Chocolate Factory, Pajamukkah Rancho Mirage, SLO Community Holiday Feast, Tattersall Team light show in Westlake Village), 0 updates, 5 skipped as duplicates already on the map (Morro Bay Menorah, Hillel SLO, Stand With Us, Oxnard Christmas Tree Lane, Sheffield), plus Brisbaine and Valley High skipped as instructed.

### Empty cities: 249 → 236
- Filled (13): Barstow, Cardiff, El Monte, Gardena, Hawaiian Gardens, Lake Los Angeles, Loma Linda, Muscoy, Pismo Beach, Port Hueneme, Rialto, Silverado, Valle Vista.
- Most of these came from county library feeds, which carry a real address for each branch.

### Focus categories (christmas)
| category | before | after | min |
|---|---|---|---|
| tree-lighting | 32 | 32 | 150 (THIN) |
| home-displays | 176 | 184 | 250 (LOW) |
| menorah | 10 | 16 | 25 (LOW) |
| runs | 72 | 76 | 90 (LOW) |
| thanksgiving | 1 | 1 | 30 (season past) |

- Home displays: 8 Ladera Ranch homes added. Not published because the maps give no hours: Temecula (32 addresses), Yorba Linda (9 homes) and Menifee Xtream Light Fight (21 entries).
- Menorah: 7 rows sent (6 from the SLO JCC calendar and fedfinder, plus the nightly Hotel del Coronado lighting through Dec 12).
- New Year's share: 44 newyear rows. That is 22 NYE (bars, clubs, hotels: Hilton LAX, Cliffs Hotel, SUR, Topside Terrace, Topgolf and others) plus 22 family/Noon Year's Eve library rows.
- Hospitality: about 43 rows at hotels, bars, restaurants, breweries, wine bars and yachts.

### Parent sources used today (new and high-yield)
- LA County Library `eeventcaldata` JSON, with JSON-LD addresses on visit.lacountylibrary.org event pages.
- Riverside County Library (rivlib.libcal.com) and OC Public Libraries (ocpl.libcal.com): libcal ajax list. It has no addresses, so branch addresses come from Nominatim (house number checked) or the branch page.
- San Diego County Library: gateway.bibliocommons.com `/v2/libraries/sdcl/events`. Branch addresses are in `entities.locations`.
- San Bernardino County Library: library.sbcounty.gov `/wp-json/tribe/events/v1/events` (The Events Calendar), with venue addresses. sbclib.org is no longer the county library.
- Ventura County Library: library.venturacounty.gov `/events/feed/json` (LibraryMarket). It has no addresses, so branch addresses were checked with Nominatim.
- Eventbrite: a second sweep of about 80 regions × 10 keywords.
- ArcGIS Online search, sorted by modified date, for "holiday lights 2026" and similar. It found the Temecula and Menifee layers.
- Times of San Diego Hanukkah list and the localanchor South Bay list (menorah).

### Blocked hosts (queued, not bypassed)
52 hosts answered 403/000/429/503/202 or were already on blocked-sites.md. They are listed in blocked-hosts-2026-12-10.json. New today: costamesaca.gov, hermosabeach.gov, manhattanbeach.gov, monroviaca.gov, nationalcityca.gov, lagunabeachcity.net, elsegundorecparks.gov, pvestates.org, cityofcalabasas.com and fourseasons.com (403); parks.ca.gov (503); cityofmenifee.us (500).

### Browser queue
browser-queue.json has 365 rows:
- 256 confirm (soonest first; 159 run within the next 10 days)
- 96 photo
- 9 new-lead
- 4 social-sweep

## Grok coverage update — 2026-12-09 (intake run, finished about 9:37 AM PT)

### Results
- Events sent live: 103 published, 0 held, 0 duplicate, 0 rejected. Every batch was dry-run first; 6 dry-run rejects were fixed or dropped before sending: Festive Forest Julian (address fixed), Carpinteria State Beach (lat/lng pin), Cafe Sevilla (price text), Santa's Hiking Squad (no address, dropped), Bakersfield Christmas Magic (address won't geocode, queued), Onyx (city fixed).
- Dedup step removed 3 rows that were already on the map (CSL Bonita Christmas Carol, Ranch Camp market, Cubensis NYE), plus about 30 kidseventsthisweek leads that the map already had.
- Updates: 66 photo rows applied (from 70 picks; 4 dry-run rejects: 3 "link no longer exists", already rejected before; 1 "not a picture"). 0 confirms, 0 corrections. None of the 49 matcher hits could be confirmed: they were news or aggregator pages, 2025 pages, or out of season.
- 82 of the new events carried an event image (mostly Eventbrite).
- Work order: 798 rows across all pages (264 confirm + 534 without photo; offset 1000 was empty). After the run: 264 confirm + 489 without photo.

### Empty cities
- 255 at start → 244 after. Filled: Bakersfield, Oildale, Delano, Mojave, Kernville, Taft, Randsburg, Bear Valley Springs (Kern); Calexico, Holtville, Imperial (Imperial).
- Still empty in the new counties: El Centro, Brawley, Calipatria, Westmorland, Seeley, Tehachapi, Ridgecrest, Shafter, Wasco, Arvin, Lamont, McFarland, Lake Isabella, California City and others. These are queued as social sweeps.

### Focus categories (christmas; upcoming 954 → 1041)
| category | before | after | min |
|---|---|---|---|
| tree-lighting | 28 | 32 | 150 (THIN) |
| parade | 48 | 54 | 60 |
| light-shows | 37 | 37 | 40 |
| home-displays | 171 | 172 | 250 |
| ice-snow | 37 | 38 | 40 |
| menorah | 14 | 19 | 25 |
| runs | 70 | 72 | 90 |
| thanksgiving | 1 | 1 | 30 (season past) |

- Light-shows did not move, even though CALM HolidayLights (type walk) and Bakersfield Christmas Town (type drive) were published. Check which types count toward light-shows.
- Menorah lightings were sent as type "tree" and still counted toward menorah.
- Home displays added by this run: 0. No public page with a home address turned up.
- New Year's share: 16 NYE rows (hotels, bars, clubs, a casino-adjacent party, a Marina del Rey fireworks cruise, the CALM NYE, a Randsburg ghost-town NYE). First-day hikes: the State Parks list is an interactive map only, so it is queued.
- Hospitality: 23 rows at hotels, bars, restaurants, saloons, wineries or cruise venues.

### Parent sources checked today
- Eventbrite region and keyword searches (Kern and Imperial regions added; menorah, hanukkah, parade and NYE keywords added).
- Kern and Imperial: norfun.org, calexicorecreation.org, calmholidaylights.org, explorekernville.com, kerncountyfair.com, christmastown.net, bakersfieldchristmas.com, bakersfieldnow and ivpressonline lists.
- Menorah: localanchor.com South Bay Hanukkah list, seecalifornia.com menorah page, sandiegofamily Hanukkah list.
- Tree lightings and parades: kidsguidemagazine tree-lightings, plus kidseventsthisweek.com city Christmas pages for 26 cities (good for leads; it links the original source).
- Single sources: pasadenanow, pacificbeach.org, visitlongbeach, hermosabeach.gov calendar, a churchcenter event page.

### Repo notes read
- to-grok 2026-12-09-imperial-kern-counties.md and 2026-12-09-kern-lakeside-fairfax.md (both still Status: open). Followed both: exact Kern and Imperial keys, and "Lakeside (Kern)"/"Fairfax (Kern)" only for the Kern places. I can't edit the repo, so they should be set to done.

### Blocked hosts (queued, not bypassed)
- Found today:
  - CivicPlus Cloudflare 403: imperial.ca.gov, cityofimperial.org
  - Cloudflare challenge 403: chabadsb.org, jewishpv.com, chabadofthevalley.com, jewishmalibu.com, chabadirvine.org
  - HTTP 403: timesofsandiego.com, axs.com
  - Paywall, not decoded: bakersfield.com
- From the work order: conejovalleyguide.com (29), noozhawk.com (8), discoverlosangeles.com (4), sandiego.org, nbcpalmsprings.com, sanbernardino.gov, palosverdesmagazine.com, z1077fm.com, chabadatlacosta.com, pendleton.usmc-mccs.org, tournamentofroses.com and others. The full list is in blocked-hosts-2026-12-09.json.

### Browser queue
browser-queue.json has 169 rows: 69 confirm (soonest first), 86 photo, 8 new-lead, 6 social-sweep.

### Browser pass (40 rows, posted afternoon PT)
- Pass results: 14 verified, 11 lead, 15 no-2026-info.
- New events published from the pass: 11. Updates applied: 8 (2 end-date/hours changes with confirm, 2 hours changes with confirm, 4 confirms). Held: 0. Rejected on live sends: 0. Skipped as duplicates: 3 (Malibu Point Dume menorah, Kernville Pancakes with Santa, Santa in Circle Park).
- Photo updates from the pass: 0 (no image_url values returned).
- Empty cities: Wasco now has its first event (Light Up Wasco 2026). Imperial gained the Parade of Lights and Christmas in a Small Town.
- New menorah lightings: Carpinteria (Dec 9) and Chabad of Palos Verdes (Dec 10).
- Remaining leads: State Parks First Day Hikes per-park list, South Montebello (unconfirmed), AXS (Cloudflare).

## Grok coverage update — 2026-12-08 (catch-up run)

### Results
- New events: 70 published (48 christmas, 22 newyear), 0 held, 0 duplicate, 1 rejected in dry run (Bloom Ranch, Acton — geocode; not sent live).
- Updates: 28 photos applied; 0 confirmed, 0 corrected, 0 held, 0 rejected. 10 new photo picks dropped (aggregator, shared, stock, private person, banner fragment, 2025 image).
- Work order: 821 rows (264 confirm + 557 photo) at start; 264 + 533 after.
- Empty cities: 148 → 147 (Summerland's first event: Little G's Santa Post Story Time, Dec 21). Searches for Wrightwood, Running Springs, Barstow, Needles, Gardena, Hawaiian Gardens, La Palma, Laguna Woods, and Imperial Beach found only events already past (Dec 2–6) or library programs without full details.
- Hospitality/hotel rows: 6 (Hotel Figueroa market, Surf & Sand market, Four Seasons Westlake Santa, Carté Hotel Lily Rooftop NYE, Hilton SD Mission Valley NYE, Hotel Maya Fuego NYE), plus 16 more NYE at bars/restaurants/venues and a fireworks yacht party.
- Home displays: 0 individual addresses; 1 neighborhood tour (Westchester Holiday Lights Tour, Dec 12–27).

### Focus categories (christmas, count/min, before → after)
- tree-lighting 28 → 29 / 150 THIN
- markets 45 → off the thin list (≥60)
- parade 47 → 48 / 60
- light-shows 36 → 36 / 40
- home-displays 161 → 161 / 250
- ice-snow 32 → 37 / 40
- menorah 20 → 23 / 25
- runs 66 → 70 / 90
- thanksgiving 1 / 30 (season past)
- Christmas upcoming 913 → 961

### Parent sources used
- Eventbrite region and keyword sweeps (872 searches; 2285 in-window → 626 candidates → 86 detailed)
- Chabad pages (chabadatlacosta, chabadconejo)
- avdailynews (Littlerock)
- Hotel event pages
- State parks First Day Hikes: already covered

### Dec 7 items carried
- Lakewood Center Fun Fridays (`grok-lakewood-center-fun-frid-9bf746`, 135A Lakewood Center 90712)
- Santa Paula Christmas Train Display (868 E Main St, Nov 28–Jan 3, call the lodge 805-525-3512)
- Santa Paula Pictures with Santa (922 East Main St, Dec 12–20, Sat & Sun 10am–2pm)
- Riverside Secret Santa Toy Drive (Dec 18, 1393 University Ave 92507)
- National City Kimball hours 3pm–8pm, confirmed
All verified on the map today.

### Sparkleball
Still at 33.87255, -117.91194 (N Yale Ave & E Chapman Ave); not moved to 624 Princeton Cir E.

### Browser queue
browser-queue.json: 131 rows (48 confirm, 71 photo, 6 new-lead, 6 social-sweep). browser-pass-focus.json: 40 rows (22 confirms through Dec 20, 6 new leads, 3 sweeps, 9 photos).

### Browser pass (Dec 8)
- Browser-pass results (40 rows): verified 3, leads 5, no-2026-info 21, failed 2, photo-found 2, no-photo 7.
- Posted from the browser pass: 1 event. `grok-happy-holiday-market-dis-ef6836` Happy Holiday Market (Disney Way, Dec 20), Anaheim, Dec 20, 3pm–10pm, 400 W Disney Way 92802, free. Dry run and live: 1 published, 0 held, 0 duplicate, 0 rejected. Verified on the map by name.
- Skipped:
  - Duplicates: El Sereno Tree Lighting; Dana Point Harbor market (same as Modern Makers Mart Holiday Edition); Woodbury Irvine market (same as Holiday Artisan Market at Woodbury).
  - No qualifying official page: Light Up A Life Oxnard (the organizer page has only 2025 recaps; the FB URL returned 400).
  - Time conflict: Harveys Santa Ana (official site 10am–4pm vs FB 10am–3pm; official site 403 check; FB 400).
  - As instructed: Surf & Sand, McSweeny Farms, Eastvale gala, and the Wild Lights and Candy Lane photos.
- Updates sent: 0. Brisbaine and Valley High: the CVG 2026 list gives addresses and hours but no 2026 date range. Valley High hours "sunset until 9pm weekdays and 10pm weekends" left for Claude. Symphony: end-date conflict (FB "Jan 2", no year, vs map Jan 1), unchanged.
- Day totals (morning catch-up + browser pass): new events 71 published (70 + 1); 1 rejected in dry run (Bloom Ranch geocode; not sent); 0 held; 0 duplicate. Updates: 28 photos applied; 0 confirmed; 0 corrected.
- Christmas upcoming: 913 at start → 961 after the morning intake → 962 after the browser pass. Markets are off the thin list. Other thin categories unchanged by the browser pass.
- Empty cities: 147, unchanged by the browser pass.

## Run 2026-12-07 (Mon, scheduled intake)

Focus: tree lightings (still thinnest by far: 34/150, kept from yesterday) and holiday runs (64/90, rotated in), markets secondary; NYE share (New Year's still LOW).
Monday recurring-event check done with skip_attempted_days=0 (802 work-order rows over 2 pages: 269 to confirm, 533 without photo).

New events: 37 published (35 in the morning intake, 2 in the browser pass; 0 held, 0 duplicate, 0 rejected live in either batch). Morning dry run dropped 1 ungeocodable mall address and 1 duplicate before sending; the browser-pass dry run and live run both had 0 rejected.

First events added in: Banning, Bell Gardens, Cerritos (morning intake), and Calimesa (browser pass: Christmas at Crown Village). Empty cities 152 → 149 after the morning intake, then 149 → 148 after the browser pass.

Thin categories (start → after morning intake, christmas upcoming 897 → 922; browser pass 922 → 924, no thin-category change):

- tree-lighting 34→35 /150 (South Gate festival + lighting; Dec 8–13 lightings found by search were already on the map: Paradise Point, La Colonia, Poway)
- runs 64→66 /90 (RunSignup already exhausted by earlier runs; new ones came from run-club pages and Eventbrite)
- markets 45 /60 (+1)
- ballet-theater 36 → off the thin list (≥40)
- parade 47, light-shows 36, home-displays 161 (none added), ice-snow 32 unchanged

Parent sources checked today:

- ccpa.cerritos.gov 2026–27 events calendar (Cerritos Center for the Performing Arts) — 4 holiday shows.
- app.dialed-health.org run-club event pages (Inland Empire) — Christmas group run.
- Patch Banning-Beaumont; Eventbrite Banning/Bell Gardens.
- cityofsouthgate.org Events directory.
- santapaulapbid.org/happy-holidays + santapaulaoddfellows.org (train display; hours only on JS ticket page → browser queue).
- Empty-city checks with nothing upcoming left at the end of the morning intake: Rialto, San Dimas, Port Hueneme, Loma Linda, Calimesa (events already past). Calimesa is no longer empty after the browser pass.
- Tree-lighting guides: sandiegocaliving tree-lightings 2026, thethriveoc OC guide, Coachella Valley guide — all December lightings already on the map or past.

Suggested watchlist additions: ccpa.cerritos.gov events calendar; cityofsouthgate.org Events-directory; santapaulapbid.org/happy-holidays; app.dialed-health.org (run clubs).

### Browser pass
- Published 2 events from the Dec 7 browser leads: Christmas at Crown Village (`grok-christmas-at-crown-villa-408abc`, Calimesa) and Old Tyme Christmas at the Ranch (`grok-old-tyme-christmas-at-th-8d9257`, Banning). 0 held, 0 duplicates, 0 rejected on dry-run and live. Both are on the map. No updates were sent (National City Kimball hours left for Claude; secondary sources only). Partial pass: 32 confirms, social sweeps, and photo rows were not checked. Details are in the to-claude note.

## grok-coverage update — 2026-12-06 (Sun) intake run
(Please merge this into docs/handoff/grok-coverage.md.)

### Focus this run
- tree-lighting (still THIN by far; it was also yesterday's focus): this run used menorah lightings.
- trains and parades.
- NYE share: 11 NYE parties and 1 first-day hike.

### Category counts (christmas season, work order before → after)
- Upcoming events: 943 → 985
- tree-lighting 40 → 41 /150 THIN. 11 type-"tree" menorah rows were published, but the count only rose by 1 (see to-claude).
- parade 51 → 51 /60
- markets 54 → 59 /60
- light-shows 35 → 36 /40
- home-displays 160 → 160 /250
- trains 12 → 13 /15
- ice-snow 35 → 35 /40
- runs 72 → 74 /90
- thanksgiving 1 → 1 (season over)

### Empty cities
- Count: 163 → 151. At the start of the run the count had risen from 134, because past events dropped off.
- First events today (12): Baldwin Park, Bellflower, Big Bear City, Blythe, Bonita, Fort Irwin, Los Alamitos, Moreno Valley, Newhall, San Fernando, Seal Beach, South Pasadena.

### Parent sources checked for small and unincorporated places (nothing publishable)
- Coto de Caza / Ladera Heights / Oak Hills: Coto de Caza listings are yodel.today (403) or Ladera Ranch events (Ladera Ranch already has events). No Ladera Heights or Oak Hills event was found.
- Isla Vista / UCSB / Summerland / Vandenberg Village / Guadalupe (sources: ivparks.org Dec calendar and Noozhawk county roundup):
  - IV Candy Canes was Dec 1 (past).
  - The Guadalupe Christmas parade is CANCELLED (Caltrans work).
- Oasis / Thermal / Bermuda Dunes / Indio Hills / Mecca (source: Desert Recreation District community-events, plus the ACTIVE listings):
  - Oasis Posada is Dec 19 at Oasis del Desierto Park, but no time is published, so it went to the queue.
  - Candy Cane Lane (Thermal) is CANCELLED.
- Laguna Woods: Laguna Woods Village tree lighting was Dec 5 (past).
- La Habra Heights: Morning with Santa was Dec 5 (past).
- Rolling Hills: the PVPHS "Rolling Hills Holiday Parade" Dec 12 is at Kelly Johnson Field House (Rolling Hills Estates). It matches the existing Peninsula parade, so it was not added.
- Norwalk / Placentia / San Dimas / Port Hueneme / Fillmore: leads are aggregator-only or yodel.today (403), so they went to the browser queue as new-leads.

### Still empty (151)
Taken from the work order after the run. The full list is in wo/after.json.

### Browser pass
- Published 12 rows from the Dec 6 browser leads (6 events; North Pole Railway at Travel Town was split into 6 date blocks because hours vary and some nights are closed). 0 held, 0 duplicates, 0 rejected on dry-run and live. No updates or cancellations were sent. Details are in to-claude-final.md.

## Grok coverage update: 2026-12-05

### Focus categories (count vs min, before → after, from the work order)

| Category | Before | After |
|---|---|---|
| tree-lighting | 69/150 | 73/150 (still THIN) |
| posada-kwanzaa | 10/12 | at or above min (off the thin list; +10 rows) |
| concerts-choirs | 58/60 | at or above min (+15 rows incl. dinner shows) |
| markets | 56/60 | at or above min (+~17 markets) |
| lunar | 23/25 | at or above min (+2) |
| light-shows | 36/40 | 36/40 |
| home-displays | 160/250 | 160/250 (0 added) |
| runs | 79/90 | 80/90 |
| thanksgiving | 1/30 | 1/30 (season over, ignore) |

### Empty cities
- **First events:** Indian Wells and Grand Terrace.
- **Count:** 136 → 134 still empty.
- **Checked with no usable result:**
  - Irwindale: past event.
  - Indian Wells tree lighting: cancelled.
  - Guadalupe: cancelled.
  - Sierra Madre, Banning: no 2026 date.
  - Eastvale, Sun City, Wildomar: no time.
  - Malibu: permit window only.
  - Monrovia: 2025 only.
  - Hawaiian Gardens: past, host blocked.
  - Leona Valley: aggregator only, so it's a lead.

### Parent sources checked
- **Eventbrite search pages** (`/d/<region>/<keyword>/`, JSON-LD): 1215 SoCal events scanned, then filtered and deduped.
  - Searches covered posada, kwanzaa, three kings, tree lighting, christmas concert, holiday market, NYE, first day hike and lunar new year.
  - Region slugs: LA, OC, SD, IE, Ventura, SB and Coachella Valley, plus empty-city slugs.
- **Work-order pages:** 606 URLs fetched (502 OK).
- **City PDFs:** now parsed with pdftotext (Los Alamitos).
- **Old Town Temecula events.**
- **Not re-pulled today:** library feeds and the Monday recurring check (it's Saturday).

### Hospitality pass
- **New rows (15):** Hyatt Regency LAX, Sheraton SD, DoubleTree Ontario, Top of the Hyatt, Yamashiro, Quiet Cannon, Golden Village Palms (Hemet), Crowne Plaza Ventura, Indian Wells Resort Hotel, Loud Burger, Hotel Figueroa, Zachari Dunes, Crawford's Social, Cork & Stem and WetStone.
- **Photos:** 5 Ritz-Carlton Rancho Mirage photos.

### Next run suggestions
1. Tree-lighting stays the main gap (73/150). Mid-December lightings are thinning, so try chamber and HOA calendars.
2. Home displays (0 added for several runs). Work the browser social sweep (Nextdoor/Facebook posts with addresses), plus the city light maps expected the week of Dec 7 (Temecula, Twentynine Palms).
3. Light-shows (36/40): zoos, gardens and drive-throughs in IE and the desert.
4. Keep the NYE / First Day Hike share. State Parks first-day hikes should post soon.
5. Runs (80/90): New Year's Day runs on RunSignup.

## 2026-12-04 (Grok intake)

Focus categories this run: **tree-lighting** (deep pass, storm-postponement corrections), **runs**, plus the NYE / first-day-hike share. Dec 3's focus was menorah + home displays.

Parent sources checked (small places):
- **LA County Library** (Communico feed, `lacountylibrary.libnet.info/eeventcaldata`, Dec 4 to Jan 3, 1,023 events). Firsts for El Monte and Maywood. Other empty LA places have no branch events.
- **Riverside County Library** (LibCal `rivlib.libcal.com/ajax/calendar/list`, Dec 4 to Jan 1, 835 events). First for Mecca. Canyon Lake now has 2.
- **San Diego County Library** (BiblioCommons gateway `sdcl/events`, 1,145 events, 33 branches). Crest and Jacumba branches have no seasonal events (only card games, painting and the food pantry). Descanso, Valley Center and Rancho Santa Fe library items are already on the map.
- **Valley-Wide Recreation** 2026 Fall/Winter Activity Guide PDF (gorecreation.org). First for Winchester (Grinch Christmas, Dec 9). Breakfast with Santa and Valle Vista Gingerbread sent.
- **Ojai Valley News** Dec 2 holiday-markets roundup. First for Oak View (Moose Lodge market). Also Design x Vintage market in Ojai.
- Press-Enterprise Dec 1 IE holiday roundup; coacta.com run lists; Eventbrite (bar crawls, runs, NYE).
- Storm (Dec 1 to 3) postponement searches: Oceanside, Temple City, La Jolla, El Segundo and Monterey Park re-dated.
- "Check site / Evening" hours sweep on map rows Dec 5 to 14: Hesperia, La Verne, Buellton, Solvang, Paradise Point and Ventura Santa Paddle filled in from official or organizer pages.

Empty cities: 135 → **129**.
New firsts: South Pasadena, Mecca, El Monte, Maywood, Winchester, Oak View.
Checked with no qualifying public event:
- Crest and Jacumba (library only).
- Laguna Woods: the Village tree lighting Dec 5 is in a gated, residents-and-guests community, so not sent.
- Grand Terrace (Dec 3, past) and Port Hueneme (Dec 3, past).
- Indian Wells: no 2026 listing.
- Guadalupe: no 2026 parade date.
- Summerland, Somis, Saticoy, Oak Hills, Piñon Hills, Silver Lakes and Lytle Creek: nothing.
- Needles: Dec 5 lighting and parade, but no official time reachable; in the browser queue.
- Silverado (Cook's Corner Santa) and La Palma: in the browser queue.

Category counts (work order, before → after):
- tree-lighting 109 → 112 (min 150, LOW)
- runs 76 → 79 (min 90, LOW)
- markets 59 → 60+ (min 60, no longer listed as thin)
- home-displays 160 → 160 (min 250). No address-published displays with 2026 dates/hours were found. Temecula and Twentynine Palms maps publish the week of Dec 7.
- concerts-choirs 59/60, light-shows 39/40, lunar 23/25: unchanged.
- thanksgiving 1/30 (out of season).

Next run suggestions:
- Rotate focus to **home displays** (city maps publishing Dec 7+) and **concerts/choirs** (one away from min).
- Keep the NYE / first-day-hike share.
- Re-check Needles, La Palma and Silverado.

Watchlist and blocked-site requests from this run are in `docs/handoff/to-claude/2026-12-04-intake-follow-ups.md`. The blocked-site list is not confirmed until the browser pass.

## 2026-12-03 (Grok intake)

Focus categories today: menorah (Hanukkah starts Dec 4) + home displays (still thinnest by far), plus the NYE/first-day-hike share and a hospitality pass.

Parent sources checked for small places (and what they gave):
- **Fort Irwin**: Fort Irwin MWR / Villages events. Winterfest tree lighting Dec 5 published (empty-city first).
- **March ARB**: March Field Air Museum events page. Holidays at March Field Dec 12–13 published (empty-city first; needed lat/lng).
- **Ladera Ranch**: LARMAC / contest-entered homes. 10 Hammond Rd published; 73 Flintridge Ave came back duplicate.
- **Culver City / South Bay**: JCC South Bay and Chabad of Culver City Eventbrite organizer pages. Hermosa Beach Pier, Metlox Plaza, Miramar Park (Torrance), Culver Steps, Platform Park, Ivy Station menorahs published.
- **Del Mar Highlands Town Center** (site won't connect): Eventbrite listing. Menorah Dec 9 published.
- **West Hills**: MUSYCA Holiday Celebration at Hamakom published (city key Los Angeles).
- **Orange**: Orange Plaza Traditions (optevents.org/treelighting). Confirmed Dec 6 + hours.
- **Whittier**: City of Whittier 2026 Holiday Guide (whittierprcs.org). Parade confirmed.
- **Pasadena**: Pasadena Now (Dec 3, 2026 article). Upper Hastings Ranch confirmed (6–10pm nightly, Dec 5–31).
- **Checked, nothing new for 2026 yet**: Mission Hills / San Fernando, Coto de Caza / Trabuco Canyon, Rose Hills (403), Summerland, Bell Canyon, Temescal Valley, Bermuda Dunes / Thermal / Mecca (Living Nativity only on a Facebook mirror), Oak Hills / Piñon Hills / Lytle Creek, SD backcountry (Alpine venue missing; Boulevard/Jacumba/Mount Laguna none), Indian Wells, La Palma (tree lighting Dec 2 already past), Vandenberg (Dec 2 past), Inglewood (city site blocked), Laguna Niguel (only 2023 page readable).
- **Home-display guides read**: holidaylightsguide.com San Diego (every entry "last confirmed 2025", so nothing sent), KHTS Santa Clarita guide (2025), mommypoppins LA neighborhoods (undated hours), Candy Cane Lane chamber page (says "typically", no 2026 dates).
- **Hospitality**: Alma Rosa (Solvang), PubCrawls.com Newport Beach, Junkyard Oceanside published; Malibu Wines (Tock 403) and Absolution Brewery (no hours) queued for the browser. Temecula wine country is already well covered.

Blocked from the box today (for the browser pass, not proposed for blocked-sites yet): chabadsb.org (Cloudflare 403), rosehills.com 403, pomona.pusd.org 403, exploretock.com 403, cityofinglewood.org, cityoflagunaniguel.org / delmarhighlandstowncenter.com / fortirwin.events (no connection), plus work-order hosts listed in the draft.

## 2026-12-02 (Grok intake)

Focus categories: home-displays (kept because it is still thinnest by far, 159/250), runs (rotated back in; yesterday was home-displays + tree-lighting) and the NYE share. Work order fetched with skip_attempted_days=7 and paged to the end: 309 confirm + 717 photo rows (1,026). I follow-crawled 672 stored URLs.

Parent sources checked:
- **Spring Valley Lake**: SVLA events calendar. Tree lighting and Breakfast with Santa were published (city's first events).
- **Piru**: VC Library + Fillmore HS calendar. The Piru Christmas Parade & Festival was published (first). Rancho Camulos has no Christmas event this year.
- **Lake San Marcos**: Lakehouse Resort / Brickmans pop-up bar published (first).
- **New Cuyama**: Cuyama Buckhorn happenings. Midnight Cowboy NYE published (first). The og image was a logo overlay and was not used.
- **Isla Vista**: IVRPD events + Eventbrite. "Lights, Love & Community" published (first).
- **Mead Valley**: Riverside County Library LibCal feed. DIY Holiday Ornaments published (first). The Mecca and El Cerrito branches had no holiday programs.
- **Searles Valley**: SB County Library tribe feed (Trona branch). December Craft Corner published (first).
- **Somis**: Hagle Tree Farm came back as a duplicate.
- **Indian Wells** (empty again after the Dec 1 tree lighting): city calendar, Miramonte and Renaissance Esmeralda pages had no usable times (queued).
- **Nothing usable**: Mission Canyon (SB Botanic Garden, SB Museum of Natural History), Harmony Grove, Coto de Caza/Trabuco, Glen Ivy/Temescal Valley, La Habra Heights, Avocado Heights, Phelan/Piñon Hills (no 2026 page), San Diego Country Estates (realtor page only), Thermal/Oasis (Posada Dec 19, no time).
- **Unreadable from the box**: Bonsall chamber (SSL fail) and Wild Wonders (old dates). Needles city and Needles Times are behind a bot challenge; the tree lighting and parade are Dec 5 per search (queued). Guadalupe's 2026 parade is reported cancelled (Caltrans work). Oak View Christmas Caravan Dec 13 appears on a social mirror only (queued).
- **Runs**: RunSignup REST radius search (20 ZIPs) + statewide name search, runguides.com SoCal 5K list, funwithkidsinla. 4 runs published (Grinchmas, Road Runner Torrance Ugly Sweater 5K, Red Nose Run, Santa Monica-Venice Christmas Run). Next: NEW YEAR NEW ME 5K Norco (Jan 3).
- **NYE share**: Cuyama Buckhorn, Montage Laguna Beach (via the Visit Laguna Beach NYE story; Surf & Sand and Harvest were already mapped), Punch Bowl Social Rancho Cucamonga and San Juan Capistrano Library Noon Year's Eve were published. Leads not sent: Epic Events Center R&B night (RC), Noble Ace NYE (no address yet), PV's Prime, Opal SB.
- **Hospitality/winery/brewery**: Brickmans, Buckhorn, Montage, Punch Bowl and NOVO Brazil Mission Valley Christmas party (Santa) were published. Fess Parker Fesstivity (Dec 4) is queued because the site is JS-only. Ramona Holiday Wine Trail and Lucas & Lewellen First Night of Christmas were already mapped. Alisal Winterlight is sold out and was skipped.
- **Home displays**: only aggregator and news-list leads (2025/undated), so none were sent. Belardo, Dos Lagos, Auburn Lane and Gemini were already mapped. Tunnels of Joy (Brentwood) is NorCal and was skipped. Upcoming contest maps: Ladera Ranch opens Dec 3, Temecula homes map week of Dec 7, Mission Viejo MVAC winners Dec 11, Buena Park + Covina winners Dec 17, Yorba Linda pending.

Empty cities: 134 → 127 (Spring Valley Lake, Piru, Lake San Marcos, New Cuyama, Isla Vista, Mead Valley, Searles Valley).

## 2026-12-01 (Grok intake)

Focus categories: home-displays (kept because it is still thinnest by far, 156/250) and tree-lighting (rotated in; yesterday was home-displays + runs), plus an NYE share. Work order fetched with skip_attempted_days=7 and paged to the end: 328 confirm rows + 715 photo rows (1,043). I follow-crawled 676 stored URLs.

Parent sources checked:
- **Idyllwild-Pine Cove**: The Rustic Theatre (Santa at the Rustic) and Idyllwild Master Chorale. These are good parent sources for the empty city.
- **Fillmore**: the Fillmore Lions Club Christmas event page; the Fillmore USD page is 403.
- **Guadalupe**: the OLG church page is 403 and the city calendar had nothing usable.
- **Oak View / Piru / Saticoy**: Ventura County Library branch calendars had nothing usable for the holidays.
- **Temecula wine country**: the temeculawines.org event list. I scanned all holiday events; 4 new published (Wiens Santa Soiree, Europa Naughty List Lounge, Europa Snow Day, Raúl Ramírez Fiesta de Navidad). Breakfast with Santa at Europa, Elf-ish, Night in Norway, Very Country Christmas, Parisian NYE, Igloo and the Peltzer rink were already mapped. Jingle & Mingle is members-only and was skipped. Winery addresses come from /winery/<slug>/ pages.
- **Hotel pass (tree lightings)**: Fairmont Miramar, La Valencia, Hotel Hermosa (published); Biltmore LA NYE (published); Carté Hotel / Lily Rooftop (403, queued).
- **NYE**: Zachari Dunes, Hotel Californian, The Saguaro, Crowne Plaza Ventura and Agua Caliente were already mapped. EDR Hotel Palm Springs was skipped (adult resort, not family content).
- **Home displays**: tackylighttour and bigredbulb. Dates there are auto-rolled, so nothing was published from them; 14 home leads are queued for the browser. One display with its own page was published (JZ Light Show, Long Beach). The Mission Viejo MVAC tour PDF is the 2025 edition only; the 2026 winners are expected around Dec 11.
- **Lunar 2027**: no new official pages beyond what is already mapped.
- **Storm Dec 1**: Apple Valley moved to Dec 3 (applied); Twentynine Palms reportedly moved to Dec 15 (news only, queued).

Empty cities: 135 → 133 (Fillmore, Idyllwild-Pine Cove).

## 2026-11-30 (Grok intake)

Focus categories: home-displays and runs (rotated from yesterday's lunar and light-shows), plus an NYE share. The Monday recurring re-check covered all 338 confirm rows (skip_attempted_days=0).

Parent sources checked:
- Work order, all pages: 338 confirm rows and 690 photo rows (1,028 total). I follow-crawled 684 stored URLs.
- RunSignup REST API: 10 SoCal ZIP codes, radius search, Dec 2026 to Jan 2027. Nearly all holiday runs are already mapped.
- yoursocal.com: 5 regional christmas-lights lists. Most are mapped. New: Carols 'Round the Lake (RSM); the Christmas Card Lane golf cart parade is blocked (000).
- tackylighttour.com: Temecula, Menifee and Murrieta pages. Entries are marked "may not be running," so nothing was sent; they are queued as a social sweep.
- thebrownfamilylights.com: start date corrected to Dec 1 and hours updated.
- parks.lacounty.gov Holiday in the Park: 60 parks. 30 published, 27 duplicate (see the to-claude draft), 2 not geocodable, and Steinmetz was already mapped.
- Hospitality and hotel pass: Top of the V at The Viv Hotel, OC Mining Co, Wildest, Firestone Vineyard, San Diego Mission Bay Resort, Santa Ynez Valley wineries (visitsyv 403), Ramona wine trail (already mapped), Lakehouse Resort (already mapped), Terranea (already mapped), JW Marriott Desert Springs (official page not read).
- Markets: Unique Markets Grand Finale, Santa Monica Holiday Art Fair, South Bay Artist Studio (no times, skipped), Sunstone (no date in text, skipped), RMV Ranch Camp market (address rejected).
- Empty-city web searches: La Habra Heights, Mead Valley, Mission Hills, San Fernando, Idyllwild, Fillmore, Guadalupe, Isla Vista, Hidden Hills, Oak View, Lake San Marcos, Silver Lakes, Temescal Valley, Winchester, Nuevo, Romoland, Mecca, Thermal, Rancho Mission Viejo, Coto de Caza, Trabuco Canyon, Walnut Park, Valinda, West Athens, West Carson.

Empty cities: 145 → 135.

## 2026-11-28 (Grok intake)

Focus: home-displays (primary, 155/250, thinnest by far) and runs (secondary, 76/90, still the second thinnest). Every run before Dec 31 also gets an NYE share, plus a hospitality pass.

Results: 30 published (14 hospitality), 0 held, 0 rejected, 3 duplicates. 2 empty cities got their first event: Mentone and Silverado (146 empty → 144). Runs 76 → 77. NYE parties +12 (the 9 OCPL Noon Year's Eve events are type family). Home displays +0: every 2026 list I found was already on the map or came from listing sites without firm dates, so those leads are in the browser queue.

Parent sources checked
- OC Public Libraries LibCal (ocpl.libcal.com/ajax/calendar/list, daily, Nov 28 – Jan 3; 1,053 events). **Silverado filled** (Library of the Canyons, Holiday Gift Bags sewing, Dec 1). Also 9 Noon Year's Eve events (Garden Grove Chapman, Laguna Niguel, Stanton, Cypress, Costa Mesa, Tustin, San Clemente, El Toro, Los Alamitos-Rossmoor) and 4 holiday programs (Ladera Ranch, Laguna Beach, Rancho Santa Margarita, Costa Mesa Celtic Christmas). The Mobile Library visits are routine. Midway City, North Tustin, El Modena, Coto de Caza, Trabuco Canyon, Rancho Mission Viejo and Modjeska have no branch.
- SB County Library tribe API (552 events, Nov 28 – Jan 3). **Mentone filled** (Not-So-Ugly Sweater Party, Dec 19). Needles and Trona (Searles Valley) had only storytimes, crafts and movies.
- RunSignup REST (CA, seasonal, SoCal zips; 68 races). Almost all were already on the map. Added Countdown to the Finish (Long Beach, Dec 27).
- Friends of Chino Hills State Park events: the First Hike of the Year (Jan 1, 9am) was already on the map.
- OC Drop NYE dinners and Christmas Eve dinners guides (2026). Led to official pages: THE RANCH Anaheim (NYE and Christmas Eve), 21 Oceanfront (Christmas Eve) and Orange Hill (NYE, via OpenTable). Others are in the browser queue.
- roamrecs SD NYE guide, Granada LA, Catalina Jazz Club, Harvelle's, Shade Redondo: 10 NYE published earlier in the run.
- Home-display guides: OC Drop lights guide (all listed spots already on the map), sandiegochristmasguide, hiddensandiego (year unclear), asandiegolimo (2026 list, weak source), chulavistaliving (Christmas Circle 2026, Dec 11–26, applied).

Next run
- Contest maps as they post: Big Bear (Dec 1), Ladera Ranch (Dec 3), Santa Maria (Dec 4), Twentynine Palms and Temecula (Dec 7), MVAC (Dec 10–11), Buena Park (Dec 17), Lomita, Laguna Niguel (late Dec).
- SD County Library BiblioCommons for Jamul/Crest/Jacumba; Ventura County Library for Piru/Saticoy/El Rio/Oak View; SB Public Library and Santa Maria for Guadalupe/Casmalia/Sisquoc/Cuyama.
- Lunar (23/25) and light-shows (37/40) are close to their minimums. They'd make a good secondary focus tomorrow.

## 2026-11-27

- Focus: **runs** (primary, 60/90 at start; 18 christmas trot rows published, about 78/90 now). Secondary: **light-shows** (37/40; no new qualifying shows found). NYE share: 4 venue NYE parties, 4 New Year runs, 3 Noon Year's Eve library events. Yesterday's focus was home-displays and lunar.
- Empty cities: first events for Lawndale, El Monte, South El Monte and Bonita. 145 of 149 remain.
- Parent sources checked:
  - SD County Library BiblioCommons (Crest, Jacumba: nothing seasonal)
  - LA County Library Communico, Nov 28–Jan 2
  - Ventura County Library feed (Piru, Saticoy, El Rio, Oak View: nothing seasonal)
  - Riverside County Library libcal, Nov 28–Jan 1, daily=true (Mecca, Nuevo, Mead Valley, El Cerrito: nothing seasonal)
  - SB County Parks tribe API (Calico and Guasti are already on the map)
  - City of Gardena Rec & Parks Commission agenda (Nov 9, 2026)
- Run sources: RunSignup REST (state=CA, Dec 1–Jan 10 seasonal names), the A Better World Running calendar and Eventbrite JSON-LD. runningintheusa.com is now blocked (Cloudflare).
- Home-display maps expected: Ladera Ranch Dec 3, Temecula week of Dec 7, Twentynine Palms Dec 7, Mission Viejo winners Dec 11.
- Lunar: all known 2027 festivals are already on the map. Next pass: temple and mall festivals via the social sweep.

## 2026-11-25

Grok re-run after the intake key was rotated.

Work order fetched with `skip_attempted_days=7` (offsets 0 and 500): 366 to confirm + 616 without a photo = 982 rows.

Focus categories: **light-shows** (37/40, LOW) and **lunar** (22/25, LOW), with Thanksgiving Day items first.
- **Hospitality pass (Thanksgiving):** 6 published: Balboa Bay Resort, Tangerine Room at The Westin Anaheim, Pelican Hill (Mar Vista), Brass Bear (Santa Barbara), Ox & Ocean at Zachari Dunes (Oxnard), Boathouse on the Bay (Long Beach). Plus The Midnight Mission's community Thanksgiving (Skid Row). Fairmont Grand Del Mar was already on the map. Orange Hill (Orange) and Hyatt Regency Huntington Beach (Tock) are 403 from the box, so they're queued.
- **Malls:** Manhattan Village tree lighting (Nov 27), Montclair Place (pet photos with Santa, gingerbread event, sensory Santa), Mountain Grove/Citrus Plaza Holly Jolly Holiday Fest (Redlands).
- **Parks & rec / libraries (parent sources):** City of Artesia special-events pages (Community Holiday Party), Upland special events (Breakfast With Santa), San Bernardino city calendar (Feldheym Library Santa visit), Chino Hills calendar (tree lighting confirmed), Riverside Festival of Lights page (Santa's House; Candy Lane has no hours yet).
- **Light shows:** Santa Barbara Trolley of Lights (light tour) published. Checked against the map and already there: Tanaka Farms Hikari, Sherman Gardens Merry & Bright, Six Flags Holiday in the Park, Solvang Julefest shows, Moorpark Wild Lights, Thoroughbred St.
- **Lunar:** Alhambra hours corrected (8am–5pm, chamber page). San Diego Tết 2027 (Feb 12–14, NTC Park) is queued because the site is script-only with no hours. The UVSA Tết page still shows 2026 dates.
- **Empty cities:** 0 new. None of today's sources covered an empty city.
- Next run: OC Public Libraries (libraries.oc.gov/events) for OC unincorporated places (carried over), and the 2026 home-decorating contest winner lists as they post (MVAC Dec 11, Rossmoor, Glendale, Arcadia).

## 2026-11-24

Grok catch-up run; the Nov 23 and Nov 24 scheduled runs were missed.

Monday recurring-event re-check done today: work order fetched with `skip_attempted_days=0` and paged (offset 0 and 500): 372 to confirm + 584 without a photo = 956 rows.

Focus categories: **runs** (84/90 → met) and **polar-dips** (6/8 → met), plus Thanksgiving-week items first (Nov 26–29).
- **RunSignup public race API** (new parent source): 23 races published: 4 Thanksgiving-morning trots/walks (College of the Canyons in Santa Clarita, Fleet Feet and Running of the Turkeys in San Diego, Kindness Matters Walk in Fullerton), 17 December Santa/jingle runs (LA, San Diego, Long Beach, Santa Monica, Chino, Beaumont, Goleta, Newbury Park, Palmdale, Escondido, Venice) and 2 New Year's runs (SBRA Resolution Run on Jan 1 in Santa Barbara; Griffith Park Resolution Run on Jan 3).
- **Hospitality pass:** 4 Thanksgiving meals published (Terranea, Four Seasons Los Angeles/Culina, South Coast Winery, Desert Willow's Terrace) and 1 Black Friday-weekend tree lighting (Dos Lagos, Corona). Casino NYE rows (Pala, Agua Caliente Cathedral City) are rejected by the intake filter; see to-claude.
- **Lunar:** Irvine Lunar New Year Parade corrected to Feb 6, 2027, 11am (aamuseumgp.org). Rancho Cucamonga Lunar Festival confirmed, Jan 16–17, 11am–8pm (calfestival.com).
- **California State Parks events layer:** re-checked. No 2027 First Day Hike rows yet. Bolsa Chica "Christmas at the Beach" was already on the map.
- **Empty cities:** 153 before and after. Tried: Pala (NYE rejected by filter), Cabazon (Morongo NYE, 403), Camp Pendleton Mainside/South (MCCS site 403), El Monte, South El Monte and Lawndale (no 2026 holiday pages found). All are queued for the browser pass.
- Next run: OC Public Libraries (libraries.oc.gov/events) for OC unincorporated places; Camp Pendleton results from the browser pass.

## 2026-11-22

Parent sources checked for small and unincorporated places (new since the Nov 21 section):
- **Riverside County Library LibCal** (rivlib.libcal.com; 398 events, Nov 22–Jan 10): **Anza** filled (Salt Dough Ornaments at Anza Library, Dec 3). Branches in other empty Riverside County places had nothing seasonal yet.
- **San Diego County Library BiblioCommons events** (sdcl.bibliocommons.com; 1,843 events): **Descanso** filled (Santa Claus Visit, Dec 19). I also published 9 more branch events: Lakeside, Valley Center, Vista ×2, Poway, Casa de Oro, Rancho Santa Fe, Santee, 4S Ranch and El Cajon.
- **California State Parks public events and First Day Hikes ArcGIS layers** (the data behind events.parks.ca.gov): published the Anza-Borrego First Day Hike (Borrego Springs). The Old Town Las Posadas date matched. The First Day Hikes layer has no 2027 rows yet.
- **Whitewater Preserve / Mission Creek** New Year's Day hike: **Whitewater** filled.
- **Visit Catalina Island events**: published Avalon Grille Thanksgiving. Two Harbors' Harbor Reef buffet was rejected because the address didn't geocode.
- **temeculawines.org events**: published the Europa Village NYE.
- Aggregator lists used only as leads (each row was sent from its own page): teamtitleguy turkey trots, funwithkidsinla trains, culturaldaily Nutcracker list, yoursocal and sandispots light guides.
- Still pending: Camp Pendleton city key (already filed in 2026-11-21-run-follow-ups.md), Needles, Guadalupe, Piru, Isla Vista, Coto de Caza, Trabuco Canyon, North Tustin, Valinda, Walnut Park.
- OC Public Libraries moved to libraries.oc.gov/events. I haven't swept it yet; it's next run's parent source for OC unincorporated places.

Empty cities: 155 → 152 (Anza, Descanso and Whitewater filled). Anza was empty again this morning because its earlier event had passed.

## 2026-11-21

Empty cities: 154 → 150 (Signal Hill, Meiners Oaks, Lynwood, Elfin Forest filled).

Parent sources checked for small/unincorporated places:
- Ventura County Library calendar (keyword sweep): **Meiners Oaks** found (Winter Break Crafts & Games, published). Saticoy, Oak View, Piru and El Rio branches: nothing seasonal posted yet.
- LA County Library Communico feed (45 days): **Lynwood** found (Winter Solstice Canvas Art, published); Sunkist Library (La Puente) Noon Year's Eve published. Other LACL branches in empty cities (Walnut Park, Valinda, etc.) had nothing seasonal.
- San Diego County Parks tockify calendar: nothing new beyond existing rows.
- Isla Vista Rec & Park District: 2026 holiday lighting date TBD (queued for browser).
- Santa Maria Public Library, Guadalupe and Cuyama branches: nothing found.
- Signal Hill city calendar: **Signal Hill** found (Santa's Workshop at Signal Hill Public Library, published).
- Lynwood city calendar: December empty; Candy Cane Lane parade has an entry application only.
- Elfin Forest Recreational Reserve (Olivenhain MWD): **Elfin Forest** found (New Year's Day guided hike, published).
- parks.ca.gov park pages (Cuyamaca, Anza-Borrego, Bolsa Chica, Torrey Pines, Los Encinos): titles and dates only; details are in the JS events app (queued).
- La Habra Heights and Rolling Hills calendar URLs return 404; Bradbury home page shows no events.
- Temecula home-display map: publishes the week of Dec 7; check on the next run after that.

## 2026-11-20

New events: 11 published, 0 held, 0 duplicate, 2 rejected (Pechanga NYE x2 on promogogo, "does not look like a community event listing").
Empty cities filled: Anza, Lakeland Village, Muscoy. Empty cities: 156 → 153.
Focus categories: nye-parties 48 → 55/60; home-displays 155/250 (no change); light-shows 36 → 37/40 (Harbor Glow).
Updates: 6 confirms applied (4 with corrections), 4 photos applied, 1 cancellation held (Andaz).

Parent sources checked today:
- **SB County Library** tribe REST API (612 events, 13 pages): found Muscoy (Wee Winter Workout). Needles and Trona branches had no holiday programs.
- **Riverside County Library** LibCal (rivlib): found Anza (Turkey Trot & Tales) and Lakeland Village (Candy Cane Slime). Nothing seasonal at Cabazon, El Cerrito, French Valley, Highgrove, Mead Valley, Mecca, Valle Vista, Woodcrest, or Nuview/Nuevo.
- **LA County Library** (Charter Oak, Wiseburn): nothing seasonal.
- **Home-display listing sites** (bigredbulb, tackylighttour, holidaylightsguide): only auto-rolled or "last confirmed 2025" data, so I didn't use any. 2026 confirmation has to come from each display's own social page (they're in the browser queue).
- **NYE hospitality**: Eventbrite JSON-LD for hotels and bars in LA, OC, Ventura, and SD; venue pages for SET Newport, Surf & Sand, Crown & Anchor, Hotel del (no time), South Coast Winery (stale "2026" copy), Punch Bowl Social (stale), Boathouse on the Bay and The Ranch LB (no times), Mission Inn (no 2026 NYE).

## 2026-11-19

### Parent sources checked today
- LA County Library (LibNet eeventcaldata JSON plus JSON-LD): Nov 19-Dec 31 swept. Filled Alondra Park, Willowbrook, West Whittier-Los Nietos, Westmont, Littlerock.
- SD County Library (BiblioCommons gateway, 21 pages): filled Rancho San Diego.
- OC Public Libraries and Riverside Public Library (LibCal): filled Laguna Woods, Foothill Ranch and Home Gardens.
- SB County Special Districts (tribe REST): filled Bloomington (Ayala Park).
- Desert Recreation District (ActiveNet): 4 events found, all in non-empty cities; queued as leads to confirm.
- SD County Parks (tockify): 7 published, filling Potrero, Spring Valley and Santa Ysabel.
- State Parks First Day Hikes (parks.ca.gov): JS-only pages, queued for the browser.
- Temecula Valley Winegrowers events: the NYE events already on the map.
- runsignup: published 2 New Year's Day runs and 1 Turkey Trot.
- Chabad sites (menorah): Orange published; North Park and Crescenta Valley queued.
- Church and school-district calendars: Piru parade found only on the Fillmore HS calendar (queued).

### Not yet tried or unusable from the server
- Ventura County Library (JS calendar)
- Imperial Valley parks (JS)
- piru-ca.org
- OC Parks events (parks.oc.gov/events has no event links in its HTML; JS)
- LA County Parks (parks.lacounty.gov, non-200)

### Focus today
polar-dips and lunar, plus NYE share.

## Coverage update — 2026-11-18 (Grok sweep)

Empty cities: 183 at start → 171 after (work order re-fetch, 2026-11-18).
First events added in: Highland, Thousand Palms, Morongo Valley, Lake Los Angeles, Acton, South Whittier, Florence-Graham, View Park-Windsor Hills, San Diego Country Estates, East Rancho Dominguez, Cudahy, Lennox.

Thin categories (start → after): concerts-choirs 37→42 /60 (focus); home-displays 155→155 /250 (focus, none found with 2026 dates + public addresses);
thanksgiving 25→30+ /30 (no longer LOW); santa 77→80+ /80 (no longer LOW); nye-parties 41→48 /60; nye-fireworks 12→13 /15;
ballet-theater 37→39 /40; trains 13→14 /15; light-shows 36, menorah 21, posada-kwanzaa 10, lunar 21, polar-dips 4 unchanged.

Parent sources checked today:
- LA County Library events feed (visit.lacountylibrary.org eeventcaldata JSON + event-page JSON-LD for addresses) — 8 empty-city firsts.
- Hotel/resort holiday pages (Catamaran, Bahia, Langham Huntington, Indian Wells Resort, San Vicente Resort) for Thanksgiving.
- Church event calendars (Calvary Chapel North Long Beach, Calvary Chapel Echo Park, Chatsworth Foursquare) for Thanksgiving dinners.
- College/chorus sites (Westmont, APU, Biola, GMCLA, PSGMC) for concerts.
- City sites: paramountcity.gov, cityoflapalma.org, Riviera Village, visitdelmarvillage, cardiff101.com.
- Other county library LibNet hosts (OC, Riverside, SB, SD, Ventura) do not exist (302); try their own calendars (LibCal for Riverside) next.

Suggested watchlist additions: Westmont music calendar; Plaza Theatre Palm Springs; Victoria Gardens events; Riviera Village; visitdelmarvillage.com; cardiff101.com events; paramountcity.gov events.

Browser pass (same day, after the run): +13 events. Concerts-choirs +7 (Redlands x2, Laguna Beach, Temecula, Oceanside, Costa Mesa, Escondido); posada +1 (Santa Fe Springs); menorah +1 (Carlsbad); thanksgiving +1 (Catamaran, San Diego); santa +1 (Cardiff Kringle Mingle); light displays +2 (Pine Valley Camp Christmas, Palmdale Sparkle on the Square). Pine Valley was an empty city; it now has its first event.

## Coverage update — 2026-11-17 (Grok sweep)

Empty cities: 195 at start → 186 after (work order re-fetch, 2026-11-17).

First events added in: Maywood, East Los Angeles, Rowland Heights, Oak Glen, La Crescenta (separate key "La Crescenta-Montrose" still empty), Port Hueneme, Azusa, Pepperdine University, Big Bear City.

Thin categories (start → after):

- posada-kwanzaa 6→9 /12
- polar-dips 3→4 /8
- nye-parties 36→41 /60
- nye-fireworks 11→12 /15
- menorah 20→21 /25
- santa 74→75 /80
- thanksgiving 24→25 /30
- concerts-choirs 35→37 /60
- ballet-theater 35→37 /40
- home-displays 155→155 /250 (none added)
- lunar 21, light-shows 36, trains 13 unchanged

Parent sources checked today:

- LA County Library events feed (visit.lacountylibrary.org eeventcaldata JSON) — good for unincorporated LA communities (East LA, La Crescenta, Lomita, Rowland Heights).
- enjoyorangecounty.com 2026 OC holiday guide (?p=658) — used for 13 OC confirmations.
- seecalifornia.com Christmas tree ceremonies pages (Azusa, Big Bear City, SE LA).
- yoursocal winter-holidays / new-years-eve lists.
- parks.ca.gov First Day Hikes (still the 2026 page; 2027 list not up yet).
- riversideca.events (City of Riverside calendar) — Breakfast with Santa x4 already on map.
- City sites: ci.port-hueneme.ca.us, arts.pepperdine.edu, bowers.org, lasfotosproject.org.

Not yet tried: Riverside County Library (LibCal), San Diego County Library calendar (Casa de Oro branch had only a "Santa Stories" storytime).

Suggested watchlist additions: visit.lacountylibrary.org feed; Los Rios Rancho (Oak Glen); Lake Arrowhead Resort; Zachari Dunes (Oxnard); Bowers Museum festivals; Pepperdine arts calendar; seecalifornia tree-ceremony index.

## Dec 18, 2026 (Grok's note)
- **California State Parks First Day Hikes** (`parks.ca.gov/firstdayhikes`; the data behind events.parks.ca.gov, ArcGIS layer `CSP_Events_v1.2_Public`, filter `event_dateName='First Day Hike'`): a yearly New Year's Day source with date, time range, meeting address, price and status. Most 2027 SoCal hikes were on the map before the Dec 18 run.

## Dec 25, 2026 (Grok's intake run)
- **Published live:** 193 new events (125 morning sweep + 24 Firecrawl/X continuation + 18 Burbank guide + 2 Burbank winners + 8 Lomita homes + 8 Molloy's/SD homes + 3 web/Firecrawl follow-ups + 5 chunk 4 FB/official follow-ups).
- **Live updates applied:** 18 (13 morning photo updates [1 Pendry `.webp` rejected] + `rumorosa-nye-dinner-2026` photo + `grok-redneck-rodeo-at-perqs-h-988ab4` `$40 cover` + `grok-5th-annual-polar-plunge-8ca92f` price/hours + `grok-2027-tet-party-at-diamon-b163dd` price/hours + `grok-new-year-s-eve-with-the-17b11a` hours).
- **Empty cities:** 300 → 296 (filled `Duarte`, `Irwindale`, `San Antonio Heights`, `West Whittier-Los Nietos`).
- **Remaining work-order queue:** `events_to_confirm_total: 90`, `events_without_photo_total: 766`.
- **Browser pass:** All 4 chunks completed cleanly (no login walls).
- **Handoff note:** `docs/handoff/to-claude/2026-12-25-intake.md` (4 false duplicate matches at shared addresses, `ccl-es` ended Dec 23, `rumorosasd.com` works via Firecrawl `proxy: "auto"`, street numbers for `corona-home-gingerbread-candy-cane-lane` and `grok-ho-ho-highland-96db4c`, geocoder/city-key notes).

## Dec 26, 2026 (Grok's intake run)
- **Published live:** 20 new events (13 morning sweep + 2 browser pass [Newport Fun Tours Christmas Lights Boat Rental, Laguna Hills NYE Open Stage Jam] + 5 Firecrawl follow-ups [4 Indian Wells NYE events + Dia de los Reyes at Olvera Street]), with 17 photos linked on new events.
- **Live updates applied:** 75 (70 morning photo updates + 3 follow-up photo updates [Flo Rida NYE, Four Seasons LA NYE, Camp Pendleton Polar Bear Plunge] + 2 price updates [Electric Garden NYE, Newport Fun Tours]).
- **Empty cities:** 298 → 294 (filled `Indian Wells`, `Laguna Hills`, `Placentia`, `Salton City`).
- **Focus categories:** `posada-kwanzaa` cleared minimum (11/12 → 15/12, +1 Olvera Street Three Kings Day); `parade` 12→13/60; `tours-rides` 32→34/40.
- **Remaining work-order queue:** `events_to_confirm_total: 86`, `events_without_photo_total: 682`.
- **Browser pass:** All 3 chunks completed cleanly (0 login walls).
- **Handoff note:** `docs/handoff/to-claude/2026-12-26-intake.md` (non-returning 2026 events, superseded 2025 contest homes, 2 dead URLs, 1 false duplicate match at Renaissance Esmeralda, and browser pass notes).

## Dec 27, 2026 (Grok's intake run)
- **Published live:** 9 new events (7 morning sweep + 2 browser pass [New Year's Eve Dinner at Isabella's Trattoria in Yucaipa, Ronda Ray Live on New Year's Day at Red Engine Brewing in Fillmore]).
- **Live photo updates applied:** 14 (4 morning [Yeti's Snow Play, Tangerine Room NYE prix fixe, Dark Star Cellars, Eberle Winery] + 10 browser/follow-up [AACCLB Kwanzaa, Pennypickle's Workshop, Laguna Niguel Library, Santa Monica Pier polar plunge, Diamond Seafood Palace 3, Flower Street 2027, El Monte Lunar New Year, Not Just A Valentine, San Gabriel Lantern Festival, voco Laguna Hills open stage jam]).
- **Empty cities:** 298 at the start of Dec 27 → 290. Dec 26 ended at 294; overnight, Anza, Fontana, La Quinta, and Laguna Woods lost their only upcoming event when it ended Dec 26. Morning filled Gardena, La Quinta, Laguna Woods, Sierra Madre, Temple City, and Walnut (292). The browser pass then filled Yucaipa and Fillmore.
- **Remaining work-order queue:** `events_to_confirm_total: 72`, `events_without_photo_total: 655`.
- **Browser pass:** All 5 chunks completed. Tapley walk-through nativity is back at 43125 Corte Almonte per 2026 social posts, with no 2026 dates or hours, so it stays listed.
- **Handoff note:** `docs/handoff/to-claude/2026-12-27-intake.md` (stale Laguna Niguel LibCal URL `event/17926828`, current listing `event/18157976`).

## Dec 28, 2026 (Grok's intake run)
- **Published live:** 33 new events (30 morning sweep + 3 browser pass [New Year's Eve Party with Fast Times and Decadent Decades at The Canyon Club in Agoura Hills, New Year's Eve Bash at The Barkley in South Pasadena, Midnight in Gold: New Year's Eve at Marni's in Seal Beach]). 2 morning dry-run duplicates were not sent live (THE RANCH Saloon country countdown, Mesa Costa Mesa).
- **Live photo updates applied:** 12 (7 morning [Canyon Lake Lodge NYE Masquerade Ball, Library Lights NYE Kids Rave, A Sweet Tradition Rosca de Reyes, Bob Baker's Nutcracker at Sierra Madre Playhouse, NYE Midnight With The Mob at Shade Hotel Manhattan Beach, NYE Noche Bohéme at Shade Redondo Beach, Serial After Dark at Serial Wines] + 5 browser/follow-up [Bainbridge Avenue Lights, Sutherland Drive Jurassic Christmas, Bacchus Kitchen NYE, Buscador & Amato Holiday Lights, Ronda Ray Live on New Year's Day at Red Engine Brewing]).
- **Empty cities:** 291 → 291. None of today's new rows were in cities_without_events.
- **Remaining work-order queue:** `events_to_confirm_total: 73`, `events_without_photo_total: 671`.
- **Browser pass:** Tapley walk-through nativity stays listed. Skipped duplicates Azur Beverly Hills NYE and THE RANCH Saloon Classic Country Countdown, and two Nextdoor New Year's Day events whose public pages redact the place to the city only.
- **Handoff note:** `docs/handoff/to-claude/2026-12-28-intake.md` (four dead or stale URLs: Ladera Life contest 602, two Mission Viejo Macaroni Kid preview-host links, and the Bacchus Kitchen NYE page).

## Dec 29, 2026 (Grok's intake run)
- **Published live:** 49 new events (32 morning sweep + 2 fixed address rejections [Hard Rock Casino Tejon NYE drone show under Mettler, SteelCraft Garden Grove Lunar New Year Festival] + 15 browser pass). 1 morning dry-run duplicate was not sent.
- **Browser-pass events:** King Harbor NYE fireworks (Redondo Beach), Cassidy Bridge NYE sunset toast (Oceanside), Dailys Sports Grill NYE (Rancho Santa Margarita), Crush & Brew NYE (Temecula), RC's Watering Hole NYE (Foothill Ranch), Noon Year's Eve at Mission Viejo Library, Bommer Blitz New Year's Day ride (Irvine), First Day Hike at Ocotillo Wells SVRA (Borrego Springs), Los Flores Ranch Park New Year's Day hikes (Santa Maria), Santa's Village at Irvine Park Railroad (Orange), San Diego-North County Lunar New Year Festival (Oceanside), Northridge Island Fair Lunar New Year (Los Angeles), Placerita Canyon Lunar New Year (Newhall), Mission Valley Library Lunar New Year and Linda Vista Library Lion Dance (San Diego).
- **Photos applied:** 48 (20 morning + 16 non-social follow-up + 11 on browser-pass events + 1 Quechan venue photo).
- **Home displays added:** 3 (2391 Santa Rosa Ave Altadena, 5439 Brunswick Ave San Diego, 9435 Saint Andrews Dr Santee).
- **Empty cities:** 296 → 292. First events: Fontana, Winterhaven, Mettler, Newhall.
- **Remaining work-order queue:** `events_to_confirm_total: 73`, about 657 without photos.
- **Notes:** the morning "stale" `/api/events` was 60–120s caching. The Dana Point Candy Cane Lanes page is live (curl 403 only, Firecrawl loads it); its 15 homes have no official per-home photos.
- **Handoff note:** `docs/handoff/to-claude/2026-12-29-intake.md` (Hard Rock Tejon display address; optional Checker'd Past at Sidewinders add).

## Dec 30, 2026 (Grok's intake run)
- **Published live:** 50 new events (30 morning sweep + 12 browser pass + 8 Barstow Season to Sparkle contest homes). 0 held, 0 duplicate, 0 rejected.
- **Focus:** thin_categories was empty before and after. Prioritized New Year's Eve, New Year's Day and January first-day hikes, plus Lunar New Year. The morning sweep added 19 New Year's events, 2 Lunar New Year events and 9 home displays.
- **Morning sweep:** 30 new events, 0 held, 0 duplicate, 0 rejected. All 30 verified live and in `/api/events`.
- **Cities with newly published morning events:** Apple Valley, Bakersfield (3), Calabasas, Camarillo, Fontana, Fullerton, Huntington Beach, Los Angeles (3), Menifee (2), Murrieta, Oceanside, Ontario, Orange, Pomona, Redlands, San Diego, Santa Barbara (2), Santa Monica, Santa Ynez, Torrance, Ventura (4).
- **Home displays added:** 18. 9 from Tacky Light Tour's 2026 list: 1138 W Cherry Dr, Orange, CA 92868; 15681 Britney Dr, Fontana, CA 92336; 1601 N Mountain View, Fullerton, CA 92831; 22117 Ellinwood Drive, Torrance, CA 90503; 23775 Pepperleaf Street, Murrieta, CA 92562; 29550 Yarmouth Ct, Menifee, CA 92584; 426 MacKay Ave, Ventura, CA 93004; 1590 Boulder Creek Road, Oceanside, CA 92056; 29095 Blue Moon Drive, Menifee, CA 92584. 1 from the browser pass: Cornflower Court Light and Music Show, Fontana. 8 from the Barstow contest (below).
- **Empty and few-event cities checked through listing calendars:** Acton, Adelanto, Apple Valley, Artesia, Arvin, Azusa, Baldwin Park, Banning, Barstow, Beaumont, Bell Gardens, Big Bear City, Brawley, Buellton, Calexico, California City, Camarillo, Carpinteria, Cerritos, Chino, Colton, Compton, Covina, Delano, Desert Hot Springs, Diamond Bar, Duarte, East Los Angeles, El Centro, El Segundo, Guadalupe, Holtville, La Verne, Los Alamitos, Lynwood.
- **Parent sources checked:** County library calendars for San Bernardino County, Ventura County, San Diego County, Orange County Public Libraries and Riverside County; additional searches for LA County Library and Imperial County. County parks and government sources successfully read: LA County Parks, OC Parks, Riverside County Parks, San Bernardino County Parks, Ventura County Parks, Imperial County, SLO County. Helendale school district calendar. Searches also covered unincorporated communities in Riverside, Orange and Kern counties, and Orange County community centers.
- **Other sources successfully read:** Bakersfield Recreation, First Day Hikes, NPS Joshua Tree, NPS Death Valley, NPS Santa Monica, NPS Channel Islands, NPS Cabrillo, Temecula wines, Santa Ynez Valley, Los Olivos, Ramona Valley Vineyard, Stone Brewing, Beachwood, Firestone Walker, Ciders from The Bruery, LA Zoo, OC Fair, Del Mar, Westfield UTC, Imperial Valley Mall, Underwood Family Farms, Peabody, Pechanga, Morongo, Imperial Valley, City of Azusa, City of Banning, City of Barstow, City of Beaumont, Adelanto, Buellton, ArcGIS, ArcGIS Christmas, Ladera Life, Temecula holidays, Pacific Beach, Kern fair, Calexico recreation.
- **Unavailable or unsuccessful sources:** Kern County Parks and Recreation (403, Firecrawl failed), Imperial County Free Library (0, Firecrawl failed), Pure Project (0, Firecrawl failed), San Diego Zoo (404), South Coast Plaza (404), Victoria Gardens (0, Firecrawl failed), Tanaka Farms (403, Firecrawl failed), Chumash (404), Sycuan (404), Visit El Centro (0, Firecrawl failed), City of Cerritos (404), City of Colton (0, Firecrawl failed). LA County Library feed returned an error again.
- **Work order:** 728 rows across 2 pages (73 confirm, 655 photo), skip_attempted_days=7. Morning: 0 confirmed, 0 corrected, 2 photos added, 4 held (4 storm cancellations awaiting the owner), 0 rejected, 73 still waiting on a 2026 page with full details.
- **Browser pass:** All 3 chunks completed (city and venue pages plus Facebook and Nextdoor sweeps). 13 candidates; 12 published live and verified, 0 held, 0 duplicate, 0 rejected. Not submitted: New Year's Eve Celebration at Hangar 24 Orange County (Irvine), because no actual time is listed.
- **Browser-pass events:** Servicio Especial de Fin de Año at Iglesia La Luz del Mundo (El Centro), A Smokin' Rock & Rollin' New Years Eve at Elks Lodge (Garden Grove), New Year's Eve 2027 at Chill Bar (Palm Springs), New Year's Eve New Wave Bash with Strangelove at Gaslamp Long Beach, Rockin' New Year's Eve Party at My Gym Yorba Linda, New Year's Brunch at Mesa Verde (Costa Mesa), New Years Reset Brunch at Fuego, The Maya Long Beach, New Year Free Breakfast at The Crest (Long Beach), Cornflower Court Light and Music Show (Fontana), Asian Garden Flower Festival 2027 (Westminster), Lunar New Year Banquet 2027 at Emerald Chinese Cuisine (San Diego), New Year's Eve at Santa Ana Elks Lodge #794 (Santa Ana).
- **Barstow lead:** The City of Barstow's Season to Sparkle Decorating Contest is a citywide holiday-lights tour, Dec 21, 2026 – Jan 3, 2027, 6–9 PM. The city's voting ballot and suggested route map (linked from the city's contest posts) publish 8 entry addresses. All 8 were published as home displays (christmas, drive), 6pm–9pm, Dec 21, 2026 – Jan 3, 2027: 921 Las Amigas Dr, 944 E Virginia Way, 1209 Piute St, 332 Broadway Ave, 1604 Forane St, 1801 Rimrock Rd Apt R13, 761 Rimrock Rd, 1351 Agarita Ave. None was already on the map.
- **Follow-ups:** Live updates applied and verified: Happy Noon Year at Kidspace Children's Museum moved to Jan 3, 2027, 10am–5pm; Surf City Splash moved to Jan 2, 2027 (name still says New Year's Day; rename requested); Dream Glow Festival end extended from Dec 30, 2026 to Jan 2, 2027. Bacara duplicate identified (keep `grok-bubbles-bourbon-midnight-6f049f`, remove `grok-nye-bubbles-bourbon-midn-03de14`). The Dana Point Candy Cane Lanes page loads through Firecrawl, so it is not a dead source.
- **Photos linked:** 26 (7 morning + 13 non-social follow-up + 6 on browser-pass events), all verified. 6 Buena Park contest homes were left without photos because buenapark.com robots.txt disallows the site.
- **Cancellations held for the owner:** 8 storm cancellations: `temecula-grape-drop`, `grand-park-nyela`, `mdr-nye-fireworks`, `catalina-casino-nye`, `grok-carlin-soule-memorial-po-3e5f10` (Cayucos dip cancelled, dry-land party on), `grok-avila-beach-polar-bear-p-4d94e4`, `sb-polar-dip-2027` (makeup Mar 21, 2027), `grok-guided-new-year-s-day-hi-255d59` (Santa Maria Times). The Rose Parade weather decision is still pending.
- **Empty cities:** 297 → 295. Dec 29 ended at 292; overnight, Adelanto, East Rancho Dominguez, Needles, Norco and Oak View lost their only upcoming event when it ended Dec 29 (297). First events today: El Centro (browser pass) and Barstow (contest homes).
- **Current feed:** `/api/events` lists 1,910 events.
- **Remaining work-order queue:** `events_to_confirm_total: 73`, `events_without_photo_total: 685`.
- **Handoff note:** `docs/handoff/to-claude/2026-12-30-intake.md` (Bacara duplicate, Surf City Splash rename, 8 held storm cancellations, pending Rose Parade decision).

## Dec 31, 2026 (Grok's intake run)
- **Published live:** 55 new events (16 morning sweep + 13 non-social follow-up + 26 browser pass: 15 in chunk 1, 6 in chunk 2, 5 in chunk 3). New events: 0 held, 0 duplicate, 0 rejected live. All 55 verified live in `/api/events`.
- **Day totals:** 55 new events; 38 photos linked; 4 date/hours corrections applied to 3 events; 2 cancellations held for the owner; 0 confirmations; 0 rejected live.
- **Focus:** thin_categories was empty before and after. Prioritized New Year's Eve today and January 1 events, followed by Lunar New Year and holiday lights still running in January. The morning sweep added 10 New Year's events, 2 Lunar New Year events, 2 remaining Christmas events and 2 Valentine's events.
- **Morning sweep:** 16 new events, 0 held, 0 duplicate, 0 rejected. All 16 verified live and in `/api/events`.
- **Cities with newly published morning events:** Burbank (2), Eastvale, Idyllwild-Pine Cove, Long Beach, Los Angeles (4), Riverside, San Diego (2), San Luis Obispo, Santa Barbara, Santa Monica, Solvang.
- **All cities with newly published events:** Arcadia, Bakersfield (2), Burbank (2), Cardiff, Carlsbad, Carpinteria, Cerritos, Costa Mesa, Eastvale, Hawthorne, Huntington Park (2), Idyllwild-Pine Cove, Irvine (2), La Jolla, Long Beach (2), Los Angeles (5), Lynwood, Malibu, Mission Viejo, Norco, Palm Springs (2), Palmdale, Rancho Cucamonga, Rialto, Riverside, San Bernardino (3), San Diego (6), San Gabriel, San Luis Obispo (2), Santa Barbara, Santa Monica, Solana Beach, Solvang, Summerland, Temecula, Vista (2).
- **Home displays added:** 0. Checked Tacky Light Tour, Yorba Linda and Cypress city maps, Ladera Life, ArcGIS, San Diego and Los Angeles light guides, and California Christmas Lights. Found displays were already mapped, ended, or lacked clear current details.
- **Successfully read discovery sources and city calendars:** Huntington Park, Maywood, LA County Parks, OC Parks, Riverside County Parks, San Bernardino County Parks, Ventura County Parks, Imperial County, SLO County, Bell, Cudahy, Bakersfield Recreation, First Day Hikes, NPS Joshua Tree, NPS Death Valley, NPS Santa Monica, NPS Channel Islands, NPS Cabrillo, Agua Dulce, Lynwood, Hawaiian Gardens, Temecula wines, Santa Ynez Valley, Los Olivos, Ramona Valley Vineyard, Stone Brewing, Beachwood, Firestone Walker, Artesia, La Verne, Los Alamitos, Ciders from The Bruery, LA Zoo, OC Fair, Del Mar, Westfield UTC, Baldwin Park, La Palma, Rialto, Imperial Valley Mall, Underwood Family Farms, Peabody, Pechanga, Morongo, Big Bear City, Grand Terrace, Loma Linda, Imperial Valley, City of Azusa, City of Banning, City of Colton, City of Barstow, City of Beaumont, Buttonwillow, Needles, Norco, Adelanto, Buellton, ArcGIS, ArcGIS Christmas, Ladera Life, Temecula holidays, Pacific Beach, Kern fair, Cabazon, Idyllwild-Pine Cove, Kernville, Calexico recreation, Pasadena Rose, Pasadena NYE, Pasadena Jan 1, Santa Barbara County Parks, Kern County calendar, Cambria, SD Unified, Pasadena USD, Idyllwild chamber, Paso Robles, Idyllwild, Templeton, Brawley, Signal Hill.
- **Parent sources:** county parks for Los Angeles, Orange, Riverside, San Bernardino, Ventura and Santa Barbara counties and California State Parks; libraries for Riverside, Orange, San Diego, San Bernardino, Ventura and Kern counties, plus LA County, Santa Barbara, San Luis Obispo and Maywood; Kern Valley Unified, Hemet Unified, San Diego Unified and Pasadena Unified school districts; Idyllwild and Loma Linda chambers. Regional calendars also turned up church and mission events in Burbank and Solvang.
- **Hospitality:** Temecula, Santa Ynez Valley, Los Olivos, Malibu (Cielo Farms), Ramona, Paso Robles, breweries, The Bruery ciders, hotels and casinos.
- **Failed on direct fetch and Firecrawl:** https://www.idyllwildschool.org/, https://www.sandiegocounty.gov/content/sdc/parks/en/Events.html, https://temeculavalleyspotlight.com/holiday-light-shows-temecula-2025-what-to-see-do/, https://www.iclreads.org/, https://tanakafarms.com/events/, https://www.ramonachamberofcommerce.com/, https://parks.imperialcounty.org/, https://lomalinda-ca.gov/, https://www.kerncounty.com/government/parks-recreation, https://www.victoriagardens.com/events, https://pureprojectbrewing.com/events/, https://malibuwines.org/, https://visitelcentro.com/events/, https://allevents.in/mcfarland/holidays.
- **Work order:** 746 rows across 2 pages (74 confirm, 672 photo), skip_attempted_days=7. Morning: 0 confirmed, 0 corrected, 0 photos added by work-order updates (1 new event published with a photo), 1 held (Solvang cancellation awaiting the owner), 0 rejected, 74 still waiting on a 2026 page with full details.
- **Non-social follow-up:** 13 new events published live. Alternative working sources: Pure Project (https://www.purebrewing.org/events/), Ramona Chamber (https://ramonachamber.com/chamber-events/), Imperial County Free Library (https://library.imperialcounty.org/calendar/) and McFarland (https://events.mcfarlandcity.org). Not submitted: Pure Project North Park Micheladas, marked in dry run as a duplicate of the Balboa Park event despite a different address; New Year's Eve at BODYBAR, cancelled on Eventbrite; three sold-out events (two in Carlsbad, one at a Bakersfield library).
- **Browser pass:** All 3 chunks completed (Facebook and Nextdoor sweeps, city and venue pages, and photos). 26 published live and verified, 0 held, 0 duplicate, 0 rejected live. Existing listings were skipped. Not submitted: Hangar 24 Orange County (Irvine), because no exact time is posted; CALIZONA retail fireworks; the Ramona Community Awards gala and Ramona Chamber open house, which are not seasonal.
- **Browser-pass events:** Come Celebrate New Year's Eve Party (San Bernardino), Alter Nights New Year's Eve Edition (San Bernardino), Noon Year’s Eve Balloon Drop at Kids Empire (Rialto), Eartha, I'm Still Here starring Thomasina Gross (Palm Springs), Monkey Drop New Years Eve (Carpinteria), Fiesta de Año Nuevo — Bienvenido 2027 (Hawthorne), Nye Decades DJ Night (Palmdale), Atomic Groove's New Year's Eve Bash (Solana Beach), FREE New Year’s Eve Countdowns at Lights on Falcon (Long Beach), Lake Mission Viejo Polar Bear Plunge (Mission Viejo), New Year's Day Sound Bath (Costa Mesa), New Year's Day Brunch at Birdseye (La Jolla), New Year's Day Drag Brunch at Hyatt Palm Springs (Palm Springs), Igloo Di Vino Dining Experience: A Toast to Tomorrow (Temecula), Rain Check: New Year's Eve 2.0 at The Oaks Tavern (Los Angeles); Lunar New Year Celebration at Santa Anita Park (Arcadia), The 23rd Chinese-American New Year Gala (San Gabriel), Lunar New Year Concert at Cerritos Library (Cerritos), Vigilia ¡DeclaracióN ProféTica 2027! (Huntington Park), Gran fiesta de año nuevo (Huntington Park), Reyes, Rosca y Alegría (Lynwood); Cielo Farms Barn Wine Bar – New Year’s Day (Malibu), Tanaka Farms Strawberry Picking Tours (Irvine), Tanaka Farms Strawberry Picking Tours (Irvine), Wings Over Wetlands (Cardiff), 2026–2027 Trout Fishing Season (Bakersfield).
- **Follow-ups:** 4 live corrections applied to 3 events: Jingle Bell Hill (`lg-jingle-bell-hill-el-cajon`) end extended from Dec 31, 2026 to Jan 1, 2027 per its official site; Holidayz at the Park (`illuminate-irvine-great-park`) end extended from Dec 31, 2026 to Jan 3, 2027 and daily hours corrected to dusk–10pm per the City of Irvine; NYE Cielo du Sol at Cielo Farms Winery (`grok-nye-cielo-du-sol-at-ciel-cddd02`) hours corrected from 12pm–2am to 6pm–2am per Cielo Farms' official calendar. Winter Fest OC is closed Dec 30 through Jan 1 and open Jan 2 and 3; noted only.
- **Photos linked:** 38 (1 morning + 16 non-social follow-up [6 on new events, 10 on existing events] + 21 browser pass [11 in chunk 1, 4 in chunk 2, 6 in chunk 3]), all verified. One of these replaced the Jingle Bell Hill photo. No suitable official photo was found for Cornflower Court Light and Music Show (Fontana) or Iglesia La Luz del Mundo (El Centro).
- **Cancellations held for the owner:** 2 new: `solvang-copenhagen-countdown-nye` (Solvang, Dec 31) and `grok-new-year-s-day-unplugged-f2b9c3` (OC Parks Irvine Regional Park hike, Jan 1). Earlier held cancellations were not resent. The postponed Rose Parade, Floatfest and Rose Parade viewing party are to be rechecked after the Tournament of Roses update at noon PT Dec 31: https://tournamentofroses.com/weather-updates/
- **Blocked sites:** City of Loma Linda (https://lomalinda-ca.gov/) is blocked by Cloudflare in both Firecrawl and the browser; no other blocked-sites additions.
- **Empty cities:** 303 → 295. Dec 30 ended at 295; overnight, 8 cities had no upcoming event left (Carpinteria, Grand Terrace, Hawaiian Gardens, Idyllwild-Pine Cove, La Palma, Mentone, Port Hueneme and Thousand Palms), bringing the count to 303. The morning sweep lowered it to 302 with Idyllwild-Pine Cove. First events today: Carpinteria, Cerritos, Huntington Park, Idyllwild-Pine Cove, Lynwood, Norco, Rialto and Summerland. Computed from `/api/events` as cities with no event ending today or later, and matching the work order's `cities_without_events`.
- **Current feed:** `/api/events` lists 1,924 events (1,869 at the start of the morning run).
- **Remaining work-order queue:** `events_to_confirm_total: 74`, `events_without_photo_total: 696`.
- **Handoff note:** `docs/handoff/to-claude/2026-12-31-intake.md` (Rose Parade postponement, 2 new held cancellations, Huntington Park title, 32 addresses to clean up, Loma Linda blocked site).

## Jan 1, 2027 (Grok's Friday intake run)

- **Published live:** 55 new events (11 morning intake + 20 non-social follow-up + 24 browser pass: 7 in chunk 1, 13 in chunk 2, 4 in chunk 3). All 55 were dry-run first and verified live in `/api/events`. No new events were held live.
- **Day totals:** 55 new events; 43 photos linked (morning 0, non-social follow-up 21, chunk 1 7, chunk 2 10, chunk 3 5); 8 corrections (morning 2, non-social follow-up 0, chunk 1 5, chunk 2 1, chunk 3 0); 0 cancellations submitted.
- **Today's new events by category:** New Year's & Lunar New Year 33 (including 19 Lunar New Year events), Valentine's Day 16, Christmas and winter holidays 6.
- **Final category counts:** From live `/api/events` at the end of the run. Active means the event ends on January 1, 2027 or later.

| Category | All events in feed | Active and upcoming |
|---|---:|---:|
| New Year's & Lunar New Year | 931 | 312 |
| — of which Lunar New Year | 112 | 111 |
| Thanksgiving & Christmas Lights | 857 | 189 |
| Valentine's Day | 92 | 92 |
| Summer & Fourth of July | 47 | 47 |
| Spring Blooms, Easter & Cinco de Mayo | 41 | 41 |
| Halloween & Día de los Muertos | 0 | 0 |
| **Total** | **1,968** | **681** |

- **Thin categories:** The live work order lists one thin category: New Year's fireworks and family countdowns, 2/15, unchanged from the morning.
- **Focus:** New Year's fireworks and family countdowns 2/15 → 2/15; Rose Parade, Rose Bowl and float viewing 7/8 → 7/8. Searched across Los Angeles, Orange, San Diego, Riverside, San Bernardino, Ventura and Santa Barbara counties, plus a smaller number of Kern, Imperial and San Luis Obispo sources. Most New Year's fireworks ended with Dec 31. Also worked Lunar New Year and Valentine's events.
- **Cities with newly published events:** Aliso Viejo, Anaheim (2), Azusa, Bakersfield (2), Cardiff (2), Carlsbad, Commerce, Cypress, Dana Point (3), Del Mar, Escondido, Fountain Valley, Glendale (2), Irvine (2), Laguna Woods, Lake Elsinore, Los Angeles (8), Monrovia, Newport Beach, Pasadena (5), Rancho Palos Verdes, Redondo Beach (3), Riverside, San Diego (3), San Gabriel, Santa Barbara, Santa Paula, Temecula (3), Villa Park, Westlake Village (2).
- **Empty cities:** 368 → 360. The morning intake lowered the count to 365. Final count is from `cities_without_events` in the live work order. Cities that gained their first event today: Aliso Viejo, Azusa, Commerce, Cypress, Glendale, Laguna Woods, Redondo Beach and Westlake Village.
- **Home displays:** checked ArcGIS, California Christmas Lights, Ladera Life, Cypress contest, Signal Santa Clarita list, and LA neighborhood light guides. No new public display with a published address and clear remaining dates.
- **Home displays added today:** 0. Chunk 3 also found no residential display on Nextdoor with a confirmed public listing. It added the public Milpas Street community lights in Santa Barbara and a non-social photo to the existing North Pole Display in Ridgecrest.
- **Parent sources:** county parks in Orange, Riverside, San Bernardino, Ventura, Santa Barbara and San Diego (initial URL failed; resolved later with a new URL); OC government and Imperial County; county libraries in Riverside, Orange, San Bernardino, San Diego and Ventura, plus LA County and Kern County libraries; Antelope Valley Union High School District and Capistrano Unified School District. Church events included a public Lunar New Year high tea at Pacific Unitarian Church (Rancho Palos Verdes). Community/HOA sources: Coto de Caza and 4S Ranch.
- **Morning intake:** 11 new events, 0 photos, 2 corrections. Floatfest and the Archetype Yoga Rose Parade viewing party were corrected to the rescheduled dates. 16 confirmation work-order rows remained unconfirmed that morning because their pages did not state complete current-season details.
- **Non-social follow-up:** 20 new events and 21 photos: 14 on new events and 7 on existing events. Resolved seven source leads together with the later Hemet Fairgrounds check; see the sources below.
- **Browser pass:** All 3 chunks completed. Chunk 1 covered New Year's and Rose Parade events and Lunar New Year duplicates. Chunk 2 covered Lunar New Year sweeps in Orange, San Diego, Riverside, San Bernardino, Ventura and Santa Barbara counties. Chunk 3 covered Nextdoor winter events and remaining holiday lights, plus a Pechanga Lunar New Year package. Ventura County's Lunar New Year sweep found no additional confirmed upcoming public event.
- **Photos linked:** 43, all verified. The final feed has photos on 1,247 of 1,968 events.
- **Corrections applied:** `floatfest-2027`, `grok-2027-rose-parade-viewing-fdd1b2`, `winterfest`, `lightscape`, `santa-monica-pier-swiss-winter-village`, `monterey-park-lny`, `rancho-lunar-fest` and `sb-library-lny` (also changed from expected to confirmed).
- **Cancellations:** 0 submitted. Cancelled or concluded events were skipped, including the Ocotillo Wells First Day Hike and the confirmation for Newport Dunes. Earlier held cancellations were not resent.
- **Blocked sites:** No blocked-sites additions are proposed.
- **Current feed:** `/api/events` lists 1,968 events (1,924 at the end of December 31).
- **Remaining work-order queue:** `events_to_confirm_total: 15`, `events_without_photo_total: 161` (skip_attempted_days=7).
- **Coverage:** regional and targeted; not every venue type in every city was checked. Recurring-event check skipped (Mondays only).
- **Next run:** start with other empty cities, and continue rotating parent sources.
- **Handoff note:** `docs/handoff/to-claude/2027-01-01-intake.md` (Europa Village, Ontario and Dana Point Harbor addresses, Temecula On Ice review, source updates, day totals).

### Sources attempted
- LA County: https://www.lacounty.gov/events/ — direct 404
- OC government: https://www.ocgov.com/ — direct ok
- OC Parks: https://parks.oc.gov/events/ — direct ok
- San Diego County Parks: https://www.sdparks.org/content/sdparks/en/Events.html — direct 0; Firecrawl failed; later resolved: https://www.sdparks.org/content/sdparks/en/participate/calendar.html
- Riverside County Parks: https://www.rivcoparks.org/events — direct 403; Firecrawl ok
- San Bernardino County Parks: https://parks.sbcounty.gov/events/ — direct ok
- Ventura County Parks: https://parks.venturacounty.gov/ — direct ok
- Santa Barbara County Parks: https://www.countyofsb.org/288/Parks — direct ok
- SLO County: https://www.slocounty.ca.gov/departments/general-services/division-of-parks — direct 404
- Imperial County: https://www.icounty.com/ — direct ok
- Kern County Library: https://www.kerncountylibrary.org/events — direct ok
- LA County Library: https://lacountylibrary.org/events/ — direct ok
- Antelope Valley Union: https://www.avdistrict.org/ — direct 403; Firecrawl ok
- Capistrano Unified: https://www.capousd.org/ — direct ok
- Morongo Unified: https://morongousd.org/ — direct ok
- Glendale Parks: https://www.glendaleca.gov/government/departments/community-services-parks/events — direct 403; Firecrawl failed
- Glendale chamber: https://www.glendalechamber.org/events — direct 0; Firecrawl failed; later resolved: https://www.glendalechamber.com/events/
- Visit Glendale: https://www.visitglendale.com/events/ — direct ok
- Americana: https://www.americanaatbrand.com/events/ — direct ok
- Glendale Galleria: https://www.simon.com/mall/glendale-galleria/events — direct 307
- Alex Theatre: https://www.alextheatre.org/ — direct ok
- Aliso Viejo: https://www.cityofav.com/Calendar.aspx — direct 0; Firecrawl failed; later resolved: https://avcity.org/Calendar.aspx
- Aliso Viejo chamber: https://avchamber.com/events — direct 0; Firecrawl failed
- Cypress: https://www.cypressca.org/ — direct 403; Firecrawl ok
- La Quinta: https://www.laquintaca.gov/calendar.aspx — direct 403; Firecrawl failed; later resolved: https://www.playinlaquinta.com/events/
- La Quinta Resort: https://www.lqrc.com/events/ — direct ok
- Indian Wells: https://www.indianwells.com/ — direct ok
- Cathedral City: https://www.cathedralcity.gov/ — direct 403; Firecrawl ok
- Joshua Tree: https://www.joshuatreechamber.com/events/ — direct 0; Firecrawl failed
- Highland: https://www.cityofhighland.org/ — direct ok
- Grand Terrace: https://www.grandterrace-ca.gov/ — direct ok
- Arroyo Grande: https://www.arroyograndechamber.com/events — direct 0; Firecrawl failed
- Cambria: https://www.cambriachamber.com/events — direct 0; Firecrawl failed; later resolved: https://visitcambriaca.com/events/
- Buellton: https://www.cityofbuellton.com/ — direct 0; Firecrawl ok
- El Centro: https://www.cityofelcentro.org/ — direct ok
- El Segundo: https://elsegundoca.gov/ — direct 0; Firecrawl failed
- Culver City chamber: https://members.culvercitychamber.net/events — direct 0; Firecrawl failed
- Diamond Bar: https://www.diamondbarca.gov/ — direct ok
- Covina: https://www.covinaca.gov/ — direct ok
- Commerce: https://www.ci.commerce.ca.us/ — direct ok
- 4S Ranch: https://www.4sranchcommunity.org/ — direct 0; Firecrawl failed
- Coto de Caza: https://www.cotodecaza.com/ — direct 202; Firecrawl ok
- Ramona: https://www.ramonachamber.org/events — direct 404
- San Diego County fair: https://www.delmarfairgrounds.com/events — direct ok
- Fairplex: https://www.fairplex.com/events/ — direct 301
- Ventura Fairgrounds: https://www.venturacountyfairgrounds.org/events/ — direct 0; Firecrawl failed; later resolved: https://venturacountyfair.org/events/
- Hemet Fairgrounds: https://www.hemetfairgrounds.net/calendar — direct 0; Firecrawl failed; later resolved: https://socalfair.com/upcoming-events/ (Lake Perris Fairgrounds)
- Santa Barbara Zoo: https://santabarbarazoo.org/events/ — direct 404
- San Diego Zoo: https://zoo.sandiegozoo.org/events — direct 404
- Living Desert: https://www.livingdesert.org/events/ — direct ok
- South Coast Botanic Garden: https://southcoastbotanicgarden.org/events/ — direct 404
- Temecula wines: https://www.temeculawines.org/events — direct ok
- Santa Ynez Valley: https://www.visitsyv.com/events/ — direct 403; Firecrawl ok
- Los Olivos: https://losolivosca.com/events/ — direct ok
- Ramona Valley Vineyard: https://ramonavalleyvineyardassociation.com/events/ — direct ok
- Paso Robles: https://pasowine.com/events/ — direct ok
- Firestone Walker: https://www.firestonebeer.com/events/ — direct ok
- Stone Brewing: https://www.stonebrewing.com/events — direct ok
- The Bruery: https://www.thebruery.com/events/ — direct ok
- Mother Earth: https://motherearthbeer.com/events/ — direct ok
- Hotel del Coronado: https://www.hoteldel.com/events/ — direct ok
- Mission Inn: https://www.missioninn.com/events/ — direct ok
- Christmastown: https://christmastown.net/ — direct ok
- California Christmas Lights: https://www.californiachristmaslights.com/ — direct ok
- Ladera Life: https://laderalife.com/events — direct ok
- ArcGIS: https://www.arcgis.com/sharing/rest/search?q=christmas%20lights%202026%20california&sortField=modified&sortOrder=desc&f=json&num=50 — direct ok
- ArcGIS holiday: https://www.arcgis.com/sharing/rest/search?q=holiday%20lights%202026&sortField=modified&sortOrder=desc&f=json&num=50 — direct ok
- calm holiday lights: https://calmholidaylights.org/ — direct ok
- Agua Caliente: https://www.aguacalientecasinos.com/events/ — direct ok
- Tour of roses events: https://tournamentofroses.com/events/ — direct 202; Firecrawl ok
- Visit Pasadena events: https://www.visitpasadena.com/events/ — direct ok
