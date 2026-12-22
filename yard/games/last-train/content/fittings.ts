// The game's fittings, its relics (content/keys.ts `FITTING_KEYS`). Their passives are empty: the train reads each by
// its key at the named point of its rules (the run, the payload, the whistle, the ash's bill), and its words are the
// train's (`fittingWords`), shown as the relic's (core `RelicDef.says`).
//
// Rarity: a Berth and Long Siding are rare; what lifts every carriage or the train's length is uncommon; what softens a
// cost or reads one count is common.
//
// One Berth is given, the First. The train's rules still take three (runstate.ts), so the Second and Third are
// fittings of the game that no hard fight, find or shop ever gives (`NOT_GIVEN`): with three, a train stood whole on
// turn 1 and there was nothing left to lay.

import type { RelicDef, RelicRarity } from "../../../packages/core/src/index.ts";
import { fittingWords } from "../mechanics/train/words.ts";
import type { FittingKey } from "./keys.ts";
import { FITTING_KEYS, fitting } from "./keys.ts";

/** Each fitting's name and rarity. A Berth's name says which flatcar it holds (keys.ts `BERTHS`), and a cow's first calf. */
export const FITTINGS: Readonly<Record<FittingKey, { readonly name: string; readonly rarity: RelicRarity }>> = {
  // LN211 (2026-12-13, the T4 fixer): a cow pun for a name, "Brass Bell" before.
  brass_bell: { name: "Cowbell", rarity: "uncommon" },
  big_stack: { name: "Big Stack", rarity: "common" },
  brass_boiler: { name: "Brass Boiler", rarity: "common" },
  pressure_gauge: { name: "Pressure Gauge", rarity: "common" },
  headlamp: { name: "Headlamp", rarity: "common" },
  long_siding: { name: "Long Siding", rarity: "rare" },
  swing_coupling: { name: "Swing Coupling", rarity: "uncommon" },
  flying_switch: { name: "Flying Switch", rarity: "uncommon" },
  berth_1: { name: "First Berth", rarity: "rare" },
  berth_2: { name: "Second Berth", rarity: "rare" },
  berth_3: { name: "Third Berth", rarity: "rare" },
  bigger_whistle: { name: "Bigger Whistle", rarity: "uncommon" },
  spark_arrestor: { name: "Spark Arrestor", rarity: "common" },
  asbestos_gloves: { name: "Asbestos Gloves", rarity: "common" },
  ash_pan: { name: "Ash Pan", rarity: "uncommon" },
};

/** The fittings no run is given: rolled in no act (core `RelicDef.acts`). */
export const NOT_GIVEN: readonly FittingKey[] = ["berth_2", "berth_3"];

/** The relic a fitting makes: its key's id, its name and rarity, no passives, and the train's words for it. */
export const fittingDefOf = (key: FittingKey): RelicDef => ({ id: fitting(key), name: FITTINGS[key].name, rarity: FITTINGS[key].rarity, ...(NOT_GIVEN.includes(key) ? { acts: [] } : {}), passives: { triggers: [], statics: [] }, says: fittingWords(key) });

/** The fifteen, in keys.ts's order. */
export const RELICS: readonly RelicDef[] = FITTING_KEYS.map(fittingDefOf);
