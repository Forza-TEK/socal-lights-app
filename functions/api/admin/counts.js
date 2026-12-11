// GET /api/admin/counts — the numbers shown on the admin tabs.
import { json } from "../../_lib/util.js";
import { pairs, approvedPosts } from "../../_lib/addrkey.js";
import { NEEDS_ATTENTION, ORDER_FROM } from "../../_lib/orders.js";
import { ptToday } from "../../_lib/featured.js";
import { eventStats, EVENT_COLS } from "../../_lib/eventhealth.js";

export async function onRequestGet({ env }) {
  const n = async (sql) => (await env.DB.prepare(sql).first()).n;
  const safe = (p) => p.catch(() => null); // null, not 0: a failed count must not show as "nothing waiting"
  const [pending, approved, subs, contests, contestsAll, users, installers, reports, claims, grok, orders, evs] = await Promise.all([
    safe(n("SELECT COUNT(*) AS n FROM posts WHERE status = 'pending' AND contest_id IS NULL")),
    safe(n("SELECT COUNT(*) AS n FROM posts WHERE status = 'approved' AND contest_id IS NULL")),
    safe(n("SELECT COUNT(*) AS n FROM event_submissions WHERE status = 'pending'")),
    safe(n("SELECT COUNT(*) AS n FROM contests WHERE status = 'pending' OR (status = 'live' AND note != '')")),
    safe(n("SELECT COUNT(*) AS n FROM contests WHERE status != 'declined'")), // the plain total shown beside the Contests tab (live and unpublished)
    safe(n("SELECT COUNT(*) AS n FROM users")),
    safe(n("SELECT COUNT(*) AS n FROM installers")),
    safe(n("SELECT (SELECT COUNT(*) FROM reports) + (SELECT COUNT(*) FROM removal_requests WHERE status = 'open') AS n")),
    safe(n("SELECT COUNT(*) AS n FROM event_claims WHERE status = 'pending'")),
    safe(n("SELECT (SELECT COUNT(*) FROM intake_events WHERE status = 'held') + (SELECT COUNT(*) FROM intake_updates WHERE status = 'held') AS n")), // Grok rows and updates held for the owner
    safe(env.DB.prepare(`SELECT COUNT(*) AS n FROM ${ORDER_FROM} WHERE ${NEEDS_ATTENTION}`).bind(ptToday()).first().then((r) => r.n)), // Featured orders that need the owner
    env.DB.prepare(`SELECT ${EVENT_COLS} FROM events`).all().then((r) => r.results).catch(() => []),
  ]);
  const posts = await approvedPosts(env);
  const overlaps = pairs(posts, evs.filter((e) => e.address)).exact.length;
  // "events" is what the public map shows (the Events tab badge); confirmed and expected add up to it
  const map = eventStats(evs, posts).map;
  return json({ pending, approved, subs, contests, contestsAll, events: map.total, eventsConfirmed: map.confirmed, eventsExpected: map.expected, users, installers, reports, overlaps, claims, grok, orders }, { headers: { "cache-control": "no-store" } });
}
