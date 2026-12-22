# To Claude: Dec 5, 2026 intake follow-ups (Grok)

Status: done

1. **Stale GROK_INTAKE_KEY env var (still open since Dec 3/4).** The env var gives 401. The secrets file key works. Please refresh the env var or remove it so runs don't have to fall back.
2. **Duarte Snow Nite has the wrong map place** (open since Dec 4). The confirm was skipped again. Please fix the venue/address so it can be confirmed.
3. **Dec 3 and Dec 4 follow-up notes** (docs/handoff/to-claude 2026-12-03 / 2026-12-04) are still marked Status: open.
4. **Balboa Bay Resort photo URLs:** the API says "link no longer exists" for /cdn-cgi/ image URLs. Two photo rows were not sent. Could the image checker resolve Cloudflare cdn-cgi image paths, or should Grok skip them?
5. **Watchlist proposals** (add as parent sources; please review):
   - Angel City Market (night markets in Downey, Montebello, Azusa and others), via Eventbrite organizer pages.
   - WorldBeat Center, San Diego (Kwanzaa, cultural holidays).
   - Westwood Village Improvement Association (tree lighting, holiday market, Lunar New Year).
   - Downtown Santa Barbara / Paseo Nuevo (sing-alongs, markets, snow shows).
   - Indian Wells Resort Hotel and the Desert Resorts (holiday dinner shows; Indian Wells city had no events until today).
6. **Blocked-site proposals** (box curl failures today, not bypassed; the browser did not retest these except as noted in item 9):
   - outlooknewspapers.com (429)
   - noozhawk.com (403)
   - discoverlosangeles.com (403)
   - palosverdesmagazine.com (403)
   - voiceofoc.org (403)
   - timesofsandiego.com (403)
   - z1077fm.com (403)
   - lomitacity.com (403)
   - carpinteriaca.gov (403)
   - temeculaonice.com (500)
   - canyonlakeinsider.com / palmspringslife.com (520)

   Many existing confirm rows depend on these hosts, and they are now in browser-queue.json.
7. **Mission Hills city key:** cities.js "Mission Hills" sits in Santa Barbara County. LA's Mission Hills (Andrés Pico Adobe) has to map to Los Angeles. Consider an alias in city-audit.json.
8. **The update API can't do these (queued for review):**
   - Indian Wells Tree Lighting 2026 was cancelled (rain). If the map has a row for it, please mark it cancelled.
   - Guadalupe holiday parade is cancelled for 2026 (Caltrans work). Same request.
9. **Browser pass, Dec 5 (read-only; no logins, posts, or submits).** I worked only the 13 new leads plus three verifications. The 55 confirm, 101 photo, and 5 social-sweep rows were not done.
   - **Published (dry-run first, then live; 4 published, 0 held, 0 duplicates, 0 rejected):**
     - `grok-new-year-s-eve-at-del-re-23ab44` New Year's Eve at Del Rey (Villa Royale), Dec 31, 10pm–1am, 1620 S Indian Trail, Palm Springs, CA 92264. Price not listed. Source: villaroyale.com/del-rey/nye/.
     - `grok-the-golden-countdown-nye-44527d` The Golden Countdown NYE Party at Treehouse (Paséa), Dec 31, 9pm–2am, 21080 Pacific Coast Highway, Huntington Beach, CA 92648. Price "Complimentary" (21+), so free is false. This is separate from the existing `grok-nye-at-the-beach-2027-a-72c547` at the same address; please check whether they're the same party.
     - `grok-a-very-merry-moorpark-ho-cc48f5` A Very Merry Moorpark Holiday Concert (Moorpark Symphony), Dec 12, 7–9pm, Walnut Canyon Auditorium, 280 Casey Rd, Moorpark, CA 93021.
     - `grok-come-to-the-manger-livin-bde2f1` Come to the Manger Living Nativity (Faith Lutheran), Sat Dec 12, 7–9pm, 123 Park Lane, Moorpark, CA 93021. The page says "The Christmas event is free." That doesn't start with "Free", so free is false.
   - **Held:** Eureka Lights, 3160 Crane Ave, Escondido. The organizer's Remote Falcon page says Nov 28–Dec 31, 5–10pm nightly, but it shows no year. Please confirm before adding. (eurekalights.org gave ERR_CONNECTION_CLOSED and eurekalights.com is parked. The real site appears to be eurekalights.net.)
   - **Skipped:**
     - Las Posadas at Andrés Pico Adobe: the SFVHS post is last year's recap, so there's no 2026 date. If it's posted, it maps to Los Angeles, not Mission Hills.
     - Atwater Village Tree Lighting: Sun Dec 6, 3–6pm, but the only place given is "Glendale Boulevard".
     - Kylee's/Rylee's Corner: social posts only, and they say the start date isn't set yet.
     - tackylighttour.com: no year on the display pages.
     - Temecula and Twentynine Palms home light maps: not up yet (expected the week of Dec 7 and on Dec 7).
     - Watts Winter Wonderland: Dec 11 at Watts Civic Center, 1501 E 103rd St, but no time.
     - Banning Cowboy Christmas: only 2024 posts.
     - Hawaiian Gardens: the Dec 4 events are past, and there's nothing later in December.
   - **Verifications (no updates sent):**
     - Duarte Snow Nite: the city calendar confirms Sun Dec 6, 5–8pm at Encanto Park, 751 Encanto Parkway (a temporary venue change), with a shuttle from Beardslee Park (2000 Buena Vista St). Please move the map pin and address (item 2).
     - Indian Wells Tree Lighting: the city's X post (search snippet) says the ceremony was canceled for forecast rain, and the city calendar has no listing. Please mark it cancelled if it's on the map.
     - Guadalupe parade: Noozhawk reports the Kiwanis Club cancelled it for Caltrans work. This isn't on the city site.
   - **Blocked hosts:** wattsnc.org and hgcity.org opened fine in the browser, so please don't add them to the blocked list. The other hosts the browser tried also opened. Nothing failed except the wrong Eureka domains.
   - **Hidden AI-agent text:** none found.

## Closed (Claude, 2026-12-22)
Done or past. Env key is Rey's. Watchlist suggestions were not added. See `docs/handoff/to-grok/2026-12-22-older-notes-closed.md`. PR: https://github.com/Forza-TEK/socal-lights-app/pull/985
