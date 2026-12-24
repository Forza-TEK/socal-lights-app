// The city filter and POST /api/intake/events both accept a city only when it is an exact key of public/cities.js.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CITY } from "../public/cities.js";
import { checkFields, suppliedPin } from "../functions/_lib/intake.js";
import { CITY_COUNTY } from "../functions/_lib/citycounty.js";
import { COUNTIES, geocodeAddress } from "../functions/_lib/util.js";
import { onRequest as intake } from "../functions/api/intake/events.js";
import { parseCities } from "../scripts/coverage-report.mjs";
import { newEnv, freezeNow, addEvent } from "./_pay.mjs";

// Wikipedia title coordinates, rounded to 3 decimal places (the precision used by almost every center already in CITY).
const ADDED = [
  ["Bradbury", [34.149, -117.974], "Los Angeles"],
  ["Hidden Hills", [34.168, -118.661], "Los Angeles"],
  ["La Habra Heights", [33.964, -117.953], "Los Angeles"],
  ["Rolling Hills", [33.759, -118.342], "Los Angeles"],
  ["Vernon", [34.001, -118.211], "Los Angeles"],
  ["Westlake Village", [34.142, -118.819], "Los Angeles"],
  ["Canyon Lake", [33.684, -117.256], "Riverside"],
  ["Loma Linda", [34.048, -117.251], "San Bernardino"],
  ["Needles", [34.848, -114.614], "San Bernardino"],
  ["Guadalupe", [34.966, -120.573], "Santa Barbara"],
];

const KEY = "test-intake-key-0123456789abcdef";
const TODAY = "2026-11-15";

// Census-designated places that were not already keys. Centers are the 2024 Census internal point, rounded to 3 decimals.
const CDPS = [
  ["Acton", [34.496, -118.184]], ["East Los Angeles", [34.032, -118.169]], ["Green Valley", [34.617, -118.405]],
  ["Idyllwild-Pine Cove", [33.744, -116.731]], ["Las Flores", [33.584, -117.624]], ["Piñon Hills", [34.446, -117.624]],
  ["El Modena", [33.788, -117.809]], ["Orange Park Acres", [33.802, -117.781]], ["Isla Vista", [34.412, -119.861]],
  ["Camp Pendleton Mainside", [33.307, -117.331]],
];

test("the ten incorporated cities are exact keys, at the Wikipedia centers, and nothing already listed was renamed", () => {
  assert.equal(Object.keys(CITY).length, 568); // 545 + 20 San Luis Obispo County places + San Pedro, Wiseburn, 4S Ranch
  for (const [name, ll] of ADDED) assert.deepEqual(CITY[name], ll, name);
  for (const [name, ll] of CDPS) assert.deepEqual(CITY[name], ll, name);
  assert.deepEqual(CITY["Rolling Hills Estates"], [33.775, -118.373]);
  assert.deepEqual(CITY["La Habra"], [33.929, -117.947]);
  assert.deepEqual(CITY["Los Angeles"], [34.052, -118.244]);
  assert.equal(CITY["La Habra Hts"], undefined);
  assert.equal(CITY["Westlake"], undefined);
});

test("the sweep groups name Rolling Hills as its own city, beside Rolling Hills Estates", () => {
  const names = parseCities(readFileSync(new URL("../docs/coverage-cities.md", import.meta.url), "utf8")).map((c) => c.name);
  assert.ok(names.includes("Rolling Hills"));
  assert.ok(names.includes("Rolling Hills Estates"));
  for (const [name] of ADDED) assert.ok(names.includes(name), name);
  for (const [name] of CDPS) assert.ok(names.includes(name), name);
});

const row = (city) => ({
  name: city + " Tree Lighting", city, season: "christmas", type: "tree", start: "2026-12-06", end: "2026-12-06", hours: "5pm–7pm", free: true, price: "Free",
  blurb: "The city lights its tree in the park and the public is welcome to come.", url: "https://example.org/lights/" + encodeURIComponent(city), venue: "City Park",
  address: "100 Main St, " + city + ", CA 92354", shows: ["date", "time", "place"], evidence: "Tree lighting December 6, 5 to 7 pm, at City Park.", seen: TODAY,
});

test("checkFields accepts each new city and still rejects a name that is not an exact key", () => {
  for (const [name] of [...ADDED, ...CDPS]) {
    const c = checkFields(row(name), TODAY);
    assert.ok(c.row, name + ": " + (c.problems || []).join("; "));
    assert.equal(c.row.city, name);
  }
  const bad = checkFields(row("La Habra Hts"), TODAY);
  assert.ok(bad.problems.some((p) => /not one of our cities/.test(p)));
});

