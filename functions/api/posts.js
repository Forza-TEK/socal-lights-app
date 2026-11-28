// GET /api/posts — approved showcased houses, for the public map. A home owned by a past contest winner carries `b`: the badges
// they chose to show (list card l, map pop-up p, details page d).
import { json, rowToPost } from "../_lib/util.js";
import { pairs } from "../_lib/addrkey.js";
import { winsFor } from "../_lib/wins.js";
import { winnerBadges, parsePrefs, shown, emailKey } from "../_lib/badges.js";
import { selectIn } from "../_lib/dbchunk.js";
import { logOp } from "../_lib/oplog.js";
import { edgeCached } from "../_lib/edgecache.js";

export const onRequestGet = (context) => edgeCached(context, "posts", 60, () => buildPosts(context.env));
async function buildPosts(env) {
  const { results } = await env.DB.prepare(
    "SELECT p.*, i.slug AS inst_slug, i.name AS inst_name, (SELECT COUNT(*) FROM lights_on l WHERE l.post_id = p.id AND l.day = ?1) AS on_n, (SELECT COUNT(*) FROM lights_on l WHERE l.post_id = p.id AND l.day = ?1 AND l.near = 1) AS on_near FROM posts p LEFT JOIN installers i ON i.id = p.installer_id AND i.status = 'active' WHERE p.status = 'approved' ORDER BY p.approved_at DESC LIMIT 500"
  ).bind(new Date().toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" })).all();
  // Where the admin chose the sweep record for an address, the post at that address is not shown on the map
  let hide = new Set();
  try {
    const chosen = (await env.DB.prepare("SELECT id, city, address FROM events WHERE keep_listed = 2 AND address != ''").all()).results;
    if (chosen.length) hide = new Set(pairs(results.filter((r) => !r.contest_id), chosen).exact.map((x) => x.post.id));
  } catch (e) { await logOp(env, "posts", "hidden-by-sweep lookup failed: " + (e && e.message)); }
  const wins = await winsFor(env, results.filter((r) => !r.contest_id), pairs); // contest wins stated on the sweep record this post replaces
  let byUser = new Map(), users = new Map(); // userId -> badges; userId -> { email, prefs }
  try {
    byUser = await winnerBadges(env);
    if (byUser.size) {
      // D1 allows 100 bound parameters per query, so the winners are read in slices of 90 (selectIn). A failure is logged and the list is still served without crowns.
      for (const u of await selectIn(env, "SELECT id, email, badges FROM users WHERE id IN ({IN})", [...byUser.keys()].slice(0, 1000))) users.set(u.id, { email: u.email, prefs: parsePrefs(u.badges) });
    }
  } catch (e) { byUser = new Map(); users = new Map(); await logOp(env, "posts", "winner badges lookup failed: " + (e && e.message)); }
  const idByEmail = new Map([...users].map(([id, u]) => [u.email, id]));
  const out = results.filter((r) => !hide.has(r.id)).map((r) => {
    const p = rowToPost(r);
    const uid = r.user_id && users.has(r.user_id) ? r.user_id : idByEmail.get(emailKey(r.contact_email));
    if (uid && byUser.has(uid)) { const u = users.get(uid), b = byUser.get(uid).map((x) => shown(x, u.prefs)).filter((x) => x.l || x.p || x.d); if (b.length) p.b = b; }
    if (wins.has(r.id)) p.b = [...(p.b || []), ...wins.get(r.id)];
    return p;
  });
  return json(out, { headers: { "cache-control": "public, max-age=60" } });
}
