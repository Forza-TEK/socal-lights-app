-- Grok's Dec 15 handoff: the Rosemead Santa Sleigh Rides event still linked the 2025 city release; the 2026 release is news_detail_T31_R109.
UPDATE events SET url='https://rosemeadca.gov/news_detail_T31_R109.php', updated_at=datetime('now') WHERE id='wsg-rosemead-santa-sleigh-rides';
