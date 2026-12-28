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
/** The same with no name of its own: a part of what a rider does. */
export type Help = Omit<Carried, "name">;

/**
 * What a rider's own carriage does for the card on it, with `TrainTuning.ridersCarriages`: its rules are read as if they were
 * printed on that card after its own Couple side, so `self` is that card and "here" is this place. With no card there, or a dead
 * one, it does nothing. `says`: its sentence as every page has it, one for each rider, its numbers marked as in `Carried`.
 * A rule that hears a fight won is the run's, for no carriage hears that (mechanics/train/whose.ts `runRules`).
 */
export type Carriage = Help;

/**
 * A rider. `act`: where she stands by the line. `scene`: hers in the story, said as the train first comes
 * to her: once she is aboard, or stands there again, she says nothing. `health`: what slowing down for her costs.
 * `carriage`: what her own does, where the riders have theirs; `keeps`: what stays of her help then, beside it.
 */
export type Rider = Carried & { readonly act: ActNo; readonly scene: string; readonly health?: number; readonly carriage?: Carriage; readonly keeps?: Help };

/** What Ezra's knowing the works is worth at each Unknown stop. */
export const EZRA_PAYS = 3;

/** What the night shift and the Lookout do on any train. */
const STATION = { worth: 1.5, rules: [{ do: "while", what: "restAndWork" }], says: "At a station you may heal and upgrade a card, both." } as const;
const TWO_MOVES = { worth: 1, rules: [{ do: "while", what: "seeTwo" }], says: "You see each foe's next two moves, not one." } as const;

const ALL_RIDERS = {
  // Aboard as the Devil rides: his first pull takes nothing (mechanics/train/foe-words/first.ts `pull`).
  mabel: {
    name: "Mabel", worth: 2, act: 1, scene: "a1-next",
    rules: [{ do: "on", hears: "lost", first: 1, inFight: true, then: [{ do: "return", who: "heard", to: "hand" }] }, { do: "on", hears: "fight", then: [{ do: "cows", who: "cab", n: 1 }] }],
    says: "Start each fight with a cow in the cab. The first carriage destroyed each fight comes back to your hand.",
    carriage: { worth: 2, rules: [{ do: "while", what: "moves", who: "self", activate: 1 }], says: "Move the card here to another carriage and it activates, {moves.activate|times} a turn." },
  },
  // Left behind, they are at the Milk Bar, and nothing there costs you.
  old_milkers: {
    name: "The Old Milkers", worth: 3, act: 1, scene: "a1-pair", rules: [{ do: "on", hears: "won", then: [{ do: "heal", n: 3 }] }], says: "Heal {heal} more after every fight.",
    // For each of their carriages it stands on: Buck's can have their rule as well.
    carriage: { worth: 3.5, rules: [{ do: "on", hears: "won", then: [{ do: "heal", n: 5, per: "firstStands" }] }], says: "Couple a card here in your first turn. If it still stands when you win, heal {heal}." },
  },
  // Aboard as the Devil rides: the first brake he throws does nothing. Left behind, she walks at the head of the Night Herd.
  cow_on_the_line: {
    name: "The cow on the line", worth: 4, act: 1, scene: "a1-line", rules: [{ do: "on", hears: "fight", then: [{ do: "next", what: "block", n: 5 }] }], says: "Start each fight with {next} Block.",
    carriage: { worth: 4, rules: [{ do: "while", what: "saves", n: 6 }], says: "When a hit gets past your Block, the card here is destroyed and you take {saves} less." },
  },
  // Aboard as the Company Town comes: each of its models has 4 less health.
  night_shift: {
    name: "The night shift", ...STATION, act: 2, scene: "a2-whistle", keeps: STATION,
    carriage: { worth: 1, rules: [{ do: "on", hears: "turnEnd", when: { count: "energy", least: 1 }, then: [{ do: "activate", who: "self" }] }], says: "If you have energy left as your turn ends, the card here activates." },
  },
  // The money is the road's to pay (mechanics/road/stops.ts).
  ezra: {
    name: "Ezra", worth: 1.5, act: 2, scene: "a2-heap", rules: [{ do: "while", what: "knowsUnknown" }], says: `Every Unknown stop shows what it is, and pays ${EZRA_PAYS} money on top.`,
    carriage: { worth: 2.5, rules: [{ do: "while", what: "bothLines", who: "self", n: 1 }], says: "A card you couple here does its Play line too." },
    keeps: { worth: 0, rules: [{ do: "while", what: "knowsUnknown" }], says: "Every Unknown stop shows what it is." },
  },
  nell: {
    name: "Nell", worth: 2, act: 2, scene: "a2-axles", rules: [{ do: "while", what: "freeLays", first: 2, inFight: true }], says: "The first {freeLays.first|word} cards you couple each fight cost nothing.",
    carriage: { worth: 2, rules: [{ do: "on", hears: "coupled", who: "others", then: [{ do: "activate", who: "self" }] }], says: "Whenever you couple another card, the card here activates again." },
  },
  lookout: {
    name: "The Lookout", ...TWO_MOVES, act: 3, scene: "a3-rock", keeps: TWO_MOVES,
    carriage: { worth: 2, rules: [{ do: "while", what: "twice", who: "self", in: "highball" }], says: "The card here activates twice in a Highball." },
  },
  lamplighter: {
    name: "The Lamplighter", worth: 2.5, act: 3, scene: "a3-lamp",
    rules: [{ do: "while", what: "highballCost", n: 0, first: 1, inFight: true }, { do: "while", what: "noSmoke" }, { do: "on", hears: "fight", then: [{ do: "next", what: "energy", n: 1 }] }],
    says: "Gain {next} more energy on your first turn. The first Highball of each fight costs no energy, and no smoke hides a foe.",
    carriage: { worth: 2, rules: [{ do: "on", hears: "stands", who: "self", then: [{ do: "light", who: "self" }] }], says: "A card you couple here is set alight." },
    keeps: { worth: 0, rules: [{ do: "while", what: "noSmoke" }], says: "No smoke hides a foe." },
  },
  top_pen: {
    name: "The top pen", worth: 3, act: 3, scene: "a3-pen", health: 10, rules: [{ do: "on", hears: "fight", then: [{ do: "cows", who: "cab", n: 2 }] }], says: "Start every fight with {cows} cows in the cab.",
    carriage: { worth: 2.5, rules: [{ do: "on", hears: "stands", who: "self", then: [{ do: "cows", who: "self", n: 2 }] }], says: "{cows|cows} climb aboard each card you couple here." },
  },
} as const satisfies Readonly<Record<string, Rider>>;

