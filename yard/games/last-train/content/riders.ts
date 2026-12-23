// The riders a Pick-up may bring, and what the run owes or is owed, each by its key with its rules (mechanics/language.ts
// `Rule`): read as a fitting's are, for as long as the rider stays or the debt runs (mechanics/types.ts `TrainRun`). What is
// paid, taken or healed on the spot is the stop's (content/events/), not a rule.

import type { ActNo } from "./keys.ts";
import type { CastKey } from "./events/cast.ts";
import type { Rule } from "../mechanics/types.ts";

/**
 * What someone aboard does for the train, or a bargain costs it. `says`: its sentence, its rules' numbers marked as in a
 * card's own (mechanics/train/own.ts); a rule none of whose words is a fight's (the road reads it) is said in full. `worth`: what it is
 * worth to her in a fight it holds in, in health, for the sim's players.
 */
export type Carried = { readonly name: string; readonly rules: readonly Rule[]; readonly says: string; readonly worth: number };

/**
 * A rider. `act`: where she stands by the line. `scene`: hers in the story, whose first `hail` lines are said as the train
 * comes to her and the rest once she is aboard. `health`: what slowing down for her costs.
 */
export type Rider = Carried & { readonly act: ActNo; readonly scene: string; readonly hail: number; readonly health?: number };

const ALL_RIDERS = {
  // Aboard as the Devil rides: his first pull takes nothing (mechanics/train/foe-words/first.ts `pull`).
  mabel: {
    name: "Mabel", worth: 2, act: 1, scene: "a1-next", hail: 1,
    rules: [{ do: "on", hears: "lost", first: 1, inFight: true, then: [{ do: "return", who: "heard", to: "hand" }] }, { do: "on", hears: "fight", then: [{ do: "cows", who: "cab", n: 1 }] }],
    says: "Start each fight with a cow in the cab. The first carriage destroyed each fight comes back to your hand.",
  },
  // Left behind, they are at the Milk Bar, and nothing there costs you.
  old_milkers: { name: "The Old Milkers", worth: 3, act: 1, scene: "a1-pair", hail: 1, rules: [{ do: "on", hears: "won", then: [{ do: "heal", n: 3 }] }], says: "Heal {heal} more after every fight." },
  // Aboard as the Devil rides: the first brake he throws does nothing. Left behind, she walks at the head of the Night Herd.
  cow_on_the_line: { name: "The cow on the line", worth: 4, act: 1, scene: "a1-line", hail: 1, rules: [{ do: "on", hears: "fight", then: [{ do: "next", what: "block", n: 5 }] }], says: "Start each fight with {next} Block." },
  // Aboard as the Company Town comes: each of its models has 4 less health.
  night_shift: { name: "The night shift", worth: 1.5, act: 2, scene: "a2-whistle", hail: 1, rules: [{ do: "while", what: "restAndWork" }], says: "At Water you may heal and upgrade a card, both." },
  // The money is the road's to pay (mechanics/road/stops.ts).
  ezra: { name: "Ezra", worth: 1.5, act: 2, scene: "a2-heap", hail: 2, rules: [{ do: "while", what: "knowsUnknown" }], says: "Every Unknown stop shows what it is, and pays 15 money on top." },
  nell: { name: "Nell", worth: 2, act: 2, scene: "a2-axles", hail: 1, rules: [{ do: "while", what: "freeLays", first: 2, inFight: true }], says: "The first {freeLays.first|word} cards you lay each fight cost nothing." },
  lookout: { name: "The Lookout", worth: 1, act: 3, scene: "a3-rock", hail: 1, rules: [{ do: "while", what: "seeTwo" }], says: "You see each foe's next two moves, not one." },
  lamplighter: {
    name: "The Lamplighter", worth: 2.5, act: 3, scene: "a3-lamp", hail: 1,
    rules: [{ do: "while", what: "highballCost", n: 0, first: 1, inFight: true }, { do: "while", what: "noSmoke" }, { do: "on", hears: "fight", then: [{ do: "next", what: "energy", n: 1 }] }],
    says: "Gain {next} more energy on your first turn. The first Highball of each fight costs no energy, and no smoke hides a foe.",
  },
  top_pen: { name: "The top pen", worth: 3, act: 3, scene: "a3-pen", hail: 2, health: 10, rules: [{ do: "on", hears: "fight", then: [{ do: "cows", who: "cab", n: 4 }] }], says: "Start every fight with {cows} cows in the cab." },
} as const satisfies Readonly<Record<string, Rider>>;

