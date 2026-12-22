// The game's card kinds and the Cinder, each a chassis face that hands the card to the train and its Played and Coupled
// acts at both tiers (types.ts `Act`): the cards as data. `words.ts` says them, `worth.ts` prices them.
//
// What every card here keeps: its Play is worth two to three activations of its Couple side, so a card laid on turn 1 or
// 2 pays more than the card played; a payoff that reads a stock spends it; an upgrade changes what multiplies.
//
// The owner's eight (LN216, LN217) keep his sentences on their Coupled faces at tier 0: `OWNER_WORDS`. A number of his
// moves only on evidence, with the reason beside it.

import type { ActionCardDef, CardFace, JunkCardDef } from "../../../../packages/core/src/index.ts";
import type { Act, ByTier, CardData, CowPlace, Hears, Paint, Route, Tally } from "../types.ts";
import { TRAIN } from "../types.ts";
import { flatActs } from "./data.ts";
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
const hit = (n: number, times?: number, fells?: readonly Act[]): Act => ({ do: "hit", n, ...(times === undefined ? {} : { times }), ...(fells === undefined ? {} : { fells }) });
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
  // 2026-12-22: 3, not 2. At 2 and 12 the three cards of his pitch lost to a pile of plain ones (80 to 90 at the start of Act 2; 94 so).
  coal_shovel: "Generate 3 Heat.",
  // 2026-12-13, LN216: "Steam Hammer: Spend 2 Heat to deal 12 damage."
  // 2026-12-22: 16, not 12, as above.
  steam_hammer: "Spend 2 Heat to deal 16 damage.",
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

const per = (n: number, tally: Tally): Act => ({ do: "hitPer", n, per: tally });
const blockPer = (n: number, tally: Tally): Act => ({ do: "blockPer", n, per: tally });
const hitAll = (n: number): Act => ({ do: "hitAll", n });
const cows = (n: number, on: CowPlace): Act => ({ do: "cows", n, on });
const on = (hears: Hears, then: readonly Act[]): Act => ({ do: "on", hears, then });
const ram = (lose: "all" | "half" | "none", bps: number): Act => ({ do: "ram", lose, bps });

/**
 * The cards. The 28 found before `first` stand at the grown pool's numbers wherever the act language says them; the
 * three it does not yet say keep a face of their own till the `rules` unit: Stoker's Pride, Dining Car's Played face and
 * Rivet Gun's two. A second number is the upgraded card's.
 */
