// The probe pack's 30 card kinds and the Cinder (docs/yard/last-train/mechanic/synthesis.md section 4, with its four
// rules), each a chassis face that hands the card to the train and its Played and Coupled acts at both tiers. A3
// writes the pool; these are the probe's, at draft numbers. Owned by the T4 architect: a unit that finds a number or an
// act wrong says so in its result, and the integrator changes it here.
//
// The four rules every card here keeps (section 4): a card with no partner runs for about a third of its Play; a bigger
// Run reads a partner count made this run or this turn (types.ts `Tally`); a payoff that reads a stock spends it; a
// Played face that fires cars gives up a car or pays for each.
//
// The owner's eight (LN216, LN217) keep his words on their Coupled faces at tier 0, exactly: `OWNER_WORDS`. Their costs
// and Played faces are the stage's (synthesis section 4). Each number of his moves only on evidence, with its cause in
// run/changes.tsv (P8).

import type { ActionCardDef, CardFace, JunkCardDef } from "../../../../packages/core/src/index.ts";
import type { Act, ByTier, CardData, Paint, Route } from "../types.ts";
import { TRAIN } from "../types.ts";
import type { CardKey } from "../../content/keys.ts";
import { CARD_KEYS, CINDER, card } from "../../content/keys.ts";

/** One kind: its name and rarity, its cost at each tier, whether it is an attack, whether its Played face is aimed at a foe, its paint and route, and its acts. */
export type Kind = {
  readonly name: string;
  readonly rarity: "starter" | "common" | "uncommon" | "rare";
  readonly cost: ByTier<number>;
  readonly attack: boolean;
  readonly aimed: boolean;
  readonly paint: Paint;
  readonly route?: Route;
  readonly owner?: "LN216" | "LN217";
  readonly played: ByTier<readonly Act[]>;
  readonly coupled: ByTier<readonly Act[]>;
};

const both = <T>(x: T): ByTier<T> => [x, x];
const hit = (n: number, times?: number): Act => (times === undefined ? { do: "hit", n } : { do: "hit", n, times });
const block = (n: number): Act => ({ do: "block", n });
const heat = (n: number, ifAhead?: number): Act => (ifAhead === undefined ? { do: "heat", n } : { do: "heat", n, ifAhead });
const draw = (n: number): Act => ({ do: "draw", n });
const energy = (n: number): Act => ({ do: "energy", n });
const spend = (n: number, then: readonly Act[], otherwise?: readonly Act[]): Act => (otherwise === undefined ? { do: "spend", heat: n, then } : { do: "spend", heat: n, then, else: otherwise });
const burn = (n: 1 | "all", each: readonly Act[], otherwise?: readonly Act[]): Act => (otherwise === undefined ? { do: "burn", n, each } : { do: "burn", n, each, else: otherwise });

/**
 * The owner's words for his eight cards' Coupled faces at tier 0, exactly as he gave them (LN216, LN217). The train's
 * words (`train/words.ts`) give these Coupled faces these words, and promise 14's example holds them to this table.
 */
export const OWNER_WORDS: Readonly<Partial<Record<CardKey, string>>> = {
  // 2026-12-13, LN216 (example, loose; built first exactly as given): "Coal Shovel: Generate 2 Heat."
  coal_shovel: "Generate 2 Heat.",
  // 2026-12-13, LN216: "Steam Hammer: Spend 2 Heat to deal 12 damage."
  steam_hammer: "Spend 2 Heat to deal 12 damage.",
  // 2026-12-13, LN216: "Salvage Crew: Whenever a carriage deals damage, draw a card."
  salvage_crew: "Whenever a carriage deals damage, draw a card.",
  // 2026-12-13, LN217: "Double Shift: Activate the preceding carriage again."
  double_shift: "Activate the preceding carriage again.",
  // 2026-12-13, LN217: "Dead Man's Switch: When this carriage is destroyed, activate every other carriage."
  dead_mans_switch: "When this carriage is destroyed, activate every other carriage.",
  // 2026-12-13, LN217: "Runaway Boiler: Double your Heat. Take 1 damage for every 5 Heat remaining at end of turn."
  runaway_boiler: "Double your Heat. Take 1 damage for every 5 Heat remaining at end of turn.",
  // 2026-12-13, LN217: "Dining Car: Whenever you draw your third card this turn, gain 1 energy."
  dining_car: "Whenever you draw your third card this turn, gain 1 energy.",
  // 2026-12-13, LN217: "Coupling Rod: Swap two carriages. Activate both."
  coupling_rod: "Swap two carriages. Activate both.",
};

