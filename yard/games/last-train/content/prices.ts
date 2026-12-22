// What the sim's players reckon each card, pair and fitting is worth to a run, in health a fight. Read from fights, never by
// hand: players/card-prices.ts plays decks drawn at random and players/fit-prices.ts fits these and writes this file.
// mechanics/train/deck-worth.ts reads a deck by them. No page shows one, and no rule of the game reads one.
//
// 7280 fights of three acts on Hard. A card's price is off by about 1.0.

import type { CardKey, FittingKey } from "./keys.ts";
import type { Crowd, Stuff } from "../mechanics/train/feeds.ts";

/** A card's first copy in a deck. */
export const CARD_PRICES: Readonly<Record<CardKey, number>> = {
  bull_bar: 12.2, buffalo_gun: 10.7, full_freight: 9.9, nobody_left_behind: 8.8, cowhand: 8.7, wrecking_crane: 8.7, crankshaft: 8.3, ghost_car: 7.5,
  scrap_heap: 7.3, trip_hammer: 7.1, udder_destruction: 6.9, ticket_punch: 6.7, ash_hopper: 6.6, cow_tipping: 6.4, steam_hammer: 6.3, ashes_to_ashes: 6.3,
  cowcatcher: 6.2, cattle_car: 5.8, spark_shower: 5.1, buffalo_wings: 5.1, mad_cow: 4.6, clinkers_rake: 4.6, kitchen_car: 4.5, buckshot: 4.4,
  cattle_prod: 4.4, milk_run: 4.3, emergency_brake: 4.3, whistle_stop: 4.3, meltdown: 4.2, hot_hooves: 4, powder_car: 3.9, buffer_stop: 3.9,
  barbed_wire: 3.9, moving_violation: 3.7, beef_up: 3.7, well_done: 3.7, circle_the_wagons: 3.6, train_robbery: 3.6, stock_pen: 3.6, rivet_gun: 3.5,
  ratchet: 3.5, loose_coupling: 3.4, cowlossus: 3.1, cow_pie: 3, ash_blanket: 2.9, ram: 2.8, round_up: 2.7, flywheel: 2.7,
  hay_wagon: 2.6, sacred_cow: 2.5, switchback: 2.5, armour_plate: 2.4, sand_the_rails: 2.3, semaphore: 2.3, get_off_my_train: 2.2, coupling_rod: 2,
  insurance_job: 1.8, firebox_blast: 1.8, copycow: 1.7, hot_box: 1.7, straw_cow: 1.7, slag_shot: 1.7, calving_season: 1.6, dining_car: 1.4,
  scalding_jet: 1.4, rattle_the_rails: 1.3, overtime: 1.2, dead_mans_switch: 1.1, all_aboard: 0.9, greener_grass: 0.9, porter: 0.9, double_header: 0.8,
  barn_dance: 0.7, coal_shovel: 0.7, steam_curtain: 0.6, herd_instinct: 0.6, salvage_crew: 0.6, holy_cow: 0.6, spare_parts: 0.5, gravy_train: 0.4,
  branding_iron: 0.2, cut_loose: 0.2, stampede: 0.1, fire_drill: 0, slingshot: 0, graze: -0.1, brace: -0.1, iron_hide: -0.1,
  double_shift: -0.3, smoke_signals: -0.3, axle_grease: -0.4, yardmaster: -0.5, golden_calf: -0.5, kerosene: -0.5, round_trip: -0.5, handful_of_coal: -0.7,
  baggage_car: -0.8, open_her_up: -0.9, hot_lunch: -0.9, return_ticket: -0.9, steam_whistle: -0.9, stokers_pride: -1.1, slow_roast: -1.1, headbutt: -1.1,
  bellows: -1.3, dine_and_dash: -1.3, pressure_valve: -1.4, mail_car: -1.6, condenser: -1.6, rolling_blaze: -1.6, burnt_ends: -2.1, governor: -2.2,
  friction: -2.2, chew_the_cud: -2.4, perpetual_mootion: -2.4, raise_the_steaks: -2.7, tune_up: -2.8, pressure_cooker: -2.9, till_the_cows_come_home: -2.9, shake_the_grate: -3,
  loading_dock: -3.9, blowdown: -3.9, runaway_boiler: -5, high_steaks: -5.2,
};
/** Each copy after the first, on top of its price. */
export const AGAIN = -0.1;
/** Each pair of cards whose carriages do the same thing. */
export const CROWD_PRICES: Readonly<Record<Crowd, number>> = { hit: -1.03, block: -0.6 };
/** Each card a deck is short of a full one (mechanics/train/feeds.ts `FULL_DECK`). */
export const SHORT = -2.4;
/** An upgrade, of a middling card. */
export const BETTER = 1.7;
/** Each pair of cards in which one makes what the other uses. */
export const PAIR_PRICES: Readonly<Record<Stuff, number>> = { heat: 0.9, cinders: 1.4, wrecks: 0, repeats: 0.2, block: 0.1, cows: 1.2, draws: 0.3 };
/** A fitting. */
export const FITTING_PRICES: Readonly<Record<FittingKey, number>> = {
  company_time: 12.7, open_gate: 11.9, express_ticket: 10.6, long_siding: 8.4, straight_through_firebox: 7.8, salt_lick: 6.8, brass_bell: 5.9, herd_bull: 5.8,
  loose_screw: 5.2, calf_bell: 4.6, first_class_berth: 4, mailbag: 3.7, horn_caps: 3.4, nose_ring: 3.2, fire_bucket: 3.2, crash_helmet: 3.2,
  old_flatcar: 2.7, spark_arrestor: 2.7, shock_absorber: 2.4, clinkers_cap: 2.3, pressure_gauge: 2, swing_coupling: 1.6, fourth_stomach: 1.4, fireproof_paint: 1.2,
  cow_magnet: 1.1, dinner_triangle: 1, asbestos_gloves: 1, sand_dome: 0.7, gravity_yard: 0.6, turnstile: 0.6, ticket_roll: 0.6, coal_scuttle: 0.3,
  cab_lantern: 0.2, hay_bale: 0.2, ash_pan: 0.1, iron_couplings: 0, time_clock: -0.1, big_stack: -0.1, grease_gun: -0.1, bigger_whistle: -0.6,
  flying_switch: -0.7, steam_dome: -0.9, superheater: -0.9, salvage_hook: -1.5, devils_own_coal: -2.3, brass_boiler: -3.1,
};
