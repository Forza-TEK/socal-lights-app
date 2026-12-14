// Run with: node --test tests/   (Grok event intake: key guard, every row check, dedupe, publish / hold / dry run, unpublish and republish, the work order.)
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { newEnv, freezeNow } from "./_pay.mjs";
import { onRequest as intake } from "../functions/api/intake/events.js";
import { onRequest as workOrder } from "../functions/api/intake/work-order.js";
import { onRequestGet as adminGet, onRequestPost as adminPost } from "../functions/api/admin/grok.js";
import { onRequestPost as removalsPost } from "../functions/api/admin/removals.js";
import { checkFields, checkImage, normalizeKinds, MAX_ROWS, PUBLISH_PER_DAY } from "../functions/_lib/intake.js";

const KEY = "test-intake-key-0123456789abcdef";
const NOW = "2026-11-15T20:00:00Z", TODAY = "2026-11-15";
const DIFFERENT = ["Lantern Walk", "Santa Train", "Menorah Lighting", "Ice Skating", "Boat Parade", "Snowy Market", "Candle Concert", "Cookie Bake", "Reindeer Run", "Carol Sing"]; // names that are plainly different events (the near-duplicate check compares names at the same venue and day)
const mk = (extra = {}) => newEnv({ GROK_INTAKE_KEY: KEY, ...extra });
const good = (o = {}) => ({
  name: "Mission Inn Festival of Lights", city: "Riverside", season: "christmas", type: "show", start: "2026-11-27", end: "2027-01-06", hours: "5:30pm–9:30pm", free: true, price: "Free",
  blurb: "Millions of lights across the historic hotel and its downtown blocks, with a tree lighting on opening night.", url: "https://www.missioninn.com/festival-of-lights/", venue: "The Mission Inn", address: "3649 Mission Inn Ave, Riverside, CA 92501",
  shows: ["date", "time", "place"], evidence: "Festival of Lights: Nov 27 through Jan 6, 5:30 to 9:30 pm, 3649 Mission Inn Avenue.", seen: TODAY, ...o,
});
const realFetch = globalThis.fetch;
const geo = (lat, lng) => { globalThis.fetch = async () => new Response(JSON.stringify({ result: { addressMatches: [{ matchedAddress: "X", coordinates: { x: lng, y: lat } }] } })); };
const call = (handler, env, { method = "POST", body, key = KEY, auth } = {}) => {
  const headers = { "content-type": "application/json" };
  if (auth !== undefined) headers.authorization = auth; else if (key) headers.authorization = "Bearer " + key;
  return handler({ request: new Request("https://socallights.app/api/intake/events", { method, headers, body: body === undefined ? undefined : JSON.stringify(body) }), env }).then(async (r) => ({ status: r.status, body: await r.json().catch(() => ({})) }));
};
const run = async (fn) => { const undo = freezeNow(NOW); try { geo(33.9806, -117.3717); return await fn(); } finally { undo(); globalThis.fetch = realFetch; } };
const send = (env, rows, extra = {}) => call(intake, env, { body: { rows, ...extra } });

test("guard: no key set 503, wrong or missing key 401, wrong method 405", async () => {
  await run(async () => {
    assert.equal((await send(mk({ GROK_INTAKE_KEY: "" }).env, [good()])).status, 503);
    assert.equal((await call(intake, mk().env, { body: { rows: [good()] }, key: "wrong-wrong-wrong-wrong" })).status, 401);
    assert.equal((await call(intake, mk().env, { body: { rows: [good()] }, key: null })).status, 401);
    assert.equal((await call(intake, mk().env, { method: "GET" })).status, 405);
  });
});

test("body: rows required, 1 to 8 per call, unknown top-level field refused", async () => {
  await run(async () => {
    const { env } = mk();
    assert.equal((await call(intake, env, { body: { nope: 1 } })).status, 400);
    assert.equal((await send(env, [])).status, 400);
    assert.equal((await send(env, Array.from({ length: MAX_ROWS + 1 }, () => good()))).status, 400);
    assert.equal((await send(env, [good()], { extra: 1 })).status, 400);
  });
});

test("a good row is published as a confirmed event with a grok- id, and shows up in the intake table", async () => {
  await run(async () => {
    const { env, raw } = mk();
    const r = await send(env, [good()]);
    assert.equal(r.status, 200); assert.equal(r.body.published, 1); assert.equal(r.body.results[0].verdict, "published");
    const id = r.body.results[0].id; assert.match(id, /^grok-mission-inn-festival-of-[a-z0-9-]*-?[0-9a-f]{6}$/);
    const e = raw.prepare("SELECT status, county, free, hours, price, season, type FROM events WHERE id = ?").get(id);
    assert.deepEqual({ ...e }, { status: "confirmed", county: e.county, free: 1, hours: "5:30pm–9:30pm", price: "Free", season: "christmas", type: "show" });
    assert.equal(raw.prepare("SELECT status FROM intake_events WHERE id = ?").get(id).status, "published");
  });
});

