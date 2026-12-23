// The game's fittings, each a row: its name, its rarity and its rules (mechanics/language.ts `Rule`), read as the Couple
// side of a carriage that never leaves and never activates. No fitting has code of its own: what one needs is a word that
// holds or a thing that is heard. relics.ts makes the game's relics of the rows; the relic's words are its rules', or its
// own sentence (`says`) with their numbers marked (mechanics/train/own.ts).
//
// A common one is a small thing at a fight's start or softens one cost. An uncommon one changes what a card or a stop is
// worth. A rare one is worth a card every turn. A boss's is the largest, most of them take something, and only a boss
// gives one: hard fights, finds and shops roll the other three rarities.

import type { RelicRarity } from "../../../packages/core/src/index.ts";
import type { Rule } from "../mechanics/types.ts";

/**
 * A fitting. `berth`: it holds a card for one of so many of the front carriages, the one thing no rule says
 * (mechanics/train/runstate.ts). `needs`: a run is offered it only while a card of its deck does this
 * (mechanics/train/offers.ts): burns you for the Heat you hold (`boiler`), or spends Heat (`spend`). `from`: the act a run
 * is first offered it in, wherever fittings are offered.
 */
export type FittingRow = { readonly name: string; readonly rarity: RelicRarity; readonly rules: readonly Rule[]; readonly says?: string; readonly berth?: number; readonly needs?: "boiler" | "spend"; readonly from?: 2 | 3 };
export type FittingRows = Readonly<Record<string, FittingRow>>;

