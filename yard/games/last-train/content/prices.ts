// What the sim's players reckon each card, pair and fitting is worth to a run, in health a fight. Read from fights, never by
// hand: players/card-prices.ts plays decks drawn at random and players/fit-prices.ts fits these and writes this file.
// mechanics/train/deck-worth.ts reads a deck by them. No page shows one, and no rule of the game reads one.
//
// 18592 fights of three acts on Hard. A card's price is off by about 0.7.

import type { CardKey, FittingKey } from "./keys.ts";
import type { Crowd, Stuff } from "../mechanics/train/feeds.ts";

/** A card's first copy in a deck. */
export const CARD_PRICES: Readonly<Record<CardKey, number>> = {
  ash_hopper: 7.8, ghost_car: 7.4, udder_destruction: 6.8, crankshaft: 6.8, wrecking_crane: 6.7, cowhand: 6.2, scrap_heap: 6.2, cow_tipping: 6.1,
  trip_hammer: 5.9, ticket_punch: 5.9, cowcatcher: 5.9, steam_hammer: 5.7, kitchen_car: 5.5, firebox_blast: 5.4, buffalo_gun: 5.4, bull_bar: 5.3,
  cattle_car: 5.2, whistle_stop: 5.2, full_freight: 5, flywheel: 4.9, ashes_to_ashes: 4.9, hot_hooves: 4.9, meltdown: 4.8, milk_run: 4.8,
  well_done: 4.8, spark_shower: 4.7, ratchet: 4.7, emergency_brake: 4.6, nobody_left_behind: 4.3, buffalo_wings: 4.3, rivet_gun: 4, train_robbery: 3.9,
  clinkers_rake: 3.9, mad_cow: 3.8, circle_the_wagons: 3.7, barbed_wire: 3.7, buckshot: 3.6, cattle_prod: 3.5, ash_blanket: 3.4, ram: 3.4,
  stock_pen: 3.4, round_up: 3.3, powder_car: 3.3, buffer_stop: 3.2, moving_violation: 3, coupling_rod: 3, beef_up: 2.9, loose_coupling: 2.8,
  scalding_jet: 2.7, cow_pie: 2.7, sand_the_rails: 2.7, semaphore: 2.6, get_off_my_train: 2.1, all_aboard: 2, sacred_cow: 2, hay_wagon: 1.9,
  calving_season: 1.9, barn_dance: 1.9, slag_shot: 1.7, straw_cow: 1.6, dining_car: 1.6, hot_box: 1.5, switchback: 1.5, graze: 1.5,
  stampede: 1.4, cowlossus: 1.3, double_header: 1.2, rattle_the_rails: 1.2, armour_plate: 1, insurance_job: 1, holy_cow: 0.9, iron_hide: 0.9,
  herd_instinct: 0.8, golden_calf: 0.7, double_shift: 0.7, salvage_crew: 0.6, porter: 0.4, steam_curtain: 0.4, cut_loose: 0.4, slow_roast: 0,
  gravy_train: 0, overtime: -0.1, copycow: -0.3, greener_grass: -0.4, brace: -0.4, fire_drill: -0.4, coal_shovel: -0.5, spare_parts: -0.5,
  dead_mans_switch: -0.6, branding_iron: -0.8, smoke_signals: -0.8, baggage_car: -0.8, loading_dock: -0.8, handful_of_coal: -0.9, slingshot: -0.9, steam_whistle: -1,
  rolling_blaze: -1, till_the_cows_come_home: -1.1, headbutt: -1.2, axle_grease: -1.2, high_steaks: -1.2, tune_up: -1.4, perpetual_mootion: -1.5, kerosene: -1.7,
  stokers_pride: -1.7, yardmaster: -1.8, governor: -1.9, pressure_valve: -2, dine_and_dash: -2.1, burnt_ends: -2.1, mail_car: -2.2, hot_lunch: -2.4,
  open_her_up: -2.6, friction: -2.6, round_trip: -2.8, return_ticket: -3, bellows: -3, raise_the_steaks: -3.4, chew_the_cud: -4, pressure_cooker: -4,
  runaway_boiler: -4.1, condenser: -4.6, shake_the_grate: -4.6, blowdown: -4.8,
};
/** Each copy after the first, on top of its price. */
export const AGAIN = -0.1;
/** Each pair of cards whose carriages do the same thing. */
export const CROWD_PRICES: Readonly<Record<Crowd, number>> = { hit: -1.09, block: -0.48 };
/** Each card a deck is short of a full one (mechanics/train/feeds.ts `FULL_DECK`). */
export const SHORT = -2.2;
/** An upgrade, of a middling card. */
export const BETTER = 1.7;
/** Each pair of cards in which one makes what the other uses. */
export const PAIR_PRICES: Readonly<Record<Stuff, number>> = { heat: 1.1, cinders: 1.3, wrecks: 0.3, repeats: 0.2, block: 0.1, cows: 0.9, draws: 0.2 };
/** A fitting. */
export const FITTING_PRICES: Readonly<Record<FittingKey, number>> = {
  herd_bull: 16.4, company_time: 13.1, open_gate: 13.1, long_siding: 11.8, express_ticket: 11.3, gravity_yard: 9.1, straight_through_firebox: 8.6, devils_own_coal: 7.9,
  salt_lick: 6.9, superheater: 6.9, iron_couplings: 6.9, brass_bell: 6.4, pressure_gauge: 6, asbestos_gloves: 5.8, time_clock: 5.8, calf_bell: 5.5,
  clinkers_cap: 5.4, ash_pan: 4.8, mailbag: 4.5, nose_ring: 4.4, loose_screw: 4.3, big_stack: 4.3, salvage_hook: 4.2, crash_helmet: 4.1,
  first_class_berth: 4, spark_arrestor: 3.9, steam_dome: 3.7, swing_coupling: 3.5, dinner_triangle: 3.1, fireproof_paint: 3, horn_caps: 3, bigger_whistle: 2.8,
  shock_absorber: 2.5, old_flatcar: 2.2, cow_magnet: 2.2, fourth_stomach: 1.9, sand_dome: 1.9, cab_lantern: 1.9, coal_scuttle: 0.9, fire_bucket: 0.7,
  ticket_roll: 0.7, hay_bale: 0.4, turnstile: 0.4, brass_boiler: 0.4, flying_switch: 0.1, grease_gun: 0.1,
};
