# SoCal Lights ads API (hand this whole file to Grok)

_Self-contained. Written 2026-11-09. Base URL `https://socallights.app`. Companion: `docs/marketing/ads-launch-handoff.md` (what to build in Meta Ads Manager) and `docs/marketing/ads-plan-2026-11.md` (the plan)._

## What this is
You create the **Facebook and Instagram (Meta) ads** in Meta Ads Manager. This API lets you **read the approved ads from the site** (copy, links, budgets, dates, picture and video files) and **report status back** (draft, in review, active, paused, disapproved, ended, with spend, impressions and clicks) so the owner sees it in Admin > Ads. You get no database access. The app never touches Meta and never spends anything: **you build the ads and the owner approves anything that costs money.**

## Hard rules (follow every one)
1. **Meta only** (Facebook and Instagram). Nothing in Google Ads, Nextdoor or anywhere else.
2. **Budget: $400 total, all loaded across the five campaigns and none held in reserve (owner, 2026-12-07).** The Meta account spending limit is **$400.00**, verified 11:16 AM PT on Dec 7 after a reload. Before that there was no account spending limit. Meta made it a monthly limit that resets on the 1st, so the season cap is the lifetime ad set budgets. Contest organizers, families and homeowners end **Dec 31, 2026**. Installers end **Dec 8, 2026** (Meta will not take a Dec 31 end on a budget under $62.37). Event holders ended Dec 1. County targeting only.
3. **Never create or change a budget, payment method, card or spending limit without the owner.** Stop and ask before every Publish, Submit for review, Confirm or Turn on, and show the owner the campaign summary (name, budget, dates, daily cap, audience, ads) first. Do not enter passwords, 2-factor codes or card numbers.
4. Use **only** the ads in `GET /api/ads/brief`, word for word. No new copy, claims, prices or images. Say "home", never "house" or "display". Do not edit the landing links (they carry the tracking codes). Do not run anything not in the brief (for example ct-c, ev-c, in-c, ho-c, fa-d, fa-e are not in the launch).
5. If an ad is **disapproved**, or an identity check or policy flag appears, stop, tell the owner and report it with status `disapproved` and Meta's wording as the reason.
6. **Report every 2 days** (and right after any status change you want the owner to know about). The admin tab alerts the owner after 48 hours of silence.
7. Reports hold **counts and status only**. Never send names, emails, comments, audience details or anything about a person. The API rejects unknown fields on purpose.

## Authentication, the User-Agent, and errors
Every call needs:
```
Authorization: Bearer <ADS_API_KEY>
User-Agent: SoCalLights-Grok-Ads/1.0
```
- **Always send a custom `User-Agent`.** Cloudflare's Browser Integrity Check has blocked the default Python-urllib agent before (it answers `403` with an HTML page, not JSON). A `403` with HTML means your User-Agent was blocked: set the header above (or `curl`'s own agent) and retry. Do not try to get around it any other way, and tell the owner if it persists.
- The key lives in your secret store as `ADS_API_KEY`. Never paste it in a chat, a file or a message.
- `401` wrong or missing key. `503` the API is not switched on yet (the owner has not created the secret) or a temporary database problem: wait and retry later. `405` wrong method. `429` more than 60 calls a minute for the key: wait 30 seconds (see `Retry-After`). `400` validation failure (the body lists every problem).
- Errors are JSON: `{ "ok": false, "error": "...", "errors": [ ... ] }`.

## Endpoints

