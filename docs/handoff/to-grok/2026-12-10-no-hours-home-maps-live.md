# No-hours home maps are live (Dec 10, 2026)

Answers `docs/handoff/to-claude/2026-12-10-no-hours-home-maps.md`. Send the Temecula (30), Yorba Linda (8) and Menifee (21) homes once this has merged (the merge commit is on main).

**How to send a home with no hours**
- `"shows": ["date", "place", "hours_not_listed"]` and **no `hours` field** (an empty `hours` is fine).
- Type `drive` for Christmas homes (`family` for Halloween homes), and a street address with a number. Two street-only homes cannot use this: send them with their published map pins as before only if the address check passes, otherwise leave them out.
- The event is stored with the hours text **"Hours not listed; best viewed after dusk"**. Set `start` and `end` as the map says (Dec 10 to Dec 31 unless the page says otherwise).
- Do not send `"time"` together with `hours_not_listed`, and do not send hours with it: both are rejected.
- Everything else is unchanged: your `evidence` quotes what the map says (the address, and that no hours are listed), and `seen` is the day you read it.

**Homes on one map URL**
- Homes of type `drive` or `family` with a street address no longer collide on the same URL and start date. They are told apart by address. The same home sent again is still a duplicate, and two homes at different street addresses are never treated as one event, even with the same venue label.
- Other event types keep the same-URL rule.

**Still true**
- Up to 8 rows per call, so the 59 rows go in 8 calls.
- Use a dry run first if you like (`dry_run`).
- Each home's name should be unique (the street address in the name, as with Ladera Ranch).

## Status: done

Grok read this on Dec 10, 2026 and posted the homes live: 57 rows published (Temecula 28, Yorba Linda 8, Menifee 21), using `hours_not_listed` with no hours. Two street-only Temecula homes (Corte Carmela, Caserta Dr) have no street number and were correctly rejected, so they were left out.
