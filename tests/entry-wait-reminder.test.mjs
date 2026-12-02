// Reminder to the organizer when contest entries wait for approval: one email at 3 days, one more at 7 days, then quiet; a later batch starts over;
// not after the winners are announced. In-memory D1; fetch is stubbed. The entrant's approved / declined emails are covered in payments-audit-contests.test.mjs.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { onRequestPost as remind } from "../functions/api/contest-remind.js";
import { TEMPLATES, renderTemplate } from "../functions/_lib/mailtpl.js";
import { newEnv as baseEnv, stubFetch, compEveryone } from "./_pay.mjs";

const O = "https://socallights.app";
const newEnv = (extra) => { const r = baseEnv(extra); compEveryone(r.raw); return r; };
async function at(iso, fn) { // freezes Date.now() and new Date()
  const RealDate = Date, t = RealDate.parse(iso);
  class FakeDate extends RealDate { constructor(...a) { if (a.length) super(...a); else super(t); } static now() { return t; } }
  globalThis.Date = FakeDate; try { return await fn(); } finally { globalThis.Date = RealDate; }
}
function seed(raw) {
  raw.prepare("INSERT INTO contests (id,slug,owner_id,name,org,city,county,season,status,entries_close,vote_start,vote_end,categories,mode,judge_method,contact_email,descr,approval,rules,org_key,live_at) VALUES ('c1','show','uO','Show Contest','City','Pasadena','Los Angeles','christmas','live','2026-12-20','2026-12-22','2026-12-30',?,'public','pick','owner@city.gov','A long enough welcome message here','manual','','k',datetime('now'))")
    .run(JSON.stringify(["Best Overall"]));
}
const pending = (raw, id, created, status = "pending") => raw.prepare("INSERT INTO posts (id,status,biz,title,city,lat,lng,descr,photos,contact_email,season,address,street,zip,contest_id,user_id,entry_no,created_at) VALUES (?,?,?,?,'Pasadena',34.1,-118.1,'x','[]',?,'christmas',?,?,'91101','c1',?,?,?)")
  .run(id, status, "Biz " + id, "Home " + id, id + "@example.com", "1 Oak St", "1 Oak St", "u" + id, 1, created);
const run = (env) => remind({ request: new Request(O + "/api/contest-remind", { method: "POST", headers: { "x-alert-key": "k".repeat(20) } }), env }).then((r) => r.json());
const mails = (raw) => raw.prepare("SELECT to_email, dedupe, status FROM mail_outbox WHERE template = 'entry_waiting_reminder' ORDER BY id").all().map((r) => ({ ...r }));
// what was handed to the mail provider (the outbox clears its stored values once an email is sent)
const sentMails = (f) => f.calls.filter((c) => /resend|amazonses|api\.resend/i.test(c.url) || (c.init && c.init.body && /Entries are still waiting/.test(String(c.init.body)))).flatMap((c) => [].concat(JSON.parse(c.init.body)));

test("entry reminder: nothing before 3 days, one email at 3 days, one more at 7 days, then quiet", async () => {
  const { env, raw } = newEnv({ ALERT_CRON_KEY: "k".repeat(20), RESEND_API_KEY: "re_test_key" }); seed(raw); pending(raw, "e1", "2026-12-01 23:05:33");
  const f = stubFetch(() => new Response(JSON.stringify({ id: "m1" }), { status: 200 }));
  try {
    await at("2026-12-03T20:00:00Z", async () => { assert.equal((await run(env)).waiting.queued, 0, "about 1.9 days: not yet"); });
    await at("2026-12-04T23:30:00Z", async () => {
      assert.equal((await run(env)).waiting.queued, 1, "3 days");
      assert.equal((await run(env)).waiting.queued, 0, "once");
      const [m] = mails(raw), [out] = sentMails(f); assert.equal(m.to_email, "owner@city.gov"); assert.equal(m.status, "sent");
      assert.deepEqual([].concat(out.to), ["owner@city.gov"]); assert.equal(out.subject, "Entries are still waiting: Show Contest"); assert.match(out.text, /Show Contest: 1\./); assert.match(out.text, /waited 3 days/); assert.match(out.text, /\/c\/show\/manage/);
    });
    await at("2026-12-07T10:00:00Z", async () => { assert.equal((await run(env)).waiting.queued, 0, "still round 1 until 7 days"); });
    await at("2026-12-09T00:00:00Z", async () => {
      assert.equal((await run(env)).waiting.queued, 1, "7 days"); assert.equal((await run(env)).waiting.queued, 0, "once");
      assert.equal(mails(raw).length, 2);
    });
    await at("2026-12-20T00:00:00Z", async () => { assert.equal((await run(env)).waiting.queued, 0, "no third reminder"); });
  } finally { f.restore(); }
});

test("entry reminder: handled entries, other statuses and announced contests are left alone; a later batch starts over", async () => {
  const { env, raw } = newEnv({ ALERT_CRON_KEY: "k".repeat(20), RESEND_API_KEY: "re_test_key" }); seed(raw);
  pending(raw, "a1", "2026-12-01 10:00:00", "approved"); pending(raw, "d1", "2026-12-01 10:00:00", "declined");
  const f = stubFetch(() => new Response(JSON.stringify({ id: "m1" }), { status: 200 }));
  try {
    await at("2026-12-10T20:00:00Z", async () => { assert.equal((await run(env)).waiting.queued, 0, "nothing is waiting"); });
    pending(raw, "e1", "2026-12-02 10:00:00"); pending(raw, "e2", "2026-12-03 10:00:00");
    await at("2026-12-10T20:00:00Z", async () => { assert.equal((await run(env)).waiting.queued, 1, "one email for the contest, not one per entry"); assert.match(sentMails(f)[0].text, /Show Contest: 2\./, "counts both waiting entries"); });
    raw.prepare("UPDATE posts SET status = 'approved' WHERE contest_id = 'c1'").run();
    pending(raw, "e3", "2026-12-12 10:00:00");
    await at("2026-12-14T00:00:00Z", async () => { assert.equal((await run(env)).waiting.queued, 0, "the new batch is 1.6 days old"); });
    await at("2026-12-15T12:00:00Z", async () => { assert.equal((await run(env)).waiting.queued, 1, "the new batch gets its own reminder at 3 days"); });
    raw.prepare("UPDATE contests SET announced = 1, results = '{}'").run(); pending(raw, "e4", "2026-11-01 10:00:00");
    await at("2026-12-30T00:00:00Z", async () => { assert.equal((await run(env)).waiting.queued, 0, "announced contests are not reminded"); });
  } finally { f.restore(); }
});

test("entry reminder: the template renders, and the migration adds the memory column", async () => {
  assert.ok(TEMPLATES.some((t) => t.id === "entry_waiting_reminder" && t.group === "contest"));
  const { env } = newEnv(); const m = await renderTemplate(env, "entry_waiting_reminder", { contest: "Show Contest", count: "2", days: "4", link: "https://socallights.app/c/show/manage" }, null, "https://socallights.app/unsubscribe");
  assert.equal(m.subject, "Entries are still waiting: Show Contest"); assert.match(m.text, /Entries waiting for Show Contest: 2\./); assert.match(m.text, /waited 4 days/);
  assert.match(readFileSync("migrations/0303_contest_entry_remind.sql", "utf8"), /ALTER TABLE contests ADD COLUMN entry_remind TEXT NOT NULL DEFAULT ''/);
});