export const KINDS: Readonly<Record<CardKey, Kind>> = {
  // ---- the starter (LN77): weak on purpose, a coupled starter at a third of its Play (14, decision 3)
  headbutt: { name: "Headbutt", rarity: "starter", cost: [1, 1], attack: true, aimed: true, paint: "azure", played: [[hit(6)], [hit(9)]], coupled: [[hit(2)], [hit(3)]] },
  brace: { name: "Brace", rarity: "starter", cost: [1, 1], attack: false, aimed: false, paint: "bone", played: [[block(5)], [block(8)]], coupled: [[block(2)], [block(3)]] },

  // ---- the owner's eight: Coupled faces as he worded them (OWNER_WORDS)
  // 2026-12-13, LN216: the owner's Coal Shovel, Coupled "Generate 2 Heat."; 3 since 2026-12-22 (OWNER_WORDS says why)
  coal_shovel: { name: "Coal Shovel", rarity: "common", cost: [1, 1], attack: false, aimed: false, paint: "lemon", route: "firebox", owner: "LN216", played: [[heat(5)], [heat(8)]], coupled: [[heat(3)], [heat(5)]] },
  // 2026-12-13, LN216: the owner's Steam Hammer, Coupled "Spend 2 Heat to deal 12 damage."; 16 since 2026-12-22
  steam_hammer: {
    name: "Steam Hammer", rarity: "common", cost: [1, 1], attack: true, aimed: true, paint: "azure", route: "firebox", owner: "LN216",
    played: [[{ do: "blast", part: 5, per: 4, plus: 5 }], [{ do: "blast", part: 5, per: 6, plus: 5 }]],
    coupled: [[spend(2, [hit(16)])], [spend(2, [hit(24)])]],
  },
  // 2026-12-13, LN216: the owner's Salvage Crew, Coupled "Whenever a carriage deals damage, draw a card."
  salvage_crew: { name: "Salvage Crew", rarity: "uncommon", cost: [1, 1], attack: false, aimed: false, paint: "jade", route: "dining", owner: "LN216", played: [[draw(1), { do: "drawPer", n: 1, per: "hitCars" }], [draw(2), { do: "drawPer", n: 1, per: "hitCars" }]], coupled: [[on("carHit", [draw(1)])], [on("carHit", [draw(1), block(2)])]] },
  // 2026-12-13, LN217: the owner's Double Shift, Coupled "Activate the preceding carriage again."
  double_shift: { name: "Double Shift", rarity: "uncommon", cost: [1, 1], attack: false, aimed: false, paint: "bone", route: "works", owner: "LN217", played: [[{ do: "fire", car: "rear" }], [{ do: "fire", car: "rear", times: 2 }]], coupled: [[{ do: "fire", car: "ahead" }], [{ do: "fire", car: "ahead", times: 2 }]] },
  // 2026-12-13, LN217: the owner's Dead Man's Switch, Coupled "When this carriage is destroyed, activate every other carriage."
  dead_mans_switch: {
    name: "Dead Man's Switch", rarity: "rare", cost: [1, 1], attack: false, aimed: false, paint: "bone", route: "works", owner: "LN217",
    played: [[{ do: "loose", car: "rear" }, { do: "fireAll" }], [{ do: "loose", car: "rear" }, { do: "fireAll", times: 2 }]],
    coupled: [[on("lost", [{ do: "fireAll" }])], [on("lost", [{ do: "fireAll", times: 2 }])]],
  },
  // 2026-12-13, LN217: the owner's Runaway Boiler, Coupled "Double your Heat. Take 1 damage for every 5 Heat remaining at end of turn."
  runaway_boiler: { name: "Runaway Boiler", rarity: "rare", cost: [1, 1], attack: false, aimed: false, paint: "lemon", route: "firebox", owner: "LN217", played: [[{ do: "doubleHeat" }, { do: "boiler" }], [{ do: "doubleHeat", by: 3 }, { do: "boiler" }]], coupled: [[{ do: "doubleHeat" }, { do: "boiler" }], [{ do: "doubleHeat", by: 3 }, { do: "boiler" }]] },
  // 2026-12-13, LN217: the owner's Dining Car, Coupled "Whenever you draw your third card this turn, gain 1 energy." (4, reading 3: the opening draw counts; fork F5)
  dining_car: { name: "Dining Car", rarity: "uncommon", cost: [1, 1], attack: false, aimed: false, paint: "jade", route: "dining", owner: "LN217", played: [[draw(2), energy(1)], [draw(3), energy(1)]], coupled: both([on("thirdDraw", [energy(1)])]) },
  // 2026-12-13, LN217: the owner's Coupling Rod, Coupled "Swap two carriages. Activate both." (4, reading 2: the cars either
  // side of it; at an end of the train the two nearest it, so his words hold wherever two other cars stand: A1, ask
  // T7-early-rod-ends, acts.ts `swapPair`)
  coupling_rod: { name: "Coupling Rod", rarity: "uncommon", cost: [1, 1], attack: false, aimed: false, paint: "bone", route: "works", owner: "LN217", played: [[{ do: "swap", which: "ends", fire: true }], [{ do: "swap", which: "ends", fire: true, again: true }]], coupled: [[{ do: "swap", which: "sides", fire: true }], [{ do: "swap", which: "sides", fire: true, again: true }]] },

  // ---- the three every judge named, mended (section 4)
  bellows: { name: "Bellows", rarity: "common", cost: [1, 1], attack: false, aimed: false, paint: "lemon", route: "firebox", played: [[heat(2), { do: "heatPer", n: 1, per: "heatRun" }], [heat(2), { do: "heatPer", n: 2, per: "heatRun" }]], coupled: [[heat(2, 4)], [heat(2, 6)]] },
  flywheel: { name: "Flywheel", rarity: "uncommon", cost: [1, 1], attack: true, aimed: true, paint: "azure", route: "works", played: [[hit(4), per(4, "repeatsTurn")], [hit(6), per(6, "repeatsTurn")]], coupled: [[per(3, "repeatsTurn")], [per(5, "repeatsTurn")]] },
  armour_plate: { name: "Armour Plate", rarity: "uncommon", cost: [1, 1], attack: false, aimed: false, paint: "bone", played: [[block(6), blockPer(6, "named")], [block(8), blockPer(8, "named")]], coupled: [[block(2), blockPer(3, "named")], [block(2), blockPer(5, "named")]] },

  // ---- the cards T4's examples need (section 4's list)
  rivet_gun: { name: "Rivet Gun", rarity: "common", cost: [1, 1], attack: true, aimed: true, paint: "azure", played: [[hit(3, 3)], [hit(4, 3)]], coupled: [[hit(3)], [hit(5)]] },
  mail_car: { name: "Mail Car", rarity: "common", cost: [1, 1], attack: false, aimed: false, paint: "jade", route: "dining", played: [[draw(2)], [draw(3)]], coupled: [[draw(1)], [draw(2)]] },
  firebox_blast: { name: "Firebox Blast", rarity: "uncommon", cost: [2, 2], attack: true, aimed: true, paint: "azure", route: "firebox", played: [[{ do: "blast", part: "all", per: 4 }], [{ do: "blast", part: "all", per: 5 }]], coupled: [[{ do: "blast", part: "half", per: 4 }], [{ do: "blast", part: "half", per: 5 }]] },
  whistle_stop: { name: "Whistle Stop", rarity: "uncommon", cost: [1, 1], attack: true, aimed: true, paint: "azure", route: "dining", played: [[per(7, "drawnPast")], [per(10, "drawnPast")]], coupled: [[per(6, "drawnPast")], [per(9, "drawnPast")]] },
  cut_loose: { name: "Cut Loose", rarity: "uncommon", cost: [0, 0], attack: false, aimed: false, paint: "bone", route: "works", played: [[{ do: "uncouple", car: "rear", to: "hand", then: [energy(1)] }], [{ do: "uncouple", car: "rear", to: "hand", then: [energy(2)] }]], coupled: [[{ do: "uncouple", car: "behind", to: "hand" }], [{ do: "uncouple", car: "behind", to: "hand", then: [energy(1)] }]] },
  open_her_up: { name: "Open Her Up", rarity: "uncommon", cost: [1, 1], attack: false, aimed: false, paint: "ash", route: "ash", played: [[{ do: "highball" }], [{ do: "highball", clean: true }]], coupled: [[{ do: "fire", car: "behind" }, { do: "throw", n: 1 }], [{ do: "fire", car: "behind", times: 2 }, { do: "throw", n: 1 }]] },
  ash_hopper: { name: "Ash Hopper", rarity: "uncommon", cost: [1, 1], attack: true, aimed: true, paint: "ash", route: "ash", played: [[burn("all", [hit(16)], [hit(6)])], [burn("all", [hit(23)], [hit(8)])]], coupled: [[burn("all", [hit(13)])], [burn("all", [hit(19)])]] },
  clinkers_rake: { name: "Clinker's Rake", rarity: "common", cost: [0, 0], attack: false, aimed: false, paint: "ash", route: "ash", played: [[burn(1, [heat(6), draw(1)], [heat(2)])], [burn(1, [heat(9), draw(1)], [heat(2)])]], coupled: [[burn(1, [heat(4), draw(1)])], [burn(1, [heat(6), draw(1)])]] },
  cowcatcher: { name: "Cowcatcher", rarity: "common", cost: [1, 1], attack: false, aimed: false, paint: "bone", played: [[block(8)], [block(11)]], coupled: [[block(3), on("stopped", [cows(1, "self")])], [block(3), on("stopped", [cows(2, "self")])]] },
  // The sight is the player's own now (types.ts `TrainState.aim`), so a Semaphore marks a foe and does not point the train.
  semaphore: { name: "Semaphore", rarity: "uncommon", cost: [0, 0], attack: false, aimed: true, paint: "bone", played: [[{ do: "flag", n: 2 }], [{ do: "flag", n: 3 }]], coupled: [[{ do: "flag", n: 1 }], [{ do: "flag", n: 1, all: true }]] },
  // LN211 (2026-12-13, the T4 fixer): a cow pun for a name, "Ram" before.
  ram: { name: "Steer Into It", rarity: "rare", cost: [2, 2], attack: true, aimed: true, paint: "azure", played: [[ram("all", 20000)], [ram("all", 30000)]], coupled: [[ram("half", 30000)], [ram("half", 40000)]] },

  // ---- six of draft-2's sample
  hot_box: { name: "Hot Box", rarity: "common", cost: [1, 1], attack: false, aimed: false, paint: "lemon", route: "firebox", played: [[heat(2), block(5)], [heat(3), block(7)]], coupled: [[heat(1), blockPer(2, "heatCars")], [heat(1), blockPer(3, "heatCars")]] },
  stokers_pride: { name: "Stoker's Pride", rarity: "rare", cost: [2, 2], attack: false, aimed: false, paint: "lemon", route: "firebox", played: [[heat(9)], [heat(13)]], coupled: [[on("carHeat", [heat(2)])], [on("carHeat", [heat(3)])]] },
  scalding_jet: { name: "Scalding Jet", rarity: "common", cost: [1, 1], attack: true, aimed: false, paint: "azure", route: "firebox", played: [[spend(2, [hitAll(12)], [hitAll(4)])], [spend(2, [hitAll(17)], [hitAll(5)])]], coupled: [[spend(2, [hitAll(7)])], [spend(2, [hitAll(10)])]] },
  pressure_valve: { name: "Pressure Valve", rarity: "common", cost: [0, 0], attack: false, aimed: false, paint: "jade", route: "dining", played: [[spend(3, [draw(2), energy(1)])], [spend(2, [draw(2), energy(1)])]], coupled: [[spend(3, [draw(1), energy(1)])], [spend(2, [draw(1), energy(1)])]] },
  spark_shower: { name: "Spark Shower", rarity: "uncommon", cost: [1, 1], attack: true, aimed: false, paint: "ash", route: "ash", played: [[burn("all", [hitAll(8)], [hitAll(5)])], [burn("all", [hitAll(12)], [hitAll(7)])]], coupled: [[burn(1, [hitAll(9)])], [burn(1, [hitAll(13)])]] },
  blowdown: { name: "Blowdown", rarity: "uncommon", cost: [0, 0], attack: false, aimed: false, paint: "ash", route: "ash", played: [[{ do: "throw", n: 2 }, energy(2)], [{ do: "throw", n: 2 }, energy(3)]], coupled: [[{ do: "throw", n: 1 }, energy(1)], [{ do: "throw", n: 1 }, energy(1), draw(1)]] },

  // ---- the nine of `first` (2026-12-22)
  well_done: { name: "Well Done", rarity: "common", cost: [2, 2], attack: true, aimed: true, paint: "azure", route: "firebox", played: [[hit(15, undefined, [energy(2), draw(1)])], [hit(20, undefined, [energy(2), draw(1)])]], coupled: [[{ do: "if", when: { is: "heat", n: 8 }, then: [{ do: "blast", part: "all", per: 4 }] }], [{ do: "if", when: { is: "heat", n: 8 }, then: [{ do: "blast", part: "all", per: 6 }] }]] },
  trip_hammer: { name: "Trip Hammer", rarity: "common", cost: [1, 1], attack: true, aimed: true, paint: "azure", route: "works", played: [[hit(6), { do: "if", when: { is: "repeated" }, then: [hit(6)] }], [hit(8), { do: "if", when: { is: "repeated" }, then: [hit(8)] }]], coupled: [[hit(4), { do: "on", hears: "cardPlayed", first: 1, then: [{ do: "again" }] }], [hit(4), { do: "on", hears: "cardPlayed", first: 2, then: [{ do: "again" }] }]] },
  kitchen_car: { name: "Kitchen Car", rarity: "uncommon", cost: [1, 1], attack: true, aimed: true, paint: "azure", route: "dining", played: [[per(4, "cardsPlayed")], [per(6, "cardsPlayed")]], coupled: [[on("cardPlayed", [hit(3)])], [on("cardPlayed", [hit(5)])]] },
  ash_blanket: { name: "Ash Blanket", rarity: "common", cost: [1, 1], attack: false, aimed: false, paint: "bone", route: "ash", played: [[block(7), blockPer(5, "cinders")], [block(9), blockPer(7, "cinders")]], coupled: [[block(2), on("burned", [block(6)])], [block(3), on("burned", [block(9)])]] },
  cow_tipping: { name: "Cow Tipping", rarity: "uncommon", cost: [1, 1], attack: true, aimed: true, paint: "azure", played: [[ram("none", 10000)], [ram("none", 15000)]], coupled: [[ram("none", 5000)], [ram("none", 10000)]] },
  powder_car: { name: "Powder Car", rarity: "common", cost: [1, 1], attack: true, aimed: false, paint: "azure", played: [[hitAll(6)], [hitAll(9)]], coupled: [[on("lost", [hitAll(15)])], [on("lost", [hitAll(24)])]] },
  kerosene: { name: "Kerosene", rarity: "common", cost: [0, 0], attack: false, aimed: false, paint: "ash", played: [[{ do: "light", which: "rear", n: 2 }], [{ do: "light", which: "rear", n: 3 }]], coupled: [[{ do: "light", which: "ahead" }], [{ do: "light", which: "sides" }]] },
  cowhand: { name: "Cowhand", rarity: "common", cost: [1, 1], attack: true, aimed: true, paint: "azure", played: [[hit(7), cows(1, "front")], [hit(9), cows(2, "front")]], coupled: [[hit(2), cows(1, "self")], [hit(2), cows(2, "self")]] },
  buckshot: { name: "Buckshot", rarity: "uncommon", cost: [1, 1], attack: true, aimed: true, paint: "azure", played: [[hit(2, 5)], [hit(2, 7)]], coupled: [[hit(1, 3)], [hit(1, 4)]] },
};

