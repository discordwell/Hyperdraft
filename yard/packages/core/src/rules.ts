// How code plugs into the engine. A `Game` is content (data) plus rules (code).
// Core's engine runs the turn; it reaches the case track and drinking only
// through the `CaseTrack` and `DrinkRules` slots, which the mechanics package
// fills. Every operation kind has exactly one `OpModule`: one execute function
// and one text function (bible part 3 section 2). `OpRegistry` is a mapped
// type, so leaving an operation out of a game's rules is a type error.

import type { Content, CardFace, CaseDef, Goal, StepDef, Tuning } from "./content.ts";
import type { EffectCtx, CaseProgress, EncounterState, Frame, GameState, RunState } from "./state.ts";
import type { CardUid, EnemyUid } from "./ids.ts";
import type { OpKind, OpOf } from "./ops.ts";
import type { BlockKind, EventBlock, GameEvent } from "./events.ts";
import type { StatusStacks, StatusTable } from "./statuses.ts";
import type { RetiredTuning, TuningName, Tunings } from "./tunings.ts";
import type { Words } from "./text/words.ts";

/** Builds the event log during one `step`. Not state. */
export interface EventLog {
  /** False when the caller asked for no events (the simulator); emit is then a no-op. */
  readonly enabled: boolean;
  emit(event: GameEvent): void;
  /**
   * Takes back `event`, emitted earlier into the block still open (ruling 20, 2026-12-04: a trigger that changed
   * nothing is not said to have fired). A log that keeps the record implements it; one that only reads events as they
   * come, for a preview, may leave it out.
   */
  retract?(event: GameEvent): void;
  open(block: BlockKind, label: string): void;
  close(): void;
  /** The finished top-level blocks. Throws if a block is still open. */
  take(): EventBlock[];
}

/** The working context of one `step`: the private clone being mutated, and the log. */
export type Sim = {
  readonly game: Game;
  readonly state: GameState;
  readonly log: EventLog;
};

/**
 * A Sim known to be on the encounter screen. `enc` and `run` point into
 * `state`. `stack` is the interpreter's frame stack while an effect runs; it
 * moves into `enc.pending` when a choice pauses it (interpreter.ts).
 */
export type EncSim = Sim & {
  readonly enc: EncounterState;
  readonly run: RunState;
  readonly stack: Frame[];
};

/**
 * How an operation is rendered. `combat` is set when the text is shown during
 * an encounter: numbers then come from the same functions the executor uses
 * (rule 47, wiki R1), so shown and dealt numbers cannot differ.
 */
export type TextCtx = {
  readonly game: Game;
  /**
   * `countsUnknown`: the effect happens later than `es` (a step's on-fill, a
   * Spent: text, a part of a card after a choice or a hidden draw), so a
   * count it reads is not known now and prints as its rule; constants still
   * show with the statuses in `es`.
   *
   * `landed`: the attacks a damage part of a hand card landed when the copy of
   * the play ran it from a known state (text/hand.ts), in order, so a trigger
   * between two of its hits shows in the hits after it.
   */
  readonly combat: { readonly es: EncSim; readonly ctx: EffectCtx; readonly countsUnknown?: boolean; readonly landed?: readonly LandedHit[] } | null;
  /**
   * Who the text speaks about: card, relic and Habit text speaks to the player
   * ("deal 6 damage"), intent text describes the actor ("gains 10 Block").
   * Unset: an enemy or Scene source in combat means "it", anything else "you".
   */
  readonly voice?: "you" | "it";
};

/** One hit as it landed: its target, the amount before Block, and the target's statuses as it landed. */
export type LandedHit = { readonly target: EnemyUid; readonly amount: number; readonly on: StatusStacks };

export type OpModule<K extends OpKind> = {
  /** Does the operation. Mutates `es`. Sets `es.enc.pending` to pause (only `scry` does). */
  readonly execute: (op: OpOf<K>, ctx: EffectCtx, es: EncSim) => void;
  /** One clause, lower case, no final period: "deal 6 damage", "scry 3". The card renderer joins clauses. */
  readonly text: (op: OpOf<K>, tc: TextCtx) => string;
};

export type OpRegistry = { readonly [K in OpKind]: OpModule<K> };

