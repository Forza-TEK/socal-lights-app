# Meta ads pull (the site reads its own ad results)

The site reads each Facebook and Instagram ad's lifetime spend, impressions, link clicks and status straight from Meta once a day and stores them as ad reports, the same rows Grok used to send to `POST /api/ads/report`. Admin > Ads and every warning (`over_total_budget`, `campaign_over_budget`, `past_campaign_end`, `disapproved`, `stale_report`...) work from them. Nobody has to type numbers in.

**Read-only.** The token is a Meta *system user* token with the `ads_read` permission only, on the one ad account (`act_2474893923255587`). It cannot pause, edit or spend. Creating or changing ads, budgets and the account spending limit stay with the owner and the ads teammate in Ads Manager.

## One-time setup (the owner, about 10 minutes)
1. `business.facebook.com` > Business settings > Users > System users > Add. Name "SoCal Lights ads reader", role Employee.
2. Add assets > Ad accounts > the SoCal Lights ad account > turn on **View performance** only (leave Manage ad account off).
3. Generate token on that system user: pick an app of the business (create one if none), tick only `ads_read`, expiry "Never" if offered (else 60 days and a calendar reminder). Copy it (shown once).
4. Cloudflare dashboard > Workers & Pages > socal-lights > Settings > Variables and Secrets > Production > add a **Secret** named `META_ADS_TOKEN`. Redeploy if asked.
5. Run it once by hand: GitHub > Actions > "Pull ads from Meta" > Run workflow. It prints the result (`stored`, `warnings`, `totals`).
Never paste the token in a chat, a file or a message.

## How it runs
- `workers/mail-cron`: job `ads-pull`, daily at 17:15 UTC (9:15 am Pacific), next to the contest reminders; it calls `POST /api/ads/pull` with the shared key (`x-alert-key` = `ALERT_CRON_KEY`). Heartbeat `ads-pull` (stale after 30 hours). No new cron trigger.
- `.github/workflows/ads-pull.yml`: the same call by hand.
- Without `META_ADS_TOKEN` the endpoint answers 200 `{ configured: false }` and does nothing, so the job stays green until the token exists. When Meta refuses (token expired or revoked) it answers 502, the job reports fail and the usual stale-job alert applies. Errors are scrubbed of the token before they are logged or returned; the token travels in the `Authorization` header, never in a URL.
- Code: `functions/_lib/metaads.js` (read and map), `functions/_lib/adsstore.js` (the save, shared with `POST /api/ads/report`), `functions/api/ads/pull.js`.

## What it maps
- **Which ads:** Meta ad id to our ad id from `META_AD_IDS` (the 11 live ads) plus any id found in `ads_reports.ad_url` (`selected_ad_ids=`). A Meta ad that is not in the brief is skipped and logged (Admin > Activity), never reported.
- **Spend** is lifetime (`date_preset=maximum`), in cents, rounded. **Clicks** are *link clicks* (`inline_link_clicks`), capped at impressions. If Grok's earlier "clicks" were all clicks the series can step once at the switch.
- **Status:** `ACTIVE` active; `PAUSED`, `CAMPAIGN_PAUSED`, `ADSET_PAUSED`, `PENDING_BILLING_INFO` paused; `PENDING_REVIEW`, `IN_PROCESS`, `PREAPPROVED` in review; `DISAPPROVED`, `WITH_ISSUES` disapproved (reason text points to Ads Manager); `ARCHIVED`, `DELETED` ended. An `ACTIVE` ad whose ad set `end_time` has passed is **ended** (the API keeps the word ACTIVE for a Completed ad). A word not in the list is left out and logged, never guessed.
- A report older than the stored one is kept out (same rule as `POST /api/ads/report`), so Grok and the pull can overlap safely.

## Not verified against live Meta
Built and tested with Meta's answers faked; it has never run against the real account. Before relying on it, run the workflow once and compare its numbers with Ads Manager for two or three ads: spend, link clicks, and that the completed Event holders ads read `ended`. Check `Authorization: Bearer` is accepted (the Graph API takes it; if Meta answers 400 "invalid OAuth", the fix is one line in `fetchMetaAds`).

## Rotating or removing the token
Generate a new token on the same system user (step 3), replace the secret (step 4), and revoke the old one in Business settings. To stop the pull, delete the secret: the job then does nothing and stays green.
