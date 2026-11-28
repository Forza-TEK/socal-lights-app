// /api/posts and /api/config keep a short copy at the edge: the second visitor in the window does not build the answer again; a build without a request just builds.
import test from "node:test";
import assert from "node:assert/strict";
import { edgeCached } from "../functions/_lib/edgecache.js";

const fakeCaches = () => { const m = new Map(); return { default: { match: async (k) => { const r = m.get(k.url); return r ? r.clone() : undefined; }, put: async (k, r) => { m.set(k.url, r); } } }; };

test("a built answer is stored and the next request is served from the copy", async () => {
  globalThis.caches = fakeCaches();
  try {
    let builds = 0, waits = [];
    const ctx = { request: new Request("https://socallights.app/api/posts"), waitUntil: (p) => waits.push(p) };
    const build = async () => { builds++; return new Response(JSON.stringify([{ id: 1 }]), { headers: { "content-type": "application/json", "cache-control": "public, max-age=60" } }); };
    const a = await edgeCached(ctx, "posts", 60, build); await Promise.all(waits);
    const b = await edgeCached(ctx, "posts", 60, build);
    assert.equal(builds, 1, "built once");
    assert.deepEqual(await a.json(), await b.json());
    assert.equal(b.headers.get("cache-control"), "public, max-age=60"); assert.equal(b.headers.get("content-type"), "application/json");
    const other = await edgeCached({ ...ctx, request: new Request("https://socallights.app/api/config") }, "config", 60, async () => { builds++; return new Response("{}", { headers: { "content-type": "application/json" } }); });
    assert.equal(builds, 2, "a different endpoint has its own copy"); assert.equal(other.status, 200);
  } finally { delete globalThis.caches; }
});

test("an error answer is not stored, and without a request or cache it just builds", async () => {
  globalThis.caches = fakeCaches();
  try {
    let builds = 0; const ctx = { request: new Request("https://socallights.app/api/posts"), waitUntil: () => {} };
    await edgeCached(ctx, "posts", 60, async () => { builds++; return new Response("no", { status: 500 }); });
    await edgeCached(ctx, "posts", 60, async () => { builds++; return new Response("no", { status: 500 }); });
    assert.equal(builds, 2, "a 500 is never kept");
  } finally { delete globalThis.caches; }
  assert.equal((await edgeCached({}, "posts", 60, async () => new Response("ok"))).status, 200);
});

test("a form upload that declares more than 30 MB is refused before anything is read", async () => {
  const { formTooBig, MAX_FORM_BYTES } = await import("../functions/_lib/imgsniff.js");
  const req = (n) => new Request("https://socallights.app/api/submit", { method: "POST", headers: { "content-length": String(n) } });
  assert.equal(formTooBig(req(MAX_FORM_BYTES + 1)), true); assert.equal(formTooBig(req(1000)), false); assert.equal(formTooBig(new Request("https://socallights.app/x", { method: "POST" })), false);
  const { onRequestPost } = await import("../functions/api/submit.js");
  const r = await onRequestPost({ request: new Request("https://socallights.app/api/submit", { method: "POST", headers: { origin: "https://socallights.app", "content-length": String(40 * 1024 * 1024) }, body: "x" }), env: {}, waitUntil() {} });
  assert.equal(r.status, 413);
});

test("lights-on: only our own pages may report, and one connection is capped at 40 homes a night", async () => {
  const { newEnv } = await import("./_pay.mjs"), { raw, env } = newEnv();
  const { onRequestPost } = await import("../functions/api/posts/[id]/on.js");
  for (let i = 0; i < 42; i++) raw.prepare("INSERT INTO posts (id,status,biz,title,city,lat,lng,descr,photos,contact_email,season,address,street,zip) VALUES (?,'approved','H','H','Pasadena',34.1,-118.1,'d','[]','a@b.co','christmas','1 A St','1 A St','')").run("ph" + String(i).padStart(6, "0"));
  const hit = (id, origin = "https://socallights.app") => onRequestPost({ params: { id }, env, request: new Request(`https://socallights.app/api/posts/${id}/on`, { method: "POST", headers: { origin, "cf-connecting-ip": "203.0.113.7", "content-type": "application/json" }, body: "{}" }) });
  assert.equal((await hit("ph000000", "https://evil.example")).status, 403, "a script on another site");
  for (let i = 0; i < 40; i++) assert.equal((await hit("ph" + String(i).padStart(6, "0"))).status, 200, "report " + (i + 1));
  assert.equal((await hit("ph000040")).status, 429, "the 41st home in one night");
});
