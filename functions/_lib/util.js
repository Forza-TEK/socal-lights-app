// Shared helpers for the API functions.
import { ptToday } from "./time.js";
import { ownerKeys, ownerUrls } from "./eventphotos.js";
import { publicVideo, videoUrl } from "./postvideo.js";

export const json = (data, init = {}) =>
  new Response(JSON.stringify(data), {
    ...init,
    headers: { "content-type": "application/json; charset=utf-8", ...(init.headers || {}) },
  });

export const err = (status, message) => json({ error: message }, { status });
// Compares two secrets without stopping at the first different character (the time a plain === takes can leak how much of a guess matched).
export function sameKey(a, b) {
  a = String(a ?? ""); b = String(b ?? "");
  let d = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) d |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return d === 0;
}

export const COUNTIES = ["Los Angeles", "Orange", "Riverside", "San Bernardino", "San Diego", "Ventura", "Santa Barbara", "Imperial", "Kern", "San Luis Obispo"];

export function safeUrl(u) {
  if (!u) return "";
  try {
    const x = new URL(String(u).trim());
    return /^https?:$/.test(x.protocol) ? x.href : "";
  } catch {
    return "";
  }
}

// A host name that follows the standard domain-name format (RFC 1035/1123): dot-separated labels of letters, digits and
// hyphens (1-63 characters, not starting or ending with a hyphen), at most 253 characters in all, and a real-looking
// top-level domain (letters only, or xn-- for international ones). Rejects IP addresses, "localhost" and bare words.
export function validHost(h) {
  h = String(h || "").toLowerCase().replace(/\.$/, "");
  if (!h || h.length > 253) return false;
  const labels = h.split(".");
  if (labels.length < 2) return false;
  if (!labels.every((l) => l.length >= 1 && l.length <= 63 && /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/.test(l))) return false;
  return /^([a-z]{2,63}|xn--[a-z0-9-]{1,59})$/.test(labels[labels.length - 1]);
}
// Like safeUrl, but the host must be a valid domain name. Adds https:// when the person typed just "example.com".
export function webUrl(u) {
  let s = String(u || "").trim();
  if (!s) return "";
  if (!/^[a-z][a-z0-9+.-]*:/i.test(s)) s = "https://" + s;
  const ok = safeUrl(s);
  if (!ok) return "";
  try { return validHost(new URL(ok).hostname) ? ok : ""; } catch { return ""; }
}

export const clean = (v, max) => String(v ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, max);

export const newId = () => crypto.randomUUID().replace(/-/g, "").slice(0, 16);

export function rowToPost(r, admin = false) {
  const p = {
    id: r.id, biz: r.biz, title: r.title, city: r.city, county: r.county,
    lat: r.lat, lng: r.lng, web: r.web || "", phone: r.phone || "", where: r.where_txt || "",
    desc: r.descr, photos: JSON.parse(r.photos || "[]"), created: r.created_at, season: r.season || "christmas",
    address: r.address || "", // a home's street address is always public: the pin sits on it and visitors drive by (search finds it too)
    tonight: r.on_n || 0, tonightNear: r.on_near || 0, lon: r.lights_on || "", visit: r.visit || "", parking: r.parking || "", acc: !!r.accessible, radio: r.radio || "",
    inst: r.inst_slug ? { slug: r.inst_slug, name: r.inst_name, ok: !!r.installer_confirmed } : null, // the installer profile this home links to; ok = the installer confirmed it
    f: featuredLevel(r), // paid Featured home (podium finishers only); 0 for every other home
    kind: r.poster_type === "installer" ? "installer" : "homeowner", street: r.street || "", state: r.state || "CA", zip: r.zip || "", area: r.service_area || "",
  };
  Object.assign(p, publicVideo({ ...r, status: "approved" })); // the video link, or the approved clip (a clip waiting for approval is not in the public list)
  if (admin) { p.status = r.status; p.contact_email = r.contact_email || ""; p.approved = r.approved_at; p.show_address = !!r.show_address; p.video = r.video || ""; p.video_file = r.video_file || ""; p.video_ok = !!r.video_ok; }
  return p;
}

// Paid "Featured" placement. featured: 0 = off, 1 = gold pin + badge, 2 = also listed first. Ends after featured_until (YYYY-MM-DD, inclusive).
function featuredLevel(r) {
  if (!r.featured) return 0;
  // Same "today" as when a plan is bought (roughly Pacific time), so a 30-day placement lasts through the end of its last day, not until 4 pm.
  if (r.featured_until && r.featured_until < ptToday()) return 0;
  return r.featured >= 2 ? 2 : 1;
}

