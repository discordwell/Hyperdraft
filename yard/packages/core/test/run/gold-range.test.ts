// A fight's gold as a range (LN540, BRIEF 5.56, the owner: "Giving a flat 15 gold per fight and 30 for an elite fight is
// kinda meh; we should be like spire and be a bit random."). A tier's gold in the content is a flat number, paid as it
// is, or a range `{ min, max }`, rolled once as the fight is won on a key of its own (rngKeys.gold), so a game that turns
// a tier into a range moves no other roll of its runs. What the log says was paid is what was paid. Unit: run layer (U5).
//
// The real rng runs here (no rng fake), so the rolls are the engine's own; gold-range-rolls.test.ts counts the rolls.

import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Economy, Game, GameEvent, GoldRange, RewardChoice } from "../../src/index.ts";
import { seed } from "../../src/ids.ts";
import { encounterKey, rngKeys } from "../../src/rng-keys.ts";
import { boardAction } from "../../src/run/days.ts";
import { economyFaults, goldBounds, goldMid, goldText } from "../../src/run/economy.ts";
import { fenceAction } from "../../src/run/fence.ts";
import { playCase, rewardOf, rewardText } from "../../src/run/leads.ts";
import { initialRun } from "../../src/run/new-run.ts";
import { rewardAction } from "../../src/run/rewards.ts";
import { resetFakes } from "./fakes.ts";
import { C, mkAct, mkCase, sim, win, world } from "./world.ts";
import type { TestSim } from "./world.ts";

