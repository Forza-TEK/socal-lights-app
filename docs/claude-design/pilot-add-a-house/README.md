# Pilot brief: "Add a house" tutorial for Claude Design

Part of `docs/claude-design-video-plan.md` (Phase 1 and 2). Video: `showcase`, file `post-house`, title "Show off your home", group "Post events and homes".

## What is in this folder
- `HANDOFF-claude-design.md`: **the one file to give a Claude Design session** (with the `screens/` folder and `brand/`). It has the goal, deliverables, hard rules, look and feel, and every scene.
- `storyboard.md` and `storyboard.json`: 14 scenes with proposed narration, what appears on screen, which real screen goes with it, and a design note. About 2:05 long.
- `narration.txt`: the narration alone, one scene per paragraph.
- `screens/`: real screens of the app, captured from the code running locally with invented demo data (signed in as a made-up homeowner). `desktop-*` are 1280x720; `phone-*` are 390x844 at 2x. Numbered in the order they appear.
- `brand.md`: colors, fonts, logo and tone, taken from the app's code.

## What I found while preparing this (needs the owner's attention)
The live "Show off your home" video (`public/tutorials/post-house.mp4`) no longer matches the app as of 2026-12-03 (the address checkbox was added on 2026-11-26):
1. **The address step now has a required checkbox**: "This is my home, or I have its owner's permission to show the address on the map." The live video never ticks it or mentions it. Also, the recording script (`S.showcase` in `scripts/tutorials/videos2.mjs`) does not tick it, so it would stop at that step if re-recorded today.
2. The header now has a **+ Add** button; the live video goes through the account circle menu ("Add an event, home or contest"). Both reach the same page.
3. The "plan a visit" step has parking and "stroller and wheelchair friendly" options the video does not mention.
4. The photo step now offers an optional short video (up to a minute, or a YouTube or Vimeo link).
5. Each step shows a **live preview card** ("This is how it will look to people") that updates as you type. It is a good thing to show.

The proposed narration in `storyboard.md` is written against today's app. Whichever way the video is made, the old narration should not be reused.

## What to give Claude Design (paste this with the folder)

> Make a 16:9 tutorial video (and a 9:16 phone version) from `storyboard.json`. Use the real app screens in `screens/` as pictures inside the scenes; do not redraw or invent any app screen, text, price or data. Follow `brand.md`: Plus Jakarta Sans, the colors, and the logo. One idea per scene: a small spaced-out label above a big light headline, steps and form fields that arrive one at a time, an orange ring on the thing being tapped, soft fades between scenes, plenty of white space. Zoom into the highlighted part of a screen when it is small. Keep each scene exactly as long as its `seconds_estimate` (I will adjust timings to the real voice). Build it as a standalone HTML page driven by one timeline (a single time value) so it can be played, scrubbed and rendered frame by frame; also export an MP4 if the Share menu allows it. No music. No narration (it is added afterwards).

## What happens next
1. The owner approves the narration (or edits `narration.txt`).
2. The owner runs the prompt above in Claude Design and reports whether the MP4 export exists.
3. The Tutorials session records the narration with the standard voice, takes the real timings, renders or lines up the video, runs the checks (`scripts/tutorials/check-sync.mjs`, loudness, size), and shows it next to the live version before anything is published.
