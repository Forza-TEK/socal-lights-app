// A contest's pin on the map: the city centre by default, a custom pin (contests.map_lat / map_lng) when one is set, and the South Shores San Pedro move (migration 0304).
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { listOnMap } from "../functions/_lib/contests.js";
import { CITY } from "../public/cities.js";
import { newEnv } from "./_pay.mjs";

function seed(raw, over = {}) {
  raw.prepare("INSERT INTO contests (id,slug,owner_id,name,org,city,county,season,status,entries_close,vote_start,vote_end,categories,mode,judge_method,contact_email,descr,approval,rules,org_key,live_at) VALUES (?,?,'uO','Shore Contest','Shore Association',?,'Los Angeles','christmas','live','2026-12-20','2026-12-22','2027-01-04',?,'public','pick','o@x.com','A long enough welcome message here','manual','','k',datetime('now'))")
    .run(over.id || "c1", over.slug || "shore", over.city || "Los Angeles", JSON.stringify(["Best Overall"]));
}
const pinOf = (raw, slug) => raw.prepare("SELECT lat, lng FROM events WHERE id = ?").get(`c-${slug}`.slice(0, 40));

test("the pin is the city centre unless the contest has a custom pin, and the custom pin survives a re-publish", async () => {
  const { env, raw } = newEnv(); seed(raw);
  const row = () => raw.prepare("SELECT * FROM contests WHERE id = 'c1'").get();
  await listOnMap(env, row());
  assert.deepEqual([pinOf(raw, "shore").lat, pinOf(raw, "shore").lng], CITY["Los Angeles"], "no custom pin: the city centre, as before");
  raw.prepare("UPDATE contests SET map_lat = 33.72601, map_lng = -118.32105 WHERE id = 'c1'").run();
  await listOnMap(env, row());
  assert.deepEqual([pinOf(raw, "shore").lat, pinOf(raw, "shore").lng], [33.72601, -118.32105], "custom pin wins");
  await listOnMap(env, { ...row(), name: "Renamed", descr: "Edited text that is long enough" });
  assert.deepEqual([pinOf(raw, "shore").lat, pinOf(raw, "shore").lng], [33.72601, -118.32105], "an edit that re-publishes keeps it");
  raw.prepare("UPDATE contests SET map_lat = 33.7 WHERE id = 'c1'").run(); raw.prepare("UPDATE contests SET map_lng = NULL WHERE id = 'c1'").run();
  await listOnMap(env, row());
  assert.deepEqual([pinOf(raw, "shore").lat, pinOf(raw, "shore").lng], CITY["Los Angeles"], "half a pin is ignored");
});

test("migration 0304 moves South Shores San Pedro from downtown Los Angeles to the corner of Anchovy Ave and W 25th St, and only that contest", () => {
  const sql = readFileSync("migrations/0304_contest_map_pin.sql", "utf8");
  assert.match(sql, /ALTER TABLE contests ADD COLUMN map_lat REAL;/); assert.match(sql, /ALTER TABLE contests ADD COLUMN map_lng REAL;/);
  const { raw } = newEnv(); // every migration, 0304 included, has run: the columns exist
  seed(raw, { id: "4592301d98d44290", slug: "south-shores-san-pedro-holiday-home-ligh" }); seed(raw, { id: "other", slug: "other-contest" });
  raw.prepare("INSERT INTO events (id,name,county,city,type,start_date,end_date,status,free,lat,lng,season) VALUES ('c-south-shores-san-pedro-holiday-home-li','South Shores','Los Angeles','Los Angeles','drive','2026-12-01','2027-01-04','confirmed',1,34.052,-118.244,'christmas')").run();
  raw.prepare("INSERT INTO events (id,name,county,city,type,start_date,end_date,status,free,lat,lng,season) VALUES ('c-other-contest','Other','Los Angeles','Los Angeles','drive','2026-12-01','2027-01-04','confirmed',1,34.052,-118.244,'christmas')").run();
  for (const st of sql.split("\n").filter((l) => /^UPDATE /.test(l))) raw.exec(st);
  const c = (id) => raw.prepare("SELECT map_lat, map_lng FROM contests WHERE id = ?").get(id), e = (id) => raw.prepare("SELECT lat, lng FROM events WHERE id = ?").get(id);
  assert.deepEqual({ ...c("4592301d98d44290") }, { map_lat: 33.72601, map_lng: -118.32105 });
  assert.deepEqual({ ...e("c-south-shores-san-pedro-holiday-home-li") }, { lat: 33.72601, lng: -118.32105 });
  assert.equal(c("other").map_lat, null); assert.deepEqual({ ...e("c-other-contest") }, { lat: 34.052, lng: -118.244 }, "other contests are untouched");
  const lat = 33.72601, lng = -118.32105;
  assert.ok(lat > 33.70 && lat < 33.75 && lng > -118.34 && lng < -118.29, "inside San Pedro, nowhere near downtown LA (34.05, -118.24)");
});