export const KINDS: Readonly<Record<CardKey, Kind>> = {
  // ---- the starter (LN77): weak on purpose, a coupled starter at a third of its Play (14, decision 3)
  headbutt: { name: "Headbutt", rarity: "starter", cost: [1, 1], attack: true, aimed: true, paint: "azure", played: [[hit(6)], [hit(9)]], coupled: [[hit(2)], [hit(3)]] },
  brace: { name: "Brace", rarity: "starter", cost: [1, 1], attack: false, aimed: false, paint: "bone", played: [[block(5)], [block(8)]], coupled: [[block(2)], [block(3)]] },

  // ---- the owner's eight: Coupled faces as he worded them (OWNER_WORDS)
  // 2026-12-13, LN216: the owner's Coal Shovel, Coupled "Generate 2 Heat."
  coal_shovel: { name: "Coal Shovel", rarity: "common", cost: [1, 1], attack: false, aimed: false, paint: "lemon", route: "firebox", owner: "LN216", played: [[heat(3)], [heat(4)]], coupled: [[heat(2)], [heat(3)]] },
  // 2026-12-13, LN216: the owner's Steam Hammer, Coupled "Spend 2 Heat to deal 12 damage."
  steam_hammer: {
    name: "Steam Hammer", rarity: "common", cost: [1, 1], attack: true, aimed: true, paint: "azure", route: "firebox", owner: "LN216",
    played: [[spend(2, [hit(12)], [hit(4)])], [spend(2, [hit(16)], [hit(5)])]],
    coupled: [[spend(2, [hit(12)])], [spend(2, [hit(16)])]],
  },
  // 2026-12-13, LN216: the owner's Salvage Crew, Coupled "Whenever a carriage deals damage, draw a card."
  salvage_crew: { name: "Salvage Crew", rarity: "uncommon", cost: [1, 1], attack: false, aimed: false, paint: "jade", route: "dining", owner: "LN216", played: [[draw(2)], [draw(3)]], coupled: both([{ do: "on", hears: "carHit", then: [draw(1)] }]) },
  // 2026-12-13, LN217: the owner's Double Shift, Coupled "Activate the preceding carriage again."
  double_shift: { name: "Double Shift", rarity: "uncommon", cost: [1, 0], attack: false, aimed: false, paint: "bone", route: "works", owner: "LN217", played: both([{ do: "fire", car: "rear" }]), coupled: both([{ do: "fire", car: "ahead" }]) },
  // 2026-12-13, LN217: the owner's Dead Man's Switch, Coupled "When this carriage is destroyed, activate every other carriage."
  dead_mans_switch: {
    name: "Dead Man's Switch", rarity: "rare", cost: [1, 0], attack: false, aimed: false, paint: "bone", route: "works", owner: "LN217",
    played: both([{ do: "loose", car: "rear" }, { do: "fireAll" }]),
    coupled: both([{ do: "on", hears: "lost", then: [{ do: "fireAll" }] }]),
  },
  // 2026-12-13, LN217: the owner's Runaway Boiler, Coupled "Double your Heat. Take 1 damage for every 5 Heat remaining at end of turn."
  runaway_boiler: { name: "Runaway Boiler", rarity: "rare", cost: [1, 0], attack: false, aimed: false, paint: "lemon", route: "firebox", owner: "LN217", played: both([{ do: "doubleHeat" }, { do: "boiler" }]), coupled: both([{ do: "doubleHeat" }, { do: "boiler" }]) },
  // 2026-12-13, LN217: the owner's Dining Car, Coupled "Whenever you draw your third card this turn, gain 1 energy." (4, reading 3: the opening draw counts; fork F5)
  dining_car: { name: "Dining Car", rarity: "uncommon", cost: [1, 1], attack: false, aimed: false, paint: "jade", route: "dining", owner: "LN217", played: [[draw(2), energy(1)], [draw(3), energy(1)]], coupled: both([{ do: "on", hears: "thirdDraw", then: [energy(1)] }]) },
  // 2026-12-13, LN217: the owner's Coupling Rod, Coupled "Swap two carriages. Activate both." (4, reading 2: the cars either
  // side of it; at an end of the train the two nearest it, so his words hold wherever two other cars stand: A1, ask
  // T7-early-rod-ends, acts.ts `swapPair`)
  coupling_rod: { name: "Coupling Rod", rarity: "uncommon", cost: [1, 0], attack: false, aimed: false, paint: "bone", route: "works", owner: "LN217", played: both([{ do: "swap", which: "ends", fire: true }]), coupled: both([{ do: "swap", which: "sides", fire: true }]) },

  // ---- the three every judge named, mended (section 4)
  bellows: { name: "Bellows", rarity: "common", cost: [1, 1], attack: false, aimed: false, paint: "lemon", route: "firebox", played: [[heat(4)], [heat(6)]], coupled: [[heat(1, 3)], [heat(2, 3)]] },
  flywheel: {
    name: "Flywheel", rarity: "uncommon", cost: [1, 1], attack: true, aimed: true, paint: "azure", route: "works",
    played: [[hit(4), { do: "hitPer", n: 4, per: "repeatsTurn" }], [hit(6), { do: "hitPer", n: 6, per: "repeatsTurn" }]],
    coupled: [[{ do: "hitPer", n: 4, per: "repeatsRun" }], [{ do: "hitPer", n: 6, per: "repeatsRun" }]],
  },
  // LN285: built as section 4 words it ("3 Block for each car a foe's intent names this turn"), fork armour-plate. T5 r1
  // finding 10: at 2 energy it gave less Block than a Cowcatcher; at 1 energy, 10 Block and 4 a named car it gives more
  // Alongside (20.6 to 20.4) and Aboard (33.0 to 31.4), and about as much Ahead (61.5 to 62.0).
  armour_plate: { name: "Armour Plate", rarity: "uncommon", cost: [1, 1], attack: false, aimed: false, paint: "bone", played: [[block(10)], [block(13)]], coupled: [[{ do: "blockPer", n: 4, per: "named" }], [{ do: "blockPer", n: 5, per: "named" }]] },

  // ---- the cards T4's examples need (section 4's list)
  rivet_gun: { name: "Rivet Gun", rarity: "common", cost: [1, 1], attack: true, aimed: true, paint: "azure", played: [[hit(3, 3)], [hit(4, 3)]], coupled: [[hit(3)], [hit(4)]] },
  mail_car: { name: "Mail Car", rarity: "common", cost: [1, 0], attack: false, aimed: false, paint: "jade", route: "dining", played: both([draw(2)]), coupled: both([draw(1)]) },
  firebox_blast: { name: "Firebox Blast", rarity: "uncommon", cost: [2, 2], attack: true, aimed: true, paint: "azure", route: "firebox", played: [[{ do: "blast", part: "all", per: 3 }], [{ do: "blast", part: "all", per: 4 }]], coupled: [[{ do: "blast", part: "half", per: 3 }], [{ do: "blast", part: "half", per: 4 }]] },
  whistle_stop: { name: "Whistle Stop", rarity: "uncommon", cost: [1, 1], attack: true, aimed: true, paint: "azure", route: "dining", played: [[{ do: "hitPer", n: 6, per: "drawnPast" }], [{ do: "hitPer", n: 8, per: "drawnPast" }]], coupled: [[{ do: "hitPer", n: 6, per: "drawnPast" }], [{ do: "hitPer", n: 8, per: "drawnPast" }]] },
  cut_loose: { name: "Cut Loose", rarity: "uncommon", cost: [0, 0], attack: false, aimed: false, paint: "bone", route: "works", played: [[{ do: "uncouple", car: "rear", to: "hand", then: [energy(1)] }], [{ do: "uncouple", car: "rear", to: "hand", then: [energy(2)] }]], coupled: both([{ do: "uncouple", car: "behind", to: "hand" }]) },
  open_her_up: { name: "Open Her Up", rarity: "uncommon", cost: [1, 0], attack: false, aimed: false, paint: "ash", route: "ash", played: both([{ do: "highball" }]), coupled: both([{ do: "fire", car: "behind" }, { do: "throw", n: 1 }]) },
  // LN285 fork hopper: closed by T5 r1 on `every`, its car burns every Cinder in the hand each pass. T5 r1 finding 11: the
  // route's stock is about a Cinder a turn, so a Cinder pays more than a Rivet Gun's hit and a hopper with none still
  // hits; the Ash deck now deals +5.51 a turn over the Rivet Gun deck by the highball player, +0.06 by the reference one.
  ash_hopper: { name: "Ash Hopper", rarity: "uncommon", cost: [1, 1], attack: true, aimed: true, paint: "ash", route: "ash", played: [[burn("all", [hit(12)], [hit(4)])], [burn("all", [hit(15)], [hit(5)])]], coupled: [[burn("all", [hit(10)])], [burn("all", [hit(12)])]] },
  clinkers_rake: { name: "Clinker's Rake", rarity: "common", cost: [0, 0], attack: false, aimed: false, paint: "ash", route: "ash", played: [[burn(1, [heat(3)], [heat(1)])], [burn(1, [heat(4)], [heat(1)])]], coupled: [[burn(1, [heat(2)])], [burn(1, [heat(3)])]] },
  cowcatcher: { name: "Cowcatcher", rarity: "common", cost: [1, 1], attack: false, aimed: false, paint: "bone", played: [[block(8)], [block(11)]], coupled: [[block(3)], [block(4)]] },
  semaphore: { name: "Semaphore", rarity: "uncommon", cost: [0, 0], attack: false, aimed: true, paint: "bone", played: both([{ do: "aim", at: "target" }]), coupled: both([{ do: "aim", at: "weakest" }]) },
  // LN141: Steer Into It spends the Block it converts. LN211 (2026-12-13, the T4 fixer): a cow pun for a name, "Ram" before.
  ram: { name: "Steer Into It", rarity: "rare", cost: [2, 2], attack: true, aimed: true, paint: "azure", played: [[{ do: "ram", lose: "all", bps: 15000 }], [{ do: "ram", lose: "all", bps: 20000 }]], coupled: [[{ do: "ram", lose: 5, hit: 11 }], [{ do: "ram", lose: 5, hit: 14 }]] },

  // ---- six of draft-2's sample, under the four rules
  hot_box: { name: "Hot Box", rarity: "common", cost: [1, 1], attack: false, aimed: false, paint: "lemon", route: "firebox", played: [[heat(2), block(5)], [heat(3), block(7)]], coupled: [[heat(1), block(2)], [heat(1), block(3)]] },
  stokers_pride: { name: "Stoker's Pride", rarity: "rare", cost: [2, 2], attack: false, aimed: false, paint: "lemon", route: "firebox", played: [[heat(6)], [heat(8)]], coupled: both([{ do: "on", hears: "carHeat", then: [heat(1)] }]) },
  scalding_jet: { name: "Scalding Jet", rarity: "common", cost: [1, 1], attack: true, aimed: false, paint: "azure", route: "firebox", played: [[spend(2, [{ do: "hitAll", n: 7 }], [{ do: "hitAll", n: 3 }])], [spend(2, [{ do: "hitAll", n: 9 }], [{ do: "hitAll", n: 4 }])]], coupled: [[spend(2, [{ do: "hitAll", n: 6 }])], [spend(2, [{ do: "hitAll", n: 8 }])]] },
  pressure_valve: { name: "Pressure Valve", rarity: "common", cost: [0, 0], attack: false, aimed: false, paint: "jade", route: "dining", played: [[spend(3, [draw(2), energy(1)])], [spend(3, [draw(3), energy(1)])]], coupled: both([spend(3, [draw(1), energy(1)])]) },
  spark_shower: { name: "Spark Shower", rarity: "uncommon", cost: [1, 1], attack: true, aimed: false, paint: "ash", route: "ash", played: [[burn("all", [{ do: "hitAll", n: 3 }])], [burn("all", [{ do: "hitAll", n: 4 }])]], coupled: [[burn(1, [{ do: "hitAll", n: 5 }])], [burn(1, [{ do: "hitAll", n: 6 }])]] },
  blowdown: { name: "Blowdown", rarity: "uncommon", cost: [0, 0], attack: false, aimed: false, paint: "ash", route: "ash", played: [[{ do: "throw", n: 2 }, energy(2)], [{ do: "throw", n: 2 }, energy(3)]], coupled: both([{ do: "throw", n: 1 }, energy(1)]) },
};

