// No pick turns the rest of a run into a cruise (harness unit HX-b; ledger LN296; BRIEF 5.40): the band names a card that,
// taken first with nothing after it, wins every Hard run while its later fights cost a tenth of its first act's, passes
// one as strong whose later fights cost what rising foes cost, and reads again a census made before it kept fights' cost.
// A run is read by its fights' order (its first three against the rest), so a game of one act is read too.

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import { loadGame } from "../cmd/check.ts";
import noCruise from "../checks/balance/no-cruise.check.ts";
import carries, { costedCensus } from "../plants/balance/pick-carries-run.plant.ts";
import { plantLab, soundCensus } from "../plants/content/census-base.ts";

const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "test", contentHash: "test", commit: "test", load: 0 };
let root: string;
let stub: Game;
const ctxOf = (): Ctx => ({ gameId: "stub", plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 0, plant: null });

beforeAll(async () => {
  root = mkdtempSync(join(tmpdir(), "yard-no-cruise-"));
  stub = await loadGame("stub");
});
afterAll(() => rmSync(root, { recursive: true, force: true }));

describe("balance.no-cruise", () => {
  it("names the pick that carries the run, and not the one as strong whose later fights still cost", async () => {
    const { rewardPool } = await import("../../packages/discover/src/index.ts");
    const [cruise, strong] = rewardPool(stub);
    const made = await carries.make(stub, ctxOf());
    const v = await noCruise.run(made.game, made.ctx);
    expect(v.state).toBe("fail");
    expect(v.faults!.map((f) => `${f.code} ${f.path}`)).toEqual([`balance.pick-carries-run ${cruise}`]);
    expect(v.faults![0]!.message).toMatch(/taken first with no card after it, carries the run: its runs win 100% of Hard runs \(the starter alone \d+%\), at or over the line of 75% \(cruise\.wins-line†\), and its fights after each run's first 3 cost 3% of the most against 30% in those, 0\.10 times as much, where the starter's cost 1\.50 times as much: 0\.07 of the starter's climb/);
    expect(v.evidence).toContain(`wins 100%, later fights 1.50 times its first (1.00 of the starter's climb)`);
    expect(v.faults!.some((f) => f.path === strong)).toBe(false);
  });

  it("passes a game where no pick carries the run", async () => {
    const r = await costedCensus(stub, ctxOf(), () => null);
    const v = await noCruise.run(stub, plantLab(ctxOf(), "cruise-none", "census", r));
    expect([v.state, v.faults]).toEqual(["pass", []]);
  });

  it("does not read a pick whose runs never reach the later acts, and says so", async () => {
    const { rewardPool } = await import("../../packages/discover/src/index.ts");
    const [first] = rewardPool(stub);
    const r = await costedCensus(stub, ctxOf(), () => null);
    const short = { ...r, arms: r.arms.map((a) => (a.arm.added[0] === first ? { ...a, agg: { ...a.agg, cost: [8, 8, 8, 2], costFights: [40, 40, 40, 10] } } : a)) };
    const v = await noCruise.run(stub, plantLab(ctxOf(), "cruise-short", "census", short));
    expect(v.state).toBe("pass");
    expect(v.evidence).toMatch(/not read, its runs reach too few fights after their first 3: /);
  });

  it("reads again a census made before it kept what a fight cost", async () => {
    const r = await soundCensus(stub, "stub");
    const old = { ...r, arms: r.arms.map((a) => ({ ...a, agg: (({ cost: _c, costFights: _f, ...rest }) => rest)(a.agg) })) };
    const v = await noCruise.run(stub, plantLab(ctxOf(), "cruise-old", "census", old));
    expect(v.state).toBe("fail");
    expect(v.faults!.map((f) => f.code)).toEqual(["content.stale-census"]);
    expect(v.faults![0]!.message).toMatch(/kept what each fight cost/);
  });
});