export type RiderKey = keyof typeof ALL_RIDERS;
export const RIDERS: Readonly<Record<RiderKey, Rider>> = ALL_RIDERS;
export const RIDER_KEYS = Object.keys(RIDERS) as readonly RiderKey[];
export const isRider = (key: string): key is RiderKey => Object.hasOwn(RIDERS, key);

const NO_HELP: Help = { rules: [], says: "", worth: 0 };
/** What a rider does for the run beside carriages. `own`: the riders have carriages of their own (`TrainTuning.ridersCarriages`), and this is what stays of it. */
export const helpOf = (key: RiderKey, own: boolean): Help => (own ? (RIDERS[key].keeps ?? NO_HELP) : RIDERS[key]);
/** Everything she does for a fight, by rules: her own carriage's too, where the riders have theirs. */
export const riderRules = (key: RiderKey, own: boolean): readonly Rule[] => [...(own ? (RIDERS[key].carriage?.rules ?? []) : []), ...helpOf(key, own).rules];
/** What she is worth in a fight, all of it together. */
export const riderWorth = (key: RiderKey, own: boolean): number => (own ? (RIDERS[key].carriage?.worth ?? 0) : 0) + helpOf(key, own).worth;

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
  late_for_the_yard: { name: "The Dead Yard", worth: -5, rules: [{ do: "on", hears: "fight", then: [{ do: "strength", n: 1, to: "all" }] }], says: "The foes in {fights} start with {strength} more Strength." },
  shovel_in_the_window: { name: "The Pay Window", worth: 2.5, rules: [{ do: "on", hears: "fight", then: [{ do: "heat", n: 4 }] }], says: "{fights} starts with {heat} Heat." },
  no_wages: { name: "The Pay Window", worth: -2, rules: [], unpaid: true, says: "The fights left in this act pay you no money." },
  till: { name: "The Company Store", worth: -6, rules: [], joins: "bailiff", says: "{joins} joins {fights}." },
  kitchen_hands: { name: "The Steakhouse", worth: 2, rules: [{ do: "on", hears: "fight", then: [{ do: "cows", who: "cab", n: 2 }] }], says: "{fights} starts with {cows} cows in the cab." },
  whole_bottle: { name: "The Milk Bar", worth: -2.5, rules: [{ do: "on", hears: "fight", then: [{ do: "while", what: "moreEnergy", n: -1, till: "turnEnd" }] }], says: "Your first turn in {fights} has {moreEnergy} less energy." },
  downed_tools: { name: "The Union Meeting", worth: 8, rules: [], idle: 2, says: "The Company Town builds no model for its first {idle} turns." },
  slow_gangs: { name: "The Union Meeting", worth: -1.5, rules: [{ do: "on", hears: "fight", then: [{ do: "drag", n: 1 }] }], says: "{fights} starts with {drag} Drag." },
  // It is done once a run (`TrainRun.done`), and owed no more.
  deaths_favour: { name: "Hello Again", worth: 1, rules: [{ do: "while", what: "lastStand", n: 20 }], says: "The next time your health would reach 0, it is {lastStand} instead." },
  deaths_hand: { name: "Hello Again", worth: 3, rules: [], foes: 9000, says: "Every foe you meet starts at nine tenths of its health." },
  loose_boiler: { name: "The Wreck of the 4:15", worth: -2, rules: [{ do: "on", hears: "turnStart", first: 1, inFight: true, then: [{ do: "throw", n: 1, to: "hand" }] }], says: "{fights} starts with a Cinder in your hand." },
  riders_coffee: { name: "The Riders' Camp", worth: 2.5, rules: [{ do: "on", hears: "fight", then: [{ do: "next", what: "energy", n: 1 }] }], says: "Your first turn in {fights} has {next} more energy." },
} as const satisfies Readonly<Record<string, Owed>>;

export type OwedKey = keyof typeof ALL_OWED;
export const OWED: Readonly<Record<OwedKey, Owed>> = ALL_OWED;
export const isOwed = (key: string): key is OwedKey => Object.hasOwn(OWED, key);