vi.mock("../../src/engine/encounter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).encounterFakes }));
vi.mock("../../src/engine/damage.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).damageFakes }));
vi.mock("../../src/engine/log.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).logFakes }));
vi.mock("../../src/engine/interpreter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).interpreterFakes }));

beforeEach(resetFakes);

const RANGE: GoldRange = { min: 10, max: 20 };

/** Two acts, so the first act's boss pays (rule 102: the last act's boss pays nothing), with a normal and an elite case. */
function game(gold: Partial<Economy["gold"]> = {}): Game {
  const base = world({
    cases: [mkCase("x"), mkCase("y"), mkCase("sal", { tier: "elite" }), mkCase("cold2", { act: 2 }), mkCase("boss2", { tier: "boss", act: 2 })],
    acts: [mkAct({ boss: "boss" }), mkAct({ act: 2, coldOpens: ["cold2"], boss: "boss2" })],
  });
  return { ...base, content: { ...base.content, economy: { ...base.content.economy, gold: { ...base.content.economy.gold, ...gold } } } };
}

/** The gold the log says each closing paid, in order. */
const goldPaid = (events: readonly GameEvent[]): number[] => events.flatMap((e) => (e.e === "gold" ? [e.delta] : []));

function closeOn(s: TestSim, c: string, day = 5): void {
  s.state.run.day = day;
  playCase(s, C(c), false);
  win(s);
}

/** Every choice the reward screen shows, answered with its first option, until the screen is left. */
function takeFirsts(s: TestSim, seen: RewardChoice[]): void {
  while (s.state.screen.screen === "reward") {
    const head = s.state.screen.queue[0]!;
    seen.push(head);
    rewardAction(s, head.choice === "card" ? { t: "takeCard", card: head.options[0]!.card } : { t: "takeRelic", relic: head.options[0]! });
  }
}

describe("a fight's gold as a range (LN540)", () => {
  it("a flat number pays exactly itself at every tier", () => {
    const s = sim(game(), { gold: 0 });
    closeOn(s, "x");
    takeFirsts(s, []);
    closeOn(s, "sal");
    takeFirsts(s, []);
    closeOn(s, "boss", 12);
    expect(goldPaid(s.log.events)).toEqual([15, 30, 100]);
    expect(s.state.run.gold).toBe(145);
  });

  it("a range pays a whole number inside its bounds, differing across seeds, and the log says what was paid", () => {
    const g = game({ normal: RANGE });
    const paid = new Set<number>();
    for (let n = 1; n <= 60; n++) {
      const s = sim(g, { seed: seed(n), gold: 0 });
      closeOn(s, "x");
      const [logged] = goldPaid(s.log.events);
      expect(logged).toBe(s.state.run.gold);
      expect(Number.isInteger(logged)).toBe(true);
      expect(logged).toBeGreaterThanOrEqual(RANGE.min);
      expect(logged).toBeLessThanOrEqual(RANGE.max);
      paid.add(logged!);
    }
    // 60 uniform rolls over 11 numbers: all but a vanishing chance land on at least 8 of them, the least and the most among.
    expect(paid.size).toBeGreaterThanOrEqual(8);
    expect(paid.has(RANGE.min) && paid.has(RANGE.max)).toBe(true);
  });

  it("each tier rolls its own range, and a range of one number pays it", () => {
    const g = game({ normal: { min: 7, max: 7 }, elite: { min: 25, max: 35 }, boss: { min: 95, max: 105 } });
    const s = sim(g, { gold: 0 });
    closeOn(s, "x");
    takeFirsts(s, []);
    closeOn(s, "sal");
    takeFirsts(s, []);
    closeOn(s, "boss", 12);
    const [normal, elite, boss] = goldPaid(s.log.events);
    expect(normal).toBe(7);
    expect(elite).toBeGreaterThanOrEqual(25);
    expect(elite).toBeLessThanOrEqual(35);
    expect(boss).toBeGreaterThanOrEqual(95);
    expect(boss).toBeLessThanOrEqual(105);
  });

  it("the pay is rolled on its own key, the fight's: a forced index states it, from the least", () => {
    const g = game({ normal: RANGE });
    const s = sim(g, { gold: 0, forced: { [rngKeys.gold(encounterKey(C("x"), null))]: { forced: "index", index: 3 } } });
    closeOn(s, "x");
    expect(goldPaid(s.log.events)).toEqual([13]);
  });

  it("the last act's boss still pays nothing with a range (rule 102)", () => {
    const g = game({ boss: { min: 95, max: 105 } });
    const s = sim(g, { gold: 0 });
    s.state.run.act = 2;
    closeOn(s, "boss2", 12);
    expect(goldPaid(s.log.events)).toEqual([]);
    expect(s.state.screen).toEqual({ screen: "over", result: "won" });
  });

  it("turning a tier into a range moves no other roll: every reward, Fence stock and choice of a fixed run is the same", () => {
    // A run's offers with each tier flat, then with each turned into a range in turn: rewards taken first-option, the
    // Fence visited between fights and left, a soured case and both acts' fights among them.
    const play = (g: Game, n: number) => {
      const s = sim(g, { seed: seed(n), gold: 0 });
      const seen: RewardChoice[] = [];
      const stocks: unknown[] = [];
      const fence = (day: number) => {
        s.state.run.day = day;
        boardAction(s, { t: "offDuty", what: "fence" });
        if (s.state.screen.screen !== "fence") throw new Error("expected the Fence");
        stocks.push(s.state.screen.stock);
        fenceAction(s, { t: "leaveFence" });
      };
      closeOn(s, "x", 2);
      takeFirsts(s, seen);
      fence(3);
      closeOn(s, "sal", 4);
      takeFirsts(s, seen);
      fence(5);
      closeOn(s, "y", 6);
      takeFirsts(s, seen);
      closeOn(s, "boss", 12);
      takeFirsts(s, seen);
      const { gold: _gold, ...run } = s.state.run;
      return { seen, stocks, run, paid: goldPaid(s.log.events) };
    };
    for (let n = 1; n <= 12; n++) {
      const flat = play(game(), n);
      expect(flat.paid).toEqual([15, 30, 15, 100]);
      for (const tier of ["normal", "elite", "boss"] as const) {
        const ranged = play(game({ [tier]: { min: 1, max: 400 } }), n);
        expect(ranged.seen, `seed ${n}, ${tier}`).toEqual(flat.seen);
        expect(ranged.stocks, `seed ${n}, ${tier}`).toEqual(flat.stocks);
        expect(ranged.run, `seed ${n}, ${tier}`).toEqual(flat.run);
      }
    }
  });

  it("the board says a range as a range, and weighs it at its middle rounded down", () => {
    const g = game({ normal: { min: 10, max: 15 } });
    const run = initialRun(g, { seed: seed(1), difficulty: "regular" });
    const kase = g.content.cases[C("x")]!;
    expect(rewardOf(g, run, kase, false)).toEqual({ gold: 12, goldRange: { min: 10, max: 15 }, relic: false, card: true, takes: [] });
    expect(rewardText(g, run, kase, false)).toBe("10 to 15 gold and a card");
    // A flat number says itself and carries no range, as before.
    const flat = game();
    expect(rewardOf(flat, run, kase, false)).toEqual({ gold: 15, relic: false, card: true, takes: [] });
    expect(rewardText(flat, run, kase, false)).toBe("15 gold and a card");
  });

  it("the helpers other packages call: bounds, middle and words for a flat number and a range", () => {
    expect([goldBounds(15), goldMid(15), goldText(15)]).toEqual([{ min: 15, max: 15 }, 15, "15"]);
    expect([goldBounds(RANGE), goldMid(RANGE), goldText(RANGE)]).toEqual([RANGE, 15, "10 to 20"]);
    expect(goldMid({ min: 0, max: 1 })).toBe(0);
  });
});

describe("the economy's ranges are checked as a run starts (LN540)", () => {
  it("a range whose least is more than its most, a number not whole, or one below 0 is a fault, and no run starts on it", () => {
    const bad = game({ normal: { min: 20, max: 10 }, elite: { min: 1.5, max: 3 }, boss: -1 });
    expect(economyFaults(bad.content)).toEqual([
      "economy.gold.normal runs from 20 to 10: its least is more than its most",
      "economy.gold.elite runs from 1.5 to 3: both must be whole numbers of 0 or more",
      "economy.gold.boss is -1, not a whole number of 0 or more",
    ]);
    expect(() => initialRun(bad, { seed: seed(1), difficulty: "regular" })).toThrow(/economy cannot run: economy\.gold\.normal runs from 20 to 10/);
  });

  it("flat numbers and a sound range have none", () => {
    expect(economyFaults(game().content)).toEqual([]);
    expect(economyFaults(game({ normal: { min: 0, max: 0 }, elite: { min: 25, max: 35 } }).content)).toEqual([]);
  });
});
