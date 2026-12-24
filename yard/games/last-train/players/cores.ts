// The decks the kinds of deck are judged by: for each, the one a run that has kept to it holds as Act 2 opens, and as Act 3
// does, with the fittings and the carriages of that point. "+" is an upgraded card. Hard's Ear Tag is beside them, whoever
// plays them adds it. matchups.ts plays them against an act's fights, and variants/cores.ts hands them to a run on its way.
//
// - Act 2's deck is the core, six commons and uncommons of the kind and two of them upgraded, and nine starters. Act 3's has
//   six more, one of them a rare in most, and a starter fewer.
// - Every kind has the same fittings, a small one, a good one and a boss's that any train can use, so what one does over
//   another is its cards'.
// - `plain` is six and twelve good cards of no kind: what a kind of deck has to be worth building for.

import type { CardKey, FittingKey } from "../content/keys.ts";

export type Named = CardKey | `${CardKey}+`;
export type Hand = { readonly deck: readonly Named[]; readonly flatcars: number; readonly fittings: readonly FittingKey[] };
/** `adds`: what Act 3's deck has over Act 2's. */
export type Core = { readonly act2: Hand; readonly act3: Hand; readonly adds: readonly Named[] };

const times = (n: number, k: CardKey): CardKey[] => Array.from({ length: n }, () => k);
/** The starters left as each act opens, the attacks first: the first of them is the one that goes. */
const NINE = [...times(5, "headbutt"), ...times(4, "brace")];
const EIGHT = NINE.slice(1);
const ACT2 = { flatcars: 5, fittings: ["cab_lantern", "old_flatcar", "long_siding"] } as const satisfies Omit<Hand, "deck">;
const ACT3 = { flatcars: 7, fittings: ["cab_lantern", "old_flatcar", "long_siding", "nose_ring", "company_time"] } as const satisfies Omit<Hand, "deck">;

const core = (six: readonly Named[], adds: readonly Named[]): Core => ({ act2: { deck: [...NINE, ...six], ...ACT2 }, act3: { deck: [...EIGHT, ...six, ...adds], ...ACT3 }, adds });

export const CORES = {
  plain: core(["slag_shot+", "moving_violation", "cowcatcher+", "full_freight", "buffer_stop", "buffalo_wings"], ["buffalo_gun+", "rattle_the_rails+", "get_off_my_train", "sacred_cow", "milk_run+", "semaphore"]),
  firebox: core(["coal_shovel+", "bellows", "steam_hammer+", "hot_box", "well_done", "firebox_blast"], ["condenser", "coal_shovel", "friction+", "steam_curtain+", "firebox_blast", "runaway_boiler"]),
  works: core(["trip_hammer+", "ratchet", "double_shift+", "flywheel", "moove_over", "coupling_rod"], ["governor", "friction", "open_her_up", "overtime", "steam_hammer+", "crankshaft"]),
  dining: core(["mail_car+", "milk_run", "salvage_crew+", "whistle_stop", "porter", "graze"], ["dining_car", "kitchen_car+", "mail_car", "ticket_punch", "whistle_stop", "baggage_car"]),
  ash: core(["slag_shot+", "ash_hopper+", "ash_blanket", "hot_hooves", "blowdown", "shake_the_grate"], ["shake_the_grate+", "smoke_signals+", "burnt_ends", "spark_shower", "ash_hopper", "ashes_to_ashes"]),
  bullbar: core(["cowcatcher+", "bull_bar+", "cow_tipping", "beef_up", "buffer_stop", "circle_the_wagons"], ["armour_plate", "barbed_wire", "stock_pen+", "moove_over", "ram", "iron_hide"]),
  wreckers: core(["powder_car+", "wrecking_crane+", "straw_cow", "loose_coupling", "spare_parts", "kerosene"], ["cut_loose", "go_down_swinging", "scrap_heap+", "powder_car", "ghost_car", "udder_destruction"]),
  herd: core(["cowhand+", "cattle_car+", "buckshot", "stock_pen", "hay_wagon", "nobody_left_behind"], ["round_up", "barn_dance+", "double_shift", "branding_iron", "stampede", "calving_season"]),
  /** The owner's own three, Coal Shovel, Steam Hammer and Salvage Crew, and what they ask for. */
  pitch: core(["coal_shovel+", "coal_shovel", "steam_hammer+", "steam_hammer", "salvage_crew", "hot_box"], ["scalding_jet+", "firebox_blast", "pressure_valve", "steam_curtain", "mail_car", "runaway_boiler"]),
} as const satisfies Readonly<Record<string, Core>>;

export type CoreKey = keyof typeof CORES;
export const CORE_KEYS = Object.keys(CORES) as readonly CoreKey[];
