// SoCal Lights Finder — public map app
import { CITY } from "/cities.js?v=20261213d";
import { IN_APP as NATIVE_IN_APP, nativeShare, syncReminder } from "/native.js?v=20261125a";
import { SEASONS, SEASON_KEYS, TYPE_SHORT, defaultSeason, seasonsFrom, seasonStarts, phaseFor } from "/seasons.js?v=20261115a";
import { STOCK } from "/stock.js?v=20261114a";
import { parseVideo } from "/video.js?v=20261115a";
import { isCityEvent, looksLikeLogoUrl, judgePicture } from "/photoguess.js?v=20261111x560"; // logo, banner and blurry pictures give way to the stock photo (city events may keep their logo)
import { SITE } from "/site-config.js?v=20261128a";
import "/norm-ui.js?v=20261102b";
import { me as authMe } from "/auth.js?v=20261116a";
import "/chrome.js?v=20261126a"; // the account circle opens the same menu as on every other page
import { fmtPhone, telHref } from "/norm.js?v=20261102b";
import { openRouteSheet, legs as routeLegs } from "/tour.js?v=20261217b";
import { MAPS, getMaps, setMaps, routeUrl, navAttr, mapsNow } from "/maps.js?v=20261121a";
import { contestImage } from "/contesticon.js?v=20261111a";
import { initBanner, updateBanner, regionKey, bannerHeight, topSponsors, sponsorCard, watchTopCards } from "/banner.js?v=20261128a";

/* ---------- constants & helpers ---------- */
// Day mode is the default; night mode uses a dark base map. The choice is remembered per device (set in index.html).
const MAP_STYLES = { light: "https://tiles.openfreemap.org/styles/liberty", dark: "/map-dark.json?v=20261031j" };
const theme = () => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");
// Pin and cluster colors: free events are green; ticketed events, clusters and the route take the season's accent
const SEASON_HEX = { light: { newyear: "#6d3fc0", valentines: "#b0123f", spring: "#c0306f", summer: "#1e63c4", halloween: "#e8590c", christmas: "#d1343f" },
  dark: { newyear: "#a98bf0", valentines: "#ff5c82", spring: "#f07cb2", summer: "#6fa8f2", halloween: "#ff8a3d", christmas: "#ff6b6b" } };
