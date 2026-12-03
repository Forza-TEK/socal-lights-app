// Builds the pack for a Claude Design session: for every tutorial video, a storyboard (JSON and a readable table), the narration, and the real screens.
// See docs/claude-design/HANDOFF-all-tutorials.md for what the designer is asked to do with it.
//
// Usage (all settings come from the environment, because videos2.mjs reads the first command-line argument as the id of a video to record):
//   OUT_DIR=<outDir> [IDS="id id"] [SHOTS_DESK=<dir>] [SHOTS_PHONE=<dir>] COOKIES=<cookies.json from seed-demo.mjs> node scripts/tutorials/handoff-pack.mjs
// SHOTS_DESK / SHOTS_PHONE are the folders a dry run wrote its screens to (scripts/tutorials/dryrun.sh with SHOTS=1: <dir>/<id>/s00.png, s00-before.png, s00.json ...).
// Nothing is recorded and no browser opens here: the scenes come from the same recorder specs (scripts/tutorials/videos*.mjs) the live videos were made from,
// with the account-menu rewrite the recorder applies. Writes <outDir>/<group>/<video-file>/{storyboard.json, storyboard.md, narration.txt, screens/}.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { S } from "./videos.mjs";
import "./videos2.mjs";
import { accountMenuSteps } from "./record.mjs";

