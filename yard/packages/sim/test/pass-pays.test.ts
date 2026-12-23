// The test players see what passing a card pays (core `passPay`; in a game whose deck is chosen from a collection: BRIEF 5.101): the run policy
// scores the skip by the weights that price a rest's health and a card's money, the lift drafter holds a card's lift
// against it in the table's own unit, and the hub search counts it in health. Each priced a pass at nothing before.

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { ActionKey, Game, GameState, Observation, PassPay } from "@yard/core";
import { cloneState, legalActions, newRun, observe, seed } from "@yard/core";
import type { LiftTable, RunPolicy } from "../src/index.ts";
import { BOT_DEFAULTS, LOOKAHEAD_DEFAULTS, RUN_POLICY, draftKey, makeDrafter, moneyInHealth, optionValues, passFeatures, publicModel, rolloutBot, runChoice, scoreRunActions } from "../src/index.ts";
import { fixture } from "./contract/fixture.ts";
import { testDir } from "../../tmp/src/test.ts";

const paying = (passPays: PassPay | undefined): Game => {
  const { passPays: _none, ...economy } = fixture.content.economy;
  return { ...fixture, content: { ...fixture.content, economy: { ...economy, ...(passPays === undefined ? {} : { passPays }) } } };
};

const HEAVY = "scaffold_heavy";
/** A run on a page offering Heavy alone, 20 health down, so a small mend is paid whole. */
function page(g: Game, short = 20): GameState {
  const s = cloneState(newRun(g, { seed: seed(11), difficulty: "regular" }));
  s.run.hp = s.run.maxHp - short;
  const def = Object.values(g.content.cards).find((c) => c.id === HEAVY)!;
  return { ...s, screen: { screen: "reward", queue: [{ choice: "card", options: [{ card: def.id, tier: 0 }] }], later: [], followUps: [], bossClosed: false } };
}

const seen = (g: Game, short?: number): Observation => observe(g, page(g, short));
/** Weights by which Heavy is worth `take`, a point of health 1 and one of the money a half. */
const weighing = (take: number): RunPolicy => ({ ...RUN_POLICY, weights: { take, rest: fixture.content.economy.maxHp, gold: 0.5 } });

describe("the run policy", () => {
  it("scores the skip by the health and the money it pays, and passes a card worth less than that, never one worth more", () => {
    const pays = paying({ health: 2, gold: 4 });
    const skip = (g: Game, short?: number) => scoreRunActions(g, seen(g, short), weighing(3)).find((s) => s.legal.action.t === "skipCard")!.score;
    expect([skip(pays), skip(pays, 1), skip(pays, 0), skip(paying(undefined))].map((x) => Math.round(x * 1000) / 1000)).toEqual([4, 3, 2, 0]);
    const first = (g: Game, take: number) => runChoice(g, seen(g), weighing(take))[0]!.legal.action.t;
    expect([first(paying(undefined), 3), first(pays, 3), first(pays, 5)]).toEqual(["takeCard", "skipCard", "takeCard"]);
  });

  it("the money is priced in health by the same two weights", () => {
    expect(moneyInHealth(weighing(0).weights, fixture.content.economy.maxHp)).toBe(0.5);
    expect(moneyInHealth({ gold: 1 }, 70)).toBe(0);
    expect(passFeatures(undefined, 70)).toEqual({});
  });
});

describe("the lift drafter", () => {
  it("takes a card only where its lift is above what passing pays, in the table's unit, and prices a pass at nothing on a table that states none", () => {
    const table = (health?: number): LiftTable => ({
      tool: "test", game: "x4-fixture", contentHash: "planted", difficulty: "regular", player: "a planted table", unit: "HP a fight",
      ...(health === undefined ? {} : { health }), contexts: [{ deck: [HEAVY], cards: { [HEAVY]: { lift: 0.6, lo: 0.3, hi: 0.9, n: 200 } } }],
    });
    const answer = (g: Game, health: number | undefined, short?: number): ActionKey | null => {
      const path = join(testDir("yard-pass-lift-"), "lift.json");
      writeFileSync(path, JSON.stringify(table(health)));
      return draftKey(makeDrafter(g, { kind: "lift", table: path, anyContent: true }), seen(g, short), "skipCard" as ActionKey, 1, weighing(0).weights);
    };
    const pays = paying({ health: 2, gold: 4 });
    // 4 points of health in all (2, and 4 of the money at a half): 0.4 at a tenth a point, over the lift's 0.3; 0.2 whole.
    expect(answer(pays, 0.1)).toBe("skipCard");
    expect(answer(pays, 0.1, 0)).toBe(`takeCard:${HEAVY}`);
    expect(answer(pays, 0.05)).toBe(`takeCard:${HEAVY}`);
    expect(answer(pays, undefined)).toBe(`takeCard:${HEAVY}`);
    expect(answer(paying(undefined), 0.1)).toBe(`takeCard:${HEAVY}`);
  });
});

describe("the hub search", () => {
  const p = { ...LOOKAHEAD_DEFAULTS, samples: 2, horizon: 0, boss: false };
  /** The skip's worth to the rollouts, on the same futures, in a game whose runs differ in the pay alone. */
  const worth = (g: Game, money: number): number => {
    const s = page(g);
    const skip = legalActions(g, s).find((l) => l.action.t === "skipCard")!.action;
    return optionValues(g, publicModel(g, s), [skip], rolloutBot(g, BOT_DEFAULTS, p), p, money)[0]!.mean;
  };

  it("counts the health a pass pays as health left, and its money at the policy's rate", () => {
    const none = worth(paying(undefined), 0.5);
    expect(worth(paying({ health: 2, gold: 0 }), 0.5) - none).toBeCloseTo(2);
    expect(worth(paying({ health: 0, gold: 4 }), 0.5) - none).toBeCloseTo(2);
    expect(worth(paying({ health: 2, gold: 4 }), 0.5) - none).toBeCloseTo(4);
  });
});