/** Each by its key, which is its relic's id and names its picture. */
export const FITTINGS = {
  // Common.
  big_stack: { name: "Big Stack", rarity: "common", rules: [{ do: "while", what: "firstHeat", n: 1 }] },
  brass_boiler: { name: "Brass Boiler", rarity: "common", needs: "boiler", rules: [{ do: "while", what: "boilerEvery", n: 10 }] },
  pressure_gauge: {
    name: "Pressure Gauge", rarity: "common",
    rules: [{ do: "on", hears: "pass", when: { count: "colours", least: 3 }, first: 1, then: [{ do: "energy", n: 1 }] }],
    says: "Each turn, gain {energy} energy if your carriages show {on.least|word} or more colours.",
  },
  spark_arrestor: { name: "Spark Arrestor", rarity: "common", rules: [{ do: "while", what: "fewerCinders", n: 1 }] },
  asbestos_gloves: { name: "Asbestos Gloves", rarity: "common", rules: [{ do: "while", what: "softCinders", n: 1 }] },
  coal_scuttle: { name: "Coal Scuttle", rarity: "common", rules: [{ do: "on", hears: "fight", then: [{ do: "heat", n: 4 }] }], says: "Start each fight with {heat} Heat." },
  loose_screw: { name: "Loose Screw", rarity: "common", rules: [{ do: "on", hears: "repeat", then: [{ do: "hit", n: 1, to: "all" }] }], says: "Whenever a carriage repeats, every foe takes {hit} damage." },
  dinner_triangle: { name: "Dinner Triangle", rarity: "common", rules: [{ do: "on", hears: "fight", then: [{ do: "next", what: "draw", n: 2 }] }], says: "Draw {next} more cards on your first turn." },
  fire_bucket: { name: "Fire Bucket", rarity: "common", rules: [{ do: "while", what: "spareFires", n: 2 }] },
  nose_ring: { name: "Nose Ring", rarity: "common", rules: [{ do: "on", hears: "fight", then: [{ do: "next", what: "block", n: 8 }] }], says: "Start each fight with {next} Block." },
  crash_helmet: { name: "Crash Helmet", rarity: "common", rules: [{ do: "on", hears: "lost", then: [{ do: "block", n: 4 }] }] },
  salt_lick: { name: "Salt Lick", rarity: "common", rules: [{ do: "on", hears: "fight", then: [{ do: "cows", who: "cab", n: 2 }] }], says: "Start each fight with {cows|cows} in the cab. They climb aboard the first card you couple." },
  sand_dome: { name: "Sand Dome", rarity: "common", rules: [{ do: "while", what: "dragSlips", n: 2 }] },
  hay_bale: { name: "Hay Bale", rarity: "common", rules: [{ do: "on", hears: "won", then: [{ do: "heal", n: 4 }] }], says: "Heal {heal} more after each fight." },
  turnstile: { name: "Turnstile", rarity: "common", rules: [{ do: "on", hears: "boarded", first: 1, inFight: true, then: [{ do: "hit", n: 12, to: "heard" }, { do: "throwOff", to: "heard" }] }], says: "The first foe to climb aboard each fight takes {hit} damage and falls off." },
  ticket_roll: { name: "Ticket Roll", rarity: "common", rules: [{ do: "while", what: "pickMore", n: 1 }] },
  cab_lantern: { name: "Cab Lantern", rarity: "common", rules: [{ do: "on", hears: "fight", then: [{ do: "next", what: "energy", n: 1 }] }], says: "Gain {next} more energy on your first turn." },
  // Uncommon.
  // LN211 (2026-12-13, the T4 fixer): a cow pun for a name, "Brass Bell" before.
  brass_bell: { name: "Cowbell", rarity: "uncommon", rules: [{ do: "while", what: "twice", who: { first: 1 } }] },
  swing_coupling: { name: "Swing Coupling", rarity: "uncommon", rules: [{ do: "while", what: "swingLay" }] },
  flying_switch: { name: "Flying Switch", rarity: "uncommon", rules: [{ do: "while", what: "freeLays", first: 1 }, { do: "while", what: "moreCars", n: -1 }] },
  bigger_whistle: { name: "Bigger Whistle", rarity: "uncommon", rules: [{ do: "while", what: "highballCost", n: 0 }] },
  ash_pan: { name: "Ash Pan", rarity: "uncommon", rules: [{ do: "while", what: "cinderHeat", n: 2 }] },
  calf_bell: { name: "Calf Bell", rarity: "uncommon", rules: [{ do: "while", what: "twice", who: "rear" }] },
  steam_dome: { name: "Steam Dome", rarity: "uncommon", rules: [{ do: "on", hears: "spent", atLeast: 6, then: [{ do: "energy", n: 1 }] }] },
  time_clock: { name: "Time Clock", rarity: "uncommon", rules: [{ do: "on", hears: "repeat", nth: [4], then: [{ do: "energy", n: 1 }] }], says: "The {on.nth|nth} repeat each turn gives you {energy} energy." },
  clinkers_cap: { name: "Clinker's Cap", rarity: "uncommon", rules: [{ do: "on", hears: "cinderDrawn", first: 1, then: [{ do: "draw", n: 1 }] }], says: "The first Cinder you draw each turn draws you {draw|cards}." },
  shock_absorber: { name: "Shock Absorber", rarity: "uncommon", rules: [{ do: "while", what: "keepBlock", n: 8 }] },
  horn_caps: { name: "Horn Caps", rarity: "uncommon", rules: [{ do: "on", hears: "stopped", then: [{ do: "hit", n: 5, to: "heard" }] }], says: "Whenever your Block stops a hit completely, the foe takes {hit} damage." },
  salvage_hook: { name: "Salvage Hook", rarity: "uncommon", rules: [{ do: "on", hears: "lost", first: 1, then: [{ do: "return", who: "heard", to: "hand" }] }], says: "The first carriage destroyed each turn comes back to your hand." },
  iron_couplings: { name: "Iron Couplings", rarity: "uncommon", rules: [{ do: "while", what: "carHolds", n: 20 }] },
  old_flatcar: { name: "Old Flatcar", rarity: "uncommon", rules: [{ do: "while", what: "moreCars", n: 1 }], says: "Your train has {moreCars|word} more carriage." },
  cow_magnet: { name: "Cow Magnet", rarity: "uncommon", rules: [{ do: "while", what: "shelfMore", n: 1 }, { do: "while", what: "shopLess", n: 20 }], says: "Each shop sells {shelfMore|word} more fitting, and everything there costs {shopLess}% less." },
  grease_gun: { name: "Grease Gun", rarity: "uncommon", rules: [{ do: "while", what: "restUpgrades", n: 1 }], says: "Whenever you rest at Water, a random card is upgraded too." },
  // Rare.
  superheater: {
    name: "Superheater", rarity: "rare",
    rules: [{ do: "on", hears: "pass", when: { count: "heat", least: 10 }, then: [{ do: "spend", n: 5 }, { do: "while", what: "hitsMore", n: 3, till: "pass" }] }],
    says: "As each pass starts, if you have {on.least} Heat or more, spend {spend}: every hit your carriages land that pass deals {hitsMore} more.",
  },
  mailbag: { name: "Mailbag", rarity: "rare", rules: [{ do: "while", what: "moreDraw", n: 1 }] },
  fireproof_paint: { name: "Fireproof Paint", rarity: "rare", rules: [{ do: "while", what: "fireproof", who: "front" }] },
  open_gate: { name: "Open Gate", rarity: "rare", rules: [{ do: "on", hears: "pass", then: [{ do: "cows", who: "rear", n: 1 }] }], says: "Each pass, a cow climbs aboard your back carriage." },
  fourth_stomach: { name: "Fourth Stomach", rarity: "rare", rules: [{ do: "while", what: "lastStand", n: 25 }] },
  // A boss's.
  first_class_berth: { name: "First-Class Berth", rarity: "boss", rules: [], berth: 3, says: "Choose a card and one of your first three carriages. It starts every fight coupled there." },
  long_siding: { name: "Long Siding", rarity: "boss", rules: [{ do: "while", what: "boxcars", n: 2 }] },
  straight_through_firebox: {
    name: "Straight-Through Firebox", rarity: "boss",
    rules: [{ do: "while", what: "moreEnergy", n: 1 }, { do: "on", hears: "turnStart", then: [{ do: "throw", n: 1, to: "hand" }] }],
    says: "Gain {moreEnergy} more energy each turn. Each turn starts with a Cinder in your hand.",
  },
  company_time: { name: "Company Time", rarity: "boss", rules: [{ do: "while", what: "moreEnergy", n: 1 }, { do: "while", what: "noRest" }] },
  gravity_yard: { name: "Gravity Yard", rarity: "boss", rules: [{ do: "while", what: "freeLays" }, { do: "while", what: "moreCars", n: -3 }] },
  devils_own_coal: {
    name: "The Devil's Own Coal", rarity: "boss", needs: "spend",
    // The Heat it starts with comes after the first turn's doubling, so she sees the 4 it says.
    rules: [{ do: "on", hears: "turnStart", then: [{ do: "multiply", what: "heat", by: 2 }] }, { do: "on", hears: "turnStart", first: 1, inFight: true, then: [{ do: "heat", n: 4 }] }, { do: "on", hears: "turnEnd", then: [{ do: "loseHealth", n: 1, per: "heat", every: 20 }] }],
    says: "Start each fight with {heat} Heat. Your Heat doubles as each turn starts. Lose {loseHealth} health for every {loseHealth.every} Heat you end a turn with.",
  },
  express_ticket: {
    name: "Express Ticket", rarity: "boss",
    rules: [{ do: "on", hears: "fight", then: [{ do: "next", what: "draw", n: 3 }, { do: "while", what: "freeLays", till: "turnEnd" }] }, { do: "while", what: "moreDraw", n: -1, from: 4 }],
    says: "On your first turn, draw {next} more cards, and laying a card costs nothing. From turn {moreDraw.from|word} on, draw {moreDraw} fewer.",
  },
  herd_bull: { name: "Herd Bull", rarity: "boss", rules: [{ do: "while", what: "cowsCount", n: 2 }, { do: "while", what: "noWideOpen" }] },
} as const satisfies FittingRows;
