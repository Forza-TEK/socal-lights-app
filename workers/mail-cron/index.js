// Cloudflare cron Worker (see wrangler.toml): the clock for every scheduled job that only needs to call the site. GitHub's scheduler runs jobs hours late or skips them; this one is on time.
// Each job calls its endpoint on the site (the real work happens there), decides ok or fail the way the old GitHub workflow did, and reports to the heartbeat
// (POST /api/heartbeat?job=...) so Admin, /api/health and Better Stack can tell "ran" from "stopped".
const BASE = "https://socal-lights.pages.dev"; // the pages.dev address: socallights.app puts a bot check in front of automated callers
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const call = (env, path, ms = 40000) => fetch(BASE + path, { method: "POST", headers: { "x-alert-key": env.ALERT_CRON_KEY || "" }, signal: AbortSignal.timeout(ms) });
const body = async (r) => { try { return await r.json(); } catch { return {}; } };

// Each job returns "ok" or "fail". A Worker may make 50 outgoing calls per run: every loop below stays well under that, with one call kept for the heartbeat.
export const JOBS = {
  // Send queued emails (contest results, voting reminders): drain until empty or no more progress (a retry waits its turn).
  "mail-outbox": async (env) => {
    for (let i = 0; i < 8; i++) {
      const r = await call(env, "/api/mail/drain"), j = await body(r);
      if (!r.ok || typeof j.remaining !== "number") return "fail";
      if (!j.progress || j.remaining === 0) break;
    }
    return "ok";
  },
  // Cloudflare usage check: the site works out the level and emails the owner at 90% or more (at most every 6 hours).
  "usage-check": async (env) => {
    const r = await call(env, "/api/usage-check?notify=1"), j = await body(r);
    return r.ok && ["ok", "watch", "warning", "limit"].includes(j.level) ? "ok" : "fail";
  },
  // Compare Stripe with the orders: repeat until the site says it is done (up to 12 calls).
  "stripe-reconcile": async (env) => {
    for (let i = 0; i < 12; i++) {
      const r = await call(env, "/api/stripe-reconcile"), j = await body(r);
      if (!r.ok || j.status === "error") return "fail";
      if (j.done === true) return "ok";
    }
    return "fail";
  },
  // Automatic renewals of installer Sponsor placements (safe to run more than once a day: reminders once, charges keyed by installer and season).
  "sponsor-renewals": async (env) => {
    const r = await call(env, "/api/sponsor/renewals"), j = await body(r);
    return r.ok && j.ok !== false ? "ok" : "fail";
  },
  // Deploy watch: is a Cloudflare Pages deploy stuck, or production behind main? The Worker reads main's latest commit from GitHub's public API and the site does the check and emails the owner (3-hourly at most).
  // A stalled deploy is a finding, not a broken job: the job reports ok as long as the site answered.
  "deploy-watch": async (env) => {
    let q = "";
    try {
      const g = await fetch("https://api.github.com/repos/Forza-TEK/socal-lights-app/commits/main", { headers: { "user-agent": "socal-lights-clock", accept: "application/vnd.github+json" }, signal: AbortSignal.timeout(15000) });
      if (g.ok) { const j = await g.json(), at = j.commit && j.commit.committer && j.commit.committer.date; if (j.sha && at) q = `?sha=${encodeURIComponent(j.sha)}&at=${encodeURIComponent(at)}`; }
    } catch {}
    const r = await call(env, "/api/deploy-check" + q), j = await body(r);
    return r.ok && ["ok", "stalled", "not_configured", "unknown"].includes(j.state) ? "ok" : "fail";
  },
  // Uptime check (the old GitHub uptime.yml, now on the Cloudflare clock): the app must answer through its pages.dev address (the same code and database as the real site, but not behind the zone's bot protection),
  // and the real domain must answer at all (200, 301, 302 or 403 = DNS, TLS and Cloudflare are alive; no answer or a 5xx = fail). Each URL gets up to 3 tries (2 seconds apart); 5 URLs = at most 15 calls, so with the heartbeat and
  // the deploy watch sharing the run this stays well under the 50-call limit. A failed check reports fail (the site's heartbeat banner and /api/health say so; Better Stack is the external monitor).
  uptime: async () => {
    const UA = "Mozilla/5.0 (compatible; socal-lights-clock)";
    const tryUrl = async (url, good) => {
      for (let i = 0; i < 3; i++) {
        try {
          const r = await fetch(url, { headers: { "user-agent": UA }, redirect: "manual", signal: AbortSignal.timeout(15000) });
          if (await good(r)) return true;
        } catch {}
        if (i < 2) await sleep(2000);
      }
      return false;
    };
    const page = (text) => (r) => r.status === 200 ? r.text().then((t) => t.includes(text)) : false;
    const checks = [
      [BASE + "/", page("SoCal Lights")],
      [BASE + "/api/config", page("turnstileSiteKey")],
      [BASE + "/api/events", page('"id"')],
      [BASE + "/in/irvine", page("Irvine")],
      ["https://socallights.app/", (r) => [200, 301, 302, 403].includes(r.status)],
    ];
    for (const [url, good] of checks) if (!(await tryUrl(url, good))) return "fail";
    return "ok";
  },
  // Contest reminders (voting opens, voting closes soon): each is queued once per contest.
  "contest-reminders": async (env) => {
    const r = await call(env, "/api/contest-remind"), j = await body(r);
    return r.ok && "contests" in j ? "ok" : "fail";
  },
  // Meta ads: the site reads each ad's spend, clicks and status straight from Meta (read-only token) and stores them as ad reports. Without the token it answers ok (nothing to do yet).
  "ads-pull": async (env) => {
    const r = await call(env, "/api/ads/pull", 50000), j = await body(r);
    return r.ok && j.ok === true ? "ok" : "fail";
  },
  // Featured placement notices: "ends in 3 days" and "has ended" to buyers of a paid event or home placement (each sent once per order).
  "placement-notices": async (env) => {
    const r = await call(env, "/api/placement-notices"), j = await body(r);
    return r.ok && j.ok === true ? "ok" : "fail";
  },
  // People's own events that went live as "expected" because their event page could not be checked at the time: ask again, and confirm the ones whose page now passes.
  "verify-events": async (env) => {
    const r = await call(env, "/api/verify-events", 60000), j = await body(r);
    return r.ok && typeof j.checked === "number" ? "ok" : "fail";
  },
  // Archive events that ended more than 60 days ago (F-25): marks them so the public "everything" list stops growing; deletes nothing.
  "archive-ended": async (env) => {
    const r = await call(env, "/api/archive-ended"), j = await body(r);
    return r.ok && j.ok === true ? "ok" : "fail";
  },
  // Weekly lights email: send in batches until the list is done (up to 30 batches, a short pause between). A batch where every email failed is a mail-service problem: stop and report fail.
  alerts: async (env) => {
    for (let i = 0; i < 30; i++) {
      const r = await call(env, "/api/alerts/send"), j = await body(r);
      if (!r.ok || typeof j.remaining !== "number") return "fail";
      if (j.sent === 0 && j.failed >= 1) return "fail";
      if (j.remaining === 0) return "ok";
      await sleep(2000);
    }
    return "fail";
  },
};

