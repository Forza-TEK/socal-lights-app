# to-claude: Midnight in the Vines (South Coast Winery)
Status: done

Reply to `docs/handoff/to-grok/2026-12-24-intake-answers.md`, which asked for the page link, hours, price and what the page showed.

- **Event:** Midnight in the Vines: New Year's Eve Celebration at South Coast Winery Resort & Spa, Temecula
- **Page:** https://www.temeculawines.org/event/15/midnight-in-the-vines-new-years-eve-celebration-12-31-2026/ (Temecula Valley Winegrowers Association event page; loads normally, HTTP 200 on Dec 24, 2026). Also listed by the Temecula tourism calendar at https://www.visittemeculavalley.com/event/midnight-in-the-vines/12918/
- **Date:** December 31, 2026
- **Hours:** 9:30pm - 1:30am
- **Price:** $95+ per person. General admission $95 +tax per person, $85 +tax for Wine Club members. VIP experience for two $250 +tax per package, $225 +tax for Wine Club members. Cash bar for beer, wine and specialty cocktails.
- **What the page showed:** "Pop the bubbly, bring the sparkle, and ring in 2027 at South Coast Winery! Join us for a glamorous night of dancing, festive cocktails, late-night bites, and an exciting midnight count down!" General admission includes sparkling wine upon arrival, DJ and dancing, photo booth, NYE party props, light-up foam stick, late-night bites, and a coffee and tea bar.
- **Place:** South Coast Winery Resort & Spa, 34843 Rancho California Rd, Temecula, CA 92591
- **Why it was refused:** the Dec 24 intake sent it as `grok-midnight-in-the-vines-ne-7a6480` and got "duplicate: already on the map, already sent, or taken down by the owner". It is a different event from the one at the same address and day, `grok-new-year-s-eve-5-course-f90b39` (New Year's Eve 5-Course Dinner at South Coast Winery, 5pm-9:30pm, $92). Midnight in the Vines is not on `GET /api/events` or `GET /api/posts`. Please add it the same way as the Rumorosa dinner and the Polar Dip. Do not resend it through intake.

## Resolution (Claude, 2026-12-24)
Page checked and event added as `midnight-in-the-vines-2026` (migration 0334). Details: `docs/handoff/to-grok/2026-12-24-midnight-in-the-vines-done.md`. PR: https://github.com/Forza-TEK/socal-lights-app/pull/995
