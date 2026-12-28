// The game's fittings, each a row: its name, its rarity and its rules (mechanics/language.ts `Rule`), read as the Couple
// side of a carriage that never leaves and never activates. No fitting has code of its own: what one needs is a word that
// holds or a thing that is heard. relics.ts makes the game's relics of the rows; the relic's words are its rules', or its
// own sentence (`says`) with their numbers marked (mechanics/train/own.ts).
//
// A common one is a small thing at a fight's start or softens one cost. An uncommon one changes what a card or a stop is
// worth. A rare one is worth a card every turn. A boss's is the largest, most of them take something, and only a boss
// gives one: hard fights, finds and shops roll the other three rarities. None waits for a later act (the owner, 27 December
// 2026: "if you find a combo enabler early you can build your run around it"): how rare it is, is its price.

import type { RelicRarity } from "../../../packages/core/src/index.ts";
import type { Rule } from "../mechanics/types.ts";

/**
 * A fitting. `berth`: it holds a card for one of so many of the front carriages, the one thing no rule says
 * (mechanics/train/runstate.ts).
 */
export type FittingRow = { readonly name: string; readonly rarity: RelicRarity; readonly rules: readonly Rule[]; readonly says?: string; readonly berth?: number };
export type FittingRows = Readonly<Record<string, FittingRow>>;