test("every check rejects with a reason (and one bad row never blocks the good ones)", async () => {
  await run(async () => {
    const { env, raw } = mk();
    const bad = [
      good({ name: "Bad", start: "2026-12-01", end: "2026-12-01" }),
      good({ name: "Unknown city fest", city: "Atlantis" }),
      good({ name: "Wrong type fest", type: "nope" }),
      good({ name: "Ended already fest", start: "2026-10-01", end: "2026-10-05" }),
      good({ name: "No time shown fest", shows: ["date", "place"] }),
      good({ name: "Estimated hours fest", hours: "6pm; check site" }),
      good({ name: "Long blurb fest", blurb: "x".repeat(200) }),
      good({ name: "Free mismatch fest", free: true, price: "$10" }),
      good({ name: "Insecure page fest", url: "http://example.org/e" }),
      good({ name: "No zip fest", address: "3649 Mission Inn Ave" }),
      good({ name: "Stale read fest", seen: "2026-09-01" }),
      good({ name: "Extra field fest", sneaky: 1 }),
    ];
    const r = await send(env, [...bad.slice(0, MAX_ROWS - 1), good({ name: "Fine event one" })]);
    assert.equal(r.body.results.at(-1).verdict, "published");
    for (const x of r.body.results.slice(0, -1)) { assert.equal(x.verdict, "rejected", x.name); assert.ok(x.reasons.length); }
    const r2 = await send(env, bad.slice(MAX_ROWS - 1));
    for (const x of r2.body.results) assert.equal(x.verdict, "rejected", x.name);
    assert.equal(raw.prepare("SELECT COUNT(*) AS n FROM events WHERE id LIKE 'grok-%'").get().n, 1, "only the good row went live");
    assert.ok(raw.prepare("SELECT COUNT(*) AS n FROM intake_events WHERE status = 'rejected'").get().n >= 1, "rejections are kept for the admin");
  });
});

test("a public social post is accepted as the page; tracking parameters are stripped; login and share links are refused", () => {
  const fb = checkFields(good({ url: "https://www.facebook.com/events/123456789/?fbclid=abc&mibextid=x" }), TODAY);
  assert.equal(fb.row.url, "https://www.facebook.com/events/123456789/");
  assert.ok(checkFields(good({ url: "https://www.instagram.com/p/AbC123/?igsh=zzz" }), TODAY).row);
  for (const u of ["https://www.facebook.com/login/?next=x", "https://l.facebook.com/l.php?u=http%3A%2F%2Fx.org", "https://www.facebook.com/sharer/sharer.php?u=x", "http://www.facebook.com/events/1/"])
    assert.ok(checkFields(good({ url: u }), TODAY).problems, u);
});

test("photo link: kept as a link (never copied) on the event, dropped with a reason when bad, and the row still publishes", async () => {
  await run(async () => {
    const { env, raw } = mk();
    const head = (status, type, extra = {}) => async (u, o) => (o && o.method === "HEAD" ? new Response(null, { status, headers: { "content-type": type, ...extra } }) : new Response(JSON.stringify({ result: { addressMatches: [{ matchedAddress: "X", coordinates: { x: -117.3717, y: 33.9806 } }] } })));
    globalThis.fetch = head(200, "image/jpeg");
    const ok = await send(env, [good({ image_url: "https://www.missioninn.com/img/festival-of-lights.jpg" })]);
    assert.equal(ok.body.results[0].verdict, "published"); assert.equal(ok.body.results[0].image, "linked");
    assert.equal(raw.prepare("SELECT image FROM events WHERE id = ?").get(ok.body.results[0].id).image, "https://www.missioninn.com/img/festival-of-lights.jpg");
    assert.equal(raw.prepare("SELECT image FROM intake_events WHERE id = ?").get(ok.body.results[0].id).image, "https://www.missioninn.com/img/festival-of-lights.jpg");
    const bad = [
      ["http://example.org/a.jpg", /https/], ["https://scontent-lax3-1.xx.fbcdn.net/v/t39/a.jpg?oe=abc", /expire/], ["https://example.org/site-logo.png", /logo/],
      ["https://example.org/placeholder.jpg", /badge|placeholder/], ["not a url", /valid/],
    ];
    for (const [i, [u, re]] of bad.entries()) { const r = await send(env, [good({ name: DIFFERENT[i] + " bad photo", address: `${100 + i} Main St, Riverside, CA 92501`, url: `https://example.org/p${i}`, image_url: u })]); assert.equal(r.body.results[0].verdict, "published", u); assert.match(r.body.results[0].image, re, u); assert.equal(raw.prepare("SELECT image FROM events WHERE id = ?").get(r.body.results[0].id).image, null, u); }
    globalThis.fetch = head(200, "text/html"); const html = await send(env, [good({ name: "Html page fest", address: "201 Main St, Riverside, CA 92501", url: "https://example.org/q201", image_url: "https://example.org/a.jpg" })]); assert.match(html.body.results[0].image, /not a picture/);
    const real404 = (getStatus) => async (u, o) => (o && (o.method === "HEAD" || o.method === "GET") && /example\.org\/a\.jpg/.test(u) ? (o.method === "HEAD" ? new Response(null, { status: 404 }) : new Response(null, { status: getStatus, headers: { "content-type": "image/jpeg" } })) : new Response(JSON.stringify({ result: { addressMatches: [{ matchedAddress: "X", coordinates: { x: -117.3717, y: 33.9806 } }] } })));
    globalThis.fetch = real404(206); assert.equal((await checkImage("https://example.org/a.jpg", {}, globalThis.fetch)).image, "https://example.org/a.jpg", "HEAD 404 but a browser-style GET loads it: kept");
    globalThis.fetch = real404(404); const gone = await send(env, [good({ name: "Gone photo fest", address: "202 Main St, Riverside, CA 92501", url: "https://example.org/q202", image_url: "https://example.org/a.jpg" })]); assert.match(gone.body.results[0].image, /no longer exists/);
    globalThis.fetch = async () => new Response(null, { status: 404 }); assert.equal((await checkImage("https://assets.example.net/cdn-cgi/image/f=auto/x/a.jpg", {}, globalThis.fetch)).image, "https://assets.example.net/cdn-cgi/image/f=auto/x/a.jpg", "cdn-cgi/image 404 from our Worker: kept");
    globalThis.fetch = head(403, "text/html"); const blocked = await send(env, [good({ name: "Blocked site fest", address: "203 Main St, Riverside, CA 92501", url: "https://example.org/q203", image_url: "https://example.org/a.jpg" })]); assert.equal(blocked.body.results[0].image, "linked", "a site that refuses our check keeps the link");
    assert.equal((await checkImage("", {}, async () => { throw new Error("no fetch for an empty link"); })).image, "");
    assert.equal((await checkImage("https://example.org/a.jpg", {}, async () => { throw new Error("down"); })).image, "https://example.org/a.jpg", "cannot tell: keep");
    assert.equal((await send(env, [good({ name: "Unknown field fest", imag: 1 })])).body.results[0].verdict, "rejected", "unknown fields are still refused");
  });
});

