// The behaviour digest over every item of the trace gate (src/behaviour-digest.ts; BUILD.md X2): each skill's runs and
// sampled encounters and the bench, played as built and with Drunk moved out of the player's combat state
// (behaviour-plants.ts), give the same lines. The rule plant is the fast test's and the bin's
// (`node packages/sim/bin/digest.ts --content economy.energy=4 --against <recorded>`).
// The slow tier: two whole passes, on 2 worker threads (YARD_TRACE_WORKERS sets another count). A pass is the trace
// gate's items, 638 s on 2 threads at load 10 (Her Mark 4b, 2026-12-10), so the 1,200 s it had timed out at 4a and 4b
// on the one thread `pnpm game:soak --workers 2` gives it, and alone; its timeout is 2,400 s.

import { Worker } from "node:worker_threads";
import { describe, expect, it } from "vitest";
import { behaviourItems, compareDigests } from "../src/behaviour-digest.ts";
import type { PlantJob, PlantLines } from "./behaviour-plants.ts";

function playShare(job: PlantJob): Promise<(PlantLines & { readonly index: number })[]> {
  return new Promise((resolve, reject) => {
    const w = new Worker(new URL("./behaviour-plants.ts", import.meta.url), { workerData: job });
    w.once("message", (r: (PlantLines & { index: number })[]) => {
      resolve(r);
      void w.terminate();
    });
    w.once("error", reject);
  });
}

describe("the behaviour digest over the trace gate's items", () => {
  it("is unchanged by the move of Drunk out of the player's combat state, item by item", async () => {
    const n = Math.max(1, Number(process.env["YARD_TRACE_WORKERS"] ?? 2));
    const all = behaviourItems().map((_, i) => i);
    const shares = Array.from({ length: n }, (_, k) => all.filter((i) => i % n === k));
    const got = (await Promise.all(shares.map((plants) => playShare({ plants, rule: false })))).flat().sort((a, b) => a.index - b.index);
    expect(got.map((g) => g.index)).toEqual(all);
    const d = compareDigests(got.map((g) => g.core), got.map((g) => g.moved));
    expect(d.differ).toEqual([]);
    expect(got.filter((g) => g.core.startsWith("bench "))).toHaveLength(1);
  }, 2_400_000);
});
