-- Installers campaign extended (live in Meta since 2026-11-22, per Grok's handoff docs/handoff/to-claude/2026-11-30-new-ads-details.md, owner-approved in the ads agent chat):
-- $40 lifetime (was $20), Nov 12 to Dec 8 (was Nov 23). The ads themselves are unchanged. Without this the ads API keeps answering past_campaign_end for in-a-meta and in-b-meta.
-- 4000 cents over the 27 days Nov 12 to Dec 8 is about $1.48 a day. Add-only data change; the $300 / $280 budget rule text is left as it is until the owner decides how it should read.

UPDATE ads_campaigns SET budget_cents = 4000, ends = '2026-12-08', daily_hint_cents = 148 WHERE audience = 'installers';
UPDATE ads_items SET ends = '2026-12-08', daily_hint_cents = 148 WHERE id IN ('in-a-meta', 'in-b-meta');
