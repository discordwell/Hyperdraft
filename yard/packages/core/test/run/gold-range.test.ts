// A fight's gold as a range (LN540, BRIEF 5.56, the owner: "Giving a flat 15 gold per fight and 30 for an elite fight is
// kinda meh; we should be like spire and be a bit random."). A tier's gold in the content is a flat number, paid as it
// is, or a range `{ min, max }`, rolled once as the fight is won on a key of its own (rngKeys.gold), so a game that turns
// a tier into a range moves no other roll of its runs. What the log says was paid is what was paid. Unit: run layer (U5).
//
// The real rng runs here (no rng fake), so the rolls are the engine's own; gold-range-rolls.test.ts counts the rolls,
// and gold-range-run.test.ts plays whole runs on the whole engine to show a range moves no other roll.

import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Economy, Game, GameEvent, GoldRange, RelicDef, RewardChoice } from "../../src/index.ts";
import { relicId, seed } from "../../src/ids.ts";
import { encounterKey, rngKeys } from "../../src/rng-keys.ts";
import { economyFaults, goldBounds, goldMid, goldText } from "../../src/run/economy.ts";
import { playCase, rewardOf, rewardText } from "../../src/run/leads.ts";
import { initialRun } from "../../src/run/new-run.ts";
import { rewardAction } from "../../src/run/rewards.ts";
import { relicText } from "../../src/text/render.ts";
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
    rewardAction(s, head.choice === "card" ? { t: "takeCard", card: head.options[0]!.card } : head.choice === "thing" ? { t: "takeThing", at: 0 } : { t: "takeRelic", relic: head.options[0]! });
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

  // Regression (2026-12-23): with a relic that halves what fights pay, a run held 264.5 gold, and the map said 15 where the
  // fight paid 7: the relic's part was put on as the gold was given, where neither the words nor the rounding saw it.
  it("a relic that changes what fights pay leaves whole coins, and the board says what will be paid", () => {
    const pays = (times: number): RelicDef => ({ id: relicId("pays"), name: "Pays", rarity: "common", passives: { triggers: [], statics: [{ mod: "economy", field: "goldTimes", set: times }] } });
    const base = world({ cases: [mkCase("x"), mkCase("sal", { tier: "elite" })], relics: [pays(0.5)] });
    const g: Game = { ...base, content: { ...base.content, economy: { ...base.content.economy, gold: { ...base.content.economy.gold, normal: 15, elite: { min: 25, max: 35 } } } } };
    const s = sim(g, { gold: 0, relics: [relicId("pays")] });
    const said = (c: string) => rewardOf(g, s.state.run, g.content.cases[C(c)]!, false);
    expect(said("x").gold).toBe(7);
    expect(said("sal").goldRange).toEqual({ min: 12, max: 17 });
    closeOn(s, "x");
    takeFirsts(s, []);
    closeOn(s, "sal");
    const [normal, elite] = goldPaid(s.log.events);
    expect(normal).toBe(7);
    expect(Number.isInteger(elite)).toBe(true);
    expect(elite).toBeGreaterThanOrEqual(12);
    expect(elite).toBeLessThanOrEqual(17);
    expect(relicText({ game: g, combat: null }, pays(0.5))).toContain("Fights pay half the gold.");
    expect(relicText({ game: g, combat: null }, pays(2))).toContain("Fights pay 2 times the gold.");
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

  it("a range wider than one roll can draw is a fault: the first fight won on it would throw", () => {
    // rng.ts rollBelow draws from at most 2^32 values: 0 to 2^32 - 1 is the widest range.
    const wide = game({ normal: { min: 0, max: 2 ** 32 }, elite: { min: 5, max: Number.MAX_SAFE_INTEGER } });
    expect(economyFaults(wide.content)).toEqual([
      "economy.gold.normal runs from 0 to 4294967296: one roll draws from at most 4294967296 values",
      `economy.gold.elite runs from 5 to ${Number.MAX_SAFE_INTEGER}: one roll draws from at most 4294967296 values`,
    ]);
    expect(() => initialRun(wide, { seed: seed(1), difficulty: "regular" })).toThrow(/economy cannot run/);
    const widest = game({ normal: { min: 0, max: 2 ** 32 - 1 } });
    expect(economyFaults(widest.content)).toEqual([]);
    const s = sim(widest, { seed: seed(1), gold: 0 });
    closeOn(s, "x", 2);
    expect(goldPaid(s.log.events)[0]).toBeGreaterThanOrEqual(0);
  });

  it("flat numbers and a sound range have none", () => {
    expect(economyFaults(game().content)).toEqual([]);
    expect(economyFaults(game({ normal: { min: 0, max: 0 }, elite: { min: 25, max: 35 } }).content)).toEqual([]);
  });
});
