// What comes at a foe when a card strikes him, by the card: the thing its painting shows, how it goes for him and how it
// leaves him again, and what is heard as it strikes. The stage draws it (rail/flies.ts) and the ear hears it (heard.ts) out
// of the one row. Nothing here may bring the stage in: it is read before the stage is there.

import type { STRIKES } from "../audio/blows.ts";

/** A name in audio/blows.ts. */
export type Strike = keyof typeof STRIKES;

/**
 * How it goes for him. `butts`: front first, faster and faster. `drops`: from over him, straight down. `swings`: round a
 * point of its own. `slams`: a leaf on its hinge, flat into him. `flies`: thrown, turning over as it goes. `bites`: two jaws,
 * open, that shut on him. `presses`: laid flat on him and leant on. `darts`: a handful, points first. `loops`: a lasso on
 * its rope. `pours`: a gush of it, its head on him and its tail after it. `passes`: right through him. `roars`: a jet of
 * fire from the mouth it leaves all the way to him. `showers`: sparks, up over him and down on him like rain. `hurls`: a
 * whole carriage, off its rail and over.
 *
 * `loops`, 2026-12-25 (417): a lasso, never a noose: open, wide, spun flat, closing round him; it never hangs down.
 */
export type Way = "butts" | "drops" | "swings" | "slams" | "flies" | "bites" | "presses" | "darts" | "loops" | "pours" | "passes" | "roars" | "showers" | "hurls";
/** And how it leaves him: `back` the way it came; `bounces` off him with the land; `rolls` over him and on; `breaks` in pieces; `spreads` over him and runs down. */
export type Goes = "back" | "bounces" | "rolls" | "breaks" | "spreads";

export interface Flung {
  /** Its picture, a row of rail/fly-cuts.ts; a lasso, a gush and a shower are drawn, and a carriage is the one she gives up for it. */
  readonly thing: string;
  readonly way: Way;
  readonly goes: Goes;
  readonly by: Strike;
  /** So many of it in one blow. */
  readonly n?: number;
}

const f = (thing: string, way: Way, goes: Goes, by: Strike, n?: number): Flung => ({ thing, way, goes, by, ...(n === undefined ? {} : { n }) });