// extra photos for an event: a JSON array of image URLs in events.images
// The owner's own photos (events.owner_photos, at most 4) come first; the picture found on the event's web page follows them, and comes back by itself when the owner removes theirs.
// op: how many photos the owner added (the page credits them to the organizer, not to the event's web site).
function ownerImages(r) {
  const own = ownerKeys(r.owner_photos);
  if (!own.length) return { img: r.image || "", imgs: parseImgs(r.images) };
  const urls = ownerUrls(own), rest = [r.image, ...parseImgs(r.images)].filter((u) => typeof u === "string" && u && !urls.includes(u));
  return { img: urls[0], imgs: [...urls.slice(1), ...rest].slice(0, 12), op: urls.length };
}
function parseImgs(v) { try { const a = JSON.parse(v || "[]"); return Array.isArray(a) ? a.filter((x) => typeof x === "string").slice(0, 12) : []; } catch { return []; } }
export function rowToEvent(r) {
  return {
    id: r.id, n: r.name, c: r.county, city: r.city, t: r.type, s: r.start_date, e: r.end_date,
    st: r.status === "confirmed" ? "c" : "e", free: !!r.free, p: r.price || "", h: r.hours || "",
    lat: r.lat, lng: r.lng, b: r.blurb || "", u: r.url || "", sn: r.season || "christmas",
    v: r.venue || "", a: r.address || "", ...ownerImages(r), ...(r.video ? { vid: r.video } : {}), ...(!r.video && r.video_file && r.video_ok ? { vf: videoUrl(r.video_file) } : {}), // vf: an uploaded clip Admin approved
    f: featuredLevel(r), nt: r.notice || "", lc: String(r.updated_at || "").slice(0, 10),
    ...(r.partner_until && r.partner_until >= ptToday() ? { ep: 1, ...(r.partner_verified ? { epv: 1 } : {}) } : {}), // Event Partner badge (partner.js); epv: the organization is a website domain matched by its organizer's email
  };
}

// The public list leaves out the fields only the event's detail view reads (the blurb "b" and the link "u": about 40% of the list's bytes).
// GET /api/events/<id> returns the whole object. Everything else the list needs stays: search matches name, city, county and address; routes and directions use address and venue; cards use hours, price and the photo.
export const DETAIL_ONLY = ["b", "u", "vid", "vf"];
// The map's "Contests" type filter also matches a contest or competition named in the blurb, so the list carries that answer as ct: 1 instead of the blurb. Same pattern as public/app.js.
export const CONTEST_RE = /\b(contests?|competitions?)\b/i;
// The "Posadas" type filter matches the same way: ps: 1 on an event whose name or blurb says posada (Las Posadas, Posada Navideña, ¡Posadas!). Same pattern as public/app.js.
export const POSADA_RE = /\bposadas?\b/i;
export function rowToListEvent(r) {
  const e = rowToEvent(r);
  if (CONTEST_RE.test(e.n + " " + e.b)) e.ct = 1;
  if (POSADA_RE.test(e.n + " " + e.b)) e.ps = 1;
  for (const k of DETAIL_ONLY) delete e[k];
  return e;
}

// ETag helpers shared by the JSON endpoints (a weak tag from a hash of the body; If-None-Match may list several tags)
export async function etagOf(text) {
  const d = new Uint8Array(await crypto.subtle.digest("SHA-1", new TextEncoder().encode(text)));
  return 'W/"' + Array.from(d.slice(0, 12), (b) => b.toString(16).padStart(2, "0")).join("") + '"';
}
export const etagMatches = (header, tag) => !!header && (header.trim() === "*" || header.split(",").some((t) => t.trim().replace(/^W\//, "") === tag.replace(/^W\//, "")));

/* ---------- Cloudflare Turnstile ---------- */
export async function verifyTurnstile(env, token, ip) {
  if (!env.TURNSTILE_SECRET) return env.TURNSTILE_REQUIRED !== "1"; // not configured yet: allow (README explains turning it on), except where TURNSTILE_REQUIRED = "1" (preview deployments, wrangler.toml [env.preview.vars]): no secret means no posts
  if (!token) return false;
  const body = new FormData();
  body.append("secret", env.TURNSTILE_SECRET);
  body.append("response", token);
  if (ip) body.append("remoteip", ip);
  try { // if Cloudflare cannot be reached the check fails (the visitor is asked to try again) instead of the whole form returning a 500
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body, signal: AbortSignal.timeout(5000) });
    const d = await r.json().catch(() => ({}));
    return !!d.success;
  } catch { return false; }
}

/* ---------- Cloudflare Access (admin) ----------
   Cloudflare Access sits in front of /admin and /api/admin and adds a signed JWT
   (Cf-Access-Jwt-Assertion). We verify its signature against the team's public keys
   so the admin API stays locked even if Access were misconfigured. */
let certCache = { at: 0, keys: null };

const b64url = (s) => {
  s = s.replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  return Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
};

async function accessKeys(team, wantKid) {
  const fresh = certCache.keys && Date.now() - certCache.at < 3600_000;
  // After Cloudflare rotates its signing keys a token names a key id we have not cached yet: look once more (at most once a minute) instead of refusing the owner for up to an hour.
  if (fresh && !(wantKid && !certCache.keys.some((k) => k.kid === wantKid) && Date.now() - certCache.at > 60_000)) return certCache.keys;
  const r = await fetch(`https://${team}/cdn-cgi/access/certs`, { signal: AbortSignal.timeout(3000) });
  if (!r.ok) throw new Error("Access certs " + r.status);
  const { keys } = await r.json();
  certCache = { at: Date.now(), keys };
  return keys;
}

export async function requireAdmin(request, env) {
  // Local development only: `wrangler pages dev` with ADMIN_DEV_BYPASS=1 in .dev.vars
  if (env.ADMIN_DEV_BYPASS === "1" && new URL(request.url).hostname === "localhost") return { email: "dev@localhost" };
  if (!env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD) return null;
  const token = request.headers.get("Cf-Access-Jwt-Assertion");
  if (!token) return null;
  try {
    const [h, p, s] = token.split(".");
    const header = JSON.parse(new TextDecoder().decode(b64url(h)));
    const payload = JSON.parse(new TextDecoder().decode(b64url(p)));
    const jwk = (await accessKeys(env.ACCESS_TEAM_DOMAIN, header.kid)).find((k) => k.kid === header.kid);
    if (!jwk) return null;
    const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
    const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, b64url(s), new TextEncoder().encode(`${h}.${p}`));
    if (!ok) return null;
    const aud = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
    if (!aud.includes(env.ACCESS_AUD)) return null;
    if (!payload.exp || payload.exp * 1000 < Date.now()) return null; // Cloudflare always sets exp; a token without one is not accepted
    if (payload.iss && payload.iss !== `https://${env.ACCESS_TEAM_DOMAIN}`) return null;
    return { email: payload.email || "" };
  } catch {
    return null;
  }
}

