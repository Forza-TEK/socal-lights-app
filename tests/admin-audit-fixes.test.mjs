// Fixes from the Dec 8 audit of the admin module (docs/audit/2026-12-08-admin-module-audit.md): the Orders list, the restore copy on unpublish, the default audit line, act-as consent,
// the Access key rotation lockout, and revoke / release answering truthfully. In-memory D1; fetch stubbed.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { onRequestGet as ordersGet } from "../functions/api/admin/orders.js";
import { onRequestPost as subPost } from "../functions/api/admin/submissions/[id].js";
import { onRequestPost as restore } from "../functions/api/admin/events/restore.js";
import { onRequest as middleware } from "../functions/api/admin/_middleware.js";
import { onRequestPost as partnerPost } from "../functions/api/admin/partner.js";
import { onRequestPost as passesPost } from "../functions/api/admin/passes.js";
import { newEnv, addEvent, getEvent } from "./_pay.mjs";

const J = async (p) => { const r = await p; return { status: r.status, body: await r.json().catch(() => ({})) }; };
const post = (url, body) => new Request("https://socallights.app" + url, { method: "POST", headers: { "content-type": "application/json", origin: "https://socallights.app" }, body: JSON.stringify(body) });

test("Orders: an old order that needs the owner is in the list even when 500 newer orders exist", async () => {
  const { env, raw } = newEnv();
  const ins = raw.prepare("INSERT INTO feature_orders (session_id,event_id,plan,amount,email,payment_intent,currency,status,applied,applied_featured,applied_until,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,datetime('now', ?))");
  ins.run("cs_old_refund", "ev-old", "top", 1500, "old@x.com", "pi_old", "usd", "refund_due", 1, 2, "2099-01-01", "-90 days");
  for (let i = 0; i < 505; i++) ins.run("cs_new_" + i, "ev1", "top", 1500, "n@x.com", "pi_" + i, "usd", "paid", 1, 2, "2099-01-01", "-" + (i % 20) + " hours");
  const rows = await (await ordersGet({ env })).json();
  assert.equal(rows.length, 500); assert.equal(rows[0].session_id, "cs_old_refund", "the order that needs you comes first, however old"); assert.ok(rows[0].flags.length > 0);
});

test("Unpublish a submitted event keeps a restore copy (Events > Recently deleted brings back the photos, clip and corrections)", async () => {
  const { env, raw } = newEnv(); addEvent(raw, "ev-sub", { name: "Winter Lights" });
  raw.prepare("UPDATE events SET owner_photos = ?, video_file = ? WHERE id = 'ev-sub'").run('["a.jpg","b.jpg"]', "clip.mp4");
  raw.prepare("INSERT INTO event_submissions (id,name,city,season,type,start_date,end_date,contact_email,status,event_id) VALUES ('s1','Winter Lights','Brea','christmas','drive','2026-12-01','2026-12-31','o@x.com','published','ev-sub')").run();
  const r = await J(subPost({ request: post("/api/admin/submissions/s1", { action: "unpublish" }), env, params: { id: "s1" }, waitUntil() {}, data: { admin: { email: "owner@x.com" } } }));
  assert.equal(r.status, 200); assert.equal(raw.prepare("SELECT COUNT(*) AS n FROM events WHERE id = 'ev-sub'").get().n, 0, "off the map");
  const t = raw.prepare("SELECT name, row, deleted_by FROM deleted_events WHERE id = 'ev-sub'").get(); assert.ok(t, "a tombstone exists"); assert.equal(t.deleted_by, "owner@x.com"); assert.equal(JSON.parse(t.row).video_file, "clip.mp4");
  const back = await J(restore({ request: post("/api/admin/events/restore", { ids: ["ev-sub"] }), env }));
  assert.deepEqual(back.body.restored, ["ev-sub"]); assert.equal(getEvent(raw, "ev-sub").video_file, "clip.mp4"); assert.equal(getEvent(raw, "ev-sub").owner_photos, '["a.jpg","b.jpg"]');
});

test("The middleware logs changes in areas it has no name for (partner, event video and photos, outreach), by area and action, without the body", async () => {
  const { env, raw } = newEnv({ ADMIN_DEV_BYPASS: "1" });
  const run = (path, body, status = 200) => middleware({ request: new Request("http://localhost" + path, { method: "POST", headers: { "content-type": "application/json", origin: "http://localhost" }, body: JSON.stringify(body) }), env, data: {}, next: async () => new Response("{}", { status }) });
  await run("/api/admin/partner", { action: "grant", org_key: "city.gov", secret: "must-not-be-logged" });
  await run("/api/admin/event-video", { action: "approve", id: "ev1" });
  await run("/api/admin/event-photos", { action: "set_cover", id: "ev1" });
  await run("/api/admin/outreach", { action: "unsuppress", email: "someone@x.com" });
  await run("/api/admin/outreach", { action: "suppress" }, 400); // a refused change leaves no line
  await run("/api/admin/transfer", { x: 1 }); // writes its own line
  const log = raw.prepare("SELECT admin, area, action, target_id, label, detail FROM admin_log ORDER BY id").all().map((r) => ({ ...r }));
  assert.deepEqual(log.map((l) => [l.area, l.action, l.target_id]), [["partner", "grant", ""], ["event-video", "approve", "ev1"], ["event-photos", "set_cover", "ev1"], ["outreach", "unsuppress", ""]]);
  assert.ok(log.every((l) => l.admin === "dev@localhost" && l.label === "" && !JSON.stringify(l).includes("someone@x.com") && !JSON.stringify(l).includes("must-not-be-logged")), "who, what and when; never the body or an address");
});

