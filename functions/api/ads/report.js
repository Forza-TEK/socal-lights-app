// POST /api/ads/report { rows: [{ ad_id, campaign, status, spend_cents, impressions, clicks, disapproval_reason?, as_of }] }   (1 to 100 rows)
// Grok reports the latest numbers per ad (lifetime spend so far). All rows are validated first: one bad row rejects the whole call (400 with every problem listed) and nothing is stored.
// Stores the latest row per ad in ads_reports and appends to ads_report_log (pruned after 90 days). Answers { ok, accepted, skipped, totals, warnings }.
import { adsGuard, adsError, reply, loadAds, validateRow, canonicalAdId, MAX_ROWS, MAX_ADS_STORED } from "../../_lib/ads.js";
import { persistReports } from "../../_lib/adsstore.js";

export async function onRequest({ request, env }) {
  const g = await adsGuard(request, env, "POST");
  if (g.res) return g.res;
  const raw = await request.text().catch(() => "");
  if (raw.length > 65536) return adsError(413, "Body too large (64 KB at most). Send at most 100 rows.");
  let b = null; try { b = JSON.parse(raw); } catch {}
  if (!b || typeof b !== "object" || Array.isArray(b) || !Array.isArray(b.rows)) return adsError(400, 'Send JSON like { "rows": [ { "ad_id", "campaign", "status", "spend_cents", "impressions", "clicks", "as_of" } ] }.');
  if (!b.rows.length || b.rows.length > MAX_ROWS) return adsError(400, `Send between 1 and ${MAX_ROWS} rows per call (got ${b.rows.length}).`);
  for (const k of Object.keys(b)) if (k !== "rows") return adsError(400, `Unknown field "${k}". Only "rows" is allowed.`);
  // Grok names the ads ct-a, ev-a, in-a...; the approved ids are ct-a-meta, ev-a-meta, in-a-meta... A short name that matches exactly one approved id is stored under that id.
  const cur = await loadAds(env), known = new Set(cur.items.map((i) => i.id));
  const rows = b.rows.map((r) => (r && typeof r.ad_id === "string" ? { ...r, ad_id: canonicalAdId(r.ad_id, known) } : r));
  const now = Date.now(), errors = [];
  rows.forEach((r, i) => errors.push(...validateRow(r, i, now)));
  const seen = new Set();
  rows.forEach((r, i) => { if (r && typeof r.ad_id === "string") { if (seen.has(r.ad_id)) errors.push(`row ${i}: ad_id ${r.ad_id} appears twice in this call`); seen.add(r.ad_id); } });
  if (errors.length) return adsError(400, "Nothing was stored. Fix these and send the whole batch again.", { errors: errors.slice(0, 50), error_count: errors.length });

  const item = new Map(cur.items.map((i) => [i.id, i])), have = new Map(cur.reports.map((r) => [r.ad_id, r]));
  const problems = [];
  rows.forEach((r, i) => { const it = item.get(r.ad_id); if (it && it.audience !== r.campaign) problems.push(`row ${i}: ${r.ad_id} belongs to campaign ${it.audience}, not ${r.campaign}`); });
  const fresh = rows.filter((r) => !have.has(r.ad_id)).length;
  if (have.size + fresh > MAX_ADS_STORED) problems.push(`too many different ad ids (limit ${MAX_ADS_STORED}); report only ads from the brief`);
  if (problems.length) return adsError(400, "Nothing was stored. Fix these and send the whole batch again.", { errors: problems, error_count: problems.length });

  let out;
  try { out = await persistReports(env, rows, cur, now); }
  catch (e) { if (e && e.code === "save") return adsError(503, "Could not save the report. Nothing was stored; retry in a minute."); throw e; }
  return reply(200, { ok: true, accepted: out.accepted, skipped: out.skipped, received_at: out.receivedAt, totals: out.totals, warnings: out.warnings });
}
