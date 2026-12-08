// Saves validated ad report rows: the latest row per ad in ads_reports, one more line in ads_report_log (pruned after 90 days), then the warnings and totals.
// Shared by POST /api/ads/report (Grok) and the Meta pull (functions/_lib/metaads.js), so both write exactly the same way. The caller validates the rows first.
// Throws an Error with code "save" when the database refuses the batch; nothing is stored then.
import { loadAds, computeWarnings, summarize, cleanReason, nowIso, normAsOf, LOG_KEEP_DAYS } from "./ads.js";
import { logOp } from "./oplog.js";

export async function persistReports(env, rows, cur, now = Date.now()) {
  const have = new Map(cur.reports.map((r) => [r.ad_id, r]));
  const receivedAt = nowIso(now), skipped = [], st = [];
  let accepted = 0;
  for (const r of rows) {
    const asOf = normAsOf(r.as_of), prev = have.get(r.ad_id);
    if (prev && asOf < prev.as_of) { skipped.push({ ad_id: r.ad_id, reason: `older than the stored report (${prev.as_of}); kept the newer one` }); continue; }
    const vals = [r.ad_id, r.campaign, r.status, r.spend_cents, r.impressions, r.clicks, cleanReason(r.disapproval_reason), asOf, receivedAt];
    st.push(env.DB.prepare("INSERT INTO ads_reports (ad_id, campaign, status, spend_cents, impressions, clicks, disapproval_reason, as_of, received_at, ad_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(ad_id) DO UPDATE SET campaign = excluded.campaign, status = excluded.status, spend_cents = excluded.spend_cents, impressions = excluded.impressions, clicks = excluded.clicks, disapproval_reason = excluded.disapproval_reason, as_of = excluded.as_of, received_at = excluded.received_at, ad_url = COALESCE(NULLIF(excluded.ad_url, ''), ads_reports.ad_url)").bind(...vals, r.ad_url || ""));
    st.push(env.DB.prepare("INSERT INTO ads_report_log (ad_id, campaign, status, spend_cents, impressions, clicks, disapproval_reason, as_of, received_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)").bind(...vals));
    accepted++;
  }
  st.push(env.DB.prepare("DELETE FROM ads_report_log WHERE received_at < ?").bind(nowIso(now - LOG_KEEP_DAYS * 86400_000)));
  try { await env.DB.batch(st); }
  catch (e) { await logOp(env, "ads", "report failed (" + String(e && e.message).slice(0, 80) + ")"); throw Object.assign(new Error("save failed"), { code: "save" }); }

  const all = await loadAds(env), warnings = computeWarnings(all, now);
  // a spend that went down is odd (lifetime spend only grows): say so, still stored
  for (const r of rows) { const p = have.get(r.ad_id); if (p && r.spend_cents < p.spend_cents) warnings.push({ code: "spend_decreased", message: `Ad ${r.ad_id} reported lower lifetime spend than before (${p.spend_cents} then ${r.spend_cents} cents). Check the numbers.`, ad_id: r.ad_id }); }
  await logOp(env, "ads", `report rows=${rows.length} accepted=${accepted} warnings=${warnings.length}`);
  return { accepted, skipped, receivedAt, totals: summarize(all).totals, warnings };
}
