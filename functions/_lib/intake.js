// Grok event intake: rows Grok read in its own browser (docs/monetization/grok-browser-pass.md) are checked here with the same rules as the sweeps
// (scripts/event-rules.mjs, season/type lists, city list) and published as confirmed events whose id starts "grok-". Nothing Grok sends can edit or delete an existing event.
import { sha256 } from "./auth.js";
import { reply, adsError } from "./ads.js";
import { clean, webUrl, nearestCounty, geocodeAddress } from "./util.js";
import { countyOfCity } from "./citycounty.js";
import { line, normName } from "./fields.js";
import { slug, isDate } from "./events.js";
import { streetParts } from "./addrkey.js";
import { findNearDuplicate, nearDuplicate } from "./dupes.js";
import { eventNeedsReview } from "./moderation.js";
import { ptToday } from "./time.js";
import { CITY } from "../../public/cities.js";
import { SEASONS } from "../../public/seasons.js";
import { normalizeHours, freeFlagProblem, imageProblem } from "../../scripts/event-rules.mjs";

export const MAX_ROWS = 8;            // each row costs up to 2 geocoder calls and 2 database calls; a Pages Function may make 50 outgoing calls per request
export const RATE_PER_MIN = 30, PUBLISH_PER_DAY = 3000, KEEP_REJECTED_DAYS = 30;
export const FIELDS = ["name", "city", "season", "type", "start", "end", "hours", "free", "price", "blurb", "url", "image_url", "venue", "address", "shows", "evidence", "seen", "lat", "lng"];
export const SHOWS = ["date", "time", "place"];
// A home display on an official public city map often lists a street address but no hours. Grok sends shows: ["date", "place", "hours_not_listed"] (and no hours) and the row is stored with this honest text instead of a made-up time.
export const NO_HOURS = "hours_not_listed";
export const HOURS_NOT_LISTED = "Hours not listed; best viewed after dusk";
export const HOME_TYPES = ["drive", "family"]; // a home display: Christmas "drive", Halloween "family"
export const isHomeRow = (row) => HOME_TYPES.includes(row.type) && !!streetParts(row.address);
export const ID_PREFIX = "grok-";

// The page may be the event's own site or a public social post or event page that states the date, time and place (Facebook, Instagram, TikTok, YouTube, Nextdoor, X).
// Tracking parameters are removed so the same page is one link; login, share-redirect and "photo of the day" style links are refused.
const TRACKING = /^(fbclid|igshid|igsh|utm_[a-z]+|mibextid|ref|ref_src|s|si|feature)$/i;
export function cleanPageUrl(u) {
  if (!u) return { url: "" };
  let x; try { x = new URL(u); } catch { return { url: "", problem: "url is not a valid web address" }; }
  if (x.protocol !== "https:") return { url: u, problem: "url must be https" };
  const host = x.hostname.toLowerCase().replace(/^(www|m|mobile|web|l|lm)\./, "");
  if (/(^|\.)(facebook\.com|instagram\.com|fb\.me|fb\.watch)$/.test(host) && (/^\/(login|checkpoint|share|sharer|dialog|recover)\b/.test(x.pathname) || x.hostname.toLowerCase().startsWith("l."))) return { url: u, problem: "url is a login or share-redirect link: use the public address of the event or post itself" };
  for (const k of [...x.searchParams.keys()]) if (TRACKING.test(k)) x.searchParams.delete(k);
  x.hash = "";
  return { url: x.href };
}

async function sameSecret(a, b) {
  const [x, y] = await Promise.all([sha256(String(a)), sha256(String(b))]);
  let d = 0; for (let i = 0; i < x.length; i++) d |= x.charCodeAt(i) ^ y.charCodeAt(i);
  return d === 0;
}

