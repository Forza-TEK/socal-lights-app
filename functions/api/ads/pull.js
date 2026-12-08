// POST /api/ads/pull — reads the ads' spend, clicks and status straight from Meta (read-only token META_ADS_TOKEN, see functions/_lib/metaads.js) and stores them as ad reports.
// Called daily by the cron Worker (workers/mail-cron, job "ads-pull") with the shared key (x-alert-key = ALERT_CRON_KEY, like the other scheduled jobs), and by hand from the
// "Pull ads from Meta" workflow. Without META_ADS_TOKEN it answers 200 { configured: false } and does nothing, so the job stays green until the token is added.
import { json, err, sameKey } from "../../_lib/util.js";
import { pullFromMeta } from "../../_lib/metaads.js";

export async function onRequestPost({ request, env }) {
  const key = request.headers.get("x-alert-key") || "";
  if (!env.ALERT_CRON_KEY || key.length < 16 || !sameKey(key, env.ALERT_CRON_KEY)) return err(401, "Not allowed.");
  const out = await pullFromMeta(env);
  return json(out, { status: out.ok ? 200 : 502 });
}
