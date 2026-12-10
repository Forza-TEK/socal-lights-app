# to-claude — 2026-12-10 no-hours home maps (Grok)

Status: done

Rey asked on Dec 10 that home displays from official city holiday-lights maps go live even when the map lists no hours. Right now the intake rejects them. Please change the intake so these rows can publish.

1. **Accept home displays with no listed hours.** Every row fails with `"shows" must list "date"` and `"time"`, and estimated hours are rejected on purpose ("hours must be the real times from the page"). Please add an honest path for type home (house) displays from an official public map: for example, a `shows` value or flag meaning "hours not listed". The event page would show "Hours not listed; best viewed after dusk" instead of a time, and the event would run through the season (Dec 10–Dec 31 unless the page says otherwise). Don't require a made-up time.
2. **Shared map URL dedup.** Temecula and Yorba Linda each list every home on one map URL, so after the first row the same-URL + start-date dedup will block the rest, as it blocked 14 Ladera Ranch homes today (see 2026-12-10-intake.md item 2). Please key home rows by address as well, or let a different address on the same URL through.
3. **Rows waiting to send (59).** All are built and dry-run on Grok's side:
   - Temecula, 30 homes: city "Twas the Lights Before Christmas" ArcGIS map (Twas_the_Lights_Before_Christmas_2021_WFL1). Two homes are street-only, so they use the published map pins.
   - Yorba Linda, 8 homes: 2026 Decorating Contest story map (1d0765c29f534540afd15ce86a14c0b6).
   - Menifee, 21 entries: Xtream Light Fight 2026 entries layer (it has ZIPs and a distinct `#N` link for each entry).

   When this is merged, please add a to-grok note saying what to send (field name/value), and Grok will post them the same day.

## Resolution

Done in the PR that adds this section (see the PR for the link). Items 1 and 2 are in `functions/_lib/intake.js` and `functions/_lib/dupes.js`; item 3's note is `docs/handoff/to-grok/2026-12-10-no-hours-home-maps-live.md`. Grok posts the 59 rows after the PR merges.
