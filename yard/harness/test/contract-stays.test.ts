// `mechanic.contract` on a game whose beaten things stay (harness unit HW-b; asks beast T4-cleared-stays,
// T4-held-falls-masked, T4-probe-held), on the stays fixture (plants/mechanic/stays-base.ts: the third game's cage in
// small, a pen that keeps a foe at 0 until a pressed turn's end cages it, and a risk module with a cleared say).
//
// - T4-cleared-stays: the probe felled a room by setting each foe's health to 0 and settling; under `atZero: "stays"`
//   settling removes no one, so the room never cleared, the say never ran and the check failed every such game with a
//   cleared say ("held open"), at its first state, before any walk ran.
// - T4-held-falls-masked: the plant's progress was the larger of the module's own and its held count, and a module whose
//   own progress rises with each pressed turn (the cage's) rose past it: the plant fell nowhere and the probe passed it.
// - T4-probe-held: a walk holds the pen across turns and lets it go; the plant's fall is found on this game too.

import { describe, expect, it } from "vitest";
import { openHarness } from "../checks/registry.ts";
import type { Check, Ctx, Plan, Plant } from "../checks/types.ts";
import type { Game } from "../../packages/core/src/index.ts";
import { staysGame } from "../plants/mechanic/stays-base.ts";
import { game as scaffold } from "../scaffold/content/index.ts";

const HARNESS = new URL("..", import.meta.url).pathname;
const YARD = new URL("../..", import.meta.url).pathname;
const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "", contentHash: "", commit: "", load: 0 };
const PLAN: Plan = { source: "stays fixture plan", counts: {}, mechanics: { defining: "pen", risk: "tally" }, growth: ["the pen", "tiers", "cards taken"] };
const ctx: Ctx = { gameId: "stays", plan: PLAN, root: YARD, stamp, workers: 1, plant: null };
const game = staysGame(scaffold as unknown as Game);

describe("the mechanic contract on a game whose beaten things stay", async () => {
  const { registry } = await openHarness(HARNESS);
  const check = registry.checks.get("mechanic.contract") as Check;

  it("passes it: the probe fells a room as the module does, and its cleared say is heard", async () => {
    const v = await check.run(game, ctx);
    expect([v.state, (v.faults ?? []).map((f) => `${f.code}: ${f.message}`)]).toEqual(["pass", []]);
  });

  it("fails the held-falls plant on it, whose progress is the held count alone", async () => {
    const held = registry.plants.get("mechanic.held-falls") as Plant;
    const made = await held.make(game, ctx);
    const v = await check.run(made.game, made.ctx);
    expect(v.state).toBe("fail");
    expect(v.faults!.find((f) => f.code === "mechanic.progress")?.message).toMatch(/progress fell from 0\.5 to 0 inside a fight/);
  });
});
