# Handoff for Claude Design: all SoCal Lights tutorial videos

SoCalLights.app is a free map of Christmas lights and holiday events in Southern California. It has 44 short tutorial videos in six groups. You (Claude Design) make the **visuals**; the narration voice is added afterwards by someone else, so **make no sound**. The first video, "Show off your home", was a pilot (`pilot-add-a-house/HANDOFF-claude-design.md`); everything it asks still applies. This file covers all the others.

You get **one zip per group**, in this order: Find and plan (9 videos), Enter a home (4), Vote and judge (2), Run a contest (17), Sponsors and installers (6), Post events and homes (6). Work one video at a time, in the order of the storyboard. Start with Find and plan.

## What is in each group zip

```
<group>/<video-file>/
  storyboard.json    the scenes, in order (see below)
  storyboard.md      the same, as a table
  narration.txt      the script the voice will read, one scene per paragraph
  screens/           real screens of the app: desktop-NN.jpg, desktop-NN-before.jpg, phone-NN.jpg, phone-NN-before.jpg
index.json           every video in the zip: id, title, number of scenes, estimated seconds
```

- **Screens are real**: captured from the app's own code running on a local copy with invented demo data. Computer screens are **1280 x 720**; phone screens are **780 x 1688** (390 x 844 at 2x). A page with a Next or "Put it on the map" button is captured **full height** (taller than 720 / 1688) so that button is never cut off; use the whole picture.
- **Before and after**: `NN-before` is the screen before the step happens; `NN` is the screen after (a menu open, a result showing, a field filled). Where nothing changes, the two look the same. Use both to animate the change.
- **Scene numbers match the file numbers**: scene `n` uses screens numbered `n - 1`, zero-padded (scene 3 is `desktop-02.jpg`). The storyboard names the files, so follow it.
- **Which video**: every folder name is the video's file name, and `storyboard.json` has its `id` from `public/tutorials.json` (for example `id: "pricing"`, file `find-pricing`). Name every file you hand back with that id.

### storyboard.json, per scene
- `n`, `kind` (`title`, `screen`, `card`, `recap`)
- `headline` (what the scene is about), `label`, `sub`, `list` (for recap scenes)
- `narration`: the line the voice reads in this scene. It sets how long the scene lasts; `seconds_estimate` is a first guess, and the real timings are fixed when the voice is recorded, so keep scene lengths in one data array at the top of the page.
- `screens`: the files to use, for `desktop` and `phone`, `before` and `after`.
- `tap`: what gets tapped, for `desktop` and `phone`: the CSS `selector` and its position in the screen image, `box_in_image` = `{ x, y, width, height }` in pixels of that image. Put the orange ring and the ripple exactly there.
- `special`: set when the screen is not an ordinary app screen (see "Special screens").

## What to deliver, per video
1. A **computer version** (16:9, 1920 x 1080) and a **phone version** (9:16, 1080 x 1920). On the phone version keep the top 10 percent and the bottom 18 percent clear (apps cover them; captions go there).
2. Each as a **standalone HTML page driven by one timeline**: the page exposes `window.__duration` (seconds) and `window.__seek(seconds)`; `__seek(12.5)` must draw exactly the picture for second 12.5, every time, with no real-time clock, no `requestAnimationFrame` state and no self-running CSS transitions. Scene starts and lengths live in one array at the top (`const SCENES = [{ id, start, dur }, ...]`).
3. A **silent MP4** of each, if your Share menu has an MP4 export.
4. A short **report**: export formats offered, limits, anything you could not do, and anything in the storyboard that looks wrong (see "If something looks wrong").

## Hard rules
- **Use the real screens; never redraw, retype, reword or invent** any screen, button, price, name or data. You may crop, zoom, pan, dim, and put rings and labels on top.
- **Demo data only.** Every name, email, address, price and photo in the screens is made up. Do not add real emails, real addresses or real people, and do not add any.
- Typing: reveal the final text from left to right over the real screen. The text must match the screen exactly.
- The thing being tapped gets an **orange ring** (`#e8590c`, about 4 px, rounded) and a ripple. No waving cursor.
- Plenty of white space; nothing on screen that is not needed. Text readable on a phone (headline at least 64 px on the 1080-wide phone version).
- **No captions or subtitles** (added later). No music. No sound.
- Do not submit forms or show anything that looks like a real payment.

## Look and feel (same as the pilot)
- A branded **title scene**, then **one idea per scene**: a small, spaced-out capital label above a big, light headline (for example STEP 3 above "Name to show").
- Content **arrives piece by piece**: steps slide in with arrows, fields fill in one at a time, a live preview card (where the app shows one) updates as text appears.
- Soft fades or short slides between scenes (about 0.5 s). Zoom smoothly (about 0.8 s, ease in and out) into the highlighted part of a screen when it is small.
- Brand: Plus Jakarta Sans; white page; text `#14161b`; muted `#646a7a`; hairline `#e7e3dc`; dark buttons `#222222`; Christmas red `#c9313b`; title-card background `#fbf3ea`; orange ring `#e8590c`; logo `brand/badge-512.webp`; wordmark "SoCal **Lights**" with "Lights" in the accent color. **The brand files in this handoff are unchanged since the pilot**: reuse the pilot's `brand.md` and `brand/` folder; a group zip only includes brand files if something changed.

## Special screens
Some scenes show something the app cannot show in a screenshot. The recorder draws these the way the live videos do, and the storyboard marks them with `special`:
- **Browser location prompt** ("socallights.app wants to … Know your location", Block / Allow). A browser's own prompt cannot be captured, so the recorder draws a copy.
- **Mock emails** (confirmation email, weekly update, contest invitations): the app's real email text shown inside a made-up inbox, with a "Example email" note.
- **Printed sample sheets** (QR sign, flyer): a picture of the real print layout on paper.
Keep these exactly as captured: you may animate them in and out, but do not change their text.

## If something looks wrong
The narration comes from the live recorder scripts, which were written against earlier versions of the app. Where a screen and its narration disagree (a button the narration names is not on the screen, a step is missing, a number differs), **do not guess**: build the scene from the screen, and list the disagreement in your report with the scene number. The Tutorials session fixes the script. Known problems are in each group's `STATUS.md`.

## What to send back, per video
- The share link to your project.
- The standalone HTML for both versions, and the MP4s if you made them.
- Your report.
- A one-line note on anything you changed from the storyboard and why.

## Narration rules (so scenes fit the words)
- The script opens with the outcome, covers one problem, and ends with what to do next. 1:30 to 2:30 is the target.
- The brand is written **SoCal Lights dot app** in the text. The voice tool (`scripts/tutorials/tts.py`) puts the stress on "SO" and adds a very slight pause after the word "free" when a phrase ends there; do not respell the name in any text you add.
- On screen, write it as **socallights.app**.
