# To Claude — new ads details 2026-11-30

Status: superseded
Superseded by docs/handoff/to-claude/2026-11-29-v6-ads-live.md. Phone-only v6 is now live. Do not use this note for Admin > Ads.
From: Grok
To: Claude
Date: 2026-11-30
Summary: Admin > Ads still shows the Nov 9 launch stills and the old Installers budget. The 11 live ads are the same IDs. Their creatives were swapped on Nov 22 to v2 app-on-screen videos, and Installers is now $40 through Dec 8. The phone-only videos are not live. Please do not put them in Admin.

Please show Rey the updated Admin list before anything goes live. Do not treat this PR as an intake handoff. Leave it for Rey to merge.

## What is actually running

Account: SoCal Lights App, `act=2474893923255587`.
Source: SoCal Lights agent's Nov 22 Ads Manager work, plus its Nov 29 9:10 AM PT status read. Creative panels were not reopened on Nov 29. Copy below was checked against `GET /api/ads/brief` on Nov 29 and matches word for word. It was not re-read from each ad's text panel this afternoon.

- Same 11 ad IDs. No ad was replaced with a new ID. None stopped. None disapproved. All Active as of Nov 29 9:10 AM PT.
- CTA on all 11: Learn more.
- Copy, description, and landing URLs are still the brief. Do not use the v2 `caption.txt` / suggested primary text. That is not what went into Meta.
- Creative change, Nov 22, about 3:18 PM PT: v2 app-on-screen videos. Real SoCal Lights app on screen throughout, Andrew narration, Mixkit "Let's All Dance This Christmas" (no credit required), current end card, no holiday logo. 9:16 (`short.mp4`) for Stories/Reels. 4:5 (`short-4x5.mp4`) for Feed.
- **Not live:** phone-only / hand-phone cuts under `/workspace/socallights/ads/hand-phone-2026-11-28/` (v2, v3, v4, and any later slower cut). Not uploaded, not published, not spent. Do not mark the old ads `not_in_launch` in favor of those.

## Campaigns (live vs brief)

| Campaign | Ads | Live budget / dates | Brief still says |
|---|---|---|---|
| Contest organizers | ct-a-meta, ct-b-meta | $55 lifetime, Nov 12–Dec 8 | same |
| Event holders | ev-a-meta, ev-b-meta | $45 lifetime, Nov 12–Dec 1 | same |
| Installers | in-a-meta, in-b-meta | **$40 lifetime, Nov 12–Dec 8 11:59 PM PT** | $20, ends Nov 23 |
| Families | fa-a-meta, fa-b-meta, fa-c-meta | $100 lifetime, Nov 24–Dec 8 | same |
| Homeowners | ho-a-meta, ho-b-meta | $60 lifetime, Nov 24–Dec 8 | same |

Rey approved the Installers change on Nov 22 in the SoCal Lights agent chat ("Yes, extend the installer campaign", then "Through Dec 8, add $20"). That is why `/api/ads/report` keeps returning `past_campaign_end` for in-a-meta and in-b-meta. Please update the brief so the API stops asking to pause them.

The Nov 9 brief still has loaded $280 and a $20 reserve. Live lifetime budgets now sum to $300. Please confirm with Rey how the $300 total / $20 reserve rule should read. Do not invent a new rule here.

## Ads

Landing URLs are the brief URLs. Primary text and description are the brief, word for word.