test("Revoking a comp that does not exist, or releasing a slot nobody uses, answers 404 instead of ok", async () => {
  const { env, raw } = newEnv({ ADMIN_DEV_BYPASS: "1" });
  assert.equal((await J(passesPost({ request: post("/api/admin/passes", { action: "revoke_comp", id: "nope" }), env }))).status, 404);
  assert.equal((await J(partnerPost({ request: post("/api/admin/partner", { action: "revoke_comp", id: "nope" }), env }))).status, 404);
  assert.equal((await J(partnerPost({ request: post("/api/admin/partner", { action: "release", event_id: "ev1", season_start: "2026-11-03" }), env }))).status, 404);
  raw.prepare("INSERT INTO contest_comps (id,org_key,allowed,valid_until,created_by) VALUES ('c1','city.gov',5,'2099-01-01','x')").run();
  assert.equal((await J(passesPost({ request: post("/api/admin/passes", { action: "revoke_comp", id: "c1" }), env }))).status, 200);
  assert.equal(raw.prepare("SELECT revoked FROM contest_comps WHERE id = 'c1'").get().revoked, 1);
});

test("Act-as cannot opt a person in to the monthly update (only out); the Access key list is re-read once after a rotation and never hangs", () => {
  const news = readFileSync("functions/api/me/newsletter.js", "utf8");
  assert.match(news, /if \(user\.adminActing\) return err\(403, "Only the person can opt in/);
  assert.ok(news.indexOf("optin === false") < news.indexOf("user.adminActing"), "opting out stays allowed for Admin acting for them");
  const util = readFileSync("functions/_lib/util.js", "utf8");
  assert.match(util, /accessKeys\(env\.ACCESS_TEAM_DOMAIN, header\.kid\)/); assert.match(util, /Date\.now\(\) - certCache\.at > 60_000/); assert.match(util, /AbortSignal\.timeout\(3000\)/); assert.match(util, /if \(!r\.ok\) throw/);
});

test("A refunded order stays refunded when a late 'dispute lost' event arrives", async () => {
  const { revokePlan } = await import("../functions/_lib/featured.js");
  const { env, raw } = newEnv(); addEvent(raw, "ev1");
  raw.prepare("INSERT INTO feature_orders (session_id,event_id,plan,amount,email,payment_intent,currency,status,applied,applied_featured,applied_until,refunded_at,created_at) VALUES ('cs_r','ev1','top',5000,'b@x.com','pi_r','usd','refunded',0,0,NULL,datetime('now'),datetime('now'))").run();
  const order = { ...raw.prepare("SELECT * FROM feature_orders WHERE session_id = 'cs_r'").get() };
  assert.equal(await revokePlan(env.DB, order, "disputed"), false);
  assert.equal(raw.prepare("SELECT status FROM feature_orders WHERE session_id = 'cs_r'").get().status, "refunded");
  await revokePlan(env.DB, { ...order, status: "paid" }, "disputed"); // even with a stale copy of the row, the database refuses the downgrade
  assert.equal(raw.prepare("SELECT status FROM feature_orders WHERE session_id = 'cs_r'").get().status, "refunded");
});

test("Admin screens: the bulk buttons are disarmed when their label changes, the search box is a real combobox, the dashboard keeps what needs you first", () => {
  const kit = readFileSync("public/admin/kit.js", "utf8"), js = readFileSync("public/admin/admin.js", "utf8"), html = readFileSync("public/admin/index.html", "utf8"), css = readFileSync("public/admin/admin.css", "utf8");
  assert.match(kit, /export function disarmTap\(b\)/);
  assert.match(js, /const paint = \(\) => \{ const n = picked\(\)\.length; disarmTap\(\$\("#bulkGo"\)\);/);
  assert.match(js, /\["sPubC", "sPubE", "sDec"\]\.forEach\(\(id\) => disarmTap\(\$\("#" \+ id\)\)\);/);
  assert.match(html, /<input id="gsq" type="search" role="combobox" aria-autocomplete="list"/); assert.match(js, /aria-activedescendant/); assert.match(js, /role="option" id="gsi-/);
  assert.equal((html.match(/aria-label="SoCal Lights Admin, home"/g) || []).length, 2, "both logo links are named by the words they show");
  assert.match(html, /maplibre-gl-4\.7\.1\.js" defer>/, "the map library no longer blocks the first paint");
  const needs = js.indexOf('aria-label="Needs your attention"'), sys = js.indexOf('class="sysnote"'), glance = js.indexOf('class="glance"');
  assert.ok(needs > 0 && needs < sys && sys < glance, "needs you, then one quiet system line, then the at-a-glance card");
  assert.doesNotMatch(js, /class="limitbanner stale" role="alert"/); assert.doesNotMatch(js, /docs\/coverage-cities\.md/, "no file path on the dashboard");
  assert.doesNotMatch(css, /\.abrand b\{[^}]*background-clip/, "no gradient text"); assert.match(css, /body\.admin ::placeholder\{color:var\(--muted\);opacity:1\}/);
  assert.doesNotMatch(js, /color:#c0392b/, "the destructive red comes from the theme");
});
