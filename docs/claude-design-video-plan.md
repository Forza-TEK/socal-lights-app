# Plan: tutorial and marketing videos made with Claude Design

Owner decision (2026-12-03): start using Claude Design for the tutorial videos, then the marketing videos. Pilot: the **Add a house** tutorial (`showcase`, file `post-house`, title "Show off your home"). This file is the plan; the pilot brief is in `docs/claude-design/pilot-add-a-house/`.

Written by the Tutorials session. Update the status table at the bottom as phases finish.

## Where we start

- Today's tutorials are **recordings of the real app** running on a local copy with invented demo data: a scripted cursor, a narrated voice (Kokoro, `af_heart`), captions, and checks (`docs/tutorial-standard.md`, `scripts/tutorials/`). There are 36 tutorials, each in a computer (16:9) and a phone (9:16) version.
- What Claude Design adds: **designed scenes** (a big headline with a small label above it, steps that slide in with arrows, callouts, soft transitions) around the real screens. This is the look of the reference video the owner's son made.
- A camera test (auto zoom and pan to the thing being explained, captions drawn on top) exists on the `motion-test` branch. The owner paused it on 2026-11-20. It can feed Phase 3.

### What is known about Claude Design (verify in the owner's account, Phase 0)

- Anthropic Labs product for prototypes, slides and animations. Official exports: PDF, PPTX, standalone HTML, Canva.
- Third-party tutorials report an **MP4 export** in the Share menu. Anthropic does not document it. Do not rely on it until checked.
- No Claude Design tool is available inside Claude Code sessions. Someone runs Claude Design by hand; the Tutorials session prepares its inputs and handles everything after.

## The plan

| Phase | What happens | Who | Done when |
|---|---|---|---|
| 0. Check the tool | In Claude Design, confirm MP4 export, resolution, length limit, whether it takes our code, styles and screenshots, and plan limits. | Owner (about 30 minutes) | Owner reports what it can export. |
| 1. Brief pack from the code | Turn the app into inputs: brand kit (colors, fonts, logo), real screens as images or HTML with invented demo data, each tutorial script as a storyboard with scene timings from the voice, and the rules below. | Tutorials session | One folder per video that can be imported. The pilot's is in `docs/claude-design/pilot-add-a-house/`. |
| 2. Pilot, one video | Build "Add a house" in Claude Design with designed scenes and the real screens inside. | Owner (Claude Design) and Tutorials session | Side by side with the live video and the reference style, the owner approves the look. |
| 3. Make it repeatable | A small set of scene types (title, step card with arrow, real-screen zoom, callout, recap, next-up) and one script that renders and checks a video. | Tutorials session | A new tutorial takes hours, not days. |
| 4. Tutorials in batches | Group by group, computer and phone, starting with "Find and plan". | Both | All 36 done, checks passing, live. |
| 5. Marketing videos | Instagram and Reels shorts (`docs/video-prompt-shorts.md`), the city contest presentation (`docs/video-prompt-presentation.md`), the iPhone app launch, installer and event-partner pitches. | Both | Each has a script, a fact-check, and the owner's sign-off. |

### Who makes the final video

Two ways, to be tried in the pilot:

1. **Claude Design exports the MP4.** Simplest if the export exists and is good. Risk: undocumented, and narration timing is hard.
2. **Claude Design authors the scenes as HTML; we render them frame by frame** (Playwright) and add our narration. Recommended. It does not depend on the MP4 export, and the timing comes from the voice files, so picture and words match exactly.

## Rules for every video

- Invented demo data only, never the live database; real prices come from the live pricing data (`/api/config`). No real emails, no payments.
- Voice says "SO-cal Lights dot app" (stress on SO) with a very slight pause after "free" (`scripts/tutorials/tts.py`).
- Voice starts in the first second, a hook that states the outcome, one problem per video, 1:30 to 2:00 target (`docs/tutorial-standard.md`).
- Captions (`.vtt`) for every video; `scripts/tutorials/check-sync.mjs` passes; loudness about -17.5 LUFS.
- Files stay small for cellular: about 6 MB or less, 1280x720 and 720x1280, H.264 CRF 27, AAC 64k (`scripts/tutorials/shrink.sh`). A sharper picture means bigger files and is the owner's call.
- New file names or a version in the URL for replaced videos: tutorial videos are cached for a week (`public/_headers`), and an old copy stays until the Cloudflare cache is purged. The cache-lifetime decision is still with the owner.
- Install with `scripts/tutorials/install.mjs`, rebuild the chat knowledge base (`node scripts/build-chat-kb.mjs`), run the tests, PR, merge when Tests are green, verify live.

## Marketing videos add

- A hook in the first two seconds, and a call to action (for example socallights.app/app).
- Burned-in captions (Reels does not take a caption file).
- Licensed or royalty-free music only.
- Nothing about events, prices or winners that cannot be shown truthfully; sponsored placements are labeled.
- The owner approves each video before anything is posted. See `docs/video-publishing.md` for formats and uploads.

## Risks

- The MP4 export may be missing or unreliable. Mitigation: option 2 above.
- Designed scenes can drift from the real app when the app changes. Mitigation: build scenes from screens captured from the code, with a refresh script.
- Animation timing against narration is the hard part. Mitigation: timing comes from the voice files.
- Claude Design usage limits are unknown. Check in Phase 0.

## Status

| Phase | Status |
|---|---|
| 0. Check the tool | Waiting on the owner |
| 1. Brief pack | Pilot started 2026-12-03 (`docs/claude-design/pilot-add-a-house/`) |
| 2. Pilot | Not started |
| 3 to 5 | Not started |