// { res } to send back as is, or { keyId } when the call may go on. 503 no key set, 401 wrong key, 405 wrong method, 429 over 30 calls a minute.
export async function intakeGuard(request, env, method) {
  const secret = env.GROK_INTAKE_KEY;
  if (!secret || String(secret).length < 16) return { res: adsError(503, "The Grok intake is not set up (GROK_INTAKE_KEY is missing). Ask the owner.") };
  const m = /^Bearer\s+(\S+)\s*$/i.exec(request.headers.get("authorization") || "");
  if (!m || !(await sameSecret(m[1], secret))) return { res: adsError(401, "Not allowed. Send the header Authorization: Bearer <GROK_INTAKE_KEY>.") };
  if (request.method !== method && !(method === "GET" && request.method === "HEAD")) return { res: adsError(405, `Use ${method} on this endpoint.`) };
  const keyId = (await sha256("intake|" + secret)).slice(0, 8), minute = Math.floor(Date.now() / 60000);
  try {
    const r = await env.DB.batch([
      env.DB.prepare("INSERT INTO outreach_rate (bucket, n) VALUES (?, 1) ON CONFLICT(bucket) DO UPDATE SET n = n + 1").bind(`${keyId}:${minute}`),
      env.DB.prepare("SELECT n FROM outreach_rate WHERE bucket = ?").bind(`${keyId}:${minute}`),
      env.DB.prepare("DELETE FROM outreach_rate WHERE CAST(substr(bucket, 10) AS INTEGER) < ?").bind(minute - 5),
    ]);
    if (r[1].results[0].n > RATE_PER_MIN) return { res: reply(429, { ok: false, error: `At most ${RATE_PER_MIN} requests a minute. Wait and retry.` }, { "retry-after": "30" }) };
  } catch { return { res: adsError(503, "Could not check the rate limit. Retry in a minute.") }; }
  return { keyId };
}

export const publishingOn = (env) => String(env.GROK_INTAKE_PUBLISH ?? "") !== "0"; // on by default: rows that pass every check publish at once; the secret GROK_INTAKE_PUBLISH=0 is the kill switch (rows are then held)
export const intakeId = async (name, start, city) => ID_PREFIX + slug(name).slice(0, 24).replace(/-+$/, "") + "-" + (await sha256(`${String(name).toLowerCase()}|${start}|${String(city).toLowerCase()}`)).slice(0, 6);

