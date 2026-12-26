// How code plugs into the engine. A `Game` is content (data) plus rules (code).
// Core's engine runs the turn; it reaches a game's mechanic only through
// `Rules.mechanics` (mechanic.ts), and the case's goals through `Rules.goals`.
// Every operation kind has exactly one `OpModule`: one execute function and
// one text function (bible part 3 section 2). `OpRegistry` is a mapped type,
// so leaving an operation out of a game's rules is a type error.

import type { DeckKind } from "./deck-kinds.ts";
import type { Content, CaseDef, Goal, StepDef, Tuning } from "./content.ts";
import type { Mechanics } from "./mechanic.ts";
import type { EffectCtx, CaseProgress, EncounterState, EnemyState, Frame, GameState, RunState } from "./state.ts";
import type { ActWatch } from "./engine/enemy-turn.ts";
import type { InForce } from "./engine/in-force.ts";
import type { CardUid, EnemyUid } from "./ids.ts";
import type { Op, OpKind, OpOf } from "./ops.ts";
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
  /** `actor`: whose act an `enemyAct` is. */
  open(block: BlockKind, label: string, actor?: EnemyUid): void;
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
  /**
   * The fight has closed: its outcome set and rule 97 done (engine/encounter.ts `finishEncounter`), as each module's
   * `run.close` runs. A card lost for the run now leaves the deck at once (engine/zones.ts `loseForRun`). Absent: in the fight.
   */
  readonly closed?: true;
  /**
   * Set while the fight is only being asked about (`asking`; engine/step.ts `playActionsOf`) and nothing in it changes:
   * what several questions need is worked out once and kept here. Absent wherever anything may change.
   */
  still?: Still | undefined;
  /** The card taken from a list before the card that asks was played, and what was laid out there, until its word asks (engine/pick.ts). */
  picked?: { readonly card: CardUid; readonly laid: readonly CardUid[] } | undefined;
  /** Who is told as each of them acts, on a copy whose turn is ended to see what comes of it (engine/enemy-turn.ts). */
  watch?: ActWatch | undefined;
};

/** What is kept of a fight while it is only asked about: what is in force (engine/in-force.ts), and whom a hand can reach (engine/lookup.ts). */
export type Still = { inForce?: InForce; touchable?: EnemyState[] };

/** What `ask` says of a fight, which it does not change. The fight stays the same object: a game may keep things by it. */
export function asking<T>(es: EncSim, ask: (es: EncSim) => T): T {
  if (es.still !== undefined) return ask(es);
  es.still = {};
  try {
    return ask(es);
  } finally {
    es.still = undefined;
  }
}

/**
 * Where a card is read, so a card that counts something can say the number its count makes now (ask beast, the cards
 * round, 2026-12-22): the run it is in or offered to; the fight under way, null off one; and its uid where it is in the
 * hand and can be played now, null anywhere else (a pile, the deck, an offer), where a count of the fight's prints as
 * its rule. `card`: its uid wherever it is one of the run's own cards, for what a run has done to that card alone.
 */
export type CardNow = { readonly run: RunState; readonly fight: EncSim | null; readonly inHand: CardUid | null; readonly card?: CardUid };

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
   * between two of its hits shows in the hits after it; `landedBy`, the damage
   * operation that landed them: the part itself, or the one damage operation
   * of the branch an `if` part ran ("Paired: deal 7 damage 3 times instead").
   */
  readonly combat: { readonly es: EncSim; readonly ctx: EffectCtx; readonly countsUnknown?: boolean; readonly landed?: readonly LandedHit[]; readonly landedBy?: Op } | null;
  /**
   * The relics the run holds, where the text is read for a run outside a fight (its deck, an offer, the forge): a module
   * that words a card by the relics held (Mechanic.cardText's `held`; delve's keepsakes that change a card) reads them.
   * In a fight they are `combat.es.run.relics`.
   */
  readonly relics?: readonly string[];
  /** Where the card is read, for a number a count makes (`CardNow`): the run's pages give the run, a fight's hand the fight. */
  readonly now?: CardNow;
  /**
   * Who the text speaks about: card, relic and Habit text speaks to the player
   * ("deal 6 damage"), intent text describes the actor ("gains 10 Block").
   * Unset: an enemy or Scene source in combat means "it", anything else "you".
   */
  readonly voice?: "you" | "it";
  /**
   * A card in your hand: it says what playing it now does and no more (Fill what goes anywhere), and names what it will
   * take or change places with. How a counted number is worked out is said beside it (`HandCardView.rule`).
   */
  readonly inHand?: true;
  /** The thing being worded lowers the spend limit, so one card may be all there is to spend (rule 29). */
  readonly oneIsEnough?: boolean;
};

