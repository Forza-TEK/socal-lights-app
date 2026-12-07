// Contest entries in a far corner of a big city (South Shores / San Pedro, 37 km from the Los Angeles centre) used to be rejected by the 30 km rule and fall back to the city centre.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { maxKmFor } from "../functions/_lib/util.js";
import { entryCenter, locate } from "../functions/_lib/homes.js";
import { CITY } from "../public/cities.js";
import { newEnv, stubFetch } from "./_pay.mjs";

const census = (lat, lng, addr) => new Response(JSON.stringify({ result: { addressMatches: [{ matchedAddress: addr, coordinates: { x: lng, y: lat } }] } }), { status: 200 });
const home = { street: "3601 Gurnard Ave", city: "Los Angeles", zip: "90732" };

test("Los Angeles and San Diego allow 45 km from the centre, every other city 30", () => {
  assert.equal(maxKmFor("Los Angeles"), 45); assert.equal(maxKmFor("San Diego"), 45); assert.equal(maxKmFor("Irvine"), 30); assert.equal(maxKmFor("Pasadena"), 30);
});

test("an entry is measured from the contest's own pin when it has one and the home is in the contest's city", () => {
  assert.deepEqual(entryCenter({ city: "Los Angeles" }, "Los Angeles"), { center: CITY["Los Angeles"], maxKm: 45 });
  assert.deepEqual(entryCenter({ city: "Los Angeles", map_lat: 33.72601, map_lng: -118.32105 }, "Los Angeles"), { center: [33.72601, -118.32105], maxKm: 30 });
  assert.deepEqual(entryCenter({ city: "Los Angeles", map_lat: 33.72601, map_lng: -118.32105 }, "Pasadena"), { center: CITY["Pasadena"], maxKm: 30 }, "a home in another city is not measured from the pin");
  assert.deepEqual(entryCenter({ city: "Los Angeles", map_lat: 33.72601 }, "Los Angeles"), { center: CITY["Los Angeles"], maxKm: 45 }, "half a pin is ignored");
  assert.deepEqual(entryCenter(null, "Irvine"), { center: CITY["Irvine"], maxKm: 30 });
});

test("locate: a San Pedro address is found for a Los Angeles contest, with or without its own pin; a far one is still refused", async () => {
  const f = stubFetch(() => census(33.721193, -118.322466, "3601 GURNARD AVE, SAN PEDRO, CA, 90732"));
  try {
    const plain = await locate(home, { city: "Los Angeles" });
    assert.deepEqual(plain.pt, [33.721193, -118.322466], "37 km from the centre is fine now (45 km)");
    const pinned = await locate(home, { city: "Los Angeles", map_lat: 33.72601, map_lng: -118.32105 });
    assert.deepEqual(pinned.pt, [33.721193, -118.322466], "and from the contest's own pin");
  } finally { f.restore(); }
  const far = stubFetch(() => census(33.6846, -117.8265, "1 MAIN ST, IRVINE, CA, 92614"));
  try {
    assert.match((await locate(home, { city: "Los Angeles" })).reason, /too far from Los Angeles/);
    assert.match((await locate(home, { city: "Los Angeles", map_lat: 33.72601, map_lng: -118.32105 })).reason, /too far from Los Angeles/);
    const pas = await locate({ street: "1 Colorado Blvd", city: "Pasadena", zip: "91101" }, { city: "Pasadena" });
    assert.match(pas.reason, /too far from Pasadena/, "a 30 km city keeps its 30 km");
  } finally { far.restore(); }
});

test("migration 0305 moves only the two South Shores entries that still sit at the city-centre fallback", () => {
  const sql = readFileSync("migrations/0305_south_shores_entry_pins.sql", "utf8"), ups = sql.split("\n").filter((l) => /^UPDATE /.test(l));
  assert.equal(ups.length, 2);
  const { raw } = newEnv();
  raw.prepare("INSERT INTO contests (id,slug,owner_id,name,org,city,county,season,status,entries_close,vote_start,vote_end,categories,mode,judge_method,contact_email,descr,approval,rules,org_key,live_at) VALUES ('4592301d98d44290','south','uO','South Shores','Assoc','Los Angeles','Los Angeles','christmas','live','2026-12-20','2026-12-22','2027-01-04','[]','public','pick','o@x.com','A long enough welcome message here','manual','','k',datetime('now'))").run();
  const ins = raw.prepare("INSERT INTO posts (id,status,biz,title,city,lat,lng,descr,photos,contact_email,season,address,street,zip,contest_id,user_id,entry_no) VALUES (?,'approved','b','t','Los Angeles',?,?,'x','[]','e@x.com','christmas','a','s','90732',?,'u',1)");
  ins.run("3aeab2cdadc047ee", 34.052, -118.244, "4592301d98d44290"); ins.run("c08cfea3d58648ce", 33.9, -118.3, "4592301d98d44290"); ins.run("other", 34.052, -118.244, "4592301d98d44290");
  for (const st of ups) raw.exec(st);
  const at = (id) => { const r = raw.prepare("SELECT lat, lng FROM posts WHERE id = ?").get(id); return [r.lat, r.lng]; };
  assert.deepEqual(at("3aeab2cdadc047ee"), [33.721193, -118.322466]);
  assert.deepEqual(at("c08cfea3d58648ce"), [33.9, -118.3], "an entry that was already moved elsewhere is left alone");
  assert.deepEqual(at("other"), [34.052, -118.244], "a different entry is untouched");
});

test("the resident entry form, the organizer's add-a-home and a homeowner's address edit all use the same limits", () => {
  const submit = readFileSync("functions/api/submit.js", "utf8"), homes = readFileSync("functions/api/me/homes/[id].js", "utf8"), lib = readFileSync("functions/_lib/homes.js", "utf8");
  assert.match(submit, /const spot = entryCenter\(contest, city\); let \[lat, lng\] = spot\.center;/);
  assert.match(submit, /geocodeAddress\(address, city, spot\.center, spot\.maxKm, fetch, geo\)/);
  assert.match(homes, /geocodeAddress\(address, city, \[lat, lng\], maxKmFor\(city\)\)/);
  assert.match(lib, /geocodeAddress\(address, home\.city, center, maxKm, undefined, info\)/);
});