test("a city or government event may keep its logo as the photo; any other event's logo is dropped", async () => {
  await run(async () => {
    const { env, raw } = mk();
    globalThis.fetch = async (u, o) => (o && o.method === "HEAD" ? new Response(null, { status: 200, headers: { "content-type": "image/png" } }) : new Response(JSON.stringify({ result: { addressMatches: [{ matchedAddress: "X", coordinates: { x: -117.3717, y: 33.9806 } }] } })));
    const city = await send(env, [good({ name: "Riverside Tree Lighting", venue: "City of Riverside Mission Square", address: "400 Main St, Riverside, CA 92501", url: "https://www.riversideca.gov/tree", image_url: "https://www.riversideca.gov/img/city-logo.png" })]);
    assert.equal(city.body.results[0].image, "linked"); assert.equal(raw.prepare("SELECT image FROM events WHERE id = ?").get(city.body.results[0].id).image, "https://www.riversideca.gov/img/city-logo.png");
    const biz = await send(env, [good({ name: "Mall Light Show", venue: "Fashion Mall", address: "500 Main St, Riverside, CA 92501", url: "https://fashionmall.example.com/lights", image_url: "https://fashionmall.example.com/img/logo.png" })]);
    assert.equal(biz.body.results[0].verdict, "published"); assert.match(biz.body.results[0].image, /logo/);
  });
});

test("admin: Publish anyway puts a rejected row on the map (checked for the basics, pin looked up), and refuses one that is not a real dated event", async () => {
  await run(async () => {
    const { env, raw } = mk();
    const adm = (b) => adminPost({ request: new Request("https://socallights.app/api/admin/grok", { method: "POST", body: JSON.stringify(b) }), env }).then(async (x) => ({ status: x.status, body: await x.json() }));
    const rej = await send(env, [good({ name: "Rejected for hours fest", hours: "TBD" })]);
    assert.equal(rej.body.results[0].verdict, "rejected");
    const row = raw.prepare("SELECT id, status, blurb, venue, address, hours FROM intake_events WHERE status = 'rejected'").get();
    assert.ok(row.id.startsWith("grokx-") && row.venue && row.address && row.blurb, "a rejected row keeps what Grok sent");
    const ok = await adm({ action: "publish", id: row.id }); assert.equal(ok.status, 200); assert.match(ok.body.id, /^grok-/);
    const ev = raw.prepare("SELECT status, hours, lat, county FROM events WHERE id = ?").get(ok.body.id); assert.equal(ev.status, "confirmed"); assert.ok(ev.lat && ev.county);
    assert.equal(raw.prepare("SELECT status FROM intake_events WHERE id = ?").get(ok.body.id).status, "published"); assert.equal(raw.prepare("SELECT COUNT(*) AS n FROM intake_events WHERE id = ?").get(row.id).n, 0, "the rejected copy is replaced");
    const nocity = await send(env, [good({ name: "No such city fest", city: "Atlantis" })]);
    const bad = raw.prepare("SELECT id FROM intake_events WHERE status = 'rejected' AND name = 'No such city fest'").get();
    const refused = await adm({ action: "publish", id: bad.id }); assert.equal(refused.status, 409); assert.match(refused.body.error, /city/);
    assert.equal(raw.prepare("SELECT COUNT(*) AS n FROM events WHERE name = 'No such city fest'").get().n, 0);
    const again = await send(env, [good({ name: "Rejected for hours fest", hours: "TBD", address: "9 Other St, Riverside, CA 92501", url: "https://example.org/other-page" })]);
    const row2 = raw.prepare("SELECT id FROM intake_events WHERE status = 'rejected' AND name = 'Rejected for hours fest'").get();
    assert.equal((await adm({ action: "publish", id: row2.id })).status, 409, "already on the map");
  });
});

