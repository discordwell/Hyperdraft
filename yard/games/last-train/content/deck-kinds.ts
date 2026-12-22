// The kinds of deck Last Train means to be won with (core deck-kinds.ts: a reading forces each and counts its wins). A
// kind holds the cards it is built around and those that feed them; a card two kinds want is in both.

import type { DeckKind } from "../../../packages/core/src/index.ts";
import { card } from "./keys.ts";
import type { CardKey } from "./keys.ts";

const kind = (id: string, name: string, keys: readonly CardKey[]): DeckKind => ({ id, name, cards: keys.map(card) });

export const DECK_KINDS: readonly DeckKind[] = [
  kind("firebox", "Firebox", ["coal_shovel", "hot_box", "bellows", "stokers_pride", "runaway_boiler", "steam_hammer", "scalding_jet", "well_done", "firebox_blast", "pressure_valve"]),
  kind("works", "the Works", ["double_shift", "coupling_rod", "trip_hammer", "flywheel", "rivet_gun", "open_her_up", "kerosene", "cut_loose", "dead_mans_switch"]),
  kind("dining", "the Dining Car", ["mail_car", "milk_run", "graze", "hot_lunch", "chew_the_cud", "salvage_crew", "whistle_stop", "ticket_punch", "dine_and_dash", "porter", "greener_grass", "return_ticket", "dining_car", "kitchen_car", "all_aboard", "baggage_car", "gravy_train", "round_trip", "pressure_valve", "rivet_gun"]),
  kind("ash", "Ash", ["ash_hopper", "spark_shower", "ash_blanket", "blowdown", "clinkers_rake", "open_her_up"]),
  kind("bullbar", "the Bull Bar", ["cowcatcher", "armour_plate", "cow_tipping", "hot_box", "ash_blanket", "ram"]),
  kind("wreckers", "the Wreckers", ["powder_car", "kerosene", "cut_loose", "dead_mans_switch"]),
  kind("herd", "the Herd", ["cowhand", "buckshot", "cowcatcher", "cow_tipping", "trip_hammer", "kitchen_car"]),
];
