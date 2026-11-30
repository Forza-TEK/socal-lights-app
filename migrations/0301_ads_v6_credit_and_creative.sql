-- The 11 Meta ads were republished on 2026-11-29 (about 7:30 PM PT) with the phone close-up "v6" videos, and every primary text now ends with the music credit that the song's
-- CC BY 4.0 license needs (Grok handoff docs/handoff/to-claude/2026-11-29-v6-ads-live.md; owner approved the swap in the ads agent chat). Brings ads_items in line with what is live.
-- Headlines, descriptions, links, budgets and dates are unchanged. The video files are not hosted on the site (46 and 51 MB; Pages allows 25 MB), so asset_id is left alone: Admin still lists the older still under "Files expected".
-- Add-only data change; safe to run twice (the credit is added only when it is not there yet).

UPDATE ads_items
   SET primary_text = primary_text || char(10) || char(10) || 'Music: Jingle Bells by Kevin MacLeod (incompetech.com), CC BY 4.0'
 WHERE status = 'approved' AND platform = 'meta' AND primary_text NOT LIKE '%Jingle Bells%';

UPDATE ads_items
   SET visual = 'LIVE since 2026-11-29: the v6 phone close-up video of the real app. Feed and in-stream 4:5 (1080x1350), Stories and Reels 9:16 (1080x1920), 39.9 s, with a voiceover and an end card (free on iPhone and iPad). Right-column slots keep a still. The video files are not hosted on the site. The still named under Files expected is the older launch creative and is no longer the running one.'
 WHERE status = 'approved' AND platform = 'meta';
