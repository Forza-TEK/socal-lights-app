// POST /api/submit — public "Showcase a House" form (multipart/form-data).
// Saves the post as 'pending' and its photos under pending/<id>/ in R2.
import { json, err, clean, webUrl, newId, verifyTurnstile, geocodeAddress } from "../_lib/util.js";
import { countyFor } from "../_lib/citycounty.js";
import { sendTemplate } from "../_lib/mailtpl.js";
import { bump } from "../_lib/funnel.js";
import { ipPruneStatements } from "../_lib/retention.js";
import { CITY } from "../../public/cities.js";
import { SEASONS } from "../../public/seasons.js";
import { fmtDate } from "../../public/contestfmt.js";
import { getUser, sameOrigin } from "../_lib/auth.js";
import { sizeProblem, MAX_TOTAL_BYTES, formTooBig } from "../_lib/imgsniff.js";
import { logOp } from "../_lib/oplog.js";
import { checkThrottle, hashKey } from "../_lib/throttle.js";
import { findOrCreateInstaller } from "../_lib/installers.js";
import { approveEntry } from "../_lib/contests.js";
import { checkSubmitLimits, limitResponse, CONTACT } from "../_lib/submitlimit.js";
import { sendReceipt } from "../_lib/receipt.js";
import { mailAddress } from "../_lib/auth.js";
import { normZip, phoneField, normName, normStreet, normText, normEmailText, normRadio, line } from "../_lib/fields.js";

const AUTO_HOMES_PER_DAY = 60; // safety valve: past this many in a day, new homes wait for review
import { needsReview } from "../_lib/moderation.js"; // the same "needs a person to look" rule the edit sheet uses
import { getContest, windows, isStaff, judgeOf } from "../_lib/contests.js";
import { homeKey } from "../_lib/homes.js";

const MAX_PHOTOS = 8;
const MAX_BYTES = 6 * 1024 * 1024; // the browser resizes photos first, so real uploads are far smaller

function sniff(bytes) {
  const b = new Uint8Array(bytes.slice(0, 12));
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: "jpg", type: "image/jpeg" };
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return { ext: "png", type: "image/png" };
  if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50)
    return { ext: "webp", type: "image/webp" };
  return null;
}

