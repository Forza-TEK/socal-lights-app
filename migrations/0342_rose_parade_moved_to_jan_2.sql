-- Grok handoff, 2026-12-31 intake (Rose Parade recheck after the Tournament of Roses noon update).
-- Tournament of Roses, Dec 31, 2026, 1:05 p.m. PT: "the 2027 Rose Parade will take place on Saturday, January 2, at 8 a.m. PST."
-- Source: https://tournamentofroses.com/weather-updates/
-- Guarded by the old date, so a row the owner already changed is left alone.
UPDATE events SET start_date='2027-01-02', end_date='2027-01-02', hours='Jan 2, 8am–about 10:30am', notice='', updated_at=datetime('now')
WHERE id='rose-parade-2027' AND start_date='2027-01-01';
