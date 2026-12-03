// Bible part 4 section 8.2: the eight drinking relics, in the section's table
// order. Hip Flask and Iron Liver are part 1 section 6.3's samples. Text is
// rendered from this data (core text/render.ts).

import type { Condition, RelicDef, RelicRarity, StaticMod, Trigger } from "@yard/core";
import { relicId } from "@yard/core";
import { allEnemies, draw } from "../dsl.ts";

function relic(id: string, name: string, rarity: RelicRarity, triggers: readonly Trigger[], statics: readonly StaticMod[] = []): RelicDef {
  return { id: relicId(id), name, rarity, passives: { triggers, statics } };
}

/** V2's drink filter at most 0: "if you played no Drink card this turn". */
const noDrinkThisTurn: Condition = { cond: "compare", of: { count: "playedThisTurn", only: "drink" }, atMost: 0 };

export const HIP_FLASK = relic("hip_flask", "Hip Flask", "common", [], [{ mod: "firstDrinkFree" }]);

export const SWIZZLE_STICK = relic("swizzle_stick", "Swizzle Stick", "common", [
  { on: "drinkPlayed", when: null, effect: [{ op: "applyStatus", status: "exposed", stacks: 1, target: allEnemies }] },
]);

export const BAR_TAB = relic("bar_tab", "Bar Tab", "common", [
  { on: "drinkPlayed", when: null, effect: [draw(1)] },
]);

// 2026-12-03, the bill (part 4 §16): five drinking relics take one job each. No relic erases the bill for
// nothing, none stops Drunk dropping, and Rosa's Tab and Bootlegger's Truck turn a cost into an upside.

/** A dry turn burns off a second drink (V20, V8, V2's drink filter; addDrunk -1 in a passive). */
export const BREATH_MINTS = relic("breath_mints", "Breath Mints", "common", [
  { on: "turnEnd", when: noDrinkThisTurn, effect: [{ op: "addDrunk", n: -1 }] },
]);

/** The haze paid in energy (V34d). */
export const IRON_LIVER = relic("iron_liver", "Iron Liver", "uncommon", [], [{ mod: "blurPlayable", extraCost: 1 }]);

/** A drink steadies the hand, once a turn: it ends the Reeling it reads (V23, V37, V36). */
export const HAIR_OF_THE_DOG = relic("hair_of_the_dog", "Hair of the Dog", "uncommon", [
  { on: "drinkPlayed", when: { cond: "reeling" }, effect: [{ op: "endReeling" }, draw(1)] },
]);

/** The bill made an upside: Blurred cards spend as wilds (V34c). */
export const ROSAS_TAB = relic("rosas_tab", "Rosa's Tab", "uncommon", [], [{ mod: "blurredSpendWild" }]);

/** The bill made an upside: a miss sweeps the board and draws 2 clear cards (V35). Relic damage, not an attack (rule 64). */
export const BOOTLEGGERS_TRUCK = relic("bootleggers_truck", "Bootlegger's Truck", "rare", [
  { on: "cardMissed", when: null, effect: [{ op: "damage", amount: 10, times: 1, target: allEnemies }, draw(2)] },
]);

export const drinkingRelics: readonly RelicDef[] = [
  HIP_FLASK, SWIZZLE_STICK, BAR_TAB, BREATH_MINTS, IRON_LIVER, HAIR_OF_THE_DOG, ROSAS_TAB, BOOTLEGGERS_TRUCK,
];
