// A short-lived copy of a public, same-for-everyone API answer at Cloudflare's edge, so a crowd opening the map does not run the same D1 queries again for every visitor.
// A browser-only "cache-control: max-age" does not do this: Pages Functions answers are not kept at the edge unless we put them in caches.default ourselves (see api/events.js).
// `ttl` is how many seconds a copy may be served at the edge, `browser` how long the visitor's own browser may keep it (default the same); admin changes show up within that time. Without a request or without the Cache API (tests, local tools) it just builds.
export async function edgeCached(context, name, ttl, build, browser = ttl) {
  const cache = context.request && typeof caches !== "undefined" ? caches.default : null;
  if (!cache) return build();
  const key = new Request(new URL(`/api/${name}`, context.request.url).href, { method: "GET" });
  const hit = await cache.match(key);
  if (hit) { const h = new Headers(hit.headers); h.set("cache-control", `public, max-age=${browser}`); h.set("x-edge-cache", "hit"); return new Response(hit.body, { status: hit.status, headers: h }); }
  const res = await build();
  if (res.ok && context.waitUntil) {
    const h = new Headers(res.headers); h.set("cache-control", `public, max-age=${ttl}`);
    context.waitUntil(cache.put(key, new Response(await res.clone().arrayBuffer(), { status: 200, headers: h })));
  }
  const out = new Response(res.body, res); out.headers.set("x-edge-cache", "miss"); return out;
}
