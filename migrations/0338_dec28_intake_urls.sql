-- Grok Dec 28 intake: replace four dead event links with the current pages (each loaded 2026-12-28).
UPDATE events SET url='https://laderalife.com/events/holiday-decorating-contest-559', updated_at=datetime('now')
WHERE id='grok-bainbridge-avenue-lights-c85c40';
UPDATE events SET url='https://missionviejo.macaronikid.com/articles/694b19a95540cebc595a4009/house-decoration-contests', updated_at=datetime('now')
WHERE id IN ('soc-mv-buscador-lights','soc-ladera-jurassic-christmas');
UPDATE events SET url='https://www.bacchuskitchen.com/events/https/resycom/cities/pasadena-ca/venues/bacchus-kitchen-and-wine-bar-pasadena/events/new-year-s-eve-in-rio-2026-12-31-6seats2date2026-12-01', updated_at=datetime('now')
WHERE id='grok-new-year-s-eve-with-litt-7cb38e';
