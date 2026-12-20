-- Dec 20: the San Diego Chinese New Year Fair link returned 404 (Grok's Dec 20 note). The organizer's own site is sdcny.org. Link only; dates were already corrected by Grok.
UPDATE events SET url='https://sdcny.org/', updated_at=datetime('now') WHERE id='sd-chinese-new-year-fair';
