// The organizer chooses which homes each judge sees, drives to and scores (Covina request, Dec 9 2026).
// POST /api/contests/<slug>/judges { action: "assign", judge_id, post_ids }; GET /api/contests/<slug>/judge only returns the judge's homes.
import test from "node:test";
import assert from "node:assert/strict";
import { onRequestGet as judgeGet, onRequestPost as judgePost } from "../functions/api/contests/[slug]/judge.js";
import { onRequestGet as judgesGet, onRequestPost as judgesPost, onRequestDelete as judgesDelete } from "../functions/api/contests/[slug]/judges.js";
import { computeResults } from "../functions/_lib/contests.js";
import { newEnv, addUser, ptToday } from "./_pay.mjs";

const SLUG = "light-up", origin = "https://socallights.app";
const json = async (r) => ({ status: r.status, body: await r.json().catch(() => ({})) });
const q = (raw, sql, ...a) => JSON.parse(JSON.stringify(raw.prepare(sql).all(...a)));

async function setup(method = "score") {
  const { env, raw } = newEnv();
  const owner = await addUser(raw, "uO", "owner@city.gov"), ja = await addUser(raw, "uA", "a@x.com"), jb = await addUser(raw, "uB", "b@x.com");
  raw.prepare("INSERT INTO contests (id,slug,owner_id,name,org,city,county,season,status,entries_close,vote_start,vote_end,categories,mode,judge_method,contact_email,descr,approval,one_win) VALUES ('c1',?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)")
    .run(SLUG, "uO", "Light Up Covina", "City of Covina", "Covina", "Los Angeles", "christmas", "live", ptToday(-5), ptToday(-1), ptToday(10), JSON.stringify(["Best Overall"]), "judges", method, "owner@city.gov", "d", "manual", 0);
  raw.prepare("INSERT INTO judges (id,contest_id,email,token,user_id) VALUES ('jA','c1','a@x.com','t1','uA'), ('jB','c1','b@x.com','t2','uB')").run();
  for (let i = 1; i <= 4; i++) raw.prepare("INSERT INTO posts (id,status,biz,title,city,lat,lng,descr,photos,contact_email,season,address,street,zip,contest_id,user_id,entry_no,approved_at) VALUES (?,'approved',?,?,'Covina',34.09,-117.89,'d','[]','',?,?,?,'91722','c1','',?,datetime('now'))").run("p" + i, "Home " + i, "Home " + i, "christmas", i + " Elm St, Covina, CA 91722", i + " Elm St", i);
  const req = (user, method2, body, path = "judges") => new Request(`${origin}/api/contests/${SLUG}/${path}`, { method: method2, headers: { "content-type": "application/json", cookie: user.cookie }, ...(body ? { body: JSON.stringify(body) } : {}) });
  return {
    env, raw,
    assign: (judge_id, post_ids) => judgesPost({ params: { slug: SLUG }, request: req(owner, "POST", { action: "assign", judge_id, post_ids }), env, waitUntil: () => {} }).then(json),
    mine: (user) => judgeGet({ params: { slug: SLUG }, request: req(user, "GET", null, "judge"), env }).then(json),
    act: (user, body) => judgePost({ params: { slug: SLUG }, request: req(user, "POST", body, "judge"), env }).then(json),
    list: () => judgesGet({ params: { slug: SLUG }, request: req(owner, "GET"), env }).then(json),
    remove: (id) => judgesDelete({ params: { slug: SLUG }, request: new Request(`${origin}/api/contests/${SLUG}/judges?id=${id}`, { method: "DELETE", headers: { cookie: owner.cookie } }), env, waitUntil: () => {} }).then(json),
    users: { owner, ja, jb },
  };
}

test("a judge with no list sees every home; with a list, only those", async () => {
  const t = await setup();
  assert.equal((await t.mine(t.users.ja)).body.entries.length, 4);
  assert.equal((await t.mine(t.users.ja)).body.assigned, false);
  assert.equal((await t.assign("jA", ["p1", "p2"])).status, 200);
  const a = (await t.mine(t.users.ja)).body, b = (await t.mine(t.users.jb)).body;
  assert.deepEqual(a.entries.map((e) => e.id), ["p1", "p2"]); assert.equal(a.assigned, true);
  assert.equal(b.entries.length, 4, "the other judge is untouched");
  assert.equal((await t.assign("jB", ["p3", "p4"])).status, 200);
  assert.deepEqual((await t.mine(t.users.jb)).body.entries.map((e) => e.id), ["p3", "p4"]);
});

