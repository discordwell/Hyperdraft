// Most health for the run (run/most-health.ts; ask only-skating T3-most-health): lowered as a price, never under a
// floor, with health held under it; raised as a gift; called from a risk module's `run.close` and `hub.apply`.

import { beforeEach, describe, expect, it, vi } from "vitest";
import type { EventBlock, Game, GameEvent, Json, Mechanic, Sim } from "../src/index.ts";
import { applyHub, runFightClose } from "../src/mechanic.ts";
import { encSim } from "../src/engine/lookup.ts";
import { playCase } from "../src/run/leads.ts";
import { lowerMostHealth, raiseMostHealth } from "../src/run/most-health.ts";
import { foldEvents, projectView } from "../src/view.ts";
import { resetFakes } from "./run/fakes.ts";
import { C, sim, world } from "./run/world.ts";
import type { TestSim } from "./run/world.ts";

vi.mock("../src/engine/encounter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./run/fakes.ts")).encounterFakes }));
vi.mock("../src/engine/log.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./run/fakes.ts")).logFakes }));

beforeEach(resetFakes);

const at = (s: TestSim) => ({ hp: s.state.run.hp, maxHp: s.state.run.maxHp });
const hpEvents = (s: TestSim) => s.log.events.filter((e): e is Extract<GameEvent, { e: "hp" }> => e.e === "hp");
const block = (s: TestSim): EventBlock[] => [{ block: "trigger", label: "most health", children: s.log.events }];

describe("lowering most health (ask only-skating T3-most-health)", () => {
  it("takes n off the most and holds health under it, with the loss as an hp event", () => {
    const s = sim(world(), { hp: 70 });
    expect(lowerMostHealth(s, 4, 30)).toBe(4);
    expect(at(s)).toEqual({ hp: 66, maxHp: 66 });
    expect(hpEvents(s)).toEqual([{ e: "hp", unit: { unit: "player" }, delta: -4, after: 66, cause: "bleeding", most: 4 }]);
  });

  it("leaves health already under the new most as it is, and says nothing of it", () => {
    const s = sim(world(), { hp: 40 });
    expect(lowerMostHealth(s, 4, 30)).toBe(4);
    expect(at(s)).toEqual({ hp: 40, maxHp: 66 });
    expect(hpEvents(s)).toEqual([]);
  });

  it("never goes under the floor, never under 1, and never raises a most already under the floor", () => {
    const s = sim(world(), { hp: 40 });
    s.state.run.maxHp = 32;
    expect([lowerMostHealth(s, 4, 30), lowerMostHealth(s, 4, 30)]).toEqual([2, 0]);
    expect(at(s)).toEqual({ hp: 30, maxHp: 30 });
    s.state.run.maxHp = 25;
    s.state.run.hp = 25;
    expect(lowerMostHealth(s, 4, 30)).toBe(0);
    expect(at(s)).toEqual({ hp: 25, maxHp: 25 });
    expect(lowerMostHealth(s, 1000)).toBe(24);
    expect(at(s)).toEqual({ hp: 1, maxHp: 1 });
  });

  it("credits the loss to what made it where the caller names it", () => {
    const s = sim(world(), { hp: 70 });
    lowerMostHealth(s, 6, 1, { src: "module", id: "debt" });
    expect(hpEvents(s)[0]).toMatchObject({ delta: -6, after: 64, cause: "bleeding", by: { src: "module", id: "debt" } });
  });

  it("keeps Tier 0's fold: the events add up to the new view", () => {
    for (const hp of [70, 68, 40]) {
      const s = sim(world(), { hp });
      const before = projectView(s.state);
      lowerMostHealth(s, 4, 30);
      expect(foldEvents(before, block(s)), `from ${hp}`).toEqual(projectView(s.state));
    }
  });

  it("refuses a count that is not a whole number from 0", () => {
    const s = sim(world());
    for (const n of [-1, 2.5, Number.NaN]) {
      expect(() => lowerMostHealth(s, n)).toThrow(/whole number/);
      expect(() => raiseMostHealth(s, n)).toThrow(/whole number/);
    }
    expect(at(s)).toEqual({ hp: 70, maxHp: 70 });
  });
});

describe("raising most health", () => {
  it("adds n to the most and heals as much, with the heal's hp event, and keeps the fold", () => {
    const s = sim(world(), { hp: 40 });
    const before = projectView(s.state);
    expect(raiseMostHealth(s, 15)).toBe(15);
    expect(at(s)).toEqual({ hp: 55, maxHp: 85 });
    expect(hpEvents(s)).toEqual([{ e: "hp", unit: { unit: "player" }, delta: 15, after: 55, cause: "heal" }]);
    expect(foldEvents(before, block(s))).toEqual(projectView(s.state));
  });
});

describe("called by a risk module from run.close and hub.apply", () => {
  /** A risk module that takes 4 of her most health (never under 30) at each fight's close and sells 15 more for nothing. */
  const toll: Mechanic<Json, Json> = {
    id: "toll",
    role: "risk",
    secondWay: false,
    writes: ["toll"],
    tuning: {},
    rules: [],
    check: () => [],
    hooks: {},
    run: { init: () => 0, close: (es, _s, r) => (lowerMostHealth(es, 4, 30, { src: "module", id: "toll" }) > 0 ? (r as number) + 1 : r) },
    hub: { menu: () => [{ payload: "grow", name: "Grow", price: "nothing" }], apply: (sim: Sim, r) => (raiseMostHealth(sim, 15), r) },
  };
  const game = (): Game => {
    const g = world();
    return { ...g, rules: { ...g.rules, mechanics: { ...g.rules.mechanics, risk: toll } } };
  };

  it("each fight's close takes 4 of the most down to 30, and a hub act gives 15 back", () => {
    const g = game();
    const s = sim(g, { hp: 70 });
    const fights = [];
    for (let i = 0; i < 12; i++) {
      playCase(s, C("cold"), false);
      runFightClose(encSim(s));
      fights.push(s.state.run.maxHp);
    }
    expect(fights).toEqual([66, 62, 58, 54, 50, 46, 42, 38, 34, 30, 30, 30]);
    expect(s.state.run.mech?.["toll"]).toBe(10);
    expect(at(s)).toEqual({ hp: 30, maxHp: 30 });
    applyHub(s, "toll", "grow");
    expect(at(s)).toEqual({ hp: 45, maxHp: 45 });
  });
});