test("a home a resident asked us to remove cannot come back through the intake (open or approved request); other addresses and declined requests do not block", async () => {
  await run(async () => {
    const { env, raw } = mk();
    const req = raw.prepare("INSERT INTO removal_requests (id, email, address, status) VALUES (?, 'a@example.com', ?, ?)");
    req.run("r1", "27 Via Alicia, Irvine, CA 92618", "done"); req.run("r2", "400 Oak Ave, Riverside", "open"); req.run("r3", "9 Pine St, Riverside, CA 92501", "declined"); req.run("r4", "", "done");
    const home = (name, address, city, n) => good({ name, address, city, url: `https://example.org/home${n}`, venue: "A home display" });
    geo(33.6846, -117.8265);
    const a = await send(env, [home("Alicia Lane Lights", "27 Via Alicia, Irvine, CA 92618", "Irvine", 1)]);
    assert.equal(a.body.results[0].verdict, "rejected"); assert.match(a.body.results[0].reasons[0], /resident asked us to remove/);
    assert.equal(raw.prepare("SELECT COUNT(*) AS n FROM intake_events WHERE name = 'Alicia Lane Lights'").get().n, 0, "nothing about the home is kept");
    geo(33.9806, -117.3717);
    assert.match((await send(env, [home("Oak Avenue Lights", "400 Oak Avenue, Riverside, CA 92501", "Riverside", 2)])).body.results[0].reasons[0], /resident asked us to remove/, "an open request blocks too, even without a ZIP on the request");
    assert.equal((await send(env, [home("Pine Street Lights", "9 Pine St, Riverside, CA 92501", "Riverside", 3)])).body.results[0].verdict, "published", "a declined request does not block");
    assert.equal((await send(env, [home("Oak Avenue Next Door", "402 Oak Avenue, Riverside, CA 92501", "Riverside", 4)])).body.results[0].verdict, "published", "a different house number is fine");
    // Publish anyway cannot put a removed home back
    const held = mk({ GROK_INTAKE_PUBLISH: "0" }); held.raw.prepare("INSERT INTO removal_requests (id, email, address, status) VALUES ('r9','a@example.com','500 Elm St, Riverside, CA 92501','done')").run();
    const id = (await send(held.env, [home("Elm Street Lights", "600 Elm St, Riverside, CA 92501", "Riverside", 5)])).body.results[0].id; assert.ok(id);
    held.raw.prepare("INSERT INTO removal_requests (id, email, address, status) VALUES ('r10','a@example.com','600 Elm St, Riverside, CA 92501','open')").run();
    const r = await adminPost({ request: new Request("https://socallights.app/api/admin/grok", { method: "POST", body: JSON.stringify({ action: "publish", id }) }), env: held.env });
    assert.equal(r.status, 409); assert.equal(held.raw.prepare("SELECT COUNT(*) AS n FROM events WHERE id = ?").get(id).n, 0);
  });
});

test("approving a removal keeps the listing's address on the request (even when the request only named the listing)", async () => {
  const { env, raw } = mk();
  raw.prepare("INSERT INTO events (id,name,county,city,type,start_date,end_date,status,free,price,hours,lat,lng,blurb,url,season,venue,address) VALUES ('h1','A home','Orange','Irvine','drive','2026-12-01','2026-12-20','confirmed',1,'Free','6pm',33.68,-117.82,'b','','christmas','Home','27 Via Alicia, Irvine, CA 92618')").run();
  raw.prepare("INSERT INTO removal_requests (id, email, ref, address, status) VALUES ('q1','a@example.com','h1','','open')").run();
  const r = await removalsPost({ request: new Request("https://socallights.app/api/admin/removals", { method: "POST", body: JSON.stringify({ id: "q1", action: "approve", target: "event:h1" }) }), env, waitUntil() {} });
  assert.equal(r.status, 200);
  assert.equal(raw.prepare("SELECT address FROM removal_requests WHERE id = 'q1'").get().address, "27 Via Alicia, Irvine, CA 92618");
  assert.equal(raw.prepare("SELECT COUNT(*) AS n FROM events WHERE id = 'h1'").get().n, 0);
});

