// What the sim's players reckon each card, pair and fitting is worth to a run, in health a fight. Read from fights, never by
// hand: players/card-prices.ts plays decks drawn at random and players/fit-prices.ts fits these and writes this file.
// mechanics/train/deck-worth.ts reads a deck by them. No page shows one, and no rule of the game reads one.
//
// 5726 fights of three acts on Hard. A card's price is off by about 1.1.

import type { CardKey, FittingKey } from "./keys.ts";
import type { Crowd, Stuff } from "../mechanics/train/feeds.ts";

/** A card's first copy in a deck. */
export const CARD_PRICES: Readonly<Record<CardKey, number>> = {
  bull_bar: 13.2, buffalo_gun: 11.6, full_freight: 10.9, nobody_left_behind: 9.1, cowhand: 8.9, crankshaft: 8.9, trip_hammer: 8, wrecking_crane: 7.9,
  ashes_to_ashes: 7.5, ghost_car: 7.4, ticket_punch: 7.4, ash_hopper: 7.2, scrap_heap: 6.6, steam_hammer: 6.6, cattle_prod: 6.5, buckshot: 6.4,
  cowcatcher: 6.4, udder_destruction: 6.3, cow_tipping: 6.2, kitchen_car: 5.3, cattle_car: 5.3, spark_shower: 4.9, emergency_brake: 4.8, whistle_stop: 4.8,
  well_done: 4.7, mad_cow: 4.7, clinkers_rake: 4.5, beef_up: 4.5, milk_run: 4.4, ratchet: 4.4, train_robbery: 4.3, rivet_gun: 4.3,
  buffalo_wings: 4.2, moving_violation: 4.2, buffer_stop: 4.1, powder_car: 4.1, stock_pen: 4.1, barbed_wire: 4.1, hot_hooves: 3.9, circle_the_wagons: 3.7,
  meltdown: 3.6, round_up: 3.3, flywheel: 3.3, cowlossus: 3.1, loose_coupling: 3.1, get_off_my_train: 3.1, switchback: 3, sand_the_rails: 2.9,
  semaphore: 2.8, sacred_cow: 2.8, slag_shot: 2.6, cow_pie: 2.5, straw_cow: 2.4, ash_blanket: 2.3, armour_plate: 2.1, dining_car: 2,
  hay_wagon: 1.9, double_header: 1.6, ram: 1.5, firebox_blast: 1.4, scalding_jet: 1.4, insurance_job: 1.4, coupling_rod: 1.3, overtime: 1.2,
  copycow: 1.1, double_shift: 1.1, gravy_train: 1.1, hot_box: 1.1, fire_drill: 1.1, calving_season: 0.9, porter: 0.8, salvage_crew: 0.8,
  spare_parts: 0.8, yardmaster: 0.7, slingshot: 0.7, coal_shovel: 0.7, herd_instinct: 0.7, rattle_the_rails: 0.6, barn_dance: 0.6, branding_iron: 0.5,
  stampede: 0.4, greener_grass: 0.4, cut_loose: 0.3, dead_mans_switch: 0, all_aboard: 0, graze: -0.1, brace: -0.1, steam_curtain: -0.1,
  slow_roast: -0.2, holy_cow: -0.3, axle_grease: -0.3, return_ticket: -0.3, golden_calf: -0.5, smoke_signals: -0.5, kerosene: -0.5, handful_of_coal: -0.6,
  burnt_ends: -0.8, round_trip: -1, bellows: -1, iron_hide: -1, baggage_car: -1.1, hot_lunch: -1.1, steam_whistle: -1.2, headbutt: -1.2,
  dine_and_dash: -1.3, pressure_valve: -1.3, condenser: -1.5, stokers_pride: -1.7, open_her_up: -1.7, rolling_blaze: -1.9, loading_dock: -2.1, mail_car: -2.1,
  tune_up: -2.5, raise_the_steaks: -2.7, pressure_cooker: -2.8, chew_the_cud: -2.9, governor: -3, friction: -3, till_the_cows_come_home: -3, shake_the_grate: -3.3,
  perpetual_mootion: -3.4, runaway_boiler: -4, blowdown: -4.4, high_steaks: -5.1,
};
/** Each copy after the first, on top of its price. */
export const AGAIN = 0;
/** Each pair of cards whose carriages do the same thing. */
export const CROWD_PRICES: Readonly<Record<Crowd, number>> = { hit: -1.29, block: -0.75 };
/** Each card a deck is short of a full one (mechanics/train/feeds.ts `FULL_DECK`). */
export const SHORT = -2.3;
/** An upgrade, of a middling card. */
export const BETTER = 1.8;
/** Each pair of cards in which one makes what the other uses. */
export const PAIR_PRICES: Readonly<Record<Stuff, number>> = { heat: 0.8, cinders: 1.6, wrecks: 0.3, repeats: 0.2, block: 0.1, cows: 1.5, draws: 0.4 };
/** A fitting. */
export const FITTING_PRICES: Readonly<Record<FittingKey, number>> = {
  open_gate: 11.5, company_time: 9.9, express_ticket: 7.6, salt_lick: 7.2, long_siding: 6.9, loose_screw: 5.8, brass_bell: 5.3, straight_through_firebox: 4.8,
  first_class_berth: 4, herd_bull: 3.6, calf_bell: 3.6, crash_helmet: 3.5, nose_ring: 3, mailbag: 2.5, clinkers_cap: 2.5, old_flatcar: 2.2,
  horn_caps: 2.1, shock_absorber: 2, pressure_gauge: 2, spark_arrestor: 1.7, dinner_triangle: 1.6, fire_bucket: 1.5, devils_own_coal: 1, swing_coupling: 1,
  big_stack: 0.8, turnstile: 0.8, sand_dome: 0.6, fireproof_paint: 0.5, fourth_stomach: 0.4, cow_magnet: 0.3, asbestos_gloves: 0.2, cab_lantern: 0.1,
  grease_gun: 0, iron_couplings: -0.1, steam_dome: -0.1, ash_pan: -0.1, hay_bale: -0.2, flying_switch: -0.4, time_clock: -0.5, bigger_whistle: -0.6,
  ticket_roll: -0.6, coal_scuttle: -0.9, salvage_hook: -1.2, gravity_yard: -1.4, brass_boiler: -2.1, superheater: -2.2,
};
