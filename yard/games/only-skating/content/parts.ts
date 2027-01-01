// The board parts, the run's relics: each one's name, rarity and the place it comes from. What a part says and does is the
// line's (mechanics/line/parts.ts), which reads each by its key at the point of its rules, with its numbers in the line's
// tuning (`LineTuning.parts`, which a fork's arm sets by path). A part whose rule is the run's own (how a reward is taken,
// what a fix does) carries it as a static here.
//
// A part carries no `says`: core words a relic with no `says` through its module (`Mechanic.relicText`), which reads the
// game's own tuning, so the words follow an arm that changes a part's number or its rule (synthesis 3).
//
// Where a part comes from is half of what it does (docs/yard/only-skating/pool.md, "The parts"):
// - `run`: the first stash draws its three from these; later they are found as any other part is;
// - `shop`: one of a shop's three is always one of these, and nothing else gives them (core's rarity `fence`);
// - a fight: a hard foe's or a boss's own part is always one of those he offers, and nobody else has it (`too`: anybody);
// - a spot's trick (mechanics/line/spots.ts): what it pays, and nothing else has it;
// - `road`: the undercity holds one of these a run, past The Great No (map.ts `detours`): somebody who quits and comes up with her;
// - none of these: any shop or hard fight, or any boss for a boss's;
// - `found`, a boss's as well: each act has one of these at most, drawn as the run is dealt, on a hard fight's table.
// None waits for an act. The owner, 2026-12-27 (BRIEF 5.236): "if you find a combo enabler early you can build your run around
// it. ... it's totally fine to allow a skilled player to just get lucky!" What keeps a great one seldom is how rare it is.

import type { EconomyField, RelicDef, RelicPlace, RelicRarity } from "../../../packages/core/src/index.ts";
import type { PartKey } from "./keys.ts";
import { LINE_TUNING } from "../mechanics/line/tuning.ts";
import { PART_KEYS, fight, part } from "./keys.ts";

export type PartFrom = "run" | "shop" | "road" | { readonly fight: string | readonly string[]; readonly too?: true } | { readonly trick: string };
export type PartSpec = {
  readonly name: string;
  readonly rarity: Exclude<RelicRarity, "fence">;
  readonly from?: PartFrom;
  /** A boss's part a whole deck is built round: seldom, it lies on the road too, before its boss (core `Economy.finds`). */
  readonly found?: true;
  /** The rules of the run it switches on, each with the number it sets. */
  readonly run?: Partial<Readonly<Record<EconomyField, number>>>;
  /** What it adds to her most health as she gets it, or takes from it. */
  readonly most?: number;
};