export function nearestCounty(lat, lng, events) {
  let best = null, bd = Infinity;
  for (const e of events) {
    const d = (e.lat - lat) ** 2 + (e.lng - lng) ** 2;
    if (d < bd) { bd = d; best = e.county; }
  }
  return best;
}

/* ---------- Geocoding (street address -> pin) ---------- */
const kmBetween = (a, b) => {
  const R = 6371, rad = (d) => (d * Math.PI) / 180, dLat = rad(b[0] - a[0]), dLng = rad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};
// Looks the address up (US Census first, OpenStreetMap as a fallback) and returns [lat, lng], or null when
// nothing is found. A match more than maxKm from the chosen city is rejected as a wrong hit.
// `info` (optional) is filled in for callers that explain the result: info.matched (the address the geocoder matched), info.far (a hit was
// rejected for being too far from the city) and info.down (no geocoder answered at all).
// How far from a city's centre an address may be and still count as that city. Los Angeles and San Diego are huge (San Pedro is 37 km from downtown Los Angeles), so they get 45 km, as the Grok intake already did; every other city 30 km.
export const maxKmFor = (city) => (city === "Los Angeles" || city === "San Diego" ? 45 : 30);
export async function geocodeAddress(address, city, cityPoint, maxKm = 30, doFetch = fetch, info = {}) {
  // "Lakeside (Kern)" is looked up as Lakeside in Kern County. The parentheses stay in the stored city; they only come off the query so the geocoder is not asked for a city named "(Kern)".
  const named = String(city).match(/^(.*?)\s+\(([^)]+)\)$/);
  const q = named ? `${address}, ${named[1]}, ${named[2]} County, CA` : `${address}, ${city}, CA`;
  const attempts = [
    async () => {
      const r = await doFetch(`https://geocoding.geo.census.gov/geocoder/locations/onelineaddress?benchmark=Public_AR_Current&format=json&address=${encodeURIComponent(q)}`, { signal: AbortSignal.timeout(4000) });
      const all = (await r.json())?.result?.addressMatches || [], m = all[0], c = m?.coordinates;
      if (c) info.pending = m.matchedAddress || "";
      // "350 Hillcrest" is both 350 E and 350 W Hillcrest Dr, 1.6 km apart: the first match is used, but say so (the submission note tells Admin to check the pin)
      const o = all[1]?.coordinates; if (c && o && kmBetween([Number(c.y), Number(c.x)], [Number(o.y), Number(o.x)]) > 0.4) info.ambiguous = `${m.matchedAddress} or ${all[1].matchedAddress}`;
      return c ? [Number(c.y), Number(c.x)] : null;
    },
    async () => {
      const r = await doFetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=us&q=${encodeURIComponent(q)}`, { headers: { "user-agent": "SoCalLights.app (rey@forza-tek.com)" }, signal: AbortSignal.timeout(4000) });
      const h = (await r.json())?.[0];
      if (h) info.pending = String(h.display_name || "").split(",").slice(0, 4).join(",").trim();
      return h ? [Number(h.lat), Number(h.lon)] : null;
    },
  ];
  let errors = 0;
  for (const go of attempts) {
    try {
      const pt = await go();
      if (pt && Number.isFinite(pt[0]) && Number.isFinite(pt[1])) {
        if (kmBetween(pt, cityPoint) <= maxKm) { info.matched = info.pending || ""; return pt; }
        info.far = true;
      }
    } catch { errors++; /* try the next geocoder */ }
  }
  if (errors === attempts.length) info.down = true;
  return null;
}