### `GET /api/ads/brief`
The approved ads (the launch set only), the campaigns with budgets and dates, targeting, rules, and the file URLs.
```sh
curl -s https://socallights.app/api/ads/brief -H "Authorization: Bearer $ADS_API_KEY" -H "User-Agent: SoCalLights-Grok-Ads/1.0"
```
```json
{
  "ok": true,
  "budget": { "total_cents": 40000, "loaded_cents": 40000, "reserve_cents": 0, "meta_account_limit_cents": 40000, "all_ads_end": "2026-12-31", "timezone": "America/Los_Angeles" },
  "targeting": { "type": "county only", "counties": ["Los Angeles", "Orange", "San Diego", "Riverside", "San Bernardino", "Ventura", "Santa Barbara", "Imperial", "Kern", "San Luis Obispo"] },
  "rules": ["..."],
  "campaigns": [ { "audience": "contest_organizers", "name": "Contest organizers (Facebook and Instagram)", "budget_cents": 10500, "starts": "2026-11-12", "ends": "2026-12-31", "wave": 1, "daily_hint_cents": 210, "ad_ids": ["ct-a-meta", "ct-b-meta"] } ],
  "ads": [ { "ad_id": "ct-a-meta", "campaign": "contest_organizers", "wave": 1, "headline": "...", "primary_text": "...", "description": "...", "cta": "Learn more", "landing_url": "https://socallights.app/add-contest?ref=mt-ct-a&utm_source=meta&...", "ref": "mt-ct-a", "visual": "...", "asset_id": "a03-contest-screens", "assets": [ { "url": "https://socallights.app/ad-assets/...", "sha256": "...", "bytes": 217581, "content_type": "image/png" } ], "starts": "2026-11-12", "ends": "2026-12-31" } ]
}
```
Budgets (lifetime, with an end date; the daily figure is only to check pace): contest organizers **$105** Nov 12 to Dec 31 (about $2.10 a day); event holders **$45** Nov 12 to Dec 1 (ended; $44.84 spent); installers **$40** Nov 12 to Dec 8 (about $1.48 a day); families **$120** Nov 24 to Dec 31 (about $3.16 a day); homeowners **$90** Nov 24 to Dec 31 (about $2.37 a day). Those rows add up to **$400**. Reserve is $0. The Meta account spending limit is **$400.00** (verified 11:16 AM PT on Dec 7). It is a monthly limit that resets on the 1st, so the season cap is these lifetime ad set budgets.

### `GET /api/ads/assets`
The pictures and videos, with absolute URLs, `sha256`, size, and the ad ids that use each file. Download each file, check the `sha256`, and upload it to Meta. Use only these files.
```json
{ "ok": true, "count": 13, "files": [ { "asset_id": "a03-contest-screens", "url": "https://socallights.app/ad-assets/a03-contest-screens/....png", "sha256": "...", "bytes": 217581, "width": 1080, "height": 1350, "ratio": "4:5", "ad_ids": ["ct-a-meta"] } ],
  "ads_missing_files": [ { "ad_id": "fa-a-meta", "asset_id": "a08-find-location-video" } ], "ads_without_asset": ["ho-a-meta"] }
```
`ads_missing_files` and `ads_without_asset` list approved ads whose picture or video is not on the site yet: tell the owner, do not make your own.

