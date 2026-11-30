import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("Admin contest editor edits per-category descriptions and the API saves only the contest's categories", () => {
  const js = readFileSync("public/admin/admin.js", "utf8"), api = readFileSync("functions/api/admin/contests/[id].js", "utf8");
  assert.match(js, /catDescs/); assert.match(js, /shown under the category/);
  assert.match(api, /cleanCatDescs\(b\.catDescs/); assert.match(api, /category_desc=\?/);
});

test("Notices are full tinted boxes, not a coloured bar down one side", () => {
  for (const f of ["contest.css", "info.css", "addflow.css", "home-photos.html", "sponsor-invite.html", "organizer.html"]) {
    assert.doesNotMatch(readFileSync("public/" + f, "utf8"), /border-left:\s*[2-5]px solid/, f);
  }
});

test("Admin installer record has a two-tap bulk take-down that reuses the per-home unpublish", () => {
  const js = readFileSync("public/admin/admin.js", "utf8");
  assert.match(js, /id="iDownAll"/); assert.match(js, /tap\(down, "take down "/); assert.match(js, /action: "unpublish"/);
});

test("A phone turned sideways at SE size (667x375) gets a slim shell header and bar, and a lower collapsed list on the map", () => {
  assert.match(readFileSync("public/appshell.css", "utf8"), /max-width:699px\) and \(max-height:430px\)/);
  assert.match(readFileSync("public/admin/admin.css", "utf8"), /max-width:699px\) and \(max-height:430px\)/);
  assert.match(readFileSync("public/app.js", "utf8"), /const low = isPhone\(\) && isShort\(\)/);
});

test("Home page: Near me chip, zoom to about 10 miles on the first visit (asked once) or when already allowed, no empty sponsor row on phones", () => {
  const app = readFileSync("public/app.js", "utf8"), css = readFileSync("public/styles.css", "utf8");
  assert.match(app, /data-near/); assert.match(app, /const NEAR_ZOOM = 10\.5/);
  assert.match(app, /blockedHint/); assert.match(app, /reviveGeo/); assert.match(app, /socal-near-asked/); // the browser's location prompt is shown at most ONCE per browser, on the first visit
  assert.match(app, /const direct = !!state\.shared \|\| \/\^#\[ehm\]-\/\.test\(location\.hash\)/); // never for a shared link or a plan someone sent
  assert.match(css, /\.panel>\.sponsor:not\(:has\(\.sp-pill:not\(\.sp-empty\)\)\)\{display:none\}/);
  assert.match(css, /body:has\(#panel:not\(\[data-sheet="peek"\]\)\) #welcome\{display:none\}/);
});

test("Home page: wide screens show a word beside the plus (Add); the button keeps its accessible name", () => {
  assert.match(readFileSync("public/index.html", "utf8"), /id="addbtn"[^>]*aria-label="Add an event, a contest or a home"[\s\S]*?<span class="addlbl">Add<\/span>/);
  assert.match(readFileSync("public/styles.css", "utf8"), /@media \(min-width:1100px\) and \(min-height:501px\)\{#addbtn\.iconbtn/);
});

test("Night glow (Medium): halos behind clusters in the map layer, an edge vignette and a light string, night only, still when motion is reduced", () => {
  const app = readFileSync("public/app.js", "utf8"), css = readFileSync("public/styles.css", "utf8");
  assert.match(app, /if \(theme\(\) === "dark"\) \{[^]*?id: "clusters-glow"/);
  assert.match(css, /html\[data-theme="dark"\] #map::after/); assert.match(css, /html\[data-theme="dark"\] #panel::before/);
  assert.match(css, /prefers-reduced-motion:reduce\)\{html\[data-theme="dark"\] #panel::before\{animation:none/);
});

test("Day mode gets the same idea: a season-coloured cluster halo and a static string of bulbs on the list edge", () => {
  assert.match(readFileSync("public/app.js", "utf8"), /else \{ \/\/ by day: a soft halo in the season's colour/);
  assert.match(readFileSync("public/styles.css", "utf8"), /@media \(max-width:700px\)\{#panel::before\{content:""/); // the day string is the base rule; night overrides it
  assert.match(readFileSync("public/styles.css", "utf8"), /:root\[data-season="halloween"\]\{--b1:/); // the bulbs follow the season
  assert.match(readFileSync("public/app.js", "utf8"), /const NIGHT_GLOW = /);
});

test("Pricing, Tutorials and Help: phone-friendly simplifications stay in place", () => {
  const pr = readFileSync("public/pricing.html", "utf8"), tu = readFileSync("public/tutorials.html", "utf8"), hu = readFileSync("functions/_lib/helpui.js", "utf8"), hi = readFileSync("functions/help/index.js", "utf8");
  assert.match(pr, /@media \(max-width:560px\)\{\.ptabrow\{display:grid;grid-template-columns:1fr 1fr/); assert.doesNotMatch(pr, /<summary>Questions\?<\/summary>/);
  assert.match(tu, /\.tcard \.play\{position:absolute;left:12px;bottom:12px/); assert.doesNotMatch(tu, /\$\{v\.length \? ` · \$\{esc\(v\.length\)\}` : ""\}<\/p>/);
  assert.match(hu, /export const foldScript/); assert.match(hi, /\$\{foldScript\}/);
});

test("Season strings: Halloween pumpkins, Valentine's hearts, Spring flowers, Summer suns; Christmas and New Year keep bulbs", () => {
  const css = readFileSync("public/styles.css", "utf8");
  for (const k of ["halloween", "valentines", "spring", "summer"]) assert.match(css, new RegExp(`html\\[data-season="${k}"\\] #panel::before\\{background:url\\("data:image/svg\\+xml`));
  assert.doesNotMatch(css, /html\[data-season="(christmas|newyear)"\] #panel::before\{background:url/);
});

test("Shop data is a separate file loaded on first use, not part of the first screen", () => {
  const cfg = readFileSync("public/site-config.js", "utf8"), app = readFileSync("public/app.js", "utf8");
  assert.doesNotMatch(cfg, /halloween: \[\s*\[/); assert.match(cfg, /shopSeasons: \[/);
  assert.match(readFileSync("public/shop-data.js", "utf8"), /export const SHOP = \{/);
  assert.match(app, /import\("\/shop-data\.js\?v=/);
});

test("shopSeasons in site-config.js and the keys of shop-data.js are the same list (a listed season with no data would crash the Shop tab)", async () => {
  const { SITE } = await import("../public/site-config.js"), { SHOP } = await import("../public/shop-data.js");
  assert.deepEqual([...SITE.shopSeasons].sort(), Object.keys(SHOP).sort());
  for (const k of SITE.shopSeasons) assert.ok(Array.isArray(SHOP[k]) && SHOP[k].length > 3, k + " has more than three categories");
});

test("Admin: installer and user records write their own address (#installers/<id>, #users/<id>)", () => {
  const js = readFileSync("public/admin/admin.js", "utf8");
  assert.match(js, /installers: \(\) => INSTCUR, users: \(\) => UCUR/); assert.match(js, /async function openUser\(id, sec = ""\) \{\n  UCUR = id;/); assert.match(js, /async function openInstaller\(id\) \{\n  INSTCUR = id;/);
});

test("Map: featured badges are positioned by the map library, never laid out in the page flow (they sat 34 px per badge off their coordinates)", () => {
  const css = readFileSync("public/styles.css", "utf8");
  assert.match(css, /\.fmark\{position:absolute;top:0;left:0;/);
  assert.doesNotMatch(css, /\.fmark\{position:relative/);
});