export async function onRequestPost({ request, env, waitUntil }) {
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  if (!sameOrigin(request)) return err(403, "Not allowed."); // L7: the same second lock every other signed-in write has (the cookie is SameSite=Lax too)
  if (formTooBig(request)) return err(413, "That is too much to send at once. Photos can add up to 24 MB: send fewer or smaller ones.");

  let form;
  try { form = await request.formData(); } catch { return err(400, "The form couldn't be read. Please try again."); }

  // Entering a contest needs a signed-in account (that replaces the "I am human" check)
  const contestSlug = clean(form.get("contest"), 60);
  // Every listing belongs to the signed-in account that adds it (this replaces the "I am human" check)
  let contest = null, cu = await getUser(request, env);
  if (!cu) return err(401, contestSlug ? "Please sign in to enter this contest." : "Please sign in to add your lights display.");
  if (contestSlug) {
    contest = await getContest(env, contestSlug);
    if (!contest || contest.status !== "live") return err(404, "This contest isn't available.");
    if (!windows(contest).entriesOpen) return err(400, "Entries for this contest are closed.");
    if (form.get("rules") !== "1") return err(400, "Please accept the official rules to enter.");
  }

  // A new home also passes the "I am human" check (sign-in alone does not stop a script that holds a session). Contest entries have their own page and no widget, so they are not asked.
  if (!contest && !(await verifyTurnstile(env, form.get("cf-turnstile-response"), ip))) return err(400, "Please finish the 'I am human' check, then try again.");

  // Throttles (functions/_lib/submitlimit.js): per account (the real limit) and per connection (a safety net that a shared network does not trip). A refusal says which limit and when it resets.
  if (contest) {
    // Contest entries are tied to a signed-in account, so a shared network (an event night, a school Wi-Fi) gets a higher limit
    const { n } = await env.DB.prepare("SELECT COUNT(*) AS n FROM submit_log WHERE ip = ? AND created_at > datetime('now','-1 hour')").bind(ip).first();
    if (n >= 60) return limitResponse({ limit: "connection", retry_after: 3600, error: `This network has sent ${n} entries in the last hour, which is its limit. It resets within an hour. Your answers are saved here, so try again then, or email ${CONTACT}.` });
  } else {
    const lim = await checkSubmitLimits(env, { ip, user: cu, kind: "home" });
    if (lim) return limitResponse(lim);
  }

  const biz = normName(clean(form.get("biz"), 80));
  const title = normName(clean(form.get("title"), 90)) || (contest ? biz : "");
  const city = clean(form.get("city"), 60);
  const descr = normText(clean(form.get("desc"), 1200)) || (contest ? `Entry in ${contest.name}` : "");
  const email = String(cu.email || "").toLowerCase(); // always the account email: it ties the listing to its owner
  const webRaw = clean(form.get("web"), 200);
  const kind = form.get("kind") === "installer" ? "installer" : "homeowner";
  const pro = kind === "installer";
  const web = pro ? webUrl(webRaw) : ""; // website, phone and service area belong to professional installers only
  const ph = pro ? phoneField(form.get("phone")) : { value: "" };
  if (ph.error) return err(400, ph.error);
  const phone = ph.value;
  const area = pro ? line(form.get("area"), 240) : "";
  const where = line(form.get("where"), 120);
  const street = normStreet(clean(form.get("street"), 120));
  const zip = normZip(clean(form.get("zip"), 12)) || clean(form.get("zip"), 10);
  // The one-line address is built from the parts (older cached forms still send a single "address" box)
  const address = street ? `${street}, ${city}, CA ${zip}` : clean(form.get("address"), 160);
  const season = contest ? contest.season : SEASONS[form.get("season")] ? form.get("season") : "christmas";

  if (!biz || !title || !descr) return err(400, "Fill in your name or business, display name and description.");
  if (!CITY[city]) return err(400, "Choose a city from the list.");
  if (street && !/^\d{5}$/.test(zip)) return err(400, "Enter the 5-digit ZIP code.");
  if (address.length < 5) return err(400, "Enter the street address of the house.");
  if (pro && !web && !phone) return err(400, "Installers: add a website or a phone number for quotes.");
  if (pro && !form.get("permission")) return err(400, "Confirm you have the homeowner's permission to show this address.");
  // M4: a home's street address is public, so the poster states that it is theirs (or that they have its owner's permission). Stored with the home. Contest entries have their own form and rules.
  if (!contest && !pro && !form.get("permission")) return err(400, "Confirm that this is your home, or that you have its owner's permission to show the address.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return err(400, "Enter an email address so the site owner can reach you.");
  if (pro && webRaw && !web) return err(400, "Enter a valid website address, like example.com.");

  if (contest) {
    const { n: mine } = await env.DB.prepare("SELECT COUNT(*) AS n FROM posts WHERE contest_id = ? AND user_id = ? AND status != 'declined'").bind(contest.id, cu.id).first();
    if (mine >= 5) return err(400, "You've reached the limit of 5 entries in this contest.");
    // Audit M9: the default rules say organizer staff and judges may not win, and that one home may enter once. Enforce both.
    if ((await isStaff(env, contest, cu)) || (await judgeOf(env, contest, cu))) return err(400, "Organizers, co-organizers and judges can't enter their own contest. This is in the official rules.");
    const key = homeKey(street || address), same = key ? (await env.DB.prepare("SELECT street, address FROM posts WHERE contest_id = ? AND status != 'declined'").bind(contest.id).all()).results.some((p) => homeKey(p.street || p.address) === key) : false;
    if (same) return err(400, "This address is already entered in this contest. One home may enter once.");
  }
  // Audit F-01: a normal home is compared with the homes already on the map or waiting (same house number, street and city; units ignored). The same person adding it twice is told it exists;
  // a different person's home at the same address is NOT blocked (a family and the installer who did their lights may both post it) but is held for review with a note naming the other post.
  let dupNote = "";
  if (!contest) {
    const key = homeKey(street || address), num = (/^\s*(\d{1,6})\s/.exec(street || address) || [])[1];
    if (num && !key.startsWith("x|")) {
      const rows = (await env.DB.prepare("SELECT id, status, street, address, user_id, contact_email FROM posts WHERE contest_id IS NULL AND status IN ('approved','pending') AND lower(city) = lower(?) AND (street LIKE ? OR address LIKE ?)").bind(city, num + " %", num + " %").all()).results.filter((p) => homeKey(p.street || p.address) === key);
      const mine = rows.find((p) => (p.user_id && p.user_id === cu.id) || String(p.contact_email || "").toLowerCase() === email);
      if (mine) return err(409, "You already added this home. Open Your profile, find it under Displays, and choose Edit to change it or add photos.");
      if (rows.length) dupNote = `same address as ${rows.length === 1 ? "another home" : rows.length + " other homes"} already listed or waiting (${rows.slice(0, 3).map((p) => p.id + ", " + p.status).join("; ")}): check it is not the same house before approving`;
    }
  }
  // Audit M8: an entry from another city is kept but never auto-approved (the organizer is told), so the "auto" setting cannot put an out-of-area home on the map by itself.
  const otherCity = !!contest && city !== contest.city;
  const autoApprove = !!contest && contest.approval === "auto" && !otherCity;
  const files = form.getAll("photos").filter((f) => f && typeof f === "object" && f.size > 0);
  if (contest && !files.length) return err(400, "Add at least one photo of your home.");
  if (files.length > MAX_PHOTOS) return err(400, `Send up to ${MAX_PHOTOS} photos.`);
  if (files.reduce((t, f) => t + f.size, 0) > MAX_TOTAL_BYTES) return err(400, "Those photos add up to more than 24 MB. Send fewer or smaller photos."); // F-06: a total cap, not only 6 MB each

  const id = newId();
  const keys = [];
  try {
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      if (f.size > MAX_BYTES) throw new Error("A photo is too large. Use photos under 6 MB.");
      const buf = await f.arrayBuffer();
      const kind = sniff(buf);
      if (!kind) throw new Error("Photos must be JPG, PNG or WebP.");
      { const sp = sizeProblem(buf); if (sp) throw new Error(sp); } // F-06: pixel size from the header bytes
      const key = `${autoApprove ? "p" : "pending"}/${id}/${i + 1}.${kind.ext}`;
      await env.PHOTOS.put(key, buf, { httpMetadata: { contentType: kind.type } });
      keys.push(key);
    }
  } catch (e) {
    await Promise.all(keys.map((k) => env.PHOTOS.delete(k)));
    return err(400, e.message || "A photo couldn't be saved.");
  }

  // The pin goes on the exact address; if it can't be found it falls back to the city center (the admin can fix it)
  let [lat, lng] = CITY[city];
  const geo = {}, pt = await geocodeAddress(address, city, [lat, lng], 30, fetch, geo); const located = !!pt; if (pt) [lat, lng] = pt; // geo.ambiguous: the Census found two places for this address (audit F-04)
  const county = await countyFor(env, city, lat, lng); // F-07: from the city table, no events scan

  // M2: what makes a new home wait for a person instead of going live (contest entries follow the organizer's own approval setting instead).
  //   "address": the pin could not be found (it would sit at the city center) or the street has no house number; "text": a word that needs a look in ANY free-text field, not only the name and description.
  const textBad = needsReview(biz, title, descr, street, address, where, area, form.get("lights_on"), form.get("radio"), form.get("installer_name"), form.get("installer_web"), webRaw);
  const holds = [];
  if (!contest) { if (!located || !/^\s*\d/.test(street || address)) holds.push("address"); if (textBad) holds.push("text"); if (geo.ambiguous) holds.push("ambiguous"); if (dupNote) holds.push("duplicate"); }
  const reviewNote = [geo.ambiguous && `the address matches more than one place (${geo.ambiguous}): check the pin`, dupNote].filter(Boolean).join("; ").slice(0, 480);

  // F-05: the visiting details are part of the INSERT (they used to be a second, silent UPDATE), so they cannot be lost on their own.
  const visit = ["drive", "walk", "both"].includes(form.get("visit")) ? form.get("visit") : "", parking = ["free", "street", "none"].includes(form.get("parking")) ? form.get("parking") : "";
  const lightsOn = line(form.get("lights_on"), 60), radio = normRadio(clean(form.get("radio"), 40)), accessible = form.get("accessible") ? 1 : 0;
  // Follow-up writes below are best effort (the home is already saved), but a failure is logged and written into the submission note so Admin sees it.
  const followNotes = [];
  const followUp = async (what, fn) => { try { await fn(); } catch (e) { followNotes.push(what); await logOp(env, "submit", `post ${id}: ${what} not saved: ${e && e.message}`); } };
  try {
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO posts (id,status,biz,title,city,county,lat,lng,web,phone,where_txt,descr,photos,contact_email,season,address,show_address,poster_type,street,state,zip,service_area,contest_id,category,user_id,entry_no,approved_at,address_consent_at,lights_on,visit,parking,accessible,radio)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,'CA',?,?,?,?,?,${contest ? "(SELECT COALESCE(MAX(entry_no),0)+1 FROM posts WHERE contest_id = ?)" : "NULL"},${autoApprove ? "datetime('now')" : "NULL"},${!contest && form.get("permission") ? "datetime('now')" : "NULL"},?,?,?,?,?)`
    ).bind(id, autoApprove ? "approved" : "pending", biz, title, city, county, lat, lng, web, phone, where, descr, JSON.stringify(keys), email, season, address, 1, kind, street, zip, area, contest ? contest.id : null, "", cu.id, ...(contest ? [contest.id] : []), lightsOn, visit, parking, accessible, radio),
    env.DB.prepare("INSERT INTO submit_log (ip) VALUES (?)").bind(ip),
    ...ipPruneStatements(env),
  ]);
  } catch (e) {
    // F-05: the photos went to R2 before this insert; a failed insert must not leave them behind with no post that owns them.
    await Promise.all(keys.map((k) => env.PHOTOS.delete(k).catch(() => {})));
    await logOp(env, "submit", `post ${id}: insert failed, ${keys.length} photo(s) removed from R2: ${e && e.message}`);
    return err(500, "We couldn't save your home just now. Nothing was posted. Please try again in a few minutes.");
  }

  if (reviewNote) await followUp("review note", () => env.DB.prepare("UPDATE posts SET review_note = ? WHERE id = ?").bind(reviewNote, id).run()); // column from migration 0289; the hold itself does not depend on it

  // "Is this your home?" from the map: remember which automatic listing this display claims (shown to Admin when reviewing)
  await followUp('"is this your home" link to the map listing', async () => {
    const claim = clean(form.get("claim"), 60);
    if (claim && !contest && (await env.DB.prepare("SELECT 1 FROM events WHERE id = ?").bind(claim).first())) await env.DB.prepare("UPDATE posts SET claim_event_id = ? WHERE id = ?").bind(claim, id).run();
  });
  // Installer profile: an installer's own post makes (or joins) their profile; a homeowner can name the company that installed their lights
  // M1: a homeowner can only LINK to a company that already has a public profile. A company nobody has listed yet gets a profile that stays hidden (status "pending", not on any public
  // page) until Admin switches it on, and never when the text trips the review words. The mail to a profile's contact is capped per profile (a few a day) so it cannot be used to send
  // someone else's words to a company over and over.
  const tellInstaller = async (inst, vars) => {
    if (!inst.email) return;
    const slow = await checkThrottle(env, [{ kind: "installer-listed", key: await hashKey(env, "inst", inst.id), max: 5, windowHours: 24, msg: "installer notice limit" }]);
    if (slow) return;
    const job = sendTemplate(env, "installer_listed", inst.email, vars).catch(() => {});
    if (waitUntil) waitUntil(job);
  };
  await followUp("installer link", async () => {
    if (pro) {
      // S-04: posting under the name of a company that already has a profile never changes that profile. The post is confirmed at once only when the poster owns
      // (or created) the profile; otherwise it shows as unverified until the profile's owner confirms it from the email we send them.
      const r = await findOrCreateInstaller(env, { name: biz, web, phone, area, email, trusted: true, status: textBad ? "pending" : "active" });
      if (r && r.owned) await env.DB.prepare("UPDATE posts SET installer_id = ?, installer_confirmed = 1 WHERE id = ?").bind(r.inst.id, id).run();
      else if (r) {
        const token = newId() + newId(), to = r.inst.owner_email || r.inst.email;
        await env.DB.prepare("UPDATE posts SET installer_id = ?, installer_confirmed = 0, installer_token = ? WHERE id = ?").bind(r.inst.id, token, id).run();
        if (to) await tellInstaller({ id: r.inst.id, email: to }, { title, biz: `Someone posting as ${r.inst.name}`, installer: r.inst.name, city, confirm: `https://socallights.app/api/installers/confirm?t=${token}` });
      }
    } else {
      const iname = normName(clean(form.get("installer_name"), 80)), iwebRaw = clean(form.get("installer_web"), 200);
      if (iname.length >= 2 && !needsReview(iname, iwebRaw)) {
        const found = await findOrCreateInstaller(env, { name: iname, web: iwebRaw ? webUrl(iwebRaw) || "" : "", status: "pending" }), inst = found && found.inst;
        if (inst) {
          const token = newId() + newId();
          await env.DB.prepare("UPDATE posts SET installer_id = ?, installer_confirmed = 0, installer_token = ? WHERE id = ?").bind(inst.id, token, id).run();
          // If we know how to reach the installer, ask them to confirm. The claim shows on the card right away when the profile is public.
          await tellInstaller(inst, { title, biz, installer: inst.name, city, confirm: `https://socallights.app/api/installers/confirm?t=${token}` });
        }
      }
    }
  });
  // Homes and installer displays go live right away; they can be unpublished from the admin. An address that could not be found, free text that trips the review words, or a busy day holds them for review.
  let published = !!contest && autoApprove;
  if (!contest) {
    try {
      const { n: today } = await env.DB.prepare("SELECT COUNT(*) AS n FROM posts WHERE contest_id IS NULL AND status = 'approved' AND created_at > datetime('now','-1 day')").first();
      if (today >= AUTO_HOMES_PER_DAY) holds.push("busy");
      if (followNotes.length) holds.push("followup"); // F-05: something did not save, so a person looks before it goes live (the note says what)
      if (!holds.length) { await approveEntry(env, { id, photos: JSON.stringify(keys) }); published = true; }
    } catch (e) { await logOp(env, "submit", `post ${id}: going live failed, it stays waiting for review: ${e && e.message}`); followNotes.push("could not go live automatically (it is waiting)"); }
  }
  // F-05: tell Admin what did not get saved, through the post's own note (shown in the review queue).
  if (followNotes.length) {
    const msg = ("Not saved at submit time: " + followNotes.join("; ")).slice(0, 300);
    try { await env.DB.prepare("UPDATE posts SET review_note = substr(trim(COALESCE(review_note, '') || ' ' || ?), 1, 600) WHERE id = ?").bind(msg, id).run(); } catch (e) { await logOp(env, "submit", `post ${id}: ${msg} (and the note failed too: ${e && e.message})`); }
  }
  // Manual approval: tell the organizer there is something waiting for them
  if (contest && !autoApprove && contest.contact_email) {
    const job = sendTemplate(env, "entry_new", contest.contact_email, { title, street, city, contest: contest.name, note: otherCity ? `This home is in ${city}, but the contest is for ${contest.city}. It was not approved automatically.` : "", link: `https://socallights.app/c/${contest.slug}/manage` }).catch(() => {});
    if (waitUntil) waitUntil(job);
  }
  // A receipt to the person who added a home (not for contest entries: the organizer's own flow covers those): "you're live" when it went on the map, "we got it" when it waits for review.
  // Skipped for an address on the do-not-contact list, and throttled (functions/_lib/receipt.js). The answer says whether one is on its way so the page can say so.
  let receipt = "";
  if (!contest) receipt = await sendReceipt(env, waitUntil, { id: published ? "home_live" : "home_received", to: email, vars: { name: title, city, map: `https://socallights.app/h/${id}`, link: "https://socallights.app/profile#displays" } });
  // "We received your entry": what happens next, the voting dates and where to edit or withdraw it (the Your home card on the contest page)
  if (contest && cu.email) {
    const job = sendTemplate(env, "entry_received", await mailAddress(env, cu.email), { name: title || biz, contest: contest.name, review: published ? "It is on the contest page and the map now." : otherCity ? `Your home is in ${city} and this contest is for ${contest.city}, so the organizer will decide whether it can be in. They review it before it goes on the map.` : "The organizer will review it before it goes on the map.", vote_start: fmtDate(contest.vote_start), vote_end: fmtDate(contest.vote_end), link: `https://socallights.app/c/${contest.slug}` }).catch(() => {});
    if (waitUntil) waitUntil(job);
  }
  await bump(env, contest ? "fn:contest-entry-done" : "fn:add-house-done");
  return json({ ok: true, id, status: published ? "published" : "pending", located, ...(holds.length ? { held: holds[0] } : {}), receipt: receipt === "queued" ? "queued" : "", email });
}
