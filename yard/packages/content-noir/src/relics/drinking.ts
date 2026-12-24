// Bible part 4 section 8.2: the 14 drinking relics (eight, and six the doubled
// pool added), in the section's table order. Hip Flask and Iron Liver are part 1 section 6.3's samples. Text is
// rendered from this data (core text/render.ts).

import type { Condition, Count, RelicDef, RelicRarity, StaticMod, Trigger } from "@yard/core";
import { cardId, relicId } from "@yard/core";
import { SHOT_OF_RYE } from "../cards/starter.ts";
import { allEnemies, block, draw, fill, gainEnergy } from "../dsl.ts";

function relic(id: string, name: string, rarity: RelicRarity, triggers: readonly Trigger[], statics: readonly StaticMod[] = []): RelicDef {
  return { id: relicId(id), name, rarity, passives: { triggers, statics } };
}

/** V2's drink filter at most 0: "if you played no Drink card this turn". */
const noDrinkThisTurn: Condition = { cond: "compare", of: { count: "playedThisTurn", only: "drink" }, atMost: 0 };
/** The case's first Drink card. */
const firstDrink: Condition = { cond: "compare", of: { count: "drinksThisEncounter" }, exactly: 1 };
const turnOne: Condition = { cond: "turnIs", turn: 1 };
const atLeast = (of: Count, n: number): Condition => ({ cond: "compare", of, atLeast: n });

export const HIP_FLASK = relic("hip_flask", "Hip Flask", "common", [
  { on: "encounterStart", when: null, effect: [{ op: "addCard", card: SHOT_OF_RYE, upgraded: false, temporary: true }] },
], [{ mod: "firstDrinkFree" }]);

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
  { on: "turnEnd", when: noDrinkThisTurn, effect: [block(3), { op: "addDrunk", n: -1 }] },
]);

/** The miss paid in energy (V34d): an Attack card marked to miss costs 1 more and hits. */
export const IRON_LIVER: RelicDef = { ...relic("iron_liver", "Iron Liver", "uncommon", [], [{ mod: "missPaid", extraCost: 1 }]), maxHp: 8 };

/**
 * A drink is the cure: the case's first one heals, with the starter's own Shot of Rye too, and each one clears a card's dead
 * symbols (V23, V36) while it adds to the next turn's Drunk. The first alone heals, so a deck of drinks is no hospital.
 */
export const HAIR_OF_THE_DOG: RelicDef = {
  ...relic("hair_of_the_dog", "Hair of the Dog", "uncommon", [
    { on: "drinkPlayed", when: firstDrink, effect: [{ op: "heal", amount: 3 }] },
    { on: "drinkPlayed", when: null, effect: [{ op: "restoreSymbols" }] },
  ]),
  says: "Each Drink you play gives 1 card its dead symbols back, leftmost first. The first each case heals 3.",
};

/** Dead symbols made an upside: a card with dead symbols spends as 1 wild (V34c). */
export const ROSAS_TAB = relic("rosas_tab", "Open Tab", "uncommon", [
  { on: "turnStart", when: turnOne, effect: [gainEnergy(2), { op: "setDrunk", n: 4 }] },
], [{ mod: "deadSpendWild" }]);

/** The miss made an upside: each Attack card that misses brings the load down on all of them (V35). Relic damage, not an attack (rule 64). */
export const BOOTLEGGERS_TRUCK = relic("bootleggers_truck", "Bootlegger's Truck", "rare", [
  { on: "encounterStart", when: null, effect: [{ op: "addCard", card: cardId("bathtub_gin"), upgraded: false, temporary: true }] },
  { on: "cardMissed", when: null, effect: [{ op: "damage", amount: 5, times: 1, target: allEnemies }] },
]);

// The doubled pool (2026-12-19): six relics that carry drinking into the window, the spend and the Hunch.

/** Form F1: a scry bonus that holds only while your Drunk is 2 or more, read as each scry begins. */
export const SHOT_GLASS = relic("shot_glass", "Shot Glass", "common", [
  { on: "drinkPlayed", when: firstDrink, effect: [draw(2)] },
], [{ mod: "scryBonus", n: 2, when: atLeast({ count: "drunk" }, 2) }]);

// 2026-12-19, the owner: "an artifact that makes it so that every time you drink you scry 2".
/** Form F6: the scry is the last step of your own play of a Drink card, after its Drunk and before what watches for it. */
export const CORNER_BOOTH = relic("corner_booth", "Corner Booth", "uncommon", [], [{ mod: "drinkScries", n: 2 }]);

export const BAR_MIRROR = relic("bar_mirror", "Bar Mirror", "rare", [
  { on: "drinkPlayed", when: null, effect: [draw({ base: 1, per: 1, of: { count: "windowSize" } })] },
]);

export const BAR_NAPKIN = relic("bar_napkin", "Bar Napkin", "uncommon", [
  { on: "drinkPlayed", when: firstDrink, effect: [fill(1)] },
  { on: "drinkPlayed", when: atLeast({ count: "drunk" }, 5), effect: [fill(1)] },
]);

/** Form F2: a trigger on a spent card that is a Drink card. A spent Drink card adds no Drunk (rule 10). */
export const CORKSCREW = relic("corkscrew", "Corkscrew", "uncommon", [
  { on: "cardSpent", when: { cond: "subjectHas", has: "drink" }, effect: [{ op: "delay", effect: [{ op: "gainEnergy", n: 2 }] }] },
]);

export const SMELLING_SALTS = relic("smelling_salts", "Smelling Salts", "common", [
  { on: "turnStart", when: { cond: "turnIs", turn: 3 }, effect: [draw(2), { op: "setDrunk", n: 0 }] },
]);

export const drinkingRelics: readonly RelicDef[] = [
  HIP_FLASK, SWIZZLE_STICK, BAR_TAB, BREATH_MINTS, IRON_LIVER, HAIR_OF_THE_DOG, ROSAS_TAB, BOOTLEGGERS_TRUCK,
  SHOT_GLASS, CORNER_BOOTH, BAR_MIRROR, BAR_NAPKIN, CORKSCREW, SMELLING_SALTS,
];