export type RiderKey = keyof typeof ALL_RIDERS;
export const RIDERS: Readonly<Record<RiderKey, Rider>> = ALL_RIDERS;
export const RIDER_KEYS = Object.keys(RIDERS) as readonly RiderKey[];
export const isRider = (key: string): key is RiderKey => Object.hasOwn(RIDERS, key);

/**
 * What is owed. `says` names the fights it is owed to by `{fights}`, which reads by how long it runs ("the next fight",
 * "every fight left in this act"; mechanics/road/terms.ts). What no rule can say is a field the road reads as a fight
 * starts or is paid: `joins`, someone who stands beside its foes; `foes`, the share of their health they start with, in ten
 * thousand; `pays`, a common fitting on top; `unpaid`, its money is not paid; `idle`, the turns the Company Town builds nothing.
 */
export type Owed = Carried & { readonly joins?: CastKey; readonly foes?: number; readonly pays?: "common"; readonly unpaid?: true; readonly idle?: number };

const ALL_OWED = {
  devils_energy: { name: "The Devil's fire", worth: 5, rules: [{ do: "on", hears: "fight", then: [{ do: "next", what: "energy", n: 2 }] }], says: "Your first turn in {fights} has {next} more energy." },
  bum_steer: { name: "The Bum Steer", worth: -2, rules: [{ do: "on", hears: "fight", then: [{ do: "drag", n: 2 }] }], pays: "common", says: "{fights} starts with {drag} Drag, and pays a common fitting as well." },
  hat: { name: "A Sorry Steer", worth: -5, rules: [], joins: "fence_rider", says: "{joins} joins {fights}." },
  signed_daisy: { name: "The Tally Office", worth: -8, rules: [{ do: "on", hears: "fight", then: [{ do: "strength", n: 2, to: "all" }] }], says: "The foes in {fights} start with {strength} more Strength." },
  late_for_the_yard: { name: "The Dead Yard", worth: -5, rules: [{ do: "on", hears: "fight", then: [{ do: "strength", n: 1, to: "all" }] }], says: "You are late: the foes in {fights} start with {strength} more Strength." },
  shovel_in_the_window: { name: "The Pay Window", worth: 2.5, rules: [{ do: "on", hears: "fight", then: [{ do: "heat", n: 4 }] }], says: "{fights} starts with {heat} Heat." },
  no_wages: { name: "The Pay Window", worth: -2, rules: [], unpaid: true, says: "The fights left in this act pay you no money." },
  till: { name: "The Company Store", worth: -6, rules: [], joins: "bailiff", says: "{joins} joins {fights}." },
  kitchen_hands: { name: "The Steakhouse", worth: 2, rules: [{ do: "on", hears: "fight", then: [{ do: "cows", who: "cab", n: 2 }] }], says: "{fights} starts with {cows} cows in the cab." },
  whole_bottle: { name: "The Milk Bar", worth: -2.5, rules: [{ do: "on", hears: "fight", then: [{ do: "while", what: "moreEnergy", n: -1, till: "turnEnd" }] }], says: "Your first turn in {fights} has {moreEnergy} less energy." },
  downed_tools: { name: "The Union Meeting", worth: 8, rules: [], idle: 2, says: "The Company Town builds no model for its first {idle} turns." },
  slow_gangs: { name: "The Union Meeting", worth: -1.5, rules: [{ do: "on", hears: "fight", then: [{ do: "drag", n: 1 }] }], says: "The gangs work slow without their hammers: {fights} starts with {drag} Drag." },
  // It is done once a run (`TrainRun.done`), and owed no more.
  deaths_favour: { name: "Hello Again", worth: 1, rules: [{ do: "while", what: "lastStand", n: 20 }], says: "The next time your health would reach 0, it is {lastStand} instead, and Death tips his hat." },
  deaths_hand: { name: "Hello Again", worth: 3, rules: [], foes: 9000, says: "Every foe you meet starts at nine tenths of its health." },
  loose_boiler: { name: "The Wreck of the 4:15", worth: -2, rules: [{ do: "on", hears: "turnStart", first: 1, inFight: true, then: [{ do: "throw", n: 1, to: "hand" }] }], says: "The boiler's fire is loose: {fights} starts with a Cinder in your hand." },
  riders_coffee: { name: "The Riders' Camp", worth: 2.5, rules: [{ do: "on", hears: "fight", then: [{ do: "next", what: "energy", n: 1 }] }], says: "Your first turn in {fights} has {next} more energy." },
} as const satisfies Readonly<Record<string, Owed>>;

export type OwedKey = keyof typeof ALL_OWED;
export const OWED: Readonly<Record<OwedKey, Owed>> = ALL_OWED;
export const isOwed = (key: string): key is OwedKey => Object.hasOwn(OWED, key);