test("admin: Remove photo keeps the event and clears the link", async () => {
  await run(async () => {
    const { env, raw } = mk();
    globalThis.fetch = async (u, o) => (o && o.method === "HEAD" ? new Response(null, { status: 200, headers: { "content-type": "image/png" } }) : new Response(JSON.stringify({ result: { addressMatches: [{ matchedAddress: "X", coordinates: { x: -117.3717, y: 33.9806 } }] } })));
    const id = (await send(env, [good({ image_url: "https://www.missioninn.com/img/festival.png" })])).body.results[0].id;
    const r = await adminPost({ request: new Request("https://socallights.app/api/admin/grok", { method: "POST", body: JSON.stringify({ action: "remove_photo", id }) }), env });
    assert.equal(r.status, 200);
    assert.equal(raw.prepare("SELECT image FROM events WHERE id = ?").get(id).image, null); assert.equal(raw.prepare("SELECT image FROM intake_events WHERE id = ?").get(id).image, ""); assert.equal(raw.prepare("SELECT status FROM events WHERE id = ?").get(id).status, "confirmed");
  });
});

test("santa is an allowed Christmas type, and Santa and Christmas names are mapped instead of rejected", () => {
  const ok = (o) => { const c = checkFields(good(o), TODAY); assert.ok(c.row, JSON.stringify(c.problems) + " for " + JSON.stringify(o)); return c.row; };
  assert.equal(ok({ type: "santa" }).type, "santa");
  for (const t of ["Santa Claus", "St. Nick", "St Nick", "Saint Nick", "Saint Nicholas", "Father Christmas", "Kris Kringle", "SANTA", "santa-claus", "Breakfast with Santa"]) { const r = ok({ type: t }); assert.deepEqual([r.season, r.type], ["christmas", "santa"], t); }
  for (const s of ["Noel", "Christmas", "Xmas", "X-mas", "XMAS", "christmas "]) assert.equal(ok({ season: s }).season, "christmas", s);
  assert.equal(ok({ type: "Christmas", name: "Breakfast with Santa at the Inn" }).type, "santa");
  assert.equal(ok({ type: "Xmas", name: "Downtown Christmas Parade" }).type, "parade");
  assert.equal(ok({ type: "Noel", name: "Holiday Concert", blurb: "Choir and orchestra perform holiday favorites for the family." }).type, "show");
  { const r = ok({ type: "Christmas", season: "", name: "Winter Gala Night", blurb: "An evening of music, food and dancing for the whole family." }); assert.deepEqual([r.season, r.type], ["christmas", "show"]); }
  assert.deepEqual(normalizeKinds({ season: "Santa Claus", type: "show" }), { season: "christmas", type: "santa" }, "a Santa name sent as the season");
  assert.equal(normalizeKinds({ season: "halloween", type: "haunt" }).type, "haunt", "other seasons are untouched");
  assert.ok(checkFields(good({ season: "halloween", type: "santa" }), TODAY).problems, "santa is only allowed for christmas");
  assert.ok(checkFields(good({ type: "nonsense" }), TODAY).problems, "an unknown type is still refused");
});

test("hours are put in house style; free price defaults", () => {
  const c = checkFields(good({ hours: "5:30 PM - 9:30 PM", price: "" }), TODAY);
  assert.equal(c.row.hours, "5:30pm–9:30pm"); assert.equal(c.row.price, "Free");
});

test("duplicates: the same event again, the same name and day, and an existing map event are never changed", async () => {
  await run(async () => {
    const { env, raw } = mk();
    assert.equal((await send(env, [good()])).body.published, 1);
    const again = await send(env, [good()]); assert.equal(again.body.results[0].verdict, "duplicate");
    assert.equal((await send(env, [good({ url: "https://example.org/other", address: "1 Other St, Riverside, CA 92501" })])).body.results[0].verdict, "duplicate", "same name and start");
    raw.prepare("INSERT INTO events (id,name,county,city,type,start_date,end_date,status,free,price,hours,lat,lng,blurb,url,season,venue,address) VALUES ('x1','Old Town Lights','Riverside','Riverside','show','2026-12-05','2026-12-05','confirmed',1,'Free','6pm',33.98,-117.37,'b','','christmas','V','100 Main St, Riverside, CA 92501')").run();
    const ex = await send(env, [good({ name: "Old Town Lights", start: "2026-12-05", end: "2026-12-05" })]);
    assert.equal(ex.body.results[0].verdict, "duplicate");
    assert.equal(raw.prepare("SELECT name FROM events WHERE id = 'x1'").get().name, "Old Town Lights");
    assert.equal((await send(env, [good({ name: "Twin A one" }), good({ name: "Twin A one" })])).body.results[1].verdict, "duplicate", "twice in one call");
  });
});

