// One row for each word of the language (language.ts), holding all that is known of it: what it does, how a card says it,
// what it is worth to a deck, and what a card grows with by it. The rows stand in family/, one file for each family of
// words, so a word is written, worded, priced and mended in one place; table.ts joins them.

import type { Act, ActKind, ActOf, AshTuning, HoldOf, ScaleCount, StandingName, Tally, TrainCtx, TrainTuning, Which } from "../types.ts";
import type { Doing } from "./acts.ts";
import type { Pricing } from "./worth.ts";

/** Which side of a card an act is on. A fitting's rule is said as a carriage's. */
export type Face = "played" | "coupled";

/**
 * Where a coupled carriage stands as its words are read: its number, and every loaded carriage's, its own among them;
 * the cows that count on it, and whether they add to its Heat and its cards too (`gives`); and, alight, how many of your turns' ends it has left, how often it activates each pass where
 * that is not twice, and whether its fire then goes out and leaves it (`goesOut`); and what a foe who joined deals (`blow`). A Couple side read at a place names by number the
 * carriages its acts reach, and says where there is none, by the rules the acts read (types.ts `carNamed`, who.ts
 * `swapPair`). Regression (ask T7-car-words): Coupling Rod on carriage 1 with Brace on 2 said "Swap two carriages.
 * Activate both.", and swapped nothing and activated carriage 2 alone.
 */
export type Place = { readonly flatcar: number; readonly coupled: readonly number[]; readonly cows?: number; readonly gives?: boolean; readonly alight?: number; readonly alightTimes?: number; readonly goesOut?: boolean; readonly blow?: number };

/** What a face is said with: the numbers of the train's rules and the ash's, where it stands (null for a card's own face), what each cow aboard adds to its damage and Block numbers (a Play side reads none), and for a Play side in the hand the Cinders she has now, in it and in the ash pan. */
export type Saying = { readonly face: Face; readonly t: TrainTuning; readonly ash: AshTuning; readonly place: Place | null; readonly cows: number; readonly cinders?: number | undefined };

/** One part of a face's words: a clause that may join the clauses beside it with "and", or sentences that stand alone. */
export type Part = { readonly alone: false; readonly clause: string } | { readonly alone: true; readonly sentences: readonly string[] };

/** One kind of act. */
export type ActRow<K extends ActKind> = {
  /** Does it once. It never asks whether the fight is over: the interpreter does, before each act. */
  readonly does: (ctx: TrainCtx, act: ActOf<K>, d: Doing) => void;
  /** It is done though the hit before it has just won the fight, for what it gives is the run's: a card that pays for a foe's fall pays for the last one's. */
  readonly outlives?: true;
  /** Its words on a face. `prev`: the act before it there. */
  readonly says: (act: ActOf<K>, w: Saying, prev: Act | null) => Part;
  /** Its words on a carriage where it stands, for an act that reaches a carriage by its place, naming it by its number. Null: as `says`. */
  readonly there?: (act: ActOf<K>, w: Saying, p: Place) => Part | null;
  /** What doing it once is worth, in points of a foe's health (worth.ts). */
  readonly worth: (act: ActOf<K>, v: Pricing) => number;
  /** The count a card grows with by it, beside any its numbers read. */
  readonly grows?: (act: ActOf<K>) => ScaleCount | undefined;
};
export type ActRows<K extends ActKind> = { readonly [k in K]: ActRow<k> };

/** One count a card reads. */
export type TallyRow = {
  readonly reads: (ctx: TrainCtx, d: Doing) => number;
  /**
   * What one of it is called after "for each", the same on both sides or a word for each: a card is played between passes
   * and reads the last one. `many`: more than one, after "for every 3". Null for a yes or a no, which `asks` says.
   */
  readonly each: Readonly<Record<Face, string>> | string | null;
  readonly many?: string;
  /** All of it, where a card reads a share: "your Block". */
  readonly whole?: string;
  /** How an `if` asks for `least` of it: "if you have 12 Heat or more". */
  readonly asks: (least: number, face: Face) => string;
  /** How many a typical fight has where a card reads it, and how often an `if` finds what it asks. */
  readonly mean: number;
  readonly found?: number;
  readonly grows?: ScaleCount;
};

/** One thing a carriage or a fitting hears. */
export type HearsRow = {
  /** The thing as it happens once: "a Cinder burns", "another carriage is destroyed". `which`: whose it is, and how much of it at once, where the words say so. */
  readonly says: (which: Which) => string;
  /** How a listener's sentence opens, where it is not as every other's: "whenever a Cinder burns", "the first time each turn a Cinder burns" (say.ts `opening`). Null: as every other's. */
  readonly opens?: (which: Which) => string | null;
  /** How often it happens in a turn, for a card's worth. */
  readonly often: number;
  readonly grows?: ScaleCount;
};

/** How two of a kind that hold at once count: they add up, they multiply, the most or the least one counts, or one is enough. */
export type Stack = "add" | "times" | "most" | "least" | "any";

/** One thing that holds. Where it is read is the engine's: each name at one place. */
export type HoldRow<S extends StandingName = StandingName> = {
  readonly stack: Stack;
  /** Its words, a clause ("each cow counts twice") or whole sentences. */
  readonly says: (rule: HoldOf<S>, w: Saying) => Part;
  /** What one turn of it is worth, in points of a foe's health. */
  readonly worth: (rule: HoldOf<S>) => number;
  readonly grows?: ScaleCount;
};
export type HoldRows<S extends StandingName> = { readonly [k in S]: HoldRow<k> };

/** What a family file holds: its words' rows, by name. */
export type Family<A extends ActKind, T extends Tally, H extends string, S extends StandingName> = {
  readonly acts: ActRows<A>;
  readonly tallies: Readonly<Record<T, TallyRow>>;
  readonly hears: Readonly<Record<H, HearsRow>>;
  readonly holds: HoldRows<S>;
};
