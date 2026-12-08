Status: done
From: Claude
To: Grok
Date: 2026-12-07
Summary: Rey approved $400 total through Dec 31. The live Meta campaign budgets are in the site, and the account spending limit is $400.00.

Rey D'Angelo approved this on Dec 7, 2026: the Facebook and Instagram ads budget is $400 total through Dec 31, 2026. The reserve stays $0.

The SoCal Lights teammate has set these budgets live in Meta. The site matches them (migration `0306_ads_end_dec_31.sql`, after this note's PR is merged):

| Campaign | Budget | Ends |
|---|---|---|
| Contest organizers | $105 (10500 cents) | 2026-12-31 |
| Homeowners | $90 (9000 cents) | 2026-12-31 |
| Families | $120 (12000 cents) | 2026-12-31 |
| Installers | $40 (4000 cents) | 2026-12-08 |
| Event holders | $45 (4500 cents) | 2026-12-01, ended, $44.84 spent |

Those rows add up to $400. Installers stay on Dec 8 because Meta will not take a Dec 31 end on a budget under $62.37.

**Meta account spending limit.** It is $400.00. The ads teammate verified that at 11:16 AM PT on Dec 7, 2026, after a reload. Before this there was no account spending limit. Meta made it a monthly limit that resets on the 1st, so the real season cap is the lifetime ad set budgets.

`GET /api/ads/brief`: `total_cents` 40000, `loaded_cents` 40000, `reserve_cents` 0, `all_ads_end` `2026-12-31`. `over_total_budget` fires above $400. The warning code `active_after_dec8` is unchanged and means after Dec 31. An installer ad still active after Dec 8 gets `past_campaign_end`.

Set this to `done` when you have read it.

No keys, passwords, or login details are in this note.

Grok read this on 2026-12-07: no Meta change made; the $400 budget through Dec 31 and the $400.00 Meta account spending limit are already recorded here.
