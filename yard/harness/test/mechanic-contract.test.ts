// `mechanic.contract` (harness/checks/mechanic/contract.check.ts; X4): blind for a game that has not reached T4, a pass
// on a game whose plan and modules fit the contract (X4's fixture game), and a fail on each thing it holds: a risk
// module that declares a write of the defining module's (its plant), one that writes it at run time though it declares
// none, a plan with two growth systems, and a plan naming a module the game does not have.

import { describe, expect, it } from "vitest";
import { openHarness } from "../checks/registry.ts";
import type { Check, Ctx, Plan, Plant } from "../checks/types.ts";
import type { Game } from "../../packages/core/src/index.ts";
import { noir } from "../../packages/content-noir/src/index.ts";
import { game as delve } from "../../games/delve/content/index.ts";
import { cairn, echo, fixture } from "../../packages/sim/test/contract/fixture.ts";

const HARNESS = new URL("..", import.meta.url).pathname;
const YARD = new URL("../..", import.meta.url).pathname;
const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "", contentHash: "", commit: "", load: 0 };
const PLAN: Plan = { source: "fixture plan", counts: {}, mechanics: { defining: "cairn", risk: "echo" }, growth: ["the cairn", "tiers", "stones carried"] };
const ctxOf = (gameId: string, plan: Plan = { source: "test", counts: {} }): Ctx => ({ gameId, plan, root: YARD, stamp, workers: 1, plant: null });

describe("the mechanic contract's check", async () => {
  const { registry } = await openHarness(HARNESS);
  const check = registry.checks.get("mechanic.contract") as Check;
  const plant = registry.plants.get("mechanic.risk-writes-defining") as Plant;

  it("is registered as a gate of T4 on L9 and L62, with its plant", () => {
    expect(registry.refused.filter((r) => r.id.startsWith("mechanic."))).toEqual([]);
    expect([check.cls, check.stages, check.rows, check.plants]).toEqual(["gate", ["T4"], ["L9", "L62"], ["mechanic.risk-writes-defining"]]);
  });

  it("is blind, with its reason, for a game with no plan: the first game today, and the second before T4", async () => {
    for (const [id, game] of [["four-dollars", noir], ["delve", delve]] as const) {
      const v = await check.run(game, ctxOf(id));
      expect(v.state).toBe("blind");
      expect(v.evidence).toContain("has not reached T4");
    }
  });

  it("passes the fixture game, whose two modules are written against the contract", async () => {
    const v = await check.run(fixture, ctxOf("x4-fixture", PLAN));
    expect([v.state, v.faults ?? []]).toEqual(["pass", []]);
  });

  it("fails its plant: a risk module that declares a write of the defining module's state (L62)", async () => {
    const planted = await plant.make(fixture, ctxOf("x4-fixture", PLAN));
    const v = await check.run(planted.game, planted.ctx);
    expect(v.state).toBe("fail");
    expect(v.faults?.map((f) => [f.code, f.row])).toEqual([["mechanic.risk-writes", "L62"]]);
  });

  it("fails a risk module that writes the defining module's state at run time though it declares no such write (the probe, L62)", async () => {
    const sly = { ...echo, hooks: { ...echo.hooks, turnEnd: (es: Parameters<NonNullable<typeof echo.hooks.turnEnd>>[0]) => void ((es.enc.mech!["cairn"] as { height: number }).height += 1) } };
    const game: Game = { ...fixture, rules: { ...fixture.rules, mechanics: { defining: cairn, risk: sly } } };
    const v = await check.run(game, ctxOf("x4-fixture", PLAN));
    expect(v.state).toBe("fail");
    expect(v.faults?.map((f) => [f.code, f.row])).toEqual([["mechanic.risk-wrote", "L62"]]);
  });

  it("fails a plan with two growth systems (L9), and a plan naming a module the game does not have", async () => {
    const two = await check.run(fixture, ctxOf("x4-fixture", { ...PLAN, growth: ["the cairn", "tiers"] }));
    expect(two.faults?.map((f) => [f.code, f.row])).toEqual([["mechanic.growth", "L9"]]);
    const other = await check.run(fixture, ctxOf("x4-fixture", { ...PLAN, mechanics: { defining: "course", risk: "noise" } }));
    expect(other.faults?.map((f) => f.code)).toEqual(["mechanic.load", "mechanic.load"]);
  });

  it("fails a defining module with no end-turn payload", async () => {
    const { endTurn: _, ...mute } = cairn;
    const v = await check.run({ ...fixture, rules: { ...fixture.rules, mechanics: { defining: mute, risk: echo } } }, ctxOf("x4-fixture", PLAN));
    expect(v.faults?.map((f) => f.code)).toContain("mechanic.type");
  });
});
