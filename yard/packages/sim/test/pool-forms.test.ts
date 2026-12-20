// The drafter's features for the doubled pool's engine forms (its plan, section 5): a relic or Habit built on a form is
// worth something to the run policy before any refit, and a condition prices it below the same thing without one.

import { describe, expect, it } from "vitest";
import type { RelicDef, RelicId, StaticMod } from "@yard/core";
import { PRIOR_RATES, relicFeatures } from "../src/index.ts";

const relic = (statics: StaticMod[]): RelicDef => ({ id: "forms_relic" as RelicId, name: "Planted", rarity: "common", passives: { triggers: [], statics } });

describe("F1: a scry bonus with a condition", () => {
  it("is worth scry to the drafter, less than the same bonus always in force", () => {
    const always = relicFeatures(relic([{ mod: "scryBonus", n: 2 }]), 12, PRIOR_RATES)["scry"] ?? 0;
    const drunk = relicFeatures(relic([{ mod: "scryBonus", n: 2, when: { cond: "compare", of: { count: "drunk" }, atLeast: 2 } }]), 12, PRIOR_RATES)["scry"] ?? 0;
    expect(drunk).toBeGreaterThan(0);
    expect(drunk).toBeLessThan(always);
  });
});
