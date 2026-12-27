// The captions of the pages between the acts, which tell an act from its fights (asked for so by the owner, 2026-12-26: "the
// point is to take these moments and turn them into something like a story"). One voice tells it, the ship's: "we", what
// happened, in plain words, as short as it goes. True numbers, true names, true days. No advice, no blame, no praise, and
// nothing a player would have to have seen elsewhere. Several forms where the same thing happens often.

import type { PersonId } from "../people.ts";

/** What stands for one in the middle of a sentence. */
export type Says = { readonly they: string; readonly their: string; readonly them: string };
const SHE: Says = { they: "she", their: "her", them: "her" }, HE: Says = { they: "he", their: "his", them: "him" }, THEY: Says = { they: "they", their: "their", them: "them" };
export const IT: Says = { they: "it", their: "its", them: "it" };
export const PRONOUN: Readonly<Record<PersonId, Says>> = {
  tam: SHE, pim: SHE, ulla: SHE, keepDry: HE, sixtieth: SHE, lunt: SHE, bashir: HE, colin: HE, esperanza: SHE, bernadette: SHE, obuya: HE, usher: HE, wilf: HE, claire: SHE, maud: SHE, doreen: SHE, szabo: HE, petty: HE, luis: HE, agnieszka: SHE, abernathys: THEY, nasrin: SHE, ngaire: SHE, lucian: HE, ifeoma: SHE, fatoumata: SHE, warden: HE, sunny: SHE, junho: HE, wiebke: SHE, norm: HE,
};

/** `{day}` a day's number; `{later}` "Two days later" (small letters inside a sentence); `{foe}` a ship with its article, `{Foe}` as a sentence begins; `{foes}` all that were there, "two Raiders and a Snatcher"; `{who}` somebody's or a part's name; `{n}` a number, in letters up to twelve where a sentence begins; `{they}`, `{their}`, `{them}`. */
export const TELLS = {
  opens: ["Day {day}. {boxes}"], opensAgo: ["{Earlier}. Day {day}, {boxes}"], opensAgoOnly: ["{Earlier}: day {day}."],
  // Whoever or whatever will matter comes aboard.
  /** "We rescued Ulla Brandt": the owner's own words. */
  freed: ["Day {day}. We rescued {who} from {foe}."],
  pod: ["Day {day}. We rescued {who}.", "Day {day}. {who} was adrift. We took {them} in."],
  came: ["Day {day}. {who} came aboard."],
  cut: ["Day {day}. We cut the {who} off {foe}.", "Day {day}. We took the {who} off {foe}."],
  bought: ["Day {day}. We bought the {who}."],
  found: ["Day {day}. We found the {who}."],
  grown: ["Day {day}. We grew the {who}."],
  /** The owner's own sentence. */
  keep: ["{Later} {they} earned {their} keep."],
  keepDay: ["Day {day}. {Whom} earned {their} keep."], keepOld: ["Day {day}. {Whom} earned {their} keep, {n} days after {came}."],
  keepAtDay: ["Day {day}. Against {foe}, {whom} earned {their} keep."], keepAtOld: ["Day {day}. Against {foe}, {whom} earned {their} keep, {n} days after {came}."],
  keepAt: ["{Later}, against {foe}, {they} earned {their} keep."],
  keepSame: ["{They} earned {their} keep {later}."],
  // The ship that it is about.
  meets: ["{Later} we met {foe}."], meetsThen: ["Then we met {foe}."],
  meetsFirst: ["Day {day}. We met {foe}."],
  meetsMany: ["{Later} there were {foes}."], meetsManyThen: ["Then came {foes}."],
  meetsManyFirst: ["Day {day}. There were {foes}."],
  /** Another fight that was close. */
  near: ["Day {day}. {Foe}. We had {n} blood left."],
  /** What hit her hardest, in the voice of a walk. */
  // So much was to come, and nothing came.
  looms: ["Day {day}. {Foe} was going to take {n} blood off us."], loomsMany: ["Day {day}. {Foes} were going to take {n} blood off us."], loomsFull: ["Day {day}. {Foe} had all {hands} of our hands. {n} blood was coming."], loomsFullMany: ["Day {day}. {Foes} had all {hands} of our hands. {n} blood was coming."], loomsHeld: ["Day {day}. All {hands} of our hands were full. {Foe} was going to take {n} blood off us."], loomsHeldMany: ["Day {day}. All {hands} of our hands were full. {Foes} were going to take {n} blood off us."],
  sparedBox: ["We held a container in the way. {free}"], sparedShip: ["We held one of their own in the way. {free}"], sparedHand: ["The {who} held {it} off. {free}"], sparedHands: ["We held {it} off. {free}"], sparedPerson: ["{who} stopped it. {free}"], sparedBroke: ["We broke it first. {free}"], sparedBrokeBy: ["The {who} broke it first. {free}"], sparedBrokeOf: ["We broke {n} of them first. {free}"], sparedBrokeAll: ["We broke them first. {free}"], sparedLet: ["We let go in time. {free}"], spared: ["Nothing came of it."], sparedFree: ["It cost us nothing."], sparedTurn: ["That turn cost us nothing."],
  worst: ["Day {day}. The worst of it was {what}."], worstAmid: ["Day {day}. Nothing hit us harder than {what}."], worstOnly: ["Day {day}. The only thing that ever hit us was {what}."], took: ["{n} blood."], tookHeld: ["A wound of {was}. {Hands} hands pressed it down to {n}."], tookHeldOne: ["A wound of {was}. One hand pressed it down to {n}."], tookLeft: ["{n} blood. We had {left} left."], tookHere: ["The worst of it was here: {what}, {n} blood."], tookOnly: ["The only thing that ever hit us was {what}: {n} blood."],
  /** It had cost her blood before. */
  before: ["Day {day}. {Foe} took {n} blood off us."],
  again: ["{Later} there was another one."],
  holds: ["We had {n} hands on it."], holdsOne: ["We had one hand on it."], holdsMany: ["We had our hands full."],
  left: ["{n} blood left."], count: ["{n}."],
  lowest: ["We had {n} blood left."], lowestMuch: ["We were down to {n} blood."],
  bleeds: ["Then the wounds took us down to {n} blood."], bleedsFrom: ["We had {had} blood left. Then the wounds took us down to {n}."],
  hit: ["It hit us for {n}."],
  // How it was turned.
  breaks: ["Then it broke.", "And then it broke."], breaksMany: ["Then the last of them broke."],
  byPart: ["The {who} broke it."], byBox: ["{n} containers were enough.", "{n} containers did it."], byOneBox: ["One container was enough."], byShip: ["We hit it with one of its own."], byPerson: ["{who} finished it."],
  mostHull: ["{They} did more damage than all our other hands put together."], someHull: ["{They} did {n} damage."], stopped: ["{They} kept {n} damage off us."], blows: ["{They} stopped {n} blows."], once: ["{They} broke {n} ships in one go."], topped: ["The {who} did {n} damage."], saved: ["{They} saved us {n} blood."], hands: ["{They} got us {n} more hands."],
  // What came after.
  cellIn: ["{who} was locked up in {foe}."], cell: ["{who} sat in one of its cells.", "{who} was locked up in it."],
  rests: ["Day {day}. We lay still for {n} days."], restsOne: ["Day {day}. We lay still for a day."],
  boss: ["Day {day}. {Foe}."], bossTurns: ["It took {n} turns."], bossOne: ["It took one turn."], bossCost: ["It cost us {n} blood."], bossFree: ["It never touched us."],
  thrown: ["We had thrown {n} containers at them.", "{n} containers were gone."], thrownAll: ["We had no container left."],
  // Nobody could touch us.
  easy: ["Day {day}. {Foes}."], easyOut: ["Day {day}. {Foes}. We got {who} out."], easyWith: ["Day {day}. {Foes}. {who} watched."], easyAll: ["Nobody touched us."], easyFew: ["The fights cost us {n} blood."], sits: ["The captain never got up."], guests: ["{who} came aboard."], looks: ["Nobody aboard looked up."], sleeps: ["We slept well."],
  // How it ended.
  lost: ["We had {n} blood left. It hit us for {m}."], lostMuch: ["{n} blood left, and one more blow."], lostNext: ["The next blow did {m}."], lostTurn: ["The next turn took {m}."], lostTurnMuch: ["We had {n} blood left. The next turn took {m}."], lostLast: ["The next one was the last."], out: ["Everybody got out."],
} as const satisfies Record<string, readonly string[]>;
export type Tells = keyof typeof TELLS;

