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

// 2026-12-04, drinking's third design (part 4 §17): the four relics that named Blurred or Reeling take one of the two
// costs each, two as a softener at a price and two as an upside, so "a player who finds them wants more booze" (BRIEF
// 1.4). No relic erases a cost for nothing, and none stops Drunk dropping.

/** A dry turn burns off a second drink (V20, V8, V2's drink filter; addDrunk -1 in a passive). */
export const BREATH_MINTS = relic("breath_mints", "Breath Mints", "common", [
  { on: "turnEnd", when: noDrinkThisTurn, effect: [{ op: "addDrunk", n: -1 }] },
]);

/** The miss paid in energy (V34d): an Attack card marked to miss costs 1 more and hits. */
export const IRON_LIVER = relic("iron_liver", "Iron Liver", "uncommon", [], [{ mod: "missPaid", extraCost: 1 }]);

/** A drink clears the head, one card a drink: dead symbols come back (V23, V36), and the drink adds to the next turn's Drunk. */
export const HAIR_OF_THE_DOG = relic("hair_of_the_dog", "Hair of the Dog", "uncommon", [
  { on: "drinkPlayed", when: null, effect: [{ op: "restoreSymbols" }] },
]);

/** Dead symbols made an upside: a card with dead symbols spends as 1 wild (V34c). */
export const ROSAS_TAB = relic("rosas_tab", "Rosa's Tab", "uncommon", [], [{ mod: "deadSpendWild" }]);

/** The miss made an upside: each Attack card that misses brings the load down on all of them (V35). Relic damage, not an attack (rule 64). */
export const BOOTLEGGERS_TRUCK = relic("bootleggers_truck", "Bootlegger's Truck", "rare", [
  { on: "cardMissed", when: null, effect: [{ op: "damage", amount: 5, times: 1, target: allEnemies }] },
]);

export const drinkingRelics: readonly RelicDef[] = [
  HIP_FLASK, SWIZZLE_STICK, BAR_TAB, BREATH_MINTS, IRON_LIVER, HAIR_OF_THE_DOG, ROSAS_TAB, BOOTLEGGERS_TRUCK,
];