test("address not found or far from the city is rejected; a geocoder outage asks for a retry", async () => {
  await run(async () => {
    const { env } = mk();
    globalThis.fetch = async (u) => (String(u).includes("census") ? new Response(JSON.stringify({ result: { addressMatches: [] } })) : new Response("[]"));
    const a = await send(env, [good()]); assert.equal(a.body.results[0].verdict, "rejected"); assert.match(a.body.results[0].reasons[0], /not found/);
    geo(34.05, -118.24); // Los Angeles, about 90 km from Riverside
    const b = await send(env, [good({ name: "Far away fest" })]); assert.equal(b.body.results[0].verdict, "rejected"); assert.match(b.body.results[0].reasons[0], /far from/);
    globalThis.fetch = async () => { throw new Error("down"); };
    const c = await send(env, [good({ name: "Outage fest" })]); assert.equal(c.body.results[0].verdict, "rejected"); assert.match(c.body.results[0].reasons[0], /unavailable/);
  });
});

test("publishing off (GROK_INTAKE_PUBLISH=0): a passing row is held (not on the map); the owner publishes it with one click and can unpublish it", async () => {
  await run(async () => {
    const { env, raw } = mk({ GROK_INTAKE_PUBLISH: "0" });
    const r = await send(env, [good()]); const id = r.body.results[0].id;
    assert.equal(r.body.results[0].verdict, "held"); assert.equal(r.body.publishing, false);
    assert.equal(raw.prepare("SELECT COUNT(*) AS n FROM events WHERE id = ?").get(id).n, 0);
    const adm = (b) => adminPost({ request: new Request("https://socallights.app/api/admin/grok", { method: "POST", body: JSON.stringify(b) }), env }).then(async (x) => ({ status: x.status, body: await x.json() }));
    assert.equal((await adm({ action: "publish", id })).body.status, "published");
    assert.equal(raw.prepare("SELECT status FROM events WHERE id = ?").get(id).status, "confirmed");
    assert.equal((await adm({ action: "unpublish", id })).body.status, "unpublished");
    assert.equal(raw.prepare("SELECT COUNT(*) AS n FROM events WHERE id = ?").get(id).n, 0);
    assert.equal((await send(env, [good()])).body.results[0].verdict, "duplicate", "Grok cannot add back an event the owner took down");
    assert.equal((await adm({ action: "unpublish", id: "x1" })).status, 400, "only grok- ids");
    assert.equal((await adm({ action: "unpublish", id })).status, 409);
    const list = await adminGet({ env }).then((x) => x.json()); assert.equal(list.counts.unpublished, 1); assert.equal(list.publishing, false);
  });
});

test("dry run checks everything and stores nothing", async () => {
  await run(async () => {
    const { env, raw } = mk();
    const r = await send(env, [good(), good({ name: "Dry bad fest", city: "Atlantis" })], { dry_run: true });
    assert.deepEqual(r.body.results.map((x) => x.verdict), ["published", "rejected"]); assert.equal(r.body.dry_run, true);
    assert.equal(raw.prepare("SELECT COUNT(*) AS n FROM events WHERE id LIKE 'grok-%'").get().n, 0);
    assert.equal(raw.prepare("SELECT COUNT(*) AS n FROM intake_events").get().n, 0);
  });
});

test("a full call stays under the 50 outgoing calls a Pages Function may make", async () => {
  await run(async () => {
    const { env } = mk(); let outgoing = 0;
    globalThis.fetch = async () => { outgoing++; return new Response("[]"); }; // every geocoder fails: the worst case, both geocoders per row
    env.DB.stats.reset();
    await send(env, Array.from({ length: MAX_ROWS }, (_, i) => good({ name: DIFFERENT[i] + " limit test" })));
    assert.ok(outgoing + env.DB.stats.calls < 50, `${outgoing} geocoder calls + ${env.DB.stats.calls} database calls`);
  });
});

test("a full call with photo links (one address lookup and one link check per row) also stays under 50 outgoing calls", async () => {
  await run(async () => {
    const { env } = mk(); let outgoing = 0;
    globalThis.fetch = async (u, o) => { outgoing++; return o && o.method === "HEAD" ? new Response(null, { status: 200, headers: { "content-type": "image/jpeg" } }) : new Response(JSON.stringify({ result: { addressMatches: [{ matchedAddress: "X", coordinates: { x: -117.3717, y: 33.9806 } }] } })); };
    env.DB.stats.reset();
    const r = await send(env, Array.from({ length: MAX_ROWS }, (_, i) => good({ name: DIFFERENT[i] + " photo budget", address: `${300 + i} Main St, Riverside, CA 92501`, url: `https://example.org/b${i}`, image_url: `https://example.org/i${i}.jpg` })));
    assert.equal(r.body.published, MAX_ROWS); assert.ok(outgoing + env.DB.stats.calls < 50, `${outgoing} outgoing + ${env.DB.stats.calls} database calls`);
  });
});

test("the daily publishing cap holds rows instead of publishing them", async () => {
  await run(async () => {
    const { env, raw } = mk();
    const ins = raw.prepare("INSERT INTO intake_events (id,status,name) VALUES (?, 'published', 'n')");
    for (let i = 0; i < PUBLISH_PER_DAY; i++) ins.run("grok-fill-" + i);
    const r = await send(env, [good()]); assert.equal(r.body.results[0].verdict, "held"); assert.match(r.body.results[0].reasons[0], /daily/);
  });
});

