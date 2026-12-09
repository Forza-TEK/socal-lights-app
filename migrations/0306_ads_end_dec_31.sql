-- Live in Meta as of 2026-12-07 (SoCal Lights ads teammate). Rows add up to $400. Safe to run twice.
-- Contest organizers $105, families $120 and homeowners $90 now end Dec 31.
-- Daily hints are the lifetime budget divided by the inclusive days (Nov 12 to Dec 31 is 50 days; Nov 24 to Dec 31 is 38): 10500/50 = 210, round(12000/38) = 316, round(9000/38) = 237.
-- Installers stay $40 through Dec 8: Meta will not take a Dec 31 end on a budget under $62.37.
-- Event holders stay $45 and ended Dec 1 ($44.84 spent in Meta). Not changed here.

UPDATE ads_campaigns SET budget_cents = 10500, ends = '2026-12-31', daily_hint_cents = 210 WHERE audience = 'contest_organizers';
UPDATE ads_campaigns SET budget_cents = 12000, ends = '2026-12-31', daily_hint_cents = 316 WHERE audience = 'families';
UPDATE ads_campaigns SET budget_cents = 9000, ends = '2026-12-31', daily_hint_cents = 237 WHERE audience = 'homeowners';

UPDATE ads_items SET ends = '2026-12-31', daily_hint_cents = 210 WHERE audience = 'contest_organizers' AND ends = '2026-12-08';
UPDATE ads_items SET ends = '2026-12-31', daily_hint_cents = 316 WHERE audience = 'families' AND ends = '2026-12-08';
UPDATE ads_items SET ends = '2026-12-31', daily_hint_cents = 237 WHERE audience = 'homeowners' AND ends = '2026-12-08';
