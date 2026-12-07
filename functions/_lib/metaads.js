// Reads each ad's lifetime spend, impressions, link clicks and status straight from Meta's Marketing API and stores them as ad reports (the same rows Grok used to send to
// POST /api/ads/report), so the Admin Ads screen and the warnings no longer depend on anyone typing numbers in.
// READ-ONLY by design: the token META_ADS_TOKEN is a system-user token with the ads_read permission only, on the one ad account. It cannot pause, edit or spend. It is a Cloudflare Pages
// secret and never leaves this file: it goes in the Authorization header (not the URL), and any error text is scrubbed of it before it is logged or returned.
import { loadAds, validateRow, nowIso } from "./ads.js";
import { persistReports } from "./adsstore.js";
import { logOp } from "./oplog.js";

export const META_AD_ACCOUNT = "act_2474893923255587";
const GRAPH = "https://graph.facebook.com/v21.0";
export const ADS_MANAGER = "https://adsmanager.facebook.com/adsmanager/manage/ads?act=2474893923255587&selected_ad_ids=";

// Meta's own ad ids for the 11 live ads (from Grok's handoff of 2026-11-30). Ids in ads_reports.ad_url (selected_ad_ids=...) are read too, so a new ad needs no code change once it has been reported once.
export const META_AD_IDS = {
  "120258058220970405": "ct-a-meta", "120258058270830405": "ct-b-meta", "120258058285900405": "ev-a-meta", "120258058285910405": "ev-b-meta",
  "120258058311590405": "in-a-meta", "120258058311620405": "in-b-meta", "120258058343680405": "fa-a-meta", "120258058419490405": "fa-b-meta",
  "120258058343660405": "fa-c-meta", "120258058476270405": "ho-a-meta", "120258058476180405": "ho-b-meta",
};
export const metaIdFromUrl = (url) => (/[?&]selected_ad_ids=(\d+)/.exec(String(url || "")) || [])[1] || "";

// Meta's effective_status words -> ours (draft, in_review, active, paused, disapproved, ended). A word not listed here is left out and logged, never guessed.
export const STATUS_MAP = {
  ACTIVE: "active", PAUSED: "paused", CAMPAIGN_PAUSED: "paused", ADSET_PAUSED: "paused", PENDING_BILLING_INFO: "paused",
  PENDING_REVIEW: "in_review", IN_PROCESS: "in_review", PREAPPROVED: "in_review", DISAPPROVED: "disapproved", WITH_ISSUES: "disapproved", ARCHIVED: "ended", DELETED: "ended",
};
// A finished ad keeps the word ACTIVE in the API; what shows it is the ad set's end time having passed (the Ads Manager calls it Completed).
export function ourStatus(ad, now = Date.now()) {
  const word = String(ad.effective_status || "").toUpperCase(), s = STATUS_MAP[word];
  if (!s) return "";
  const end = ad.adset && ad.adset.end_time ? Date.parse(ad.adset.end_time) : NaN;
  if (s === "active" && Number.isFinite(end) && end < now) return "ended";
  return s;
}
const cents = (v) => { const n = Math.round(parseFloat(v) * 100); return Number.isFinite(n) && n >= 0 ? n : 0; };
const whole = (v) => { const n = parseInt(v, 10); return Number.isFinite(n) && n >= 0 ? n : 0; };

// One Graph API read, all pages (100 ads a page, 5 pages at most: the account has 11 ads).
export async function fetchMetaAds(token, doFetch = fetch) {
  const fields = "id,name,effective_status,adset{end_time},insights.date_preset(maximum){spend,impressions,inline_link_clicks}";
  let url = `${GRAPH}/${META_AD_ACCOUNT}/ads?limit=100&fields=${encodeURIComponent(fields)}`; const ads = [];
  for (let page = 0; url && page < 5; page++) {
    const r = await doFetch(url, { headers: { authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(20000) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.error) { const e = j.error || {}; throw new Error(`Meta answered ${r.status}${e.code ? " (code " + e.code + ")" : ""}: ${String(e.message || "no details").slice(0, 160)}`); }
    ads.push(...(j.data || [])); url = j.paging && j.paging.next ? j.paging.next : "";
  }
  return ads;
}

// Reads Meta, turns each ad we know into a report row, validates, stores. Returns { ok, ... }; never throws.
export async function pullFromMeta(env, doFetch = fetch, now = Date.now()) {
  const token = String(env.META_ADS_TOKEN || "").trim();
  if (!token) return { ok: true, configured: false, note: "META_ADS_TOKEN is not set, so nothing was pulled." };
  const scrub = (m) => String(m).split(token).join("[token]");
  try {
    const cur = await loadAds(env), audience = new Map(cur.items.map((i) => [i.id, i.audience]));
    const byMeta = { ...META_AD_IDS }; for (const r of cur.reports) { const id = metaIdFromUrl(r.ad_url); if (id && !byMeta[id]) byMeta[id] = r.ad_id; }
    const ads = await fetchMetaAds(token, doFetch), rows = [], unmapped = [], unknown = [];
    for (const a of ads) {
      const id = byMeta[String(a.id)], ins = (a.insights && a.insights.data && a.insights.data[0]) || {};
      if (!id || !audience.has(id)) { unmapped.push(String(a.id)); continue; }
      const status = ourStatus(a, now);
      if (!status) { unknown.push(`${id}:${a.effective_status}`); continue; }
      const impressions = whole(ins.impressions), row = { ad_id: id, campaign: audience.get(id), status, spend_cents: cents(ins.spend), impressions, clicks: Math.min(whole(ins.inline_link_clicks), impressions), as_of: nowIso(now), ad_url: ADS_MANAGER + a.id };
      if (status === "disapproved") row.disapproval_reason = "Meta shows this ad as " + String(a.effective_status).toUpperCase() + ". Open it in Ads Manager for the reason.";
      rows.push(row);
    }
    if (unmapped.length) await logOp(env, "ads", `Meta pull: ${unmapped.length} ad(s) on the account are not in the brief and were skipped: ${unmapped.slice(0, 5).join(", ")}`);
    if (unknown.length) await logOp(env, "ads", `Meta pull: unknown status left out: ${unknown.slice(0, 5).join(", ")}`);
    const errors = rows.flatMap((r, i) => validateRow(r, i, now));
    if (errors.length) { await logOp(env, "ads", "Meta pull: a row failed validation, nothing stored: " + scrub(errors[0])); return { ok: false, error: "A row from Meta failed validation: " + scrub(errors[0]) }; }
    if (!rows.length) return { ok: false, error: `Meta answered with ${ads.length} ad(s) but none matched the brief.` };
    const out = await persistReports(env, rows, cur, now);
    return { ok: true, configured: true, pulled: ads.length, stored: out.accepted, skipped: out.skipped, unmapped: unmapped.length, unknown_status: unknown.length, warnings: out.warnings.map((w) => w.code), totals: out.totals };
  } catch (e) {
    const msg = scrub(e && e.message ? e.message : e);
    await logOp(env, "ads", "Meta pull failed: " + msg.slice(0, 200));
    return { ok: false, error: msg.slice(0, 200) };
  }
}