/** One hit as it landed: its target, the amount before Block, and the target's statuses as it landed. */
export type LandedHit = { readonly target: EnemyUid; readonly amount: number; readonly on: StatusStacks };

export type OpModule<K extends OpKind> = {
  /** Does the operation. Mutates `es`. Sets `es.enc.pending` to pause (only `scry` does). */
  readonly execute: (op: OpOf<K>, ctx: EffectCtx, es: EncSim) => void;
  /** One clause, lower case, no final period: "deal 6 damage", "scry 3". The card renderer joins clauses. */
  readonly text: (op: OpOf<K>, tc: TextCtx) => string;
  /** Why a card in your hand does less of it now than is printed on it, one plain sentence for whoever points at the card; null while it does it all. */
  readonly less?: (op: OpOf<K>, tc: TextCtx) => string | null;
};

export type OpRegistry = { readonly [K in OpKind]: OpModule<K> };

/** Operations whose modules live in mechanics/case and mechanics/drink. */
export type CaseOpKind = "fill" | "spendLimit" | "rewriteStep" | "advance" | "meter" | "anySymbol" | "cuff" | "hunch" | "spendBeside" | "takeSymbols" | "putSymbolsBack";
export type DrinkOpKind = "drink" | "setDrunk" | "addDrunk" | "restoreSymbols";
export type CoreOpKind = Exclude<OpKind, CaseOpKind | DrinkOpKind>;
export type CoreOps = { readonly [K in CoreOpKind]: OpModule<K> };
export type CaseOps = { readonly [K in CaseOpKind]: OpModule<K> };
export type DrinkOps = { readonly [K in DrinkOpKind]: OpModule<K> };

/**
 * The case's goals: its beats of steps, the optional step and the rival meter (rules 30-45, 60-62, 138-142, 183). The
 * chassis's own structure, read by waves, the stage and the observation; every game on this chassis uses
 * `@yard/mechanics` `caseGoals`. A game's mechanic is in `Rules.mechanics` (mechanic.ts).
 */
export type CaseGoals = {
  /** Rules 30, 41, 60, 141: fresh progress for an encounter of this (already adjusted) case. */
  readonly init: (game: Game, def: CaseDef, run: RunState) => CaseProgress;
  /**
   * Rules 35, 40, 69: called by the engine after defeated enemies are removed.
   * Fills Defeat steps they complete (and a current Defeat step already true),
   * then checks for victory.
   */
  readonly settle: (es: EncSim) => void;
  /** Somebody mended, stood up or came in, and nothing has settled since: what is asked of him is worked out anew. */
  readonly renew: (es: EncSim) => void;
  /** What waits for the first card you play (`CaseProgress.given`) goes on the case, as it does when that card is done. */
  readonly layWaiting: (es: EncSim) => void;
  /** "2 of lens or book", "Defeat Big Sal", "Defeat the Ragpicker, or 3 of lips or book". */
  /** `placed`: what lies on it, for a step whose words count it (a man's own, while any symbol goes on him). */
  readonly describeStep: (game: Game, def: StepDef, placed?: number) => string;
  readonly describeGoal: (game: Game, goal: Goal) => string;
};

export type Rules = {
  readonly ops: OpRegistry;
  readonly goals: CaseGoals;
  /** The game's defining module and its risk module (mechanic.ts). */
  readonly mechanics: Mechanics;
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
   * The builds the owner played whose runs go on, by the content hash their runs carried (tunings.ts continueRetired): a
   * tuning the game had and no longer has, or the content of a build hosted before a change to the pool. A save of one
   * continues on the game as it is. Beside `content`, so stating it moves no content hash.
   */
  readonly retired?: readonly RetiredTuning[];
  /**
   * A run saved on any earlier build goes on where the content can still show it and play it, listed in `retired` or
   * not: for a game that changes several times a day while people are in the middle of runs.
   */
  readonly anyBuild?: true;
  /**
   * The game's statuses: each one's behaviour from core's list, how it ticks and stacks, and its name (statuses.ts).
   * Absent: the classic four. Beside `content`, as `rules` is, so stating it moves no content hash.
   */
  readonly statuses?: StatusTable;
  /** The game's words for what the chassis's sentences name (text/words.ts). Absent ones are the chassis's. */
  readonly words?: Partial<Words>;
  /** The kinds of deck it means to be won with (deck-kinds.ts; read it by `deckKindsOf`). Beside `content`, so stating it moves no content hash. */
  readonly deckKinds?: readonly DeckKind[];
};

/** The game with some of section 9's tuning numbers changed, for the playtest bots' forks. Content stays immutable. */
export function withTuning(game: Game, change: Partial<Tuning>): Game {
  return { ...game, content: { ...game.content, tuning: { ...game.content.tuning, ...change } } };
}
