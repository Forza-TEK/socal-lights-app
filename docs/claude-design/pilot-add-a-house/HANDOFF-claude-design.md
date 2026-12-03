# Handoff for Claude Design: SoCal Lights tutorial "Show off your home"

You are making the **visuals** for one narrated tutorial video for SoCalLights.app (a free map of Christmas lights and holiday events in Southern California). The narration voice is added afterwards by someone else, so **make no sound**. This is a pilot: if it works, 35 more videos follow, so build it so scenes can be reused and retimed.

## Who it is for and the goal
Families and everyday visitors, not technical people. After the video, a homeowner should know exactly how to put their own house on the map. About 125 seconds, about 2 minutes.

## What to deliver
1. **A computer version**, 16:9, 1920 x 1080.
2. **A phone version**, 9:16, 1080 x 1920. Keep the top 10 percent and the bottom 18 percent clear (apps cover them; captions go there).
3. Each as a **standalone HTML page driven by one timeline**, so it can be played, scrubbed and rendered frame by frame:
   - The page exposes `window.__duration` (total seconds) and `window.__seek(seconds)`. Calling `__seek(12.5)` must draw exactly the picture for second 12.5, every time, using no real-time clock, no `requestAnimationFrame` state and no CSS transitions that run on their own.
   - Scene start times and lengths live in one data array at the top of the file, like `const SCENES = [{id:"title", start:0, dur:11.8}, ...]`, so the timings can be changed in one place when the real voice lengths are known.
   - Fonts embedded or loaded from Google Fonts. No other network calls.
4. **An MP4 of each, silent**, if your Share menu has an MP4 export.
5. **A short report**: which export formats your menu offered, any length or resolution limits, any usage-limit messages, and anything you could not do.

## Hard rules
- **Use the real app screens I attached** (`screens/`). Do not redraw, retype, reword or invent any screen, button, price, name or data. You may crop, zoom, pan, dim the rest, and put rings and labels on top. Screens: `desktop-*.jpg` are 1280 x 720; `phone-*.jpg` are 390 x 844 at 2x.
- Typing: where a field fills in, reveal the final text from left to right (a mask on the real screen). The text must be exactly the text in the screen.
- The thing being tapped gets an **orange ring** (`#e8590c`, about 4 px, rounded) and a soft ripple when "tapped". Do not wave a cursor around.
- Plenty of white space. Nothing on screen that is not needed for that scene. Text large enough to read on a phone (headline at least 64 px on the 1080-wide phone version).
- Do not draw captions or subtitles; they are added later.
- Do not submit anything or show real people, emails or addresses. The address in the screens is made up.

## Look and feel
- A **branded title scene**, then **one idea per scene**.
- A small, spaced-out, capital **label** above a big, light-weight **headline** (for example STEP 3 above "Name to show").
- Content **arrives piece by piece**: steps slide in, fields fill in one at a time, and the live preview card on the right of each form (real feature, "This is how it will look to people") updates as the text appears.
- Soft fades or short slides between scenes (about 0.5 s). No flashy effects.
- Zoom smoothly (about 0.8 s, ease in and out) into the highlighted part of a screen when it is small, then ease back.
- Colors, fonts and logo: see `brand.md`. In short: Plus Jakarta Sans; white page; dark text `#14161b`; muted `#646a7a`; hairline `#e7e3dc`; dark buttons `#222222`; Christmas red `#c9313b` as the accent; title-card background `#fbf3ea`; orange ring `#e8590c`; the logo in `brand/badge-512.webp`; wordmark "SoCal **Lights**" with "Lights" in the accent color.

## The scenes (14 scenes, about 125 seconds)

### Scene 1: title  (0.0 s to 11.8 s, 11.8 s)
- Small label: **POST EVENTS AND HOMES**   Headline or subtitle: **Put your lights on the map**
- On screen: Show off your home
- Real screen to use: none (a designed scene)
- What it shows: Title scene: logo, small spaced-out label above a big light headline, subtitle. Soft fade in.
- Narration (added later by someone else; use it only to understand the timing): "In this video, you will put your home on the map, so families can find your lights. You need to be signed in, and we already are."

