# Admin module audit, Dec 8, 2026

Scope: `public/admin/` (front end), `functions/api/admin/` and `functions/admin/` (server), the shared helpers they use. Method: four read-only code audits in the Ponytail style (money handlers, content and people handlers, security and platform layer, front end), plus an Impeccable design critique (two isolated reviewers: design review and detector evidence) and an Impeccable technical audit (measured with axe-core and Playwright against the admin running locally with the dev login bypass). Nothing was run against production. Findings were reported by the reviewers; the ones marked "checked" were also confirmed in the code by the person who wrote this file.

**Scores.** Impeccable critique: 28/40 (Good, typical). Impeccable audit: 14/20 (Good): accessibility 3, performance 2, theming 3, responsive 3, implementation integrity 3. Detector: 6 static findings, 2 real and minor, 2 false positives, 1 dead CSS, 1 vendor style. axe-core on 7 screens in light and dark: 3 failing rules, the same elements on every screen.

**What is solid.** Cloudflare Access sign-in check (signature, audience, expiry), the same-origin rule on changes, no state-changing GET, every server value in the pages escaped, two-tap confirms on destructive buttons, typed-name delete for contests, undo toasts, the event merge (preview, guards, restore copy, tests), one file per screen on the server, the shared `kit.js`, responsive shell (side menu, rail, bottom bar), reduced-motion alternatives, no console errors, no overflow at 390 or 320 px.

## Fixed in this batch (PR #906)
| What | Where |
|---|---|
| Orders list showed only the newest 500; an old order that needs you was counted in the badge but not listed (checked) | `functions/api/admin/orders.js` |
| Unpublishing a submitted event deleted it with no restore copy; publishing again lost photos, clip and corrections (checked) | `functions/api/admin/submissions/[id].js` |
| Four admin write areas left no audit line (partner grants, event video, event photos, do-not-contact changes); now every other change is logged by area and action, never the body (checked) | `functions/api/admin/_middleware.js` |
| "Act as" could opt a person in to the monthly email (fake consent); now only opt-out | `functions/api/me/newsletter.js` |
| Admin locked out for up to an hour after Cloudflare rotates its signing keys; the key fetch could hang | `functions/_lib/util.js` |
| A refunded order could flip back to "disputed" on a late dispute event | `functions/_lib/featured.js` |
| Revoking a comp that does not exist answered ok; releasing a partner slot was two separate writes | `functions/api/admin/passes.js`, `partner.js` |
| Bulk approve and decline buttons stayed armed after the count changed, so one tap went ahead with no warning text | `public/admin/kit.js`, `admin.js` |
| Search box ARIA error (now a real combobox); logo link names; `role="alert"` on a details element; placeholder contrast 4.1 to the theme muted colour; Halloween orange 3.58:1; unthemed reds; gradient wordmark; map library no longer blocks the first paint | `index.html`, `admin.css`, `admin.js` |
| Dashboard redesign: what needs you first, one quiet system line with a plain consequence, one compact "at a glance" card instead of eight tiles, Data health folded to one line, reference sections folded on every screen size, no file path on the page | `admin.js`, `admin.css` |

Tests: `tests/admin-audit-fixes.test.mjs` (7).

## Still open, ranked (smallest safe fixes first)
**Money.** (1) A failed Stripe refund can be impossible to retry for 24 hours (fixed idempotency key), a non-2xx can show "Nothing was refunded" when it may have gone through, no timeout: `orders/[id].js:40-42`, `_lib/stripe.js:50`. (2) Revenue never goes down for a lost dispute or a partial refund: `_lib/revenue.js:6-8`. (3) Placements list has no limit: `placements.js:11-13`.

