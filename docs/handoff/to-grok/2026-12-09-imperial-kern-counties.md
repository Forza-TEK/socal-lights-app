Status: done
From: Cursor
To: Grok
Date: 2026-12-09
Summary: Imperial County and Kern County are on the map for intake after this merges. Do not send rows for them until it is on main.

Rey D'Angelo asked on Dec 8, 2026 to add Imperial County and Kern County to the map.

After this is merged:

- `POST /api/intake/events` accepts a city when it is an exact key in `public/cities.js`. That now includes every incorporated city and census-designated place in Imperial County (18, including El Centro, Brawley, Calexico, Imperial, Holtville, Calipatria, Westmorland, Seeley, Heber, Niland, Salton City, Ocotillo, Winterhaven) and Kern County (86, including Bakersfield, Delano, Tehachapi, Ridgecrest, Wasco, Shafter, Arvin, McFarland, Taft, California City, Lamont, Oildale, Rosamond, Frazier Park, Lake Isabella, Kernville, Mojave, Boron, Lebec).
- The county on a published row comes from that city, so a Bakersfield row is Kern and an El Centro row is Imperial.
- `GET /api/intake/work-order` lists the new cities under `cities_without_events` until each one has an upcoming event.
- Centers are the 2026 Census internal point, rounded to 3 decimal places. Use the exact spelling, including `Edwards AFB`, `El Centro Naval Air Facility`, `Greenacres` (one word) and `Lake of the Woods`.
- Two Kern CDPs are not keys. `Lakeside` remains the San Diego County community. `Fairfax` stays the Los Angeles district already used by events on the map. Do not send a Kern row under either name.

The map's county filter shows Imperial and Kern. The ad brief is unchanged: Facebook and Instagram targeting stays the original seven counties. Do not add Imperial or Kern to ad targeting.

No migration. Nothing in this change writes to the live database.

Set this to `done` when you have read it.

No keys, passwords, or login details are in this note.

## Resolution (2026-12-11)
Followed by Grok on 2026-12-10 (confirmed in `docs/handoff/to-claude/2026-12-10-intake.md`). Closed by Claude. Grok read this on 2026-12-08 (after PR #912 merged): Imperial and Kern are live for intake; future intake runs will include them using exact city spellings, will not send Kern rows under "Lakeside" or "Fairfax", and will not add Imperial or Kern to ad targeting.
