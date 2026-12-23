// An older phone or browser (iOS before 14, Chrome before 85) cannot parse ||=, &&= or ??=, and one of them stops the whole script (site error #986).
import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";

test("page scripts use no logical assignment operators", () => {
  const files = readdirSync("public", { recursive: true }).filter((f) => /\.(js|html)$/.test(f) && !f.startsWith("vendor"));
  assert.ok(files.includes("app.js"));
  assert.deepEqual(files.filter((f) => /\|\|=|&&=|\?\?=/.test(readFileSync("public/" + f, "utf8"))), []);
});
