-- Grok handoff 2026-12-21: Disney published the 2027 dates, Jan 22-Feb 21.
-- Source: https://disneyexperiences.com/disneyland-press/release/disneyland-resort-unveils-must-see-experiences-in-2027-with-nighttime-spectaculars-new-entertainment-seasonal-celebrations-and-more/
UPDATE events SET start_date='2027-01-22', end_date='2027-02-21', status='confirmed', hours='Park hours; check site', url='https://disneyland.disney.go.com/events-tours/disney-california-adventure/lunar-new-year/', updated_at=datetime('now') WHERE id='dca-lunar-new-year';
