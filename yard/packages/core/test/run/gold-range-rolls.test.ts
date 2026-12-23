// A fight's gold as a range (LN540), counted roll by roll: a flat number draws nothing, and a range draws one roll as
// the fight is won, on the fight's own gold key (rngKeys.gold), beside every roll the run made before, unchanged. The
// rng fake records each roll (fakes.ts). gold-range.test.ts plays the same on the real rng. Unit: run layer (U5).

import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Economy, Game } from "../../src/index.ts";
import { seed } from "../../src/ids.ts";
import { boardAction } from "../../src/run/days.ts";
import { fenceAction } from "../../src/run/fence.ts";
import { playCase } from "../../src/run/leads.ts";
import { rewardAction } from "../../src/run/rewards.ts";
import { resetFakes, rolls } from "./fakes.ts";
import type { Roll } from "./fakes.ts";
import { C, mkAct, mkCase, sim, win, world } from "./world.ts";
import type { TestSim } from "./world.ts";

vi.mock("../../src/rng.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).rngFakes }));
vi.mock("../../src/engine/encounter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).encounterFakes }));
vi.mock("../../src/engine/damage.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).damageFakes }));
vi.mock("../../src/engine/log.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).logFakes }));
vi.mock("../../src/engine/interpreter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).interpreterFakes }));

beforeEach(resetFakes);

function game(gold: Partial<Economy["gold"]> = {}): Game {
  const base = world({
    cases: [mkCase("x"), mkCase("sal", { tier: "elite" }), mkCase("cold2", { act: 2 }), mkCase("boss2", { tier: "boss", act: 2 })],
    acts: [mkAct({ boss: "boss" }), mkAct({ act: 2, coldOpens: ["cold2"], boss: "boss2" })],
  });
  return { ...base, content: { ...base.content, economy: { ...base.content.economy, gold: { ...base.content.economy.gold, ...gold } } } };
}

function closeOn(s: TestSim, c: string, day: number): void {
  s.state.run.day = day;
  playCase(s, C(c), false);
  win(s);
  while (s.state.screen.screen === "reward") {
    const head = s.state.screen.queue[0]!;
    rewardAction(s, head.choice === "card" ? { t: "takeCard", card: head.options[0]!.card } : head.choice === "thing" ? { t: "takeThing", at: 0 } : { t: "takeRelic", relic: head.options[0]! });
  }
}

/** Every roll a short run makes: a normal fight, the Fence, an elite and the first act's boss. */
function rollsOf(g: Game): Roll[] {
  resetFakes();
  const s = sim(g, { seed: seed(3), gold: 0 });
  closeOn(s, "x", 2);
  s.state.run.day = 3;
  boardAction(s, { t: "offDuty", what: "fence" });
  fenceAction(s, { t: "leaveFence" });
  closeOn(s, "sal", 4);
  closeOn(s, "boss", 12);
  return [...rolls];
}

const isGold = (r: Roll) => r.key.startsWith("gold/");

describe("a fight's gold, roll by roll (LN540)", () => {
  it("a flat number draws no roll at any tier", () => {
    const all = rollsOf(game());
    expect(all.length).toBeGreaterThan(0);
    expect(all.filter(isGold)).toEqual([]);
  });

  it("a range draws one roll as its fight is won, on that fight's gold key, and every other roll is the one the flat run made", () => {
    const flat = rollsOf(game());
    const ranged = rollsOf(game({ normal: { min: 10, max: 20 }, boss: { min: 95, max: 105 } }));
    expect(ranged.filter(isGold)).toEqual([
      { key: "gold/x", n: 0, bound: 11 },
      { key: "gold/boss", n: 0, bound: 11 },
    ]);
    expect(ranged.filter((r) => !isGold(r))).toEqual(flat);
  });
});
