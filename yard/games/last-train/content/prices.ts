// What the sim's players reckon each card, pair and fitting is worth to a run, in health a fight. Read from fights, never by
// hand: players/card-prices.ts plays decks drawn at random and players/fit-prices.ts fits these and writes this file.
// mechanics/train/deck-worth.ts reads a deck by them. No page shows one, and no rule of the game reads one.
//
// 14427 fights of three acts on Hard. A card's price is off by about 0.9.

import type { CardKey, FittingKey } from "./keys.ts";
import type { Crowd, Stuff } from "../mechanics/train/feeds.ts";

/** A card's first copy in a deck. */
export const CARD_PRICES: Readonly<Record<CardKey, number>> = {
  ash_hopper: 9.3, ghost_car: 7.2, whistle_stop: 7, udder_destruction: 6.5, flywheel: 6.4, milk_run: 6.4, well_done: 6.3, trip_hammer: 6.3,
  ticket_punch: 6.2, scrap_heap: 6.2, cow_tipping: 6, cowhand: 6, wrecking_crane: 5.9, steam_hammer: 5.8, bull_bar: 5.8, spark_shower: 5.6,
  meltdown: 5.5, buffalo_wings: 4.9, firebox_blast: 4.9, ashes_to_ashes: 4.7, emergency_brake: 4.7, hot_hooves: 4.6, nobody_left_behind: 4.6, clinkers_rake: 4.6,
  buffalo_gun: 4.5, kitchen_car: 4.2, loading_dock: 4.2, rivet_gun: 4, crankshaft: 3.9, buckshot: 3.9, mad_cow: 3.9, barbed_wire: 3.8,
  circle_the_wagons: 3.8, cowcatcher: 3.8, ratchet: 3.6, full_freight: 3.6, cattle_prod: 3.5, buffer_stop: 3.5, cattle_car: 3.4, loose_coupling: 3.2,
  ash_blanket: 3.2, round_up: 3.2, stock_pen: 3.2, train_robbery: 3.1, ram: 3.1, moving_violation: 3, cow_pie: 2.7, beef_up: 2.7,
  coupling_rod: 2.5, get_off_my_train: 2.4, sand_the_rails: 2.3, semaphore: 2.2, switchback: 2.2, sacred_cow: 2.1, calving_season: 2, all_aboard: 1.9,
  powder_car: 1.9, barn_dance: 1.8, cowlossus: 1.8, hay_wagon: 1.8, porter: 1.7, insurance_job: 1.7, golden_calf: 1.6, scalding_jet: 1.5,
  iron_hide: 1.5, straw_cow: 1.5, double_header: 1.2, holy_cow: 1.2, armour_plate: 1.1, graze: 1.1, double_shift: 1, slag_shot: 1,
  stampede: 0.9, dining_car: 0.9, hot_box: 0.9, cut_loose: 0.9, rattle_the_rails: 0.8, gravy_train: 0.7, salvage_crew: 0.7, steam_curtain: 0.6,
  herd_instinct: 0.4, dead_mans_switch: 0.4, baggage_car: 0.2, slingshot: 0.1, brace: 0, copycow: 0, greener_grass: 0, coal_shovel: -0.1,
  overtime: -0.2, fire_drill: -0.2, slow_roast: -0.5, burnt_ends: -0.5, rolling_blaze: -0.6, handful_of_coal: -0.7, smoke_signals: -0.7, branding_iron: -0.8,
  till_the_cows_come_home: -1.1, axle_grease: -1.2, stokers_pride: -1.4, headbutt: -1.5, kerosene: -1.5, bellows: -1.6, open_her_up: -1.6, spare_parts: -1.6,
  steam_whistle: -1.8, friction: -1.9, governor: -1.9, tune_up: -2, raise_the_steaks: -2.2, perpetual_mootion: -2.3, yardmaster: -2.3, dine_and_dash: -2.3,
  mail_car: -2.4, high_steaks: -2.6, round_trip: -2.8, hot_lunch: -2.8, pressure_valve: -2.9, return_ticket: -3.8, runaway_boiler: -3.9, pressure_cooker: -4,
  blowdown: -4.3, shake_the_grate: -4.5, condenser: -4.5, chew_the_cud: -4.7,
};
/** Each copy after the first, on top of its price. */
export const AGAIN = -0.1;
/** Each pair of cards whose carriages do the same thing. */
export const CROWD_PRICES: Readonly<Record<Crowd, number>> = { hit: -1.1, block: -0.44 };
/** Each card a deck is short of a full one (mechanics/train/feeds.ts `FULL_DECK`). */
export const SHORT = -2.3;
/** An upgrade, of a middling card. */
export const BETTER = 1.5;
/** Each pair of cards in which one makes what the other uses. */
export const PAIR_PRICES: Readonly<Record<Stuff, number>> = { heat: 1, cinders: 1, wrecks: 0.1, repeats: 0.1, block: 0.1, cows: 1, draws: 0.2 };
/** A fitting. */
export const FITTING_PRICES: Readonly<Record<FittingKey, number>> = {
  company_time: 15.8, express_ticket: 14.4, open_gate: 12.4, straight_through_firebox: 11.8, long_siding: 11.2, herd_bull: 9.5, salt_lick: 7.2, brass_bell: 6.1,
  calf_bell: 5.6, gravity_yard: 5.5, loose_screw: 4.5, mailbag: 4.4, nose_ring: 4.1, first_class_berth: 4, crash_helmet: 3.2, fireproof_paint: 3.1,
  clinkers_cap: 3.1, devils_own_coal: 2.9, horn_caps: 2.8, pressure_gauge: 2.4, shock_absorber: 2.4, spark_arrestor: 2.3, old_flatcar: 2.1, swing_coupling: 2,
  fire_bucket: 1.9, fourth_stomach: 1.5, cow_magnet: 1.5, coal_scuttle: 1.3, hay_bale: 1.1, sand_dome: 1, asbestos_gloves: 1, cab_lantern: 0.9,
  ash_pan: 0.9, ticket_roll: 0.8, time_clock: 0.7, turnstile: 0.6, dinner_triangle: 0.6, superheater: 0.1, grease_gun: 0, big_stack: 0,
  iron_couplings: -0.2, bigger_whistle: -0.4, flying_switch: -0.5, steam_dome: -0.6, salvage_hook: -1.3, brass_boiler: -3.7,
};