// Night-map halo colour behind the clusters, one per season (by day the halo uses the season's accent)
const NIGHT_GLOW = { christmas: "#ffa24a", halloween: "#ff8a3d", newyear: "#e8c36a", valentines: "#ff6f95", spring: "#ff9ccd", summer: "#6fb8ff" };
const glowHex = () => NIGHT_GLOW[state.season] || "#ffa24a";
function mapColors() {
  const t = theme(), dark = t === "dark";
  return { season: SEASON_HEX[t][state.season] || "#e8590c", free: dark ? "#3ddc97" : "#0f9d6b", fav: dark ? "#f5c461" : "#c98a06", inst: dark ? "#7fb6ee" : "#2f6fd0",
    ring: dark ? "#0b0d12" : "#ffffff", ink: dark ? "#f5f3ee" : "#14161b" };
}
const SOCAL = [[-121.5, 32.5], [-114.4, 35.85]]; // ten counties: west to Cambria (San Luis Obispo), east to the Colorado River (Imperial), north to Delano (Kern)
const COUNTIES = ["Los Angeles", "Orange", "Riverside", "San Bernardino", "San Diego", "Ventura", "Santa Barbara", "Imperial", "Kern", "San Luis Obispo"];
// Today in Southern California, as YYYY-MM-DD
const TODAY = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(new Date());
const NOW_SEASON = defaultSeason(TODAY);
const M = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmt = (d) => { const [, m, dd] = d.split("-").map(Number); return M[m - 1] + " " + dd; };
const isPhone = () => matchMedia("(max-width:700px)").matches;
const isShort = () => matchMedia("(max-height:500px)").matches; // a phone turned sideways: Filters is a centered sheet, not a pop-up under its button
// A phone turned sideways: the whole list panel scrolls as one, so the header moves away and the list gets the full height
const isLandShort = () => matchMedia("(min-width:701px) and (max-height:500px)").matches;
const scroller = () => (isLandShort() ? document.getElementById("panel") : document.getElementById("pbody"));
const cssVar = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const photoUrl = (k) => "/api/photo/" + k.split("/").map(encodeURIComponent).join("/");
function range(ev) {
  if (ev.s === ev.e) { const [y, m, d] = ev.s.split("-").map(Number); return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][new Date(y, m - 1, d).getDay()] + ", " + fmt(ev.s) + ", " + y; }
  const ys = ev.s.slice(0, 4), ye = ev.e.slice(0, 4);
  return fmt(ev.s) + (ys !== ye ? ", " + ys : "") + " – " + fmt(ev.e) + ", " + ye;
}
// Directions go to the venue's street address when we have one (Google resolves it to the right entrance),
// otherwise to the pin.
function destOf(ev) {
  const a = ev.a || "", v = ev.v || "";
  return !a ? ev.lat + "," + ev.lng : /^\d/.test(a) || a.includes("&") || !v || a.includes(v) ? a : v + ", " + a;
}
// Which maps app opens for directions: Apple Maps by default on iPhone/iPad, Google Maps elsewhere; the choice is remembered.
// The store apps add "SoCalLightsApp" to the browser string. Payments for tips and Featured placements are left out there (Apple and Google want in-app purchase for digital goods).
const IN_APP = NATIVE_IN_APP;
// Counts a tap on a tracked link or button: one number per kind per day on the server, no IP, cookie or account (see functions/api/visit.js).
const tick = (k) => { try { if (navigator.webdriver) return; const body = JSON.stringify({ k }); if (!(navigator.sendBeacon && navigator.sendBeacon("/api/visit", new Blob([body], { type: "application/json" })))) fetch("/api/visit", { method: "POST", headers: { "content-type": "application/json" }, body, keepalive: true }); } catch {} };
// Show a place on the map the way tapping its dot does: zoom to it and open its card on the map. The map library loads a moment after the list, so wait for it.
function showOnMap(k) {
  const it = findKey(k); if (!it) return false;
  const [lng, lat] = it.kind === "ev" ? [it.ev.lng, it.ev.lat] : [it.p.plng, it.p.plat], sn = it.kind === "ev" ? it.ev.sn : it.p.season;
  if (SEASONS[sn] && sn !== state.season) setSeason(sn);
  selectKey(k, "map");
  let tries = 0; const go = () => { if (map && mapReady) easeToPoint(lng, lat, 16.5); else if (tries++ < 60) setTimeout(go, 250); };
  go(); return true;
}
// The map library loads a moment after the list: a link that arrives with a place in it zooms there as soon as the map is ready
function zoomWhenReady(lng, lat, z) { let tries = 0; const go = () => { if (map && mapReady) easeToPoint(lng, lat, z); else if (tries++ < 60) setTimeout(go, 250); }; go(); }
document.addEventListener("click", (e) => {
  const a = e.target.closest && e.target.closest("a,[data-clk]"); if (!a) return;
  if (a.dataset.clk) return tick(a.dataset.clk);
  // "On map" links (/#m-<home id>) inside the app: the page is already open, so a hash change alone does nothing. Zoom to the home and open its card on the map.
  const dl = (a.getAttribute && a.getAttribute("href") || "").match(/^\/#m-(.+)$/);
  if (dl && location.pathname === "/" && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
    let id = dl[1]; try { id = decodeURIComponent(id); } catch {}
    if (showOnMap("i:" + id)) { e.preventDefault(); try { history.replaceState(null, "", "/#m-" + dl[1]); } catch {} return; }
  }
  if (a.matches('.mrow[href="/feature"]')) return tick("click:promote");
  if (a.matches(".shopcard")) return tick("click:shop");
  if (a.matches(".actionbar a.btn.go, a.legbtn")) return tick("click:route");
  if (a.matches('.actionbar a.abtn[aria-label="Event info"]')) { let h = a.getAttribute("href") || ""; try { h = decodeURIComponent(h); } catch {} return tick(/\/\/(?:[\w-]+\.)*(?:eventbrite|ticketmaster|fever|feverup)\.[a-z]{2,}(?:[/?#:]|$)/i.test(h) ? "click:ticket" : "click:event-link"); }
}, true);
if (IN_APP) document.documentElement.classList.add("in-app");
const IS_IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
let mapsApp = getMaps();
function setMapsApp(v) { if (!MAPS[v]) return; mapsApp = v; setMaps(v); renderPanel(); }
document.addEventListener("maps-changed", (e) => { if (e.detail && e.detail !== mapsApp) { mapsApp = e.detail; if (state.detail || state.tab === "plan") renderPanel(); } });
// stops: destination strings in order (last = final destination); origin: "" means "start from where I am"
function navUrl(stops, origin) { return routeUrl(mapsApp, stops, origin); }
function dirUrl(ev) { return navUrl([destOf(ev)], ""); }
function mapsPicker() { return mapsNow(mapsApp); }
// "Event info" links: add a text fragment (#:~:text=) so Safari/Chrome/Edge scroll to and highlight the event's name
// on pages that list many events. If the name isn't on the page, the page simply opens at the top.
function infoUrl(u, name, city = "") {
  const enc = (s) => encodeURIComponent(s).replace(/-/g, "%2D");
  const full = name.replace(/\s+/g, " ").trim();
  // a shorter, distinctive version: drop "The", ordinals like "128th", years, and anything after " at " / " – " / ":" / " ("
  // For "X at Y" names the venue part (Y) is the distinctive one; otherwise keep the main title.
  const base = full.replace(/^the\s+/i, "").replace(/\b\d+(st|nd|rd|th)\s+(annual\s+)?/i, "").replace(/\s*\b20\d\d\b/g, "");
  const at = base.split(/\s+(?:at|@)\s+/i);
  const short = (at.length > 1 ? at[at.length - 1] : base).split(/\s+[–—-]\s+|:\s+|\s+\(/)[0].trim();
  // pages rarely repeat our full name word for word ("Belquest Drive Christmas Lights" is "22981 Belquest Drive" on the page), so also try the name
  // without its generic closing words (Christmas Lights, Tree Lighting, Festival...). The browser scrolls to the first one it finds.
  const GENERIC = /^(christmas|holiday|holidays|lights?|lighting|light|display|displays|tree|festival|parade|celebration|ceremony|event|walk|show|village|market|nights?|home|homes|annual|winter|wonderland|magic|spectacular|season|seasonal|&|and|the|of|at|in)$/i;
  const words = short.split(/\s+/); while (words.length > 2 && GENERIC.test(words[words.length - 1])) words.pop();
  const core = words.join(" ").trim();
  const parts = [full];
  // pages often drop the city from the title ("Lake Forest Tree Lighting Ceremony" is "Tree Lighting Ceremony" on the Lake Forest calendar)
  const noCity = city && full.toLowerCase().startsWith(city.toLowerCase() + " ") ? full.slice(city.length).replace(/^[\s:–—-]+/, "") : "";
  for (const t of [noCity, short, core]) if (t && t.length >= (t === core ? 12 : 6) && !parts.some((x) => x.toLowerCase() === t.toLowerCase())) parts.push(t);
  const frag = ":~:" + parts.map((t) => "text=" + enc(t)).join("&");
  return u.includes("#") ? u + frag : u + "#" + frag;
}
function safeUrl(u) { try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : ""; } catch { return ""; } }
const miles = (a, b) => { const R = 3958.8, r = (x) => x * Math.PI / 180, dLa = r(b.lat - a.lat), dLo = r(b.lng - a.lng); const h = Math.sin(dLa / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
// " · 3.2 mi away" from the user's own location, once the browser has shared it (blank until then)
const away = (o) => { if (!state.me || o.lat == null || o.lng == null) return ""; const d = miles(state.me, o); return ` · ${d < 10 ? d.toFixed(1) : Math.round(d)} mi away`; };
// the short "3.5 mi" tag that sits left of the share and heart icons on cards
const awayTag = (o) => { const a = away(o); return a ? `<span class="away">${a.replace(" · ", "").replace(" away", "")}</span>` : ""; };

const awayShort = (o) => { const a = away(o); return a ? a.replace(" · ", "").replace(" away", "") : ""; };
const CAL_ICON = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/></svg>`;
// "Add to calendar": a Google Calendar link when Google Maps is the chosen maps app, otherwise a calendar file (.ics) that Apple Calendar and Outlook open
const ymd = (s) => s.replace(/-/g, "");
const nextDay = (s) => { const d = new Date(s + "T12:00:00"); d.setDate(d.getDate() + 1); return d.toISOString().slice(0, 10); };
function timeRange(ev) {
  if (ev.s !== ev.e) return null;
  const str = String(hoursOf(ev) || ev.h || "");
  const to24 = (h, mi, ap) => { h = +h % 12; if (/p/i.test(ap)) h += 12; return h * 60 + (+mi || 0); };
  const f = (x) => String(Math.floor(x / 60)).padStart(2, "0") + String(x % 60).padStart(2, "0") + "00";
  const m = str.match(/^\D{0,12}?(\d{1,2})(?::(\d{2}))?\s*([ap])?\.?m?\.?\s*(?:–|-|—|to)\s*(\d{1,2})(?::(\d{2}))?\s*([ap])\.?m\.?/i);
  if (m) {
    const endAp = m[6], startAp = m[3] || endAp;
    let s = to24(m[1], m[2], startAp), e = to24(m[4], m[5], endAp);
    if (!m[3] && s >= e) s -= 12 * 60;
    if (s < 0 || e === s) return null;
    return e < s ? [f(s), f(e), 1] : [f(s), f(e)]; // 3rd value 1: ends next day
  }
  // start time only: 2 hours, capped at midnight
  const m2 = str.match(/^\D{0,12}?(\d{1,2})(?::(\d{2}))?\s*([ap])\.?m\b/i);
  if (!m2 || +m2[1] > 12) return null;
  const st = to24(m2[1], m2[2], m2[3]);
  return [f(st), f(Math.min(st + 120, 1439))];
}
function calParts(ev) {
  const tr = timeRange(ev), desc = [hoursOf(ev) || "", ev.u || "", "Found on SoCal Lights: " + location.origin + "/#e-" + ev.id].filter(Boolean).join("\n");
  return { tr, desc, loc: [ev.v, ev.a].filter(Boolean).join(", ") };
}
function addToCalendar(id) {
  const ev = E.find((x) => x.id === id); if (!ev) return;
  // the event's link goes in the calendar note, and it comes with the details: wait for them if they have not arrived (offline: add it without the link)
  if (!hasDetail(ev)) { loadDetail(ev).catch(() => {}).then(() => calendarFor(ev)); return; }
  calendarFor(ev);
}
function calendarFor(ev) {
  const { tr, desc, loc } = calParts(ev);
  if (mapsApp === "google") {
    const dates = tr ? `${ymd(ev.s)}T${tr[0]}/${ymd(tr[2] ? nextDay(ev.e) : ev.e)}T${tr[1]}` : `${ymd(ev.s)}/${ymd(nextDay(ev.e))}`;
    window.open("https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent(ev.n) + "&dates=" + dates + "&details=" + encodeURIComponent(desc) + "&location=" + encodeURIComponent(loc), "_blank", "noopener");
    return;
  }
  const esc2 = (s) => String(s).replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
  const when = tr ? `DTSTART:${ymd(ev.s)}T${tr[0]}\r\nDTEND:${ymd(tr[2] ? nextDay(ev.e) : ev.e)}T${tr[1]}` : `DTSTART;VALUE=DATE:${ymd(ev.s)}\r\nDTEND;VALUE=DATE:${ymd(nextDay(ev.e))}`;
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//SoCal Lights//EN", "BEGIN:VEVENT", "UID:" + ev.id + "@socallights.app", "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z", when, "SUMMARY:" + esc2(ev.n), "LOCATION:" + esc2(loc), "DESCRIPTION:" + esc2(desc), "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })); a.download = ev.id + ".ics"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast("Calendar file ready");
}
// one-line "report a problem" link on details pages: opens an email with the event already named
const citySlug = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
// A home the sweeps found on a public contest or tour page (not a contest itself): its owner can claim it by posting their own
const isSweepHome = (ev) => /view from the street/i.test(ev.v || "") && !String(ev.id).startsWith("c-");
const reportLink = (name, key, city, rm) => `<p class="reportline">${city ? `<a href="/in/${citySlug(city)}">More in ${esc(city)}</a> · ` : ""}${key.startsWith("e-") && !key.startsWith("e-u-") && !key.startsWith("e-c-") ? `<a href="/claim?event=${encodeURIComponent(key.slice(2))}">Is this your event? Claim it</a> · ` : ""}<a data-report="${esc(key)}|${esc(name)}" href="mailto:info@socallights.app?subject=${encodeURIComponent("Correction: " + name)}&body=${encodeURIComponent("About: " + name + "\n" + location.origin + "/#" + key + "\n\nWhat is wrong or missing?\n\n")}">Report or hide this listing</a>${rm ? ` · <a class="removehome" href="/remove-home?ref=${encodeURIComponent(key.replace(/^e-/, ""))}&name=${encodeURIComponent(String(name).slice(0, 80))}">Not your listing? Remove my home</a>` : ""}</p>`;

// "Something wrong? Tell us": a short form instead of an email app; falls back to the email link if scripts are off
document.addEventListener("click", (e) => {
  const a = e.target.closest("a[data-report]"); if (!a) return; e.preventDefault();
  const [ref, ...rest] = a.dataset.report.split("|"), name = rest.join("|");
  const o = document.createElement("div"); o.className = "rptscrim";
  o.innerHTML = `<form class="rptdlg" role="dialog" aria-modal="true" aria-label="Report or hide this listing"><h3>Report or hide</h3><p>${esc(name)}</p><fieldset class="rptwhy"><legend>What is the problem?</legend><label><input type="radio" name="why" value="objectionable"> Offensive, unsafe or inappropriate photo or text</label><label><input type="radio" name="why" value="fake"> Not a real event or home</label><label><input type="radio" name="why" value="wrong" checked> Wrong information (date, place, price, closed)</label><label><input type="radio" name="why" value="other"> Something else</label></fieldset><label>Details <span>(optional)</span><textarea name="m" rows="3" maxlength="600" placeholder="e.g. The date has changed, the pin is on the wrong street."></textarea></label><label>Your email, if you want a reply <span>(optional)</span><input name="c" type="email" maxlength="120" autocomplete="email"></label><p class="rpterr" role="alert" hidden></p><p class="rptnote">We review reports of objectionable content within 24 hours and remove what breaks the Terms.</p><div class="rptrow"><button class="rptgo" type="submit">Send report</button><button class="rpthide" type="button">Hide for me</button><button class="rptx" type="button">Cancel</button></div></form>`;
  document.body.appendChild(o); const f = o.querySelector("form"); f.why[2].focus();
  o.querySelector(".rpthide").onclick = () => { HIDDEN.add(ref); saveHidden(); E = keepShown(E, "e-"); SHOW = keepShown(SHOW, "h-"); o.remove(); state.detail = null; state.sel = null; applyFilters(); toast("Hidden for you. Bring hidden items back from the ⋯ menu."); };
  const close = () => o.remove(); o.onclick = (ev) => { if (ev.target === o) close(); }; o.querySelector(".rptx").onclick = close;
  f.onsubmit = async (ev) => { ev.preventDefault(); const er = o.querySelector(".rpterr"); er.hidden = true;
    const r = await fetch("/api/report", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ref, name, reason: f.why.value, message: f.m.value, contact: f.c.value }) }).catch(() => null), j = r ? await r.json().catch(() => ({})) : {};
    if (!r || !r.ok) { er.textContent = (j && j.error) || "That didn't send. Try again."; er.hidden = false; return; }
    close(); toast(f.why.value === "objectionable" ? "Thanks. We review these within 24 hours." : "Thanks. We'll look into it."); };
});

/* ---------- state ---------- */
let E = [], SHOW = [], CONFIG = {};
// "Hide this for me" (Apple 1.2 user-generated content): the person's own list of items they never want to see again, kept on this device. Events are "e-<id>", homes "h-<id>".
let HIDDEN = new Set(); try { HIDDEN = new Set(JSON.parse(localStorage.getItem("socal-hidden") || "[]").filter((k) => typeof k === "string").slice(0, 500)); } catch {}
const keepShown = (arr, pre) => (HIDDEN.size ? arr.filter((x) => !HIDDEN.has(pre + x.id)) : arr);
const saveHidden = () => { try { localStorage.setItem("socal-hidden", JSON.stringify([...HIDDEN].slice(-500))); } catch {} };
const state = { vis: new Set(), season: defaultSeason(TODAY), all: false, q: "", date: "", weekend: false, city: "", radius: 10, counties: new Set(), cost: "all", type: "", conf: false, layers: { events: true, inst: true }, tab: "events", sort: "near", shopCat: 0, shopSeason: "", inView: true, sel: null, hot: null, detail: null, start: "me", me: null, meErr: "" };
let favs = new Set(); try { favs = new Set(JSON.parse(localStorage.getItem("socal-favs") || "[]")); } catch {}
// Inside the app, saving an event sets a reminder for its first day and un-saving removes it (no-op in a browser or until the app build has the plugin; see native.js)
const remind = (id, on) => { if (NATIVE_IN_APP && !String(id).startsWith("h:")) { const ev = E.find((e) => e.id === id); if (ev) syncReminder(ev, on); } };
const hfav = (p) => "h:" + p.id; // houses are starred as "h:<id>"; events by their plain id
const saveFavs = () => { try { localStorage.setItem("socal-favs", JSON.stringify([...favs])); } catch {} };

// The list as it arrives, made safe to show: a price that only says what it cost "in past years" is not a confirmed free event (F17), and an http:// photo address is upgraded to https:// so no browser blocks it as mixed content (F15)
function tidyEvents(list) {
  if (Array.isArray(list)) list.forEach((e) => { if (e.free && /past years/i.test(e.p || "")) e.free = false; if (typeof e.img === "string" && /^http:\/\//i.test(e.img)) e.img = "https://" + e.img.slice(7); });
  return list;
}
// "Tonight" and "This weekend" use the event's date range only. An Expected event whose range covers the day stays in (it still carries its Expected tag); hours that say "check site" no longer hide it
const CITY_OPTS = { ...CITY };
const nearCity = (lat, lng) => { if (!state.city) return true; const c = CITY_OPTS[state.city]; return !c || miles({ lat, lng }, { lat: c[0], lng: c[1] }) <= state.radius; };
// Search text: lowercase, with street words shortened the same way on both sides, so "22 Tuberose Street" finds "22 Tuberose St, Ladera Ranch"
const SUFFIX = { street: "st", avenue: "ave", drive: "dr", road: "rd", lane: "ln", court: "ct", circle: "cir", place: "pl", boulevard: "blvd", terrace: "ter", parkway: "pkwy", highway: "hwy", north: "n", south: "s", east: "e", west: "w" };
const hay = (t) => String(t || "").toLowerCase().replace(/[.,#()]/g, " ").replace(/\b[a-z]+\b/g, (w) => SUFFIX[w] || w).replace(/\s+/g, " ");
function evMatch(ev) {
  if (!state.all && (ev.sn || "christmas") !== state.season) return false;
  if (ev.e < TODAY) return false; // past events drop off automatically
  if (state.q && !hay(ev.n + " " + ev.city + " " + ev.c + " " + (ev.a || "")).includes(hay(state.q))) return false;
  if (state.counties.size && !state.counties.has(ev.c)) return false;
  if (!nearCity(ev.lat, ev.lng)) return false;
  if (state.cost === "free" && !ev.free) return false;
  if (state.cost === "paid" && ev.free) return false;
  if (state.vis.size) return false; // visiting filters are about posted homes only
  if (state.type === "pro") return false; // "Professionally installed" is about posted homes only; events carry no installer
  if (state.type === "contest" ? !isContest(ev) : state.type === "posada" ? !isPosada(ev) : state.type === "house" ? !isHome(ev) : state.type && ev.t !== state.type) return false;
  if (state.conf && ev.st !== "c") return false;
  if (state.date && (state.date < ev.s || state.date > ev.e)) return false;
  if (state.weekend) { const [a, b] = weekendRange(); if (ev.e < a || ev.s > b) return false; }
  return true;
}
// "Contests" is not a stored type: it picks every event whose name or description is a contest or competition (decorating, costume, parade entries...).
const CONTEST_RE = /\b(contests?|competitions?)\b/i;
// a "home display" for filtering: a drive-by event or a contest-home listing, the same thing an owner-submitted house is
const isHome = (ev) => ev.t === "drive" || String(ev.id).startsWith("hcontest-");
// this weekend: Saturday and Sunday, or what is left of it if it is already Saturday or Sunday
function weekendRange() {
  const [y, m, d] = TODAY.split("-").map(Number), dt = new Date(y, m - 1, d), wd = dt.getDay(), f = (x) => x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0");
  if (wd === 0) return [TODAY, TODAY];
  const sat = new Date(y, m - 1, d + (wd === 6 ? 0 : 6 - wd)), sun = new Date(sat.getFullYear(), sat.getMonth(), sat.getDate() + 1);
  return [f(sat), f(sun)];
}
// The list has no blurb: the server marks an event whose blurb names a contest or competition with ct: 1 (same pattern); a full object is tested here
const isContest = (ev) => ev._ct ?? (ev._ct = !!ev.ct || CONTEST_RE.test(ev.n + " " + (ev.b || "")));
// "Posadas" is not a stored type either: every event whose name or description says posada (the list carries ps: 1 for the description).
const isPosada = (ev) => ev._ps ?? (ev._ps = !!ev.ps || /\bposadas?\b/i.test(ev.n + " " + (ev.b || "")));
// Home displays have no dates or ticket prices, so the date, cost and confirmed filters pass them (they only narrow events);
// a Type other than "Homes" leaves them out.
function instMatch(p) {
  if (!state.all && (p.season || "christmas") !== state.season) return false;
  if (state.type && state.type !== "house" && state.type !== "pro") return false;
  if (state.type === "pro" && !(p.kind === "installer" || p.inst)) return false;
  if (state.vis.has("drive") && !["drive", "both"].includes(p.visit)) return false;
  if (state.vis.has("walk") && !["walk", "both"].includes(p.visit)) return false;
  if (state.vis.has("free") && p.parking !== "free") return false;
  if (state.vis.has("acc") && !p.acc) return false; // installed by a company, or posted by one
  if (state.cost === "paid") return false;
  if (state.q && !hay(p.biz + " " + p.title + " " + p.city + " " + p.desc + " " + (p.address || "")).includes(hay(state.q))) return false;
  if (state.counties.size && !state.counties.has(p.county)) return false;
  if (!nearCity(p.lat, p.lng)) return false;
  return true;
}
// Houses with a street address sit exactly on it; older posts without one are placed at city level, spread so pins don't stack
// F14: a home with no name was titled "Home at <street>" when it was posted; the list shows the city instead of putting a street address in a heading
const homeTitleOf = (t, city) => (/^home at \d/i.test(String(t || "")) && city ? "Home in " + city : t);
function placeHouses() {
  SHOW.forEach((p) => { p.title = homeTitleOf(p.title, p.city); });
  const byCity = {};
  SHOW.forEach((p) => { (byCity[p.city] || (byCity[p.city] = [])).push(p); });
  Object.values(byCity).forEach((list) => list.filter((p) => !p.address).forEach((p, i) => {
    const a = i * 2.4, r = i ? 0.006 * Math.sqrt(i) : 0;
    p.plat = p.lat + r * Math.sin(a); p.plng = p.lng + r * Math.cos(a);
  }));
  SHOW.filter((p) => p.address).forEach((p) => { p.plat = p.lat; p.plng = p.lng; }); // pinned on the street address
}

/* ---------- map ---------- */
// The map library (self-hosted, same origin) is requested after the list has been drawn, so the first paint never waits for it.
// Everything below that touches `map` runs only once the library is in (mapReady) or checks `map` first; the list works without it.
let map = null, geo = null;
const SOCIAL_BROWSER = /FBAN|FBAV|FB_IAB|Instagram|Snapchat|MicroMessenger|Line\/|TikTok|musical_ly/i.test(navigator.userAgent || "");
const flyToMe = () => { if (map && state.me) map.easeTo({ center: [state.me.lng, state.me.lat], zoom: Math.max(map.getZoom(), 15), duration: 800 }); };
let tracking = false, firstFix = false, listAt = 0; // live location: the button follows you while it is on (tap again, or drag the map, to stop following)
document.addEventListener("click", (ev) => { const b = ev.target && ev.target.closest && ev.target.closest(".maplibregl-ctrl-geolocate"); if (b && state.me && !tracking) flyToMe(); }, true); // a tap with a known position moves the map right away (when it is not already following you)
function startMap() {
  if (map || !window.maplibregl) return;
  map = new maplibregl.Map({ container: "map", style: MAP_STYLES[theme()], bounds: SOCAL, fitBoundsOptions: { padding: 40 }, attributionControl: { compact: true, customAttribution: "\u00a9 " + new Date().getFullYear() + " Forza-TEK" }, dragRotate: false, pitchWithRotate: false, clickTolerance: 10 }); // clickTolerance: a tap with a little finger wobble still counts as a tap
  map.touchZoomRotate.disableRotation();
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
  // The locate button waited only 6 s for a fix and then failed silently, which is what some phones (slow network fixes, in-app browsers) showed: it looked like the button did nothing.
  // Now it waits longer, flies to a position we already know at once, and says what went wrong.
  // Live location: while the button is on, the browser keeps sending your position (GPS) and the blue dot, its accuracy ring and a direction arrow move with you; the map follows until you drag it. Nothing leaves the phone.
  geo = new maplibregl.GeolocateControl({ positionOptions: { enableHighAccuracy: true, timeout: 20000, maximumAge: 5000 }, trackUserLocation: true, showUserLocation: true, showAccuracyCircle: true, showUserHeading: true, fitBoundsOptions: { maxZoom: 16 } });
  map.addControl(geo, "top-right");
  geo.on("error", (e) => {
    if (state.me) { flyToMe(); return; } // we already know where you are (read when you allowed it)
    const c = e && e.code;
    const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent || ""), android = /Android/i.test(navigator.userAgent || "");
    const blocked = SOCIAL_BROWSER ? "This app's built-in browser blocks location. Open socallights.app in Safari or Chrome."
      : ios ? "Location is off for this site. On your iPhone: Settings > Privacy & Security > Location Services > Safari Websites (or your browser) > While Using the App. Then reload this page."
      : android ? "Location is off for this site. Tap the lock icon in the address bar > Permissions > Location > Allow. Also make sure Location is on in your phone's quick settings. Then tap the button again."
      : "Location is blocked for this site. Allow it in your browser's site settings, then tap the button again.";
    toast(c === 1 ? blocked : c === 3 ? "Still looking for your location. Tap the button again in a moment." : "Couldn't find your location right now. Check that Location is on for your phone.", false, c === 1 ? 12000 : 5000);
  });
  // The control only zooms to the (often wide) accuracy circle; fly in close on the user instead
  geo.on("trackuserlocationstart", () => { tracking = true; firstFix = true; });
  geo.on("trackuserlocationend", () => { tracking = false; firstFix = false; });
  geo.on("geolocate", (e) => {
    const wel = document.getElementById("welcome"); if (wel) wel.remove();
    state.me = { lat: e.coords.latitude, lng: e.coords.longitude, acc: e.coords.accuracy, heading: Number.isFinite(e.coords.heading) ? e.coords.heading : null }; state.meErr = "";
    if (firstFix) { firstFix = false; map.easeTo({ center: [e.coords.longitude, e.coords.latitude], zoom: Math.max(map.getZoom(), 15), duration: 800 }, { geolocateSource: true }); } // geolocateSource: tells the control this move is its own, so it keeps following // the control only zooms to the (often wide) accuracy circle; fly in close on the first fix
    if (Date.now() - listAt > 30000) { listAt = Date.now(); scheduleList(); } // distances and the nearest sort refresh every 30 s, not on every GPS tick
  });
  map.on("style.load", initLayers);
  map.on("load", initLayers); map.once("load", () => { if (pendingNear) zoomNear(); }); // location can arrive before the map exists
  // Tile server unreachable: say so (the pins and the list still work) instead of leaving a blank white map; the note goes away when tiles arrive
  map.on("error", (e) => { if (e && e.sourceId && navigator.onLine !== false) mapNote("maptiles", "Map tiles are unavailable right now. The list still works."); });
  map.on("sourcedata", (e) => { if (e && e.isSourceLoaded && e.sourceId) mapNote("maptiles", ""); });
}
// Small status notes over the map. They never take touches (pointer-events:none), so panning and pinching stay free under them.
function mapNote(id, text) {
  let n = document.getElementById(id);
  if (!text) { if (n) n.remove(); return; }
  if (!n) { n = document.createElement("div"); n.id = id; n.className = "mapnote"; n.setAttribute("role", "status"); document.body.appendChild(n); }
  if (n.textContent !== text) n.textContent = text;
}
// Offline: the map and places come from the saved copy; say so, and refresh the data when the connection returns
function offlineNote() { mapNote("offnote", navigator.onLine === false ? "You're offline. Showing saved places; photos, directions and updates need a connection." : ""); }
addEventListener("offline", offlineNote); addEventListener("online", () => { offlineNote(); if (typeof refreshData === "function") refreshData(); }); offlineNote();
const MAPLIB = "/vendor/maplibre-gl-4.7.1";
function loadMapLib() {
  if (map) return;
  if (window.maplibregl) return startMap();
  const css = new Promise((ok) => { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = MAPLIB + ".css"; l.onload = l.onerror = ok; document.head.insertBefore(l, document.querySelector('link[href^="/styles.css"]')); }); // before our own stylesheet, as it always was: our rules for the map buttons must win
  const js = new Promise((ok, no) => { const sc = document.createElement("script"); sc.src = MAPLIB + ".js"; sc.async = true; sc.onload = ok; sc.onerror = no; document.head.appendChild(sc); });
  Promise.all([css, js]).then(startMap).catch(() => { const m = $("#map"); if (m) m.innerHTML = '<p class="maperr" role="status">The map could not load. The list of places still works.</p>'; });
}

function padding() {
  const ph = isPhone();
  return { top: ph ? 128 : 100, left: 24, right: ph ? 24 : panelW() + 48, bottom: ph ? peekH() + 16 : 24 }; // phones: centre things in the map above the collapsed list, even while the sheet is open
}
// On phones the list covers the map when expanded, so "in map view" means the map above the collapsed sheet.
function mapArea() { const p = padding(); if (isPhone()) p.bottom = peekH() + 16; return { x0: p.left - 24, y0: p.top - 10, x1: innerWidth - p.right + 24, y1: innerHeight - p.bottom + 16 }; }
function fitSoCal(animate) { if (!map) return; map.fitBounds(SOCAL, { padding: padding(), duration: animate ? 600 : 0 }); }
function easeToPoint(lng, lat, minZoom = 12) { if (!map) return; map.easeTo({ center: [lng, lat], zoom: Math.max(map.getZoom(), minZoom), padding: padding(), duration: 600 }); }

let mapReady = false;
// Add our layers as soon as the base style is parsed ("style.load"), not on "load",
// which waits for every base-map tile and can stall on a slow or failed tile request.
// Switching day/night swaps the base style, which drops our layers; "style.load" then adds them back.
const catColor = (C) => ["match", ["get", "cat"], "free", C.free, "paid", C.season, "fav", C.fav, "inst", C.inst, C.season];
function initLayers() {
  if (map.getSource("pts")) return;
  const C = mapColors();
  map.addSource("pts", { type: "geojson", data: fc([]), cluster: true, clusterMaxZoom: 11, clusterRadius: 44 });
  map.addSource("hl", { type: "geojson", data: fc([]) });
  map.addSource("route", { type: "geojson", data: fc([]) });
  map.addSource("stops", { type: "geojson", data: fc([]) });
  if (theme() === "dark") { // night glow: a warm, blurred halo behind each cluster and a faint one behind single places (under the real circles)
    map.addLayer({ id: "clusters-glow", type: "circle", source: "pts", filter: ["has", "point_count"], paint: { "circle-color": glowHex(), "circle-opacity": 0.65, "circle-blur": 0.9, "circle-radius": ["step", ["get", "point_count"], 38, 8, 48, 20, 60] } });
    map.addLayer({ id: "pt-glow", type: "circle", source: "pts", filter: ["all", ["!", ["has", "point_count"]], ["!=", ["get", "feat"], 1]], paint: { "circle-color": glowHex(), "circle-opacity": 0.4, "circle-blur": 1, "circle-radius": 20 } });  } else { // by day: a soft halo in the season's colour lifts the clusters off the pale map
    map.addLayer({ id: "clusters-glow", type: "circle", source: "pts", filter: ["has", "point_count"], paint: { "circle-color": C.season, "circle-opacity": 0.34, "circle-blur": 0.9, "circle-radius": ["step", ["get", "point_count"], 34, 8, 42, 20, 52] } });
  }
  map.addLayer({ id: "clusters", type: "circle", source: "pts", filter: ["has", "point_count"],
    paint: { "circle-color": C.season, "circle-opacity": 0.92, "circle-radius": ["step", ["get", "point_count"], 16, 8, 20, 20, 25], "circle-stroke-width": 1, "circle-stroke-color": C.ring } });
  map.addLayer({ id: "cluster-count", type: "symbol", source: "pts", filter: ["has", "point_count"],
    layout: { "text-field": ["get", "point_count_abbreviated"], "text-font": ["Noto Sans Bold"], "text-size": 13 }, paint: { "text-color": "#ffffff" } });
  map.addLayer({ id: "pt", type: "circle", source: "pts", filter: ["all", ["!", ["has", "point_count"]], ["!=", ["get", "feat"], 1]], // paid (featured) pins are drawn as pulsing gold badges by drawFeatured, never as a plain dot
    paint: { "circle-color": catColor(C),
      "circle-radius": ["case", ["==", ["get", "feat"], 1], 10, ["==", ["get", "cat"], "inst"], 8, ["==", ["get", "cat"], "fav"], 8, 7],
      "circle-stroke-width": 1, "circle-stroke-color": ["case", ["==", ["get", "feat"], 1], C.fav, C.ring] } });
  map.addLayer({ id: "route-line", type: "line", source: "route", paint: { "line-color": C.fav, "line-width": 4, "line-dasharray": [1.5, 1.5] } });
  map.addLayer({ id: "stops", type: "circle", source: "stops", paint: { "circle-color": C.fav, "circle-radius": 12, "circle-stroke-width": 1, "circle-stroke-color": C.ring } });
  map.addLayer({ id: "stops-num", type: "symbol", source: "stops", layout: { "text-field": ["get", "num"], "text-font": ["Noto Sans Bold"], "text-size": 12, "text-allow-overlap": true }, paint: { "text-color": "#ffffff" } });
  map.addLayer({ id: "hl", type: "circle", source: "hl", paint: { "circle-color": catColor(C), "circle-radius": 11, "circle-stroke-width": 1, "circle-stroke-color": C.ring } });
  map.addLayer({ id: "hl-label", type: "symbol", source: "hl",
    layout: { "text-field": ["get", "label"], "text-font": ["Noto Sans Bold"], "text-size": 13, "text-anchor": "left", "text-offset": [1.2, 0], "text-allow-overlap": true, "text-max-width": 16 },
    paint: { "text-color": C.ink, "text-halo-color": C.ring, "text-halo-width": 2.2 } });
  if (mapReady) { drawMap(); return; } // base style swapped (day/night): layers are back, nothing else to set up

  // A finger is bigger than a pin: look for places in a box around the tap and take the nearest (cluster circles too)
  const tapBox = (pt) => { const r = CAN_HOVER ? 6 : 20; return [[pt.x - r, pt.y - r], [pt.x + r, pt.y + r]]; };
  const nearest = (fs, pt) => fs.map((f) => { const q = map.project(f.geometry.coordinates); return { f, d: Math.hypot(q.x - pt.x, q.y - pt.y) }; }).sort((a, b) => a.d - b.d)[0];
  map.on("click", async (e) => {
    const box = tapBox(e.point), pin = nearest(map.queryRenderedFeatures(box, { layers: ["pt", "stops"] }), e.point), cl = nearest(map.queryRenderedFeatures(box, { layers: ["clusters"] }), e.point);
    if (pin && (!cl || pin.d <= cl.d)) { state.hot = null; selectKey(pin.f.properties.key, "map"); return; }
    if (cl) { const z = await map.getSource("pts").getClusterExpansionZoom(cl.f.properties.cluster_id); map.easeTo({ center: cl.f.geometry.coordinates, zoom: z + 0.3 }); return; }
    if (!state.sel) return;
    // Tapped empty map: deselect (and leave a card's detail if one is open, so the panel matches the map)
    state.sel = null; state.hot = null;
    if (state.detail) { state.detail = null; renderPanel(); }
    renderPreview(); drawHL(); markItems();
  });
  for (const id of ["pt", "stops"]) {
    map.on("mouseenter", id, (e) => { map.getCanvas().style.cursor = "pointer"; setHot(e.features[0].properties.key); });
    map.on("mouseleave", id, () => { map.getCanvas().style.cursor = ""; setHot(null); });
  }
  map.on("mouseenter", "clusters", () => (map.getCanvas().style.cursor = "pointer"));
  map.on("mouseleave", "clusters", () => (map.getCanvas().style.cursor = ""));
  map.on("dragstart", () => { state.keep = null; mapTouched = true; }); map.on("zoomstart", (e) => { if (e.originalEvent) mapTouched = true; }); map.on("moveend", scheduleList); map.on("move", placePin);
  mapReady = true;
  if (state.city) fitCity(state.city, false); else fitSoCal(false); // a city link (#city-...) opens zoomed on the city
  drawMap();
}

const fc = (features) => ({ type: "FeatureCollection", features });
const pt = (lng, lat, props) => ({ type: "Feature", geometry: { type: "Point", coordinates: [lng, lat] }, properties: props });

// While a day/night style swap is loading our sources don't exist yet; initLayers redraws once they're back
// Paid pins: a gold star badge with two slow pulsing rings (CSS animation, so it costs the phone almost nothing). Real page elements on top of the map: always visible, never merged into a cluster, tappable.
// Placements that are still on show are drawn; with more than 40 at once the top-of-list ones come first.
const FMARK = new Map();
const FSTAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.2l-5.9 3.4 1.3-6.6L2.5 9.4l6.6-.8z"/></svg>';
const FHOME = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l9.5 8.2-1.3 1.5-1.2-1V20a1 1 0 0 1-1 1h-3.5v-6h-5v6H6a1 1 0 0 1-1-1v-8.3l-1.2 1-1.3-1.5z"/></svg>';
function drawFeatured(list) {
  const shown = list.sort((a, b) => Number(b.top) - Number(a.top)).slice(0, 40), want = new Set(shown.map((x) => x.key));
  for (const [k, m] of FMARK) if (!want.has(k)) { m.remove(); FMARK.delete(k); }
  for (const x of shown) {
    const have = FMARK.get(x.key); if (have) { have.setLngLat([x.lng, x.lat]); continue; }
    const el = document.createElement("button"); el.type = "button"; el.className = "fmark" + (x.home ? " fhome" : ""); el.setAttribute("aria-label", "Featured: " + x.name);
    el.innerHTML = '<span class="fring"></span><span class="fring r2"></span><span class="fdot">' + (x.home ? FHOME : FSTAR) + "</span>";
    el.addEventListener("click", (ev) => { ev.stopPropagation(); state.hot = null; selectKey(x.key, "map"); });
    FMARK.set(x.key, new maplibregl.Marker({ element: el, anchor: "center" }).setLngLat([x.lng, x.lat]).addTo(map));
    el.setAttribute("aria-label", "Featured: " + x.name); // the map library sets its own generic label when it adds the element
  }
}
function drawMap() {
  if (!mapReady || !map.getSource("pts")) return;
  const feats = [];
  if (state.tab !== "plan") {
    if (state.layers.events) E.filter(evMatch).forEach((e) => feats.push(pt(e.lng, e.lat, { key: "e:" + e.id, cat: favs.has(e.id) ? "fav" : e.free ? "free" : "paid", feat: e.f ? 1 : 0 })));
    if (state.layers.inst) SHOW.filter(instMatch).forEach((p) => feats.push(pt(p.plng, p.plat, { key: "i:" + p.id, cat: favs.has(hfav(p)) ? "fav" : "inst", feat: p.f ? 1 : 0 })));
  }
  map.getSource("pts").setData(fc(feats));
  drawFeatured(state.tab !== "plan" ? [
    ...(state.layers.events ? E.filter((e) => e.f && evMatch(e)).map((e) => ({ key: "e:" + e.id, lat: e.lat, lng: e.lng, name: e.n, top: e.f === 2 })) : []),
    ...(state.layers.inst ? SHOW.filter((p) => p.f && instMatch(p)).map((p) => ({ key: "i:" + p.id, lat: p.plat, lng: p.plng, name: p.title, top: p.f === 2, home: true })) : []),
  ] : []);
  // planner route
  const st = state.tab === "plan" ? routeStops() : [];
  const og = state.tab === "plan" ? routeOrigin() : null, o = og ? [[og.lng, og.lat]] : [];
  const coords = [...o, ...st.map((e) => [e.lng, e.lat])];
  map.getSource("route").setData(fc(coords.length > 1 ? [{ type: "Feature", geometry: { type: "LineString", coordinates: coords }, properties: {} }] : []));
  map.getSource("stops").setData(fc(st.map((e, i) => pt(e.lng, e.lat, { key: e.key || "e:" + e.id, num: String(i + 1) }))));
  drawHL();
}
function drawHL() {
  if (!mapReady || !map.getSource("hl")) return;
  const out = [];
  for (const k of new Set([state.sel, state.hot].filter(Boolean))) {
    const it = findKey(k); if (!it) continue;
    if (it.kind === "ev") out.push(pt(it.ev.lng, it.ev.lat, { cat: favs.has(it.ev.id) ? "fav" : it.ev.free ? "free" : "paid", label: it.ev.n }));
    else out.push(pt(it.p.plng, it.p.plat, { cat: favs.has(hfav(it.p)) ? "fav" : "inst", label: it.p.title }));
  }
  map.getSource("hl").setData(fc(out));
}
const CAN_HOVER = matchMedia("(hover:hover) and (pointer:fine)").matches;
function setHot(k) { if (!CAN_HOVER) k = null; if (state.hot === k) return; state.hot = k; drawHL(); document.querySelectorAll(".item").forEach((el) => el.classList.toggle("hot", el.dataset.key === k)); }

/* ---------- planner ---------- */
// Where the route begins: your current location (default), a chosen city, or the first stop ("first" → null)
function routeOrigin() {
  if (state.start === "me") return state.me;
  if (state.start && CITY[state.start]) return { lat: CITY[state.start][0], lng: CITY[state.start][1] };
  return null;
}
// "Near me": the map zooms to about a 10-mile area around the person. It does so when they tap the chip, and on its own at load only when they already allowed location for this
// site and have not touched the map yet (nothing is ever asked up front).
const NEAR_ZOOM = 10.5; let nearWanted = false, autoNear = false, mapTouched = false;
let pendingNear = false;
// MapLibre disables its locate button for good after one "denied"; a read that works means location is allowed, so switch it back on.
function reviveGeo() { const gb = geo && geo._geolocateButton; if (gb && gb.disabled) { gb.disabled = false; gb.title = "Find my location"; gb.setAttribute("aria-label", "Find my location"); } }
function blockedHint() { try { if (sessionStorage.getItem("socal-near-hint")) return; sessionStorage.setItem("socal-near-hint", "1"); } catch {} toast("Location is blocked for this site. In Safari tap aA, then Website Settings, and set Location to Allow. Then tap Near me.", false, 9000); }
function zoomNear() { nearWanted = false; if (!state.me) return; if (!map) { pendingNear = true; return; } pendingNear = false; map.easeTo({ center: [state.me.lng, state.me.lat], zoom: NEAR_ZOOM, padding: padding(), duration: 900 }); }
let locating = false;
function locateMe(force) {
  if (locating || (!force && (state.me || state.meErr))) return;
  if (!navigator.geolocation) { state.meErr = "Your browser can't share its location."; renderPanel(); return; }
  locating = true;
  navigator.geolocation.getCurrentPosition(
    (pos) => { locating = false; state.me = { lat: pos.coords.latitude, lng: pos.coords.longitude }; state.meErr = ""; if (state.tab === "plan") { renderPanel(); drawMap(); fitRoute(); } else scheduleList(); reviveGeo(); if (nearWanted || (autoNear && !mapTouched)) { autoNear = false; zoomNear(); } const wel = document.getElementById("welcome"); if (wel) wel.remove(); },
    (err) => { locating = false; if (autoNear && err.code === 1) { autoNear = false; blockedHint(); } if (nearWanted) { nearWanted = false; toast(err.code === 1 ? "Location is blocked for this site. Allow it in your browser settings to see what is near you." : "Couldn't find your location right now."); } state.meErr = err.code === 1 ? "Location is blocked for this site, so the route starts at your first stop. Google Maps will still start from where you are." : "Couldn't find your location right now."; if (state.tab === "plan") renderPanel(); },
    { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
}
// Distances use your own location. Nothing is asked up front: if you already allowed it for this site we read it quietly; otherwise it starts when you tap the locate button (or open Favorites).
// The map opens on the person's own area. Allowed already: read the position quietly. Never asked on this browser: ask ONCE, on the first visit (the browser shows its own prompt),
// and remember that we asked, so a "no" is never nagged again (the Near me chip and the locate button still work). Not for a shared link or a plan someone sent.
{
  const direct = !!state.shared || /^#[ehm]-/.test(location.hash), asked = () => { try { return !!localStorage.getItem("socal-near-asked"); } catch { return true; } };
  const askOnce = () => { if (direct || asked()) return; try { localStorage.setItem("socal-near-asked", "1"); localStorage.setItem("socal-welcomed", "1"); } catch {} autoNear = true; locateMe(true); }; // the welcome card is not needed once we asked
  try {
    if (navigator.permissions) navigator.permissions.query({ name: "geolocation" }).then((r) => { r.onchange = () => { if (r.state === "granted") locateMe(false); }; if (r.state === "granted") { autoNear = !direct; locateMe(false); } else if (r.state === "prompt") askOnce(); else if (!direct) blockedHint(); }).catch(askOnce);
    else askOnce(); // an older WebView with no permissions API: ask once
  } catch { askOnce(); }
}
function routeStops() {
  // starred events plus starred houses (a house becomes a stop with its pin position and street address)
  const ids = state.shared || favs; // a plan someone shared, until it is added to Favorites or closed
  const fl = [...E.filter((e) => ids.has(e.id)), ...SHOW.filter((p) => ids.has(hfav(p))).map((p) => ({ house: true, id: p.id, key: "i:" + p.id, n: p.title, lat: p.plat, lng: p.plng, a: p.address ? p.address + ", " + p.city + ", CA" : "", p }))];
  if (!fl.length) return [];
  const o = routeOrigin();
  let pool = [...fl], route = [], at = o || pool[0]; if (!o) route.push(pool.shift());
  while (pool.length) { pool.sort((a, b) => miles(at, a) - miles(at, b)); at = pool.shift(); route.push(at); }
  return route;
}

/* ---------- selection, preview ---------- */
function findKey(k) {
  if (!k) return null; const t = k[0], id = k.slice(2);
  if (t === "e") { const ev = E.find((e) => e.id === id); return ev ? { kind: "ev", ev } : null; }
  const p = SHOW.find((x) => x.id === id); return p ? { kind: "inst", p } : null;
}
function selectKey(k, from) {
  const it = findKey(k); if (!it) return;
  state.sel = k;
  if (from === "list") { const [lng, lat] = it.kind === "ev" ? [it.ev.lng, it.ev.lat] : [it.p.plng, it.p.plat]; easeToPoint(lng, lat, 12.5); openDetail(k); }
  else {
    // Tapped on the map: show the preview card and bring the event into view in the list (the sheet itself doesn't move)
    renderPreview();
    const starred = it.kind === "ev" ? favs.has(it.ev.id) : favs.has(hfav(it.p)), want = state.tab === "plan" && starred ? "plan" : "events";
    if (state.tab !== want) setTab(want);
    else if (state.detail) { state.detail = null; renderPanel(); }
    else if (!document.querySelector(`.item[data-key="${CSS.escape(k)}"]`) && !listVis.some((x) => x.key === k)) renderPanel();
  }
  drawHL(); markItems();
  if (from !== "list" && !isPhone()) revealItem(k);
}
// Scroll the results list so this item sits at the top of the visible part of the list, and flash it
function revealItem(k) {
  const body = $("#pbody"); let el = body.querySelector(`.item[data-key="${CSS.escape(k)}"]`);
  if (!el) { const ix = listVis.findIndex((x) => x.key === k); if (ix >= 0) { moreCards(ix + 12); el = body.querySelector(`.item[data-key="${CSS.escape(k)}"]`); } }
  if (!el) return;
  const sc = scroller(), top = sc.scrollTop + el.getBoundingClientRect().top - sc.getBoundingClientRect().top - 10;
  sc.scrollTo({ top: Math.max(0, top), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash");
}
function renderPreview() {
  const pv = $("#preview"), it = findKey(state.sel);
  if (!it || state.detail === state.sel) { pv.hidden = true; document.body.classList.remove("pin-open"); updateRoutePill(); if (isPhone()) followRoutePill(700); return; }
  const k = state.sel, f = it.kind === "ev" ? favs.has(it.ev.id) : favs.has(hfav(it.p));
  const acts = `<span class="pv-acts">${awayTag(it.kind === "ev" ? it.ev : { lat: it.p.plat, lng: it.p.plng })}<button type="button" data-pvshare aria-label="Share" title="Share">${SHARE}</button><button type="button" data-pvfav aria-pressed="${f}" aria-label="${f ? "Remove from" : "Add to"} my favorites" title="${f ? "In my favorites" : "Add to my favorites"}">${HEART}</button></span>`;
  if (it.kind === "ev") {
    const ev = it.ev, phs = photosOf(ev), ph = phs[0], conf = ev.st === "c", hrs = hoursOf(ev), manyE = phs.length > 1;
    if (!hasDetail(ev) && !DERR.has(ev.id)) loadDetail(ev).then(() => { if (state.sel === k && playAttr(ev)) renderPreview(); }).catch(() => {}); // the card opens the details next: fetch them now (and the photo credit names the event's site)
    pv.innerHTML = `<div class="tile pv-photo${ev.free ? " free" : ""}">${manyE ? `<div class="pvtrack" id="pvtrack">${phs.map((q, i) => `<div class="pvslide">${photoImg(q, i < 2, 900)}</div>`).join("")}</div><button class="pvnav l" type="button" data-pvg="-1" aria-label="Previous photo">${ARW_L}</button><button class="pvnav r" type="button" data-pvg="1" aria-label="Next photo">${ARW_R}</button><span class="pvcount" id="pvcount">1 / ${phs.length}</span>` : ph ? photoImg(ph, false, 800) : ""}<span class="when${ev.s <= TODAY ? " now" : ""}">${whenShort(ev)}</span><button class="x" type="button" aria-label="Close" title="Close"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12"/></svg></button></div><div class="pv-body"><div class="pv-top"><strong>${esc(ev.n)}</strong>${acts}</div><div class="meta">${esc(ev.city)} · ${esc(ev.c)} County</div><div class="dates">${range(ev)}${hrs ? " · " + esc(hrs) : ""}</div><div class="tags">${noticeTag(ev)}${ev.f ? `<span class="tag feat">Featured</span>` : ""}<span class="tag ${ev.free ? "free" : "paid"}">${esc(priceLine(ev))}</span><span class="tag ${conf ? "conf" : "exp"}">${conf ? "Confirmed" : "Expected"}</span></div></div>`;
  } else {
    const p = it.p, ph = p.photos || [];
    const hv = playAttr(p), nv = ph.length + (hv ? 1 : 0), many = nv > 1;
    pv.innerHTML = `<div class="tile pv-photo has-photo">${many ? `<div class="pvtrack" id="pvtrack">${hv ? `<div class="pvslide">${vslide(hv, ph.length ? photoImg({ src: photoUrl(ph[0]) }, true, 800) : "")}</div>` : ""}${ph.map((k2, i) => `<div class="pvslide">${photoImg({ src: photoUrl(k2) }, i < 2, 800).replace('alt=""', `alt="${esc(p.title)}, photo ${i + 1} of ${ph.length}" draggable="false"`)}</div>`).join("")}</div><button class="pvnav l" type="button" data-pvg="-1" aria-label="Previous photo"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3L5 8l5 5"/></svg></button><button class="pvnav r" type="button" data-pvg="1" aria-label="Next photo"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3l5 5-5 5"/></svg></button><span class="pvcount" id="pvcount">1 / ${nv}</span>` : ph.length ? photoImg({ src: photoUrl(ph[0]) }, true, 800) : ""}<span class="when">Home</span><button class="x" type="button" aria-label="Close" title="Close"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12"/></svg></button></div><div class="pv-body"><div class="pv-top"><strong>${bPop(p).icon}${esc(p.title)}${bPop(p).sub}</strong>${acts}</div><div class="meta">${p.kind === "installer" ? "" : "Posted by "}${esc(p.biz)} · ${esc(p.city)}</div><div class="tags">${p.f ? `<span class="tag feat">Featured</span>` : ""}<span class="tag ice">Home</span>${p.kind === "installer" ? `<span class="tag">Professional installer</span>` : ""}${ph.length > 1 ? `<span class="tag">${ph.length} photos</span>` : ""}</div></div>`;
  }
  pv.hidden = false; document.body.classList.toggle("pin-open", isPhone()); pinBox = null; if (!pinRO && window.ResizeObserver) { pinRO = new ResizeObserver(() => { pinBox = null; placePin(); positionRoutePill(); }); pinRO.observe(pv); } placePin();
  const tr = $("#pvtrack");
  if (tr) tr.addEventListener("scroll", () => { const i = Math.round(tr.scrollLeft / tr.clientWidth); $("#pvcount").textContent = i + 1 + " / " + tr.children.length; }, { passive: true });
  pv.onclick = (e) => {
    const g = e.target.closest("[data-pvg]"); if (g) { e.stopPropagation(); const t = $("#pvtrack"); t.scrollBy({ left: +g.dataset.pvg * t.clientWidth, behavior: "smooth" }); return; }
    // A tap on the photo opens it full size; the text below opens the details
    if (e.target.closest(".pv-photo") && !e.target.closest(".x,.pvnav,.when,.vs")) {
      if (pvSwiped) { pvSwiped = false; return; }
      const items = lbItems(it); if (items.length) { const t = $("#pvtrack"); openLightbox(items, t ? Math.max(0, Math.round(t.scrollLeft / t.clientWidth) - lbOff(it)) : 0, it.kind === "ev" ? it.ev.n : it.p.title); return; }
    }
    if (e.target.closest(".vs")) return; // the video: playing, pausing and full screen stay in the card (they used to open the details and drop the video)
    if (e.target.closest(".x")) { closePin(); return; }
    if (e.target.closest("[data-pvshare]")) { shareItem(k); return; }
    if (e.target.closest("[data-pvfav]")) { const id = it.kind === "ev" ? it.ev.id : hfav(it.p); favs.has(id) ? favs.delete(id) : favs.add(id); remind(id, favs.has(id)); saveFavs(); renderPanel(); drawMap(); renderPreview(); return; }
    openDetail(k);
  };
  updateRoutePill(); if (isPhone()) followRoutePill(400); // the card slides in: keep the "Route these" pill on top of it
}
let pvSwiped = false; // a swipe through the photos must not count as a tap that opens the details
document.addEventListener("touchmove", (e) => { if (e.target.closest && e.target.closest("#pvtrack")) pvSwiped = true; }, { passive: true });
document.addEventListener("touchstart", (e) => { if (e.target.closest && e.target.closest("#pvtrack")) pvSwiped = false; }, { passive: true });
function closePin() { state.sel = null; $("#preview").hidden = true; document.body.classList.remove("pin-open"); drawHL(); markItems(); updateRoutePill(); if (isPhone()) followRoutePill(700); }
// Desktop: the card sits next to its dot (below it, or above when there is no room) and follows the map as it moves
// The pop-up card is placed next to its dot. Its size is measured once (and when it changes), so moving the map never forces a layout.
let pinBox = null, pinRaf = 0, pinRO = null;
// Desktop: the list can be hidden to give the whole screen to the map (remembered on this device)
const listHidden = () => document.documentElement.classList.contains("list-hidden") && !isPhone();
function panelW() {
  if (listHidden()) return 0;
  let w = parseFloat(cssVar("--panel-w")) || 0;
  if (w && isShort() && !isPhone()) { const p = document.querySelector(".panel"); if (p) w += Math.max(0, (parseFloat(getComputedStyle(p).right) || 8) - 8); } // sideways phone: the list sits inside the side margin (Dynamic Island edge)
  return w;
}
function setListHidden(v, save = true) {
  document.documentElement.classList.toggle("list-hidden", v);
  const b = $("#panelToggle"); if (b) { b.setAttribute("aria-expanded", String(!v)); b.setAttribute("aria-label", v ? "Show list" : "Hide list"); b.title = v ? "Show list" : "Hide list"; }
  if (save) try { localStorage.setItem("socal-listhidden", v ? "1" : "0"); } catch {}
  pinBox = null; placePin(); if (!v && save) scheduleList();
}
(function initPanelToggle() {
  const b = document.createElement("button"); b.id = "panelToggle"; b.type = "button"; b.className = "ptoggle"; b.setAttribute("aria-controls", "panel");
  b.innerHTML = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3l5 5-5 5"/></svg>`;
  b.onclick = () => setListHidden(!document.documentElement.classList.contains("list-hidden"));
  document.body.appendChild(b);
  let was = false; try { was = localStorage.getItem("socal-listhidden") === "1"; } catch {}
  setListHidden(was, false);
})();
function measurePin() {
  const pv = $("#preview"); if (pv.hidden) { pinBox = null; return; }
  const c = $("#map").getBoundingClientRect();
  pinBox = { W: pv.offsetWidth, H: pv.offsetHeight, left: c.left, top: c.top, right: innerWidth - panelW() - 30 };
}
function placePin() {
  if (pinRaf) return;
  pinRaf = requestAnimationFrame(() => {
    pinRaf = 0;
    const pv = $("#preview"); if (pv.hidden || !mapReady) return;
    if (isPhone()) { pv.style.transform = ""; return; }
    const it = findKey(state.sel); if (!it) return;
    if (!pinBox) measurePin(); if (!pinBox) return;
    const { W, H, right } = pinBox, [lng, lat] = it.kind === "ev" ? [it.ev.lng, it.ev.lat] : [it.p.plng, it.p.plat], q = map.project([lng, lat]);
    const x0 = pinBox.left + q.x, y0 = pinBox.top + q.y;
    let x = Math.max(14, Math.min(x0 - W / 2, right - W)), y = y0 + 26;
    if (y + H > innerHeight - 14) y = y0 - 26 - H;
    y = Math.max(isShort() ? 62 : 96, Math.min(y, innerHeight - 14 - H));
    pv.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
  });
}
/* ---------- panel ---------- */
function setTab(t) {
  const order = ["events", "plan", "shop"], dir = order.indexOf(t) - order.indexOf(state.tab), anim = dir > 0 ? "tabin-r" : dir < 0 ? "tabin-l" : "tabin";
  state.tab = t; state.detail = null;
  // The heavy part (drawing the list and the map pins: 30 to 60 ms on a laptop, 200 ms or more on a phone) runs BEFORE the tabs are marked as selected. The sliding pill starts when they are, so its
  // first frames are smooth instead of freezing for the length of that work; the wait shows up as a tiny delay before the move, which feels like a tap, not a stutter.
  renderPanel(); drawMap(); if (t === "plan") fitRoute();
  ["events", "plan", "shop"].forEach((k) => $("#t-" + k).setAttribute("aria-selected", k === t));
  document.querySelectorAll("#bnav [data-tab]").forEach((b) => b.toggleAttribute("aria-current", b.dataset.tab === t));
  for (const id of ["#phead", "#pbody"]) { const el = $(id); el.classList.remove("tabin", "tabin-r", "tabin-l"); void el.offsetWidth; el.classList.add(anim); } // the new tab slides in from the side it sits on: Places, Favorites, Shop
  if (t === "shop") nudgeShopTabs();
}
// On phones the category row swipes sideways; slide it out and back once when Shop opens so people notice.
function nudgeShopTabs() {
  if (!isPhone() || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  setTimeout(() => {
    const q = document.querySelector('.quick[aria-label="Shop categories"]');
    if (!q || q.scrollWidth <= q.clientWidth + 20 || q.scrollLeft > 0) return;
    const dist = Math.min(110, q.scrollWidth - q.clientWidth), dur = 1100; let t0 = 0, stop = false;
    const halt = () => (stop = true); q.addEventListener("touchstart", halt, { once: true, passive: true });
    const step = (now) => { if (stop || !q.isConnected) return; if (!t0) t0 = now; const k = Math.min(1, (now - t0) / dur); q.scrollLeft = dist * Math.sin(Math.PI * k) ** 2; if (k < 1) requestAnimationFrame(step); else q.scrollLeft = 0; };
    requestAnimationFrame(step);
  }, 450);
}
$("#t-events").onclick = () => setTab("events"); $("#t-shop").onclick = () => setTab("shop"); $("#t-plan").onclick = () => setTab("plan");

// One pill that glides to the selected tab (top tabs on desktop, bottom bar on phones), instead of each tab fading its own background.
// Same glide as the Admin tabs: the pill slides and resizes to the selected tab with one smooth ease (see .slidepill in styles.css), no stretch, bounce or squash.
// The first placement, and the one after the bar was hidden (a map pin card open), has no transition so the pill never flies in from the corner.
function initSlidePill(box, selector) {
  if (!box) return;
  const pill = document.createElement("span"); pill.className = "slidepill"; pill.setAttribute("aria-hidden", "true"); box.prepend(pill);
  let placed = false, raf = 0;
  const place = () => {
    raf = 0; const b = box.querySelector(selector);
    if (!b || b.hidden || !box.getClientRects().length) { pill.style.opacity = "0"; placed = false; return; }
    pill.style.opacity = "1"; if (!placed) pill.style.transition = "none";
    pill.style.width = b.offsetWidth + "px"; pill.style.height = b.offsetHeight + "px"; pill.style.transform = `translate(${b.offsetLeft}px,${b.offsetTop}px)`;
    if (!placed) { void pill.offsetWidth; pill.style.transition = ""; placed = true; }
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(place); };
  new MutationObserver(kick).observe(box, { attributes: true, subtree: true, attributeFilter: ["aria-current", "aria-selected", "hidden"] });
  addEventListener("resize", () => { placed = false; kick(); });
  if ("ResizeObserver" in window) new ResizeObserver(kick).observe(box);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { placed = false; kick(); });
  kick();
}
initSlidePill(document.querySelector(".ptabs"), '.ptab[aria-selected="true"]');
initSlidePill(document.getElementById("bnav"), "button[aria-current]");function fitRoute() { const st = routeStops(), og = routeOrigin(); if (st.length + (og ? 1 : 0) < 2 || !mapReady) return; const b = new maplibregl.LngLatBounds(); st.forEach((e) => b.extend([e.lng, e.lat])); if (og) b.extend([og.lng, og.lat]); map.fitBounds(b, { padding: padding(), maxZoom: 13, duration: 600 }); }
// Installer banner: which cities and counties are in the map view right now (cities by their centre, plus where the places in view are).
function viewRegions() {
  const names = new Set(); if (!mapReady) return regionKey(names);
  const a = mapArea(), inA = (lng, lat) => { const q = map.project([lng, lat]); return q.x >= a.x0 && q.x <= a.x1 && q.y >= a.y0 && q.y <= a.y1; };
  const countyOf = {}; E.forEach((e) => { if (e.city && e.c) countyOf[e.city] = e.c; }); SHOW.forEach((p) => { if (p.city && p.county) countyOf[p.city] = p.county; });
  const add = (c) => { names.add(c); if (countyOf[c]) names.add(countyOf[c]); };
  Object.entries(CITY).forEach(([c, [lat, lng]]) => { if (inA(lng, lat)) add(c); });
  E.forEach((e) => { if (inA(e.lng, e.lat)) { add(e.city); if (e.c) names.add(e.c); } });
  SHOW.forEach((p) => { if (p.plat != null && inA(p.plng, p.plat)) { add(p.city); if (p.county) names.add(p.county); } });
  const c = map.getCenter(); let best = "", bd = 1e9; Object.entries(CITY).forEach(([n, [lat, lng]]) => { const d = miles({ lat: c.lat, lng: c.lng }, { lat, lng }); if (d < bd) { bd = d; best = n; } }); if (best) add(best); // zoomed in far enough that no city centre is in view
  return regionKey(names);
}
// Events whose pin is in the map view right now (their banner pill shows only then)
function viewEventIds() { const ids = new Set(); if (!mapReady) return ids; const a = mapArea(); E.forEach((e) => { const q = map.project([e.lng, e.lat]); if (q.x >= a.x0 && q.x <= a.x1 && q.y >= a.y0 && q.y <= a.y1) ids.add(e.id); }); return ids; }
const bannerTick = () => updateBanner(viewRegions(), viewEventIds());
function placeBanner(el) { const g = $("#grab"); if (el.previousElementSibling !== g) g.after(el); } // always at the top of the list panel, on phones, tablets and desktop alike
let bannerOn = false;
async function startBanner() { bannerOn = await initBanner({ place: (el) => { placeBanner(el); }, onOpenEvent: (id) => { if (!E.some((e) => e.id === id)) return false; openDetail("e:" + id); return true; }, onChange: () => { if (isPhone()) setSheet(sheetState); } }); if (bannerOn) { bannerTick(); if (!state.detail) renderPanel({ quiet: true }); } }
function inView(lng, lat) { if (!state.inView || !mapReady) return true; const a = mapArea(), q = map.project([lng, lat]); return q.x >= a.x0 && q.x <= a.x1 && q.y >= a.y0 && q.y <= a.y1; }
let listTimer = null; function scheduleList() { clearTimeout(listTimer); listTimer = setTimeout(() => { if (bannerOn) bannerTick(); if (!state.detail && state.tab !== "plan" && state.tab !== "shop") renderPanel({ quiet: true }); }, 80); }
function counts() { $("#n-events").textContent = E.filter(evMatch).length + SHOW.filter(instMatch).length; $("#n-plan").textContent = favs.size; $("#bn-plan").textContent = favs.size; $("#bn-plan").hidden = !favs.size; const tb = $("#tb-plan"); if (tb) { tb.textContent = favs.size; tb.hidden = !favs.size; } }
const effStart = (e) => (e.s > TODAY ? e.s : TODAY);
// Photos: the event's own preview image (from its official page) when we have one, otherwise an openly licensed
// stock photo of that kind of event, served from /img/stock. Credits show on the detail page.
const STOCK_BY_SEASON = { halloween: { park: "haunt" }, christmas: { park: "xmaspark", tour: "walk", show: "tree", santa: "tree" }, newyear: { family: "nye", parade: "roseparade", show: "nye" }, summer: { park: "zoo" } };
function stockKey(ev) {
  if (ev.sn === "christmas" && ev.t === "parade" && /boat|harbou?r|yacht|marina|bay\b|cruise/i.test(ev.n)) return "boatparade";
  return (STOCK_BY_SEASON[ev.sn] || {})[ev.t] || (STOCK[ev.t] ? ev.t : "");
}
const hashOf = (str) => { let h = 0; for (const c of String(str)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const hostOf = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };
// A photo the organizer added (Your events > Edit) is served from our own /api/photo/e/ path and credited to the organizer, not to the event's web site.
const isOwnerPhoto = (u) => /\/api\/photo\/e\//.test(String(u || ""));
function photoOf(ev, hero) {
  // each type has several stock photos; the event's id picks one, so the same event always gets the same photo
  const k = stockKey(ev), n = k ? hashOf(ev.id) % STOCK[k].length : 0, st = k && STOCK[k][n];
  const stock = k ? `/img/stock/${hero ? "" : "t/"}${k}-${n + 1}.jpg` : "", sc = k && `Photo: ${st.by} · ${st.lic}`;
  const city = isCityEvent(ev); // a city or government event may keep its city logo or seal as its photo; any other event whose picture is named like a logo gives way to the stock photo
  if (isOwnerPhoto(ev.img)) return { src: ev.img, fb: stock, fbc: sc, fbl: k && st.src, keep: true, credit: "Photo: the organizer" };
  if (ev.img && (city || !looksLikeLogoUrl(ev.img) || !stock)) return { src: ev.img, fb: stock, fbc: sc, fbl: k && st.src, keep: city, credit: "Photo: " + hostOf(ev.u || ev.img), link: ev.u ? infoUrl(ev.u, ev.n, ev.city || "") : ev.u };
  return k ? { src: stock, credit: sc, link: st.src } : null;
}
// A gallery: the main photo first, then any extra photos stored for the event (ev.imgs)
function photosOf(ev, hero) {
  const first = photoOf(ev, hero), out = first ? [first] : [];
  (ev.imgs || []).forEach((u) => { if (u && u !== ev.img) out.push(isOwnerPhoto(u) ? { src: u, credit: "Photo: the organizer" } : { src: u, credit: "Photo: " + hostOf(ev.u || u), link: ev.u }); });
  const pl = playAttr(ev); return pl ? [{ ...(out[0] || { src: "" }), play: pl }, ...out] : out;
}
const ARW_L = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3L5 8l5 5"/></svg>`;
const ARW_R = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3l5 5-5 5"/></svg>`;
// Official images live on other sites: fetch them without a referrer, load them lazily, and fall back to the stock photo if one fails
// Smaller copies of photos for the list and popup, made by Cloudflare image resizing (/cdn-cgi/image). It is used only once a quick test shows it works on this site (and is remembered), otherwise the original photo loads, and a failed copy falls back to the original.
// Remote photos are resized from the first visit (city pages already do this unconditionally and it works; a failed copy falls back to the original). Only a remembered failed probe ("0") turns it off.
// Our own photos (/img/events, /api/photo) are resized from the first visit too, same rule: only a remembered failed probe ("0") turns it off.
// Owner decision 2026-11-16: "Resize from any origin" stays on in Cloudflare, so other sites' photos are resized too (watch the 5,000 a month free limit).
let THUMBS = true, THUMBS_REMOTE = true; try { THUMBS = localStorage.getItem("socal-thumbs") !== "0"; THUMBS_REMOTE = localStorage.getItem("socal-thumbs-remote") !== "0"; } catch {}
const thumbProbe = (u) => fetch("/cdn-cgi/image/width=16/" + u, { method: "HEAD" }).then((r) => r.ok && /^image\//.test(r.headers.get("content-type") || "")).catch(() => false);
// a device that already learned thumbnails work does not ask again on every load (the probe showed as an aborted request on each page view)
(THUMBS && (() => { try { return localStorage.getItem("socal-thumbs") === "1"; } catch { return false; } })() ? Promise.resolve(true) : thumbProbe(location.origin + "/img/badge-160.webp")).then((ok) => { THUMBS = ok; try { localStorage.setItem("socal-thumbs", ok ? "1" : "0"); } catch {} });
// photos hosted on other sites can only be resized when Cloudflare is set to resize from any origin: test one of them once the events are loaded
function probeRemoteThumbs() { const e = E.find((x) => /^https?:/.test(x.img || "")); if (e) thumbProbe(e.img).then((ok) => { THUMBS_REMOTE = ok; try { localStorage.setItem("socal-thumbs-remote", ok ? "1" : "0"); } catch {} }); }
// Photos stored as http:// are never requested directly from an https page (mixed content): the resizer fetches them for us, and the fallback copy is the https address.
const secure = (u) => String(u || "").replace(/^http:\/\//i, "https://");
const thumbOf = (u, w) => { u = u || ""; return (THUMBS && /^\/(img\/events|api\/photo|img\/stock\/t)\//.test(u)) || (THUMBS_REMOTE && /^https?:\/\//.test(u)) ? `/cdn-cgi/image/width=${w},quality=75,format=auto/${u.startsWith("/") ? location.origin + u : u}` : secure(u); };
// w: the width asked for (list cards 320, pop-up 800, details 900); h: when given, the box is declared so nothing moves while the photo loads. Only the first cards load at once: the rest wait until they near the screen.
const photoImg = (ph, eager, w = 640, h = 0) => ph.play ? vslide(ph.play, ph.src ? photoImg({ ...ph, play: 0, fb: "" }, eager, w, h) : "") : photoImg0(ph, eager, w, h);
const photoImg0 = (ph, eager, w = 640, h = 0) => { const t = thumbOf(ph.src, w), o = secure(ph.src); return `<img class="evimg" src="${esc(t)}"${t !== o ? ` data-orig="${esc(o)}"` : ""}${ph.fb ? ` data-fb="${esc(ph.fb)}" data-fbc="${esc(ph.fbc)}" data-fbl="${esc(ph.fbl)}" data-w="${t !== o ? w : 0}"${ph.keep ? " data-keep=\"1\"" : ""}` : ""} alt=""${h ? ` width="${w}" height="${h}"` : ""} loading="${eager ? "eager" : "lazy"}" decoding="async" referrerpolicy="no-referrer">`; };
// The official picture gives way to the stock photo of that kind of event when it failed to load, or (by its size and shape, see photoguess.js) is a blurry or tiny picture, or a logo or banner on a non-city event
function useStock(i) {
  i.src = i.dataset.fb; i.removeAttribute("data-fb"); i.removeAttribute("data-w"); i.removeAttribute("data-orig");
  const c = i.closest(".hero")?.querySelector(".credit"); // the detail header credits the stock photo instead
  if (c) { c.textContent = i.dataset.fbc; if (c.href) c.href = i.dataset.fbl; }
}
document.addEventListener("load", (e) => {
  const i = e.target; if (!(i instanceof HTMLImageElement) || !i.classList.contains("evimg")) return;
  if (i.dataset.fb && i.dataset.w !== undefined) { const v = judgePicture(i.naturalWidth, i.naturalHeight, +i.dataset.w || 0); if (v === "lowres" || (v === "logo" && !i.dataset.keep)) { useStock(i); return; } }
  i.classList.add("ld");
}, true);
document.addEventListener("error", (e) => {
  const i = e.target;
  if (!(i instanceof HTMLImageElement) || !i.classList.contains("evimg")) return;
  if (i.dataset.orig) { const o = i.dataset.orig; i.removeAttribute("data-orig"); i.src = o; return; } // the resized copy failed: use the original
  if (i.dataset.fb) useStock(i);
  else i.remove(); // no stock photo either: the emoji underneath shows through
}, true);
// Short "when" label: "Tonight", "Thru Oct 30, 2026", "Oct 31, 2026 only", "Opens Nov 27, 2026"
function whenShort(ev) {
  const fy = (d) => fmt(d) + ", " + d.slice(0, 4); // Month Day, Year like the date line under the title
  if (ev.s <= TODAY && ev.e >= TODAY) return ev.e === TODAY ? "Tonight" : "Thru " + fy(ev.e);
  return ev.s === ev.e ? fy(ev.s) + " only" : "Opens " + fy(ev.s);
}
const HEART = `<svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>`;
let toastT;
function toast(msg, accent, ms) {
  let t = $("#toast"); if (!t) { t = document.createElement("div"); t.id = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
  t.textContent = msg; t.classList.toggle("accent", !!accent); t.classList.toggle("long", (ms || 0) > 5000 || msg.length > 80); t.onclick = () => t.classList.remove("show"); /* long messages can be tapped away */ t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), ms || (msg.length > 80 ? 8000 : 2200));
}
async function shareItem(k) {
  const it = findKey(k); if (!it) return;
  const title = it.kind === "ev" ? it.ev.n : it.p.title, url = location.origin + (it.kind === "ev" ? "/e/" + encodeURIComponent(it.ev.id) : "/h/" + it.p.id); // events and homes share a server page so texts and social posts show a preview card; its button opens the map
  if (await nativeShare({ title, text: title + " on SoCal Lights", url })) return; // the phone's own share sheet inside the app
  // Desktop share sheets (Windows Mail/Outlook) drop the separate url and subject, so the link and the details go inside the text itself.
  const body = [title + " on SoCal Lights", it.kind === "ev" ? [whenShort(it.ev), it.ev.city].filter(Boolean).join(" · ") : "", url].filter(Boolean).join("\n");
  // On a computer the system share sheet puts the text under the mail signature and leaves the subject empty, so open a normal email instead (subject and details first, signature below) and copy the link too.
  if (matchMedia("(hover:hover) and (pointer:fine)").matches) {
    try { await navigator.clipboard.writeText(url); } catch {}
    toast("Link copied. Opening your email…");
    location.href = "mailto:?subject=" + encodeURIComponent(title + " on SoCal Lights") + "&body=" + encodeURIComponent(body.replace(/\n/g, "\r\n")); return;
  }
  try { if (navigator.share) { await navigator.share({ title, text: body }); return; } } catch (err) { if (err && err.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(url); toast("Link copied"); } catch { toast(url); }
}
const SHARE = `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V4M8 8l4-4 4 4"/><path d="M5 12v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7"/></svg>`;
// "Free", "From $25", or the price text itself
function priceLine(ev) {
  const p = String(ev.p || ""), m = p.match(/\$[\d,.]+/);
  if (ev.free) return m ? "Free + paid extras" : "Free"; // "Free; Santa photos $20": the fee is not hidden behind a green Free
  if (m) return "From " + m[0];
  return /^(|check listing|see site|price not listed|n\/a|tbd)$/i.test(p.trim()) ? "Price not listed" : cut(p, 24);
}
const cut = (t, n) => (t.length > n ? t.slice(0, n - 1).trimEnd() + "…" : t);
const hoursOf = (ev) => (ev.h && !/^check/i.test(ev.h) ? cut(ev.h, 30) : "");
function evItem(ev, i = 99, x = null) {
  const f = favs.has(ev.id), k = "e:" + ev.id, now = ev.s <= TODAY, ph = photoOf(ev), conf = ev.st === "c", hrs = hoursOf(ev);
  // Same layout as the card that opens when you tap a dot on the map
  return `<article class="item ev${ev.nt ? " noticed" : ""}${state.sel === k ? " sel" : ""}" data-key="${k}"><div class="tile${ev.free ? " free" : ""}">${ph ? photoImg(ph, i < 2, 320, 120) : ""}<span class="when${now ? " now" : ""}">${whenShort(ev)}</span>${x ? `<span class="stopn" title="Stop ${x.n}">${x.n}</span>` : ""}</div><div class="ibody"><div class="pv-top"><h3>${esc(ev.n)}</h3><span class="pv-acts">${awayTag(ev)}<button class="shr" type="button" data-share="e:${esc(ev.id)}" aria-label="Share ${esc(ev.n)}" title="Share">${SHARE}</button><button class="star" type="button" data-fav="${esc(ev.id)}" aria-pressed="${f}" aria-label="${f ? "Remove from" : "Add to"} my favorites">${HEART}</button></span></div><div class="meta">${esc(ev.city)} · ${esc(ev.c)} County</div><div class="dates">${range(ev)}${hrs ? " · " + esc(hrs) : ""}</div>${x ? legLine(x) : ""}<div class="tags">${noticeTag(ev)}${ev.f ? `<span class="tag feat">Featured</span>` : ""}<span class="tag ${ev.free ? "free" : "paid"}">${esc(priceLine(ev))}</span><span class="tag ${conf ? "conf" : "exp"}">${conf ? "Confirmed" : "Expected"}</span></div></div></article>`;
}
// Favorites help: three simple steps, which can be folded into a ? button next to the stop count (remembered on this device)
let nightHelp = true; try { nightHelp = localStorage.getItem("socal-nighthelp") !== "0"; } catch {}
function setNightHelp(v) { nightHelp = v; try { localStorage.setItem("socal-nighthelp", v ? "1" : "0"); } catch {} renderPanel(); }
const helpHtml = (n) => `<section class="nhelp" aria-label="How Favorites work"><div class="nh-top"><b>Plan your drive in 3 steps</b><button type="button" class="nh-x" data-nhelp="0" aria-label="Hide these steps" title="Hide"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12"/></svg></button></div><ol><li class="${n ? "is-done" : ""}"><span>${n ? "✓" : "1"}</span><div><b>Tap the heart</b><small>On any place you want to visit.</small></div></li><li class="${n > 1 ? "is-done" : ""}"><span>${n > 1 ? "✓" : "2"}</span><div><b>Check your stops here</b><small>We put them in a sensible driving order.</small></div></li><li><span>3</span><div><b>Tap Route these</b><small>Your maps app takes you there.</small></div></li></ol></section>`;
// Favorites: the stop number and the drive from the previous stop
const legLine = (x) => `<div class="legline">${x.leg ? `↓ ${x.leg.mi} mi · ~${x.leg.min} min from ${esc(x.leg.from)}` : "Start here"}</div>`;
// Winner badges: one yellow crown icon, shown where the owner chose (list card chip, map pop-up, details page)
const CROWN_B = (n = 16) => `<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="#FBBF24" stroke="#A16207" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px;flex:none"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 10H5z"/><path d="M5 21h14" fill="none"/></svg>`;
const bOn = (p, k) => (p.b || []).filter((b) => b[k]);
const bChip = (p) => (bOn(p, "l").length ? `<span class="bpill" role="img" aria-label="Past contest winner" title="Past contest winner">${CROWN_B(18)}</span>` : "");
const bPop = (p) => { const b = bOn(p, "p"); return b.length ? { icon: CROWN_B(15) + " ", sub: `<span class="bsub">${b[0].t ? esc(b[0].t.length > 70 ? b[0].t.slice(0, 67) + "…" : b[0].t) : esc(b[0].a) + " · " + esc(b[0].s)}${b.length > 1 ? " +" + (b.length - 1) : ""}</span>` } : { icon: "", sub: "" }; };
const bLines = (p) => bOn(p, "d").map((b) => b.t ? `<div class="bline">${CROWN_B(18)}<div><b>${esc(b.t)}</b>${b.u ? `<span class="m"><a href="${esc(b.u)}" target="_blank" rel="noopener">Source</a></span>` : ""}</div></div>` : `<div class="bline">${CROWN_B(18)}<div><b>${esc(b.a)} · ${esc(b.k)}</b><span class="m">${esc(b.s)} · ${esc(b.c)}</span></div></div>`).join("");
const noticeTag = (ev) => (ev.nt ? `<span class="tag cancel">${ev.nt === "cancelled" ? "Cancelled" : "Postponed"}</span>` : "");
// What families need to know about a home: when it is lit, how to see it, parking, access, the radio station
const VISIT = { drive: "Drive by", walk: "Walk by", both: "Drive or walk" }, PARK = { free: "Free parking nearby", street: "Street parking", none: "Hard to park" };
const homeChips = (p) => [p.lon && "Lights on " + p.lon, VISIT[p.visit], p.radio && "Tune to " + p.radio, p.acc && "Stroller friendly", PARK[p.parking]].filter(Boolean);
const homeTags = (p, n = 3) => { const c = homeChips(p).slice(0, n); return c.length || p.tonight ? `<div class="tags">${p.tonight ? `<span class="tag conf">${p.tonightNear ? "Seen lit on site tonight" : "Reported lit tonight"} · ${p.tonight}</span>` : ""}${c.map((t) => `<span class="tag ice">${esc(t)}</span>`).join("")}</div>` : ""; };
// "Lights are on tonight": one tap from a visitor, counted per night
const nightKey = (p) => "scl-on-" + p.id + "-" + new Date().toLocaleDateString("en-CA");
const onButton = (p) => { let done = false; try { done = !!localStorage.getItem(nightKey(p)); } catch {} return `<button class="onbtn${done ? " done" : ""}" type="button" data-lightson="${esc(p.id)}" ${done ? "disabled" : ""}><span aria-hidden="true">💡</span> ${done ? "Thanks, noted as lit" : "I saw it lit tonight"}${p.tonight ? ` <b>${p.tonight} tonight</b>` : ""}</button>${done ? "" : `<p class="onhint">If you share your location we mark it "seen on site" when you are within about a quarter mile. Otherwise it counts as a report.</p>`}`; };
// Where you are right now, only if you allow it (asked when you tap, never before)
const whereNow = () => new Promise((res) => {
  if (!navigator.geolocation) return res(null);
  const go = () => navigator.geolocation.getCurrentPosition((q) => res({ lat: q.coords.latitude, lng: q.coords.longitude }), () => res(null), { timeout: 6000, maximumAge: 120000 });
  try { navigator.permissions ? navigator.permissions.query({ name: "geolocation" }).then((r) => (r.state === "denied" ? res(null) : go())).catch(go) : go(); } catch { go(); }
});
// Installer attribution: a home installed by a professional links to that company's profile page
const instLink = (p) => (p.inst ? `<a class="instlink" href="/installer/${esc(p.inst.slug)}">${esc(p.inst.name)}</a>` : "");
const byLine = (p) => (p.kind === "installer" ? (p.inst ? instLink(p) : esc(p.biz)) : "Posted by " + esc(p.biz));
const instLine = (p) => (p.kind !== "installer" && p.inst ? `<div class="meta instby">Installed by ${instLink(p)}${p.inst.ok ? ` <span class="instok" title="Confirmed by the installer" aria-label="Confirmed by the installer">&#10003;</span>` : ""}</div>` : "");
function instItem(p, x = null, i = 99) {
  const ph = p.photos || [], k = "i:" + p.id, f = favs.has(hfav(p)), sn = SEASONS[p.season] ? SEASONS[p.season].short : "";
  return `<article class="item home${state.sel === k ? " sel" : ""}" data-key="${esc(k)}"><div class="thumb${ph.length ? " has-photo" : ""}">${ph.length ? photoImg({ src: photoUrl(ph[0]) }, i < 2, 320, 120) : ""}<span class="when">Home</span>${bChip(p)}${x ? `<span class="stopn" title="Stop ${x.n}">${x.n}</span>` : ""}</div><div class="ibody"><div class="pv-top"><h3>${esc(p.title)}</h3><span class="pv-acts">${awayTag({ lat: p.plat, lng: p.plng })}<button class="shr" type="button" data-share="${esc(k)}" aria-label="Share ${esc(p.title)}" title="Share">${SHARE}</button><button class="star" type="button" data-fav="${esc(hfav(p))}" aria-pressed="${f}" aria-label="${f ? "Remove from" : "Add to"} my favorites">${HEART}</button></span></div><div class="meta">${byLine(p)} · ${esc(p.city)}</div>${instLine(p)}<div class="dates">${esc(sn)} display · Free to view</div>${homeTags(p)}${x ? legLine(x) : ""}<div class="tags">${p.f ? `<span class="tag feat">Featured</span>` : ""}<span class="tag ice">Home</span>${p.kind === "installer" ? `<span class="tag">Professional installer</span>` : ""}${ph.length > 1 ? `<span class="tag">${ph.length} photos</span>` : ""}</div></div></article>`;
}
// Quick picks above the events list; they set the same date and cost filters as the chips
function nextSat() { const [y, m, d] = TODAY.split("-").map(Number), dt = new Date(y, m - 1, d), wd = dt.getDay(); if (wd === 0 || wd === 6) return TODAY; dt.setDate(d + 6 - wd); return dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0") + "-" + String(dt.getDate()).padStart(2, "0"); }
const sortHtml = () => `<label class="sortl"><span class="sortw">Sort</span> <select class="sortsel" id="sortSel" aria-label="Sort places">${SORTS.map(([v, l]) => `<option value="${v}"${state.sort === v ? " selected" : ""}>${l}</option>`).join("")}</select></label>`;
function quickPicks() {
  const q = [["date", TODAY, "Tonight"], ["weekend", "1", "This weekend"], ["cost", "free", "Free"]];
  const nf = activeFilters().length;
  return `<div class="quick" role="group" aria-label="Quick picks"><button type="button" class="qnear" data-near aria-label="Zoom the map to places near me"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>Near me</button>${q.map(([f, v, l]) => `<button type="button" data-quick="${f}" data-v="${v}" aria-pressed="${f === "weekend" ? state.weekend : state[f] === v}">${l}</button>`).join("")}<button type="button" class="qf${fOpen ? " open" : ""}" data-openfilters aria-haspopup="dialog" aria-expanded="${fOpen}">Filters${nf ? ` <span class="fn">${nf}</span>` : ""}</button>${isPhone() ? "" : sortHtml()}</div>`;
}
const LIST_PAGE = 60; let listVis = [], listShown = 0, listSig = "", listPageSig = "", listIO = null;
// Paid installer cards go at the top of the list, right behind the Featured places (which sort first).
function listWithSponsors(items, tops) {
  const cards = items.map((it, i) => listCard(it, i)); if (!tops.length) return cards.join("");
  let at = 0; while (at < items.length && items[at].f) at++;
  cards.splice(at, 0, ...tops.map(sponsorCard)); return cards.join("");
}
function listCard(it, i) { return it.t === "e" ? evItem(it.o, i) : instItem(it.o, null, i); }
// the next page of cards is added when the end of the list scrolls into view
function moreCards(upTo) {
  const list = document.querySelector("#pbody .list"); if (!list || listShown >= listVis.length) return;
  const to = Math.min(listVis.length, Math.max(upTo || 0, listShown + LIST_PAGE));
  list.insertAdjacentHTML("beforeend", listVis.slice(listShown, to).map((it, i) => listCard(it, listShown + i)).join("")); listShown = to;
  const sen = $("#listmore"); if (sen && listShown >= listVis.length) sen.remove();
}
// "Route these": the places in view as driving routes. Maps apps take about 9 stops at a time, so a longer list is split into the
// fewest routes of 9 or fewer (7, 7 and 6 for 20 places); each route starts where the last one ended, and stops can be ticked off.
// Past ROUTE_CAP places in view the list is too long to drive, so the map has to be zoomed in first.
const ROUTE_CAP = 45;
const ROUTE_ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="19" r="2.2"/><circle cx="18" cy="5" r="2.2"/><path d="M8.2 19H15a3.5 3.5 0 000-7H9a3.5 3.5 0 010-7h6.8"/></svg>';
function routeHint(vis) {
  if (!mapReady) return "The map is still loading";
  if (!vis.length) return "No places in view to route";
  if (vis.length > ROUTE_CAP) return `Zoom in to ${ROUTE_CAP} or fewer places to route them (${vis.length} in view)`;
  return "";
}
// The "Route these" pill on the map (not in the list). Desktop: right of the ••• circle. Phone: above the list, at the right, moving with it;
// when the list is nearly full it slides into the list header. It routes the places in the map view and only shows on the Places tab.
const rtPill = () => document.getElementById("rtpill");
// A dot is selected and its card is open: the pill then routes to that one place ("Route this") instead of every place in view.
const pinnedPlace = () => { const pv = document.getElementById("preview"); if (!pv || pv.hidden || !state.sel || state.detail) return null; const it = findKey(state.sel); return it || null; };
function updateRoutePill(vis) {
  const b = rtPill(); if (!b) return;
  const on = state.tab === "events" && !state.detail; b.hidden = !on; if (!on) return;
  const one = pinnedPlace(), lbl = b.querySelector("span"); if (lbl) lbl.textContent = one ? "Route this" : "Route these";
  const hint = one ? (mapReady ? "" : "The map is still loading") : routeHint(vis || listVis), n = hint || one ? 0 : routeLegs(vis || listVis).length;
  b.setAttribute("aria-disabled", hint ? "true" : "false"); b.dataset.hint = hint;
  b.title = hint || (one ? "Open a driving route to this place" : n > 1 ? `Open ${n} driving routes through these places` : "Open a driving route through these places");
  positionRoutePill();
}
function positionRoutePill() {
  const b = rtPill(); if (!b || b.hidden) return;
  // On a phone the pill must sit above the list panel, so it lives at the top level of the page; elsewhere it lives in the top bar
  if (isPhone()) { if (b.parentElement !== document.body) document.body.appendChild(b); } else { const row = document.querySelector(".searchrow"); if (row && b.parentElement !== row) row.appendChild(b); }
  if (!isPhone()) { b.classList.remove("docked"); b.style.top = b.style.left = b.style.right = ""; return; }
  const r = document.getElementById("panel").getBoundingClientRect(), h = document.querySelector("#phead .hrow"), c = document.querySelector("#phead .hcount");
  // a dot is selected: its card covers the list, so the pill rides on top of that card instead
  const pv = document.getElementById("preview"), pinCard = pv && !pv.hidden && document.body.classList.contains("pin-open") ? pv.getBoundingClientRect().top : null;
  // The pill steps left, out of the column of zoom and locate buttons, BEFORE its top reaches the bottom of that column (it used to wait until it was above it, so it slid over the locate button first).
  const ctl = document.querySelector(".maplibregl-ctrl-top-right"), cr = ctl && ctl.getBoundingClientRect(), clear = cr && cr.height ? Math.round(cr.bottom) + 24 : 284;
  b.classList.remove("docked"); const top = Math.round((pinCard != null ? pinCard : r.top) - 48); b.style.top = top + "px"; b.style.left = "auto"; b.style.right = top < clear ? "70px" : "14px"; // the list stops below the pill, so the pill always rides on top of it
}
{ const rp = rtPill(); if (rp) rp.addEventListener("click", () => { if (rp.dataset.hint) { toast(rp.dataset.hint, true); return; } routeFromView(); }); }
// While the list slides (drag or tap), keep the pill on it
let rpRaf = 0;
function followRoutePill(ms = 480) { const t0 = performance.now(); cancelAnimationFrame(rpRaf); const tick = () => { positionRoutePill(); if (performance.now() - t0 < ms) rpRaf = requestAnimationFrame(tick); }; tick(); }
// A stop for the route pop-up: name, a short line under it, where the maps app should go, and the pin (for ordering)
function toStop(x) {
  if (x.house) return { id: x.key, name: x.p.title, sub: [x.p.address, x.p.city].filter(Boolean).join(", "), dest: destOf(x), lat: x.lat, lng: x.lng };
  return { id: "e:" + x.id, name: x.n, sub: [x.v, x.city].filter(Boolean).join(", "), dest: destOf(x), lat: x.lat, lng: x.lng };
}
function routeFromView() {
  const one = pinnedPlace();
  if (one && map) { // the open card's place only
    const stop = one.kind === "ev" ? toStop(one.ev) : toStop({ house: true, key: state.sel, p: one.p, lat: one.p.plat, lng: one.p.plng, a: one.p.address ? one.p.address + ", " + one.p.city + ", CA" : "" });
    openRouteSheet({ title: "Route to this place", intro: "Your maps app opens a driving route to this place. Tick it when you have been there.", stops: [stop], app: mapsApp, onApp: (v) => { mapsApp = v; renderPanel(); } });
    return;
  }
  const items = listVis.slice(); if (routeHint(items) || !items.length) return;
  const stops = items.map((it) => it.t === "e" ? toStop(it.o) : toStop({ house: true, key: it.key, p: it.o, lat: it.lat, lng: it.lng, a: it.o.address ? it.o.address + ", " + it.o.city + ", CA" : "" }));
  if (!map) return;
  const c = map.getCenter(), og = state.start === "me" && state.me ? state.me : { lat: c.lat, lng: c.lng };
  let at = og; const pool = stops.slice(), ord = [];
  while (pool.length) { pool.sort((a, b) => miles(at, a) - miles(at, b)); at = pool.shift(); ord.push(at); }
  openRouteSheet({ title: "Route these places", intro: `Your maps app takes about 9 stops at a time, so ${ord.length > 9 ? "these " + ord.length + " places are split into routes of 9 or fewer" : "this is one route"}. Each route starts where the last one ended. Tick a stop when you have been there.`, stops: ord, app: mapsApp, onApp: (v) => { mapsApp = v; renderPanel(); } });
}
function openNightRoutes() {
  const st = routeStops(); if (!st.length) return;
  const og = routeOrigin(), startStop = state.start === "first" && !og && st.length > 1 ? st[0] : null;
  const origin = startStop || state.start === "me" ? "" : og ? og.lat + "," + og.lng : "";
  const stops = st.map(toStop), n = startStop ? stops.length - 1 : stops.length;
  openRouteSheet({ title: "Your favorites", key: "map", stops: startStop ? stops.slice(1) : stops, start: startStop ? stops[0] : null, origin, app: mapsApp, onApp: (v) => { mapsApp = v; renderPanel(); },
    intro: `Your maps app takes about 9 stops at a time, so ${n > 9 ? "your favorites are split into routes of 9 or fewer" : "this is one route"}. Each route starts where the last one ended. Tick a stop when you have been there.`,
    note: mapsApp === "apple" ? "Multi-stop routes in Apple Maps need iOS 18.4 or later. Older iPhones open with the first stop." : "" });
}
// Start the favorites route from a typed city (the list of about 300 cities is a suggestion list while typing, not a menu to scroll)
function askStartCity(sel) {
  const lab = sel.closest("label"); if (!lab) return;
  lab.innerHTML = `Start <input id="startCity" class="qcity" type="search" list="startCities" placeholder="Type a city" aria-label="Start city" autocomplete="off" enterkeyhint="go"><datalist id="startCities">${Object.keys(CITY).sort().map((c) => `<option value="${esc(c)}">`).join("")}</datalist>`;
  const inp = lab.querySelector("input"); inp.focus();
  const apply = () => { const m = Object.keys(CITY).find((c) => c.toLowerCase() === inp.value.trim().toLowerCase()); if (m) { state.start = m; renderPanel(); drawMap(); fitRoute(); } else renderPanel(); };
  inp.addEventListener("change", apply);
  inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); apply(); } else if (e.key === "Escape") { e.stopPropagation(); renderPanel(); } });
}
async function shareNight() {
  if (!favs.size) return;
  const url = location.origin + "/#night-" + [...favs].map(encodeURIComponent).join(","), title = "My favorites on SoCal Lights";
  if (await nativeShare({ title, text: `${favs.size} stops for a night of lights`, url })) return;
  if (matchMedia("(hover:hover) and (pointer:fine)").matches) { // on a computer: a normal email, subject and details first, signature below (same as sharing one event)
    try { await navigator.clipboard.writeText(url); } catch {}
    toast("Link copied. Opening your email…");
    location.href = "mailto:?subject=" + encodeURIComponent(title) + "&body=" + encodeURIComponent(`${favs.size} stops for a night of lights\r\n${url}`); return;
  }
  try { if (navigator.share) { await navigator.share({ title, text: `${favs.size} stops for a night of lights\n${url}` }); return; } } catch (err) { if (err && err.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(url); toast("Link to your favorites copied"); } catch { toast(url); }
}
// First visit: offer to use the location so distances and Nearest work; asked once, never up front
function showWelcome() {
  let seen = false; try { seen = !!localStorage.getItem("socal-welcomed"); } catch {}
  if (seen || state.me || $("#welcome") || state.detail || /^#[ehm]-/.test(location.hash)) return; // never over an open event (it hides the Back button) or for someone who arrived on a shared link
  const w = document.createElement("div"); w.id = "welcome"; w.setAttribute("role", "region"); w.setAttribute("aria-label", "Use your location");
  w.innerHTML = `<span>See what is close to you and how far it is.</span><button type="button" data-welcome="go">Use my location</button><button type="button" class="no" data-welcome="no" aria-label="No thanks">No thanks</button>`;
  document.body.appendChild(w);
  setTimeout(() => { if (w.isConnected) { w.remove(); try { localStorage.setItem("socal-welcomed", "1"); } catch {} } }, 15000); // offered once; ignored for 15 seconds counts as "no thanks"
}
// The offer comes once the person has started using the page (a tap, a key or a scroll, then a moment), or after 10 seconds of looking. It is not drawn while the list is first painting:
// a big card of text that appears at that moment becomes the page's largest paint and holds back the load measurement (Lighthouse LCP) for no reason.
function welcomeLater() {
  const EV = ["pointerdown", "keydown", "wheel", "touchstart", "scroll"];
  let done = false;
  const go = (wait) => { if (done) return; done = true; clearTimeout(idle); EV.forEach((t) => removeEventListener(t, first, true)); setTimeout(showWelcome, wait); };
  const first = () => go(1500), idle = setTimeout(() => go(0), 10000);
  EV.forEach((t) => addEventListener(t, first, { capture: true, passive: true }));
}
function renderPanel(opts) {
  counts();
  const head = $("#phead"), body = $("#pbody");
  if (state.tab !== "events" || state.detail) { const rp = rtPill(); if (rp) rp.hidden = true; } // the map's Route these pill belongs to the Places tab
  document.body.classList.toggle("detail-open", !!state.detail);
  if (!state.detail) dropDetailStep();
  if (state.detail) { head.hidden = true; body.innerHTML = detailHtml(state.detail); wireDetail(); return; }
  head.hidden = false;
  // One list of places: events and home displays together
  if (state.tab === "events") {
    const ctr = state.me || (mapReady ? map.getCenter() : null), dist = (o) => (ctr ? miles({ lat: ctr.lat, lng: ctr.lng }, { lat: o.lat, lng: o.lng }) : 0);
    const items = [
      ...E.filter(evMatch).map((e) => ({ t: "e", o: e, lat: e.lat, lng: e.lng, free: !!e.free, f: e.f === 2 ? 1 : 0, st: effStart(e), nm: e.n, key: "e:" + e.id })),
      ...SHOW.filter(instMatch).map((h) => ({ t: "i", o: h, lat: h.plat, lng: h.plng, free: true, f: h.f === 2 ? 1 : 0, st: TODAY, nm: h.title, key: "i:" + h.id })),
    ];
    const lead = (a, b) => b.f - a.f; // paid "top of the list" placements stay first in every order
    const soon = (a, b) => lead(a, b) || a.st.localeCompare(b.st) || a.nm.localeCompare(b.nm);
    items.sort(state.sort === "free" ? (a, b) => lead(a, b) || (b.free ? 1 : 0) - (a.free ? 1 : 0) || soon(a, b) : state.sort === "soon" ? soon : (a, b) => lead(a, b) || dist(a) - dist(b) || soon(a, b));
    const vis = items.filter((it) => inView(it.lng, it.lat) || state.sel === it.key || state.keep === it.key); // keep: the card you just came back from stays listed
    const liveEl = $("#live"); if (liveEl) { const msg = vis.length + (vis.length === 1 ? " place" : " places") + " in view"; if (liveEl.textContent !== msg) liveEl.textContent = msg; }
    const act = activeFilters();
    head.innerHTML = `<div class="hrow"><span class="hcount"><b>${vis.length.toLocaleString("en-US")}</b> place${vis.length === 1 ? "" : "s"}<span class="hin"> in view</span></span>${isPhone() ? `<span class="hright">${sortHtml()}</span>` : ""}</div>${quickPicks()}${act.length ? `<div class="actchips">${act.map(([k, l]) => `<button type="button" class="achip" data-clear="${esc(k)}" aria-label="Remove filter ${esc(l)}">${esc(l)} <span aria-hidden="true">✕</span></button>`).join("")}<button type="button" class="linkbtn" data-clear="all">Clear all</button></div>` : ""}`;
    const tops = bannerOn && !state.detail && state.tab !== "plan" ? topSponsors(viewRegions()) : [], topSig = tops.map((t) => t.id).join(",");
    const rest = "#" + state.sel + "#" + state.keep + "#" + favs.size + "#" + state.sort + "#" + (state.me ? 1 : 0);
    const sig = topSig + "@" + vis.map((it) => it.key).join("|") + rest;
    const pageSig = vis.length > LIST_PAGE ? topSig + "@" + vis.slice(0, LIST_PAGE).map((it) => it.key).join("|") + rest : ""; // only the first page of cards is on screen; the rest is drawn from listVis as you scroll
    if (opts && opts.quiet && sig === listSig) return; // the map moved but the same places are in view: leave the list alone
    if (opts && (opts.quiet || opts.keepPage) && pageSig && pageSig === listPageSig) { listSig = sig; listVis = vis; updateRoutePill(vis); return; } // the first page of cards is the same ones (the whole list arrived, or the map moved a little): keep them and their photos as they are
    listPageSig = pageSig;
    listSig = sig; listVis = vis; listShown = Math.min(vis.length, LIST_PAGE); updateRoutePill(vis);
    body.innerHTML = vis.length ? `<h2 class="sr">Places in view</h2><div class="list">${listWithSponsors(vis.slice(0, listShown), tops)}</div>${listShown < vis.length ? `<div id="listmore" class="listmore" aria-hidden="true"></div>` : ""}${teaser()}${IN_APP ? "" : `<p class="keepfree"><button type="button" class="linkbtn" data-support>Enjoying SoCal Lights? Keep it free ♥</button></p>`}<p class="copyline">\u00a9 ${new Date().getFullYear()} Forza-TEK. SoCal Lights. All rights reserved.</p>`
      : !E.length ? `<div class="empty" role="alert">Events couldn't load. Check your connection and try again.<button class="linkbtn" type="button" id="retryload">Try again</button></div>`
      : !state.all && !state.city && !E.some((e) => (e.sn || "christmas") === state.season) ? `<div class="empty">No ${esc((SEASONS[state.season] || {}).short || "seasonal")} events are listed yet. We start adding them about six weeks ahead, so check back soon. Know of one? <a href="/add-event">Add an event</a>.</div>`
      : state.q ? `<div class="empty">No places match \u201c${esc(state.q)}\u201d.${(() => { const d = didYouMean(state.q); return d.length ? ` Did you mean ${d.map((c) => `<button class="linkbtn" type="button" data-sc="${esc(c)}">${esc(c)}</button>`).join(" or ")}?` : ""; })()}<button class="linkbtn" type="button" id="clearq">Clear search</button></div>`
      : `<div class="empty">No places in this part of the map.<button class="linkbtn" type="button" id="showall">Show all of Southern California</button></div>`;
    watchTopCards(body);
  } else if (state.tab === "shop") {
    if (!SHOP) { head.innerHTML = ""; body.innerHTML = `<p class="muted" style="padding:16px 4px">Loading the shop…</p>`; loadShop().then(() => { if (state.tab === "shop") renderPanel(); }).catch(() => { body.innerHTML = `<p class="muted" style="padding:16px 4px">The shop could not load. Please try again.</p>`; }); return; }
    const cats = shopCats(), c = cats[Math.min(state.shopCat, cats.length - 1)];
    head.innerHTML = `<div class="hrow"><button class="chip" type="button" data-pop="shopseason" aria-haspopup="true" aria-label="Choose a season to shop for"><span class="sico" aria-hidden="true">${phaseFor(shopSeason(), TODAY).icon}</span><span>Shop for ${esc(SEASONS[shopSeason()].short || SEASONS[shopSeason()].label)}</span><svg class="caret" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7l5 5 5-5"/></svg></button></div><div class="quick" role="group" aria-label="Shop categories">${cats.map(([l], i) => `<button type="button" data-shop="${i}" aria-pressed="${cats.indexOf(c) === i}">${esc(l)}</button>`).join("")}</div>`;
    body.innerHTML = `<div class="shopgrid">${safeUrl(SITE.donateUrl) ? `<a class="shopcard shopsupport" href="${esc(safeUrl(SITE.donateUrl))}" target="_blank" rel="noopener"><span class="shopem" aria-hidden="true">♥</span><span class="shoptx">Donate</span><span class="shopgo">${esc(SITE.donateLabel)} ↗</span></a>` : ""}${c[1].map(([em, l, q]) => `<a class="shopcard" href="${amzUrl(q)}" target="_blank" rel="sponsored noopener"><span class="shopem" aria-hidden="true">${em}</span><span class="shoptx">${esc(l)}</span><span class="shopgo">Amazon ↗</span></a>`).join("")}</div><p class="meta" style="padding:4px 14px 14px">As an Amazon Associate we earn from qualifying purchases, at no extra cost to you.</p>`;
  } else {
    // Favorites use the same layout as Places: buttons row, count line, then the cards
    const st = routeStops();
    if (state.start === "me" && st.length) locateMe(false);
    let prev = routeOrigin(), total = 0, mins = 0;
    const legs = st.map((ev, i) => { let l = null; if (prev) { const m = miles(prev, ev) * 1.3, mn = Math.max(5, Math.round(m * 1.6)); total += m; mins += mn; l = { mi: Math.round(m), min: mn, from: i === 0 ? (state.start === "me" ? "your location" : state.start) : "stop " + i }; } prev = ev; return l; });
    // With "My location" we leave out the starting point, so the maps app starts from wherever the phone is right now.
    const pts = st.map(destOf), og = routeOrigin();
    const origin = state.start === "me" ? "" : og ? og.lat + "," + og.lng : pts[0];
    // "First stop" as the start means that stop is where the trip begins, so the routes cover the stops after it. Routes hold 9 stops at most (see tour.js).
    const startStop = state.start === "first" && !og && st.length > 1 ? st[0] : null;
    const nRoutes = routeLegs(startStop ? st.slice(1) : st).length;
    const dur = mins >= 60 ? Math.floor(mins / 60) + " hr" + (mins % 60 ? " " + (mins % 60) + " min" : "") : mins + " min";
    const startSel = `<label class="qsel">Start <select id="startFrom" aria-label="Start from"><option value="me" ${state.start === "me" ? "selected" : ""}>My location</option><option value="first" ${state.start === "first" ? "selected" : ""}>First stop</option>${state.start && state.start !== "me" && state.start !== "first" ? `<option value="${esc(state.start)}" selected>${esc(state.start)}</option>` : ""}<option value="__city">A city…</option></select></label>`;
    const mapsSel = `<button type="button" class="qchg" data-mapschange aria-label="Maps app: ${MAPS[mapsApp]}. Change" title="Change the maps app">${MAPS[mapsApp]}<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>`;
    head.innerHTML = `<div class="hrow"><span class="hcount"><b>${st.length}</b> stop${st.length === 1 ? "" : "s"}${st.length && total >= 1 ? `<span class="hmv"> · about ${Math.round(total)} mi · ${dur}</span>` : ""}</span>${nightHelp ? "" : `<button type="button" class="helpbtn" data-nhelp="1" aria-label="How Favorites work" title="How Favorites work">?</button>`}</div>${st.length ? `<div class="quick" role="group" aria-label="Route options"><button type="button" class="qgo" data-nroute title="Open ${nRoutes > 1 ? nRoutes + ' driving routes' : 'the driving route'} in ${MAPS[mapsApp]}">${ROUTE_ICON}<span>Route these${nRoutes > 1 ? " · " + nRoutes + " routes" : ""}</span></button>${startSel}${mapsSel}${state.shared ? "" : `<button type="button" class="qshare qicon" data-nshare aria-label="Share my favorites" title="Share">${SHARE}</button>`}</div>` : ""}${state.shared ? `<div class="sharedbar"><span>Favorites shared with you</span><button type="button" data-nsave>Add to my favorites</button><button type="button" data-nclose>Close</button></div>` : ""}`;
    const sf = $("#startFrom"); if (sf) sf.onchange = (e) => { if (e.target.value === "__city") { askStartCity(sf); return; } state.start = e.target.value; if (state.start === "me") locateMe(true); renderPanel(); drawMap(); fitRoute(); };
    const ms = $("#mapsSel"); if (ms) ms.onchange = (e) => setMapsApp(e.target.value);
    if (!st.length) { body.innerHTML = nightHelp ? helpHtml(0) : `<div class="empty">No stops yet. Tap the heart on any place to add it.</div>`; return; }
    const notes = [];
    if (state.start === "me" && !state.me) notes.push(state.meErr ? esc(state.meErr) : "Finding your location…");
    const nights = [...new Set(st.filter((e) => !e.house && e.s === e.e).map((e) => fmt(e.s)))];
    if (nights.length) notes.push(`One-night events: ${nights.join(", ")}.`);
    if (mapsApp === "apple" && st.length > 1) notes.push("Multi-stop routes in Apple Maps need iOS 18.4 or later. Older iPhones open with the first stop.");
    body.innerHTML = (nightHelp ? helpHtml(st.length) : "") + `<h2 class="sr">Your favorites</h2><div class="list">${st.map((ev, i) => (ev.house ? instItem(ev.p, { n: i + 1, leg: legs[i] }) : evItem(ev, i, { n: i + 1, leg: legs[i] }))).join("")}</div>${notes.length ? `<div class="routenotes">${notes.map((n) => `<p><span aria-hidden="true">i</span>${n}</p>`).join("")}</div>` : ""}`;
  }
  if (listIO) listIO.disconnect(); const sen = $("#listmore"); if (sen && window.IntersectionObserver) { listIO = new IntersectionObserver((en) => { if (en.some((e) => e.isIntersecting)) moreCards(); }, { root: scroller(), rootMargin: "600px" }); listIO.observe(sen); }
  body.querySelectorAll("[data-goseason]").forEach((b) => (b.onclick = () => { setSeason(b.dataset.goseason); scroller().scrollTop = 0; }));
  const cq = $("#clearq"); if (cq) cq.onclick = () => { const q = $("#q"); q.value = ""; state.q = ""; closeSuggestions(); applyFilters(); q.focus(); };
  const sa = $("#showall"); if (sa) sa.onclick = () => { state.city = ""; applyFilters(); fitSoCal(true); };
}
document.getElementById("panel").addEventListener("click", (e) => { const h = e.target.closest("[data-nhelp]"); if (h) setNightHelp(h.dataset.nhelp === "1"); });
$("#pbody").addEventListener("click", (e) => {
  const mp = e.target.closest("[data-maps]"); if (mp) { e.stopPropagation(); setMapsApp(mp.dataset.maps); return; }
  const f = e.target.closest("[data-fav]");
  if (f) { e.stopPropagation(); const id = f.dataset.fav; const was = favs.has(id); was ? favs.delete(id) : favs.add(id); remind(id, !was); saveFavs(); if (was && state.tab === "plan" && !state.detail) { state.hot = null; closePin(); } if (state.tab === "plan" && !favs.size) { setTab("events"); if (isPhone()) setSheet("peek"); fitSoCal(true); return; } renderPanel(); drawMap(); return; }
  const it = e.target.closest(".item"); if (it && !e.target.closest("button,a,input,select")) { selectKey(it.dataset.key, "list"); if (e.target.closest(".tile,.thumb") && state.detail !== it.dataset.key) openDetail(it.dataset.key); }
});
$("#phead").addEventListener("change", (e) => { if (e.target.id === "sortSel") { state.sort = e.target.value; renderPanel(); scroller().scrollTop = 0; } });
$("#pbody").addEventListener("click", (e) => {
  if (e.target.closest("[data-support]")) { openSupport(); return; }
  const cl = e.target.closest("[data-cal]"); if (cl) { e.stopPropagation(); addToCalendar(cl.dataset.cal); return; }
  const sh = e.target.closest("[data-share]"); if (sh) { e.stopPropagation(); shareItem(sh.dataset.share); }
  const lo = e.target.closest("[data-lightson]"); if (lo && !lo.disabled) {
    e.stopPropagation(); const id = lo.dataset.lightson; lo.disabled = true;
    whereNow().then((pos) => fetch("/api/posts/" + encodeURIComponent(id) + "/on", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(pos || {}) })).then((r) => r.json()).then((j) => {
      try { const p = SHOW.find((x) => x.id === id); if (p) { try { localStorage.setItem(nightKey(p), "1"); } catch {} p.tonight = j.n || 1; } } catch {}
      lo.classList.add("done"); lo.innerHTML = `<span aria-hidden="true">💡</span> Thanks, noted as lit <b>${j.n || 1} tonight</b>`; const hint = lo.nextElementSibling; if (hint && hint.classList.contains("onhint")) hint.remove(); toast(j.mine ? "Thanks. Marked as seen on site." : "Thanks. Other families will see it's lit.");
    }).catch(() => { lo.disabled = false; toast("Couldn't send that. Try again."); });
  }
});
$("#phead").addEventListener("click", (e) => {
  const ns = e.target.closest("[data-nshare]"); if (ns) { shareNight(); return; }
  if (e.target.closest("[data-nsave]")) { state.shared.forEach((id) => { favs.add(id); remind(id, true); }); state.shared = null; saveFavs(); counts(); renderPanel(); drawMap(); toast("Added to your favorites"); return; }
  if (e.target.closest("[data-nclose]")) { state.shared = null; renderPanel(); drawMap(); return; }
  if (e.target.closest("[data-nroute]")) { openNightRoutes(); return; }
  const rt = e.target.closest("[data-route]");
  if (rt) { if (rt.dataset.hint) { toast(rt.dataset.hint, true); return; } routeFromView(); return; }
  const of = e.target.closest("[data-openfilters]"); if (of) { fOpen ? closeFilters() : openFilters(of); renderPanel(); return; }
  const cl = e.target.closest("[data-clear]"); if (cl) { clearFilter(cl.dataset.clear); return; }
  const sc = e.target.closest("[data-pop=shopseason]"); if (sc) { toggleSeasonPick(sc, "shop"); return; }
  const sb = e.target.closest("[data-shop]"); if (sb) { state.shopCat = +sb.dataset.shop; renderPanel(); scroller().scrollTop = 0; return; }
  const nb = e.target.closest("[data-near]"); if (nb) { nearWanted = true; if (state.me) zoomNear(); else locateMe(true); return; }
  const b = e.target.closest("[data-quick]"); if (!b) return;
  const f = b.dataset.quick, v = b.dataset.v;
  if (f === "date") { state.date = state.date === v ? "" : v; if (state.date) state.weekend = false; } else if (f === "weekend") { state.weekend = !state.weekend; if (state.weekend) state.date = ""; } else state.cost = state.cost === v ? "all" : v;
  applyFilters();
});
$("#pbody").addEventListener("mouseover", (e) => { const it = e.target.closest(".item"); setHot(it ? it.dataset.key : null); });
$("#pbody").addEventListener("mouseleave", () => setHot(null));
function markItems() { document.querySelectorAll(".item").forEach((el) => el.classList.toggle("sel", el.dataset.key === state.sel)); }

/* ---------- full-size photo viewer ---------- */
const lbOff = (it) => (playAttr(it.kind === "ev" ? it.ev : it.p) ? 1 : 0); // slides before the first photo (the video)
function lbItems(it) {
  if (!it) return [];
  if (it.kind === "ev") return photosOf(it.ev, true).filter((q) => !q.play).map((q) => ({ src: q.src, fb: q.fb || "", credit: q.credit || "", link: safeUrl(q.link) || "" }));
  return (it.p.photos || []).map((k) => ({ src: photoUrl(k), fb: "", credit: "", link: "" }));
}
let lbEl = null, lbBack = null;
function closeLightbox() {
  if (!lbEl) return;
  document.removeEventListener("keydown", lbKey, true); lbEl.remove(); lbEl = null; document.body.classList.remove("lb-open");
  if (lbBack && lbBack.isConnected) lbBack.focus({ preventScroll: true }); lbBack = null;
}
function lbKey(e) {
  if (!lbEl) return;
  const tr = lbEl.querySelector(".lbtrack");
  if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); closeLightbox(); }
  else if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); e.stopImmediatePropagation(); tr.scrollBy({ left: (e.key === "ArrowRight" ? 1 : -1) * tr.clientWidth, behavior: "smooth" }); }
}
function openLightbox(items, start = 0, title = "") {
  if (!items.length) return;
  closeLightbox(); lbBack = document.activeElement;
  const many = items.length > 1;
  lbEl = document.createElement("div"); lbEl.id = "lightbox"; lbEl.setAttribute("role", "dialog"); lbEl.setAttribute("aria-modal", "true"); lbEl.setAttribute("aria-label", (title || "Photos") + ", full size");
  lbEl.innerHTML = `<div class="lbtrack">${items.map((q, i) => `<div class="lbslide" data-credit="${esc(q.credit)}" data-link="${esc(q.link)}"><img src="${esc(secure(q.src))}"${q.fb ? ` data-fb="${esc(q.fb)}"` : ""} alt="${esc(title)}${many ? `, photo ${i + 1} of ${items.length}` : ""}" referrerpolicy="no-referrer" draggable="false"></div>`).join("")}</div>
    <button class="lbx" type="button" aria-label="Close photos">${`<svg width="16" height="16" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12"/></svg>`}</button>
    ${many ? `<button class="lbn l" type="button" data-lb="-1" aria-label="Previous photo">${ARW_L}</button><button class="lbn r" type="button" data-lb="1" aria-label="Next photo">${ARW_R}</button><span class="lbcount">${start + 1} / ${items.length}</span>` : ""}
    <a class="lbcredit" target="_blank" rel="noopener" hidden></a>`;
  document.body.appendChild(lbEl); document.body.classList.add("lb-open");
  const tr = lbEl.querySelector(".lbtrack"), cr = lbEl.querySelector(".lbcredit"), cnt = lbEl.querySelector(".lbcount");
  const show = () => { const i = Math.round(tr.scrollLeft / tr.clientWidth), sl = tr.children[i]; if (cnt) cnt.textContent = i + 1 + " / " + items.length;
    if (sl && sl.dataset.credit) { cr.hidden = false; cr.textContent = sl.dataset.credit; if (sl.dataset.link) { cr.href = sl.dataset.link; cr.removeAttribute("aria-disabled"); } else cr.removeAttribute("href"); } else cr.hidden = true; };
  tr.addEventListener("scroll", show, { passive: true });
  tr.scrollLeft = start * tr.clientWidth; show();
  lbEl.addEventListener("click", (e) => {
    const g = e.target.closest("[data-lb]"); if (g) { tr.scrollBy({ left: +g.dataset.lb * tr.clientWidth, behavior: "smooth" }); return; }
    if (e.target.closest(".lbx") || !e.target.closest("img,.lbn,.lbcredit")) closeLightbox();
  });
  lbEl.addEventListener("error", (e) => { const i = e.target; if (i instanceof HTMLImageElement && i.dataset.fb) { i.src = i.dataset.fb; i.removeAttribute("data-fb"); } }, true);
  document.addEventListener("keydown", lbKey, true);
  lbEl.querySelector(".lbx").focus({ preventScroll: true });
}
/* ---------- event details (blurb and link) load when an event is opened ---------- */
// The event list leaves out each event's blurb (b) and link (u), about 40% of its bytes. GET /api/events/<id> has them: they are fetched when the details page (or the map card) opens, kept in memory for the visit,
// and filled into the open page in place, so nothing jumps. The service worker keeps the answers for events you opened, so they still open with no signal; otherwise a short note and a Try again button show.
const HEAVY = ["b", "u", "vid", "vf"], DETAIL = new Map(), DFETCH = new Map(), DERR = new Map();
const hasDetail = (ev) => "b" in ev;
function loadDetail(ev) {
  if (hasDetail(ev)) return Promise.resolve(ev);
  const id = ev.id, kept = DETAIL.get(id);
  if (kept) { HEAVY.forEach((k) => (ev[k] = kept[k])); if (kept.ch) ev.ch = kept.ch; return Promise.resolve(ev); }
  if (DFETCH.has(id)) return DFETCH.get(id);
  DERR.delete(id);
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 15000);
  const p = fetch("/api/events/" + encodeURIComponent(id), { signal: ctl.signal })
    .then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then((d) => {
      const got = {}; HEAVY.forEach((k) => (got[k] = typeof d[k] === "string" ? d[k] : "")); if (d.ch) got.ch = d.ch; DETAIL.set(id, got);
      const cur = E.find((x) => x.id === id); HEAVY.forEach((k) => { ev[k] = got[k]; if (cur) cur[k] = got[k]; }); if (got.ch) { ev.ch = got.ch; if (cur) cur.ch = got.ch; }
      return ev;
    })
    .catch((err) => { DERR.set(id, err instanceof TypeError || (err && err.name === "AbortError") || navigator.onLine === false ? "net" : "http"); throw err; })
    .finally(() => { clearTimeout(timer); DFETCH.delete(id); });
  DFETCH.set(id, p); return p;
}
const infoBtn = (ev, url) => (url ? `<a class="abtn" href="${esc(infoUrl(affUrl(url), ev.n, ev.city || ""))}" target="_blank" rel="noopener${isAff(url) ? " sponsored" : ""}" aria-label="Event info" title="Event info"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/></svg></a>` : "");
// The homes entered in a contest (the first 12 and the total, from GET /api/events/c-<slug>): a swipeable strip on the details card
const homesBox = (ev) => {
  const h = ev.ch; if (!h) return "";
  const ph = contestImage(h.name || ev.n, h.logo); // a home with no photo shows the contest's logo, or an icon drawn from its name
  const tile = (x) => { const dest = x.address || (x.lat + "," + x.lng); return `<div class="chm"><a class="chl" href="/c/${esc(h.slug)}">${x.photo ? `<img src="/api/photo/${esc(x.photo)}" alt="${esc(x.name)} lights" loading="lazy" width="180" height="135" onerror="this.onerror=null;this.src='${esc(ph)}';this.className='fb'">` : `<span class="chn"><img src="${esc(ph)}" alt="" width="56" height="56" loading="lazy"></span>`}<b>${esc(x.name)}</b><span>${esc(x.address)}</span></a><span class="chb"><a class="chd" href="${esc(routeUrl(mapsApp, [dest], ""))}" ${navAttr([dest], "")} target="_blank" rel="noopener" aria-label="Directions to ${esc(x.name)}">Directions</a><a class="chd" href="/#m-${esc(x.id)}" aria-label="On map: ${esc(x.name)}">On map</a></span></div>`; };
  return `<section class="chomes" id="dhomes" aria-label="Homes entered"><h3>Homes entered${h.total ? ` (${h.total})` : ""}</h3>${h.homes.length ? `<div class="chstrip">${h.homes.map(tile).join("")}</div><div class="chlinks">${h.total > h.homes.length ? `<a class="chall" href="/c/${esc(h.slug)}">See all ${h.total} homes &rsaquo;</a>` : ""}<a class="chall" href="/c/${esc(h.slug)}#tour">Route all ${h.total} homes &rsaquo;</a></div>` : `<p class="meta">No homes entered yet. Be the first to enter.</p>`}</section>`;
};
const contestBtn = (ev, url) => (String(ev.id).startsWith("c-") && url ? `<a class="contestgo" href="${esc(url)}">Enter your home or vote &rsaquo;</a>` : "");
// the blurb's place while it loads: a grey block as tall as a typical blurb, or (when it could not load) a short note with Try again
const blurbPending = (err) => err
  ? `<p class="blurb dstatus" id="dblurb">${err === "http" ? "Couldn't load the details." : "Details need a connection."} <button class="retry" type="button" id="dretry">Try again</button></p>`
  : `<p class="blurb skel" id="dblurb" aria-busy="true"></p>`;
const swap = (sel, html) => { const el = $(sel); if (!el) return; const t = document.createElement("template"); t.innerHTML = html.trim(); el.replaceWith(t.content); };
function startDetail(ev) {
  if (hasDetail(ev) || DERR.has(ev.id)) return;
  const key = "e:" + ev.id, still = () => state.detail === key;
  loadDetail(ev).then(() => { if (still()) showDetail(ev); }).catch(() => { if (still()) { swap("#dblurb", blurbPending(DERR.get(ev.id))); wireRetry(ev); } });
}
function wireRetry(ev) { const b = $("#dretry"); if (b) b.onclick = () => { DERR.delete(ev.id); swap("#dblurb", blurbPending("")); startDetail(ev); }; }
// A home's video: a YouTube or Vimeo link (the same Watch button as events) or an uploaded clip Admin approved. Nothing is loaded until the button is tapped.
const PLAY = '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
// One gallery: an item's video is its first slide (tap to play; nothing loads from YouTube or Vimeo until then), then its photos.
const playAttr = (x) => { const v = x.vid ? parseVideo(x.vid) : null; return v ? `data-vid="${esc(v.embed)}" data-watch="${esc(v.watch)}"` : x.vf ? `data-clip="${esc(x.vf)}"` : ""; };
const vslide = (pl, img) => `<div class="vs">${img}<button type="button" class="vidbtn vbig" ${pl} aria-label="Play the video">${PLAY}</button></div>`;
function homeVideo(p) {
  const v = p.vid ? parseVideo(p.vid) : null;
  if (v) return `<button type="button" class="vidbtn" data-vid="${esc(v.embed)}" data-watch="${esc(v.watch)}">${PLAY}<span>Watch the video</span><small>${v.kind === "vimeo" ? "Vimeo" : "YouTube"}</small></button>`;
  return p.vf ? `<button type="button" class="vidbtn" data-clip="${esc(p.vf)}">${PLAY}<span>Watch the video</span><small>Video</small></button>` : "";
}
// A tapped video opens full screen in the photo viewer's frame (close button, Esc, tap outside). Nothing loads from YouTube or Vimeo until the tap.
document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest("[data-clip],[data-vid]"); if (!b) return;
  e.preventDefault(); openVideo(b);
});
function openVideo(b) {
  closeLightbox(); lbBack = b;
  const clip = b.dataset.clip, embed = b.dataset.vid;
  const media = clip ? `<video class="lbvid lbclip" controls playsinline autoplay preload="metadata" aria-label="Video"></video>` : "";
  lbEl = document.createElement("div"); lbEl.id = "lightbox"; lbEl.className = "lbvideo"; lbEl.setAttribute("role", "dialog"); lbEl.setAttribute("aria-modal", "true"); lbEl.setAttribute("aria-label", "Video, full screen");
  lbEl.innerHTML = `<div class="lbtrack"><div class="lbslide">${media}</div></div><button class="lbx" type="button" aria-label="Close video"><svg width="16" height="16" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12"/></svg></button>${clip ? "" : '<a class="lbcredit" target="_blank" rel="noopener">Open in a new tab</a>'}`;
  if (clip) { const v = lbEl.querySelector(".lbvid"); v.src = clip; const go = () => { try { const f = v.requestFullscreen || v.webkitRequestFullscreen || v.webkitEnterFullscreen; if (f) Promise.resolve(f.call(v)).catch(() => {}); } catch {} }; v.readyState >= 1 ? go() : v.addEventListener("loadedmetadata", go, { once: true }); } // the clip's own player goes full screen too; the viewer behind it is the fallback
  else { const f = document.createElement("iframe"); f.className = "lbvid lbembed"; f.title = "Event video"; f.allow = "autoplay; picture-in-picture; fullscreen"; f.allowFullscreen = true; f.referrerPolicy = "strict-origin-when-cross-origin"; f.src = embed + (embed.includes("?") ? "&" : "?") + "autoplay=1"; lbEl.querySelector(".lbslide").appendChild(f); lbEl.querySelector(".lbcredit").href = b.dataset.watch || "#"; }
  document.body.appendChild(lbEl); document.body.classList.add("lb-open");
  lbEl.addEventListener("click", (ev) => { if (ev.target.closest(".lbx") || !ev.target.closest(".lbvid,.lbcredit")) closeLightbox(); });
  document.addEventListener("keydown", lbKey, true);
  lbEl.querySelector(".lbx").focus({ preventScroll: true });
}
// fill a just-loaded event into the open details page without redrawing it (the photo, scroll position and buttons stay as they are)
function showDetail(ev) {
  if (playAttr(ev) && !document.querySelector(".detail .vs")) { const sc = scroller(), y = sc.scrollTop; renderPanel(); sc.scrollTop = y; return; } // the video arrived with the details: draw it as the first slide
  swap("#dblurb", `<p class="blurb" id="dblurb">${esc(ev.b)}</p>`);
  const url = safeUrl(ev.u); swap("#dslot", infoBtn(ev, url)); swap("#dcontest", contestBtn(ev, url)); swap("#dhomes", homesBox(ev) || '<span id="dhomes"></span>');
  const phs = photosOf(ev, true), tr = $("#track"), cr = $("#hcredit"); // the photo credit names the event's site now that its link is known
  if (tr) [...tr.children].forEach((sl, i) => { const q = phs[i]; if (q) { sl.dataset.credit = q.credit || ""; sl.dataset.link = safeUrl(q.link) || ""; } });
  const q = phs[tr && tr.clientWidth ? Math.round(tr.scrollLeft / tr.clientWidth) : 0] || phs[0];
  if (cr && q) { const l = safeUrl(q.link), n = document.createElement(l ? "a" : "span"); n.className = "credit"; n.id = "hcredit"; n.textContent = q.credit; if (l) { n.href = l; n.target = "_blank"; n.rel = "noopener"; } cr.replaceWith(n); }
}
function dismissWelcome() { const w = $("#welcome"); if (w) { w.remove(); try { localStorage.setItem("socal-welcomed", "1"); } catch {} } } // opening an event means "not now" to the location prompt
// Opening an event or home is a history step (the address bar shows the shareable #e-<id> / #h-<id> link), so the phone's Back gesture and the browser Back button close the card and return to the list instead of leaving the site; Forward reopens it.
const detailHash = (k) => (/^e:/.test(k) ? "#e-" : "#h-") + encodeURIComponent(k.slice(2));
const inDetailStep = () => { try { return !!(history.state && history.state.scl); } catch { return false; } };
function pushDetail(k) {
  try {
    const h = detailHash(k), st = { scl: k };
    if (inDetailStep() || location.hash === h) history.replaceState(st, "", h); // already on a card's step (or arrived on its link): do not stack another
    else history.pushState(st, "", h);
  } catch {}
}
// A card closed by anything but Back (a filter, the map, a tab): the step is relabelled as the list so Back does not reopen a closed card
const dropDetailStep = () => { if (inDetailStep()) { try { history.replaceState(null, "", location.pathname + location.search); } catch {} } };
function closeDetail() { // the card's round Back arrow: take the history step back when there is one, otherwise just close
  if (inDetailStep()) { try { history.back(); return; } catch {} }
  state.keep = state.detail; state.detail = null; if (isPhone()) state.sel = null; renderPanel(); renderPreview(); keepSelectedVisible();
}
addEventListener("popstate", (e) => {
  const k = e.state && e.state.scl;
  if (!k) { if (state.detail) { state.keep = state.detail; state.detail = null; if (isPhone()) state.sel = null; renderPanel(); renderPreview(); keepSelectedVisible(); } return; }
  if (k !== state.detail && findKey(k)) openDetail(k, true);
});
function openDetail(k, fromHistory) { dismissWelcome(); if (k !== state.detail && /^e:/.test(k)) { tick("fn:event-open"); DERR.delete(k.slice(2)); } state.detail = k; state.sel = k; if (!fromHistory) pushDetail(k); renderPanel(); renderPreview(); scroller().scrollTop = 0; if (isPhone()) setSheet("full"); drawHL(); }
function detailHtml(k) {
  const it = findKey(k); if (!it) return "";
  if (it.kind === "ev") {
    const ev = it.ev, f = favs.has(ev.id), url = safeUrl(ev.u), phs = photosOf(ev, true), ph = phs[0], cl = ph && safeUrl(ph.link), manyD = phs.length > 1, loading = !hasDetail(ev), derr = DERR.get(ev.id);
    return `<div class="detail">
    <div class="hero${ev.free ? " free" : ""}${ph ? " photo" : ""}">${manyD ? `<div class="pvtrack" id="track">${phs.map((q, i) => `<div class="pvslide" data-credit="${esc(q.credit || "")}" data-link="${esc(safeUrl(q.link) || "")}">${photoImg(q, i < 2, 900)}</div>`).join("")}</div><button class="pvnav l" type="button" data-g="-1" aria-label="Previous photo">${ARW_L}</button><button class="pvnav r" type="button" data-g="1" aria-label="Next photo">${ARW_R}</button><span class="pvcount" id="gcount">1 / ${phs.length}</span>` : ph ? photoImg(ph, false, 1200) : ""}<button class="back" type="button" id="back" aria-label="Back to results"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button>
      ${ph ? (cl ? `<a class="credit" id="hcredit" href="${esc(cl)}" target="_blank" rel="noopener">${esc(ph.credit)}</a>` : `<span class="credit" id="hcredit">${esc(ph.credit)}</span>`) : ""}
      <div class="htext"><div class="kicker">${esc(TYPE_SHORT[ev.t] || "Event")} · ${esc(ev.city)}${away(ev)}</div><h2>${esc(ev.n)}</h2></div></div>
    <div class="tags">${noticeTag(ev)}${ev.f ? `<span class="tag feat">Featured</span>` : ""}${ev.ep ? `<span class="tag" title="This organization has an Event Partner plan on SoCal Lights. It is not an endorsement by SoCal Lights.">Event Partner</span>${ev.epv ? `<span class="tag" title="The organizer's email is at the organization's own website.">Verified email domain</span>` : ""}` : ""}<span class="tag ${ev.st === "c" ? "conf" : "exp"}">${ev.st === "c" ? "Dates confirmed" : "Expected from past years · check site"}</span><span class="tag">${esc(ev.c)} County</span></div>
    <div class="boxes"><div><span>When</span><b>${whenShort(ev)}</b></div><div><span>Hours</span><b>${esc(ev.h)}</b></div><div><span>Cost</span><b>${esc(ev.p)}</b></div></div>
    <div class="dlive" aria-live="polite">${loading ? blurbPending(derr) : `<p class="blurb" id="dblurb">${esc(ev.b)}</p>`}</div>
    <dl class="facts">${ev.v || ev.a ? `<dt>Where</dt><dd>${esc(ev.v)}${ev.v && ev.a && !ev.a.startsWith(ev.v) ? "<br>" : ""}${ev.a && !ev.a.startsWith(ev.v) ? `<span class="meta">${esc(ev.a)}</span>` : ""}</dd>` : ""}<dt>Dates</dt><dd class="dates">${range(ev)}</dd>${ev.lc ? `<dt>Updated</dt><dd class="meta">${esc(fmt(ev.lc))}</dd>` : ""}</dl>
    ${mapsPicker()}
    ${ev.st !== "c" ? `<p class="meta">These dates follow last year's schedule. Check the event link before you go.</p>` : ""}
    ${loading ? `<span id="dcontest"></span>` : contestBtn(ev, url)}${loading ? (String(ev.id).startsWith("c-") ? `<span id="dhomes"></span>` : "") : homesBox(ev)}${isSweepHome(ev) ? `<a class="claimhome" href="/add-house?claim=${encodeURIComponent(ev.id)}">Is this your home? Claim it &rsaquo;</a>` : ""}${reportLink(ev.n, "e-" + ev.id, ev.city, isSweepHome(ev))}<div class="actionbar"><button class="abtn" type="button" data-fav="${esc(ev.id)}" aria-pressed="${f}" aria-label="${f ? "Remove from" : "Add to"} my favorites" title="${f ? "In my favorites" : "Add to my favorites"}">${HEART}</button><button class="abtn" type="button" data-share="e:${esc(ev.id)}" aria-label="Share" title="Share">${SHARE}</button><button class="abtn" type="button" data-cal="${esc(ev.id)}" aria-label="Add to calendar" title="Add to calendar">${CAL_ICON}</button>${loading ? `<span class="abtn" id="dslot" aria-hidden="true" style="visibility:hidden"></span>` : infoBtn(ev, url)}<a class="btn go" href="${esc(dirUrl(ev))}" ${navAttr([destOf(ev)])} target="_blank" rel="noopener"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21 3 3 10.5l7.5 3L13.5 21z"/></svg>Directions${awayShort(ev) ? " · " + awayShort(ev) : ""}</a></div></div>`;
  }
  const p = it.p, ph = p.photos || [], hv = ph.length ? playAttr(p) : "", web = safeUrl(p.web || "");
  return `<div class="detail">  ${ph.length ? `<div class="gallery"><button class="back" type="button" id="back" aria-label="Back to results"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button><div class="track" id="track">${hv ? `<div class="slide">${vslide(hv, `<img src="${photoUrl(ph[0])}" alt="" loading="eager">`)}</div>` : ""}${ph.map((key, i) => `<div class="slide"><img src="${photoUrl(key)}" alt="${esc(p.title)}, photo ${i + 1} of ${ph.length}" loading="${i ? "lazy" : "eager"}"></div>`).join("")}</div>${ph.length + (hv ? 1 : 0) > 1 ? `<button class="nav l" type="button" data-g="-1" aria-label="Previous photo">${ARW_L}</button><button class="nav r" type="button" data-g="1" aria-label="Next photo">${ARW_R}</button><span class="count" id="gcount">1 / ${ph.length + (hv ? 1 : 0)}</span>` : ""}</div>` : `<div class="gallery"><button class="back" type="button" id="back" aria-label="Back to results"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button><div class="ph-none">No photos yet</div></div>`}
  <div class="row" style="gap:6px;justify-content:flex-start;flex-wrap:wrap">${p.f ? `<span class="tag feat">Featured</span>` : ""}<span class="tag ice">Home</span>${p.kind === "installer" ? `<span class="tag">Professional installer</span>` : ""}</div>
  <h2>${esc(p.title)}</h2><div class="meta">${p.kind === "installer" ? "" : "Posted by "}<b style="color:var(--ink)">${p.kind === "installer" && p.inst ? instLink(p) : esc(p.biz)}</b> · ${esc(p.city)}${away({ lat: p.plat, lng: p.plng })}</div>${instLine(p)}${bLines(p)}
  <p style="margin:0;white-space:pre-line">${esc(p.desc)}</p>${hv ? "" : homeVideo(p)}
  <dl class="facts">${p.address ? `<dt>Address</dt><dd>${esc(p.address)}</dd>` : ""}${p.lon ? `<dt>Lights on</dt><dd>${esc(p.lon)}</dd>` : ""}${VISIT[p.visit] ? `<dt>Visit</dt><dd>${VISIT[p.visit]}${PARK[p.parking] ? " · " + PARK[p.parking] : ""}${p.acc ? " · Stroller and wheelchair friendly" : ""}</dd>` : p.acc || PARK[p.parking] ? `<dt>Visit</dt><dd>${[PARK[p.parking], p.acc && "Stroller and wheelchair friendly"].filter(Boolean).join(" · ")}</dd>` : ""}${p.radio ? `<dt>Tune in</dt><dd>${esc(p.radio)}</dd>` : ""}${p.where ? `<dt>See it</dt><dd>${esc(p.where)}</dd>` : ""}${p.kind === "installer" && p.area ? `<dt>Service area</dt><dd>${esc(p.area)}</dd>` : ""}${p.phone ? `<dt>Call for Quotes</dt><dd>${telHref(p.phone) ? `<a href="${esc(telHref(p.phone))}"${p.kind === "installer" ? ' data-clk="click:installer"' : ""}>${esc(fmtPhone(p.phone))}</a>` : esc(p.phone)}</dd>` : ""}${web ? `<dt>Web</dt><dd><a href="${esc(web)}" target="_blank" rel="noopener"${p.kind === "installer" ? ' data-clk="click:installer"' : ""}>${esc(web.replace(/^https?:\/\//, "").replace(/\/$/, ""))} ↗</a></dd>` : ""}</dl>
  ${onButton(p)}${reportLink(p.title, "h-" + p.id, p.city, true)}<div class="actionbar"><button class="abtn" type="button" data-share="i:${esc(p.id)}" aria-label="Share" title="Share">${SHARE}</button><button class="abtn" type="button" data-fav="${esc(hfav(p))}" aria-pressed="${favs.has(hfav(p))}" aria-label="${favs.has(hfav(p)) ? "Remove from" : "Add to"} my favorites" title="${favs.has(hfav(p)) ? "In my favorites" : "Add to my favorites"}">${HEART}</button><a class="btn go" href="${esc(navUrl([p.address || p.plat + "," + p.plng], ""))}" target="_blank" rel="noopener"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21 3 3 10.5l7.5 3L13.5 21z"/></svg>Directions</a></div></div>`;
}
function wireDetail() {
  const it0 = findKey(state.detail); if (it0 && it0.kind === "ev") { wireRetry(it0.ev); startDetail(it0.ev); }
  const area = document.querySelector(".detail .hero.photo, .detail .gallery:has(.track)");
  if (area) area.addEventListener("click", (e) => {
    if (e.target.closest("button,a,.vs")) return;
    const it = findKey(state.detail), items = lbItems(it), t = area.querySelector(".pvtrack,.track");
    if (items.length) openLightbox(items, t ? Math.max(0, Math.round(t.scrollLeft / t.clientWidth) - lbOff(it)) : 0, it.kind === "ev" ? it.ev.n : it.p.title);
  });
  $("#back").onclick = closeDetail;
  const tr = $("#track"); if (tr) { const n = tr.children.length;
    document.querySelectorAll(".gallery .nav, .hero .pvnav").forEach((b) => (b.onclick = () => tr.scrollBy({ left: tr.clientWidth * Number(b.dataset.g), behavior: "smooth" })));
    tr.onscroll = () => { const i = Math.round(tr.scrollLeft / tr.clientWidth), c = $("#gcount"); if (c) c.textContent = i + 1 + " / " + n;
      const sl = tr.children[i], cr = $("#hcredit"); if (sl && cr && sl.dataset.credit) { cr.textContent = sl.dataset.credit; if (cr.tagName === "A" && sl.dataset.link) cr.href = sl.dataset.link; } }; }
}

/* ---------- Showcase a House form ---------- */
/* ---------- monetization: affiliate links, support box ---------- */
// Add the affiliate tracking parameter to ticket links on hosts configured in site-config.js (no-op when none are set).
function affRule(u) { if (IN_APP) return null; try { const h = new URL(u).hostname.replace(/^www\./, ""); return SITE.ticketAffiliates[h] || SITE.ticketAffiliates[h.split(".").slice(-2).join(".")] || null; } catch { return null; } }
const isAff = (u) => !!affRule(u);
// Two kinds of rule: add a tracking parameter ({ param, value }), or wrap the link in a network deep link ({ template: "https://…?u={url}" }, the form Impact/CJ give you).
function affUrl(u) { const r = affRule(u); if (!r) return u; if (r.template) return r.template.replace("{url}", encodeURIComponent(u)); try { const x = new URL(u); x.searchParams.set(r.param, r.value); return x.href; } catch { return u; } }
// High-end first: the search words get a "premium" nudge and Amazon sorts the results by price, high to low.
const amzUrl = (q) => `https://www.amazon.com/s?k=${encodeURIComponent(SITE.shopHighEnd ? q + " " + SITE.shopHighEnd : q)}${SITE.shopSort ? "&s=" + encodeURIComponent(SITE.shopSort) : ""}&tag=${encodeURIComponent(SITE.amazonTag)}`;
const SHOP_ICON = { halloween: "🎃", christmas: "🎄", newyear: "🎆", valentines: "💘", spring: "🌷", summer: "☀️" };
const shopSeason = () => (SITE.shopSeasons.includes(state.shopSeason) ? state.shopSeason : state.season); // follows the season button at the top until you pick another here
// The shop list is a separate file, fetched the first time the Shop tab is drawn (then the panel is drawn again)
let SHOP = null, shopLoading = null;
const loadShop = () => shopLoading || (shopLoading = import("/shop-data.js?v=20261128a").then((m) => { SHOP = m.SHOP; }, (e) => { shopLoading = null; throw e; })); // a failed fetch can be tried again
const shopOn = () => !!SITE.amazonTag && !IN_APP && SITE.shopSeasons.includes(shopSeason());
const shopCats = () => (shopOn() && SHOP ? SHOP[shopSeason()] || [] : []); // no Amazon shop inside the Android/iOS wrapper
// The Shop tab only exists when there is an Amazon tag and shop list for the season, and never inside the iPhone and Android apps (store rules: no Amazon shop or tips there).
function syncShopTab() {
  const on = shopOn();
  $("#t-shop").hidden = !on; document.querySelector('#bnav [data-tab="shop"]').hidden = !on;
  if (!on && state.tab === "shop") setTab("events");
}
function openSupport() {
  const m = $("#modal"), donate = safeUrl(SITE.donateUrl);
  m.innerHTML = `<div class="card" role="dialog" aria-modal="true" aria-labelledby="sh"><div class="row" style="justify-content:space-between"><h2 id="sh">Support SoCal Lights</h2><button class="xbtn" type="button" id="sClose" aria-label="Close" title="Close"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12"/></svg></button></div>
    <p class="blurb">Finding lights and events, search, routes, favorites and voting are free for everyone, and so is posting an event or your own home. One small team keeps it current all season: checking dates, adding events and fixing links.</p>
    <p class="blurb">What pays for it: optional paid options, such as Featured events, installer banners and contest passes for organizers, and tips from people it helped. Paid placements are always labeled and never change a contest result.</p>
    <a class="btn ghost" href="/pricing">See pricing</a>
    ${donate ? `<a class="btn go" href="${esc(donate)}" target="_blank" rel="noopener">♥ ${esc(SITE.donateLabel)}</a>` : ""}
    ${shopOn() ? `<button class="btn ghost" type="button" id="sShop">🛍️ Browse the shop</button>` : ""}
    ${!IN_APP && (SITE.amazonTag || Object.keys(SITE.ticketAffiliates).length) ? `<p class="meta">Some links are affiliate links: we may earn a small commission at no extra cost to you.</p>` : ""}
  </div>`;
  m.hidden = false; $("#sClose").onclick = closeForm; $("#sClose").focus();
  if ($("#sShop")) $("#sShop").onclick = () => { closeForm(); setTab("shop"); if (isPhone()) setSheet("full"); };
}
function closeForm() { $("#modal").hidden = true; $("#modal").innerHTML = ""; }
document.addEventListener("keydown", (e) => { if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && $("#pvtrack") && !e.target.closest("input,select,textarea") && $("#modal").hidden) { const t = $("#pvtrack"); t.scrollBy({ left: (e.key === "ArrowRight" ? 1 : -1) * t.clientWidth, behavior: "smooth" }); return; }
  if (e.key === "Escape") { if (!$("#modal").hidden) closeForm(); else if (fOpen) { closeFilters(); renderPanel(); } else if (!$("#moremenu").hidden) closeMore(); else if ($("#seasonmenu")) closeSeasonMenu(); else if (!$("#preview").hidden) closePin(); } });
/* ---------- popovers, filters panel, menu ---------- */
function fitCity(n, animate) {
  const c = CITY_OPTS[n]; if (!c || !mapReady) return;
  const dLat = state.radius / 69, dLng = state.radius / (69 * Math.cos(c[0] * Math.PI / 180));
  map.fitBounds([[c[1] - dLng, c[0] - dLat], [c[1] + dLng, c[0] + dLat]], { padding: padding(), duration: animate ? 600 : 0 });
}
function setCity(n) { state.city = n; applyFilters(); fitCity(n, true); }

/* Filters: one panel for everything that narrows the list (a popover on desktop, a full-height sheet on phones) */
let fOpen = false, fAnchor = null;
const SORTS = [["near", "Nearest"], ["soon", "Soonest"], ["free", "Free first"]];
function activeFilters() {
  const a = [], sat = nextSat();
  if (state.date && state.date !== TODAY && state.date !== sat) a.push(["date", "Open " + fmt(state.date)]);
  if (state.city) a.push(["city", "Near " + state.city + (state.radius !== 10 ? " · " + state.radius + " mi" : "")]);
  state.counties.forEach((c) => a.push(["county:" + c, c + " County"]));
  if (state.cost === "paid") a.push(["cost", "Ticketed only"]);
  if (state.type) a.push(["type", state.type === "house" ? "Homes" : state.type === "pro" ? "Professionally installed" : state.type === "contest" ? "Contests" : state.type === "posada" ? "Posadas" : TYPE_SHORT[state.type] || "Type"]);
  if (state.conf) a.push(["conf", "Confirmed dates"]);
  state.vis.forEach((v) => a.push(["vis:" + v, { drive: "Drive by", walk: "Walk by", free: "Free parking", acc: "Stroller friendly" }[v]]));
  return a;
}
function clearFilter(k) {
  if (k === "all") { state.date = ""; state.weekend = false; state.city = ""; state.counties.clear(); state.cost = "all"; state.type = ""; state.conf = false; state.vis.clear(); }
  else if (k.startsWith("vis:")) state.vis.delete(k.slice(4));
  else if (k === "date") state.date = ""; else if (k === "city") state.city = ""; else if (k === "cost") state.cost = "all";
  else if (k === "type") state.type = ""; else if (k === "conf") state.conf = false; else if (k.startsWith("county:")) state.counties.delete(k.slice(7));
  applyFilters();
}
function filtersHtml() {
  const S0 = SEASONS[state.season], S = state.all ? { ...S0, types: Object.assign({}, ...SEASON_KEYS.map((k) => SEASONS[k].types)), dateRange: [TODAY, SEASON_KEYS.map((k) => SEASONS[k].dateRange[1]).sort().pop()] } : S0, sat = nextSat(), nShow = E.filter(evMatch).length + SHOW.filter(instMatch).length;
  const ch = (on, attrs, label) => `<button type="button" class="fchip${on ? " on" : ""}" aria-pressed="${on}" ${attrs}>${label}</button>`;
  return `<div class="fhead"><h2>Filters</h2><button class="xbtn" type="button" data-fdone aria-label="Close" title="Close"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12"/></svg></button></div>
  <div class="fbody">
    <section><h3>When</h3><div class="fchips">${ch(!state.date && !state.weekend, 'data-fwhen="any"', "Any date")}${ch(state.date === TODAY, 'data-fwhen="today"', "Tonight")}${ch(state.weekend, 'data-fwhen="weekend"', "This weekend")}</div>
      <label class="fdate">or pick a day<input type="date" id="fDate" min="${S.dateRange[0]}" max="${S.dateRange[1]}" value="${esc(state.date)}"></label></section>
    <section><h3>Near</h3>${state.city ? `<div class="fchips">${ch(true, 'data-clear="city"', esc(state.city) + " ✕")}</div>` : ""}
      <input type="search" id="fCityQ" class="fq" placeholder="Type a city" aria-label="Find a city" autocomplete="off"><div class="fcities" id="fCityList"></div>
      ${state.city ? "" : `<p class="fhint">Pick a city, then choose how far from it to look.</p>`}<div class="fseg${state.city ? "" : " off"}" role="group" aria-label="Distance from the city">${[5, 10, 25].map((r) => `<button type="button" data-rad="${r}" ${state.city ? "" : "disabled"} class="${state.radius === r ? "on" : ""}">${r} mi</button>`).join("")}</div></section>
    <section><h3>County</h3><div class="fchips">${COUNTIES.map((c) => ch(state.counties.has(c), `data-county="${esc(c)}"`, esc(c.replace(/^Los Angeles$/, "LA")))).join("")}</div></section>
    <section><h3>Cost</h3><div class="fseg" role="group" aria-label="Cost">${[["all", "All"], ["free", "Free"], ["paid", "Ticketed"]].map(([v, l]) => `<button type="button" data-fcost="${v}" class="${state.cost === v ? "on" : ""}">${l}</button>`).join("")}</div></section>
    <section><h3>Type</h3><div class="fchips">${ch(!state.type, 'data-ftype=""', "All")}${Object.entries(S.types).filter(([v]) => v !== "drive").map(([v, l]) => ch(state.type === v, `data-ftype="${v}"`, esc(l))).join("")}${ch(state.type === "house", 'data-ftype="house"', "Homes")}${ch(state.type === "contest", 'data-ftype="contest"', "Contests")}${state.all || state.season === "christmas" ? ch(state.type === "posada", 'data-ftype="posada"', "Posadas") : ""}${ch(state.type === "pro", 'data-ftype="pro"', "Professionally installed")}</div></section>
    <section><h3>Visiting a home</h3><div class="fchips">${[["drive", "Drive by"], ["walk", "Walk by"], ["free", "Free parking"], ["acc", "Stroller friendly"]].map(([v, l]) => ch(state.vis.has(v), `data-fvis="${v}"`, l)).join("")}</div></section>
    <section class="frow"><span><b>Confirmed dates only</b></span><button type="button" class="sw${state.conf ? " on" : ""}" role="switch" aria-checked="${state.conf}" data-fconf aria-label="Confirmed dates only"><i></i></button></section>
  </div>
  <div class="ffoot"><button type="button" class="linkbtn" data-clear="all">Clear all</button><button type="button" class="btn" data-fdone>Show ${nShow.toLocaleString("en-US")} place${nShow === 1 ? "" : "s"}</button></div>`;
}
function fPanel() {
  let f = $("#fpanel");
  if (!f) {
    f = document.createElement("div"); f.id = "fpanel"; f.className = "fpanel"; f.setAttribute("role", "dialog"); f.setAttribute("aria-modal", "true"); f.setAttribute("aria-label", "Filters"); f.hidden = true;
    const bk = document.createElement("div"); bk.id = "fback"; bk.className = "fback"; bk.hidden = true; bk.onclick = closeFilters;
    document.body.append(bk, f);
    f.addEventListener("click", (e) => {
      const t = e.target;
      if (t.closest("[data-fdone]")) { closeFilters(); return; }
      let c;
      if ((c = t.closest("[data-clear]"))) { clearFilter(c.dataset.clear); return; }
      if ((c = t.closest("[data-fwhen]"))) { const v = c.dataset.fwhen; state.weekend = v === "weekend"; state.date = v === "today" ? TODAY : ""; applyFilters(); return; }
      if ((c = t.closest("[data-county]"))) { const n = c.dataset.county; state.counties.has(n) ? state.counties.delete(n) : state.counties.add(n); applyFilters(); return; }
      if ((c = t.closest("[data-fcost]"))) { state.cost = c.dataset.fcost; applyFilters(); return; }
      if ((c = t.closest("[data-fvis]"))) { const v = c.dataset.fvis; state.vis.has(v) ? state.vis.delete(v) : state.vis.add(v); applyFilters(); return; }
      if ((c = t.closest("[data-ftype]"))) { state.type = c.dataset.ftype; applyFilters(); return; }
      if ((c = t.closest("[data-rad]"))) { state.radius = +c.dataset.rad; state.city ? setCity(state.city) : applyFilters(); return; }
      if (t.closest("[data-fconf]")) { state.conf = !state.conf; applyFilters(); return; }
      if ((c = t.closest("[data-city]"))) { setCity(c.dataset.city); return; }
    });
    f.addEventListener("change", (e) => {
      if (e.target.id === "fDate") { state.date = e.target.value; applyFilters(); }
      else if (e.target.dataset.layer) { state.layers[e.target.dataset.layer] = e.target.checked; applyFilters(); }
    });
    f.addEventListener("input", (e) => { if (e.target.id === "fCityQ") drawCityList(e.target.value); });
    // it is a modal dialog, so Tab and Shift+Tab stay inside it
    f.tabIndex = -1;
    f.addEventListener("keydown", (e) => {
      if (e.key !== "Tab") return;
      const els = [...f.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),a[href]')].filter((x) => x.offsetParent !== null);
      if (!els.length) return;
      const first = els[0], last = els[els.length - 1], a = document.activeElement;
      if (e.shiftKey && (a === first || a === f)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus(); }
    });
  }
  return f;
}
function drawCityList(q) {
  const L = $("#fCityList"); if (!L) return; const v = (q || "").trim().toLowerCase();
  if (!v) { L.innerHTML = ""; return; }
  const hits = Object.keys(CITY_OPTS).sort().filter((n) => n.toLowerCase().includes(v)).slice(0, 6);
  L.innerHTML = hits.map((n) => `<button type="button" class="linkbtn" data-city="${esc(n)}">${esc(n)}</button>`).join("") || `<span class="meta">No matching city</span>`;
}
function placeFilters() {
  const f = $("#fpanel"); if (!f || f.hidden) return;
  if (isPhone() || isShort()) { f.style.top = f.style.left = f.style.maxHeight = ""; return; }
  const r = fAnchor.getBoundingClientRect(), w = f.offsetWidth;
  f.style.left = Math.max(12, Math.min(r.right - w, innerWidth - w - 12)) + "px"; f.style.top = r.bottom + 10 + "px";
  f.style.maxHeight = Math.max(320, innerHeight - r.bottom - 24) + "px";
}
function refreshFilters() {
  const f = $("#fpanel"); if (!f || f.hidden) return;
  const sc = f.querySelector(".fbody")?.scrollTop || 0, q = f.querySelector("#fCityQ")?.value || "";
  const FOC = 'button:not([disabled]),input:not([disabled]),select:not([disabled]),a[href]', at = [...f.querySelectorAll(FOC)].indexOf(document.activeElement); // the panel is redrawn on every choice: keep the keyboard where it was
  f.innerHTML = filtersHtml(); const b = f.querySelector(".fbody"); if (b) b.scrollTop = sc;
  if (at >= 0) { const again = f.querySelectorAll(FOC)[at]; if (again) again.focus({ preventScroll: true }); }
  const qi = f.querySelector("#fCityQ"); if (qi && q) { qi.value = q; drawCityList(q); }
}
function openFilters(anchor) {
  closeMore(); closeSeasonMenu();
  fAnchor = anchor; fOpen = true;
  const f = fPanel(); f.hidden = false; f.innerHTML = filtersHtml(); $("#fback").hidden = !(isPhone() || isShort());
  document.body.classList.add("filters-open"); placeFilters();
  f.focus({ preventScroll: true }); // focus moves into the dialog (a screen reader announces "Filters, dialog"); Tab then reaches the Close button first
}
// Closing hands the keyboard back to the Filters button, but only when it was in the dialog (or nowhere): a click on some other control keeps its own focus.
function closeFilters() {
  const f = $("#fpanel"), back = !!f && !f.hidden && (f.contains(document.activeElement) || document.activeElement === document.body || !!document.activeElement.closest("[data-openfilters]"));
  fOpen = false; if (f) f.hidden = true; const bk = $("#fback"); if (bk) bk.hidden = true; document.body.classList.remove("filters-open");
  if (back) setTimeout(() => { const o = document.querySelector("[data-openfilters]"); if (o) o.focus({ preventScroll: true }); }, 0); // after the list is redrawn, which replaces the button
}
document.addEventListener("click", (e) => { if (!e.target.isConnected) return; if (fOpen && !isPhone() && !e.target.closest("#fpanel,[data-openfilters]")) closeFilters(); });
addEventListener("resize", placeFilters);

/* ⋯ menu: keep it free, night mode, contact (Add event and Add house live in the list header) */
function closeMore() { const m = $("#moremenu"); if (m) m.hidden = true; const b = $("#morebtn"); if (b) b.setAttribute("aria-expanded", "false"); }
function moreHtml() {
  const dark = theme() === "dark";
  const row = (tag, attrs, ic, t, sub, tail = "") => `<${tag} class="mrow" role="menuitem" ${attrs}><span class="mi">${ic}</span><span class="mt"><b>${t}</b><small>${sub}</small></span>${tail}</${tag}>`;
  return ""
    + row("button", 'type="button" data-m="alerts"', `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10.3 20a1.9 1.9 0 0 0 3.4 0"/></svg>`, "Weekly lights email", "Lights and events near a city, once a week")
    + (IN_APP ? "" : row("button", 'type="button" data-m="support"', `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:var(--heart)" aria-hidden="true"><path fill="currentColor" d="M12 11.5s-5.5-3.3-5.5-7a3 3 0 0 1 5.5-1.6 3 3 0 0 1 5.5 1.6c0 3.7-5.5 7-5.5 7z"/><path d="M3 16v5"/><path d="M3 17h4.5l3 1.8h5.5a1.8 1.8 0 0 0 0-3.6h-4"/><path d="m10.5 18.8 7.5-1 3-2.800"/></svg>`, "Support SoCal Lights", SITE.donateUrl ? "Pricing, and tips on Cash App" : "Pricing and the shop"))
    + (IN_APP ? "" : row("a", 'href="/feature"', `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/></svg>`, "Feature your event", "For organizers: a paid Featured pin"))
    + (SIGNED_IN ? "" : row("a", 'href="/contests"', `<svg width="20" height="20" viewBox="0 0 24 24" fill="#FBBF24" stroke="#A16207" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 10H5z"/><path d="M5 21h14" fill="none"/></svg>`, "Contests", "Vote, enter, run one, and past results"))
    + (SIGNED_IN ? "" : row("a", 'href="/tutorials"', `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/></svg>`, "Tutorials", "Short how-to videos"))
    + (IN_APP ? "" : row("a", 'href="https://apps.apple.com/us/app/socal-lights/id6834616157" target="_blank" rel="noopener"', `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/></svg>`, "Get the iPhone app", "Free on the App Store"))
    + (SIGNED_IN ? "" : row("a", 'href="/help"', `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7"/><path d="M12 17h.01"/></svg>`, "Help", "Answers and how-to steps"))
    + row("a", 'href="/es" hreflang="es" lang="es"', `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/></svg>`, "Español", "SoCal Lights en español")
    + (HIDDEN.size ? row("button", 'type="button" data-m="unhide"', `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>`, "Show hidden items", HIDDEN.size + " hidden on this device") : "")
    + row("a", 'href="/privacy"', `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/></svg>`, "Privacy & terms", "How accounts and your data are handled")
    + row("a", `href="mailto:${esc(SITE.contactEmail || "info@socallights.app")}"`, `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>`, "Contact us", esc(SITE.contactEmail || "info@socallights.app"));
}
// Weekly email: pick an email, a city and a distance; a confirmation link comes by email before anything is sent
async function openAlerts() {
  if ($("#alerts")) return;
  const names = Object.keys(CITY_OPTS).sort(), near = state.me ? names.map((c) => [miles(state.me, { lat: CITY_OPTS[c][0], lng: CITY_OPTS[c][1] }), c]).sort((a, b) => a[0] - b[0])[0] : null;
  const w = document.createElement("div"); w.id = "alerts"; w.setAttribute("role", "dialog"); w.setAttribute("aria-modal", "true"); w.setAttribute("aria-labelledby", "altitle");
  w.innerHTML = `<div class="abox"><button type="button" class="ax" aria-label="Close" data-alclose><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h2 id="altitle">Weekly lights email</h2><p>Once a week, the lights and events happening near a city you choose. Free, and you can stop it with one tap.</p>
    <form id="alform" novalidate><label>Email<input type="email" id="alEmail" autocomplete="email" required></label>
    <label>City<input id="alCity" list="alCities" autocomplete="off" value="${esc(state.city || (near ? near[1] : ""))}" required><datalist id="alCities">${names.map((c) => `<option value="${esc(c)}">`).join("")}</datalist></label>
    <label>Distance<select id="alRad"><option value="5">Within 5 miles</option><option value="10" selected>Within 10 miles</option><option value="25">Within 25 miles</option></select></label>
    <input class="hp" id="alWeb" tabindex="-1" autocomplete="off" aria-hidden="true">
    <label class="chk"><input type="checkbox" id="alOk"><span>Yes, email me this once a week. <a href="/privacy" target="_blank" rel="noopener">Privacy</a></span></label>
    <div id="alTs"></div><button type="submit" class="alsend">Sign up</button><p id="alMsg" role="status"></p></form></div>`;
  document.body.appendChild(w);
  const close = () => { w.remove(); document.removeEventListener("keydown", esc2); }, esc2 = (e) => { if (e.key === "Escape") close(); };
  document.addEventListener("keydown", esc2); w.addEventListener("click", (e) => { if (e.target === w || e.target.closest("[data-alclose]")) close(); });
  let widget = null; const cfg = await fetch("/api/config").then((r) => r.json()).catch(() => ({}));
  if (cfg.turnstileSiteKey) { await new Promise((res) => { if (window.turnstile) return res(); const s = document.createElement("script"); s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"; s.onload = res; s.onerror = res; document.head.appendChild(s); }); if (window.turnstile && $("#alTs")) widget = window.turnstile.render("#alTs", { sitekey: cfg.turnstileSiteKey }); }
  $("#alEmail").focus();
  $("#alform").onsubmit = async (e) => {
    e.preventDefault(); const msg = $("#alMsg"), btn = e.target.querySelector(".alsend"); msg.textContent = "";
    btn.disabled = true;
    try {
      const r = await fetch("/api/alerts", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: $("#alEmail").value.trim(), city: $("#alCity").value.trim(), radius: $("#alRad").value, consent: $("#alOk").checked, website: $("#alWeb").value, "cf-turnstile-response": widget != null ? window.turnstile.getResponse(widget) : "" }) });
      const j = await r.json().catch(() => ({}));
      if (r.ok) { $("#alform").innerHTML = `<p class="alok">${j.already ? "You are already signed up. We updated your city and distance." : "Almost done. Check your email and tap the link to confirm."}</p><button type="button" class="alsend" data-alclose>Close</button>`; return; }
      msg.textContent = j.error || "That did not work. Please try again."; if (widget != null) window.turnstile.reset(widget);
    } catch { msg.textContent = "No connection. Please try again."; }
    btn.disabled = false;
  };
}
$("#acctbtn").addEventListener("click", () => { if (!SIGNED_IN) location.href = "/profile"; }); // signed out: /profile asks you to sign in (the sign-in sheet's styles are not loaded on the map)
let SIGNED_IN = false; // signed in: Add, Contests, Tutorials and Help are in the account circle menu instead, so this menu is shorter
function openMore() {
  closeFilters(); closeSeasonMenu();
  const m = $("#moremenu"), b = $("#morebtn"); m.innerHTML = moreHtml(); m.hidden = false; b.setAttribute("aria-expanded", "true");
  const r = b.getBoundingClientRect(), w = m.offsetWidth; m.style.top = r.bottom + 10 + "px"; m.style.left = Math.max(10, Math.min(r.right - w, innerWidth - w - 10)) + "px";
}
// Account circle: the person icon until you are signed in, then the first letter of your email. Both open /profile (which asks you to sign in).
authMe().then((i) => { const j = { user: i && i.user }, b = $("#acctbtn"); if (b && j.user) { SIGNED_IN = true; b.removeAttribute("data-acct-signin"); b.setAttribute("data-acct-menu", ""); b.setAttribute("aria-haspopup", "menu"); b.setAttribute("aria-expanded", "false"); if (j.user.avatar) b.innerHTML = `<img src="${j.user.avatar}" alt="" width="52" height="52" style="width:100%;height:100%;border-radius:50%;object-fit:cover;display:block">`; else b.textContent = j.user.email[0].toUpperCase(); b.title = "Your account"; b.setAttribute("aria-label", "Your account"); } }).catch(() => {});
$("#morebtn").onclick = () => ($("#moremenu").hidden ? openMore() : closeMore());
$("#moremenu").addEventListener("click", (e) => {
  const b = e.target.closest("[data-m]"); if (!b) { if (e.target.closest("a")) closeMore(); return; }
  const k = b.dataset.m;
  if (k === "alerts") { closeMore(); openAlerts(); return; }
  if (k === "unhide") { HIDDEN.clear(); saveHidden(); closeMore(); toast("Hidden items are back."); refreshData(); return; }
  if (k === "night") {
    setTheme(theme() === "dark" ? "light" : "dark");
    // update the row in place so the switch slides and the icon swaps
    const row = $("#moremenu [data-m=night]"), t = document.createElement("div"); t.innerHTML = moreHtml(); const nr = t.querySelector("[data-m=night]");
    if (row && nr) { row.querySelector(".mi").innerHTML = nr.querySelector(".mi").innerHTML; row.querySelector("small").textContent = nr.querySelector("small").textContent; row.setAttribute("aria-checked", nr.getAttribute("aria-checked")); row.querySelector(".sw").className = nr.querySelector(".sw").className; }
    else $("#moremenu").innerHTML = moreHtml();
    return;
  }
  closeMore(); if (k === "support") openSupport();
});
document.addEventListener("click", (e) => { if (!e.target.isConnected) return; const m = $("#moremenu"); if (m && !m.hidden && !e.target.closest("#moremenu,#morebtn")) closeMore(); });

// "Coming up next" card at the top of the events list, or a way back to what's on now
function teaser() {
  if (state.all) return "";
  if (state.season !== NOW_SEASON) {
    return `<button class="teaser now" type="button" data-goseason="${NOW_SEASON}" style="--tc:var(--s-${NOW_SEASON})"><span>On now</span><b>${esc(SEASONS[NOW_SEASON].label)}</b><i>→</i></button>`;
  }
  const next = seasonsFrom(NOW_SEASON)[1]; if (!next) return "";
  const n = E.filter((e) => e.sn === next && e.e >= TODAY).length;
  return `<button class="teaser" type="button" data-goseason="${next}" style="--tc:var(--s-${next})"><span>Coming up · from ${fmt(seasonStarts(next, TODAY))}</span><b>${esc(SEASONS[next].label)}</b><em>${n} event${n === 1 ? "" : "s"} already on the map</em><i>→</i></button>`;
}
function renderSeasonBar() {
  document.documentElement.dataset.season = state.season;
  const ph = state.all ? { icon: "🗓️", name: "All seasons" } : phaseFor(state.season, TODAY), sl = $("#seasonlbl"), si = $("#seasonico"), sb = $("#seasonbtn");
  if (sl) sl.textContent = ph.name; if (si) si.textContent = ph.icon; if (sb) sb.setAttribute("aria-label", "Season: " + ph.name);
  seasonPeek(4000);
  repaintMap();
}
// The season button shows its icon and name for a few seconds, then shrinks to just the icon; it grows back when touched or used
let seasonMiniT = 0;
function seasonPeek(ms) {
  const sb = $("#seasonbtn"); if (!sb) return;
  clearTimeout(seasonMiniT); sb.classList.remove("mini");
  seasonMiniT = setTimeout(() => { if (!$("#seasonmenu")) sb.classList.add("mini"); }, ms);
}
{ const sb = $("#seasonbtn"); if (sb) { sb.addEventListener("mouseenter", () => { clearTimeout(seasonMiniT); sb.classList.remove("mini"); }); sb.addEventListener("mouseleave", () => seasonPeek(1800)); sb.addEventListener("focus", () => { clearTimeout(seasonMiniT); sb.classList.remove("mini"); }); } }
// A season with no upcoming event and no posted home is marked in the menu, so choosing it does not come as a surprise
const seasonHasPlaces = (k) => E.some((e) => (e.sn || "christmas") === k && e.e >= TODAY) || SHOW.some((p) => (p.season || "christmas") === k);
// One "Halloween ▾" button lists the six seasons (beside the search on desktop, under it on phones)
function toggleSeasonPick(btn, mode) {
  const shop = mode === "shop", cur = shop ? shopSeason() : state.all ? "all" : state.season; // the Shop tab uses this same menu to choose what to shop for
  if ($("#seasonmenu")) { closeSeasonMenu(); return; }
  closeFilters(); closeMore();
  const m = document.createElement("div"); m.id = "seasonmenu"; m.setAttribute("role", "menu");
  m.innerHTML = (!shop && (state.city || state.all) ? `<button type="button" role="menuitemradio" aria-checked="${cur === "all"}" data-sp="all" class="${cur === "all" ? "on" : ""}"><span class="sico" aria-hidden="true">🗓️</span> All seasons${state.city ? " in " + esc(state.city) : ""}</button>` : "") + seasonsFrom(NOW_SEASON).filter((k) => !shop || SITE.shopSeasons.includes(k)).map((k) => `<button type="button" role="menuitemradio" aria-checked="${k === cur}" data-sp="${k}" class="${k === cur ? "on" : ""}"><span class="sico" aria-hidden="true">${phaseFor(k, TODAY).icon}</span> ${esc(SEASONS[k].label)}${k === NOW_SEASON ? ` <span class="nowtag">On now</span>` : !shop && !seasonHasPlaces(k) ? ` <span class="nowtag soon">Nothing listed yet</span>` : ""}</button>`).join("");
  document.body.appendChild(m);
  const r = btn.getBoundingClientRect(), w = m.offsetWidth; m.style.top = r.bottom + 8 + "px"; m.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + "px";
  btn.setAttribute("aria-expanded", "true");
  m.onclick = (e) => { const b = e.target.closest("[data-sp]"); if (!b) return; closeSeasonMenu(); if (shop) { state.shopSeason = b.dataset.sp; state.shopCat = 0; renderPanel(); scroller().scrollTop = 0; } else if (b.dataset.sp === "all") showAllSeasons(); else setSeason(b.dataset.sp); };
  setTimeout(() => document.addEventListener("click", function off(e) { if (!$("#seasonmenu")) { document.removeEventListener("click", off); return; } if (!e.target.closest("#seasonmenu,#seasonbtn,[data-pop=shopseason]")) { closeSeasonMenu(); document.removeEventListener("click", off); } }), 0);
}
$("#seasonbtn").onclick = (e) => toggleSeasonPick(e.currentTarget);
function closeSeasonMenu() {
  const m = $("#seasonmenu"), was = !!m; if (m) m.remove();
  const dd = document.querySelector("[data-sdrop],[data-pop=shopseason]"); if (dd) dd.setAttribute("aria-expanded", "false");
  // Only grow the season button back when its own menu was open; closing it as a side effect of another button must not
  const sb = $("#seasonbtn"); if (sb) { sb.setAttribute("aria-expanded", "false"); if (was) seasonPeek(2500); }
}
function repaintMap() {
  if (!mapReady || !map.getLayer("clusters")) return;
  const C = mapColors();
  map.setPaintProperty("clusters", "circle-color", C.season);
  if (map.getLayer("clusters-glow")) map.setPaintProperty("clusters-glow", "circle-color", theme() === "dark" ? glowHex() : C.season);
  if (map.getLayer("pt-glow")) map.setPaintProperty("pt-glow", "circle-color", glowHex());
  map.setPaintProperty("pt", "circle-color", catColor(C));
  map.setPaintProperty("hl", "circle-color", catColor(C));
}
// Day / night: automatic from the sun in Southern California on the Pacific clock (dark between sunset and sunrise, light between), whatever the device's own light or dark setting; the toggle overrides it until the next sunrise or sunset (same rule as the script in every page head)
// The day / night button in the top bar (the same switch every other page has)
{ const tb = document.getElementById("themebtn"); if (tb) tb.addEventListener("click", () => setTheme(theme() === "dark" ? "light" : "dark")); }
const dayNight = (d = new Date()) => { // sunrise and sunset for Los Angeles (about 34 N, 118 W) to within about ten minutes: solar noon near 11:53 (12:53 in daylight time), day length 12 h plus or minus 2.1 h through the year
  const p = new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", hour: "numeric", minute: "numeric", hour12: false, timeZoneName: "short" }).formatToParts(d), g = (k) => (p.find((x) => x.type === k) || {}).value;
  const m = (Number(g("hour")) % 24) * 60 + Number(g("minute")), noon = 713 + (g("timeZoneName") === "PDT" ? 60 : 0), doy = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5), half = (12 + 2.1 * Math.sin((2 * Math.PI * (doy - 80)) / 365)) * 30;
  return m < noon - half || m >= noon + half ? "dark" : "light";
};
const autoTheme = () => dayNight();
function nextSwitch() { const now = Date.now(), cur = dayNight(new Date(now)); for (let m = 10; m <= 1500; m += 10) if (dayNight(new Date(now + m * 60000)) !== cur) return now + m * 60000; return now + 864e5; }
function setTheme(t, manual = true) {
  document.documentElement.dataset.theme = t;
  if (manual) { try { localStorage.setItem("socal-theme", t); localStorage.setItem("socal-theme-until", String(nextSwitch())); } catch {} }
  const night = t === "dark";
  document.querySelector('meta[name="theme-color"]').content = night ? "#0b0d12" : "#ffffff";
  if (map) map.setStyle(MAP_STYLES[t], { diff: false });
}
// A page left open flips at sunrise and sunset unless the toggle is overriding it
setInterval(() => {
  let until = 0; try { until = +localStorage.getItem("socal-theme-until") || 0; } catch {}
  if (until > Date.now()) return;
  const t = autoTheme(); if (t !== theme()) setTheme(t, false);
}, 60000);
if (theme() === "dark") document.querySelector('meta[name="theme-color"]').content = "#0b0d12";
// "All seasons": every upcoming event, not just the season in view (used with a city, from a city page link)
function showAllSeasons() {
  state.all = true; state.type = ""; state.date = ""; state.weekend = false; state.sel = null; state.detail = null;
  try { history.replaceState(null, "", state.city ? "#city-" + citySlug(state.city) : "#all"); } catch {}
  renderSeasonBar(); applyFilters();
}
function setSeason(k) {
  if (!SEASONS[k] || (k === state.season && !state.all)) return;
  state.all = false; state.season = k; state.shopCat = 0; state.shopSeason = ""; state.type = ""; state.date = ""; state.weekend = false; state.city = ""; // choosing a season starts that season fresh, without the city filter state.sel = null; state.detail = null;
  try { history.replaceState(null, "", "#" + k); } catch {}
  renderSeasonBar(); applyFilters(); if (mapReady) { if (state.city) fitCity(state.city, true); else fitSoCal(true); }
}
function applyFilters() {
  syncShopTab(); state.keep = null;
  state.detail = null; renderPanel(); drawMap(); renderPreview();
  if (fOpen) { refreshFilters(); placeFilters(); }
}
// Phone: the floating tab bar drives the same three tabs as the panel
document.querySelectorAll("#bnav [data-tab]").forEach((b) => (b.onclick = () => $("#t-" + b.dataset.tab).click()));
// the phone's search box shares its row with the logo and night-mode button, so keep the hint short enough to fit
const fitHint = () => { $("#q").placeholder = innerWidth > 860 ? "Search places or city" : innerWidth > 380 && innerWidth < 700 ? "Search places" : "Search"; };
fitHint(); addEventListener("resize", fitHint);
let qT; $("#q").oninput = (e) => { clearTimeout(qT); qT = setTimeout(() => { state.q = e.target.value.trim().toLowerCase(); applyFilters(); showSuggestions(); if (state.q && isPhone() && sheetState === "peek" && !E.some(evMatch) && !SHOW.some(instMatch)) setSheet("full"); }, 120); }; // nothing matched: lift the collapsed sheet so the "no places" message (and "did you mean") can be read
// Misspelled searches: a city within one or two letters of what was typed ("Pasedena" for Pasadena)
function editDist(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; // Damerau-Levenshtein: a swapped pair ("anahiem") counts as one slip
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) { d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); }
  return d[a.length][b.length];
}
function didYouMean(q) {
  q = hay(q).trim(); if (q.length < 5 || /^\d+$/.test(q)) return [];
  const max = q.length >= 8 ? 2 : 1;
  return Object.keys(CITY_OPTS).map((c) => { const h = hay(c); return [c, Math.min(editDist(q, h, max), ...h.split(" ").filter((w) => w.length >= 5).map((w) => editDist(q, w, max)))]; }).filter((x) => x[1] <= max && x[1] > 0).sort((a, b) => a[1] - b[1] || a[0].length - b[0].length || a[0].localeCompare(b[0])).slice(0, 2).map((x) => x[0]);
}
// A ZIP code matches the address text of events; say what it found and where
function zipInfo(q) {
  if (!/^\d{5}$/.test(q)) return null;
  const hit = E.filter((e) => e.e >= TODAY && (e.a || "").includes(q)); if (!hit.length) return null;
  const by = {}; hit.forEach((e) => { by[e.city] = (by[e.city] || 0) + 1; });
  return { n: hit.length, city: Object.keys(by).sort((a, b) => by[b] - by[a])[0] };
}
// Suggestions under the search box: cities (move the map there) and places (open their details)
let suggIdx = -1;
function closeSuggestions() { const s = $("#sugg"); if (s) s.remove(); suggIdx = -1; $("#q").setAttribute("aria-expanded", "false"); $("#q").removeAttribute("aria-activedescendant"); }
function showSuggestions() {
  const q = hay($("#q").value.trim()), box = document.querySelector(".search");
  if (q.length < 2) { closeSuggestions(); return; }
  const cities = Object.keys(CITY_OPTS).filter((c) => hay(c).startsWith(q) || hay(c).split(" ").some((w, i) => i && w.startsWith(q))).sort().slice(0, 4);
  const places = E.filter((e) => e.e >= TODAY && hay(e.n + " " + e.city).includes(q)).sort((a, b) => a.s.localeCompare(b.s)).slice(0, 4);
  const zip = zipInfo(q), dym = !cities.length && !places.length && !zip ? didYouMean(q) : [];
  if (!cities.length && !places.length && !zip && !dym.length) { closeSuggestions(); return; }
  let s = $("#sugg"); if (!s) { s = document.createElement("div"); s.id = "sugg"; s.setAttribute("role", "listbox"); document.body.appendChild(s); }
  { const r = box.getBoundingClientRect(), wide = innerWidth <= 860; s.style.top = r.bottom + 8 + "px"; s.style.left = (wide ? 12 : r.left) + "px"; s.style.width = (wide ? innerWidth - 24 : r.width) + "px"; }
  $("#q").setAttribute("aria-expanded", "true"); suggIdx = -1;
  s.innerHTML = (zip ? `<button type="button" role="option" id="sg-z-0" data-zip="1"><span class="si">📍</span><span><b>ZIP ${esc(q)} (${esc(zip.city)})</b><small>${zip.n} place${zip.n === 1 ? "" : "s"} listed here</small></span></button>` : "")
    + dym.map((c, i) => `<button type="button" role="option" id="sg-d-${i}" data-sc="${esc(c)}"><span class="si">📍</span><span><b>Did you mean ${esc(c)}?</b><small>Show this city on the map</small></span></button>`).join("")
    + cities.map((c, i) => `<button type="button" role="option" id="sg-c-${i}" data-sc="${esc(c)}"><span class="si">📍</span><span><b>${esc(c)}</b><small>Show this city on the map</small></span></button>`).join("")
    + places.map((e, i) => `<button type="button" role="option" id="sg-e-${i}" data-se="${esc(e.id)}"><span class="si">${esc(phaseFor(e.sn && SEASONS[e.sn] ? e.sn : state.season, TODAY).icon)}</span><span><b>${esc(e.n)}</b><small>${esc(e.city)} · ${esc(whenShort(e))}</small></span></button>`).join("");
}
document.addEventListener("click", (e) => {
  const wl = e.target.closest("[data-welcome]"); if (wl) { try { localStorage.setItem("socal-welcomed", "1"); } catch {} const w = $("#welcome"); if (w) w.remove(); if (wl.dataset.welcome === "go" && geo) geo.trigger(); return; }
  const sc = e.target.closest("[data-sc]"), se = e.target.closest("[data-se]");
  if (e.target.closest("[data-zip]")) { closeSuggestions(); return; } // the ZIP filter is already applied; the row only explains it
  if (sc) { const c = CITY_OPTS[sc.dataset.sc]; $("#q").value = ""; state.q = ""; closeSuggestions(); applyFilters(); if (c && mapReady) map.easeTo({ center: [c[1], c[0]], zoom: 11.5, duration: 700 }); return; }
  if (se) { const id = se.dataset.se, ev = E.find((x) => x.id === id); $("#q").value = ""; state.q = ""; closeSuggestions(); applyFilters(); if (ev) { if (ev.sn && SEASONS[ev.sn] && ev.sn !== state.season) setSeason(ev.sn); selectKey("e:" + id, "list"); } return; }
  if (!e.target.closest(".search,#sugg")) closeSuggestions();
});
$("#q").addEventListener("keydown", (e) => {
  const s = $("#sugg"); if (!s) return; const items = [...s.querySelectorAll("button")];
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); suggIdx = (suggIdx + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length; items.forEach((b, i) => b.classList.toggle("on", i === suggIdx)); $("#q").setAttribute("aria-activedescendant", items[suggIdx].id); }
  else if (e.key === "Enter" && suggIdx >= 0) { e.preventDefault(); items[suggIdx].click(); }
  else if (e.key === "Escape") closeSuggestions();
});

/* ---------- bottom sheet (phone) ---------- */
// The sheet is one full-height panel that only slides up and down (a GPU transform), so the buttons, the count / sort line and the
// cards never move relative to the sheet and nothing is rebuilt while it moves. Peek shows the handle and the buttons row above the
// floating tab bar; a soft fade at the bottom hides the rest of the sheet behind the tab bar and fades away as the sheet rises.
const PEEK = 142; // visible height at Peek: the handle and the buttons row, ending right above the tab bar (the owner wants the list minimized this low; 232 raised it)
// The collapsed list ends right above the floating tab bar, wherever the bar really is (it sits higher in the apps because of the home indicator), so the height follows the bar's measured position.
// (Measuring env(safe-area-inset-bottom) from script returned 0 in the app, which left the list 16 px too low.) 62 = where the bar's top used to be (2px gap + 60px bar) when PEEK was set.
function barTopDist() { const b = document.getElementById("bnav"); if (!b) return 62; const r = b.getBoundingClientRect(); return r.height ? Math.round(innerHeight - r.top) : 62; }
function peekH() {
  // A phone turned sideways (about 375 px tall): the collapsed list shows just its handle and one row, and the sponsor line stays inside the list, so the map keeps most of the screen
  const low = isPhone() && isShort();
  return (low ? 84 : PEEK) + 2 - 6 - 62 + barTopDist() + (!low && typeof bannerHeight === "function" && isPhone() ? bannerHeight() : 0);
}
let sheetState = "peek";
const fullH = () => $("#panel").offsetHeight || innerHeight * 0.85;
const stopH = (s) => (s === "peek" ? Math.min(peekH(), fullH()) : fullH());
function sheetVisible() { return isPhone() ? stopH(sheetState) : 0; }
const peekY = () => Math.max(0, fullH() - stopH("peek")); // how far the sheet is pushed down at Peek
// y = how far down the sheet is (0 = Full); the fade behind the tab bar follows
function placeSheet(y) {
  const panel = $("#panel"), py = peekY();
  // Pulled down past its resting spot, the sheet stretches with growing resistance (up to 70 px) and springs back when let go (see the end of the drag below)
  const v = Math.max(0, Math.min(py, y)) + (y > py ? 70 * (1 - Math.exp(-(y - py) / 160)) : 0);
  panel.style.transform = `translate3d(0,${v}px,0)`; positionRoutePill();
  const f = $("#navfade"); if (f) f.style.opacity = py ? Math.min(1, Math.max(0, v / py)) : 1;
  return v;
}
const sheetNow = () => new DOMMatrix(getComputedStyle($("#panel")).transform).m42 || 0;
// Once, when the site opens on a phone: the collapsed list hops up and settles, so it is clear that it can be pulled up. Skipped when a place was opened from a link, when the person prefers less motion,
// and the moment the sheet is touched.
let bounced = false;
function introBounce() {
  if (bounced || !isPhone() || sheetState !== "peek" || state.detail || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  bounced = true;
  setTimeout(() => {
    if (!isPhone() || sheetState !== "peek" || state.detail) return;
    const panel = $("#panel"), y = peekY();
    const at = (dy) => ({ transform: `translate3d(0,${y + dy}px,0)` });
    const a = panel.animate([{ ...at(0), offset: 0 }, { ...at(-96), offset: 0.3, easing: "cubic-bezier(.3,0,.7,1)" }, { ...at(4), offset: 0.52 }, { ...at(-34), offset: 0.7, easing: "cubic-bezier(.3,0,.7,1)" }, { ...at(2), offset: 0.86 }, { ...at(-9), offset: 0.94 }, { ...at(0), offset: 1 }], { duration: 1150, easing: "cubic-bezier(.4,0,.6,1)" });
    followRoutePill(1300);
    const stop = () => a.cancel();
    panel.addEventListener("pointerdown", stop, { once: true }); a.addEventListener("finish", () => panel.removeEventListener("pointerdown", stop));
  }, 700); // after the sheet has slid in
}
// After the sheet moves, scroll the list just enough to keep the selected card on screen (above the tab bar, below the header)
let keepT = null;
function keepSelectedVisible() {
  clearTimeout(keepT);
  keepT = setTimeout(() => {
    if (!isPhone() || state.detail || !state.sel || sheetState === "peek") return;
    const body = $("#pbody"), el = body.querySelector(`.item[data-key="${CSS.escape(state.sel)}"]`);
    if (!el) return;
    const r = el.getBoundingClientRect(), top = body.getBoundingClientRect().top, bottom = $("#bnav").getBoundingClientRect().top - 8;
    if (r.top >= top && r.bottom <= bottom) return;
    body.scrollTo({ top: Math.max(0, body.scrollTop + r.top - top - 10), behavior: "auto" });
  }, 340); // after the sheet's slide transition
}
function setSheet(s) {
  sheetState = s; const panel = $("#panel"); panel.dataset.sheet = s; // the style sheet hides the count row behind the tab bar at "peek"
  if (!isPhone()) { panel.style.removeProperty("transform"); return; }
  placeSheet(s === "peek" ? peekY() : 0); followRoutePill();
  document.documentElement.style.setProperty("--peek", sheetVisible() + "px");
  keepSelectedVisible();
}
// Drag the sheet from its top (handle, tabs, header) or from the list itself:
// swiping up on a list that isn't full height expands the sheet; swiping down at the top of the list collapses it.
(function () {
  const panel = $("#panel"), body = $("#pbody"), g = $("#grab");
  const d = { y0: null, startY: 0, y: 0, moved: false, justDragged: false };
  const NEXT = { peek: "full", full: "peek" }; // tapping the handle switches between the two
  function begin(y) { d.y0 = y; d.startY = sheetNow(); d.y = d.startY; d.moved = false; }
  function move(y) {
    if (d.y0 === null) return false;
    const dy = y - d.y0;
    if (!d.moved) { if (Math.abs(dy) < 6) return false; d.moved = true; panel.classList.add("dragging"); }
    d.y = placeSheet(d.startY + dy); // the sheet follows the finger
    return true;
  }
  function end(y) {
    if (d.y0 === null) return false;
    const dy = y - d.y0, moved = d.moved; d.y0 = null; panel.classList.remove("dragging");
    if (!moved) return false;
    const over = d.y - peekY(), next = dy < -40 ? "full" : dy > 40 ? "peek" : d.y < peekY() / 2 ? "full" : "peek"; // a flick decides; a slow drag snaps to the nearer position
    setSheet(next);
    if (over > 2 && next === "peek" && !matchMedia("(prefers-reduced-motion:reduce)").matches) { // it was stretched past its resting spot: spring back with a small bounce
      const y = peekY(), at = (dy) => ({ transform: `translate3d(0,${y + dy}px,0)` });
      panel.animate([{ ...at(over), offset: 0 }, { ...at(-Math.min(16, over * 0.3)), offset: 0.45, easing: "cubic-bezier(.3,0,.7,1)" }, { ...at(Math.min(5, over * 0.1)), offset: 0.7 }, { ...at(-2), offset: 0.88 }, { ...at(0), offset: 1 }], { duration: 620, easing: "cubic-bezier(.3,.1,.5,1)" });
      followRoutePill(700);
    }
    d.justDragged = true; setTimeout(() => (d.justDragged = false), 50);
    return true;
  }

  // Top of the sheet: pointer events (works for touch and mouse)
  for (const zone of [g, document.querySelector(".ptabs"), $("#phead")]) {
    zone.addEventListener("pointerdown", (e) => { if (!isPhone() || e.button > 0) return; begin(e.clientY); zone._pid = e.pointerId; });
    zone.addEventListener("pointermove", (e) => { if (move(e.clientY) && !zone.hasPointerCapture(e.pointerId)) zone.setPointerCapture(e.pointerId); });
    const up = (e) => { const wasTap = !end(e.clientY); if (wasTap && zone === g && e.type === "pointerup") setSheet(NEXT[sheetState]); };
    zone.addEventListener("pointerup", up); zone.addEventListener("pointercancel", up);
    zone.addEventListener("click", (e) => { if (d.justDragged) { e.preventDefault(); e.stopPropagation(); } }, true);
  }

  // The list: touch events, so normal scrolling still works when the sheet is full
  let mode = null;
  let x0 = 0;
  body.addEventListener("touchstart", (e) => { if (!isPhone() || e.touches.length > 1) return; mode = null; x0 = e.touches[0].clientX; begin(e.touches[0].clientY); }, { passive: true });
  body.addEventListener("touchmove", (e) => {
    if (d.y0 === null || mode === "scroll") return;
    const y = e.touches[0].clientY, dy = y - d.y0, dx = e.touches[0].clientX - x0;
    if (!mode) {
      if (Math.abs(dy) < 6 && Math.abs(dx) < 6) return;
      // a sideways swipe never drags the sheet
      if (Math.abs(dx) > Math.abs(dy)) { mode = "scroll"; d.y0 = null; return; }
      mode = (sheetState !== "full" && dy < 0) || (body.scrollTop <= 0 && dy > 0) ? "sheet" : "scroll";
      if (mode === "scroll") { d.y0 = null; return; }
    }
    e.preventDefault(); move(y);
  }, { passive: false });
  const tend = (e) => { if (mode === "sheet") end(e.changedTouches[0].clientY); else d.y0 = null; mode = null; };
  body.addEventListener("touchend", tend); body.addEventListener("touchcancel", tend);

  g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSheet(NEXT[sheetState]); } });
  document.querySelectorAll(".ptab").forEach((t) => t.addEventListener("click", () => { if (isPhone() && sheetState === "peek") setSheet("full"); }));
})();

/* ---------- boot ---------- */
// Page speed: the map library (208 KB) and the map itself are heavy, so they start only after the first screen of photos has loaded (at most 2.5 s later), or at the first touch/key, so they do not compete with the list for the slow phone connection and processor.
function mapWhenCalm() {
  let go = () => { go = () => {}; clearTimeout(t); ["pointerdown", "keydown", "wheel"].forEach((n) => removeEventListener(n, ev, true)); document.removeEventListener("load", onImg, true); requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => (window.requestIdleCallback || ((f) => setTimeout(f, 0)))(loadMapLib, { timeout: 1500 }), 250))); }; // two frames and a moment later, so the photos are painted before the map starts using the processor
  const ev = () => go(), t = setTimeout(ev, 2500);
  let want = Math.min(4, document.querySelectorAll("#pbody img.evimg").length), seen = 0;
  const onImg = (e) => { if (e.target instanceof HTMLImageElement && e.target.classList.contains("evimg") && ++seen >= want) go(); };
  ["pointerdown", "keydown", "wheel"].forEach((n) => addEventListener(n, ev, { capture: true, passive: true }));
  if (!want) return go();
  document.addEventListener("load", onImg, true);
}
let headOnly = false, fullP = null;
// The events did not arrive: say so (not "no events yet") with a Try again button
function loadFailed() {
  const off = navigator.onLine === false;
  $("#pbody").innerHTML = `<div class="empty" role="alert">${off ? "You're offline, so the events couldn't load." : "Events couldn't load. Check your connection and try again."}<button class="linkbtn" type="button" id="retryload">Try again</button></div>`;
  const head = $("#phead"); if (head) head.innerHTML = "";
  if (isPhone()) setSheet("full"); // the collapsed sheet would hide the message and its button
}
document.addEventListener("click", (e) => { if (e.target.closest("#retryload")) { $("#pbody").innerHTML = `<div class="empty">Finding festive fun near you…</div>`; load(); } });
async function load() {
  try {
    // Each list loads on its own: the events are the app (no events = the error message), but homes or settings failing leave the map working (homes retry in 10 seconds, then every 15 minutes).
    // index.html starts these three requests while the page is still loading (window.__pre); use those answers once instead of asking again
    const pre = window.__pre || {}; window.__pre = null;
    const get = (u) => pre[u] || fetch(u).then((r) => { if (!r.ok) throw new Error(u + " " + r.status); return r.json(); });
    // Page speed: index.html asks for a small first-screen share of the list (/api/events?head=1) and only then for the whole list. The first screen is drawn from the small one; the whole list replaces it as soon as it arrives (takeFull). If the small one is missing or empty, wait for the whole list as before.
    const headP = pre["/api/events?head=1"] || null; fullP = get("/api/events");
    const [evR0, postsR, cfgR] = await Promise.allSettled([headP || fullP, get("/api/posts"), get("/api/config")]);
    headOnly = !!headP && evR0.status === "fulfilled" && Array.isArray(evR0.value) && evR0.value.length > 0;
    const evR = headP && !headOnly ? (await Promise.allSettled([fullP]))[0] : evR0;
    if (evR.status !== "fulfilled" || !Array.isArray(evR.value)) throw new Error("events failed");
    E = tidyEvents(keepShown(evR.value, "e-")); setTimeout(probeRemoteThumbs, 1500);
    SHOW = postsR.status === "fulfilled" && Array.isArray(postsR.value) ? keepShown(postsR.value, "h-") : []; CONFIG = cfgR.status === "fulfilled" && cfgR.value ? cfgR.value : {};
    if (postsR.status !== "fulfilled") setTimeout(refreshData, 10000);
    E.forEach((e) => { if (!CITY_OPTS[e.city]) CITY_OPTS[e.city] = [e.lat, e.lng]; });
    placeHouses();
  } catch {
    loadFailed(); loadMapLib(); return;
  }
  if (headOnly) document.body.classList.add("headonly"); // the counts wait for the whole list (index.html hides them meanwhile)
  renderSeasonBar(); applyFilters(); startBanner();
  if (headOnly) fullP.then(takeFull, () => setTimeout(refreshData, 3000)); // the whole list failed: ask again, the first screen stays meanwhile
  mapWhenCalm(); // the list is on screen: bring in the map library once the first photos are in (or on the first touch)
  const h = location.hash.slice(1), dl = h.match(/^([ehm])-(.+)$/);
  if (dl) {
    const ev = dl[1] === "e" ? E.find((x) => x.id === dl[2]) : null, ho = dl[1] !== "e" ? SHOW.find((x) => x.id === dl[2]) : null, sn = ev ? ev.sn : ho ? ho.season : "";
    if (SEASONS[sn]) setSeason(sn);
    if (dl[1] === "m") { if (ho) showOnMap("i:" + ho.id); } // an "On map" link: the map zooms to the home and shows its card
    else if (ev) { selectKey("e:" + ev.id, "list"); zoomWhenReady(ev.lng, ev.lat, 14); } else if (ho) selectKey("i:" + ho.id, "list");
    // "See it on the map" right after adding an event: the list (cached for a minute or two) does not have it yet, so ask for the event itself, add it, and then zoom to it
    else if (dl[1] === "e") fetch("/api/events/" + encodeURIComponent(dl[2])).then((r) => (r.ok ? r.json() : null)).then((d) => {
      if (!d || !d.id || typeof d.lat !== "number" || typeof d.lng !== "number" || E.some((x) => x.id === d.id)) return;
      E.push(d); DETAIL.set(d.id, { b: d.b || "", u: d.u || "" }); if (!CITY_OPTS[d.city]) CITY_OPTS[d.city] = [d.lat, d.lng];
      if (SEASONS[d.sn]) setSeason(d.sn); applyFilters(); selectKey("e:" + d.id, "list"); zoomWhenReady(d.lng, d.lat, 14);
    }).catch(() => {});
  }
  welcomeLater();
  if (!dl) introBounce();
  const cm = h.match(/^city-(.+)$/);
  if (cm) { const c = Object.keys(CITY_OPTS).find((x) => citySlug(x) === cm[1]); if (c) { state.all = true; renderSeasonBar(); setCity(c); } }
  if (h === "all") { state.all = true; renderSeasonBar(); applyFilters(); }
  const nm = h.match(/^night-(.+)$/); if (nm) { state.shared = new Set(nm[1].split(",").map((x) => { try { return decodeURIComponent(x); } catch { return ""; } }).filter(Boolean)); setTab("plan"); }
  if (SEASONS[h]) setSeason(h);
  if (h === "showcase") location.replace("/add-house?s=" + state.season); if (h === "night") setTab("plan");
}
// A #e-<id> / #h-<id> / #m-<id> link opened while the map is already open (a pasted or tapped link that only changes the address fragment) opens its card like a fresh load does. Back and Forward are handled by popstate (the card is already open by then); unknown ids and other fragments are ignored.
addEventListener("hashchange", () => {
  const dl = location.hash.slice(1).match(/^([ehm])-(.+)$/); if (!dl) return;
  let id = dl[2]; try { id = decodeURIComponent(id); } catch {}
  const key = (dl[1] === "e" ? "e:" : "i:") + id;
  if (state.detail === key) return;
  const ev = dl[1] === "e" ? E.find((x) => x.id === id) : null, ho = dl[1] !== "e" ? SHOW.find((x) => x.id === id) : null;
  if (!ev && !ho) return;
  const sn = ev ? ev.sn : ho.season; if (SEASONS[sn] && sn !== state.season) setSeason(sn);
  if (dl[1] === "m") showOnMap(key);
  else if (ev) { selectKey(key, "list"); zoomWhenReady(ev.lng, ev.lat, 14); } else selectKey(key, "list");
});
// Keep an open page fresh: when you come back to the tab (or every 15 minutes while it's open),
// quietly reload the event list so newly added events appear without a manual refresh.
let loadedAt = Date.now();
// The whole list has arrived after the first screen was drawn from the small one: use it, then redraw the list (keeping its scroll position), the counts and the map
function takeFull(ev) {
  if (!headOnly || !Array.isArray(ev)) return;
  headOnly = false; E = tidyEvents(keepShown(ev, "e-"));
  E.forEach((e) => { const d = DETAIL.get(e.id); if (d) HEAVY.forEach((k) => (e[k] = d[k])); });
  E.forEach((e) => { if (!CITY_OPTS[e.city]) CITY_OPTS[e.city] = [e.lat, e.lng]; });
  placeHouses(); loadedAt = Date.now(); document.body.classList.remove("headonly");
  if (state.detail) { counts(); drawMap(); } else { const b = $("#pbody"), top = b.scrollTop; renderPanel({ keepPage: true }); b.scrollTop = top; drawMap(); }
  if (fOpen) { refreshFilters(); placeFilters(); }
}
async function refreshData() {
  try {
    const get = (u) => fetch(u, { cache: "no-cache" }).then((r) => { if (!r.ok) throw new Error(u + " " + r.status); return r.json(); });
    const [evR, postsR] = await Promise.allSettled([get("/api/events"), get("/api/posts")]);
    const ev = evR.status === "fulfilled" ? evR.value : null, posts = postsR.status === "fulfilled" ? postsR.value : null;
    if (!Array.isArray(ev) && !Array.isArray(posts)) return;
    if (Array.isArray(ev)) { E = tidyEvents(keepShown(ev, "e-")); if (headOnly) { headOnly = false; document.body.classList.remove("headonly"); } } if (Array.isArray(posts)) SHOW = keepShown(posts, "h-");
    E.forEach((e) => { const d = DETAIL.get(e.id); if (d) HEAVY.forEach((k) => (e[k] = d[k])); }); // keep the details already loaded (the list has none)
    E.forEach((e) => { if (!CITY_OPTS[e.city]) CITY_OPTS[e.city] = [e.lat, e.lng]; });
    placeHouses(); loadedAt = Date.now();
    if (state.detail) { counts(); drawMap(); } else { renderPanel(); drawMap(); }
  } catch {}
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && Date.now() - loadedAt > 5 * 60000) refreshData(); });
setInterval(() => { if (document.visibilityState === "visible") refreshData(); }, 15 * 60000);
setSheet("peek");
let wasPhone = isPhone(); matchMedia("(max-width:700px)").addEventListener("change", () => { if (wasPhone !== isPhone()) { wasPhone = isPhone(); const sp = document.getElementById("sponsor"); if (sp && isPhone()) setSheet(sheetState); if (!vidLive()) renderPanel(); } });
const vidLive = () => document.querySelector(".vs video,.vs iframe"); // a playing video must not be rebuilt: full screen changes the window size
let rT; addEventListener("resize", () => { pinBox = null; clearTimeout(rT); rT = setTimeout(() => { setSheet(sheetState); if (!vidLive()) renderPanel(); }, 120); });
load();
