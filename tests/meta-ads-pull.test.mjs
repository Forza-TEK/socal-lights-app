// The site reads the ads' spend, clicks and status straight from Meta (read-only token) and stores them as ad reports. Meta's answers are faked here: nothing calls Meta.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { onRequestPost as pull } from "../functions/api/ads/pull.js";
import { pullFromMeta, ourStatus, metaIdFromUrl, META_AD_IDS, STATUS_MAP } from "../functions/_lib/metaads.js";
import { JOBS, CRONS, runJob } from "../workers/mail-cron/index.js";
import { JOBS as HEARTBEAT } from "../functions/_lib/heartbeat.js";
import { newEnv, stubFetch } from "./_pay.mjs";

const NOW = Date.parse("2026-12-08T18:00:00Z"), TOKEN = "EAAB-secret-token-123";
const ad = (id, over = {}) => ({ id, effective_status: "ACTIVE", adset: { end_time: "2026-12-31T23:59:00-0800" }, insights: { data: [{ spend: "12.345", impressions: "1000", inline_link_clicks: "37" }] }, ...over });
const meta = (ads, paging) => ({ data: ads, ...(paging ? { paging } : {}) });
const fake = (pages) => { const calls = []; let i = 0; const f = async (url, init) => { calls.push({ url: String(url), init }); const p = pages[Math.min(i++, pages.length - 1)]; return new Response(JSON.stringify(p.body), { status: p.status || 200 }); }; f.calls = calls; return f; };
const rows = (raw) => raw.prepare("SELECT ad_id, campaign, status, spend_cents, impressions, clicks, disapproval_reason, ad_url FROM ads_reports ORDER BY ad_id").all().map((r) => ({ ...r }));

test("status words: Meta's become ours, a finished ad is ended, an unknown word is left out", () => {
  assert.equal(ourStatus({ effective_status: "ACTIVE" }, NOW), "active"); assert.equal(ourStatus({ effective_status: "PAUSED" }, NOW), "paused");
  assert.equal(ourStatus({ effective_status: "CAMPAIGN_PAUSED" }, NOW), "paused"); assert.equal(ourStatus({ effective_status: "PENDING_REVIEW" }, NOW), "in_review");
  assert.equal(ourStatus({ effective_status: "DISAPPROVED" }, NOW), "disapproved"); assert.equal(ourStatus({ effective_status: "ARCHIVED" }, NOW), "ended");
  assert.equal(ourStatus({ effective_status: "ACTIVE", adset: { end_time: "2026-12-01T23:59:00-0800" } }, NOW), "ended", "active but its ad set ended: Completed");
  assert.equal(ourStatus({ effective_status: "ACTIVE", adset: { end_time: "2026-12-31T23:59:00-0800" } }, NOW), "active");
  assert.equal(ourStatus({ effective_status: "SOMETHING_NEW" }, NOW), "");
  assert.ok(Object.values(STATUS_MAP).every((s) => ["draft", "in_review", "active", "paused", "disapproved", "ended"].includes(s)));
  assert.equal(Object.keys(META_AD_IDS).length, 11); assert.equal(metaIdFromUrl("https://adsmanager.facebook.com/adsmanager/manage/ads?act=1&selected_ad_ids=123456"), "123456");
});

test("a pull stores spend in cents, impressions, link clicks and status for the ads in the brief, keeps the token out of the URL, and reads every page", async () => {
  const { env, raw } = newEnv({ META_ADS_TOKEN: TOKEN });
  const f = fake([{ body: meta([ad("120258058220970405"), ad("120258058343680405")], { next: "https://graph.facebook.com/v21.0/page2" }) }, { body: meta([ad("120258058476270405", { effective_status: "PAUSED" }), ad("999")]) }]);
  const out = await pullFromMeta(env, f, NOW);
  assert.equal(out.ok, true); assert.equal(out.configured, true); assert.equal(out.pulled, 4); assert.equal(out.stored, 3); assert.equal(out.unmapped, 1, "an ad that is not in the brief is skipped");
  const r = rows(raw); assert.deepEqual(r.map((x) => x.ad_id), ["ct-a-meta", "fa-a-meta", "ho-a-meta"]);
  assert.deepEqual([r[0].campaign, r[0].status, r[0].spend_cents, r[0].impressions, r[0].clicks], ["contest_organizers", "active", 1235, 1000, 37]);
  assert.equal(r[2].status, "paused"); assert.match(r[0].ad_url, /selected_ad_ids=120258058220970405$/);
  assert.equal(f.calls.length, 2); assert.ok(f.calls.every((c) => !c.url.includes(TOKEN) && !/access_token/.test(c.url)), "the token is never in a URL");
  assert.equal(f.calls[0].init.headers.authorization, `Bearer ${TOKEN}`); assert.match(f.calls[0].url, /act_2474893923255587\/ads/); assert.match(f.calls[0].url, /date_preset\(maximum\)/);
});