test("POST /api/intake/events publishes a row in each new city", async () => {
  const undo = freezeNow("2026-11-15T20:00:00Z");
  const real = globalThis.fetch;
  globalThis.fetch = async (url) => {
    const q = decodeURIComponent(String(url));
    const hit = [...ADDED].sort((a, b) => b[0].length - a[0].length).find(([name]) => q.includes(name));
    const [lat, lng] = hit ? hit[1] : [34, -118];
    return new Response(JSON.stringify({ result: { addressMatches: [{ matchedAddress: "X", coordinates: { x: lng, y: lat } }] } }));
  };
  try {
    const { env, raw } = newEnv({ GROK_INTAKE_KEY: KEY });
    for (const [name, ll, county] of ADDED) addEvent(raw, "seed-" + name.toLowerCase().replace(/[^a-z]+/g, "-"), { name: "Seed", county, city: name, lat: ll[0], lng: ll[1] });
    const send = (rows) => intake({ request: new Request("https://socallights.app/api/intake/events", { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + KEY }, body: JSON.stringify({ rows }) }), env }).then(async (r) => ({ status: r.status, body: await r.json() }));
    const a = await send(ADDED.slice(0, 8).map(([name]) => row(name)));
    const b = await send(ADDED.slice(8).map(([name]) => row(name)));
    assert.equal(a.status, 200); assert.equal(b.status, 200);
    assert.equal(a.body.published, 8); assert.equal(b.body.published, 2);
    for (const [name, , county] of ADDED) {
      const ev = raw.prepare("SELECT county, city, status FROM events WHERE name = ?").get(name + " Tree Lighting");
      assert.deepEqual({ ...ev }, { county, city: name, status: "confirmed" });
    }
  } finally { undo(); globalThis.fetch = real; }
});

const CDP_POSTS = [
  ["East Los Angeles", [34.032, -118.169], "Los Angeles"],
  ["Idyllwild-Pine Cove", [33.744, -116.731], "Riverside"],
  ["Piñon Hills", [34.446, -117.624], "San Bernardino"],
  ["Isla Vista", [34.412, -119.861], "Santa Barbara"],
];

test("POST /api/intake/events publishes a census-designated place, including a name with an ñ", async () => {
  const undo = freezeNow("2026-11-15T20:00:00Z");
  const real = globalThis.fetch;
  globalThis.fetch = async (url) => {
    const q = decodeURIComponent(String(url));
    const hit = [...CDP_POSTS].sort((a, b) => b[0].length - a[0].length).find(([name]) => q.includes(name));
    const [lat, lng] = hit ? hit[1] : [34, -118];
    return new Response(JSON.stringify({ result: { addressMatches: [{ matchedAddress: "X", coordinates: { x: lng, y: lat } }] } }));
  };
  try {
    const { env, raw } = newEnv({ GROK_INTAKE_KEY: KEY });
    for (const [name, ll, county] of CDP_POSTS) addEvent(raw, "seed-" + name.toLowerCase().replace(/[^a-z]+/g, "-"), { name: "Seed", county, city: name, lat: ll[0], lng: ll[1] });
    const r = await intake({ request: new Request("https://socallights.app/api/intake/events", { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + KEY }, body: JSON.stringify({ rows: CDP_POSTS.map(([name]) => row(name)) }) }), env });
    const body = await r.json();
    assert.equal(r.status, 200);
    assert.equal(body.published, CDP_POSTS.length, JSON.stringify(body.results));
    for (const [name, , county] of CDP_POSTS) {
      const ev = raw.prepare("SELECT county, city, status FROM events WHERE name = ?").get(name + " Tree Lighting");
      assert.deepEqual({ ...ev }, { county, city: name, status: "confirmed" });
    }
  } finally { undo(); globalThis.fetch = real; }
});