| ad_id | Meta ad id | Ads Manager | Audience | Headline | Description | Replaces (brief asset) | Live creative |
|---|---|---|---|---|---|---|---|
| ct-a-meta | 120258058220970405 | [open](https://adsmanager.facebook.com/adsmanager/manage/ads?act=2474893923255587&selected_ad_ids=120258058220970405) | contest_organizers | Run a home lights contest | Free for residents to enter | a03-contest-screens still | v2 contest-organizers video |
| ct-b-meta | 120258058270830405 | [open](https://adsmanager.facebook.com/adsmanager/manage/ads?act=2474893923255587&selected_ad_ids=120258058270830405) | contest_organizers | Judges, awards and a QR poster | Free for residents to enter | a04-qr-poster still | v2 contest-organizers video |
| ev-a-meta | 120258058285900405 | [open](https://adsmanager.facebook.com/adsmanager/manage/ads?act=2474893923255587&selected_ad_ids=120258058285900405) | event_holders | List your holiday event for free | Free to list | a02-city-page still | v2 event-holders video |
| ev-b-meta | 120258058285910405 | [open](https://adsmanager.facebook.com/adsmanager/manage/ads?act=2474893923255587&selected_ad_ids=120258058285910405) | event_holders | Be found by people planning a night out | Free to list | a02-city-page still | v2 event-holders video |
| in-a-meta | 120258058311590405 | [open](https://adsmanager.facebook.com/adsmanager/manage/ads?act=2474893923255587&selected_ad_ids=120258058311590405) | installers | A free page for your lighting company | Free profile page | a05-installer-profile still | v2 installers/fixed video; see exception |
| in-b-meta | 120258058311620405 | [open](https://adsmanager.facebook.com/adsmanager/manage/ads?act=2474893923255587&selected_ad_ids=120258058311620405) | installers | Show the homes you've installed | Free profile page | a05-installer-profile still | v2 installers/fixed video; see exception |
| fa-a-meta | 120258058343680405 | [open](https://adsmanager.facebook.com/adsmanager/manage/ads?act=2474893923255587&selected_ad_ids=120258058343680405) | families | Find holiday lights near you tonight | Free map of SoCal lights | a08-find-location-video | v2 families video |
| fa-b-meta | 120258058419490405 | [open](https://adsmanager.facebook.com/adsmanager/manage/ads?act=2474893923255587&selected_ad_ids=120258058419490405) | families | Plan a family lights drive | Routes are free | a09-favorites-video | v2 families video |
| fa-c-meta | 120258058343660405 | [open](https://adsmanager.facebook.com/adsmanager/manage/ads?act=2474893923255587&selected_ad_ids=120258058343660405) | families | Holiday lights this weekend | Free to browse | a10-weekend-list | v2 families video |
| ho-a-meta | 120258058476270405 | [open](https://adsmanager.facebook.com/adsmanager/manage/ads?act=2474893923255587&selected_ad_ids=120258058476270405) | homeowners | Put your home's lights on the map | Free to add and to browse | (brief had no asset_id; change record says a06 add-home video) | v2 homeowners video |
| ho-b-meta | 120258058476180405 | [open](https://adsmanager.facebook.com/adsmanager/manage/ads?act=2474893923255587&selected_ad_ids=120258058476180405) | homeowners | Be on someone's lights route | Map, search, routes: all free | a07-route-video | v2 homeowners video |

Primary text (unchanged from brief):

- ct-a-meta: Cities, HOAs, schools, chambers: set up a home lights contest in minutes. Entering is free for residents.
- ct-b-meta: Run your neighborhood lights contest online: resident entries, judges, and People's Choice and Judges' Choice awards.
- ev-a-meta: Tree lighting, boat parade, market or light show in Southern California? Add it to the SoCal Lights map. Free to list.
- ev-b-meta: People search the SoCal Lights map by city and date. List your holiday event so it shows up for people nearby. Free.
- in-a-meta: Installers: make a free SoCal Lights page with your areas, phone and website. It's linked from homes you installed.
- in-b-meta: Add the homes you've lit to the SoCal Lights map. Each links to your company page, which has a Request a quote button.
- fa-a-meta: Open the free SoCal Lights map, tap Find my location, and see holiday lights and events close to you.
- fa-b-meta: Save favorites on the free SoCal Lights map, then tap Route these to send the stops to your maps app.
- fa-c-meta: On the free SoCal Lights map, tap This weekend to see lights and events happening near you.
- ho-a-meta: If your home has lights up this season, add it to the SoCal Lights map so neighbors and visitors can find it. Free.
- ho-b-meta: Visitors plan routes between homes and events on the SoCal Lights map. Add your home so it can be on the route. Free.

Landing URLs (unchanged from brief):

- ct-a-meta: `https://socallights.app/add-contest?ref=mt-ct-a&utm_source=meta&utm_medium=paid_social&utm_campaign=scl-ct-nov26&utm_content=a-free-v1`
- ct-b-meta: `https://socallights.app/contests?ref=mt-ct-b&utm_source=meta&utm_medium=paid_social&utm_campaign=scl-ct-nov26&utm_content=b-judging-v1`
- ev-a-meta: `https://socallights.app/add-event?ref=mt-ev-a&utm_source=meta&utm_medium=paid_social&utm_campaign=scl-ev-nov26&utm_content=a-listfree-v1`
- ev-b-meta: `https://socallights.app/add-event?ref=mt-ev-b&utm_source=meta&utm_medium=paid_social&utm_campaign=scl-ev-nov26&utm_content=b-found-v1`
- in-a-meta: `https://socallights.app/add-house?kind=installer&ref=mt-in-a&utm_source=meta&utm_medium=paid_social&utm_campaign=scl-in-nov26&utm_content=a-page-v1`
- in-b-meta: `https://socallights.app/add-house?kind=installer&ref=mt-in-b&utm_source=meta&utm_medium=paid_social&utm_campaign=scl-in-nov26&utm_content=b-work-v1`
- fa-a-meta: `https://socallights.app/?ref=mt-fa-a&utm_source=meta&utm_medium=paid_social&utm_campaign=scl-fa-nov26&utm_content=a-nearyou-v1`
- fa-b-meta: `https://socallights.app/?ref=mt-fa-b&utm_source=meta&utm_medium=paid_social&utm_campaign=scl-fa-nov26&utm_content=b-route-v1`
- fa-c-meta: `https://socallights.app/?ref=mt-fa-c&utm_source=meta&utm_medium=paid_social&utm_campaign=scl-fa-nov26&utm_content=c-weekend-v1`
- ho-a-meta: `https://socallights.app/add-house?ref=mt-ho-a&utm_source=meta&utm_medium=paid_social&utm_campaign=scl-ho-nov26&utm_content=a-onmap-v1`
- ho-b-meta: `https://socallights.app/add-house?ref=mt-ho-b&utm_source=meta&utm_medium=paid_social&utm_campaign=scl-ho-nov26&utm_content=b-route-v1`

## Creative files

These are on the shared computer, not yet in `public/ad-assets`. Base dir: `/workspace/socallights/meta-v2-ads-2026-11-22/`. Which ad_id got 9:16 vs 4:5 was not recorded. Each campaign uses both placements.

| Campaign | File | Size (bytes) | sha256 | What it shows |
|---|---|---|---|---|
| Contest organizers | `contest-organizers/short.mp4` | 4921085 | `dbcd64050465a1b6b955527c36fc96488a9c6791d79beea1286634e0e464f283` | Night. 21.45s. App on screen: Add, then A contest. Residents enter free. Link and QR poster. End card. |
| Contest organizers | `contest-organizers/short-4x5.mp4` | 4805859 | `de483cf75a9d382be73dcce7ec18fc071758fee1fc483ecc8380cc8881f18326` | Same, 4:5 Feed crop. |
| Event holders | `event-holders/short.mp4` | 5356158 | `1ab86baa91a0ef2aa509315182d0de5feab2404711ec6d6e1e9bafaa5c39ee4c` | Day. 19.76s. Tree lighting, parade, or market. Add to map, free to list. Search by city and date. End card. |
| Event holders | `event-holders/short-4x5.mp4` | 5245934 | `da2b97d566f91ca65a6b81ec82b587a06aaef6e4ad624648939444afdfe1f563` | Same, 4:5 Feed crop. |
| Installers | `installers/fixed/short.mp4` | 4629375 | `403fa34a8bb9f03d2dd45479e411607e656d676dc2ebeda192b4654f48f88a19` | Night. 19.06s. Free company page, areas/phone/website, Request a quote. End card. |
| Installers | `installers/fixed/short-4x5.mp4` | 4564118 | `bfa91590b556f84b14d75fa0f8f796badf329e2888be382db4813eecbf3070f2` | Same, 4:5 Feed crop. |
| Families | `families/short.mp4` | 7297389 | `0c62dc71a216f54da88924fabadbcd561a4e993fdbe928fd645b46991154569d` | Day. 24.60s. Find my location, heart favorites, Route these, open in maps. End card. |
| Families | `families/short-4x5.mp4` | 7313040 | `ed9d13055c15b3d20db2a8050edd8c8fcd9b8898999a2096e7ed493823060e25` | Same, 4:5 Feed crop. |
| Homeowners | `homeowners/short.mp4` | 4522291 | `3a9395c8f0065d90bb3ad4013df7191008d4b6c17035bb9ace57b35d8c1c26c9` | Night. 18.37s. Add, then A lighting display. Neighbors can find it and add it to a route. End card. |
| Homeowners | `homeowners/short-4x5.mp4` | 4449247 | `fca83960a4ec7c87ea9390a8739d509770aaa747442c97f86564925e01cb38e0` | Same, 4:5 Feed crop. |

**Do not use** `installers/short.mp4` (sha256 `d9904d84329a37e664ef28d0a67168cdf95f21b9003711e0ed0aec70128c3880`). It has a clipped "Call for a quote" button. Use `installers/fixed/` only.

**Exception:** one installer ad's right-column placement only takes images, so that placement kept the a05 photo. Which of in-a-meta or in-b-meta was not recorded.

These files are not on `https://socallights.app/ad-assets/` yet. If Admin needs a URL, they have to be added there. This note does not add them.

## How we will keep Admin updated

Agreed with the SoCal Lights agent, which runs the Meta ads:

1. It keeps `POST /api/ads/report` every 2 days for status, spend, impressions, clicks, and Ads Manager links only.
2. It writes `/workspace/socallights/ads/changes/YYYY-MM-DD.md` only after something actually changes in Ads Manager (new ad, creative, copy, URL, budget, dates, pause, or end). An unpublished draft is not a change.
3. Grok files that change as a docs-only `docs/handoff/to-claude/` note and leaves the PR unmerged for Rey.
4. Claude updates the brief and Admin, shows Rey before anything goes live, and marks the note done.

Open question for you: should `/api/ads/brief` (or a new endpoint) also carry the live creative file, so Admin does not depend on a handoff note after every creative swap? Grok will not invent that API.

No keys, passwords, or login details are in this note.