### Scene 2: add  (11.8 s to 21.6 s, 9.8 s)
- Small label: **STEP 1**
- On screen: Tap Add, then A lighting display
- Real screen to use: `screens/desktop-02-add-choices.jpg` (computer) and `screens/phone-02-add-choices.jpg` (phone)
- What it shows: Real map screen with the + Add button in the top bar highlighted (screen 01), then the Add choices screen (02) with 'A lighting display' highlighted. Zoom to the highlighted item.
- Narration (added later by someone else; use it only to understand the timing): "On the map, tap Add, then A lighting display. It is for your own home, or one you decorated for a customer."

### Scene 3: who  (21.6 s to 28.6 s, 7.0 s)
- Small label: **STEP 2**   Headline or subtitle: **Who is posting?**
- On screen: A homeowner
- Real screen to use: `screens/desktop-03-who-is-posting.jpg` (computer) and `screens/phone-03-who-is-posting.jpg` (phone)
- What it shows: Two option cards; highlight A homeowner, show the Next button press.
- Narration (added later by someone else; use it only to understand the timing): "Tap A homeowner, then Next. A professional installer is for a home your company did."

### Scene 4: name  (28.6 s to 36.8 s, 8.2 s)
- Small label: **STEP 3**   Headline or subtitle: **Name to show**
- On screen: The Kim family
- Real screen to use: `screens/desktop-04-name.jpg` (computer) and `screens/phone-04-name.jpg` (phone)
- What it shows: Typing animation in the field; the live preview card on the right updates as it types (real feature: 'This is how it will look to people').
- Narration (added later by someone else; use it only to understand the timing): "Type the name to show, like the Kim family. It does not have to be your full name."

### Scene 5: installer  (36.8 s to 43.8 s, 7.0 s)
- Small label: **STEP 4**   Headline or subtitle: **Did a professional install your lights?**
- On screen: No, I put them up myself
- Real screen to use: `screens/desktop-05-company-installed.jpg` (computer) and `screens/phone-05-company-installed.jpg` (phone)
- What it shows: Two option cards; highlight No.
- Narration (added later by someone else; use it only to understand the timing): "Did a company install your lights? We did it ourselves, so tap No, then Next."

### Scene 6: season  (43.8 s to 49.6 s, 5.8 s)
- Small label: **STEP 5**   Headline or subtitle: **Which season is this display for?**
- On screen: Thanksgiving & Christmas Lights
- Real screen to use: `screens/desktop-06-season.jpg` (computer) and `screens/phone-06-season.jpg` (phone)
- What it shows: List of six seasons; highlight the last one.
- Narration (added later by someone else; use it only to understand the timing): "Pick the season your lights are for. Tap Thanksgiving and Christmas Lights."

### Scene 7: about  (49.6 s to 58.6 s, 9.0 s)
- Small label: **STEP 6**   Headline or subtitle: **Tell us about the display**
- On screen: Kim Family Christmas Lights
- Real screen to use: `screens/desktop-07-about.jpg` (computer) and `screens/phone-07-about.jpg` (phone)
- What it shows: Two fields typing in; preview card shows the text.
- Narration (added later by someone else; use it only to understand the timing): "Give the display a name, and tell families what makes it special, like the music or the number of lights."

### Scene 8: address  (58.6 s to 68.8 s, 10.2 s)
- Small label: **STEP 7**   Headline or subtitle: **Where is it?**
- On screen: 460 Maple Street, Irvine 92602
- Real screen to use: `screens/desktop-08-address.jpg` (computer) and `screens/phone-08-address.jpg` (phone)
- What it shows: City, street and ZIP fill in.
- Narration (added later by someone else; use it only to understand the timing): "Add the address. This is where the pin goes, and visitors see it, so only add a home you want people to visit."

