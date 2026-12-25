// A relic a module reads by its id is weighed by the run policy (ask beast T5-relic-value): every trophy the third
// game's cage reads by its id has no passives, so the policy scored each 0 and no run took or bought one. A module
// that prices it (Mechanic.relicWorth, health a fight) gives it the worth of a passive that heals as much.

import { describe, expect, it } from "vitest";
import type { Game, Mechanic, RelicDef, RelicId } from "@yard/core";
import { PRIOR_RATES, PRIOR_WEIGHTS, dot, relicFeatures } from "../src/index.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";

const TROPHY = { id: "scaffold_trophy" as RelicId, name: "Trophy", rarity: "common", passives: { triggers: [], statics: [] } } as unknown as RelicDef;
const priced: Mechanic = { ...scaffold.rules.mechanics.defining, relicWorth: (_g, relic) => (relic === TROPHY.id ? 6 : 0) };
const game = { ...scaffold, rules: { ...scaffold.rules, mechanics: { ...scaffold.rules.mechanics, defining: priced } } } as Game;

describe("a relic a module reads by its id", () => {
  it("is worth nothing to the run policy where no module prices it", () => {
    expect(dot(PRIOR_WEIGHTS, relicFeatures(TROPHY, 12, PRIOR_RATES, 0, scaffold as unknown as Game))).toBe(0);
  });

  // Stays: the Beast: no run took a trophy, 13 December 2026.
  it("is worth what its module says a fight, as a passive that heals that much would be", () => {
    const v = dot(PRIOR_WEIGHTS, relicFeatures(TROPHY, 12, PRIOR_RATES, 0, game));
    expect(v).toBeGreaterThan(0);
    const other = { ...TROPHY, id: "scaffold_other" as RelicId };
    expect(dot(PRIOR_WEIGHTS, relicFeatures(other, 12, PRIOR_RATES, 0, game))).toBe(0);
  });
});