export const PARTS: Readonly<Record<PartKey, PartSpec>> = {
  bell_metal_bearings: { name: "Bell-Metal Bearings", rarity: "boss", found: true },
  folded_deck: { name: "Folded Deck", rarity: "uncommon" },
  slate_tape: { name: "Slate Tape", rarity: "common" },
  organ_trucks: { name: "Organ Trucks", rarity: "common", from: { fight: "a1-walker", too: true } },
  // The owner's (LN603), these two: by the blessings she holds.
  gods_wheels: { name: "The Dark God's Wheels", rarity: "boss", found: true },
  cracked_deck: { name: "Cracked Deck", rarity: "rare" },
  wire_pads: { name: "Spare Pads", rarity: "common" },
  shrine_nose: { name: "Shrine Nose", rarity: "common" },
  brass_kicktail: { name: "Brass Kicktail", rarity: "uncommon" },
  toe_caps: { name: "Toe Caps", rarity: "common" },
  night_wheels: { name: "Night Wheels", rarity: "uncommon" },
  marble_bearings: { name: "Marble Bearings", rarity: "uncommon" },
  patchwork_deck: { name: "Patchwork Deck", rarity: "rare" },
  trench_wheels: { name: "Trench Wheels", rarity: "boss" },
  flat_bar: { name: "Flat Bar", rarity: "boss", found: true },
  razor_tail: { name: "Razor Tail", rarity: "boss", found: true },
  strongbox: { name: "The Strongbox", rarity: "boss", from: { fight: "a1-boss" } },
  // The Levy towed it as far as the road went (docs/yard/only-skating/story/reasons.md).
  wood_chipper: { name: "Wood Chipper", rarity: "rare", from: { fight: "a2-road", too: true } },
  provosts_whistle: { name: "The Provost's Whistle", rarity: "common", from: { fight: "a1-example" } },
  shopping_cart: { name: "Shopping Cart", rarity: "uncommon", from: "shop", run: { wholeOffer: 1 } },
  bail_money: { name: "Bail Money", rarity: "uncommon", from: "shop" },
  stencil: { name: "Stencil", rarity: "common", from: "shop", run: { fixCopies: 1 } },
  locals_only: { name: "Locals Only", rarity: "common", from: "run" },
  long_ride_home: { name: "Long Ride Home", rarity: "rare", from: "run" },
  cargo_shorts: { name: "Cargo Shorts", rarity: "boss", found: true },
  blood_tape: { name: "Blood Tape", rarity: "boss", found: true },
  dumpster_key: { name: "Dumpster Key", rarity: "uncommon", from: "run", run: { passRemoves: 1, passCosts: LINE_TUNING.parts.keyCoin } },
  sponsors_sticker: { name: "Pay to Play", rarity: "uncommon", from: "shop" },
  knee_pads: { name: "Knee Pads", rarity: "common" },
  double_set: { name: "Double Set", rarity: "boss", found: true },
  bolts: { name: "Bolts", rarity: "rare" },
  training_wheels: { name: "Training Wheels", rarity: "rare", from: "run" },
  cleaver: { name: "The Cleaver", rarity: "boss", from: { fight: "a2-boss" }, found: true },
  grip_tape_halo: { name: "Grip Tape Halo", rarity: "boss", found: true },
  thin_soles: { name: "Thin Soles", rarity: "boss", most: -LINE_TUNING.parts.thinHealth },
  bald_grip_tape: { name: "Bald Grip Tape", rarity: "uncommon", from: "run" },
  best_trick_medal: { name: "Best Trick Medal", rarity: "uncommon" },
  pit_pass: { name: "Mosh Pit Pass", rarity: "uncommon" },
  swellbow: { name: "Swellbow", rarity: "common" },
  no_skating_sign: { name: "No Skating Sign", rarity: "common", from: { fight: "a1-under-last" } },
  // The rope round the bitten stair (line/spots2.ts, Acquired), and nowhere else.
  velvet_rope: { name: "Velvet Rope", rarity: "uncommon", from: { trick: "a2-rubble" } },
  heavy_wheels: { name: "Heavy Wheels", rarity: "common", from: "run" },
  kicker: { name: "Kicker", rarity: "common" },
  sawdust: { name: "Sawdust", rarity: "common" },
  loose_trucks: { name: "Loose Trucks", rarity: "boss" },
  twin_tail: { name: "Twin Tail", rarity: "boss", found: true },
  pro_model: { name: "Pro Model", rarity: "rare" },
  crossed_ledger: { name: "Hit List", rarity: "rare" },
  worn_in_deck: { name: "Worn-In Deck", rarity: "rare", from: "run" },
  two_tone_deck: { name: "Two-Tone Deck", rarity: "rare" },
  notched_deck: { name: "Notched Deck", rarity: "rare", from: { fight: "a2-hunt", too: true } },
  hat_on_the_ground: { name: "Hat on the Ground", rarity: "rare", from: "shop", run: { noFightGold: 1 } },
  unbending_plate: { name: "Unbending Plate", rarity: "rare", from: { fight: "a1-orders" } },
  bolt_cutters: { name: "Bolt Cutters", rarity: "uncommon", run: { anyStop: 1 } },
  all_nighter: { name: "Double Shift", rarity: "uncommon", run: { noRest: 1, studyUpgrades: LINE_TUNING.parts.allNighter } },
  // The board it is off was taken in the middle of a line (round.md): in the pile the Wood Chipper stands on, and nowhere else for sure.
  // From 29 to 31 December 2026 it lay at Load-Bearing in Act 3 too, on the table of every run that came there: the strongest player
  // had it in 30 of 39 runs on Hard, and won 19 of those 30 and 2 of the other nine.
  no_brakes: { name: "No Brakes", rarity: "rare", from: { fight: "a2-road", too: true } },
  can_of_worms: { name: "Can of Worms", rarity: "boss", from: "road" },
  finders_keepers: { name: "Finders Keepers", rarity: "boss", from: "road" },
  stamp_of_approval: { name: "Clutch", rarity: "boss", from: "road" },
  jammed_scoreboard: { name: "Jammed Scoreboard", rarity: "rare" },
  hand_me_downs: { name: "Hand-Me-Downs", rarity: "rare" },
  tow_rope: { name: "Tow Rope", rarity: "uncommon" },
  magazine_shin_guards: { name: "Magazine Shin Guards", rarity: "uncommon" },
};

/** Where a part comes from, as core reads it; undefined for one dealt anywhere, and for a shop's, whose rarity says it. */
function placeOf(from: PartFrom | undefined): RelicPlace | undefined {
  if (from === undefined || from === "shop" || from === "run") return undefined;
  if (from === "road") return { at: "road" };
  if ("trick" in from) return { at: "case", cases: [fight(from.trick)] };
  return { at: "case", cases: [from.fight].flat().map(fight), ...(from.too === true ? { too: true as const } : {}) };
}

/** The relic a part makes. Its words are the line's (`relicText`). */
export function partDefOf(key: PartKey): RelicDef {
  const p = PARTS[key];
  const place = placeOf(p.from);
  return {
    id: part(key),
    name: p.name,
    rarity: p.from === "shop" ? "fence" : p.rarity,
    passives: { triggers: [], statics: Object.entries(p.run ?? {}).map(([field, set]) => ({ mod: "economy" as const, field: field as EconomyField, set })) },
    ...(place === undefined ? {} : { place }),
    ...(p.found === true ? { found: true as const } : {}),
    ...(p.most === undefined ? {} : { maxHp: p.most }),
  };
}

/** Every part, in keys.ts's order. */
export const RELICS: readonly RelicDef[] = PART_KEYS.map(partDefOf);

/** The parts a run starts from (`run`): the first stash draws its three of these, so the first part she picks changes the run. */
export const RUN_PARTS = PART_KEYS.filter((k) => PARTS[k].from === "run").map(part);