/** What a ship strikes with, where that is not the ship itself: "a Lurker's missile"; or what it does, "a Fuse going off". */
export const STRIKES: Readonly<Record<string, string>> = { fireship: " going off", tagalong: "missile", grinder: "saw", bailiff: "hook", boom: "saw", cutter: "shears" };

/** What is seen, for whoever has the page read out. */
export const SEES = {
  opens: "She is on her way, small under a wide sky.", joins: "{who}.", meets: "{Foe} comes at her.", worst: "{Foe} strikes her.", spared: "{Foe} strikes at her and does not reach her.", holds: "Her hands close on {foe}.", beat: "{Foe} cuts into her side. Pieces of her fly.", bleeds: "No ship is left. She lies torn open, her hands on her wounds.", lowest: "She lies torn open under {foe}, her hands on it and on her wounds.", breaks: "{Foe} breaks in two.", earns: "{who} at work on {foe}.",
  tossed: "The captain's cabin after the blow. His armchair has slid to the wall, with his brain in it, whole. Three spare captains have tumbled out of the wardrobe and sleep in a heap.", calm: "The captain's cabin. His brain sits at its ease in a large armchair. In the open wardrobe hang his spare bodies, asleep.",
  cell: "{who} stands in the open door of a cell.", rests: "She lies still, every roof shut, her eye closed.", boss: "{Foe}, close by.", easy: "{Foe} drifts past her in two halves. Her eye follows it.", lost: "The last blow.", before: "{Foe} at her side.",
} as const;

/** What waits: the last picture of an act, by the boss the next one has in this run. Never more than a trace of it. */
export const WAITS: Readonly<Record<string, { readonly sees: string; readonly tells?: string }>> = {
  properDistance: { sees: "A green leaf lies on the back of her hand.", tells: "There are no trees out here." },
  orchard: { sees: "A row of hooks goes by overhead. On one of them hangs a container.", tells: "Somebody ahead was hanging containers on hooks." },
  glasshouse: { sees: "The bows of nine ships, bolted together in three rows, with engines behind them.", tells: "Nine ships, bolted into one." },
  everythingInItsPlace: { sees: "The stars stop along a straight line. In the dark below it one square is lit.", tells: "Something large was hiding the stars." },
  appeal: { sees: "Three empty niches. On a brass plate below the last stands: {foe}.", tells: "{Foe} was coming back." },
  talok: { sees: "Drawings of her hands lie on a table, numbered. {a} has a circle around it.", tells: "Somebody had been drawing our hands." },
};
/** What came this far: the end of an act is a picture and that count (asked for so by the owner, 2026-12-23). */
export const ABOARD = { none: "No container aboard.", one: "One container aboard.", many: "{n} containers aboard." } as const;
