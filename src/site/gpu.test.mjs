/* node src/site/gpu.test.mjs : the sharpness rule, against pretend machines */
import assert from "node:assert"; import { readFileSync } from "node:fs"; import { transformSync } from "esbuild";
globalThis.requestAnimationFrame = f => setTimeout(f);
const { steady } = await import("data:text/javascript," + encodeURIComponent(transformSync(readFileSync(new URL("./gpu.ts", import.meta.url), "utf8"), { loader: "ts" }).code));
const run = cost => { let k = 1, moves = 0; const s = steady(v => { k = v; moves++; }); for (let i = 0; i < 900; i++) s(cost(k, i)); return [+k.toFixed(2), moves]; };
assert.deepEqual(run(() => 16.7), [1, 0], "a fast machine is left alone");
assert.deepEqual(run(k => Math.max(16.7, 33 * k * k)), [.7, 1], "a slow one gets fewer pixels");
assert.deepEqual(run(() => 33.3), [1, 2], "capped at 30: put back, and not tried again");
assert.deepEqual(run((k, i) => i % 60 === 0 ? 120 : 16.7), [1, 0], "a hitch is not a slow machine");
assert.ok(run(k => 80 * k * k)[0] < .5, "a very slow one goes all the way down");
console.log("5/5");
