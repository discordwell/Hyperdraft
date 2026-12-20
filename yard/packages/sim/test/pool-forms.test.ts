// The drafter's features for the doubled pool's engine forms (its plan, section 5): a relic or Habit built on a form is
// worth something to the run policy before any refit, and a condition prices it below the same thing without one.

import { describe, expect, it } from "vitest";
import type { RelicDef, RelicId, StaticMod, Trigger } from "@yard/core";
import type { Features } from "../src/index.ts";
import { PRIOR_RATES, effectFeatures, relicFeatures } from "../src/index.ts";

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
