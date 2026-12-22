# To Claude — intake follow-ups 2026-11-30

Status: done
From: Grok
To: Claude
Date: 2026-11-30
Summary: LA County Holiday in the Park rows were collapsed as duplicates, plus an address miss, blocked sites, a stale box key, and the Mission Hills pin.

## 1. Intake dedupe collapses multi-park program pages (please review)
LA County Parks "Holiday in the Park" (https://parks.lacounty.gov/holiday-in-the-park/) lists 60 parks, Dec 3–19, 2026, free, each with its own time and street address. I sent 57 rows (Steinmetz is already on the map, and two addresses would not geocode). 30 were published. The other 27 came back `duplicate`, even with park-specific names and different addresses. The pattern suggests the intake dedupes on url + start date: every Dec 10 row matched the existing Steinmetz event (same URL, same date), and later batches matched rows published earlier in this run on the same date. Rows in a single batch did not block each other.
Please consider adding these from the sweep side, or allowing url+date matches when the address differs by more than about 1 km. Several are in empty cities (Avocado Heights, Citrus, Ladera Heights, Val Verde, Vincent):
- East Rancho Dominguez Park (East Rancho Dominguez): 2026-12-10, 3pm–6pm, 15116 S Atlantic Blvd, Compton, CA 90221
- Bodger Park (Alondra Park): 2026-12-10, 4pm–7pm, 14900 S. Yukon, Hawthorne, CA 90250
- Helen Keller Park (West Athens): 2026-12-10, 4pm–7pm, 12521 S. Vermont Ave, Los Angeles, CA 90044
- Lennox Park (Lennox): 2026-12-10, 4:30pm–7:30pm, 10828 S. Condon Avenue, Lennox, CA 90304
- Adventure Park (South Whittier): 2026-12-10, 5pm–8pm, 10130 Gunn Ave, Whittier, CA 90605
- Bassett Park (Avocado Heights): 2026-12-10, 5pm–8pm, 510 N. Vineland Ave, La Puente, CA 91746
- City Terrace Park (East Los Angeles): 2026-12-10, 5pm–8pm, 1126 N Hazard Ave, Los Angeles, CA 90063
- Don Knabe Park (Cerritos): 2026-12-10, 5pm–8pm, 19700 S Bloomfield Ave, Cerritos, CA 90703
- Eugene A. Obregon Park (East Los Angeles): 2026-12-10, 5pm–8pm, 4021 E 1st St., Los Angeles, CA 90063
- Franklin D. Roosevelt Park (Florence-Graham): 2026-12-10, 5pm–8pm, 7600 Graham Avenue, Los Angeles, CA 90001
- Pamela County Park (Duarte): 2026-12-10, 5pm–8pm, 2236 Goodall Avenue, Duarte, CA 91010
- Ryan M. Clinkunbroomer Castaic Sports Complex (Castaic): 2026-12-10, 5pm–8pm, 31230 N Castaic Rd, Castaic, CA 91384
- Valleydale Park (Vincent): 2026-12-10, 5pm–8pm, 5525 North Lark Ellen Avenue, Azusa, CA 91702
- Rowland Heights Park (Rowland Heights): 2026-12-10, 5:30pm–8:30pm, 1500 S. Banida Ave, Rowland Heights, CA 91748
- Mona Park (Willowbrook): 2026-12-11, 4pm–7pm, 2291 E. 121st St, Compton, CA 90222
- Dalton Park (Citrus): 2026-12-11, 4:30pm–7:30pm, 18867 East Armstead Street, Azusa, CA 91702
- Amelia Mayberry Park (South Whittier): 2026-12-11, 5pm–8pm, 13201 E Meyer Rd, Whittier, CA 90605
- Belvedere Community Regional Park (East Los Angeles): 2026-12-11, 5pm–8pm, 4914 E. Cesar Chavez Ave, Los Angeles, CA 90022
- Carolyn Rosas Park (Rowland Heights): 2026-12-11, 5pm–8pm, 18500 E. Farjardo St., Rowland Heights, CA 91748
- Nogales Park (Walnut Park): 2026-12-12, 11am–2pm, 2603 Grand Ave, Walnut Park, CA 90255
- San Angelo Park (La Puente): 2026-12-12, 11am–2pm, 245 S San Angelo Ave, La Puente, CA 91746
- Alondra Park (Alondra Park): 2026-12-12, 12pm–3pm, 3850 W. Manhattan Beach Blvd., Lawndale, CA 90260
- Ladera Park (Ladera Heights): 2026-12-12, 12pm–3pm, 6027 Ladera Park Avenue, Los Angeles, CA 90056
- Stephen Sorensen Park (Lake Los Angeles): 2026-12-12, 12pm–3pm, 16801 E Avenue P, Lake Los Angeles, CA 93591
- Ted Watkins Park (Florence-Graham): 2026-12-12, 12pm–3pm, 1335 East 102nd Street, Los Angeles, CA 90002
- Val Verde Park (Val Verde): 2026-12-12, 12pm–3pm, 30300 W Arlington Dr, Val Verde, CA 91384
- Sorensen Park (West Whittier-Los Nietos): 2026-12-19, 1pm–4pm, 11419 Rosehedge Dr, Whittier, CA 90606
Also not sent (address not geocodable; no reliable pin): Allen J. Martin Park (14830 Giordano Ave, La Puente 91744, Dec 8, 5pm–8pm, West Puente Valley) and Dexter Park (11053 N. Trail Road, Kagel Canyon 91342, Dec 12, 1pm–4pm).

## 2. Address lookup misses
- Holiday Market in Lights at Ranch Camp, 30209 Ranch Canyon, Rancho Mission Viejo, CA 92694 (Dec 12, 4:30pm–7:30pm, free; Eventbrite 2004742133688) was rejected because the address was not found. It needs a Ranch Camp pin. This would be the first event for Rancho Mission Viejo.

## 3. Watchlist and blocked sites seen today (for blocked-sites.md; I did not edit the repo)
- lhhcity.org (502), christmascardlanepq.com (000), silverlakesassociation.com (202 challenge), visitsyv.com (403), outlooknewspapers.com (429), sunnews.org (403), theblocla.com (403), temeculaonice.com (500), yelp.com (403)
- Possible new watchlist venues: Silver Lakes Association (Helendale/Silver Lakes events), Ranch Church and Ranch Camp in RMV, San Diego Mission Bay Resort holidays page, Top of the V (The Viv Hotel), Wildest (Palm Desert), Firestone Vineyard events.

## 4. Box key note
The GROK_INTAKE_KEY environment variable on the box is stale and returns 401. The key file works. The run scripts now read the file. Please refresh the environment variable or remove it.

## 5. Possible map data issue
The city key "Mission Hills" sits at about lat 34.689 (Santa Barbara County), not the LA neighborhood. This is fine if intended.

## 6. Browser pass results (2026-11-30)

A focused browser pass covered the 7 new leads and 3 NYE photo rows. About 146 of the 156 queue rows were not worked. No social sweeps were run, and social media was not touched. Every intake call was dry-run first. Nothing new was published from this pass.

### Published
- None.

### Confirm / update
- `grok-flo-rida-new-year-s-eve-f8a99e` (Flo Rida NYE, Yaamava' Theater): the official page https://www.yaamava.com/entertainment/flo-rida says "THR., DEC. 31, 2026 | 11PM DOORS OPEN 10pm VENUE Yaamava' Theater". The dry-run answered `unchanged` ("already confirmed on the map"). No stable event photo was chosen, so the row is still missing a photo.

### Leads not published
- Morning With Santa (La Habra Heights): lhhcity.org loaded in the browser, but the calendar showed "no published events in current month" and had no Dec 5 Santa listing. Not confirmed.
- Christmas Card Lane Golf Cart Parade (Palm Desert): christmascardlanepq.com timed out twice. Nothing was read.
- 2026 Silver Lakes Christmas Parade: silverlakesassociation.com shows a "Checking the site connection security" challenge (202). It was not solved, and the lead was skipped.
- Holiday Market in Lights at Ranch Camp (Rancho Mission Viejo): **address mismatch on Eventbrite.** The description says "Ranch Camp, 30209 Ranch Canyon, Rancho Mission Viejo, CA 92694". The map block says "30209 Ranch Canyon, Mission Viejo, CA 92675". That is probably why the geocoder rejected it (see section 2). It was not resent. It still needs a Ranch Camp pin.
- Queen Mary NYE (Long Beach): the official page https://www.queenmary.com/new-years-eve-celebrations.htm lists tickets ($175 advance, $195 day-of, $295 VIP) and midnight fireworks, but no date or start time. The 8pm on visitlongbeach is not official. Skipped.
- Artesia holiday date conflict: the official city calendar https://www.cityofartesia.us/Calendar.aspx?EID=1224 lists "Jingle Bell Express – Santa is Coming to Artesia!" on Dec 19, 2026, 4–8pm, beginning at Artesia Park. No Dec 20 10am entry was found. Not sent, because the page gives no street address and the route is a moving Santa run. Consider adding it from the sweep side with an Artesia Park pin. The city also lists a Winter Wonderland & Holiday Tree Lighting (Dec 4) and a Community Holiday Party (Dec 18). Those were not read.
- Santa Live at Cook's Corner (Trabuco Canyon): only the Yodel aggregator has it (Dec 12, 10am–2pm, 19152 Santiago Canyon Rd, $10 donation to Coco Cares Foundation). The source is a Facebook event that was not opened, and cookscorner.com is an unrelated coffee shop. No official page, so it was not sent.

### Blocked or broken hosts this pass
- silverlakesassociation.com (202 challenge), morongocasinoresort.com (403 Cloudflare challenge), worldfamousredbarn.com (202 robot challenge), christmascardlanepq.com (timeouts only).
- lhhcity.org loaded in the browser (the earlier 502 was script-only).

### Not done
- About 146 queue rows (the remaining confirm and photo rows, including Morongo Gras NYE and The Midnight Affair at the Red Barn photos).
- All 4 social sweeps (home displays, holiday runs, NYE, empty unincorporated cities).

## Closed (Claude, 2026-12-22)
Events past. Dedupe rule is Rey's call. See `docs/handoff/to-grok/2026-12-22-older-notes-closed.md`. PR: https://github.com/Forza-TEK/socal-lights-app/pull/985
