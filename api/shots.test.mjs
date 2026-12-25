/* node --test api/shots.test.mjs */
import test from "node:test";
import assert from "node:assert/strict";
import handler, { valid } from "./shots.js";

const kick = [4.4, 24.6, -2.1, 7.4, -28.9, 12, 50, -3, 4];
const call = async (req) => { const o = { headers: {} }; const res = { setHeader: (k, v) => (o.headers[k] = v), status: (c) => ((o.code = c), res), json: (b) => ((o.body = b), res) }; await handler({ headers: {}, ...req }, res); return o; };

test("a real free kick passes; anything else does not", () => {
  assert.ok(valid({ kick, result: "goal" }));
  for (const bad of [null, "goal", {}, { kick }, { kick, result: "<b>" }, { kick: kick.slice(1), result: "goal" }, { kick: [...kick, 1], result: "goal" }]) assert.ok(!valid(bad));
  for (const [i, n] of [[0, 40], [1, 0], [3, NaN], [4, 10], [5, 1e9], [6, "50"], [8, 1.5], [8, null]]) assert.ok(!valid({ kick: kick.with(i, n), result: "goal" }), `${i}: ${n}`);
});

test("with no database it says so and keeps nothing in the cache", async () => {
  delete process.env.DATABASE_URL;
  const r = await call({ method: "GET" });
  assert.equal(r.code, 503);
  assert.equal(r.headers["Cache-Control"], "no-store");
  assert.equal((await call({ method: "DELETE" })).code, 405);
});
