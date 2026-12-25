// The 36 fittings to add to games/last-train/content/fittings.ts, each with GROW's own sentence above it: compare it with the
// words the fitting gets from its rules, give the row a `says` where the rules' own words read worse, then leave the comment out
// of the repository. A `rarity: "boss"` is what a boss gives, and no shop sells it.
//
// Standing there already, and as GROW has them: Big Stack, Brass Boiler, Pressure Gauge, Spark Arrestor, Asbestos Gloves, Cowbell, Swing Coupling, Flying Switch, Bigger Whistle, Ash Pan.
// Standing there and changed by GROW: Long Siding (this row takes its place). Gone with GROW: Headlamp (the Lamplighter, a rider,
// does its work) and the three Berths, for the one First-Class Berth: `berth` is how many of the front carriages it may be
// given; the choice of one is new, and is the fittings' unit's to build (mechanics/train/runstate.ts, offers.ts).
import type { FittingRows } from "./fittings.ts";

export const FITTINGS = {
  // Start each fight with 4 Heat.
  coal_scuttle: { name: "Coal Scuttle", rarity: "common", rules: [{ do: "on", hears: "fight", then: [{ do: "heat", n: 4 }] }], says: "Start each fight with {heat} Heat." },
  // Whenever a carriage repeats, every foe takes 1 damage.
  loose_screw: { name: "Loose Screw", rarity: "common", rules: [{ do: "on", hears: "repeat", then: [{ do: "hit", n: 1, to: "all" }] }], says: "Whenever a carriage repeats, every foe takes {hit} damage." },
  // Draw 2 more cards on your first turn.
  dinner_triangle: { name: "Dinner Triangle", rarity: "common", rules: [{ do: "on", hears: "fight", then: [{ do: "next", what: "draw", n: 2 }] }], says: "Draw {next} more cards on your first turn." },
  // The first two carriages that would burn up each fight don't: their fires go out.
  fire_bucket: { name: "Fire Bucket", rarity: "common", rules: [{ do: "while", what: "spareFires", n: 2 }] },
  // Start each fight with 8 Block.
  nose_ring: { name: "Nose Ring", rarity: "common", rules: [{ do: "on", hears: "fight", then: [{ do: "next", what: "block", n: 8 }] }], says: "Start each fight with {next} Block." },
  // Whenever a carriage is destroyed, gain 4 Block.
  crash_helmet: { name: "Crash Helmet", rarity: "common", rules: [{ do: "on", hears: "lost", then: [{ do: "block", n: 4 }] }] },
  // Start each fight with 2 cows in the cab. They climb aboard the first card you couple.
  salt_lick: { name: "Salt Lick", rarity: "common", rules: [{ do: "on", hears: "fight", then: [{ do: "cows", who: "cab", n: 2 }] }], says: "Start each fight with {cows|cows} in the cab. They climb aboard the first card you couple." },
  // The first 2 Drag each fight don't stick.
  sand_dome: { name: "Sand Dome", rarity: "common", rules: [{ do: "while", what: "dragSlips", n: 2 }] },
  // Heal 4 more after each fight.
  hay_bale: { name: "Hay Bale", rarity: "common", rules: [{ do: "on", hears: "won", then: [{ do: "heal", n: 4 }] }], says: "Heal {heal} more after each fight." },
  // The first foe to climb aboard each fight takes 12 damage and falls off.
  turnstile: { name: "Turnstile", rarity: "common", rules: [{ do: "on", hears: "boarded", first: 1, inFight: true, then: [{ do: "hit", n: 12, to: "heard" }, { do: "throwOff", to: "heard" }] }], says: "The first foe to climb aboard each fight takes {hit} damage and falls off." },
  // After each fight, choose from 4 cards, not 3.
  ticket_roll: { name: "Ticket Roll", rarity: "common", rules: [{ do: "while", what: "pickMore", n: 1 }] },
  // Gain 1 more energy on your first turn.
  cab_lantern: { name: "Cab Lantern", rarity: "common", rules: [{ do: "on", hears: "fight", then: [{ do: "next", what: "energy", n: 1 }] }], says: "Gain {next} more energy on your first turn." },
  // Your back carriage activates twice each pass, if it isn't the front one too.
  calf_bell: { name: "Calf Bell", rarity: "uncommon", rules: [{ do: "while", what: "twice", who: "rear" }] },
  // Whenever you spend 6 Heat or more at once, gain 1 energy.
  steam_dome: { name: "Steam Dome", rarity: "uncommon", rules: [{ do: "on", hears: "spent", atLeast: 6, then: [{ do: "energy", n: 1 }] }] },
  // The fourth repeat each turn gives you 1 energy.
  time_clock: { name: "Time Clock", rarity: "uncommon", rules: [{ do: "on", hears: "repeat", nth: [4], then: [{ do: "energy", n: 1 }] }], says: "The {on.nth|nth} repeat each turn gives you {energy} energy." },
  // The first Cinder you draw each turn draws you a card.
  clinkers_cap: { name: "Clinker's Cap", rarity: "uncommon", rules: [{ do: "on", hears: "cinderDrawn", first: 1, then: [{ do: "draw", n: 1 }] }], says: "The first Cinder you draw each turn draws you {draw|cards}." },
  // You keep up to 8 Block between turns.
  shock_absorber: { name: "Shock Absorber", rarity: "uncommon", rules: [{ do: "while", what: "keepBlock", n: 8 }] },
  // Whenever your Block stops a hit completely, the foe takes 5 damage.
  horn_caps: { name: "Horn Caps", rarity: "uncommon", rules: [{ do: "on", hears: "stopped", then: [{ do: "hit", n: 5, to: "heard" }] }] },
  // The first carriage destroyed each turn comes back to your hand.
  salvage_hook: { name: "Salvage Hook", rarity: "uncommon", rules: [{ do: "on", hears: "lost", first: 1, then: [{ do: "return", who: "heard", to: "hand" }] }], says: "The first carriage destroyed each turn comes back to your hand." },
  // A carriage takes up to 20 of a hit, not 10.
  iron_couplings: { name: "Iron Couplings", rarity: "uncommon", rules: [{ do: "while", what: "carHolds", n: 20 }] },
  // Your train has one more carriage.
  old_flatcar: { name: "Old Flatcar", rarity: "uncommon", rules: [{ do: "while", what: "moreCars", n: 1 }] },
  // Each shop sells one more fitting, and everything there costs a fifth less.
  cow_magnet: { name: "Cow Magnet", rarity: "uncommon", rules: [{ do: "while", what: "shelfMore", n: 1 }, { do: "while", what: "shopLess", n: 20 }] },
  // Whenever you rest at Water, a random card is upgraded too.
  grease_gun: { name: "Grease Gun", rarity: "uncommon", rules: [{ do: "while", what: "restUpgrades", n: 1 }] },
  // As each pass starts, if you have 10 Heat or more, spend 5: every hit your carriages land that pass deals 3 more.
  superheater: {
    name: "Superheater", rarity: "rare",
    rules: [{ do: "on", hears: "pass", when: { count: "heat", least: 10 }, then: [{ do: "spend", n: 5 }, { do: "while", what: "hitsMore", n: 3, till: "pass" }] }],
    says: "As each pass starts, if you have {on.least} Heat or more, spend {spend}: every hit your carriages land that pass deals {hitsMore} more.",
  },
  // Draw 1 more card each turn.
  mailbag: { name: "Mailbag", rarity: "rare", rules: [{ do: "while", what: "moreDraw", n: 1 }] },
  // Your front carriage never burns up.
  fireproof_paint: { name: "Fireproof Paint", rarity: "rare", rules: [{ do: "while", what: "fireproof", who: "front" }] },
  // Each pass, a cow climbs aboard your back carriage.
  open_gate: { name: "Open Gate", rarity: "rare", rules: [{ do: "on", hears: "pass", then: [{ do: "cows", who: "rear", n: 1 }] }] },
  // Once a run, when your health would reach 0, it becomes 25.
  fourth_stomach: { name: "Fourth Stomach", rarity: "rare", rules: [{ do: "while", what: "lastStand", n: 25 }] },
  // Choose a card and one of your first three carriages. It starts every fight coupled there.
  first_class_berth: { name: "First-Class Berth", rarity: "boss", rules: [], berth: 3, says: "Choose a card and one of your first three carriages. It starts every fight coupled there." },
  // Two empty boxcars ride at the back in every fight. They do nothing, and they take a hit like any carriage.
  long_siding: { name: "Long Siding", rarity: "boss", rules: [{ do: "while", what: "boxcars", n: 2 }] },
  // Gain 1 more energy each turn. Each turn starts with a Cinder in your hand.
  straight_through_firebox: {
    name: "Straight-Through Firebox", rarity: "boss",
    rules: [{ do: "while", what: "moreEnergy", n: 1 }, { do: "on", hears: "turnStart", then: [{ do: "throw", n: 1, to: "hand" }] }],
    says: "Gain {moreEnergy} more energy each turn. Each turn starts with a Cinder in your hand.",
  },
  // Gain 1 more energy each turn. You can't rest at Water.
  company_time: { name: "Company Time", rarity: "boss", rules: [{ do: "while", what: "moreEnergy", n: 1 }, { do: "while", what: "noRest" }] },
  // Laying a card costs nothing. Your train has three carriages fewer.
  gravity_yard: { name: "Gravity Yard", rarity: "boss", rules: [{ do: "while", what: "freeLays" }, { do: "while", what: "moreCars", n: -3 }] },
  // Start each fight with 4 Heat. Your Heat doubles as each turn starts. Lose 1 health for every 20 Heat you end a turn with.
  devils_own_coal: {
    name: "The Devil's Own Coal", rarity: "boss",
    rules: [{ do: "on", hears: "fight", then: [{ do: "heat", n: 4 }] }, { do: "on", hears: "turnStart", then: [{ do: "multiply", what: "heat", by: 2 }] }, { do: "on", hears: "turnEnd", then: [{ do: "loseHealth", n: 1, per: "heat", every: 20 }] }],
    says: "Start each fight with {heat} Heat. Your Heat doubles as each turn starts. Lose {loseHealth} health for every {loseHealth.every} Heat you end a turn with.",
  },
  // On your first turn, draw 3 more cards, and laying a card costs nothing. From turn four on, draw 1 fewer.
  express_ticket: {
    name: "Express Ticket", rarity: "boss",
    rules: [{ do: "on", hears: "fight", then: [{ do: "next", what: "draw", n: 3 }, { do: "while", what: "freeLays", till: "turnEnd" }] }, { do: "while", what: "moreDraw", n: -1, from: 4 }],
    says: "On your first turn, draw {next} more cards, and laying a card costs nothing. From turn {moreDraw.from|word} on, draw {moreDraw} fewer.",
  },
  // Every cow counts three times. You can't go Wide open.
  herd_bull: { name: "Herd Bull", rarity: "boss", rules: [{ do: "while", what: "cowsCount", n: 3 }, { do: "while", what: "noWideOpen" }] },
} as const satisfies FittingRows;
