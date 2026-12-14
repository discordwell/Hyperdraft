// The measuring player weighs an offer it may leave, and taking everything is no better than judging (ledger LN323,
// LN324; harness unit HY-b). Before, no check held either row: only-skating's fork job read weighed 163, never 170,
// always 6 in its own fork, and no check of the harness read it for every game.

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import weigh from "../checks/content/players-weigh-an-offer-census.check.ts";
import takingEverything from "../checks/balance/taking-everything-loses.check.ts";
import takesEvery from "../plants/content/player-takes-every-offer.plant.ts";
import everythingWins from "../plants/balance/taking-everything-wins.plant.ts";
import { plantLab, soundCensus } from "../plants/content/census-base.ts";
import { offersCensus } from "../plants/content/offers-base.ts";
import { game as scaffold } from "../scaffold/content/index.ts";

const game = scaffold as unknown as Game;
const root = mkdtempSync(join(tmpdir(), "yard-offers-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "t", contentHash: "t", commit: "t", load: 0 };
const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 1, plant: "test" };

describe("the offers a player may leave", () => {
  it("a game whose modules offer nothing to leave is not read by either", async () => {
    const c = plantLab(ctx, "no-offers", "census", await soundCensus(game, "stub"));
    for (const check of [weigh, takingEverything]) {
      const v = await check.run(game, c);
      expect(v).toMatchObject({ state: "pass", examined: 0 });
      expect(v.evidence).toMatch(/no module offers what the player may leave/);
    }
  });

  it("a player that judges, where taking everything loses: both pass, and each says the numbers", async () => {
    const c = plantLab(ctx, "judged", "census", await offersCensus(game, "stub", { take: -2, leave: -1 }));
    const w = await weigh.run(game, c);
    expect(w.state).toBe("pass");
    expect(w.evidence).toMatch(/^the measuring player weighs the offers it may leave; strongest: taking every offer against judging -2\.\d\d/);
    const t = await takingEverything.run(game, c);
    expect(t.state).toBe("pass");
    expect(t.faults).toEqual([]);
  });

  it("LN323: a judging player that plays every run as the one taking every offer is listed as untrusted", async () => {
    const made = await takesEvery.make(game, ctx);
    const v = await weigh.run(made.game, made.ctx);
    expect(v.state).toBe("untrusted");
    expect(v.evidence).toMatch(/^untrusted: the measuring player takes every offer it may leave, run for run, so it weighs nothing/);
    const t = await takingEverything.run(made.game, made.ctx);
    expect(t.state).toBe("untrusted");
  });

  it("LN324: taking every offer beats judging beyond the noise: the band fails", async () => {
    const made = await everythingWins.make(game, ctx);
    const v = await takingEverything.run(made.game, made.ctx);
    expect(v.state).toBe("fail");
    expect(v.faults!.map((f) => f.code)).toEqual(["balance.taking-everything-wins"]);
    expect(v.faults![0]!.message).toMatch(/taking every offer the player may leave beats judging each: \+2\.\d\d/);
    expect(v.faults![0]!.row).toBe("LN324");
  });
});
