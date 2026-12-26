// What the sim's players reckon each card, pair and fitting is worth to a run, in health a fight. Read from fights, never by
// hand: players/card-prices.ts plays decks drawn at random and players/fit-prices.ts fits these and writes this file.
// mechanics/train/deck-worth.ts reads a deck by them. No page shows one, and no rule of the game reads one.
//
// 22742 fights of three acts on Hard. A card's price is off by about 0.7.

import type { CardKey, FittingKey } from "./keys.ts";
import type { Crowd, Stuff } from "../mechanics/train/feeds.ts";

/** A card's first copy in a deck. */
export const CARD_PRICES: Readonly<Record<CardKey, number>> = {
  ash_hopper: 8, ratchet: 7, wrecking_crane: 6.8, cowhand: 6.7, udder_destruction: 6.7, ghost_car: 6.5, firebox_blast: 6.2, crankshaft: 6.1,
  bull_bar: 5.9, trip_hammer: 5.8, full_freight: 5.7, cowcatcher: 5.6, buffalo_gun: 5.5, flywheel: 5.5, cow_tipping: 5.5,
  steam_hammer: 5.5, kitchen_car: 5.4, whistle_stop: 5.2, spark_shower: 4.7, ashes_to_ashes: 4.7,
  cattle_car: 4.7, hot_hooves: 4.6, milk_run: 4.3, nobody_left_behind: 4.3, emergency_brake: 4, buffalo_wings: 4, rivet_gun: 3.9,
  buckshot: 3.7, ram: 3.5, train_robbery: 3.4, ash_blanket: 3.4, cattle_prod: 3.4, barbed_wire: 3.3, stock_pen: 3.3, round_up: 3.3,
  scalding_jet: 3.1, powder_car: 3.1, circle_the_wagons: 3.1, buffer_stop: 3, mad_cow: 3, coupling_rod: 2.9, beef_up: 2.8, moving_violation: 2.8,
  semaphore: 2.6, loose_coupling: 2.6, cow_pie: 2.4, sand_the_rails: 2.1, sacred_cow: 2.1, barn_dance: 1.9, get_off_my_train: 1.8,
  slag_shot: 1.8, all_aboard: 1.8, stampede: 1.8, hay_wagon: 1.7, straw_cow: 1.5, rattle_the_rails: 1.5, cowlossus: 1.5, dining_car: 1.4,
  insurance_job: 1.4, switchback: 1.4, double_header: 1.4, iron_hide: 1.2, graze: 1.2, double_shift: 1.2, calving_season: 1.2, golden_calf: 1.1,
  steam_curtain: 0.9, armour_plate: 0.8, holy_cow: 0.8, herd_instinct: 0.6, porter: 0.5, copycow: 0.5, salvage_crew: 0.5, fire_drill: 0.2,
  gravy_train: 0.2, cut_loose: 0, overtime: 0, dead_mans_switch: -0.2, greener_grass: -0.4, brace: -0.4, steam_whistle: -0.5,
  till_the_cows_come_home: -0.6, baggage_car: -0.7, tune_up: -0.9, loading_dock: -1, spare_parts: -1,
  axle_grease: -1.1, high_steaks: -1.1, handful_of_coal: -1.2, smoke_signals: -1.2, headbutt: -1.3, mail_car: -1.3, governor: -1.4,
  burnt_ends: -1.6, rolling_blaze: -1.6, dine_and_dash: -1.6, perpetual_mootion: -1.6, yardmaster: -1.7, pressure_valve: -1.7, kerosene: -1.7, return_ticket: -2,
  hot_lunch: -2.4, bellows: -2.5, open_her_up: -2.6, raise_the_steaks: -2.8, round_trip: -2.8, blowdown: -3.2, chew_the_cud: -3.3,
  runaway_boiler: -3.6, condenser: -4.2,
  // Read again since these changed or came: 1236 fights of Acts 2 and 3 beside the older ones, on the scale of the others.
  slow_roast: 12.2, well_done: 9.7, meltdown: 7.9, friction: 6.9, scrap_heap: 6.9, clinkers_rake: 5.4, blast_pipe: 4.1, shake_the_grate: 3.3,
  asleep_at_the_switch: 2.1, hot_box: 1.9, on_the_fly: 1.8, cow_chips: 1.2, coal_shovel: 1.2, chuck_wagon: 1, branding_iron: -0.3, ticket_punch: -0.6,
  kindling: -1, sleeping_car: -1.9, stokers_pride: -2.5, pressure_cooker: -3.3,
  // Read again on 26 December 2026, when Cinders came to cost energy: an Ash deck with it and without (players/builds.ts `coals`).
  slingshot: 1,
  // New on 24 December 2026 and not read yet: a middling card's.
  milk_it: 3, moove_over: 3, go_down_swinging: 3, twice_cooked: 3, all_change: 3, carry_on: 3, deja_moo: 3, look_no_hooves: 3, youre_hired: 3,
  dead_ringers: 3, cowpower: 3,
  // In no offer.
  hired_hand: 0,
};
/** Each copy after the first, on top of its price. */
export const AGAIN = 0;
/** Each pair of cards whose carriages do the same thing. */
export const CROWD_PRICES: Readonly<Record<Crowd, number>> = { hit: -1.04, block: -0.48 };
/** Each card a deck is short of a full one (mechanics/train/feeds.ts `FULL_DECK`). */
export const SHORT = -2.4;
/** An upgrade, of a middling card. */
export const BETTER = 1.5;
/** Each pair of cards in which one makes what the other uses. */
export const PAIR_PRICES: Readonly<Record<Stuff, number>> = { heat: 1, cinders: 1.1, wrecks: 0.3, repeats: 0.1, block: 0.2, cows: 0.7, draws: 0.3 };
/** A fitting. */
export const FITTING_PRICES: Readonly<Record<FittingKey, number>> = {
  herd_bull: 16.6, long_siding: 13.8, company_time: 13, open_gate: 12.9, gravity_yard: 10.1, devils_own_coal: 9.6, straight_through_firebox: 8.8, express_ticket: 7.6,
  clinkers_cap: 7.5, superheater: 7.2, salt_lick: 7.1, bigger_whistle: 6.2, spark_arrestor: 6.1, brass_bell: 5.9,
  time_clock: 5.7, iron_couplings: 5.6, dinner_triangle: 5.4, swing_coupling: 5, calf_bell: 4.9, nose_ring: 4.7, big_stack: 4.4, mailbag: 4.4,
  steam_dome: 4.3, loose_screw: 4, first_class_berth: 4, salvage_hook: 4, brass_boiler: 3.9, fireproof_paint: 3.7, sand_dome: 3.6, fire_bucket: 3.5,
  coal_scuttle: 3.3, horn_caps: 3.3, cow_magnet: 3, crash_helmet: 2.8, pressure_gauge: 2.6, shock_absorber: 2.2, old_flatcar: 2, cab_lantern: 1.8,
  fourth_stomach: 1.6, hay_bale: 0.6, ticket_roll: 0.4, flying_switch: 0.3, turnstile: 0.2, grease_gun: -0.1,
  // Read again with those cards.
  breakfast_shovel: 5.1, knuckle_coupler: 4.6,
  // Read again on 26 December 2026, when Cinders came to cost energy: an Ash deck and one of no kind with them and without.
  asbestos_gloves: 4, ash_pan: 3,
};
