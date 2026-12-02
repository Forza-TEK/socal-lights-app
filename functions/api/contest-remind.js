// POST /api/contest-remind — called daily by a GitHub workflow with the shared key (the same ALERT_CRON_KEY as the weekly email).
// For each live contest it emails: when voting opens (entrants), and two days before voting closes (entrants and everyone who has voted).
// Each reminder is sent once per contest (remind_open / remind_close). It also emails the organizer when entries have waited 3 and 7 days for approval (entry_remind). The day after voting ends it also emails the organizer to announce the winners (remind_announce).
import { json, err, sameKey } from "../_lib/util.js";
import { enqueueMail, drainMail } from "../_lib/mailbatch.js";
import { logOp } from "../_lib/oplog.js";
import { todayPT, addDays } from "../_lib/contests.js";
import { fmtDate } from "../../public/contestfmt.js";

// Reminders go to the mail outbox (functions/_lib/mailbatch.js): one request can only make 50 outgoing calls on the free plan, so they are queued (a dedupe key makes a repeat harmless),
// the first 100 are sent now and the hourly outbox workflow sends the rest and retries failures. A contest is marked "reminded" once its messages are safely queued.
const CAP = 1000;
export async function onRequestPost({ request, env }) {
  const key = request.headers.get("x-alert-key") || "";
  if (!env.ALERT_CRON_KEY || key.length < 16 || !sameKey(key, env.ALERT_CRON_KEY)) return err(401, "Not allowed.");
  const today = todayPT(), soon = addDays(today, 2);
  const { results: cs } = await env.DB.prepare("SELECT * FROM contests WHERE status = 'live' AND announced = 0 AND vote_end >= ?").bind(today).all();
  const queued = { open: 0, close: 0 }, failed = { open: 0, close: 0 };
  const emails = async (sql, id, label) => {
    const all = [...new Set((await env.DB.prepare(sql).bind(id).all()).results.map((r) => r.email).filter(Boolean))];
    if (all.length > CAP) await logOp(env, "mail", `${label} for contest ${id}: ${all.length - CAP} recipients over the cap of ${CAP} were not queued`);
    return all.slice(0, CAP);
  };
  for (const c of cs) {
    const page = `https://socallights.app/c/${c.slug}`;
    for (const [flag, kind, due, tpl, sql] of [
      ["remind_open", "open", !c.remind_open && c.vote_start <= today, "contest_remind_open", "SELECT DISTINCT u.email FROM posts p JOIN users u ON u.id = p.user_id WHERE p.contest_id = ? AND p.status = 'approved'"],
      ["remind_close", "close", !c.remind_close && c.vote_start <= today && c.vote_end <= soon, "contest_remind_close", "SELECT u.email FROM users u WHERE u.id IN (SELECT user_id FROM votes WHERE contest_id = ?1 UNION SELECT user_id FROM posts WHERE contest_id = ?1 AND status = 'approved')"],
    ]) {
      if (!due) continue;
      try {
        const to = await emails(sql, c.id, tpl);
        const n = await enqueueMail(env, to.map((e) => ({ id: tpl, to: e, dedupe: `${flag}:${c.id}:${String(e).toLowerCase()}`, vars: { contest: c.name, vote_end: fmtDate(c.vote_end), link: page } })));
        queued[kind] += n;
        await env.DB.prepare(`UPDATE contests SET ${flag} = 1 WHERE id = ?`).bind(c.id).run();
      } catch (e) { failed[kind]++; await logOp(env, "mail", `${tpl} for contest ${c.id} could not be queued (will retry tomorrow): ` + (e && e.message)); }
    }
  }
  // Audit L6: the day after voting ends the organizer gets one email if the winners are not announced; after 7 days Admin is told (Admin > Activity / the digest). remind_announce: 0, 1, 2.
  const overdue = (await env.DB.prepare("SELECT * FROM contests WHERE status = 'live' AND announced = 0 AND vote_end < ? AND remind_announce < 2").bind(today).all()).results, announce = { organizers: 0, admin: 0 };
  for (const c of overdue) {
    try {
      if (!c.remind_announce && c.contact_email) {
        const n = await enqueueMail(env, [{ id: "contest_announce_reminder", to: c.contact_email, dedupe: `remind_announce:${c.id}`, vars: { contest: c.name, vote_end: fmtDate(c.vote_end), link: `https://socallights.app/c/${c.slug}/manage` } }]);
        announce.organizers += n; await env.DB.prepare("UPDATE contests SET remind_announce = 1 WHERE id = ? AND remind_announce = 0").bind(c.id).run();
      }
      if (c.vote_end <= addDays(today, -7)) {
        await logOp(env, "contest", `contest "${String(c.name).slice(0, 60)}" (${c.slug}) ended voting on ${c.vote_end} and the winners are still not announced`);
        announce.admin++; await env.DB.prepare("UPDATE contests SET remind_announce = 2 WHERE id = ?").bind(c.id).run();
      }
    } catch (e) { await logOp(env, "mail", `announce reminder for contest ${c.id} could not be queued (will retry tomorrow): ` + (e && e.message)); }
  }
  // Entries waiting for the organizer's OK: one email once the oldest has waited 3 days, one more at 7 days (entry_remind remembers "<oldest entry id>:<round>"; a later batch starts over).
  // Not once the winners are announced (entries are locked then). The entrant's own emails (approved, declined) are sent when the organizer acts, not here.
  const waiting = { contests: 0, queued: 0 };
  const open = (await env.DB.prepare("SELECT * FROM contests WHERE status = 'live' AND announced = 0 AND contact_email != ''").all()).results;
  for (const c of open) {
    try {
      const w = await env.DB.prepare("SELECT COUNT(*) AS n, MIN(created_at) AS oldest_at FROM posts WHERE contest_id = ? AND status = 'pending'").bind(c.id).first();
      if (!w || !w.n) continue;
      const oldest = await env.DB.prepare("SELECT id FROM posts WHERE contest_id = ? AND status = 'pending' ORDER BY created_at, id LIMIT 1").bind(c.id).first();
      const days = Math.floor((Date.now() - Date.parse(String(w.oldest_at).replace(" ", "T") + "Z")) / 86400000), round = days >= 7 ? 2 : days >= 3 ? 1 : 0;
      if (!round || !oldest) continue;
      const [prevId, prevRound] = String(c.entry_remind || "").split(":");
      if (prevId === oldest.id && Number(prevRound) >= round) continue;
      const n = await enqueueMail(env, [{ id: "entry_waiting_reminder", to: c.contact_email, dedupe: `entrywait:${c.id}:${oldest.id}:${round}`, vars: { contest: c.name, count: String(w.n), days: String(days), link: `https://socallights.app/c/${c.slug}/manage` } }]);
      waiting.contests++; waiting.queued += n;
      await env.DB.prepare("UPDATE contests SET entry_remind = ? WHERE id = ?").bind(`${oldest.id}:${round}`, c.id).run();
    } catch (e) { await logOp(env, "mail", `entry reminder for contest ${c.id} could not be queued (will retry tomorrow): ` + (e && e.message)); }
  }
  const sent = await drainMail(env);
  return json({ contests: cs.length, queued, failed, announce, waiting, sent: sent.sent, retrying: sent.retrying });
}
