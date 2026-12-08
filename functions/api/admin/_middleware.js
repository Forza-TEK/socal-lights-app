// Every /api/admin/* request must carry a valid Cloudflare Access login. Changes (anything but a read) are logged.
import { requireAdmin, err } from "../../_lib/util.js";
import { parseTarget, labelFor, actionName, record, snapshot, diffDetail } from "../../_lib/adminlog.js";
import { sameOriginStrict } from "../../_lib/auth.js";

export async function onRequest(context) {
  const { request, env } = context;
  const who = await requireAdmin(request, env);
  if (!who) return err(401, "Sign in through Cloudflare Access to use the admin tools.");
  context.data.admin = who;
  if (request.method === "GET" || request.method === "HEAD") return context.next();
  // S-08: a change must come from our own pages. Browsers always send Origin (or at least Referer) on a cross-site POST/PUT/PATCH/DELETE; scripts without either still work.
  if (!sameOriginStrict(request)) return err(403, "Not allowed: this change did not come from the admin page.");

  const t = parseTarget(new URL(request.url).pathname);
  if (!t) {
    // Not one of the named areas (partner grants, event videos and photos, do-not-contact changes, anything added later): still logged, by area and action, with no body and no label. "as" and "transfer" write their own lines.
    const area = (/^\/api\/admin\/([a-z][a-z-]*)/.exec(new URL(request.url).pathname) || [])[1] || "";
    if (!area || area === "as" || area === "transfer") return context.next();
    const b2 = (request.headers.get("content-type") || "").includes("json") ? await request.clone().json().catch(() => null) : null;
    const res2 = await context.next();
    if (res2.status < 400) await record(env, { admin: who.email, area, action: actionName(request.method, b2, ""), id: b2 && typeof b2.id === "string" ? b2.id.replace(/[^A-Za-z0-9_:-]/g, "").slice(0, 60) : "", label: "" });
    return res2;
  }
  const body = (request.headers.get("content-type") || "").includes("json") ? await request.clone().json().catch(() => null) : null;
  // POST to a collection (an event form) names the item in its body; an existing id means it's an edit
  const bid = !t.id && body && typeof (body.id || body.event_id) === "string" ? (body.id || body.event_id).toLowerCase().replace(/[^a-z0-9-]/g, "-").slice(0, 40) : "";
  const label = t.id ? await labelFor(env, t.area, t.id) : (bid && (await labelFor(env, t.area, bid))) || String((body && body.name) || "").slice(0, 120);
  const existed = !t.id && !!bid && !!(await labelFor(env, t.area, bid));
  const before = await snapshot(env, t.area, t.id || bid); // an event edit logs which fields changed, with the old and new values
  const res = await context.next();
  let detail = res.status < 400 && before ? diffDetail(before, await snapshot(env, t.area, t.id || bid)) : "";
  if (res.status < 400 && context.data.logExtra) { // a handler can add plain facts to the line (the merge names the duplicate it removed); shown before the changed fields
    let d = {}; try { d = detail ? JSON.parse(detail) : {}; } catch {}
    detail = JSON.stringify({ ...context.data.logExtra, ...d }).slice(0, 1800);
  }
  if (res.status < 400) await record(env, { admin: who.email, area: t.area, action: existed && !(body && body.action) ? "edit" : actionName(request.method, body, t.id), id: t.id || bid, label, detail });
  return res;
}