test("rows held by the daily cap go up on the next call once there is room", async () => {
  await run(async () => {
    const { env, raw } = mk();
    const ins = raw.prepare("INSERT INTO intake_events (id,status,name) VALUES (?, 'published', 'n')");
    for (let i = 0; i < PUBLISH_PER_DAY; i++) ins.run("grok-fill-" + i);
    const r = await send(env, [good()]); assert.equal(r.body.results[0].verdict, "held");
    raw.prepare("UPDATE intake_events SET received_at = datetime('now','-2 days') WHERE id LIKE 'grok-fill-%'").run();
    await send(env, [good({ name: "A Different Night of Lights", address: "1 Other St, Pasadena, CA 91101" })]);
    assert.equal(raw.prepare("SELECT status FROM intake_events WHERE id = ?").get(r.body.results[0].id).status, "published");
    assert.ok(raw.prepare("SELECT id FROM events WHERE id = ?").get(r.body.results[0].id));
  });
});

test("work order: key-protected, lists thin categories and the row rules", async () => {
  await run(async () => {
    const { env } = mk();
    assert.equal((await call(workOrder, env, { method: "GET", key: null })).status, 401);
    const w = await call(workOrder, env, { method: "GET" });
    assert.equal(w.status, 200); assert.equal(w.body.max_rows_per_call, MAX_ROWS); assert.ok(w.body.fields.includes("evidence")); assert.ok(Array.isArray(w.body.thin_categories));
    assert.ok(w.body.thin_categories.length && w.body.thin_categories[0].categories[0].queries.length);
    assert.ok(Array.isArray(w.body.cities_without_events) && w.body.cities_fewest_events.length && w.body.cities_fewest_events.every((c) => c.upcoming > 0 && !w.body.cities_without_events.includes(c.city)), "cities with no upcoming events are listed apart from those with the fewest");
    assert.ok(w.body.cities_without_events.includes("Bakersfield") && w.body.cities_without_events.includes("El Centro"), "Imperial and Kern cities are on the work order");
  });
});

