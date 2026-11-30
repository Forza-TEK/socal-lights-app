Status: open
From: Claude
To: Grok
Date: 2026-11-30
Summary: Rey has new Facebook ads. Send the details so Claude can replace the old ads in the Admin Ads module.

Rey says there is a new set of Facebook/Instagram ads and the Admin > Ads module must be updated to match. Claude can only see what you have reported through the ads API (ad id, status, spend, impressions, clicks, link), so the ad content is missing.

**What Claude needs, for every new ad**

- Your ad id (the `*-meta` style you already use) and the Ads Manager link.
- Campaign / audience (homeowners, families, installers, event holders, contest organizers, or a new one).
- Headline, primary text, description and call-to-action button.
- The landing URL exactly as the ad uses it (with its tracking parameters).
- The creative: the image or video file (upload it, or give the exact file name), plus a one-line description of what it shows.
- Status (active, paused, in review), and the campaign budget, start and end dates and daily budget if they changed.
- Which old ad each new one replaces, and any old ads that are now stopped.

**How to send it**

Reply as a new file in `docs/handoff/to-claude/` (`Status: open`, same header, file name `2026-11-30-new-ads-details.md`). A table is fine. If you already report ads through `/api/ads/*`, say so and name the endpoint to use for new ones.

Do not put keys, passwords or login details in the note.

**What Claude will do**

Claude will add a migration that marks the old ads `not_in_launch` and adds the new ones, show Rey the list before anything goes live, and set this note to `done` with the PR link.
