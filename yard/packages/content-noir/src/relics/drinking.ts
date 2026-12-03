// Bible part 4 section 8.2: the drinking relics. The two samples of part 1
// section 6.3 (Hip Flask, Iron Liver) live in ../relics.ts and are not
// repeated here. Text is rendered from this data (core text/render.ts).

import type { Condition, RelicDef, RelicRarity, StaticMod, Trigger } from "@yard/core";
import { relicId } from "@yard/core";
import { allEnemies, draw, fill, gainEnergy } from "../dsl.ts";

function relic(id: string, name: string, rarity: RelicRarity, triggers: readonly Trigger[], statics: readonly StaticMod[] = []): RelicDef {
  return { id: relicId(id), name, rarity, passives: { triggers, statics } };
}

const drunkAtLeast3: Condition = { cond: "compare", of: { count: "drunk" }, atLeast: 3 };

export const SWIZZLE_STICK = relic("swizzle_stick", "Swizzle Stick", "common", [
  { on: "drinkPlayed", when: null, effect: [{ op: "applyStatus", status: "exposed", stacks: 1, target: allEnemies }] },
]);

export const BAR_TAB = relic("bar_tab", "Bar Tab", "common", [
  { on: "drinkPlayed", when: null, effect: [draw(1)] },
]);

export const BREATH_MINTS = relic("breath_mints", "Breath Mints", "common", [
  { on: "turnEnd", when: drunkAtLeast3, effect: [{ op: "setDrunk", n: 0 }] },
]);

export const HAIR_OF_THE_DOG = relic("hair_of_the_dog", "Hair of the Dog", "uncommon", [
  { on: "drinkPlayed", when: null, effect: [gainEnergy(1)] },
], [{ mod: "drunkStays" }]);

export const ROSAS_TAB = relic("rosas_tab", "Rosa's Tab", "uncommon", [
  { on: "drinkPlayed", when: drunkAtLeast3, effect: [fill(1)] },
]);

export const BOOTLEGGERS_TRUCK = relic("bootleggers_truck", "Bootlegger's Truck", "rare", [], [{ mod: "drunkBoost" }]);

export const drinkingRelics: readonly RelicDef[] = [
  SWIZZLE_STICK, BAR_TAB, BREATH_MINTS, HAIR_OF_THE_DOG, ROSAS_TAB, BOOTLEGGERS_TRUCK,
];
