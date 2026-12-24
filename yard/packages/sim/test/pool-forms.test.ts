// The drafter's features for the doubled pool's engine forms (its plan, section 5): a relic or Habit built on a form is
// worth something to the run policy before any refit, and a condition prices it below the same thing without one.

import { describe, expect, it } from "vitest";
import type { GameState, RelicDef, RelicId, StaticMod, Trigger } from "@yard/core";
import { legalAction, observe, relicId, step } from "@yard/core";
import type { Features } from "../src/index.ts";
import { PRIOR_RATES, effectFeatures, handCardValue, makeBot, publicModel, relicFeatures, simIn } from "../src/index.ts";
import { caseOf, enc, gameWith, play, start, symbolsGoal } from "../../content-noir/test/verify/helpers.ts";

const relic = (statics: StaticMod[], triggers: Trigger[] = []): RelicDef => ({ id: "forms_relic" as RelicId, name: "Planted", rarity: "common", passives: { triggers, statics } });

describe("F1: a scry bonus with a condition", () => {
  it("is worth scry to the drafter, less than the same bonus always in force", () => {
    const always = relicFeatures(relic([{ mod: "scryBonus", n: 2 }]), 12, PRIOR_RATES)["scry"] ?? 0;
    const drunk = relicFeatures(relic([{ mod: "scryBonus", n: 2, when: { cond: "compare", of: { count: "drunk" }, atLeast: 2 } }]), 12, PRIOR_RATES)["scry"] ?? 0;
    expect(drunk).toBeGreaterThan(0);
    expect(drunk).toBeLessThan(always);
  });
});

describe("F2: a trigger on a spent card that shows a symbol, or is a Drink card", () => {
  const spent = (when: Trigger["when"]): Trigger => ({ on: "cardSpent", when, effect: [{ op: "gainGrit", n: 2 }] });
  it("is worth its share of spends to the drafter: a symbol's more than a Drink card's, both less than every spend", () => {
    const grit = (when: Trigger["when"]) => relicFeatures(relic([], [spent(when)]), 12, PRIOR_RATES)["grit"] ?? 0;
    const every = grit(null);
    const boot = grit({ cond: "subjectHas", has: "boot" });
    const drink = grit({ cond: "subjectHas", has: "drink" });
    expect(drink).toBeGreaterThan(0);
    expect(boot).toBeGreaterThan(drink);
    expect(every).toBeGreaterThan(boot);
  });
});

describe("F3: your Block as a count", () => {
  it("is read at the census's mean Block where a card is played (a prior of 6 until the census counts it)", () => {
    const x: Features = {};
    effectFeatures([{ op: "damage", amount: { base: 0, per: 1, of: { count: "block" } }, times: 1, target: { sel: "chosen" } }], 1, PRIOR_RATES, x);
    expect(x["dmg"]).toBe(6);
  });
});

describe("F6: a relic that makes a Drink card's play end with a scry", () => {
  const BOOTH: RelicDef = { id: relicId("f6_corner_booth"), name: "Corner Booth", rarity: "uncommon", passives: { triggers: [], statics: [{ mod: "drinkScries", n: 2 }] } };
  const POST_CASE = caseOf("f6_post", { enemies: ["verify_post"] as never, steps: [{ key: "big", goals: [symbolsGoal(40, "boot", "lens", "lips", "key", "book")] as never }] });
  const game = gameWith({ cases: [POST_CASE], relics: [BOOTH] });
  const deck = ["shot_of_rye", "jab", "jab", "duck", "snoop", "jab", "jab", "duck", "duck", "jab"];
  const withBooth = (relics: string[] = ["f6_corner_booth"]): GameState => start(game, { case: "f6_post", deck, relics });

  it("is worth scry to the drafter, at the Drink rate", () => {
    expect(relicFeatures(BOOTH, 12, PRIOR_RATES)["scry"]).toBeGreaterThan(0);
  });

  it("raises a Drink card's worth in a future hand by the scry it adds, and leaves another card's", () => {
    const value = (s: GameState, uid: number) => handCardValue(simIn(game, s), uid as never);
    expect(value(withBooth(), 1)).toBeGreaterThan(value(withBooth([]), 1));
    expect(value(withBooth(), 2)).toBe(value(withBooth([]), 2));
  });

  // The players meet a scry the Drink card's own text does not show: from the pause, each answers it and ends the turn.
  it.each(["t2", "greedy", "random"] as const)("the %s player answers it and finishes the turn", (bot) => {
    let state = play(game, withBooth(), 1);
    expect(enc(state).pending?.choice.choice).toBe("scryPlace");
    const player = makeBot(game, { bot });
    const answered: string[] = [];
    for (let i = 0; i < 100 && state.screen.screen === "encounter" && enc(state).turn === 1; i++) {
      const d = player.decide(observe(game, state), publicModel(game, state));
      const legal = legalAction(game, state, d.key)!;
      answered.push(legal.action.t);
      const r = step(game, state, legal.action);
      if (!r.ok) throw new Error(`rejected ${d.key}`);
      state = r.state;
    }
    expect(answered[0]).toBe("scryPlace");
    expect(state.screen.screen === "encounter" ? enc(state).turn : null).toBe(2);
  });
});
