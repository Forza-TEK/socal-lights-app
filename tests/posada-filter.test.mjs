// The "Posadas" choice in the filter panel's Type section: not a stored type, so the list marks an event whose name or blurb says posada (ps: 1),
// the same way it marks a contest (ct: 1), and the map matches on that or on the name. Shown for Christmas (and All seasons) only.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { onRequestGet as getList } from "../functions/api/events.js";
import { POSADA_RE } from "../functions/_lib/util.js";
import { newEnv, addEvent, ptToday } from "./_pay.mjs";

const list = (env) => getList({ request: new Request("https://x.test/api/events"), env, waitUntil() {} });

test("posada names and blurbs match; look-alikes do not", () => {
  for (const s of ["Las Posadas 2026", "Posada Navideña Pomona", "Arte es Vida: ¡Posadas! at Vista Library", "La Gran Posada 2026", "A traditional posada procession"]) assert.ok(POSADA_RE.test(s), s);
  for (const s of ["Christmas Parade", "Imposadas", "Posadaville Lights"]) assert.ok(!POSADA_RE.test(s), s);
});

test("the list marks posada events by name or by blurb, and no others", async () => {
  const { env, raw } = newEnv();
  addEvent(raw, "ps-name", { name: "Las Posadas at the Library", start_date: ptToday(1), end_date: ptToday(2) });
  addEvent(raw, "ps-blurb", { name: "Winter Family Festival", start_date: ptToday(1), end_date: ptToday(2) });
  raw.prepare("UPDATE events SET blurb = ? WHERE id = 'ps-blurb'").run("Includes a traditional posada procession and piñatas.");
  addEvent(raw, "ps-none", { name: "Tree Lighting", start_date: ptToday(1), end_date: ptToday(2) });
  const all = await (await list(env)).json(), by = (id) => all.find((x) => x.id === id);
  assert.equal(by("ps-name").ps, 1); assert.equal(by("ps-blurb").ps, 1); assert.ok(!("ps" in by("ps-none")));
  assert.ok(!("b" in by("ps-blurb")), "the blurb still stays out of the list");
});

test("the map: a Posadas type filter, its chip (Christmas and All seasons only), its active-filter label, and homes left out", () => {
  const js = readFileSync("public/app.js", "utf8");
  assert.match(js, /state\.type === "posada" \? !isPosada\(ev\)/);
  assert.match(js, /const isPosada = \(ev\) => ev\._ps \?\? \(ev\._ps = !!ev\.ps \|\| \/\\bposadas\?\\b\/i\.test\(ev\.n \+ " " \+ \(ev\.b \|\| ""\)\)\);/);
  assert.match(js, /state\.all \|\| state\.season === "christmas" \? ch\(state\.type === "posada", 'data-ftype="posada"', "Posadas"\) : ""/);
  assert.match(js, /state\.type === "posada" \? "Posadas"/);
  assert.match(js, /if \(state\.type && state\.type !== "house" && state\.type !== "pro"\) return false;/, "a Type other than Homes leaves posted homes out, Posadas included");
});

test("a long message that has faded out no longer sits invisibly over the Filters and Near me buttons", () => {
  const css = readFileSync("public/styles.css", "utf8");
  assert.match(css, /#toast\.long\{pointer-events:auto;/, "a shown long message can still be tapped away");
  assert.match(css, /#toast\.long:not\(\.show\)\{pointer-events:none\}/, "but a hidden one lets taps through");
});
