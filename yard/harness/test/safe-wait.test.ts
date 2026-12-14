// fights.safe-wait (BRIEF 5.33; row LN180; harness unit HV-b): the waiter holds back every step that ends anything for
// its first turns, and must lose more than the plain player for it. A fixture whose foe hits harder every turn does not
// fail it; the plant (Hide, 99 Block, in the starting deck) fails every tier; the scaffold's own dummy, which never grows
// and which the Guards cover, is a safe place to wait.

import { describe, expect, it } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import check from "../checks/fights/safe-wait.check.ts";
import free from "../plants/fights/wait-free.plant.ts";
import { growing } from "../plants/fights/wait-base.ts";
import { game as scaffold } from "../scaffold/content/index.ts";

const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "test", contentHash: "test", commit: "test", load: 0 };
const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root: "/nowhere", stamp: STAMP, workers: 0, plant: null };

describe("fights.safe-wait", () => {
  it("does not fail a fight whose foe hits harder every turn: waiting costs", async () => {
    const v = await check.run(growing(scaffold as unknown as Game), ctx);
    expect(v.faults ?? [], v.evidence).toEqual([]);
    expect(v.state).not.toBe("fail");
    expect(v.evidence).toMatch(/normal fights \(\d+ the plain player won.*waiting 4 turns costs \d+\.\d/);
  }, 120_000);

  it("fails every tier where Hide's 99 Block lets the waiter lose nothing, naming its line", async () => {
    const m = await free.make(growing(scaffold as unknown as Game), ctx);
    const v = await check.run(m.game, m.ctx);
    expect(v.state).toBe("fail");
    const normal = v.faults!.find((f) => f.path === "tier normal")!;
    expect(normal.message).toMatch(/a safe place to wait\. The waiter's line: .*Hide/);
  }, 120_000);

  it("fails the scaffold's own dummy, which never grows: the Guards cover it", async () => {
    const v = await check.run(scaffold as unknown as Game, ctx);
    expect(v.state).toBe("fail");
    expect(v.faults!.map((f) => f.path)).toContain("tier normal");
  }, 120_000);
});

describe("the boss tier the plain runs reach too seldom (ask beast T5-wait-boss-tier)", () => {
  it("is read from each act's start, as the lab reads elites, where the runs reached fewer boss fights than a tier needs", async () => {
    const { makeBot, readWait, seedsOf } = await import("../../packages/sim/src/index.ts");
    const game = growing(scaffold as unknown as Game);
    const read = (bosses?: number) => readWait(game, () => makeBot(game, { bot: "greedy" }), "greedy", { seeds: seedsOf("dev", 4), difficulty: "hard", turns: 2, cap: 30, contentHash: "test", ...(bosses === undefined ? {} : { bosses }) });
    const fights = (r: ReturnType<typeof read>) => r.tiers.find((t) => t.tier === "boss");
    const without = fights(read());
    const withLab = fights(read(1000));
    expect((withLab?.fights ?? 0) + (withLab?.lostByPlain ?? 0)).toBeGreaterThan((without?.fights ?? 0) + (without?.lostByPlain ?? 0));
  }, 300_000);
});