// 2026 Census gazetteer internal points, rounded to 3 decimal places.
const EXPANDED = [
  ["El Centro", [32.786, -115.56], "Imperial"],
  ["Brawley", [32.978, -115.529], "Imperial"],
  ["Calexico", [32.685, -115.495], "Imperial"],
  ["Imperial", [32.839, -115.572], "Imperial"],
  ["Holtville", [32.814, -115.378], "Imperial"],
  ["Calipatria", [33.169, -115.486], "Imperial"],
  ["Westmorland", [33.039, -115.622], "Imperial"],
  ["Seeley", [32.791, -115.684], "Imperial"],
  ["Heber", [32.732, -115.529], "Imperial"],
  ["Niland", [33.239, -115.514], "Imperial"],
  ["Salton City", [33.299, -115.961], "Imperial"],
  ["Ocotillo", [32.743, -116.002], "Imperial"],
  ["Winterhaven", [32.737, -114.638], "Imperial"],
  ["Bakersfield", [35.353, -119.038], "Kern"],
  ["Delano", [35.766, -119.264], "Kern"],
  ["Tehachapi", [35.143, -118.446], "Kern"],
  ["Ridgecrest", [35.629, -117.664], "Kern"],
  ["Wasco", [35.594, -119.367], "Kern"],
  ["Shafter", [35.479, -119.201], "Kern"],
  ["Arvin", [35.194, -118.831], "Kern"],
  ["McFarland", [35.668, -119.232], "Kern"],
  ["Taft", [35.127, -119.424], "Kern"],
  ["California City", [35.147, -117.869], "Kern"],
  ["Lamont", [35.265, -118.916], "Kern"],
  ["Oildale", [35.429, -119.031], "Kern"],
  ["Rosamond", [34.866, -118.215], "Kern"],
  ["Frazier Park", [34.814, -118.955], "Kern"],
  ["Lake Isabella", [35.628, -118.486], "Kern"],
  ["Kernville", [35.755, -118.431], "Kern"],
  ["Mojave", [35.015, -118.19], "Kern"],
  ["Boron", [35.03, -117.669], "Kern"],
  ["Lebec", [34.845, -118.899], "Kern"],
];

test("Imperial and Kern places keep the Census centers, and the San Diego Lakeside key is unchanged", () => {
  assert.equal(Object.values(CITY_COUNTY).filter((c) => c === "Imperial").length, 18);
  assert.equal(Object.values(CITY_COUNTY).filter((c) => c === "Kern").length, 88);
  for (const [name, ll, county] of EXPANDED) {
    assert.deepEqual(CITY[name], ll, name);
    assert.equal(CITY_COUNTY[name], county, name);
  }
  assert.deepEqual(CITY["Lakeside"], [32.86, -116.923]);
  assert.equal(CITY_COUNTY["Lakeside"], "San Diego");
  assert.equal(CITY["Fairfax"], undefined);
  assert.deepEqual(CITY["Lakeside (Kern)"], [35.235, -119.083]);
  assert.deepEqual(CITY["Fairfax (Kern)"], [35.347, -118.934]);
  assert.equal(CITY_COUNTY["Lakeside (Kern)"], "Kern");
  assert.equal(CITY_COUNTY["Fairfax (Kern)"], "Kern");
  const names = parseCities(readFileSync(new URL("../docs/coverage-cities.md", import.meta.url), "utf8")).map((c) => c.name);
  for (const city of Object.keys(CITY).filter((c) => CITY_COUNTY[c] === "Imperial" || CITY_COUNTY[c] === "Kern")) assert.ok(names.includes(city), city);
  for (const file of ["public/app.js", "public/admin/admin.js"]) assert.match(readFileSync(new URL("../" + file, import.meta.url), "utf8"), /"Imperial", "Kern"/, file);
  assert.ok(COUNTIES.includes("Imperial") && COUNTIES.includes("Kern"));
  assert.deepEqual(suppliedPin({ lat: "35.766", lng: "-119.264" }), [35.766, -119.264]);
  assert.deepEqual(suppliedPin({ lat: 32.737, lng: -114.638 }), [32.737, -114.638]);
  assert.equal(suppliedPin({ lat: 35.9, lng: -119.264 }), null);
});