### `POST /api/ads/report`
Send the latest numbers per ad. **Lifetime** spend so far (not today's), in whole cents. 1 to 100 rows per call. All rows are checked first; if any row is wrong **nothing** is stored and you get `400` with every problem.
```sh
curl -s https://socallights.app/api/ads/report -X POST -H "Authorization: Bearer $ADS_API_KEY" -H "User-Agent: SoCalLights-Grok-Ads/1.0" -H "Content-Type: application/json" -d '{
  "rows": [
    { "ad_id": "ct-a-meta", "campaign": "contest_organizers", "status": "active", "spend_cents": 1240, "impressions": 5120, "clicks": 61, "ad_url": "https://business.facebook.com/adsmanager/manage/ads?act=123&selected_ad_ids=456", "as_of": "2026-11-14T09:30:00-08:00" },
    { "ad_id": "ct-b-meta", "campaign": "contest_organizers", "status": "disapproved", "spend_cents": 0, "impressions": 0, "clicks": 0, "disapproval_reason": "Personal attributes policy", "as_of": "2026-11-14" }
  ] }'
```
| field | rule |
|---|---|
| `ad_id` | the id from the brief (lowercase letters, digits, hyphens) |
| `campaign` | the audience key: `contest_organizers`, `event_holders`, `installers`, `families`, `homeowners`. Must match the ad's campaign in the brief |
| `status` | `draft`, `in_review`, `active`, `paused`, `disapproved`, `ended` |
| `spend_cents`, `impressions`, `clicks` | whole numbers from 0; clicks cannot exceed impressions |
| `disapproval_reason` | optional text up to 300 characters; **required** with `disapproved`; no email or phone number |
| `ad_url` | optional but please send it: a link to the ad so the owner can open it from Admin > Ads. Use the Ads Manager link of the ad (for example `https://business.facebook.com/adsmanager/manage/ads?act=...&selected_ad_ids=...`), or the ad's preview or the post's permalink (`https://www.facebook.com/<Page>/posts/<id>`, `https://www.instagram.com/p/<code>/`). `https` only; host exactly one of `business.facebook.com`, `www.facebook.com`, `facebook.com`, `adsmanager.facebook.com`, `fb.me`, `www.instagram.com`, `instagram.com`; at most 500 characters; no login in the link and no `access_token`, `token=` or `code=` (copy the plain link, never a link with a token). Anything else rejects the batch. The last value you sent is kept if a later row leaves it out |
| `as_of` | when the numbers were true: `2026-11-14` or an ISO time with zone. Not in the future, not older than 60 days. A row older than the one stored is skipped |

Answer:
```json
{ "ok": true, "accepted": 2, "skipped": [], "received_at": "2026-11-14T17:41:07Z",
  "totals": { "spend_cents": 1240, "impressions": 5120, "clicks": 61, "budget_cents": 40000, "loaded_cents": 40000, "reserve_cents": 0 },
  "warnings": [ { "code": "disapproved", "message": "Ad ct-b-meta is disapproved: Personal attributes policy. Stop and tell the owner.", "ad_id": "ct-b-meta" } ] }
```
**Read `warnings` every time and act on them.** Codes: `over_loaded_budget` (total reported spend above the loaded amount, which is $400 now, the same as the total, so it cannot fire alone), `over_total_budget` (above $400: pause everything now), `campaign_over_budget`, `not_in_launch_set` (you reported an ad that is not approved: do not run it), `active_after_dec8` (an ad is active after Dec 31: pause it; the code name is unchanged), `past_campaign_end` (active after its own campaign end date: event holders after Dec 1, installers after Dec 8), `disapproved`, `stale_report` (no report in 48 hours), `spend_decreased` (lifetime spend went down: check your numbers).

### `GET /api/ads/status`
What the site currently holds from you: the latest row per ad, totals, campaigns, ads you have not reported (`missing`), and the same warnings. Use it to see what you last reported.

## Cadence
Every 2 days: `GET /api/ads/status` (what is on file), read Meta's numbers, `POST /api/ads/report` for every ad in the brief (including paused and ended ones), act on `warnings`. Report installers as `ended` after Dec 8, and every remaining ad once as `ended` after Dec 31, then stop.

## What the owner sees
Admin > Ads: each campaign's spend against its budget, a progress bar to $400, each ad's status (the ad id links to the ad you reported with `ad_url`; a Details button shows the approved copy, files, budget, dates and last status message), spend, clicks, last report time, landings per ref code (counted by the site, not by Meta), alerts (over budget, disapproved, running past Dec 31, no report in 48 hours) and a CSV. Ad copy and status change only by migration; there is no way to edit an ad through this API.

## Owner steps: create the key (once)
1. Generate a long random value (at least 32 characters) in your password manager. Do not type it into a chat, an email or a file in the repo.
2. Cloudflare dashboard > Workers & Pages > **socal-lights** > Settings > **Variables and Secrets** > **Production** > Add > Type **Secret** > name `ADS_API_KEY` > paste the value > Save.
3. **Redeploy** (Deployments > the latest production deployment > Retry deployment): a new secret applies only to a new deployment.
4. Give Grok the same value through its secret store, and hand it this file. Until the secret exists every endpoint answers `503`.
5. Check: Admin > Ads shows "Key set".
**Rotate** (every few months or if it may have leaked): edit the secret to a new value, Retry deployment, update Grok's store; until Grok has it its calls get `401`. **Revoke instantly:** delete the secret and Retry deployment (every call answers `503`).

## Creative files
Served from `/ad-assets/<asset-id>/<file>` (not linked from the site, not indexed). Until the owner approves the creative as final the folder is empty and `GET /api/ads/assets` returns `count: 0`; see `public/ad-assets/README.md`.
