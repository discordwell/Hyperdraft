// The kinds of deck Last Train means to be won with (core deck-kinds.ts: a reading forces each and counts its wins). A
// kind holds the cards it is built around and those that feed them; a card two kinds want is in both.

import type { DeckKind } from "../../../packages/core/src/index.ts";
import { card } from "./keys.ts";
import type { CardKey } from "./keys.ts";

const kind = (id: string, name: string, keys: readonly CardKey[]): DeckKind => ({ id, name, cards: keys.map(card) });

export const DECK_KINDS: readonly DeckKind[] = [
  kind("firebox", "Firebox", ["coal_shovel", "hot_box", "bellows", "stokers_pride", "runaway_boiler", "steam_hammer", "scalding_jet", "well_done", "firebox_blast", "pressure_valve", "handful_of_coal", "branding_iron", "steam_curtain", "condenser", "slow_roast", "steam_whistle", "meltdown", "friction", "blast_pipe", "cow_chips", "cowpower"]),
  kind("works", "the Works", ["double_shift", "coupling_rod", "trip_hammer", "flywheel", "rivet_gun", "open_her_up", "kerosene", "cut_loose", "dead_mans_switch", "ratchet", "moove_over", "governor", "overtime", "friction", "crankshaft", "double_header", "look_no_hooves", "perpetual_mootion", "asleep_at_the_switch", "blast_pipe"]),
  kind("dining", "the Dining Car", ["mail_car", "milk_run", "graze", "hot_lunch", "chew_the_cud", "salvage_crew", "whistle_stop", "ticket_punch", "dine_and_dash", "porter", "greener_grass", "return_ticket", "dining_car", "kitchen_car", "all_aboard", "baggage_car", "pressure_valve", "rivet_gun", "on_the_fly", "chuck_wagon"]),
  kind("ash", "Ash", ["ash_hopper", "spark_shower", "ash_blanket", "blowdown", "clinkers_rake", "open_her_up", "slag_shot", "hot_hooves", "shake_the_grate", "smoke_signals", "burnt_ends", "fire_drill", "slingshot", "ashes_to_ashes", "till_the_cows_come_home", "dead_ringers"]),
  kind("bullbar", "the Bull Bar", ["cowcatcher", "bull_bar", "buffer_stop", "pressure_cooker", "armour_plate", "cow_tipping", "beef_up", "barbed_wire", "circle_the_wagons", "emergency_brake", "ram", "iron_hide", "holy_cow", "cowlossus", "hot_box", "ash_blanket", "stock_pen", "straw_cow", "loose_coupling", "sleeping_car", "moove_over"]),
  kind("wreckers", "the Wreckers", ["powder_car", "kerosene", "cut_loose", "dead_mans_switch", "straw_cow", "loose_coupling", "go_down_swinging", "scrap_heap", "wrecking_crane", "spare_parts", "ghost_car", "rolling_blaze", "udder_destruction", "nobody_left_behind", "twice_cooked", "meltdown", "dead_ringers"]),
  kind("herd", "the Herd", ["cowhand", "buckshot", "cattle_car", "stock_pen", "hay_wagon", "round_up", "stampede", "barn_dance", "sacred_cow", "nobody_left_behind", "herd_instinct", "calving_season", "mad_cow", "cowcatcher", "trip_hammer", "double_shift", "cow_chips", "chuck_wagon", "cowpower"]),
];
