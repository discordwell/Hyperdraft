// A fight's gold from a range by its tier (content `Economy.goldSpread`; ask only-skating T3-coin-shop, LN540: "we should
// be like spire and be a bit random"). The real rng runs here, so the draws are the engine's own.

import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CaseTier, Economy, Game } from "../src/index.ts";
import { seed } from "../src/ids.ts";
import { encounterKey, rngKeys } from "../src/rng-keys.ts";
import { playCase, rewardText } from "../src/run/leads.ts";
import { goldRange } from "../src/content.ts";
import { goldMid } from "../src/run/economy.ts";
import { caseGold } from "../src/run/rewards.ts";
import { resetFakes } from "./run/fakes.ts";
import { C, mkAct, mkCase, sim, win, world } from "./run/world.ts";

vi.mock("../src/engine/encounter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./run/fakes.ts")).encounterFakes }));
vi.mock("../src/engine/damage.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./run/fakes.ts")).damageFakes }));
vi.mock("../src/engine/log.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./run/fakes.ts")).logFakes }));
vi.mock("../src/engine/interpreter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./run/fakes.ts")).interpreterFakes }));

beforeEach(resetFakes);

/** The test world's gold (15, 30, 100) with a spread of 5 each way: 10 to 20, 25 to 35, 95 to 105. */
const SPREAD = { goldSpread: { normal: 5, elite: 5, boss: 5 } } satisfies Partial<Economy>;

/** Two acts, so Act 1's boss pays as it closes (rule 102 pays the last act's boss nothing). */
function spreadWorld(economy: Partial<Economy> = SPREAD): Game {
  return world({
    economy,
    cases: [mkCase("cold2", { act: 2 }), mkCase("boss2", { tier: "boss", act: 2 })],
    acts: [mkAct({ boss: "boss" }), mkAct({ act: 2, coldOpens: ["cold2"], boss: "boss2" })],
  });
}

/** The gold a won fight of case `c` paid on seed `n`. */
function paid(game: Game, c: string, n: number, forced: number | null = null): number {
  const key = rngKeys.gold(encounterKey(C(c), null));
  const s = sim(game, { seed: seed(n), ...(forced === null ? {} : { forced: { [key]: { forced: "index", index: forced } } }) });
  s.state.run.day = 5;
  playCase(s, C(c), false);
  win(s);
  const gold = s.log.events.filter((e) => e.e === "gold");
  expect(gold, `case ${c}, seed ${n}: one gold event`).toHaveLength(1);
  return gold[0]!.e === "gold" ? gold[0]!.delta : NaN;
}

const SEEDS = Array.from({ length: 300 }, (_, i) => i + 1);

describe("a fight's gold from a range (ask only-skating T3-coin-shop)", () => {
  it("the board says a tier's range, never its middle alone; with no spread it says the one sum as before", () => {
    // only-skating T4 r4 integrator: the map's words said "15 gold" for a fight that pays 10 to 20.
    const kase = (tier: CaseTier) => ({ tier, onClose: [] });
    const said = (game: Game, tier: CaseTier) => rewardText(game, sim(game, { seed: seed(1) }).state.run, kase(tier), false).split(",")[0]!.split(" and ")[0]!;
    expect((["normal", "elite", "boss"] as const).map((t) => said(spreadWorld(), t))).toEqual(["10 to 20 gold", "25 to 35 gold", "95 to 105 gold"]);
    expect((["normal", "elite", "boss"] as const).map((t) => said(spreadWorld({}), t))).toEqual(["15 gold", "30 gold", "100 gold"]);
  });

  it("without a spread every fight pays its tier's gold exactly, as before", () => {
    const game = spreadWorld({});
    for (const n of SEEDS.slice(0, 20)) expect([paid(game, "cold", n), paid(game, "e1", n), paid(game, "boss", n)]).toEqual([15, 30, 100]);
  });

  it("with a spread a fight pays a whole number in its tier's range, and every number of the range comes up", () => {
    const game = spreadWorld();
    const cases: Record<CaseTier, string> = { normal: "cold", elite: "e1", boss: "boss" };
    for (const tier of ["normal", "elite", "boss"] as const) {
      const { lo, hi } = goldRange(game.content.economy, tier);
      const seen = new Set(SEEDS.map((n) => paid(game, cases[tier], n)));
      expect([...seen].sort((a, b) => a - b), tier).toEqual(Array.from({ length: hi - lo + 1 }, (_, i) => lo + i));
    }
    expect([goldRange(game.content.economy, "normal"), goldRange(game.content.economy, "elite"), goldRange(game.content.economy, "boss")]).toEqual([
      { lo: 10, hi: 20 },
      { lo: 25, hi: 35 },
      { lo: 95, hi: 105 },
    ]);
  });

  it("the range's middle is the tier's gold, so a reader of one number reads its mean", () => {
    const game = spreadWorld();
    const mean = SEEDS.reduce((a, n) => a + paid(game, "cold", n), 0) / SEEDS.length;
    expect(Math.abs(mean - goldMid(game.content.economy.gold.normal))).toBeLessThan(1);
  });

  it("the draw is the fight's own: the same fight on the same seed pays the same, and a forced roll pins it", () => {
    const game = spreadWorld();
    expect(SEEDS.slice(0, 20).map((n) => paid(game, "cold", n))).toEqual(SEEDS.slice(0, 20).map((n) => paid(game, "cold", n)));
    expect([paid(game, "cold", 1, 0), paid(game, "cold", 1, 10), paid(game, "e1", 1, 3)]).toEqual([10, 20, 28]);
    // Two fights of one run draw on two streams.
    const s = sim(game, { seed: seed(1) });
    const twoFights = SEEDS.map((n) => [caseGold(game, { ...s.state.run, seed: seed(n) }, "normal", encounterKey(C("cold"), null)), caseGold(game, { ...s.state.run, seed: seed(n) }, "normal", encounterKey(C("mid"), null))]);
    expect(twoFights.some(([a, b]) => a !== b)).toBe(true);
  });

  it("a spread that would pay a fraction or take gold is refused", () => {
    for (const bad of [-1, 1.5, 16]) expect(() => goldRange(spreadWorld({ goldSpread: { normal: bad, elite: 0, boss: 0 } }).content.economy, "normal")).toThrow(/goldSpread\.normal/);
    expect(goldRange(spreadWorld({ goldSpread: { normal: 15, elite: 0, boss: 0 } }).content.economy, "normal")).toEqual({ lo: 0, hi: 30 });
  });
});
