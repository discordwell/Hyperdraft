// The kinds of deck Last Train means to be won with (core deck-kinds.ts: a reading forces each and counts its wins). A
// kind holds the cards it is built around and those that feed them; a card two kinds want is in both.

import type { DeckKind } from "../../../packages/core/src/index.ts";
import { card } from "./keys.ts";
import type { CardKey } from "./keys.ts";

const kind = (id: string, name: string, keys: readonly CardKey[]): DeckKind => ({ id, name, cards: keys.map(card) });

export const DECK_KINDS: readonly DeckKind[] = [
  kind("firebox", "Firebox", ["coal_shovel", "hot_box", "bellows", "clinkers_rake", "stokers_pride", "runaway_boiler", "steam_hammer", "scalding_jet", "firebox_blast", "pressure_valve"]),
  kind("works", "the Works", ["double_shift", "coupling_rod", "flywheel", "rivet_gun", "open_her_up", "cut_loose", "dead_mans_switch"]),
  kind("dining", "the Dining Car", ["mail_car", "salvage_crew", "dining_car", "whistle_stop", "pressure_valve", "rivet_gun"]),
  kind("ash", "Ash", ["ash_hopper", "spark_shower", "blowdown", "clinkers_rake", "open_her_up"]),
  kind("bullbar", "the Bull Bar", ["cowcatcher", "armour_plate", "hot_box", "ram"]),
];
