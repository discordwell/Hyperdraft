// What the sim's players reckon each card, pair and fitting is worth to a run, in health a fight. Read from fights, never by
// hand: players/card-prices.ts plays decks drawn at random and players/fit-prices.ts fits these and writes this file.
// mechanics/train/deck-worth.ts reads a deck by them. No page shows one, and no rule of the game reads one.
//
// 20672 fights of three acts on Hard. A card's price is off by about 0.7.

import type { CardKey, FittingKey } from "./keys.ts";
import type { Crowd, Stuff } from "../mechanics/train/feeds.ts";

/** A card's first copy in a deck. */
export const CARD_PRICES: Readonly<Record<CardKey, number>> = {
  ash_hopper: 7.8, ghost_car: 7.2, wrecking_crane: 7.2, cowhand: 6.6, udder_destruction: 6.6, crankshaft: 6.4, scrap_heap: 6.2, trip_hammer: 6.1,
  full_freight: 6.1, bull_bar: 6, cow_tipping: 6, cowcatcher: 6, firebox_blast: 5.8, kitchen_car: 5.7, buffalo_gun: 5.6, steam_hammer: 5.5,
  flywheel: 5.5, ticket_punch: 5.4, whistle_stop: 5.3, well_done: 5.3, meltdown: 5.1, cattle_car: 5.1, hot_hooves: 5, ratchet: 5,
  nobody_left_behind: 4.8, ashes_to_ashes: 4.8, milk_run: 4.7, spark_shower: 4.6, buffalo_wings: 4.3, emergency_brake: 4.1, rivet_gun: 4.1, clinkers_rake: 3.9,
  train_robbery: 3.9, barbed_wire: 3.8, buckshot: 3.8, cattle_prod: 3.6, ram: 3.6, mad_cow: 3.4, circle_the_wagons: 3.4, round_up: 3.3,
  ash_blanket: 3.3, buffer_stop: 3.3, stock_pen: 3.3, powder_car: 3.2, scalding_jet: 3.1, moving_violation: 3, beef_up: 3, cow_pie: 2.9,
  coupling_rod: 2.8, semaphore: 2.8, loose_coupling: 2.6, sand_the_rails: 2.5, sacred_cow: 2.2, get_off_my_train: 2, all_aboard: 2, straw_cow: 1.9,
  slag_shot: 1.9, hot_box: 1.9, barn_dance: 1.8, hay_wagon: 1.8, cowlossus: 1.7, graze: 1.6, dining_car: 1.4, calving_season: 1.4,
  switchback: 1.3, rattle_the_rails: 1.3, stampede: 1.2, holy_cow: 1.2, armour_plate: 1.1, insurance_job: 1.1, iron_hide: 1, golden_calf: 1,
  double_header: 0.9, double_shift: 0.8, steam_curtain: 0.8, herd_instinct: 0.6, porter: 0.4, salvage_crew: 0.4, slow_roast: 0.3, gravy_train: 0.3,
  cut_loose: 0.2, copycow: 0.1, fire_drill: -0.1, overtime: -0.3, greener_grass: -0.3, brace: -0.3, dead_mans_switch: -0.4, tune_up: -0.4,
  spare_parts: -0.6, baggage_car: -0.7, coal_shovel: -0.7, slingshot: -0.7, branding_iron: -0.8, steam_whistle: -0.8, till_the_cows_come_home: -0.9, axle_grease: -1,
  loading_dock: -1, smoke_signals: -1.1, handful_of_coal: -1.2, high_steaks: -1.3, headbutt: -1.4, rolling_blaze: -1.4, governor: -1.4, kerosene: -1.5,
  perpetual_mootion: -1.7, burnt_ends: -1.8, mail_car: -1.8, stokers_pride: -1.8, yardmaster: -1.8, pressure_valve: -2, dine_and_dash: -2.1, hot_lunch: -2.2,
  friction: -2.4, open_her_up: -2.5, return_ticket: -2.6, round_trip: -2.7, bellows: -2.7, raise_the_steaks: -2.9, chew_the_cud: -3.9, runaway_boiler: -3.9,
  shake_the_grate: -4.2, pressure_cooker: -4.3, blowdown: -4.5, condenser: -4.9,
};
/** Each copy after the first, on top of its price. */
export const AGAIN = 0;
/** Each pair of cards whose carriages do the same thing. */
export const CROWD_PRICES: Readonly<Record<Crowd, number>> = { hit: -1.08, block: -0.45 };
/** Each card a deck is short of a full one (mechanics/train/feeds.ts `FULL_DECK`). */
export const SHORT = -2.3;
/** An upgrade, of a middling card. */
export const BETTER = 1.6;
/** Each pair of cards in which one makes what the other uses. */
export const PAIR_PRICES: Readonly<Record<Stuff, number>> = { heat: 1.2, cinders: 1.3, wrecks: 0.3, repeats: 0.2, block: 0.1, cows: 0.8, draws: 0.3 };
/** A fitting. */
export const FITTING_PRICES: Readonly<Record<FittingKey, number>> = {
  herd_bull: 18.3, long_siding: 14.3, company_time: 13, open_gate: 12.9, express_ticket: 11.3, devils_own_coal: 10.3, gravity_yard: 10.1, superheater: 8.8,
  straight_through_firebox: 8.6, asbestos_gloves: 7.9, ash_pan: 7.8, clinkers_cap: 7.8, time_clock: 7.7, salt_lick: 7.7, iron_couplings: 6.6, brass_bell: 6.2,
  steam_dome: 6.1, bigger_whistle: 6.1, spark_arrestor: 6.1, big_stack: 5.4, calf_bell: 5.4, dinner_triangle: 5.2, salvage_hook: 5.1, nose_ring: 4.8,
  mailbag: 4.6, fireproof_paint: 4.4, swing_coupling: 4.4, loose_screw: 4.1, first_class_berth: 4, cow_magnet: 3.8, sand_dome: 3.8, crash_helmet: 3.7,
  horn_caps: 3.3, coal_scuttle: 2.8, pressure_gauge: 2.7, fire_bucket: 2.6, shock_absorber: 2.6, brass_boiler: 2.5, old_flatcar: 2.4, cab_lantern: 2.1,
  fourth_stomach: 1.7, hay_bale: 0.7, ticket_roll: 0.4, turnstile: 0.4, flying_switch: 0, grease_gun: -0.1,
};
