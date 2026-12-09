// Organizer only: invite and manage the judges.
// GET    /api/contests/<slug>/judges              judges with their progress and private link
// POST   /api/contests/<slug>/judges { emails }   invite judges (one per line or comma separated); each gets an email with a private link
// POST   /api/contests/<slug>/judges { action: "assign", judge_id, post_ids }   give one judge only some of the homes (empty = every home)
// DELETE /api/contests/<slug>/judges?id=<judge>   remove a judge and their picks, scores and conflicts
import { json, err, newId } from "../../../_lib/util.js";
import { getUser, sameOrigin, normEmail, okEmail, sendMail } from "../../../_lib/auth.js";
import { ownerOf, computeResults, hasJudges } from "../../../_lib/contests.js";
import { judgeProgress } from "../../../_lib/judging.js";
import { teamChanged } from "../../../_lib/changes.js";
import { sendNow } from "../../../_lib/mailbatch.js";
import { logOp } from "../../../_lib/oplog.js";
import { reserveSends } from "../../../_lib/sendlimit.js";

export async function inviteJudges(env, c, emails, origin = "https://socallights.app") {
  const have = new Set((await env.DB.prepare("SELECT email FROM judges WHERE contest_id = ?").bind(c.id).all()).results.map((r) => r.email));
  const out = [];
  for (const raw of emails) {
    if (!okEmail(raw)) continue; const email = normEmail(raw); if (have.has(email)) continue; have.add(email);
    const j = { id: newId(), email, token: newId() + newId() };
    out.push({ ...j, to: String(raw).trim() });
  }
  const how = c.judge_method === "score" ? "Score every home from 1 to 10 in each category." : "Pick one favorite home in each category.";
  if (out.length) await env.DB.batch(out.map((j) => env.DB.prepare("INSERT INTO judges (id,contest_id,email,token) VALUES (?,?,?,?)").bind(j.id, c.id, j.email, j.token))); // one call, not one per judge
  try { await sendNow(env, out.map((j) => ({ id: "judge_invite", to: j.to, vars: { contest: c.name, org: c.org, how, link: `${origin}/c/${c.slug}/judge` } })), "judge_invite"); }
  catch (e) { await logOp(env, "mail", "judge invitations could not be sent: " + (e && e.message)); }
  return out.length;
}

export async function onRequestGet({ params, request, env }) {
  const { c, res } = await ownerOf(request, env, params.slug, getUser);
  if (res) return res;
  if (!hasJudges(c)) return json({ judges: [] });
  const r = await computeResults(env, c);
  return json({ judges: await judgeProgress(env, c, r), method: c.judge_method === "score" ? "score" : "pick" }, { headers: { "cache-control": "no-store" } });
}

// POST { action: "assign", judge_id, post_ids } gives one judge only these homes (an empty list puts them back on every home).
// Homes the judge has already picked, scored or recused can't be taken away: that would quietly change the result.
async function assignHomes(env, c, user, b, waitUntil) {
  const j = await env.DB.prepare("SELECT id, email FROM judges WHERE contest_id = ? AND id = ?").bind(c.id, String(b.judge_id || "")).first();
  if (!j) return err(404, "That judge isn't on this contest.");
  const ids = [...new Set((Array.isArray(b.post_ids) ? b.post_ids : []).map(String))];
  const { results: live } = await env.DB.prepare("SELECT id FROM posts WHERE contest_id = ? AND status = 'approved'").bind(c.id).all();
  const ok = new Set(live.map((p) => p.id));
  if (ids.some((id) => !ok.has(id))) return err(400, "One of those homes isn't an approved entry in this contest.");
  if (ids.length === ok.size) ids.length = 0; // every home is the same as no list
  if (ids.length) {
    const used = (await env.DB.prepare("SELECT post_id FROM judge_picks WHERE contest_id = ?1 AND judge_id = ?2 UNION SELECT post_id FROM judge_scores WHERE contest_id = ?1 AND judge_id = ?2 UNION SELECT post_id FROM judge_conflicts WHERE contest_id = ?1 AND judge_id = ?2").bind(c.id, j.id).all()).results.map((x) => x.post_id);
    const keep = new Set(ids), lost = used.filter((id) => !keep.has(id));
    if (lost.length) return err(400, `${j.email} has already picked, scored or recused ${lost.length} home${lost.length === 1 ? "" : "s"} you left out. Keep ${lost.length === 1 ? "it" : "them"} on the list, or remove the judge to start their ballot over.`);
  }
  await env.DB.batch([env.DB.prepare("DELETE FROM judge_homes WHERE contest_id = ? AND judge_id = ?").bind(c.id, j.id), ...ids.map((id) => env.DB.prepare("INSERT INTO judge_homes (contest_id,judge_id,post_id) VALUES (?,?,?)").bind(c.id, j.id, id))]);
  await teamChanged(env, c, user, [{ label: "Judges", old: "", new: ids.length ? `${j.email} now judges ${ids.length} of ${ok.size} homes` : `${j.email} now judges every home` }], waitUntil);
  return json({ ok: true, homes: ids });
}