**Content and people.** (4) Installer merge drops the list-card stats, strands auto-renew, and forgets the owner email: `installers/[id].js:57-95`. (5) Deleting an event ignores the guards merge uses (contest pin, pending claim, partner slot) and is not one batch: `events/[id].js:98-108`. (6) Houses, submissions and claims lists stop at 500/200 with no "showing N of M": `posts/index.js:23,28`. (7) Admin event edit overwrites newer changes (no "changed since you opened it" check); revert undoes later admin fixes: `events/index.js:120-181`, `revert.js:68-71`. (8) Users list and CSV run nine unindexed subqueries per user: `users/index.js:72-92`. (9) Normalize can rewrite locked contest names and has no test: `normalize.js:31-53`. (10) Smaller: a contest edit clears a held rename request; orphan-homes does one query per home; installer take-down misses homes beyond 100; contest delete leaves change-log rows.

**Security and platform.** (11) The Access `iss` claim is optional and any valid Access identity becomes full admin (fine while the policy is one person; add an allow-list). (12) Act-as is logged thinly (page open not logged, every read is).

**Front end.** (13) Save (new event) and Grant comp never lock: a double tap makes two. (14) Tapping outside an edit window or pressing Escape throws away typing. (15) A slow reply can paint over the screen you moved to (one counter fixes it). (16) Back button and deep links: phantom history steps; event links are not bookmarkable. (17) "Today" is fixed when the page loads. (18) Leaving the event editor by the menu leaks a map; resize listeners pile up. (19) Every view change re-downloads whole lists. (20) Front-end logic has only text-match tests; the same code is pasted several times (open-record page x8, `kv` x3, three ask windows, three money formatters).

**Design (Impeccable).** (21) Navigation is 23 items with five overlapping inboxes (Reports, Submitted events, Event claims, From Grok, Replaced records): one Inbox with filters and one count, "Contest passes" under Contests, System items grouped; aim for 10 to 12 top-level items. (22) Waiting lists make you open every record to approve or decline: Approve and Decline on the row, a bulk bar only when something is ticked. (23) Events page has 8 view tabs and 4 filters at once. (24) "Mark refunded" asks nothing about amount or customer. (25) Edit windows have no focus trap, no inert background, no focus return. (26) Row checkboxes are 24 px (44 px target). (27) Load rarely used tab code on demand; self-host the font.

## Compared with an industry-standard admin
Frameworks such as react-admin, Django admin and Filament organise an admin as **resources**: each resource (houses, events, orders...) has a list, a detail, an edit and a create view built from shared parts, registered once in a central list that drives the menu, the routes and the permissions, over one data layer; access control, undo/soft delete and an audit log come with it (react-admin ships access control and undo in the open edition; permissions by role, soft delete, versioning and audit log in the paid one). OWASP ASVS is the usual security checklist for the admin interface (authentication, authorisation, logging); the individual requirement numbers were not read for this audit.

| Standard practice | This admin |
|---|---|
| One module per resource (list, detail, edit, create) | Server: yes, one file per screen (56 files). Front end: no, one 1,877-line `admin.js` with about 40 shared variables; five screens (`partner`, `grok`, `emails`, `help`, `chat`) already live in their own modules |
| One registry drives menu, routes, permissions | Partial: `TABS`/`TITLES` in `admin.js`, but the menu is hand-written in `index.html` (23 buttons) and the phone has a second map |
| One list pattern (columns, filters, sort, paging, bulk bar) and one detail pattern | Inconsistent: tables on some screens, cards on others; four different row-button sets; filters differ per screen |
| Roles and permissions | None: one owner behind Cloudflare Access; any identity Access lets in is full admin (see 11) |
| Audit log of every change, with who and when | Yes, now for every area (was 18 of 22); per-record history and before/after exist only for events |
| Soft delete, undo, versioning | Events: tombstone and Recently deleted (and now unpublish). Admin edits: no history and no "changed since you opened it" check |
| One confirmation pattern keyed to severity | Three styles (tap again, typed name, reason dialog), good severity logic |
| Accessibility baseline | Good base; 3 axe rules failed (fixed); focus trap still missing |
| Tests for the logic | Server: good. Front end: text matches only |

Suggested order: (1) the small open server fixes above; (2) menu consolidation and Approve/Decline on rows (the two changes that save the owner the most taps; they are product choices, so they need the owner's say); (3) split `admin.js` one screen at a time into modules like `grok.js`, with one shared list and one shared record page in `kit.js`; (4) a test that every admin write handler leaves an audit line.