test("POST /api/intake/events publishes Imperial and Kern rows, including a town north of 35.5, with the county from the city table", async () => {
  const posts = EXPANDED.filter(([name]) => ["El Centro", "Bakersfield", "Delano"].includes(name));
  const undo = freezeNow("2026-11-15T20:00:00Z");
  const real = globalThis.fetch;
  globalThis.fetch = async (url) => {
    const q = decodeURIComponent(String(url));
    const hit = [...posts].sort((a, b) => b[0].length - a[0].length).find(([name]) => q.includes(name));
    const [lat, lng] = hit ? hit[1] : [34, -118];
    return new Response(JSON.stringify({ result: { addressMatches: [{ matchedAddress: "X", coordinates: { x: lng, y: lat } }] } }));
  };
  try {
    const { env, raw } = newEnv({ GROK_INTAKE_KEY: KEY });
    const r = await intake({ request: new Request("https://socallights.app/api/intake/events", { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + KEY }, body: JSON.stringify({ rows: posts.map(([name]) => row(name)) }) }), env });
    const body = await r.json();
    assert.equal(r.status, 200);
    assert.equal(body.published, posts.length, JSON.stringify(body.results));
    for (const [name, , county] of posts) {
      const ev = raw.prepare("SELECT county, city, status FROM events WHERE name = ?").get(name + " Tree Lighting");
      assert.deepEqual({ ...ev }, { county, city: name, status: "confirmed" });
    }
  } finally { undo(); globalThis.fetch = real; }
});

test("Lakeside (Kern) and Fairfax (Kern) pass intake and the map search, and the plain names stay as they were", async () => {
  const names = ["Lakeside (Kern)", "Fairfax (Kern)"];
  for (const name of names) {
    const c = checkFields(row(name), TODAY);
    assert.ok(c.row, name + ": " + (c.problems || []).join("; "));
    assert.equal(c.row.city, name);
  }
  const parsed = parseCities(readFileSync(new URL("../docs/coverage-cities.md", import.meta.url), "utf8"));
  assert.deepEqual(parsed.find((c) => c.name === "Avalon").aliases, ["Catalina"]);
  for (const name of names) assert.deepEqual(parsed.find((c) => c.name === name).aliases, [], name);
  const hay = (t) => String(t || "").toLowerCase().replace(/[.,#()]/g, " ").replace(/\s+/g, " ").trim();
  const hits = (q) => Object.keys(CITY).filter((c) => { const h = hay(c), v = hay(q); return h.startsWith(v) || h.split(" ").some((w, i) => i && w.startsWith(v)); });
  assert.ok(hits("lakeside").includes("Lakeside") && hits("lakeside").includes("Lakeside (Kern)"));
  assert.deepEqual(hits("lakeside (kern)"), ["Lakeside (Kern)"]);
  assert.deepEqual(hits("fairfax (kern)"), ["Fairfax (Kern)"]);
  assert.ok(hits("kern").includes("Kernville") && hits("kern").includes("Lakeside (Kern)") && hits("kern").includes("Fairfax (Kern)"));
  let asked = "";
  const near = await geocodeAddress("100 Main St", "Lakeside (Kern)", CITY["Lakeside (Kern)"], 30, async (url) => { asked = decodeURIComponent(String(url)); return new Response(JSON.stringify({ result: { addressMatches: [{ matchedAddress: "X", coordinates: { x: -119.083, y: 35.235 } }] } })); });
  assert.deepEqual(near, [35.235, -119.083]);
  assert.match(asked, /Lakeside, Kern County, CA/);
  assert.equal(asked.includes("Lakeside (Kern)"), false);
  const far = await geocodeAddress("100 Main St", "Lakeside (Kern)", CITY["Lakeside (Kern)"], 30, async () => new Response(JSON.stringify({ result: { addressMatches: [{ matchedAddress: "San Diego", coordinates: { x: -116.923, y: 32.86 } }] } })));
  assert.equal(far, null);
  const undo = freezeNow("2026-11-15T20:00:00Z");
  const real = globalThis.fetch;
  globalThis.fetch = async (url) => {
    const q = decodeURIComponent(String(url));
    const name = q.includes("Fairfax") ? "Fairfax (Kern)" : "Lakeside (Kern)";
    const [lat, lng] = CITY[name];
    return new Response(JSON.stringify({ result: { addressMatches: [{ matchedAddress: "X", coordinates: { x: lng, y: lat } }] } }));
  };
  try {
    const { env, raw } = newEnv({ GROK_INTAKE_KEY: KEY });
    const r = await intake({ request: new Request("https://socallights.app/api/intake/events", { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + KEY }, body: JSON.stringify({ rows: names.map((name) => row(name)) }) }), env });
    const body = await r.json();
    assert.equal(body.published, 2, JSON.stringify(body.results));
    for (const name of names) assert.deepEqual({ ...raw.prepare("SELECT county, city FROM events WHERE name = ?").get(name + " Tree Lighting") }, { county: "Kern", city: name });
  } finally { undo(); globalThis.fetch = real; }
});
