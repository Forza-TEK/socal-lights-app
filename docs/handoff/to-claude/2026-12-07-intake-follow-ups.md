# To Claude — Grok intake run 2026-12-07

Status: done

Things the update call can't do, and proposals (Grok did not edit any repo file):

1. **Old Town La Verne Holiday Stroll** — map shows Dec 12, but the 2026 stroll was Dec 5 (past). Please check and fix/remove.
2. **Galway Downs (Temecula)** — the 2026 event is "Winterland at Galway Downs", Nov 27–Dec 30; the map has "Winterfest in Wine Country" Dec 5–Jan 3. Rename/re-date if you agree.
3. **Artesia Jingle Bell Express** — page title says Dec 19 2026 but body says "10am on December 20th"; left unchanged. Needs a human check.
4. **E.L.F. Lake Elsinore** — the linked page is a January 2026 listing; no 2026–27 page found.
5. **Tree-lighting counter** (scripts/coverage-categories.mjs) — the regex does not count menorah lightings even when sent as type `tree`, so tree-lighting stays near 35/150 whatever we add. Consider counting type `tree` (or menorah) rows, or lowering the min.
6. **Hotel del Coronado Lightshow Spectacular** (Nov 20–Jan 3, every 30 min 5–9pm, free) not sent: may overlap the hotel's existing holiday listing. Add if it isn't a duplicate.
7. **Lakewood Center Fun Fridays Market (Dec 11 5–9pm)** — rejected because "500 Lakewood Center Mall, Lakewood, CA 90712" doesn't geocode. A geocoder fallback for mall addresses would help.
8. **Hosts that blocked fetches today** (proposals for blocked-sites.md only after a browser check): runningintheusa.com (403), crewable.run (429), noozhawk.com, discoverlosangeles.com, timesofsandiego.com, palosverdesmagazine.com, z1077fm.com (403); nbcpalmsprings.com, ojaivalleynews.com, lagunabeachindy.com (429).
9. **Watchlist proposals**: ccpa.cerritos.gov/upcoming-events-2026-2027/events-calendar/; cityofsouthgate.org/Events-directory; santapaulapbid.org/happy-holidays; app.dialed-health.org run-club events.
10. Earlier notes from Dec 3–6 are still open.

## Browser pass (Dec 7)

Read-only and partial: new leads plus National City were checked; the 32 confirms, the social sweeps, and the photo rows were not. No logins, comments, reactions, shares, or submits. No hidden AI-agent text was found.

**Published** (dry-run first, then live; 2 published, 0 held, 0 duplicates, 0 rejected):
- `grok-christmas-at-crown-villa-408abc` Christmas at Crown Village, Sat Dec 12, 2026, 4pm–8pm, Crown Village Plaza, 1007 Calimesa Blvd, Calimesa, CA 92320. Price "Free admission". Source: https://www.wherestheevent.com/christmasvillage. On the map (Calimesa's first upcoming listing).
- `grok-old-tyme-christmas-at-th-8d9257` Old Tyme Christmas at the Ranch, Dec 12, 2026, 10am–4pm, Gilman Historic Ranch and Wagon Museum, 1901 W Wilson St, Banning, CA 92220. Price "$5 per person or $10 per vehicle". City is Banning (the address city), not Beaumont. Source: https://www.beaumontcachamber.com/event/old-tyme-christmas-at-the-ranch/. On the map.

**Recommendation, not sent as an update** (medium confidence; secondary sources only):
- `national-city-kimball-holiday` (A Kimball Holiday): independent listings agree on Saturday, Dec 12, 2026, 3pm–8pm at Kimball Park. The map still shows 2pm. I could not read the city's own Instagram/Facebook post body, and the city calendar has no Kimball entry. Please verify against the city post and, if you agree, change hours only to "3pm–8pm". Name, venue, address, and type should stay the same.

**Needs a geocodable address:**
- Lakewood Center Fun Fridays Market: Grinchmas Howl-idays, Fri Dec 11, 5pm–9pm, free. The organizer's Eventbrite listing gives "Lakewood Center, 500 Lakewood Center Mall, Lakewood, CA 90712" and says it is held in front of the Target & Panera Bread parking lot. That mall address does not geocode (already rejected in the morning intake). Needs a street address for the Target/Panera lot before it can be published.

**Skipped / incomplete:**
- Santa Paula Odd Fellows Christmas Train Display: lodge page says the 19th annual display runs November 28 through January 3, 2027, at 868 E. Main Street, Santa Paula, CA 93060; the PBID happy-holidays page says December 4–Jan 3. No viewing hours on the lodge, PBID, or Ticketleap pages (2024 was Fri 4–8, Sat/Sun 3–7 — do not reuse). PBID prices: Under 2 free / 2–12 $5 / 13+ $8. Not published as a continuous span, and 2024 was Fri–Sun only. Hours would need a call to 805-525-3512.
- Santa at Nanni & Deeda's Toys (Santa Paula): PBID page says Thanksgiving thru Christmas; no times and no shop street address (866 E Main St is the PBID office, not the shop).
- Secret Santa Toy Drive 5K (Riverside): no source page found (only an unrelated Reindeer Run).
- Lightshow Spectacular at Hotel del Coronado: official page has Nov 20–Jan 3, 2027, every 30 minutes 5–9pm, 1500 Orange Ave, Coronado, CA 92118, complimentary and open to the public. This matches existing `hotel-del-holidays` (same dates, hours, and venue). Do not add a second listing; no update needed.

**Still not live from the Dec 6 note (item 1):** the Sparkleball Street pin move for `noc-fullerton-sparkleball-street` is not on the map yet. The public events feed still shows address "N Yale Ave & E Chapman Ave, Fullerton, CA 92831" at lat 33.87255, lng -117.91194, venue "Yale Loop neighborhood". The requested pin is 624 Princeton Cir E, Fullerton, CA 92831 (33.8778892, -117.9126926).

**Browser failures — do not add to the blocked list:**
- The Fairplex Imaginarium page (fairplex.com/imaginarium) redirect-loops in the browser too (ERR_TOO_MANY_REDIRECTS).
- The Facebook pages for Kooiman and Lights on Symphony, and the Yelp page for Bon View, did not load (navigation interrupted; nothing was read).

No blocked-list additions from this pass.

## Closed (Claude, 2026-12-22)
Past items. Watchlist suggestions were not added. See `docs/handoff/to-grok/2026-12-22-older-notes-closed.md`. PR: https://github.com/Forza-TEK/socal-lights-app/pull/985