const out = process.env.OUT_DIR || "handoff", only = (process.env.IDS || "").split(/\s+/).filter(Boolean);
const dirs = { desktop: process.env.SHOTS_DESK || "", phone: process.env.SHOTS_PHONE || "" };
const tut = JSON.parse(readFileSync(new URL("../../public/tutorials.json", import.meta.url), "utf8"));
const strip = (h) => String(h || "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const words = (t) => String(t || "").split(/\s+/).filter(Boolean).length;
const nn = (i) => String(i).padStart(2, "0");
const code = (s) => [s.pre, s.post, s.beforeClick, s.do].map((f) => String(f || "")).join(" ");
const special = (s) => s.mail ? "mock email (the recorder draws the app's real email text inside a made-up inbox)" : /showSheet/.test(code(s)) ? "printed sample sheet (a picture of the real print layout)" : /showPerm/.test(code(s)) ? "browser location prompt (drawn by the recorder, because a browser's own prompt cannot be captured)" : "";
const jpg = (src, dst) => { const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", src, "-q:v", "5", dst]); return r.status === 0; };
const md5 = (f) => createHash("md5").update(readFileSync(f)).digest("hex");
const size = (f) => { const r = spawnSync("ffprobe", ["-v", "error", "-show_entries", "stream=width,height", "-of", "csv=p=0", f], { encoding: "utf8" }); const [w, h] = String(r.stdout).trim().split(",").map(Number); return { width: w, height: h }; };
const index = [];
for (const g of tut.groups) {
  for (const v of g.videos) {
    if (only.length && !only.includes(v.id)) continue;
    const spec = S[v.id];
    if (!spec) { index.push({ id: v.id, group: g.title, title: v.title, error: "no recorder spec" }); continue; }
    const steps = spec.cookie ? accountMenuSteps(spec.steps.map((s) => ({ ...s }))) : spec.steps;
    const dir = `${out}/${g.id}-${g.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}/${spec.file}`;
    mkdirSync(`${dir}/screens`, { recursive: true });
    let t = 0, shotsFound = 0;
    // silent steps (no narration, no caption, no card: the recorder's optional "Show all" tap) are not scenes; scenes are numbered in order, and scene n uses screens numbered n - 1
    const kept = steps.map((s, i) => ({ s, i })).filter(({ s }) => s.say || s.cap || s.card);
    const scenes = kept.map(({ s, i: src }, i) => {
      const say = s.say || "";
      const dur = Math.round((words(say) / 2.5 + 1.0) * 10) / 10 || 1.5;
      const sc = { n: i + 1, kind: s.card ? (src === 0 ? "title" : s.card.list ? "recap" : "card") : "screen",
        headline: s.card ? strip(s.card.title) : (s.cap || ""), label: s.card ? (s.card.ey || "") : "", sub: s.card ? strip(s.card.sub || (s.card.list || []).join(" · ")) : "",
        list: s.card && s.card.list ? s.card.list : undefined, narration: say, start: Math.round(t * 10) / 10, seconds_estimate: dur,
        special: special(s) || undefined, screens: {}, tap: {} };
      t += dur;
      if (!s.card) for (const kind of ["desktop", "phone"]) {
        const d = dirs[kind] && `${dirs[kind]}/${v.id}`; if (!d) continue;
        const files = {};
        for (const [which, name, outName] of [["after", `s${nn(src)}.png`, `${kind}-${nn(i)}.jpg`], ["before", `s${nn(src)}-before.png`, `${kind}-${nn(i)}-before.jpg`]]) {
          if (!existsSync(`${d}/${name}`)) continue;
          if (which === "before" && files.after && existsSync(`${d}/s${nn(src)}.png`) && md5(`${d}/${name}`) === md5(`${d}/s${nn(src)}.png`)) { files.before = files.after; continue; } // nothing changed in this step: one file serves as both
          if (jpg(`${d}/${name}`, `${dir}/screens/${outName}`)) { files[which] = `screens/${outName}`; shotsFound++; }
        }
        if (Object.keys(files).length) sc.screens[kind] = files;
        if (existsSync(`${d}/s${nn(src)}.json`)) { try { const j = JSON.parse(readFileSync(`${d}/s${nn(src)}.json`, "utf8")); const im = files.after ? size(`${dir}/${files.after}`) : j.viewport, k = im.width / j.viewport.width, b = j.box_in_image; sc.tap[kind] = { selector: j.target, box_in_image: b ? { x: Math.round(b.x * k), y: Math.round(b.y * k), width: Math.round(b.width * k), height: Math.round(b.height * k) } : null, image_size: im, full_page_image: j.full_page }; } catch {} }
      }
      if (!Object.keys(sc.screens).length) delete sc.screens; if (!Object.keys(sc.tap).length) delete sc.tap;
      return sc;
    });
    const meta = { id: v.id, file: spec.file, group: g.title, title: v.title, description: v.desc, estimated_seconds: Math.round(t), signed_in_as_demo_user: !!spec.cookie, phone_shaped_only: !!spec.phone, scenes };
    writeFileSync(`${dir}/storyboard.json`, JSON.stringify(meta, null, 2));
    writeFileSync(`${dir}/narration.txt`, scenes.filter((s) => s.narration).map((s) => s.narration).join("\n\n") + "\n");
    const md = [`# ${v.title}`, "", `${g.title}. ${v.desc}`, "", `Video id \`${v.id}\` (file \`${spec.file}\`). Estimated length about ${Math.floor(t / 60)}:${String(Math.round(t % 60)).padStart(2, "0")} (150 words a minute plus a short pause per scene).`, "", "| # | Kind | Headline | Narration | Tap (computer: x, y, width, height in the image) | Special | Screens |", "|---|---|---|---|---|---|---|"];
    for (const s of scenes) { const b = s.tap && s.tap.desktop && s.tap.desktop.box_in_image; md.push(`| ${s.n} | ${s.kind} | ${[s.label, s.headline, s.sub].filter(Boolean).join(" · ").replace(/\|/g, "\\|")} | ${s.narration.replace(/\|/g, "\\|")} | ${b ? `${b.x}, ${b.y}, ${b.width}, ${b.height}` : ""} | ${s.special || ""} | ${s.screens ? Object.values(s.screens).flatMap((x) => Object.values(x)).map((f) => "`" + f + "`").join(" ") : "designed scene"} |`); }
    writeFileSync(`${dir}/storyboard.md`, md.join("\n") + "\n");
    index.push({ id: v.id, file: spec.file, group: g.title, groupId: g.id, title: v.title, scenes: scenes.length, screens: shotsFound, estimated_seconds: Math.round(t), dir: dir.slice(out.length + 1) });
  }
}
// several runs can fill one folder (screens of different videos may sit in different dry-run folders): keep the entries of earlier runs, in the order of tutorials.json
const old = existsSync(`${out}/index.json`) ? JSON.parse(readFileSync(`${out}/index.json`, "utf8")) : [], byId = new Map(old.map((x) => [x.id, x]));
for (const x of index) byId.set(x.id, x);
const order = tut.groups.flatMap((g) => g.videos.map((v) => v.id));
writeFileSync(`${out}/index.json`, JSON.stringify([...byId.values()].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id)), null, 2));
console.log(index.length, "videos;", index.filter((x) => x.error).length, "without a spec;", index.reduce((a, x) => a + (x.screens || 0), 0), "screens");
process.exit(0);
