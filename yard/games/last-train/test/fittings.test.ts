// The fittings, the game's relics: each a row of content/fittings.ts, worded from its rules and doing nothing by core's own
// passives; which of them are rare, and which a run is ever given. What a fitting does in a fight is tested beside the word
// it says (test/family/).

import { describe, expect, it } from "vitest";
import { initialRun, relicPool, relicText, seed } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { FittingRow } from "../content/fittings.ts";
import { FITTINGS } from "../content/fittings.ts";
import { FITTING_KEYS, fitting } from "../content/keys.ts";
import { relicWords } from "../mechanics/train/words.ts";

describe("the fittings", () => {
  const c = game.content;

  it("are the rows' and no other, each with its name, its rarity, the train's words and no passives", () => {
    expect(Object.keys(c.relics).sort()).toEqual(FITTING_KEYS.map(fitting).sort());
    for (const k of FITTING_KEYS) {
      const r = c.relics[fitting(k)]!;
      expect([k, r.name, r.rarity, relicText({ game, combat: null }, r), r.passives]).toEqual([k, FITTINGS[k].name, FITTINGS[k].rarity, relicWords(game, r), { triggers: [], statics: [] }]);
    }
  });

  it("has Long Siding and the Berths rare", () => {
    expect(FITTING_KEYS.filter((k) => FITTINGS[k].rarity === "rare")).toEqual(["long_siding", "berth_1", "berth_2", "berth_3"]);
  });

  it("gives one Berth, the First: no hard fight, find or shop of any act has the Second or the Third to give", () => {
    const kept = FITTING_KEYS.filter((k) => (FITTINGS[k] as FittingRow).given === false);
    expect(kept).toEqual(["berth_2", "berth_3"]);
    for (const { act } of c.acts) {
      const run = { ...initialRun(game, { seed: seed(1), difficulty: "regular" }), act };
      const given = relicPool(game, run, ["common", "uncommon", "rare", "boss", "fence"]);
      expect([...given].sort()).toEqual(FITTING_KEYS.filter((k) => !kept.includes(k)).map(fitting).sort());
    }
  });
});
