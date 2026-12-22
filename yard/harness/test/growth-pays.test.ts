// `balance.growth-pays` (ledger LN75, LN77; harness unit HS-B): taking cards pays. It passes when a drafter beats taking
// none by the mark act's boss, fails its plant (no drafter does) with what the next cards cost and where the engine
// meets as the reason, and never reads copies of a route's own card (LN75).

import { rmSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import type { Ctx, Game, Verdict } from "../checks/types.ts";
import growth from "../checks/balance/growth-pays.check.ts";
import never from "../plants/balance/growth-never-pays.plant.ts";
import { soundGrowth } from "../plants/balance/growth-base.ts";
import { plantLab } from "../plants/content/lab-base.ts";
import { game as scaffold } from "../scaffold/content/index.ts";
import { testDir } from "../../packages/tmp/src/test.ts";

const game = scaffold as unknown as Game;
const root = testDir("yard-growth-");
afterAll(() => rmSync(root, { recursive: true, force: true }));
const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "t", contentHash: "t", commit: "t", load: 0 };
const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 1, plant: "test" };
const codes = (v: Verdict) => (v.faults ?? []).map((f) => f.code).sort();

describe("balance.growth-pays", () => {
  it("passes when taking what the player judges best beats taking none by the mark act's boss", async () => {
    const r = soundGrowth(game, "stub", { "draft:first": -0.3, "draft:random": -0.2, "draft:judged": 0.15, "dead:1": -0.1, "live:1": 0.05 });
    const v = await growth.run(game, plantLab(ctx, "pays", "growth", r));
    expect(codes(v)).toEqual([]);
    expect(v.state).toBe("pass");
    expect(v.evidence).toMatch(/judged against none \+0\.15 \[\+0\.15, \+0\.15\] on 120 runs, beats it/);
  });

  it("fails a game where no way of taking cards pays, with the next cards' cost and the engine as the reason", async () => {
    const made = await never.make(game, ctx);
    const v = await growth.run(made.game, made.ctx);
    expect(codes(v)).toEqual(["balance.growth-never-pays"]);
    const f = v.faults![0]!;
    expect(f.message).toMatch(/no way of taking cards beats taking none by act 1's boss .* every first offer -0\.30 .* by its own judgement -0\.05/);
    expect(f.message).toMatch(/one dead card added costs \+0\.10 .*; the starter's engine meets in one hand in 50% of act 1's turns \(the starter\)/);
    expect(f.fix).toMatch(/never fail or cut a route because more copies of its own card do not lift it \(LN75\)/);
  });

  it("fails a result that is missing", async () => {
    const v = await growth.run(game, { ...ctx, runs: join(root, "none") });
    expect(codes(v)).toEqual(["content.no-growth"]);
  });
});
