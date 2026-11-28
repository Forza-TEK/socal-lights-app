// The add-form limits were tuned after real people were blocked (libraries, schools, shared Wi-Fi). These pin the numbers and the order they apply in:
// 5 homes and 8 events a day per account, 5 an hour per account, and 30 an hour per network address.
import test from "node:test";
import assert from "node:assert/strict";
import { checkSubmitLimits, SUBMIT_LIMITS } from "../functions/_lib/submitlimit.js";
import { newEnv } from "./_pay.mjs";

const user = { id: "uLim", email: "lim@example.com" };
const home = (raw, n, ago = "") => { for (let i = 0; i < n; i++) raw.prepare(`INSERT INTO posts (id,status,biz,title,city,lat,lng,descr,photos,contact_email,season,address,street,zip,user_id,created_at) VALUES (?, 'pending','H','H','Pasadena',34.1,-118.1,'d','[]',?, 'christmas','1 A St','1 A St','',?, datetime('now'${ago}))`).run("lim" + Math.random().toString(36).slice(2, 10), user.email, user.id); };
const event = (raw, n, ago = "") => { for (let i = 0; i < n; i++) raw.prepare(`INSERT INTO event_submissions (id,name,city,season,type,start_date,end_date,contact_email,created_at) VALUES (?, 'E','Pasadena','christmas','lights','2026-12-01','2026-12-02',?, datetime('now'${ago}))`).run("ev" + Math.random().toString(36).slice(2, 10), user.email); };

test("the numbers are the ones that were agreed", () => {
  assert.deepEqual(SUBMIT_LIMITS, { accountPerHour: 5, accountPerDay: { home: 5, event: 8 }, connectionPerHour: 30 });
});

test("homes: 4 in a day is fine, the 5th takes the account to the daily limit, and the answer says when it resets", async () => {
  const { env, raw } = newEnv(); home(raw, 4);
  assert.equal(await checkSubmitLimits(env, { ip: "198.51.100.1", user, kind: "home" }), null);
  home(raw, 1);
  const l = await checkSubmitLimits(env, { ip: "198.51.100.1", user, kind: "home" });
  assert.equal(l.limit, "day"); assert.equal(l.status, 429); assert.ok(l.retry_after >= 60 && l.retry_after <= 86400); assert.match(l.error, /daily limit/);
});

test("events: the daily cap is 8, but 5 in one hour already stops the account", async () => {
  const { env, raw } = newEnv(); event(raw, 4);
  assert.equal(await checkSubmitLimits(env, { ip: "198.51.100.2", user, kind: "event" }), null);
  event(raw, 1);
  const l = await checkSubmitLimits(env, { ip: "198.51.100.2", user, kind: "event" });
  assert.equal(l.limit, "account", "5 an hour, well under the daily 8"); assert.match(l.error, /last hour/);
});

test("events added more than an hour ago do not count toward the hourly limit", async () => {
  const { env, raw } = newEnv(); event(raw, 5, ",'-2 hours'");
  assert.equal(await checkSubmitLimits(env, { ip: "198.51.100.3", user, kind: "event" }), null);
});

test("a shared network is blocked only at 30 submissions in an hour, whoever sent them", async () => {
  const { env, raw } = newEnv();
  const log = (n) => { for (let i = 0; i < n; i++) raw.prepare("INSERT INTO submit_log (ip) VALUES (?)").run("203.0.113.5"); };
  log(29); assert.equal(await checkSubmitLimits(env, { ip: "203.0.113.5", user, kind: "home" }), null, "29 is fine");
  log(1); const l = await checkSubmitLimits(env, { ip: "203.0.113.5", user, kind: "home" });
  assert.equal(l.limit, "connection"); assert.match(l.error, /shared Wi-Fi/);
  assert.equal(await checkSubmitLimits(env, { ip: "203.0.113.6", user, kind: "home" }), null, "another network is unaffected");
});