test("a judge cannot score, pick or recuse a home that is not on their list", async () => {
  const t = await setup();
  await t.assign("jA", ["p1", "p2"]);
  assert.equal((await t.act(t.users.ja, { action: "score", post_id: "p3", category: "Best Overall", score: 8 })).status, 403);
  assert.equal((await t.act(t.users.ja, { action: "conflict", post_id: "p3", on: true })).status, 403);
  assert.equal((await t.act(t.users.ja, { action: "score", post_id: "p1", category: "Best Overall", score: 8 })).status, 200);
  const p = await setup("pick"); await p.assign("jA", ["p1"]);
  assert.equal((await p.act(p.users.ja, { action: "pick", post_id: "p2", category: "Best Overall" })).status, 403);
  assert.equal((await p.act(p.users.ja, { action: "pick", post_id: "p1", category: "Best Overall" })).status, 200);
});

test("progress counts only the judge's own homes, so 'finished' means finished", async () => {
  const t = await setup();
  await t.assign("jA", ["p1", "p2"]);
  for (const id of ["p1", "p2"]) await t.act(t.users.ja, { action: "score", post_id: id, category: "Best Overall", score: 7 });
  const row = (await t.list()).body.judges.find((j) => j.id === "jA");
  assert.equal(row.total, 2); assert.equal(row.done, 2); assert.deepEqual(row.homes.sort(), ["p1", "p2"]);
  const other = (await t.list()).body.judges.find((j) => j.id === "jB");
  assert.equal(other.total, 4); assert.equal(other.done, 0); assert.deepEqual(other.homes, []);
});

test("results average each home over the judges who scored it", async () => {
  const t = await setup();
  await t.assign("jA", ["p1", "p2"]); await t.assign("jB", ["p3", "p4"]);
  await t.act(t.users.ja, { action: "score", post_id: "p1", category: "Best Overall", score: 6 });
  await t.act(t.users.ja, { action: "score", post_id: "p2", category: "Best Overall", score: 9 });
  await t.act(t.users.jb, { action: "score", post_id: "p3", category: "Best Overall", score: 8 });
  await t.act(t.users.jb, { action: "score", post_id: "p4", category: "Best Overall", score: 4 });
  const c = q(t.raw, "SELECT * FROM contests WHERE id = 'c1'")[0], r = await computeResults(t.env, c);
  assert.deepEqual(r.jwinners["Best Overall"], ["p2"]);
});

test("assignments are checked: unknown judge, home from elsewhere, and homes already voted on can't be dropped", async () => {
  const t = await setup();
  assert.equal((await t.assign("nope", ["p1"])).status, 404);
  assert.equal((await t.assign("jA", ["p1", "zzz"])).status, 400);
  await t.assign("jA", ["p1", "p2"]);
  await t.act(t.users.ja, { action: "score", post_id: "p2", category: "Best Overall", score: 5 });
  const lost = await t.assign("jA", ["p1"]);
  assert.equal(lost.status, 400); assert.match(lost.body.error, /already picked, scored or recused 1 home/);
  assert.deepEqual(q(t.raw, "SELECT post_id FROM judge_homes WHERE judge_id = 'jA' ORDER BY post_id").map((x) => x.post_id), ["p1", "p2"], "nothing changed");
  assert.equal((await t.assign("jA", ["p1", "p2", "p3"])).status, 200, "adding homes is fine");
});

test("an empty list or every home clears the list; removing the judge deletes it; only the owner can assign", async () => {
  const t = await setup();
  await t.assign("jA", ["p1"]);
  assert.equal((await t.assign("jA", ["p1", "p2", "p3", "p4"])).body.homes.length, 0);
  assert.equal(q(t.raw, "SELECT 1 FROM judge_homes").length, 0);
  await t.assign("jB", ["p1"]);
  assert.equal((await t.remove("jB")).status, 200);
  assert.equal(q(t.raw, "SELECT 1 FROM judge_homes").length, 0);
  const forbidden = await judgesPost({ params: { slug: SLUG }, request: new Request(`${origin}/api/contests/${SLUG}/judges`, { method: "POST", headers: { "content-type": "application/json", cookie: t.users.ja.cookie }, body: JSON.stringify({ action: "assign", judge_id: "jA", post_ids: ["p1"] }) }), env: t.env, waitUntil: () => {} });
  assert.equal(forbidden.status, 404, "a judge is not an organizer, so they cannot assign homes (same answer as every organizer route)");
});