test("a disapproved ad is reported with a reason; clicks never exceed impressions; no token means nothing happens", async () => {
  const { env, raw } = newEnv({ META_ADS_TOKEN: TOKEN });
  const out = await pullFromMeta(env, fake([{ body: meta([ad("120258058220970405", { effective_status: "DISAPPROVED", insights: { data: [{ spend: "1", impressions: "10", inline_link_clicks: "99" }] } })]) }]), NOW);
  assert.equal(out.ok, true); const [r] = rows(raw);
  assert.equal(r.status, "disapproved"); assert.match(r.disapproval_reason, /DISAPPROVED/); assert.equal(r.clicks, 10);
  assert.ok(out.warnings.includes("disapproved"));
  const none = newEnv(); const f = fake([{ body: meta([]) }]);
  assert.deepEqual(await pullFromMeta(none.env, f, NOW), { ok: true, configured: false, note: "META_ADS_TOKEN is not set, so nothing was pulled." }); assert.equal(f.calls.length, 0);
});

test("a Meta error is reported without the token and stores nothing", async () => {
  const { env, raw } = newEnv({ META_ADS_TOKEN: TOKEN });
  const out = await pullFromMeta(env, fake([{ status: 400, body: { error: { code: 190, message: `Invalid OAuth access token ${TOKEN}` } } }]), NOW);
  assert.equal(out.ok, false); assert.match(out.error, /code 190/); assert.ok(!out.error.includes(TOKEN), "scrubbed"); assert.equal(rows(raw).length, 0);
  const logged = JSON.stringify(raw.prepare("SELECT detail FROM ops_log").all()); assert.ok(!logged.includes(TOKEN), "nor in the log");
  assert.equal((await pullFromMeta(env, fake([{ body: meta([ad("999")]) }]), NOW)).ok, false, "nothing matched the brief");
});

test("the endpoint needs the shared key; 200 when it pulled or has no token, 502 when Meta fails", async () => {
  const KEY = "k".repeat(20), post = (env, key) => pull({ request: new Request("https://socallights.app/api/ads/pull", { method: "POST", headers: key ? { "x-alert-key": key } : {} }), env });
  const { env } = newEnv({ ALERT_CRON_KEY: KEY });
  assert.equal((await post(env)).status, 401); assert.equal((await post(env, "wrong-key-wrong-key-")).status, 401);
  const r = await post(env, KEY); assert.equal(r.status, 200); assert.equal((await r.json()).configured, false);
  const { env: e2 } = newEnv({ ALERT_CRON_KEY: KEY, META_ADS_TOKEN: TOKEN }), s = stubFetch(() => new Response(JSON.stringify({ error: { code: 190, message: "expired" } }), { status: 400 }));
  try { const bad = await post(e2, KEY); assert.equal(bad.status, 502); assert.equal((await bad.json()).ok, false); } finally { s.restore(); }
});

test("the daily Worker job, its health entry and the manual workflow are wired up, with no new cron trigger", async () => {
  assert.ok(CRONS["15 17 * * *"].includes("ads-pull") && CRONS["15 17 * * *"].includes("contest-reminders"));
  assert.ok(typeof JOBS["ads-pull"] === "function"); assert.equal(HEARTBEAT["ads-pull"].staleH, 30);
  const toml = readFileSync("workers/mail-cron/wrangler.toml", "utf8"); for (const c of Object.keys(CRONS)) assert.ok(toml.includes(`"${c}"`), "wrangler.toml keeps " + c);
  let s = stubFetch((u) => new Response(JSON.stringify(/ads\/pull/.test(u) ? { ok: true, configured: false } : {}), { status: 200 }));
  try { assert.equal(await runJob({ ALERT_CRON_KEY: "k".repeat(20) }, "ads-pull"), "ok"); assert.match(s.calls.at(-1).url, /job=ads-pull&status=ok/); } finally { s.restore(); }
  s = stubFetch((u) => new Response(JSON.stringify({ ok: false, error: "x" }), { status: 502 }));
  try { assert.equal(await runJob({ ALERT_CRON_KEY: "k".repeat(20) }, "ads-pull"), "fail"); } finally { s.restore(); }
  const wf = readFileSync(".github/workflows/ads-pull.yml", "utf8"); assert.match(wf, /workflow_dispatch/); assert.match(wf, /\/api\/ads\/pull/); assert.ok(!/^\s*schedule:/m.test(wf), "no GitHub schedule");
});
