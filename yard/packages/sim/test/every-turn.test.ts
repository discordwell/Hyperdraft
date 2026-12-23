// What a relic gives every turn is priced apart from what a played card gives once. One price for both made the strongest
// player of a game pass over every relic that gives an energy or a spent card a turn for a card less in hand (Old Badge 0
// of 14, asked for by its lead, 2026-12-23), and lowering that one price made it draft badly instead (0 of 13 won).

import { describe, expect, it } from "vitest";
import type { Game, RelicDef, RelicId, StaticMod } from "@yard/core";
import { CARD_FEATURES, PRIOR_RATES, PRIOR_WEIGHTS, dot, relicFeatures, weightOf } from "../src/index.ts";
import { game } from "../../../harness/scaffold/content/index.ts";

const relic = (statics: readonly StaticMod[]) => ({ id: "scaffold_every_turn" as RelicId, name: "Every Turn", rarity: "boss", passives: { triggers: [], statics } }) as unknown as RelicDef;
const read = (statics: readonly StaticMod[]) => relicFeatures(relic(statics), 12, PRIOR_RATES, 0, game as unknown as Game);
const badge = read([{ mod: "energyPerTurn", delta: 1 }, { mod: "drawPerTurn", delta: -1 }]);
const OLD = { ...PRIOR_WEIGHTS, draw: 41, energy: 28, spend: 28 };

describe("what comes every turn", () => {
  it("has the price of what is given once in a table that names none for it", () => {
    for (const [every, once] of [["drawTurn", "draw"], ["energyTurn", "energy"], ["spendTurn", "spend"]] as const) expect(weightOf(OLD, every)).toBe(weightOf(OLD, once));
    expect(dot(OLD, badge)).toBeLessThan(0);
  });

  it("is priced by the table's own number for it, and a card's draw is left alone", () => {
    const w = { ...OLD, drawTurn: 15, energyTurn: 30, spendTurn: 45 };
    expect(dot(w, badge)).toBeGreaterThan(0);
    expect(dot(w, read([{ mod: "spendLimitAlways", delta: 1 }, { mod: "drawPerTurn", delta: -1 }]))).toBeGreaterThan(dot(w, badge));
    expect(dot(w, { draw: 1, energy: 1, spend: 1 })).toBe(dot(OLD, { draw: 1, energy: 1, spend: 1 }));
  });

  it("is among the features a fit of the table reads", () => {
    for (const k of ["drawTurn", "energyTurn", "spendTurn"] as const) expect(CARD_FEATURES).toContain(k);
  });
});
