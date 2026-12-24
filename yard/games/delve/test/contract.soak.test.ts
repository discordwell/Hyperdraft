// The gate's check `mechanic.contract` on the pack as it is (`pnpm game:soak`): its probe plays every case, about 55 s
// alone. The check's plants, which fail early, are in game.test.ts.

import { describe, expect, it } from "vitest";
import check from "../../../packages/lint/src/mechanic/contract.ts";
import type { Ctx } from "../../../packages/lint/src/types.ts";
import { plan } from "../bible/plan.ts";
import { game } from "../content/index.ts";

const YARD = new URL("../../..", import.meta.url).pathname;
const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "", contentHash: "", commit: "", load: 0 };
const ctx: Ctx = { gameId: "delve", plan, root: YARD, stamp, workers: 1, plant: null };

describe("the gate's check, mechanic.contract, on the pack", () => {
  it("passes: the plan's two modules are the pack's, they fit the contract, and the probe runs clean", async () => {
    const v = await check.run(game, ctx);
    expect([v.state, v.faults ?? []]).toEqual(["pass", []]);
  });
});
