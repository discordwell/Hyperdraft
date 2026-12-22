// The game's fittings, each a row: its name, its rarity and its rules (mechanics/language.ts `Rule`), read as the Couple
// side of a carriage that never leaves and never activates. No fitting has code of its own: what one needs is a word that
// holds or a thing that is heard. relics.ts makes the game's relics of the rows; the relic's words are its rules', or its
// own sentence (`says`) with their numbers marked (mechanics/train/own.ts).
//
// Rarity: a Berth and Long Siding are rare; what lifts every carriage or the train's length is uncommon; what softens a
// cost or reads one count is common.
//
// One Berth is given, the First. The train's rules still take three (runstate.ts), so the Second and Third are
// fittings of the game that no hard fight, find or shop ever gives (`given`): with three, a train stood whole on
// turn 1 and there was nothing left to lay.

import type { RelicRarity } from "../../../packages/core/src/index.ts";
import type { Rule } from "../mechanics/types.ts";

/** A fitting. `berth`: the carriage it holds a card for, from the front, the one thing no rule says (runstate.ts). `given: false`: no run is given it. */
export type FittingRow = { readonly name: string; readonly rarity: RelicRarity; readonly rules: readonly Rule[]; readonly says?: string; readonly berth?: number; readonly given?: false };
export type FittingRows = Readonly<Record<string, FittingRow>>;

const berth = (n: number): string => `Choose a card for carriage ${n}. It starts every fight on top of your draw pile and couples there free after your first draw.`;

/** Each by its key, which is its relic's id and names its picture. A Berth's name says which flatcar it holds, and a cow's first calf. */
export const FITTINGS = {
  // LN211 (2026-12-13, the T4 fixer): a cow pun for a name, "Brass Bell" before.
  brass_bell: { name: "Cowbell", rarity: "uncommon", rules: [{ do: "while", what: "twice", who: { first: 1 } }] },
  big_stack: { name: "Big Stack", rarity: "common", rules: [{ do: "while", what: "firstHeat", n: 1 }] },
  brass_boiler: { name: "Brass Boiler", rarity: "common", rules: [{ do: "while", what: "boilerEvery", n: 10 }] },
  pressure_gauge: {
    name: "Pressure Gauge", rarity: "common",
    rules: [{ do: "on", hears: "pass", when: { count: "colours", least: 3 }, first: 1, then: [{ do: "energy", n: 1 }] }],
    says: "Each turn, gain {energy} energy if your carriages show {on.least|word} or more colours.",
  },
  headlamp: { name: "Headlamp", rarity: "common", rules: [{ do: "while", what: "noSmoke" }] },
  long_siding: { name: "Long Siding", rarity: "rare", rules: [{ do: "while", what: "moreCars", n: 2 }, { do: "while", what: "moreDraw", n: -1 }] },
  swing_coupling: { name: "Swing Coupling", rarity: "uncommon", rules: [{ do: "while", what: "swingLay" }] },
  flying_switch: { name: "Flying Switch", rarity: "uncommon", rules: [{ do: "while", what: "freeLays", first: 1 }, { do: "while", what: "moreCars", n: -1 }] },
  berth_1: { name: "First Berth", rarity: "rare", rules: [], says: berth(1), berth: 1 },
  berth_2: { name: "Second Berth", rarity: "rare", rules: [], says: berth(2), berth: 2, given: false },
  berth_3: { name: "Third Berth", rarity: "rare", rules: [], says: berth(3), berth: 3, given: false },
  bigger_whistle: { name: "Bigger Whistle", rarity: "uncommon", rules: [{ do: "while", what: "highballCost", n: 1 }] },
  spark_arrestor: { name: "Spark Arrestor", rarity: "common", rules: [{ do: "while", what: "fewerCinders", n: 1 }] },
  asbestos_gloves: { name: "Asbestos Gloves", rarity: "common", rules: [{ do: "while", what: "softCinders", n: 1 }] },
  ash_pan: { name: "Ash Pan", rarity: "uncommon", rules: [{ do: "while", what: "cinderHeat", n: 2 }] },
} as const satisfies FittingRows;
