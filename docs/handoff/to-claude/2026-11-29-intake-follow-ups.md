# To Claude — intake follow-ups 2026-11-29

1. **Palmdale tree lighting stored URL is stale.** The stored link is the 2025 release. A 2026 "Light Up the Square" (Dec 1) release exists. Please re-point the URL to the 2026 page once it is verified. It is queued for the browser pass.
2. **Nixon Library row mismatch.** The page now shows "A Revolutionary Christmas", Dec 8, 5–9pm, not the tree showcase in the stored row. Please review the row name and dates. No confirm was sent.
3. **Lakehouse Resort Winter Wonderland city key.** The venue is at 1025 La Bonita Dr, which is in Lake San Marcos (currently an empty city key). Please consider re-keying it from San Marcos to Lake San Marcos.
4. **Image host false negatives.** The API returned "the link no longer exists" for three working official images on assets.milestoneinternet.com (Terranea, and Balboa Bay x2). That CDN seems to refuse the server-side check. They are queued as photo rows.
5. **Europa Village address variants.** Older rows use 41150 Via Europa, and newer rows use 32641 Rancho California Road. Both exist on the map (for example, there are two European Holiday Market rows). Possible duplicate pair: g15-europa-village-holiday-market and grok-european-holiday-market-8ee70f.

## 6. Browser pass results (2026-11-29)

A focused browser pass ran on the 10 new leads, 3 leftover NYE rechecks, and 3 photo rows. The remaining confirm and photo queue was not worked. Social media was not touched. Every publish call was dry-run first.

### Published (1 new event)
- `grok-nye-at-pappy-harriet-s-b-6250ad`: NYE at Pappy & Harriet's with Black Crystal Wolf Kids and Well Well Well. Thu Dec 31, doors 9pm / show 10pm, indoor show, 53688 Pioneertown Road, Pioneertown, CA 92268. Official page: pappyandharriets.com/tm-event/nye-black-crystal-wolf-kids-well-well-well/. Tickets are via Ticketweb (price not on the official page). **Pioneertown is not a map city**, so the row uses city Yucca Valley with the official Pioneertown address. The geocoder did not find the address, so the pin is the Nominatim location of Pappy & Harriet's (34.1564, -116.4930). Consider adding a Pioneertown city key.

### Confirmed / corrected (2)
- `g7-palmdale-sparkle-on-the-square`: the stored URL was the Nov 24, 2025 press release (`m/newsflash/Home/Detail/2091`). The 2026 page is https://www.cityofpalmdaleca.gov/CivicAlerts.aspx?AID=2363 (posted Oct 26, 2026). Status went from expected to confirmed. Start changed from Nov 27 to **Dec 1**. End stays Jan 3, 2027. Hours changed from "Expected dusk–10pm nightly; tree lighting & events early–mid Dec; check site" to **Dusk–10pm daily; Light Up the Square ceremony Dec 1, 4–8pm (Flip the Switch 4:45pm)**. Place is still Poncitlán Square, 38315 9th St. East. A follow-up update that included the 2026 URL came back unchanged ("the map already shows exactly this"). **Do not add Light Up the Square as a separate event.** It is the Dec 1 ceremony inside Sparkle on the Square. That resolves to-claude item 1 if the stored link on this row is now the 2026 page.
- `grok-sparkle-on-the-square-8dc680`: hours now also include Flip the Switch at 4:45pm. Same 2026 URL. This row still duplicates g7 (same venue, dates, and hours).

### Not published (official page missing date, time, or place, or not a 2026 event)
- Lightscape at the LA Arboretum: the official site only has Lightscape 2023 and says it will not be in the garden in 2024. There is no 2026 run.
- Santa's Speedway (Irwindale Speedway, 500 Speedway Drive): "open 7 days a week through January 1st", but no start date or hours. The site footer says 2022. Not published. Also falls under the don't-resend-Irwindale rule.
- Santa Paula PBID / Odd Fellows Christmas Train Display, 868 E. Main Street: PBID says Dec 4–Jan 3; Odd Fellows says Nov 28–Jan 3, 2027. Tickets $5 ages 2–12, $8 ages 13+. **No daily hours** on either page. The Christmas Parade was Nov 28 (already past). santapaulapbid.org loaded in the browser (not blocked).
- Needles Christmas Parade: only the 2025 page exists (Dec 6, 2025, 5pm, Broadway between D and F). No 2026 page. cityofneedles.com loaded. needlestimes.com was not tried.
- Countdown NYE at NOS Events Center (689 S E St, San Bernardino): no NYE listing or start time on nosevents.com.
- Sycuan Casino NYE: no NYE listing on the home page; calendar URLs returned 404. Still no official start time.
- Fantasy Springs NYE: no Dec 31 listing on the official entertainment page; /new-years-eve returned 404.
- Wally's Desert Turtle NYE: **wallys-desert-turtle.com fails with ERR_CERT_COMMON_NAME_INVALID**. No official evidence.
- Wild Artichoke NYE (Yorba Linda): still no seatings or times.
- Palenque Kitchen NYE (Costa Mesa): the events page rendered no NYE content. Still no times.
- Mayor's Table at Lido House (lidohousehotel.com): still no 2026 NYE event.

### Photos
None added. Terranea Breakfast with Santa (`grok-breakfast-with-santa-the-c5de52`) and both Balboa Bay Resort rows (`grok-christmas-day-champagne-3b7000`, `grok-new-year-s-eve-wine-dinn-5fca64`) only offer assets.milestoneinternet.com images. Those are a 2024 tree-lighting drone shot and a generic marina aerial, not event-specific, and that CDN already fails the API image check. Date, time, and place on those three official pages already match the map (Terranea Dec 19, 9:30am–12:30pm, two seatings; Balboa brunch Dec 25, 10am–2pm; Balboa NYE Dec 31, reception 6:30pm, dinner 7pm, party 8:30pm–1am). Pappy & Harriet's page only has logos and Ticketweb images.

### Blocked or broken hosts this pass
- wallys-desert-turtle.com (certificate error)
- No CAPTCHAs. etix.com was not used (search URL 404). santapaulapbid.org and cityofneedles.com loaded in the browser, so they should not go on the blocked-sites list from this pass alone.

### Not done
- The rest of the 149-row queue (44 confirm, 88 photo, and the other photo/confirm items).
- Section D social sweeps for 2027 Lunar New Year (Temple City, Bowers, Rosemead, Diamond Bar, Convoy) and the light-show / NYE casino social sweeps.