test("wiring: routes, admin tab, version pins, no secret in the repo", () => {
  const admin = readFileSync("public/admin/admin.js", "utf8"), html = readFileSync("public/admin/index.html", "utf8");
  assert.match(admin, /renderGrok/); assert.match(admin, /"grok"/); assert.match(html, /data-tab="grok"/); assert.match(admin, /startsWith\("grok-"\)/);
  assert.match(readFileSync("functions/_lib/adminlog.js", "utf8"), /grok: \["intake_events"/);
  assert.doesNotMatch(readFileSync("functions/_lib/intake.js", "utf8"), /GROK_INTAKE_KEY\s*=\s*["']/);
});

test("New Year's Eve at a casino resort is published, casino promos in season too; other spam words still are not", async () => {
  await run(async () => {
    const { env } = mk();
    const nye = good({ name: "New Year's Eve Celebration at Pala", city: "Pala", season: "newyear", type: "nye", start: "2026-12-31", end: "2026-12-31", hours: "11am–12:30am", free: false, price: "From $25",
      blurb: "Live music from 11am, the Rio Carnival Grande Parade at 9pm and 11:30pm, and the Copa Countdown at 11:50pm.", venue: "Pala Casino Spa & Golf Resort", address: "11154 CA-76, Pala, CA 92059", url: "https://www.palacasino.com/nye/",
      evidence: "Thu Dec 31: live music from 11am, parade 9pm and 11:30pm, countdown 11:50pm at Pala Casino Spa & Golf Resort." });
    geo(33.364, -117.068);
    const r = await send(env, [nye]);
    assert.equal(r.body.results[0].verdict, "published", JSON.stringify(r.body.results[0]));
    geo(33.9806, -117.3717);
    const promo = await send(env, [good({ name: "Casino bonus holiday lights night", blurb: "Claim a casino bonus and play slots every night this season while you see the resort holiday lights.", venue: "Pala Casino Spa & Golf Resort" })]);
    assert.equal(promo.body.results[0].verdict, "published", JSON.stringify(promo.body.results[0]));
    const other = await send(env, [good({ name: "Crypto holiday lights meetup", blurb: "A crypto holiday lights meetup with bitcoin giveaways for everyone who comes along.", venue: "Some Park" })]);
    assert.equal(other.body.results[0].verdict, "rejected");
  });
});

test("an address the lookup cannot find, with a pin supplied, is published at the pin (within 40 km of the city)", async () => {
  await run(async () => {
    const { env } = mk();
    globalThis.fetch = async () => new Response(JSON.stringify({ result: { addressMatches: [] } }));
    const row = good({ name: "Winter Fest Express", city: "Camp Pendleton South", season: "christmas", type: "show", start: "2026-12-05", end: "2026-12-05", hours: "7am–11am", venue: "Pacific Views Event Center", address: "Pacific Views Event Center, Camp Pendleton, CA 92055", lat: 33.2322, lng: -117.3917, url: "https://pendleton.usmc-mccs.org/calendar-of-events" });
    const r = await send(env, [row]);
    assert.equal(r.body.results[0].verdict, "published", JSON.stringify(r.body.results[0])); assert.equal(r.body.published, 1);
    const far = await send(env, [{ ...row, name: "Semper Fitmas Santa Elf Run", start: "2026-12-12", end: "2026-12-12", lat: 34.5, lng: -118.9 }]);
    assert.equal(far.body.results[0].verdict, "rejected");
    const none = await send(env, [{ ...row, name: "Polar Bear Plunge Camp Fire", start: "2026-12-19", end: "2026-12-19", lat: undefined, lng: undefined }]);
    assert.equal(none.body.results[0].verdict, "rejected");
  });
});

// ---- Home displays from an official map that lists no hours (docs/handoff/to-claude/2026-12-10-no-hours-home-maps.md) ----
const homeRow = (o = {}) => good({
  name: "4 Candlewind Court - Holiday Decorating Contest", type: "drive", start: "2026-11-20", end: "2026-12-31", hours: "", shows: ["date", "place", "hours_not_listed"], free: true, price: "Free",
  blurb: "A home in the city's holiday decorating contest map, lit every evening in December.", url: "https://example.org/city-holiday-map", venue: "Residential display", address: "4 Candlewind Ct, Riverside, CA 92506",
  evidence: "City holiday lights map lists 4 Candlewind Ct, Riverside; no hours are listed on the map.", ...o,
});

test("a home display with shows hours_not_listed and no hours is accepted and stored with the honest text", () => {
  const c = checkFields(homeRow(), TODAY);
  assert.ok(c.row, JSON.stringify(c.problems));
  assert.equal(c.row.hours, "Hours not listed; best viewed after dusk");
});

test("hours_not_listed is refused for anything but a home display, or when hours or a time are also sent", () => {
  assert.match(checkFields(homeRow({ type: "show" }), TODAY).problems.join(" "), /only for a home display/);
  assert.match(checkFields(homeRow({ address: "Candlewind Park, Riverside, CA 92506" }), TODAY).problems.join(" "), /only for a home display/);
  assert.match(checkFields(homeRow({ hours: "5pm–9pm" }), TODAY).problems.join(" "), /contradict/);
  assert.match(checkFields(homeRow({ shows: ["date", "time", "place", "hours_not_listed"] }), TODAY).problems.join(" "), /cannot list both/);
  assert.match(checkFields(homeRow({ shows: ["date", "hours_not_listed"] }), TODAY).problems.join(" "), /"place"/);
});

test("without the flag, missing or estimated hours are still refused (and the message names the new way)", () => {
  const p = checkFields(homeRow({ shows: ["date", "place", "time"], hours: "" }), TODAY).problems.join(" ");
  assert.match(p, /hours must be the real times/); assert.match(p, /hours_not_listed/);
  assert.match(checkFields(homeRow({ shows: ["date", "place", "time"], hours: "Evenings; check site" }), TODAY).problems.join(" "), /hours must be the real times/);
});

test("homes that share one map URL and start date are each published; the same home sent twice is still a duplicate", async () => {
  await run(async () => {
    const { env, raw } = mk();
    const homes = [["4 Candlewind Ct", "Candlewind"], ["6 Cayton Ct", "Cayton"], ["48 Marcilla", "Marcilla"], ["15 Flowerdale", "Flowerdale"]].map(([a, n]) => homeRow({ name: `${a} - Holiday Decorating Contest`, address: `${a}, Riverside, CA 92506`, evidence: `City holiday lights map lists ${a}, Riverside; no hours are listed.` }));
    const r = await send(env, homes);
    assert.equal(r.status, 200); assert.deepEqual(r.body.results.map((x) => x.verdict), ["published", "published", "published", "published"], JSON.stringify(r.body.results));
    assert.equal(raw.prepare("SELECT COUNT(*) c FROM events WHERE url = 'https://example.org/city-holiday-map'").get().c, 4);
    assert.equal(raw.prepare("SELECT hours FROM events WHERE id = ?").get(r.body.results[0].id).hours, "Hours not listed; best viewed after dusk");
    const again = await send(env, [homes[0]]);
    assert.equal(again.body.results[0].verdict, "duplicate");
  });
});

test("the same-URL rule still applies to events that are not home displays", async () => {
  await run(async () => {
    const { env } = mk();
    const a = good({ name: "Lantern Walk Opening", url: "https://example.org/shared-events", address: "100 Main St, Riverside, CA 92501", venue: "Main Street Plaza" });
    const b = good({ name: "Carol Sing Finale", url: "https://example.org/shared-events", address: "200 Oak St, Riverside, CA 92501", venue: "Oak Street Park" });
    assert.equal((await send(env, [a])).body.results[0].verdict, "published");
    const r = await send(env, [b]); assert.equal(r.body.results[0].verdict, "duplicate");
  });
});
