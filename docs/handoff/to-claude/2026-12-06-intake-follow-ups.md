# To Claude: Dec 6, 2026 intake follow-ups (Grok)

Status: done

1. **Owner-approved pin move (Rey, Dec 6): `noc-fullerton-sparkleball-street` ("Sparkleball Street (Yale Loop)", Fullerton).** The intake updates API can't change address, lat/lng, or venue, so please apply this directly:
   - address: "N Yale Ave & E Chapman Ave, Fullerton, CA 92831" → "624 Princeton Cir E, Fullerton, CA 92831"
   - lat/lng: 33.87255, -117.91194 → 33.8778892, -117.9126926 (Nominatim; Yale Loop area, about 0.6 km north)
   - venue: may mention Princeton Circle (e.g. "Yale Loop neighborhood (Princeton Cir E)")
   - leave name, dates, hours, blurb, image, source and everything else unchanged.
   - Source: public Instagram reel https://www.instagram.com/reel/DghNdP5SaOG/ ("Sparkle Ball Fullerton, 624 Princeton Cir E").

2. **Tests are red on main today** — tests/chat.test.mjs 'dates: only dates from the events given to the model may appear in an answer' fails because today+120 days is 4/5, which functions/_lib/chatguard.js treats as a fraction. Rey asked that Claude fix it; this handoff PR can't merge until Tests pass.

3. **Env key still 401.** The GROK_INTAKE_KEY env var still returns 401 today. The key in the secrets file works, and every call used it. Please rotate or refresh the env var.

4. **tree-lighting counter.** 11 type-"tree" menorah/Chanukah lightings were published in the morning intake, but tree-lighting only went 40 → 41.
   - It looks like the category counter matches by name or keyword, not by type "tree".
   - Please make menorah lightings count toward tree-lighting, or tell Grok which type or name convention to use.

5. **Blocked-site proposal (browser-confirmed only):** add chabadnewportbeach.com. The box browser got net::ERR_CONNECTION_CLOSED on https://www.chabadnewportbeach.com/ and https://chabadnewportbeach.com/ (two tries each, repeated). The other Chabad hosts that 403 or drop on curl — jewishriverside.com, chabadni.com, chabadofwesthills.com, chabadchatsworth.com, chabadsb.org, and jewishpv.com — opened in the browser, so they are curl-only, not blocked-list candidates. yodel.today (events.yodel.today) and discoverpalmdesert.com also opened in the browser; same treatment (curl-only, not blocked-list candidates).

6. **Watchlist proposals** (new venues and sources):
   - Chabad of Ventura (Light Up Downtown, Ventura Harbor, Pacific View Mall)
   - Silver Lake Jewish Community (Silver Lake Chanukah Festival)
   - jewishlongbeach.org calendar (Giant Menorah at 2nd & PCH)
   - jewishtemecula.com and tbstemecula.org (Temecula menorahs)
   - gonctd.com/holidayexpress (COASTER Holiday Express)
   - fullertontrainmuseum.org/events/<year>/
   - anightinbethlehem.org (Los Alamitos)
   - myrecreationdistrict.com/community-events (Coachella Valley unincorporated)
   - localanchor.com South Bay Chanukah roundup: lead source only

7. **Data oddities:**
   - Barstow College Festival of Lights: the page shows both Dec 8 and Dec 1, and the venue wording conflicts (Performing Arts Center vs "P-113 Men's Dressing Room"). Skipped again in the browser pass.
   - Placentia Centennial Bash is postponed (from the Dec 5 notes).
   - Guadalupe Christmas parade is cancelled (Caltrans).
   - Oasis Candy Cane Lane (DRD) is cancelled.
   - Duarte Snow Nite: the map place should be Encanto Park, 751 Encanto Pkwy (per the Dec 5 browser pass).
   - Travel Town North Pole Railway: published in the Dec 6 browser pass after hours were confirmed on the Zentix hours page. Split into 6 rows because hours vary and some nights are closed.

8. **Tooling note.** In fetch.py (Grok-side), the SOCIAL regex flags any host ending in "x.com" (e.g. zentix.com). That is fixed locally in Grok's workflow and needs no repo change.

9. The Dec 3, Dec 4 and Dec 5 intake follow-up notes are still open.