const monthsOut = (today, n) => { const d = new Date(today + "T12:00:00Z"); d.setUTCMonth(d.getUTCMonth() + n); return d.toISOString().slice(0, 10); };
const km = (a, b) => { const R = 6371, r = Math.PI / 180, x = (b[0] - a[0]) * r, y = (b[1] - a[1]) * r, h = Math.sin(x / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(y / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };

// Santa and Christmas names are never a reason to reject a row: they are mapped to the right season and type before any check. Matching ignores capitalization, accents and punctuation and sees the raw value (not cut to 10 characters).
const fold = (v) => String(v ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const XMAS_NAME = /^(noel|christmas|xmas|x mas|merry christmas|holiday|holidays|christmas lights|xmas lights)$/;
const SANTA_NAME = /^(santa|santa claus|st nick|st nicholas|saint nick|saint nicholas|father christmas|kris kringle|santa visit|santa visits|santa photos|breakfast with santa|brunch with santa|santa breakfast|santa brunch|santa arrival)$/;
// A Christmas-name type (or a Santa name) becomes the allowed type that fits the event: Santa events are `santa`, otherwise the name and blurb decide, and a general holiday event is a `show`.
export function guessChristmasType(name, blurb) {
  const t = `${name} ${blurb}`;
  if (/\bsanta\b|\bst\.? nick|saint nick|father christmas|kris kringle/i.test(t)) return "santa";
  if (/parade/i.test(t)) return "parade";
  if (/tree[- ]?light|lighting ceremony|christmas tree|tree lighting|village/i.test(t)) return "tree";
  if (/nativity|manger/i.test(t)) return "nativity";
  if (/walk[- ]?through|light walk|lights? trail|drive[- ]?(thru|through)|lights? show|lantern/i.test(t)) return /drive/i.test(t) ? "drive" : "walk";
  if (/turkey trot|fun run|5k|10k/i.test(t)) return "trot";
  if (/thanksgiving|harvest/i.test(t)) return "thanks";
  if (/\btour\b|train|trolley|hayride|cruise/i.test(t)) return "tour";
  return "show";
}
export function normalizeKinds(r) {
  const rawSeason = String(r.season ?? ""), rawType = String(r.type ?? ""), fs = fold(rawSeason), ft = fold(rawType);
  let season = rawSeason.trim().toLowerCase(), type = rawType.trim().toLowerCase();
  if (XMAS_NAME.test(fs) || (XMAS_NAME.test(ft) && !SEASONS[season])) season = "christmas";
  if (SANTA_NAME.test(ft) || SANTA_NAME.test(fs)) { type = "santa"; if (!SEASONS[season] || SANTA_NAME.test(fs)) season = "christmas"; }
  else if (season === "christmas" && !SEASONS.christmas.types[type] && (XMAS_NAME.test(ft) || SANTA_NAME.test(ft))) type = guessChristmasType(r.name, r.blurb);
  else if (XMAS_NAME.test(ft) && (season === "christmas" || XMAS_NAME.test(fs))) type = guessChristmasType(r.name, r.blurb);
  return { season, type };
}

// An optional map pin for a venue with no street address (a base, a beach, a trailhead). Used only when the address lookup fails, and only within 40 km of the city.
// The box is the ten counties (San Luis Obispo reaches -121.4). Kern reaches Delano (35.77), so the north edge is 35.8, the same limit as the migration check.
export function suppliedPin(r) {
  const lat = Number(r.lat), lng = Number(r.lng);
  return Number.isFinite(lat) && Number.isFinite(lng) && r.lat !== "" && r.lng !== "" && r.lat != null && r.lng != null && lat > 32 && lat < 35.8 && lng > -121.5 && lng < -114 ? [lat, lng] : null;
}

/** The checks that need no network: returns { row } (cleaned fields) or { problems: [..] }. Same rules as scripts/validate-migrations.mjs. */
export function checkFields(r, today = ptToday()) {
  const p = [];
  if (!r || typeof r !== "object" || Array.isArray(r)) return { problems: ["each row must be an object"] };
  for (const k of Object.keys(r)) if (!FIELDS.includes(k)) p.push(`unknown field "${k}" (allowed: ${FIELDS.join(", ")})`);
  const kinds = normalizeKinds(r);
  const row = {
    name: normName(clean(r.name, 120)), city: clean(r.city, 60), season: clean(kinds.season, 20), type: clean(kinds.type, 10), start_date: clean(r.start, 10), end_date: clean(r.end || r.start, 10),
    hours: normalizeHours(line(r.hours, 120)), free: r.free === true || r.free === 1 ? 1 : 0, price: line(r.price, 80), blurb: line(r.blurb, 400), url: webUrl(clean(r.url, 300)),
    venue: normName(clean(r.venue, 120)), address: line(r.address, 160), evidence: line(r.evidence, 240), seen: clean(r.seen, 10), image: String(r.image_url || "").slice(0, 600),
  };
  if (typeof r.free !== "boolean" && r.free !== 0 && r.free !== 1) p.push("free must be true or false");
  if (row.name.length < 4) p.push("name is missing or too short");
  if (!CITY[row.city]) p.push(`city "${row.city}" is not one of our cities (use the exact spelling from public/cities.js; ask the owner to add a missing city)`);
  const S = SEASONS[row.season];
  if (!S) p.push(`season "${row.season}" is not one of: ${Object.keys(SEASONS).join(", ")}`);
  else if (!S.types[row.type]) p.push(`type "${row.type}" is not allowed for ${row.season} (allowed: ${Object.keys(S.types).join(", ")})`);
  if (!isDate(row.start_date) || !isDate(row.end_date)) p.push("start and end must be real dates like 2026-12-05");
  else {
    if (row.end_date < row.start_date) p.push("end is before start");
    if (row.end_date < today) p.push(`it ended ${row.end_date}`);
    if (row.start_date > monthsOut(today, 16)) p.push("it starts more than 16 months from now");
  }
  const shows = Array.isArray(r.shows) ? r.shows.map(String) : [];
  const noHours = shows.includes(NO_HOURS);
  for (const s of SHOWS) if (!shows.includes(s) && !(s === "time" && noHours)) p.push(`"shows" must list "${s}": only publish what the event's own page states (date, time and place)`);
  if (noHours) {
    if (shows.includes("time")) p.push(`"shows" cannot list both "time" and "${NO_HOURS}"`);
    else if (!isHomeRow(row)) p.push(`"${NO_HOURS}" is only for a home display: a street address with a number and type "drive" (Christmas) or "family" (Halloween), read from an official public map`);
    else if (row.hours) p.push(`send no hours with "${NO_HOURS}" (hours and "${NO_HOURS}" contradict each other)`);
    else row.hours = HOURS_NOT_LISTED;
  } else if (!row.hours || /check site/i.test(row.hours) || /^(tbd|tba|see site|varies)$/i.test(row.hours)) p.push("hours must be the real times from the page (not an estimate, TBD or \"check site\"); a home display from an official map that lists no hours can use shows: [\"date\", \"place\", \"hours_not_listed\"] and no hours");
  if (!row.url) p.push("url must be the https page you read: the event's own page, or a public post or event page that states the date, time and place");
  else { const cu = cleanPageUrl(row.url); if (cu.problem) p.push(cu.problem); else row.url = cu.url; }
  if (!row.venue || row.venue.length < 3) p.push("venue is missing");
  if (row.address.length < 6) p.push("address is missing");
  else if (!/\b9\d{4}\b/.test(row.address) && !/&| and /i.test(row.address)) p.push("address needs a ZIP code (or two cross streets)");
  if (row.blurb.length < 20) p.push("blurb must be one or two sentences, at least 20 characters");
  else if (row.blurb.length > 180) p.push(`blurb is ${row.blurb.length} characters (max 180)`);
  if (/https?:\/\//i.test(row.blurb)) p.push("blurb must not contain a link");
  if (eventNeedsReview(row.name, row.blurb, row.venue, row.address)) p.push("does not look like a community event listing");
  if (!row.price) row.price = row.free ? "Free" : "";
  if (!row.free && !row.price) row.price = "Price not listed";
  const fp = freeFlagProblem(row.free, row.price); if (fp) p.push(fp);
  if (row.evidence.length < 10) p.push("evidence must quote what the page says about the date, time and place (10+ characters)");
  if (!isDate(row.seen) || row.seen > today || row.seen < monthsOut(today, -1)) p.push("seen must be the day you read the page (within the last month)");
  return p.length ? { problems: p } : { row };
}

// An optional photo LINK (never copied: the card shows it from the event's site and credits "Photo: <the site>", like every linked photo). A bad link never rejects the row: the photo is dropped and the reason is returned.
// Links to Facebook/Instagram picture servers are refused because they are signed and expire within days.
const EXPIRING = /(^|\.)(fbcdn\.net|cdninstagram\.com|twimg\.com|tiktokcdn[a-z-]*\.com|googleusercontent\.com)$/i;
export async function checkImage(raw, row, doFetch = fetch) {
  const u = String(raw || "").trim();
  if (!u) return { image: "" };
  let x; try { x = new URL(u); } catch { return { image: "", note: "image dropped: not a valid web address" }; }
  if (x.protocol !== "https:") return { image: "", note: "image dropped: the link must be https" };
  if (u.length > 500) return { image: "", note: "image dropped: link too long" };
  if (EXPIRING.test(x.hostname)) return { image: "", note: "image dropped: social media picture links expire; use the picture from the event's own page, or leave it out" };
  const p = imageProblem({ ...row, image: u });
  if (p && p.level === "error") return { image: "", note: "image dropped: " + p.why.split(";")[0] };
  try { // one quick look: drop it only when the address clearly is not a picture (a page, or gone). A site that refuses our check (403, 429, timeouts) is kept: visitors' browsers can still load it, and the card falls back to a stock photo if not.
    let r = await doFetch(u, { method: "HEAD", redirect: "manual", headers: { "user-agent": "SoCalLights.app link check" }, signal: AbortSignal.timeout(3000) });
    // some image CDNs (Terranea, Marriott) answer a HEAD or an unknown agent with 404 though the picture loads in a browser: look once more the way a browser does before calling it gone
    if (r.status === 404 || r.status === 410) { const g = await doFetch(u, { method: "GET", redirect: "manual", headers: { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36", accept: "image/*,*/*;q=0.8", range: "bytes=0-0" }, signal: AbortSignal.timeout(3000) }); if (g.ok || g.status === 206) r = g; try { g.body && g.body.cancel && g.body.cancel(); } catch {} }
    if (r.status >= 300 && r.status < 400) { const to = r.headers.get("location") || ""; if (!/^https:\/\//i.test(new URL(to, u).href)) return { image: "", note: "image dropped: it redirects to a non-https address" }; }
    // a cdn-cgi/image link on another Cloudflare zone cannot be fetched from our Worker (the zone refuses it) though browsers load it: cannot tell, keep it
    else if ((r.status === 404 || r.status === 410) && !/^\/cdn-cgi\/image\//.test(x.pathname)) return { image: "", note: "image dropped: the link no longer exists" };
    else if (r.ok) { const t = (r.headers.get("content-type") || "").toLowerCase(); if (t && !/^image\//.test(t)) return { image: "", note: "image dropped: the link is not a picture" }; const n = Number(r.headers.get("content-length") || 0); if (n > 15 * 1024 * 1024) return { image: "", note: "image dropped: file is over 15 MB" }; }
  } catch { /* cannot tell: keep it */ }
  return { image: x.href };
}

// What a rejected row keeps (as sent, only trimmed) so the owner can read it in Admin > From Grok and publish it anyway.
const str = (v, n) => (typeof v === "string" || typeof v === "number" ? String(v).slice(0, n) : "");
export const rawRow = (r) => ({
  name: str(r.name, 120), city: str(r.city, 60), season: str(r.season, 20), type: str(r.type, 10), start_date: str(r.start, 10), end_date: str(r.end || r.start, 10), hours: str(r.hours, 120),
  free: r.free === true || r.free === 1 ? 1 : 0, price: str(r.price, 80), blurb: str(r.blurb, 400), url: str(r.url, 300), venue: str(r.venue, 120), address: str(r.address, 160),
  evidence: str(r.evidence, 240), seen: str(r.seen, 10), image: str(r.image_url, 500),
});

// A resident who asked us to remove a home (removal_requests, open or approved) must not see it come back through the intake. A request is matched by street number, street name and suffix,
// plus the same ZIP or the city named in what was typed (the address is kept on the request when Admin approves it, even if the request only named a listing).
const cityWord = (c) => String(c || "").toLowerCase().replace(/[^a-z]/g, "");
export const loadRemovals = async (env) => (await env.DB.prepare("SELECT address FROM removal_requests WHERE status IN ('open','done') AND address != ''").all()).results;
export function removedHome(removals, row) {
  const b = streetParts(row.address); if (!b) return false;
  const zip = (String(row.address).match(/\b(9\d{4})\b/) || [])[1] || "";
  for (const r of removals) {
    const a = streetParts(r.address);
    if (!a || a.num !== b.num || a.name !== b.name || (a.suf && b.suf && a.suf !== b.suf)) continue;
    const rz = (String(r.address).match(/\b(9\d{4})\b/) || [])[1] || "";
    if ((zip && rz && zip === rz) || cityWord(r.address).includes(cityWord(row.city))) return true;
  }
  return false;
}
export const REMOVED_REASON = "a resident asked us to remove a home at this address, so it cannot be added again";

const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const INSERT_INTAKE = `INSERT OR REPLACE INTO intake_events (id,status,reason,name,county,city,season,type,start_date,end_date,hours,free,price,blurb,url,venue,address,lat,lng,evidence,seen,image,received_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,datetime('now'))`;
const INSERT_EVENT = `INSERT INTO events (id,name,county,city,type,start_date,end_date,status,free,price,hours,lat,lng,blurb,url,season,venue,address,image,updated_at) VALUES (?,?,?,?,?,?,?,'confirmed',?,?,?,?,?,?,?,?,?,?,?,datetime('now')) ON CONFLICT(id) DO NOTHING`;
export const eventStatement = (env, x) => env.DB.prepare(INSERT_EVENT).bind(x.id, x.name, x.county, x.city, x.type, x.start_date, x.end_date, x.free ? 1 : 0, x.price, x.hours, x.lat, x.lng, x.blurb, x.url, x.season, x.venue, x.address, x.image || null);
const intakeStatement = (env, x, status, reason) => env.DB.prepare(INSERT_INTAKE).bind(x.id, status, reason, x.name, x.county || "", x.city, x.season, x.type, x.start_date, x.end_date, x.hours, x.free ? 1 : 0, x.price, x.blurb, x.url, x.venue, x.address, x.lat ?? null, x.lng ?? null, x.evidence, x.seen, x.image || "");

/** Checks every row and (unless dry_run) stores the verdicts. Returns { results: [{ index, name, verdict: published|held|duplicate|rejected, id?, reasons? }], published, held, duplicate, rejected }. */
export async function processRows(env, rows, { dryRun = false, doFetch = fetch, today = ptToday() } = {}) {
  const live = publishingOn(env);
  const { results: evs } = await env.DB.prepare("SELECT lat, lng, county FROM events").all();
  const { c: todays } = await env.DB.prepare("SELECT COUNT(*) AS c FROM intake_events WHERE status = 'published' AND received_at > datetime('now','-1 day')").first();
  let budget = Math.max(0, PUBLISH_PER_DAY - todays);
  if (live && !dryRun && budget > 0) { // rows held only because an earlier call hit the daily limit go up as soon as there is room again (they passed every other check)
    const { results: waiting } = await env.DB.prepare("SELECT * FROM intake_events WHERE status = 'held' AND reason = 'the daily publishing limit was reached' ORDER BY received_at LIMIT ?").bind(budget).all();
    const removals0 = await loadRemovals(env);
    for (const row of waiting) {
      if (removedHome(removals0, row) || (await findNearDuplicate(env, row, row.id))) continue;
      await env.DB.batch([eventStatement(env, row), env.DB.prepare("UPDATE intake_events SET status = 'published', acted_at = datetime('now') WHERE id = ?").bind(row.id)]);
      budget--;
    }
  }
  const out = [], writes = [], seen = new Set(), sent = [], removals = await loadRemovals(env);
  for (let i = 0; i < rows.length; i++) {
    const res = { index: i, name: String(rows[i] && rows[i].name || "").slice(0, 120) };
    out.push(res);
    const c = checkFields(rows[i], today);
    if (c.problems) { res.verdict = "rejected"; res.reasons = c.problems; if (!dryRun && rows[i] && typeof rows[i] === "object") res._store = { id: "grokx-" + (await sha256(JSON.stringify(rows[i]) + today)).slice(0, 12), x: rawRow(rows[i]) }; continue; }
    const x = c.row; x.id = await intakeId(x.name, x.start_date, x.city); res.id = x.id;
    if (seen.has(x.id)) { res.verdict = "duplicate"; res.reasons = ["the same event appears twice in this call"]; continue; }
    seen.add(x.id);
    const dup = await env.DB.prepare(
      `SELECT id FROM events WHERE id = ?1 OR (lower(name) = lower(?2) AND start_date = ?3) OR (lower(address) = lower(?4) AND start_date = ?3 AND lower(city) = lower(?5)) OR (?7 = 0 AND url = ?6 AND start_date = ?3)
       UNION SELECT id FROM intake_events WHERE status IN ('published','held','unpublished') AND (id = ?1 OR (lower(name) = lower(?2) AND start_date = ?3) OR (lower(address) = lower(?4) AND start_date = ?3 AND lower(city) = lower(?5))) LIMIT 1`
    ).bind(x.id, x.name, x.start_date, x.address, x.city, x.url, isHomeRow(x) ? 1 : 0).first(); // homes listed on one shared map URL are told apart by address (checked above and by the near-duplicate test)
    if (removedHome(removals, x)) { res.verdict = "rejected"; res.reasons = [REMOVED_REASON]; continue; } // not kept: nothing about the home is stored
    if (dup) { res.verdict = "duplicate"; res.reasons = ["already on the map, already sent, or taken down by the owner (an intake row never changes an existing event)"]; continue; }
    const near = (await findNearDuplicate(env, x)) || sent.find((r) => nearDuplicate(x, r)); // also against the other rows of this same call // same day and the same place or a near-identical name ("Tree Lighting at X" and "Tree Lighting Celebration at X")
    if (near) { res.verdict = "duplicate"; res.reasons = [`looks like "${near.name}" (${near.id}), which is already on the map or was already sent for the same day (an intake row never changes an existing event)`]; continue; }
    sent.push(x);
    const info = {}; let pt = await geocodeAddress(x.address, x.city, CITY[x.city], ["Los Angeles", "San Diego"].includes(x.city) ? 45 : 30, doFetch, info);
    if (!pt && !info.down) { const pin = suppliedPin(rows[i]); if (pin && km(pin, CITY[x.city]) <= 40) { pt = pin; res.pin = "the address was not found, so the pin Grok supplied is used"; } } // a venue with no street address (a base, a beach): the supplied pin is used
    if (!pt) { res.verdict = "rejected"; res.reasons = [info.down ? "the address lookup was unavailable; send this row again later" : info.far ? `the address is far from ${x.city}: check the city and address` : "the address was not found: use the full street address with ZIP"]; if (!info.down && !dryRun) res._store = { id: x.id, x, status: "rejected" }; continue; }
    [x.lat, x.lng] = pt; x.county = countyOfCity(x.city) || nearestCounty(x.lat, x.lng, evs);
    const im = await checkImage(x.image, x, doFetch); x.image = im.image; if (im.note) res.image = im.note; else if (x.image) res.image = "linked";
    if (km(pt, CITY[x.city]) > 60) { res.verdict = "rejected"; res.reasons = ["the pin is too far from the city"]; continue; }
    if (live && budget > 0) { res.verdict = "published"; budget--; res.map = `https://socallights.app/#e-${x.id}`; if (!dryRun) writes.push(intakeStatement(env, x, "published", ""), eventStatement(env, x)); }
    else { res.verdict = "held"; res.reasons = [live ? "the daily publishing limit was reached" : "passed every check; publishing is switched off, so the owner publishes it from Admin"]; if (!dryRun) writes.push(intakeStatement(env, x, "held", res.reasons[0])); }
  }
  if (!dryRun) {
    for (const r of out) if (r._store) { const s = r._store, x = s.x; writes.push(intakeStatement(env, { ...x, id: s.id }, "rejected", (r.reasons || []).join("; ").slice(0, 400))); }
    writes.push(env.DB.prepare("DELETE FROM intake_events WHERE status = 'rejected' AND received_at < datetime('now', ?)").bind(`-${KEEP_REJECTED_DAYS} days`));
    if (writes.length) await env.DB.batch(writes);
  }
  for (const r of out) delete r._store;
  const n = (v) => out.filter((r) => r.verdict === v).length;
  return { results: out, published: n("published"), held: n("held"), duplicate: n("duplicate"), rejected: n("rejected") };
}
