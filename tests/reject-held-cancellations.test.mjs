// Migration 0343 dismisses three held Grok cancellation proposals the owner rejected, the same way Admin "Keep on map" does.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { newEnv } from "./_pay.mjs";

const SQL = readFileSync("migrations/0343_dismiss_three_held_cancellations.sql", "utf8");
const KEEP = ["solvang-copenhagen-countdown-nye", "grok-new-year-s-day-unplugged-f2b9c3", "rose-parade-2027"];
const LEAVE = ["floatfest-2027", "grok-2027-rose-parade-viewing-fdd1b2", "temecula-grape-drop"];

const insUpd = (raw, id, eventId, status, kind) => raw.prepare("INSERT INTO intake_updates (id,event_id,event_name,status,kind,reason,before,after,url,evidence,seen) VALUES (?,?,?,?,?,?,?,?,?,?,?)")
  .run(id, eventId, eventId, status, kind, "the page says the event is cancelled: the owner decides", "{}", "{}", "https://example.org/" + eventId, "cancelled", "2026-12-31");

test("0343: dismisses only the three held cancellations; events and other held rows stay as they are", () => {
  const { raw } = newEnv();
  const ev = raw.prepare("INSERT OR IGNORE INTO events (id,name,county,city,type,start_date,end_date,status,free,price,hours,lat,lng,blurb,url,season,venue,address) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)");
  for (const id of [...KEEP, ...LEAVE]) ev.run(id, id, "Orange", "Irvine", "show", "2027-01-01", "2027-01-01", "confirmed", 1, "Free", "2pm", 33.7, -117.8, "x", "https://example.org/" + id, "newyear", "v", "a");
  const before = Object.fromEntries([...KEEP, ...LEAVE].map((id) => [id, { ...raw.prepare("SELECT id, name, start_date, end_date, hours, status, notice FROM events WHERE id = ?").get(id) }]));

  for (const id of KEEP) insUpd(raw, "gu-held-" + id, id, "held", "cancelled");
  for (const id of LEAVE) insUpd(raw, "gu-held-" + id, id, "held", "cancelled");
  insUpd(raw, "gu-change-solvang", KEEP[0], "held", "change");
  insUpd(raw, "gu-applied-rose", KEEP[2], "applied", "cancelled");

  raw.exec(SQL);
  for (const id of KEEP) assert.equal(raw.prepare("SELECT status FROM intake_updates WHERE id = ?").get("gu-held-" + id).status, "dismissed", id);
  for (const id of LEAVE) assert.equal(raw.prepare("SELECT status FROM intake_updates WHERE id = ?").get("gu-held-" + id).status, "held", id + " stays held");
  assert.equal(raw.prepare("SELECT status FROM intake_updates WHERE id = 'gu-change-solvang'").get().status, "held", "a held date change on the same event is left alone");
  assert.equal(raw.prepare("SELECT status FROM intake_updates WHERE id = 'gu-applied-rose'").get().status, "applied", "an already-applied row is left alone");
  for (const id of [...KEEP, ...LEAVE]) assert.deepEqual({ ...raw.prepare("SELECT id, name, start_date, end_date, hours, status, notice FROM events WHERE id = ?").get(id) }, before[id], id + " listing unchanged");

  const acted = raw.prepare("SELECT acted_at FROM intake_updates WHERE id = ?").get("gu-held-" + KEEP[0]).acted_at;
  raw.exec(SQL);
  assert.equal(raw.prepare("SELECT status FROM intake_updates WHERE id = ?").get("gu-held-" + KEEP[0]).status, "dismissed");
  assert.equal(raw.prepare("SELECT acted_at FROM intake_updates WHERE id = ?").get("gu-held-" + KEEP[0]).acted_at, acted, "running it again changes nothing");
});