/** Operations whose modules live in mechanics/case and mechanics/drink. */
export type CaseOpKind = "fill" | "spendLimit" | "rewriteStep" | "advance" | "meter";
export type DrinkOpKind = "drink" | "setDrunk" | "addDrunk" | "restoreSymbols";
export type CoreOpKind = Exclude<OpKind, CaseOpKind | DrinkOpKind>;
export type CoreOps = { readonly [K in CoreOpKind]: OpModule<K> };
export type CaseOps = { readonly [K in CaseOpKind]: OpModule<K> };
export type DrinkOps = { readonly [K in DrinkOpKind]: OpModule<K> };

/** The case track's engine slot (mechanics/case). Rules 21-45, 60-62, 138-142. */
export type CaseTrack = {
  /** Rules 30, 41, 60, 141: fresh progress for an encounter of this (already adjusted) case. */
  readonly init: (game: Game, def: CaseDef, run: RunState) => CaseProgress;
  /** Rules 23-24: never below 0. Drunk no longer touches it (rule 84 retired, 2026-12-03). */
  readonly spendLimit: (es: EncSim) => number;
  /** Whether an optional step is open, so `endTurn` offers `optionalFirst: true` (rule 42). */
  readonly hasOpenOptional: (es: EncSim) => boolean;
  /**
   * Rule 21 steps 2 to 6: `turnEnd` triggers (V20), spent cards to the
   * discard pile (25), Hunch (26) and `hunch` triggers (V21), placement (27,
   * 33, 42) with the wilds Fills gave in steps 2 and 3 (V15), lost symbols
   * (28), the Floor (29) and `floor` triggers (V22), then each spent card's
   * Spent: text and `cardSpent` triggers (V18, V19); on-fill effects and
   * victory (138-140, 39) throughout. The engine has already checked the
   * spend is legal and runs the rest of rule 21.
   */
  readonly endTurnSpend: (es: EncSim, spend: readonly CardUid[], optionalFirst: boolean) => void;
  /**
   * Rules 35, 40, 69: called by the engine after defeated enemies are removed.
   * Fills Defeat steps they complete (and a current Defeat step already true),
   * then checks for victory.
   */
  readonly settle: (es: EncSim) => void;
  /** "2 of lens or book", "Defeat Big Sal", "Defeat the Ragpicker, or 3 of lips or book". */
  readonly describeStep: (game: Game, def: StepDef) => string;
  readonly describeGoal: (game: Game, goal: Goal) => string;
};

/**
 * Drinking's engine slot (mechanics/drink). Rules 80-83, 143. Drunk's two
 * costs (rules 165-174) are the engine's own (engine/drunk.ts), as Paired is:
 * a miss and dead symbols are marks every play and spend reads.
 */
export type DrinkRules = {
  /** Rule 81: false for a Drink card while your Drunk is at the cap, where you refuse another drink. */
  readonly canPlay: (es: EncSim, face: CardFace) => boolean;
  /** Rule 13's "your Drunk drops by 1 (never below 0)", just after it has been read (rule 165). */
  readonly turnStart: (es: EncSim) => void;
};

export type Rules = {
  readonly ops: OpRegistry;
  readonly caseTrack: CaseTrack;
  readonly drink: DrinkRules;
};

/** Everything a game is: what bible part 3 calls `content` in `step(content, state, action)`. */
export type Game = {
  readonly content: Content;
  readonly rules: Rules;
  /** The named tunings the game offers (tunings.ts; BRIEF 5.11). Absent: the content is the only tuning. */
  readonly tunings?: Tunings;
  /** The named tuning `content` is under (tunings.ts withNamedTuning). Absent: the default. */
  readonly tuningName?: TuningName;
  /**
   * Tunings the game had and no longer has, by the content hash their runs carried (tunings.ts continueRetired): a save
   * of one continues on the game as it is. Beside `content`, so stating it moves no content hash.
   */
  readonly retired?: readonly RetiredTuning[];
  /**
   * The game's statuses: each one's behaviour from core's list, how it ticks and stacks, and its name (statuses.ts).
   * Absent: the classic four. Beside `content`, as `rules` is, so stating it moves no content hash.
   */
  readonly statuses?: StatusTable;
  /** The game's words for what the chassis's sentences name (text/words.ts). Absent ones are the chassis's. */
  readonly words?: Partial<Words>;
};

/** The game with some of section 9's tuning numbers changed, for the playtest bots' forks. Content stays immutable. */
export function withTuning(game: Game, change: Partial<Tuning>): Game {
  return { ...game, content: { ...game.content, tuning: { ...game.content.tuning, ...change } } };
}