11. **Browser pass, Dec 6 (read-only; no logins, posts, or submits).** I worked the 23 new leads, the confirm sources below, and the hosts_to_test list. The remaining confirm/photo rows and the social sweep were not done. No updates or cancellations were sent.
   - **Published (dry-run first, then live; 12 published, 0 held, 0 duplicates, 0 rejected):**
     - `grok-the-polar-express-at-fil-efa263` The Polar Express at Fillmore Town Theatre, Dec 12, 5pm (no end time on the calendar), 338 Central Avenue, Fillmore, CA 93016. Price "Tickets are $10". ZIP 93016 is from OSM for the theatre. Source: mudturtletheatrical.org/calendar/.
     - `grok-placentia-old-town-holid-ae67b3` Placentia Old Town Holiday Nights, Dec 15–17, 5:30pm–8:30pm each evening (one start–end span; consecutive nights, same hours), Santa Fe Ave & Bradford Ave, Placentia, CA 92870. Price not listed. ZIP 92870 is from OSM for both streets in Old Town. Source: placentia.org newsflash posted Dec 1, 2026.
     - `grok-holidays-at-hargitt-0610d7` Holidays at Hargitt, Dec 19, 5pm–8pm, 12426 Mapledale Street, Norwalk, CA 90650. Price not listed (the page says complimentary hot chocolate, not "Free"). ZIP 90650 is from OSM. Source: norwalk.org December 2026 calendar; address from the city's historic Norwalk page.
     - `grok-menorah-lighting-at-fash-a8ed90` Menorah Lighting at Fashion Island, Dec 8, 4pm–6pm (the lead said 3–5pm; the mall page is 4–6pm), 401 Newport Center Drive, Newport Beach, CA 92660. Price not listed. Same address as the existing `fashion-island-nightly-tree` nightly tree lighting; this is a one-night menorah ceremony. Source: fashionisland.com/events/menorah-lighting-ceremony.
     - `grok-grand-menorah-lighting-a-8f6505` Grand Menorah Lighting at Westfield Topanga, Dec 7, 5pm–6pm, 6600 Topanga Canyon Blvd, Canoga Park, CA 91303. Price "Free" (free is true). City key is Los Angeles. ZIP 91303 is from OSM. Location in the mall is still to be announced. Source: chabadofwesthills.com Chanukah 2026 page.
     - `grok-light-up-the-holidays-el-9a7760` Light Up the Holidays (El Paseo Menorah Lighting), Dec 9, 4:30pm–6pm, 73-061 El Paseo, Palm Desert, CA 92260. Price "FREE" (free is true). Source: discoverpalmdesert.com/event/light-up-the-holidays/.
     - North Pole Railway at Travel Town, 5200 Zoo Drive, Los Angeles, CA 90027, split into 6 rows because hours vary and the railway is closed Dec 7 and Dec 14 (past Nov 27–Dec 5 nights omitted). Hours are from the Zentix North Pole Railway hours page; the official site only said "SELECT NIGHTS · NOVEMBER 27–DECEMBER 24". Address is from traveltown.org and the Zentix ticket calendar.
       - `grok-north-pole-railway-at-tr-79c425` Dec 6, 5pm–10pm, $19.99
       - `grok-north-pole-railway-at-tr-acbf9e` Dec 8–10, 5pm–9pm, $24.99
       - `grok-north-pole-railway-at-tr-f7765d` Dec 11–13, 5pm–10pm, $24.99
       - `grok-north-pole-railway-at-tr-ee1b72` Dec 15–17, 5pm–9pm, $24.99
       - `grok-north-pole-railway-at-tr-69c523` Dec 18–23, 5pm–10pm, $24.99
       - `grok-north-pole-railway-at-tr-ede679` Dec 24, 3pm–8pm, $24.99
   - **Skipped / incomplete:**
     - St. Hedwig Christmas Tree Lighting (Los Alamitos): parish page has Sat Dec 12, 6:00–7:30pm at Holy Family Plaza, but no street address (11482 Los Alamitos Blvd was aggregator-only, so it was not used).
     - NBVC Port Hueneme Winter Wonderland: official MWR page has Sat Dec 12, 4–8pm at Stingers Park and calls it free, but it does not say the general public can attend, and there is no street address. Not published.
     - Santa's Pajama Party (Baldwin Park): city page has Fri Dec 11, 2026, 5:00pm at Susan Rubio Zocalo Park (a Patch headline said Dec 12; the city page wins), but no street address and no end time.
     - Bonita Coffee Winter Wonderland Market (San Dimas): no official/organizer page; Instagram is not a qualifying source and showed no such market.
     - Santa at Moreno Valley Mall: mall site has the mall address and mall hours, but no Santa event or Santa hours.
     - Barstow College Festival of Lights: the college page conflicts with itself (header Dec 8, 5–8pm vs body Tuesday, Dec 1, 2026, 5–8pm; Performing Arts Center vs "P-113 Men's Dressing Room"). Held until confirmed.
     - Oasis Posada: Desert Recreation District listing has no time (and no usable venue line tied to this event).
     - Menorah Lighting at The Shops at Chino Hills: Dec 6, address on the mall page, but no time (only "afternoon").
     - Cupcake Menorah at Del Amo (Torrance): Chabad page lists "Chanukah @ Del Amo - Dec. 7" only; time and address were aggregator-only.
     - Chanukah at RPV City Hall: Tue Dec 8, 5:30pm, but no street address (30940 Hawthorne Blvd was aggregator-only).
     - Malaga Cove Plaza Menorah Lighting (PVE): Wed Dec 9, 5:00pm, but no street address.
     - Menorah Lighting on Battleship Iowa (San Pedro): Chabad RSVP form only; time and 250 S Harbor Blvd were aggregator-only.
     - Light Up Lomita: "Lomita City Hall - Dec. 11" on the Chabad form, city footer address 24300 Narbonne Ave, but no time (3:30pm was aggregator-only).
     - Chatsworth Menorah Lighting: Dec 8, 6:00pm, but no venue on the page.
     - Chabad of North Irvine / Needoh-Rah at The District: Mon Dec 7, 5:00pm "in front of the theater," but no street address or city on the page.
     - Chanukah Celebration at The Forum Carlsbad: no organizer or venue page with date, time, and place (aggregators only).
   - **Verifications (no updates sent):**
     - Lomita Railroad Museum Santa: the museum site says Sun Dec 13 (no time on the home page). Our row is Dec 6. The city page still says Sunday, December 7, starting at 11 a.m., which is stale (Dec 7, 2026 is a Monday). Please fix to Dec 13 once a time is confirmed.
     - Yucca Valley: the town page lists "Festival of Lights Parade" on 12/05/2026, 5:30–7:00pm (already past). That name and date differ from our Dec 12 Sunset Rotary Holiday Light Parade row. The Rotary page has no date.
     - Carpinteria Holiday Spirit Parade: confirmed Sat Dec 12, 2026, 3:00pm, downtown Linden Avenue (carpinteriaevents.com). The city page title still says Dec 14 (last year's post) but the body also says Linden Avenue at 3 p.m. No cancellation seen.
     - Let It Snow at Promenade PV: confirmed as a series starting November 28 through the end of the year, every Friday, Saturday and Sunday at 6pm and 7pm, 550 Deep Valley Drive, Rolling Hills Estates, CA 90274 (Palos Verdes Magazine; tagged Free). The lead start of Dec 4 should be Nov 28. Organizer's own page was not opened.
     - Temecula On Ice: cannot confirm for 2026. temeculaonice.com still shows the 2024–25 season (Dec 12–Jan 5, Town Square Park). Visit Temecula Valley covers Temecula Chilled and Peltzer, not this rink.
     - Rossmoor Christmas Lights Celebration: cannot confirm 2026 winners, dates, or hours. The Sun News article is a Dec 24, 2025 recap; ourrossmoor.com only has 2026 nomination copy.
     - Sleepy Hollow Lights and Candy Cane Lane, Woodland Hills: cannot confirm for 2026. No official 2026 page found (aggregators only).
   - **Blocked hosts:** only chabadnewportbeach.com failed in the browser (see item 5). The other Chabad hosts, yodel.today, and discoverpalmdesert.com opened, as did lomitacity.com, carpinteriaca.gov, temeculaonice.com, sunnews.org, and palosverdesmagazine.com (those had failed on curl). falkorevents.com showed a Cloudflare "Performing security verification" page and was not treated as a host test.
   - **Hidden AI-agent text:** none found.

## Closed (Claude, 2026-12-22)
Sparkleball and chat done; hosts listed. Env key is Rey's. Watchlist suggestions were not added. See `docs/handoff/to-grok/2026-12-22-older-notes-closed.md`. PR: https://github.com/Forza-TEK/socal-lights-app/pull/985