/** Each by its key, which is its relic's id and names its picture. */
export const FITTINGS = {
  // Common.
  big_stack: { name: "Big Stack", rarity: "common", rules: [{ do: "while", what: "softer", n: 1 }, { do: "while", what: "firstHeat", n: 1 }] },
  brass_boiler: { name: "Brass Boiler", rarity: "common", rules: [{ do: "on", hears: "turnStart", every: 3, inFight: true, then: [{ do: "energy", n: 1 }] }, { do: "while", what: "boilerEvery", n: 10 }] },
  pressure_gauge: {
    name: "Pressure Gauge", rarity: "common",
    rules: [{ do: "on", hears: "pass", when: { count: "colours", least: 3 }, first: 1, then: [{ do: "energy", n: 1 }] }, { do: "on", hears: "pass", first: 1, then: [{ do: "block", n: 1, per: "colours", every: 2 }] }],
    says: "Each turn, gain {block} Block for every {block.every|word} colours your carriages show, and {energy} energy if they show {on.least|word} or more.",
  },
  spark_arrestor: {
    name: "Spark Arrestor", rarity: "common",
    rules: [{ do: "on", hears: "played", first: 1, then: [{ do: "hit", n: 3 }] }, { do: "while", what: "fewerCinders", n: 1 }],
    says: "The first card you play each turn also deals {hit} damage. A Highball drops {fewerCinders} fewer Cinder.",
  },
  asbestos_gloves: {
    name: "Asbestos Gloves", rarity: "common",
    // 26 December 2026, the owner: "if you get asbestos gloves they'll deal +4 damage"; and they cost 1 all the same.
    rules: [{ do: "on", hears: "fight", then: [{ do: "throw", n: 1, to: "hand" }] }, { do: "while", what: "playCinders", n: 4 }, { do: "while", what: "softCinders", n: 1 }],
    says: "Start each fight with a Cinder in your hand. Cinders you play deal {playCinders} more damage. One you still hold as your turn ends burns you for only {softCinders}.",
  },
  // Some of the coal goes over the side every turn, for early in a run no energy is left over; what she does not burn goes
  // after it. One hit with the whole sum, so Block and Exposed meet it once.
  coal_scuttle: {
    name: "Coal Scuttle", rarity: "common", rules: [{ do: "on", hears: "turnEnd", then: [{ do: "hit", n: 2, per: "energy", plus: 2, to: "all" }] }],
    says: "As your turn ends, deal {hit.plus} damage to every foe, and {hit} more for each energy you have left.",
  },
  loose_screw: { name: "Loose Screw", rarity: "common", rules: [{ do: "on", hears: "repeat", then: [{ do: "hit", n: 1, to: "all" }] }], says: "Whenever a carriage repeats, every foe takes {hit} damage." },
  dinner_triangle: { name: "Dinner Triangle", rarity: "common", rules: [{ do: "on", hears: "fight", then: [{ do: "next", what: "draw", n: 3 }] }], says: "Draw {next} more cards on your first turn." },
  fire_bucket: { name: "Fire Bucket", rarity: "common", rules: [{ do: "on", hears: "fight", then: [{ do: "rattle", n: 1, to: "all" }] }, { do: "while", what: "spareFires", n: 2 }] },
  nose_ring: { name: "Nose Ring", rarity: "common", rules: [{ do: "on", hears: "fight", then: [{ do: "next", what: "block", n: 8 }] }], says: "Start each fight with {next} Block." },
  crash_helmet: { name: "Crash Helmet", rarity: "common", rules: [{ do: "on", hears: "lost", then: [{ do: "block", n: 4 }] }] },
  salt_lick: { name: "Salt Lick", rarity: "common", rules: [{ do: "on", hears: "fight", then: [{ do: "cows", who: "cab", n: 2 }] }], says: "Start each fight with {cows|cows} in the cab. As your turn ends, they climb aboard the front card you coupled this turn." },
  // 2026-12-24: Sand Dome before, a railwayman's word. Butter on the axles, and the first Drag slides off.
  sand_dome: {
    name: "Butter Dish", rarity: "common",
    rules: [{ do: "on", hears: "coupled", first: 1, inFight: true, then: [{ do: "activate", who: "heard" }] }, { do: "while", what: "dragSlips", n: 2 }],
    says: "The first time you couple cards each fight, the front one activates once more. The first {dragSlips} Drag each fight do nothing.",
  },
  hay_bale: { name: "Hay Bale", rarity: "common", rules: [{ do: "on", hears: "won", then: [{ do: "heal", n: 4 }] }], says: "Heal {heal} more after each fight." },
  turnstile: { name: "Turnstile", rarity: "common", rules: [{ do: "on", hears: "boarded", first: 1, inFight: true, then: [{ do: "hit", n: 12, to: "heard" }, { do: "throwOff", to: "heard" }] }], says: "The first foe to climb aboard each fight takes {hit} damage and is thrown off." },
  ticket_roll: { name: "Ticket Roll", rarity: "common", rules: [{ do: "while", what: "pickMore", n: 1 }] },
  cab_lantern: { name: "Cab Lantern", rarity: "common", rules: [{ do: "on", hears: "fight", then: [{ do: "next", what: "energy", n: 1 }] }], says: "Gain {next} more energy on your first turn." },
  breakfast_shovel: {
    name: "Breakfast Shovel", rarity: "common",
    rules: [{ do: "on", hears: "pass", then: [{ do: "heat", n: 1 }] }, { do: "on", hears: "won", then: [{ do: "heal", n: 3 }] }],
    says: "Each time your train activates, first generate {heat} Heat. Heal {heal} more after each fight.",
  },
  // Three in the way of Ice Cream (the owner, 28 December 2026: "just a good card but there are definitely decks that build
  // around it better than others"): each is good for anybody, says one plain thing and names no kind of card, and nothing on
  // the page or in the wiki's hints tells what goes with it. `old_tarp`, `leftovers`, `loop_line`.
  old_tarp: { name: "Old Tarp", rarity: "common", rules: [{ do: "on", hears: "turnEnd", then: [{ do: "block", n: 2, per: "empty" }] }] },
  // Uncommon.
  leftovers: { name: "Leftovers", rarity: "uncommon", rules: [{ do: "while", what: "spills" }] },
  // LN211 (2026-12-13, the T4 fixer): a cow pun for a name, "Brass Bell" before.
  brass_bell: { name: "Cowbell", rarity: "uncommon", rules: [{ do: "while", what: "twice", who: { first: 1 } }] },
  swing_coupling: { name: "Swing Coupling", rarity: "uncommon", rules: [{ do: "on", hears: "coupled", then: [{ do: "hit", n: 1 }] }, { do: "while", what: "swingLay" }] },
  flying_switch: { name: "Flying Switch", rarity: "uncommon", rules: [{ do: "while", what: "freeLays", first: 1 }, { do: "while", what: "moreCars", n: -1 }] },
  bigger_whistle: {
    name: "Bigger Whistle", rarity: "uncommon",
    rules: [{ do: "while", what: "highballCost", n: 0 }, { do: "on", hears: "pass", nth: [2], then: [{ do: "rattle", n: 1, to: "all" }] }],
    says: "A Highball costs no energy. The {on.nth|nth} time your train activates each turn, it Rattles every foe for {rattle} turn.",
  },
  // Its picture is a pan heaped with hot ash. 26 December 2026, the owner: "the coal pan part reduces the cost to play to 0
  // and not deal damage to you (you still draw them; you can choose to keep or use)". One she keeps burns all the same, for
  // nothing, so what waits for a Cinder to burn is why she would.
  ash_pan: {
    name: "Cinder Pan", rarity: "uncommon",
    rules: [{ do: "while", what: "freeCinders" }, { do: "while", what: "softCinders", n: 0 }],
    says: "Cinders cost nothing to play. One you still hold as your turn ends burns away without hurting you.",
  },
  calf_bell: { name: "Calf Bell", rarity: "uncommon", rules: [{ do: "while", what: "twice", who: "rear" }] },
  steam_dome: {
    name: "Steam Dome", rarity: "uncommon",
    rules: [{ do: "on", hears: "spent", atLeast: 6, then: [{ do: "energy", n: 1 }] }, { do: "on", hears: "played", every: 4, inFight: true, then: [{ do: "energy", n: 1 }] }],
    says: "Every {on#2.every|nth} card you play gives you {energy} energy. So does spending {on.atLeast} Heat or more at once.",
  },
  time_clock: {
    name: "Time Clock", rarity: "uncommon",
    rules: [{ do: "on", hears: "repeat", nth: [4], then: [{ do: "energy", n: 1 }] }, { do: "on", hears: "turnEnd", every: 4, inFight: true, then: [{ do: "activate", who: "all" }] }],
    says: "At the end of every {on#2.every|nth} turn, every carriage activates. The {on.nth|nth} repeat each turn gives you {energy} energy.",
  },
  clinkers_cap: {
    name: "Clinker's Cap", rarity: "uncommon",
    rules: [{ do: "on", hears: "cinderDrawn", first: 1, then: [{ do: "draw", n: 1 }] }, { do: "on", hears: "stands", first: 2, inFight: true, then: [{ do: "tune", who: "heard" }] }],
    says: "The first {on#2.first|word} cards you couple each fight work as if upgraded. The first Cinder you draw each turn draws you {draw|cards}.",
  },
  shock_absorber: { name: "Shock Absorber", rarity: "uncommon", rules: [{ do: "while", what: "keepBlock", n: 8 }] },
  horn_caps: { name: "Horn Caps", rarity: "uncommon", rules: [{ do: "on", hears: "stopped", then: [{ do: "hit", n: 5, to: "heard" }] }], says: "Whenever your Block stops a hit completely, the foe takes {hit} damage." },
  salvage_hook: {
    name: "Salvage Hook", rarity: "uncommon",
    rules: [{ do: "on", hears: "lost", first: 1, then: [{ do: "return", who: "heard", to: "hand" }] }, { do: "on", hears: "turnStart", nth: [2], inFight: true, then: [{ do: "couple", from: "discard", n: 1 }] }],
    says: "As your {on#2.nth|nth} turn starts, couple the top card of your discard pile on an empty carriage. The first carriage destroyed each turn comes back to your hand.",
  },
  knuckle_coupler: { name: "Knuckle Coupler", rarity: "uncommon", rules: [{ do: "while", what: "freeBack" }], says: "Every card that came back to your hand costs nothing to couple that turn, unless its carriage did its Play line." },
  iron_couplings: { name: "Iron Couplings", rarity: "uncommon", rules: [{ do: "on", hears: "coupled", then: [{ do: "block", n: 1 }] }, { do: "while", what: "carHolds", n: 20 }] },
  old_flatcar: { name: "Old Flatcar", rarity: "uncommon", rules: [{ do: "while", what: "moreCars", n: 1 }] },
  cow_magnet: { name: "Cow Magnet", rarity: "uncommon", rules: [{ do: "on", hears: "won", then: [{ do: "scrip", n: 3 }] }], says: "Gain {scrip} more money after each fight." },
  grease_gun: { name: "Grease Gun", rarity: "uncommon", rules: [{ do: "while", what: "restUpgrades", n: 1 }], says: "Whenever you heal at a station, a random card is upgraded too." },
  // Rare.
  loop_line: {
    name: "Loop Line", rarity: "rare", rules: [{ do: "on", hears: "shuffled", first: 1, then: [{ do: "activate", who: "all" }] }],
    says: "The first time each turn your discard pile is shuffled into your draw pile, your whole train activates.",
  },
  superheater: {
    name: "Superheater", rarity: "rare",
    rules: [{ do: "on", hears: "pass", then: [{ do: "heat", n: 2 }, { do: "if", when: { count: "heat", least: 5 }, then: [{ do: "spend", n: 5 }, { do: "while", what: "hitsMore", n: 3, till: "pass" }] }] }],
    says: "Each time your train activates, first generate {heat} Heat. If you then have {if.least} or more, spend {spend}: your carriages' hits deal {hitsMore} more that time.",
  },
  mailbag: { name: "Mailbag", rarity: "rare", rules: [{ do: "while", what: "moreDraw", n: 1 }] },
  fireproof_paint: {
    name: "Fireproof Paint", rarity: "rare",
    rules: [{ do: "while", what: "fireproof", who: "front" }, { do: "on", hears: "turnStart", nth: [2], inFight: true, then: [{ do: "light", who: "front" }] }],
    says: "As your {on.nth|nth} turn starts, set your front carriage alight. Your front carriage never burns up: when it would, its fire goes out.",
  },
  open_gate: { name: "Open Gate", rarity: "rare", rules: [{ do: "on", hears: "pass", then: [{ do: "cows", who: "rear", n: 1 }] }], says: "Each time your train activates, a cow climbs aboard your back carriage." },
  fourth_stomach: { name: "Fourth Stomach", rarity: "rare", rules: [{ do: "while", what: "lastStand", n: 25 }] },
  // A boss's.
  first_class_berth: { name: "First-Class Berth", rarity: "boss", rules: [], berth: 3, says: "Choose a card and one of your first three carriages. It starts every fight coupled there." },
  long_siding: { name: "Long Siding", rarity: "boss", rules: [{ do: "while", what: "boxcars", n: 2 }, { do: "on", hears: "lost", then: [{ do: "hit", n: 4, to: "all" }] }] },
  straight_through_firebox: {
    name: "Straight-Through Firebox", rarity: "boss",
    rules: [{ do: "while", what: "moreEnergy", n: 1 }, { do: "on", hears: "turnStart", then: [{ do: "throw", n: 1, to: "hand" }] }],
    says: "Gain {moreEnergy} more energy each turn. Each turn starts with a Cinder in your hand.",
  },
  company_time: { name: "Company Time", rarity: "boss", rules: [{ do: "while", what: "moreEnergy", n: 1 }, { do: "while", what: "noRest" }] },
  gravity_yard: { name: "Gravity Yard", rarity: "boss", rules: [{ do: "while", what: "freeLays" }, { do: "while", what: "moreCars", n: -1 }] },
  devils_own_coal: {
    name: "The Devil's Own Coal", rarity: "boss",
    // The Heat it starts with comes after the first turn's doubling, so she sees the 4 it says.
    rules: [{ do: "on", hears: "turnStart", then: [{ do: "multiply", what: "heat", by: 2 }] }, { do: "on", hears: "turnStart", first: 1, inFight: true, then: [{ do: "heat", n: 4 }] }, { do: "on", hears: "turnEnd", then: [{ do: "loseHealth", n: 1, per: "heat", every: 20 }] }, { do: "on", hears: "turnEnd", then: [{ do: "hit", n: 1, per: "heat", every: 5, to: "all" }] }],
    says: "Start each fight with {heat} Heat. It doubles each turn. As your turn ends, deal {hit} damage to every foe for every {hit.every} Heat, and lose {loseHealth} health for every {loseHealth.every}.",
  },
  express_ticket: {
    name: "Express Ticket", rarity: "boss",
    rules: [{ do: "on", hears: "fight", then: [{ do: "next", what: "draw", n: 1 }, { do: "while", what: "freeLays", till: "turnEnd" }] }, { do: "while", what: "moreDraw", n: -1, from: 4 }],
    says: "On your first turn, draw {next} more card, and coupling a card costs nothing. From turn {moreDraw.from} on, draw {moreDraw} card fewer each turn.",
  },
  herd_bull: {
    name: "Herd Bull", rarity: "boss",
    rules: [{ do: "while", what: "cowsCount", n: 2 }, { do: "while", what: "noWideOpen" }, { do: "on", hears: "fight", then: [{ do: "cows", who: "cab", n: 1 }] }],
    says: "Start each fight with {cows|cows} in the cab. Every cow counts as {cowsCount|word}. You can't go Wide open.",
  },
} as const satisfies FittingRows;