/** By card: what its blows throw, one after another and round again, as it is played and as its carriage strikes; one list where they are the same. */
export const FLUNG: Readonly<Record<string, { readonly played: readonly Flung[]; readonly coupled: readonly Flung[] } | readonly Flung[]>> = {
  headbutt: { played: [f("daisy", "butts", "back", "by.brow")], coupled: [f("ram_head", "butts", "back", "by.brow")] },
  ash_hopper: [f("ash", "pours", "spreads", "by.fire")],
  barbed_wire: [f("barb", "loops", "back", "by.whip")],
  branding_iron: [f("branding_iron", "presses", "back", "by.steam")],
  buffalo_gun: [f("buffalo", "butts", "bounces", "by.shot")],
  buffalo_wings: [f("feather", "darts", "bounces", "by.whip", 5)],
  bull_bar: [f("horns", "butts", "back", "by.brow")],
  cattle_prod: [f("prod", "butts", "back", "by.whip")],
  chuck_wagon: [f("pot", "flies", "bounces", "by.iron")],
  clinkers_rake: { played: [f("rake", "swings", "back", "by.club")], coupled: [f("clinker", "butts", "breaks", "by.shot")] },
  cow_chips: [f("chip", "darts", "bounces", "by.club", 3)],
  cow_pie: [f("pie", "butts", "spreads", "by.splat")],
  cow_tipping: [f("blue_cow", "drops", "rolls", "by.brow")],
  cowhand: [f("rope", "loops", "back", "by.whip")],
  cowlossus: [f("stone_head", "drops", "breaks", "by.brow")],
  crankshaft: { played: [f("spikes", "butts", "back", "by.hammer")], coupled: [f("rod_head", "butts", "back", "by.hammer")] },
  firebox_blast: [f("blast", "roars", "spreads", "by.fire")],
  flywheel: [f("flywheel", "drops", "rolls", "by.hammer")],
  friction: [f("grindstone", "presses", "back", "by.iron")],
  full_freight: [f("crate", "drops", "breaks", "by.crate"), f("barrel", "flies", "bounces", "by.crate")],
  get_off_my_train: { played: [f("hind_legs", "butts", "back", "by.brow")], coupled: [f("iron_legs", "butts", "back", "by.brow")] },
  ghost_car: [f("ghost", "passes", "bounces", "by.whip")],
  golden_calf: { played: [f("calf", "drops", "breaks", "by.club")], coupled: [f("coin", "darts", "bounces", "by.iron", 5)] },
  hired_hand: [f("shovel", "swings", "back", "by.iron")],
  hot_hooves: [f("foreleg", "drops", "back", "by.stamp")],
  kindling: [f("log", "flies", "breaks", "by.crate")],
  kitchen_car: [f("pan", "swings", "back", "by.iron")],
  mad_cow: [f("mad_barrel", "butts", "back", "by.brow")],
  meltdown: [f("fire_door", "flies", "bounces", "by.shot")],
  milk_run: { played: [f("can", "flies", "bounces", "by.iron")], coupled: [f("milk", "pours", "spreads", "by.splat")] },
  moving_violation: [f("door", "slams", "back", "by.stamp")],
  nobody_left_behind: [f("sling_cow", "butts", "bounces", "by.brow")],
  on_the_fly: [f("sack", "flies", "bounces", "by.club")],
  powder_car: [f("powder", "flies", "breaks", "by.shot")],
  ram: { played: [f("front_plate", "presses", "back", "by.brow")], coupled: [f("ram_block", "butts", "back", "by.brow")] },
  ratchet: [f("saw", "drops", "rolls", "by.hammer")],
  rivet_gun: [f("rivet", "darts", "bounces", "by.shot", 4)],
  round_up: [f("rope", "loops", "back", "by.whip")],
  scrap_heap: [f("axle", "flies", "bounces", "by.hammer")],
  slag_shot: { played: [f("slag", "drops", "breaks", "by.shot")], coupled: [f("lump", "darts", "bounces", "by.shot", 4)] },
  slow_roast: [f("stove_flame", "darts", "spreads", "by.steam", 3)],
  spark_shower: [f("sparks", "showers", "bounces", "by.fire")],
  stampede: [f("hoof_a", "drops", "back", "by.stamp"), f("hoof_b", "drops", "back", "by.stamp")],
  steam_hammer: [f("steam_hammer", "drops", "back", "by.hammer")],
  ticket_punch: [f("punch", "bites", "back", "by.jaws")],
  train_robbery: [f("safe", "drops", "breaks", "by.hammer")],
  trip_hammer: [f("trip_hammer", "swings", "back", "by.hammer")],
  udder_destruction: [f("bucket", "flies", "bounces", "by.iron"), f("stool", "flies", "bounces", "by.crate")],
  well_done: [f("flame", "butts", "spreads", "by.fire")],
  // The hook, and then the very carriage she gives up for it. Regression (a player's look, 2026-12-25): it threw the wheels
  // that hang on the hook in its picture, twice, and they were taken for a motorcycle.
  wrecking_crane: { played: [f("crane_arm", "swings", "back", "by.hook"), f("carriage", "hurls", "breaks", "by.crate")], coupled: [f("carriage", "hurls", "breaks", "by.crate")] },
  youre_hired: [f("shovel", "swings", "back", "by.iron")],
};
const ROWS = FLUNG as Readonly<Record<string, (typeof FLUNG)[string] | undefined>>;

const isBoth = (r: (typeof FLUNG)[string]): r is readonly Flung[] => Array.isArray(r);

/** What the `nth` blow of a card throws, counted from 0; null for one that throws steam, embers or shot (blow.ts `shotOf`), and for none at all. */
export function flungOf(kind: string | null, played: boolean, nth = 0): Flung | null {
  const row = ROWS[kind ?? ""];
  if (row === undefined) return null;
  const list = isBoth(row) ? row : played ? row.played : row.coupled;
  return list[nth % list.length] ?? null;
}

/** The pictures a thing is made of, by their names in rail/fly-cuts.ts: a jaw above and one below, what falls out of a safe, the barbs of a wire. */
const PARTS: Readonly<Record<string, readonly string[]>> = {
  rope: [],
  milk: [],
  ash: [],
  sparks: [],
  carriage: [],
  punch: ["punch_down", "punch_up"],
  safe: ["safe", "safe_open", "hat", "note"],
  calf: ["calf", "coin"],
  pie: ["pie", "flower"],
  flame: ["flame", "hot_boot"],
  sack: ["sack", "note"],
};
export const partsOf = (thing: string): readonly string[] => PARTS[thing] ?? [thing];

/** Every picture a card can throw, from the hand or as a carriage. */
export function thrownBy(kind: string): readonly string[] {
  const row = ROWS[kind];
  if (row === undefined) return [];
  return [...new Set((isBoth(row) ? row : [...row.played, ...row.coupled]).flatMap((x) => partsOf(x.thing)))];
}
