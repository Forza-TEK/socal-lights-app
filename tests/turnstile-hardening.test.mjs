// The spam check must fail CLOSED when Cloudflare cannot be reached (a retry prompt, not a 500), and stay closed where TURNSTILE_REQUIRED is on.
import test from "node:test";
import assert from "node:assert/strict";
import { verifyTurnstile } from "../functions/_lib/util.js";

test("verifyTurnstile: success, refusal, a network error and a missing secret", async () => {
  const real = globalThis.fetch;
  try {
    globalThis.fetch = async () => new Response(JSON.stringify({ success: true }));
    assert.equal(await verifyTurnstile({ TURNSTILE_SECRET: "s" }, "tok", "1.2.3.4"), true);
    globalThis.fetch = async () => new Response(JSON.stringify({ success: false }));
    assert.equal(await verifyTurnstile({ TURNSTILE_SECRET: "s" }, "tok", "1.2.3.4"), false);
    globalThis.fetch = async () => { throw new TypeError("network down"); };
    assert.equal(await verifyTurnstile({ TURNSTILE_SECRET: "s" }, "tok", "1.2.3.4"), false, "no throw, the form asks again");
    assert.equal(await verifyTurnstile({ TURNSTILE_SECRET: "s" }, "", "1.2.3.4"), false, "no token");
    assert.equal(await verifyTurnstile({}, "tok"), true, "not configured yet: allowed (documented)");
    assert.equal(await verifyTurnstile({ TURNSTILE_REQUIRED: "1" }, "tok"), false, "required but no secret: closed");
  } finally { globalThis.fetch = real; }
});
