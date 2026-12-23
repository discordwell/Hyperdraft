// What the sim's players reckon each card, pair and fitting is worth to a run, in health a fight. Read from fights, never by
// hand: players/card-prices.ts plays decks drawn at random and players/fit-prices.ts fits these and writes this file.
// mechanics/train/deck-worth.ts reads a deck by them. No page shows one, and no rule of the game reads one.
//
// 11377 fights of three acts on Hard. A card's price is off by about 1.0.

import type { CardKey, FittingKey } from "./keys.ts";
import type { Crowd, Stuff } from "../mechanics/train/feeds.ts";

/** A card's first copy in a deck. */
export const CARD_PRICES: Readonly<Record<CardKey, number>> = {
  bull_bar: 9.2, crankshaft: 7.4, scrap_heap: 6.9, trip_hammer: 6.7, udder_destruction: 6.7, firebox_blast: 6.5, ash_hopper: 6.4, ghost_car: 6.4,
  cow_tipping: 6.2, ticket_punch: 6.1, cattle_car: 6.1, steam_hammer: 5.9, cowcatcher: 5.8, buffalo_wings: 5.6, spark_shower: 5.6, wrecking_crane: 5.5,
  buffalo_gun: 5.3, whistle_stop: 5.2, emergency_brake: 5, meltdown: 4.7, nobody_left_behind: 4.7, well_done: 4.6, cowhand: 4.5, milk_run: 4.5,
  ashes_to_ashes: 4.4, cattle_prod: 4.2, kitchen_car: 4.2, buckshot: 4.2, clinkers_rake: 4.1, mad_cow: 4.1, train_robbery: 4.1, barbed_wire: 4,
  flywheel: 4, hot_hooves: 3.9, buffer_stop: 3.8, rivet_gun: 3.7, circle_the_wagons: 3.7, full_freight: 3.5, beef_up: 3.4, loose_coupling: 3.4,
  powder_car: 3.4, stock_pen: 3.3, moving_violation: 3.3, steam_curtain: 3, cow_pie: 3, round_up: 3, ash_blanket: 2.9, cowlossus: 2.8,
  scalding_jet: 2.7, sacred_cow: 2.6, ram: 2.4, switchback: 2.4, ratchet: 2.4, sand_the_rails: 2.3, armour_plate: 2.2, get_off_my_train: 2.1,
  semaphore: 2.1, hay_wagon: 2, barn_dance: 1.8, hot_box: 1.8, straw_cow: 1.8, slag_shot: 1.7, insurance_job: 1.7, coupling_rod: 1.6,
  golden_calf: 1.6, graze: 1.4, calving_season: 1.2, holy_cow: 1.2, iron_hide: 1.2, all_aboard: 1.1, copycow: 1.1, rattle_the_rails: 1,
  salvage_crew: 0.8, dining_car: 0.8, gravy_train: 0.8, dead_mans_switch: 0.6, overtime: 0.5, cut_loose: 0.3, herd_instinct: 0.3, porter: 0.3,
  greener_grass: 0.2, spare_parts: 0.2, double_header: 0.2, stampede: 0.1, double_shift: 0, baggage_car: -0.1, brace: -0.1, slingshot: -0.2,
  coal_shovel: -0.2, branding_iron: -0.5, fire_drill: -0.8, tune_up: -0.8, handful_of_coal: -0.9, smoke_signals: -0.9, kerosene: -1, axle_grease: -1,
  burnt_ends: -1.2, headbutt: -1.2, till_the_cows_come_home: -1.5, open_her_up: -1.6, stokers_pride: -1.6, rolling_blaze: -1.8, friction: -1.9, yardmaster: -1.9,
  raise_the_steaks: -1.9, dine_and_dash: -2, slow_roast: -2.4, bellows: -2.8, hot_lunch: -2.8, pressure_cooker: -2.8, perpetual_mootion: -2.8, governor: -2.9,
  round_trip: -3.2, steam_whistle: -3.2, mail_car: -3.2, pressure_valve: -3.9, loading_dock: -3.9, high_steaks: -4, condenser: -4.1, blowdown: -4.2,
  shake_the_grate: -4.9, runaway_boiler: -5.1, return_ticket: -5.2, chew_the_cud: -5.5,
};
/** Each copy after the first, on top of its price. */
export const AGAIN = 0.4;
/** Each pair of cards whose carriages do the same thing. */
export const CROWD_PRICES: Readonly<Record<Crowd, number>> = { hit: -1.08, block: -0.56 };
/** Each card a deck is short of a full one (mechanics/train/feeds.ts `FULL_DECK`). */
export const SHORT = -2.4;
/** An upgrade, of a middling card. */
export const BETTER = 1.8;
/** Each pair of cards in which one makes what the other uses. */
export const PAIR_PRICES: Readonly<Record<Stuff, number>> = { heat: 1.3, cinders: 1.4, wrecks: 0, repeats: 0.3, block: 0.2, cows: 1.1, draws: 0.3 };
/** A fitting. */
export const FITTING_PRICES: Readonly<Record<FittingKey, number>> = {
  company_time: 15.6, express_ticket: 14.2, open_gate: 12.1, long_siding: 11.4, straight_through_firebox: 10.8, herd_bull: 8.5, salt_lick: 7, brass_bell: 5.8,
  calf_bell: 4.6, loose_screw: 4.5, gravity_yard: 4.3, first_class_berth: 4, nose_ring: 3.8, mailbag: 3.4, crash_helmet: 3.2, fire_bucket: 2.8,
  horn_caps: 2.7, fireproof_paint: 2.7, old_flatcar: 2.5, shock_absorber: 2.5, clinkers_cap: 2.1, swing_coupling: 1.9, spark_arrestor: 1.9, fourth_stomach: 1.7,
  cow_magnet: 1.6, pressure_gauge: 1.5, time_clock: 1.4, hay_bale: 1.1, devils_own_coal: 1, ash_pan: 0.8, sand_dome: 0.8, coal_scuttle: 0.8,
  ticket_roll: 0.7, dinner_triangle: 0.7, cab_lantern: 0.4, asbestos_gloves: 0.3, iron_couplings: 0.2, grease_gun: 0.2, big_stack: -0.1, bigger_whistle: -0.3,
  superheater: -0.4, turnstile: -0.4, flying_switch: -0.6, steam_dome: -1, salvage_hook: -1, brass_boiler: -3.5,
};