export async function onRequestPost({ params, request, env, waitUntil }) {
  if (!sameOrigin(request)) return err(403, "Not allowed.");
  const { c, res, user } = await ownerOf(request, env, params.slug, getUser);
  if (res) return res;
  if (!hasJudges(c)) return err(400, "This contest has no judges. Judges are chosen when you create a contest.");
  if (c.announced) return err(400, "The winners are announced and the results are locked.");
  const b = await request.json().catch(() => ({}));
  if (b.action === "assign") return assignHomes(env, c, user, b, waitUntil);
  const emails = (Array.isArray(b.emails) ? b.emails : String(b.emails || "").split(/[\n,;]+/)).map((x) => String(x).trim()).filter(Boolean);
  const { n } = await env.DB.prepare("SELECT COUNT(*) AS n FROM judges WHERE contest_id = ?").bind(c.id).first();
  if (n + emails.length > 15) return err(400, "A contest can have up to 15 judges.");
  const over = await reserveSends(env, user, c.id, "judge", emails.length);
  if (over) return err(429, over);
  const added = await inviteJudges(env, c, emails);
  if (added) await teamChanged(env, c, user, [{ label: "Judges", old: "", new: `Invited ${added} judge${added === 1 ? "" : "s"}` }], waitUntil);
  return json({ ok: true, added });
}

export async function onRequestDelete({ params, request, env, waitUntil }) {
  if (!sameOrigin(request)) return err(403, "Not allowed.");
  const { c, res, user } = await ownerOf(request, env, params.slug, getUser);
  if (res) return res;
  if (c.announced) return err(400, "The winners are announced and the results are locked.");
  const id = new URL(request.url).searchParams.get("id") || "";
  const gone = await env.DB.prepare("SELECT email FROM judges WHERE contest_id = ? AND id = ?").bind(c.id, id).first(); // audit L3: the change log names the judge and says if a ballot went with them
  const ballots = gone ? (await env.DB.prepare("SELECT (SELECT COUNT(*) FROM judge_picks WHERE contest_id = ?1 AND judge_id = ?2) + (SELECT COUNT(*) FROM judge_scores WHERE contest_id = ?1 AND judge_id = ?2) AS n").bind(c.id, id).first()).n : 0;
  await env.DB.batch(["judge_picks", "judge_scores", "judge_conflicts", "judge_homes"].map((t) => env.DB.prepare(`DELETE FROM ${t} WHERE contest_id = ? AND judge_id = ?`).bind(c.id, id)).concat(env.DB.prepare("DELETE FROM judges WHERE contest_id = ? AND id = ?").bind(c.id, id)));
  await teamChanged(env, c, user, [{ label: "Judges", old: "", new: gone ? `Removed judge ${gone.email}${ballots ? ` (their ${ballots} pick${ballots === 1 ? "" : "s"} or score${ballots === 1 ? "" : "s"} were deleted)` : ""}` : "Removed a judge" }], waitUntil);
  return json({ ok: true });
}