// Which jobs each cron trigger runs (UTC; the same moments as the old GitHub schedules). Keep in step with wrangler.toml.
export const CRONS = {
  "*/5 * * * *": ["mail-outbox"],
  "*/10 * * * *": ["deploy-watch", "uptime"],
  "7,37 * * * *": ["usage-check"],
  "47 14 * * *": ["stripe-reconcile"],
  "17 15 * * *": ["sponsor-renewals"],
  "13,43 * * * *": ["verify-events"],
  "15 17 * * *": ["contest-reminders", "ads-pull"],
  "25 18 * * *": ["placement-notices"],
  "30 17 * * THU": ["alerts"],
  "40 11 * * SUN": ["archive-ended"], // weekday NAMES: Cloudflare numbers days 1 = Sunday, a digit would run a day off
};

export async function runJob(env, name) {
  let status = "ok";
  try { status = await JOBS[name](env); } catch { status = "fail"; }
  try { await call(env, `/api/heartbeat?job=${encodeURIComponent(name)}&status=${status}`, 20000); } catch {}
  return status;
}
export const run = (env) => runJob(env, "mail-outbox"); // kept for the first version of this Worker's tests

export default {
  scheduled(event, env, ctx) { ctx.waitUntil(Promise.all((CRONS[event.cron] || []).map((name) => runJob(env, name)))); },
  fetch() { return new Response("Not found", { status: 404 }); },
};