### Scene 9: permission  (68.8 s to 78.6 s, 9.8 s)
- Small label: **STEP 7**
- On screen: This is my home, or I have its owner's permission
- Real screen to use: `screens/desktop-09-address-confirmed.jpg` (computer) and `screens/phone-09-address-confirmed.jpg` (phone)
- What it shows: Zoom to the checkbox; tick animation; Next button becomes usable. NOTE: the live tutorial skips this step; the app requires it (since 2026-11-26).
- Narration (added later by someone else; use it only to understand the timing): "Tick the box to confirm this is your home, or that you have the owner's permission. You cannot go on without it."

### Scene 10: visit  (78.6 s to 88.8 s, 10.2 s)
- Small label: **STEP 8**   Headline or subtitle: **Help families plan their visit**
- On screen: 5 to 10 pm nightly. Drive or walk.
- Real screen to use: `screens/desktop-10-plan-a-visit.jpg` (computer) and `screens/phone-10-plan-a-visit.jpg` (phone)
- What it shows: Fields fill; option tile 'Drive or walk' selected; parking options visible.
- Narration (added later by someone else; use it only to understand the timing): "Say when the lights are on and how to see them: drive by, walk by, or both. Parking and wheelchair access are optional."

### Scene 11: photos  (88.8 s to 101.0 s, 12.2 s)
- Small label: **STEP 9**   Headline or subtitle: **Add photos**
- On screen: Photos: the first is the cover
- Real screen to use: `screens/desktop-12-photos-added.jpg` (computer) and `screens/phone-12-photos-added.jpg` (phone)
- What it shows: Empty drop area (screen 11), then two photos appear with COVER on the first (screen 12).
- Narration (added later by someone else; use it only to understand the timing): "Add photos, up to eight, taken at night with the lights on. The first photo is the cover on the map. You can add a short video too."

### Scene 12: review  (101.0 s to 117.2 s, 16.2 s)
- Small label: **LAST STEP**   Headline or subtitle: **Check everything, then send it**
- On screen: Put it on the map
- Real screen to use: `screens/desktop-13-review-put-it-on-the-map.jpg` (computer) and `screens/phone-13-review-put-it-on-the-map.jpg` (phone)
- What it shows: Summary list with Edit links; the Put it on the map button pulses. Do NOT submit in the video.
- Narration (added later by someone else; use it only to understand the timing): "Check everything, and tap Edit to change anything. Then tap Put it on the map. It usually goes live right away. If it is held for a quick check, it appears once the owner has looked it over."

### Scene 13: recap  (117.2 s to 122.2 s, 5.0 s)
- Small label: **RECAP**
- On screen: That's it
- Real screen to use: none (a designed scene)
- What it shows: Recap scene: four short lines slide in one at a time with arrows or check marks.
- Narration (added later by someone else; use it only to understand the timing): "That is how you put your home on the map."

### Scene 14: next  (122.2 s to 125.2 s, 3.0 s)
- Small label: **NEXT**   Headline or subtitle: **Use the map, filters, seasons and All seasons to find what is on near you**
- On screen: Next: Find lights near me
- Real screen to use: none (a designed scene)
- What it shows: Next-up scene.
- Narration (added later by someone else; use it only to understand the timing): "Next: find lights near me."

## The same scenes as data (paste into the page)
```json
[{"id": "title", "start": 0.0, "dur": 11.8}, {"id": "add", "start": 11.8, "dur": 9.8}, {"id": "who", "start": 21.6, "dur": 7.0}, {"id": "name", "start": 28.6, "dur": 8.2}, {"id": "installer", "start": 36.8, "dur": 7.0}, {"id": "season", "start": 43.8, "dur": 5.8}, {"id": "about", "start": 49.6, "dur": 9.0}, {"id": "address", "start": 58.6, "dur": 10.2}, {"id": "permission", "start": 68.8, "dur": 9.8}, {"id": "visit", "start": 78.6, "dur": 10.2}, {"id": "photos", "start": 88.8, "dur": 12.2}, {"id": "review", "start": 101.0, "dur": 16.2}, {"id": "recap", "start": 117.2, "dur": 5.0}, {"id": "next", "start": 122.2, "dur": 3.0}]
```

## What to send back
- The share link to your project.
- The standalone HTML for the computer and phone versions, and the MP4s if you made them.
- The report from "What to deliver", item 5.
- A one-line note on anything you changed from this brief and why.