/** A kind's chassis face at a tier: its cost, and the one operation that hands the card to the train (aimed where its Played face is). */
function faceAt(k: Kind, tier: 0 | 1): CardFace {
  const op = k.aimed ? { op: "mech" as const, id: TRAIN, ev: "play", n: 0, target: { sel: "chosen" as const } } : { op: "mech" as const, id: TRAIN, ev: "play", n: 0 };
  return { cost: k.cost[tier], keywords: [], effect: [op] };
}

/** The card definition of a kind: both chassis faces, and its train data. */
export function cardDefOf(key: CardKey): ActionCardDef {
  const k = KINDS[key];
  const data: CardData = {
    key,
    paint: k.paint,
    ...(k.route === undefined ? {} : { route: k.route }),
    ...(k.owner === undefined ? {} : { owner: k.owner }),
    played: k.played,
    coupled: k.coupled,
  };
  return {
    id: card(key),
    name: k.name,
    rarity: k.rarity,
    archetype: k.rarity === "starter" ? "starter" : "neutral",
    type: k.attack ? "attack" : "skill",
    symbols: [],
    base: faceAt(k, 0),
    upgraded: faceAt(k, 1),
    mech: { [TRAIN]: data },
  } as ActionCardDef;
}

/** The Cinder (3.6): junk, gone when the fight ends. Its words are the train's (`train/words.ts`). */
export const CINDER_DEF: JunkCardDef = {
  type: "junk",
  id: CINDER,
  name: "Cinder",
  rarity: "special",
  leaves: "encounter",
  says: "Ash from running flat out: it clogs your hand and burns you if you hold it.",
};

/** Every card the probe pack deals, the Cinder last. */
export const CARD_DEFS: readonly (ActionCardDef | JunkCardDef)[] = [...CARD_KEYS.map(cardDefOf), CINDER_DEF];