/** A kind's chassis face at a tier: its cost, and the one operation that hands the card to the train (aimed where its Played face is). */
function faceAt(k: Kind, tier: 0 | 1): CardFace {
  const op = k.aimed ? { op: "mech" as const, id: TRAIN, ev: "play", n: 0, target: { sel: "chosen" as const } } : { op: "mech" as const, id: TRAIN, ev: "play", n: 0 };
  return { cost: k.cost[tier], keywords: [], effect: [op] };
}

/** What makes Heat, grows it or answers for it, and what only says when: a card of these alone does nothing until another spends Heat. */
const MAKES_HEAT: ReadonlySet<Act["do"]> = new Set<Act["do"]>(["heat", "heatPer", "doubleHeat", "boiler", "on", "if", "burn"]);
const SPENDS_HEAT: ReadonlySet<Act["do"]> = new Set<Act["do"]>(["spend", "blast"]);

/** What core's offers read of a kind (core CardDef `onlyMakes`, `spends`), from the acts of its faces: whether Heat is all it makes, and whether it spends Heat. */
function heatOf(k: Kind): Pick<ActionCardDef, "onlyMakes" | "spends"> {
  const acts = [...k.played, ...k.coupled].flatMap(flatActs);
  if (acts.some((a) => SPENDS_HEAT.has(a.do))) return { spends: ["heat"] };
  return acts.every((a) => MAKES_HEAT.has(a.do)) ? { onlyMakes: "heat" } : {};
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
    ...heatOf(k),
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
