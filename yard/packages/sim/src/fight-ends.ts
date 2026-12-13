// Whether every fight ends: the reading the gate on fights that cannot end binds (the third game's Cell Nine, S21; the
// first game's Graves). The strongest player plays whole runs; every fight it plays that is cut off at the cap, or runs
// far beyond the game's own ordinary fights, is played again from the same start by a player `width` times as wide.
// A fight the wider player cannot end either is the game's (its rules keep the fight going); one the wider player ends
// is the player's (it dawdles, and the player is mended, never the game).
//
// "Far beyond" is read from the game's own fights, with no number the game gives: Tukey's far-out fence over the turn
// counts of the ordinary fights the strongest player played (Q3 + 3 x the spread between the quartiles, the spread at
// least one turn). A fight past it, or cut off at the cap (sim harness.ts STALL_TURNS), is read.
//
// `pnpm sim:ends --game ID --hard --runs N --out runs/<game>/lab/fight-ends.json` writes it, stamped with the content
// hash it was read on (as `pnpm sim:cause` stamps its reading).

import type { BotSpec } from "./task.ts";
import type { Trap } from "./soft-lock.ts";

/** How a player's play of one fight ended: as the fight's own end, or cut off at the cap (harness.ts `endAtCap`). */
export type FightEnd = "won" | "lost" | "stalled" | "capped";

/** One player's play of one fight, from its start. */
export type FightPlay = {
  /** Turns the fight lasted (to its end or the cut). */
  readonly turns: number;
  readonly end: FightEnd;
  /** Health the player lost over the fight, and the foes' health lost, summed. */
  readonly hpLost: number;
  readonly foeHpLost: number;
};

/**
 * Why neither side finishes, each read from the fight's log over its last turns (the window: the turns past the fence,
 * at most the last STALL_WINDOW of them).
 */
export type StallWhy =
  /** No unit's health moved over the window's `turns` turns: nobody hurts anybody. */
  | { readonly why: "no-health"; readonly turns: number }
  /**
   * A count climbs or falls and comes back, `times` times over the window: a unit's health healed back, block or a
   * status's stacks reset each turn, a foe that rises again. `count` names it as the screen does ("the Warden's health").
   */
  | { readonly why: "count-resets"; readonly count: string; readonly low: number; readonly high: number; readonly times: number }
  /**
   * The board at a turn's start is a board already seen: since turn `since` it repeats every `period` turns. A rule keeps
   * the state; nothing either side does moves the fight on.
   */
  | { readonly why: "state-kept"; readonly since: number; readonly period: number }
  /** The player played no card and laid nothing over the window's `turns` turns: it waits (the player's, when the wider player ends it). */
  | { readonly why: "player-waits"; readonly turns: number }
  /**
   * A count a module declares that the player raised in his turn was, by the next turn's start, no higher than at this
   * turn's, every turn he raised it, `times` times (LN154: a state that undoes the player's work every turn).
   */
  | { readonly why: "work-undone"; readonly count: string; readonly times: number; readonly high: number };

/**
 * Whose a long fight is:
 * - "game": neither player ends it (both are cut at the cap): the fight cannot end, and the gate fails the game;
 * - "slow": it ends, but far beyond the game's ordinary fights for the wider player too (the first game's last boss, 20
 *   to 79 turns): the game's, listed;
 * - "player": the wider player ends it within the fence, or ends it where the strongest player is cut: the player
 *   dawdles, and the player is mended.
 */
export type LongFightFault = "game" | "slow" | "player";

/** One fight past the fence or cut off at the cap. */
export type LongFight = {
  /** The run's seed, and the fight's place in the run (from 0). */
  readonly seed: number;
  readonly fight: number;
  /** The fight's case, its name as the screen prints it, its tier and its act. */
  readonly case: string;
  readonly name: string;
  readonly tier: string;
  readonly act: number;
  /** The strongest player's play of it, and the wider player's from the same start. */
  readonly player: FightPlay;
  readonly wider: FightPlay;
  readonly fault: LongFightFault;
  /** Why it does not end, read from the strongest player's log (empty when nothing in the log says). */
  readonly why: readonly StallWhy[];
  /** The board where the strongest player's play stopped, as the text game prints it. */
  readonly board: string;
  /** One sentence in the owner's terms: the fight, how long, whose, and why. */
  readonly says: string;
};

/** The game's own fight lengths, and the fence a long fight is past. */
export type TurnFence = {
  /** The fights the fence was read from: "ordinary" (no boss's or elite's) when the arm played any, else "all". */
  readonly from: "ordinary" | "all";
  readonly fights: number;
  readonly q1: number;
  readonly median: number;
  readonly q3: number;
  /** Q3 + 3 x max(Q3 - Q1, 1): a fight of more turns is read. */
  readonly far: number;
  /** The turn a fight is cut off at (harness.ts STALL_TURNS). */
  readonly cap: number;
};

/** The worst of the long fights: "game" (one cannot end), else "slow", else "player"; "ends" when none is past the fence. */
export type FightEndsVerdict = "ends" | "game" | "slow" | "player";

/** The reading's result: what the gate binds. */
export type FightEnds = {
  readonly tool: "fight-ends";
  readonly game: string;
  /** The content it was read on (core contentHash); a check sets aside a reading of other content. */
  readonly contentHash?: string;
  /** The arm read, in words: "t2 beam 60, hard, dev seeds 0 to 199". */
  readonly arm: string;
  readonly player: BotSpec;
  readonly wider: BotSpec;
  readonly width: number;
  /** Every fight the strongest player played. */
  readonly fights: number;
  readonly fence: TurnFence;
  /** Every fight past the fence or cut at the cap: the game's first, then the slow, then the player's; by turns, most first. */
  readonly long: readonly LongFight[];
  readonly verdict: FightEndsVerdict;
  /** The verdict in words, one line a fight (at most ten), for a fault's text. */
  readonly reasons: readonly string[];
  /** The runs people and lookers played, read the same way (`RecordedRun`); absent when none was given. */
  readonly recorded?: RecordedEnds;
  /** The first-time player's arm; absent when it was not read. */
  readonly first?: FirstTimerEnds;
};

/**
 * A run someone else played, read for its long fights beside the measuring player's own (harness unit HU-b; HT's "not
 * built" 1: the third game's Cell Nine is met by the expert a looker walked, on run seed 1001515, a room after the gate's
 * own player dies): a run log (the owner's, a looker's, a session's), replayed from its own actions; or a walk a looker
 * names by its player and seed, walked again.
 */
export type RecordedRun =
  | { readonly kind: "log"; readonly file: string }
  | { readonly kind: "walk"; readonly name: string; readonly spec: BotSpec; readonly seed: number; readonly difficulty: "regular" | "hard" };

/** A long fight of a recorded run: the run's own play of it, and a wider player's from the same start, judged as above. */
export type RecordedLong = LongFight & { readonly run: string };

/**
 * What the recorded runs gave: each run read and its fights, or why it was not read; their long fights; and, for each
 * run that stops inside a fight, that fight played on from where it stops (soft-lock.ts; ask beast T7-abandoned-run).
 */
export type RecordedEnds = {
  /** `loose`: a log an older engine wrote, read on this one from its own actions (why it was refused, and how far it went). */
  readonly runs: readonly { readonly run: string; readonly fights: number; readonly unread?: string; readonly loose?: string }[];
  readonly long: readonly RecordedLong[];
  readonly left?: readonly Trap[];
};

/** The first-time player's runs (soft-lock.ts `firstTimerTraps`): the runs, the fights, and each fight it did not win played on from its second turn. */
export type FirstTimerEnds = { readonly runs: number; readonly fights: number; readonly traps: readonly Trap[] };

/** How many times as wide the wider player searches (player-cause.ts PLAYER_CAUSE_LIMITS.width). */
export const FIGHT_ENDS_WIDTH = 5;

/** The last turns of a long fight its log is read over for why it does not end. */
export const STALL_WINDOW = 20;

/**
 * The reading's options. The function, `readFightEnds(arm: RunsArm, o: FightEndsOptions): Promise<FightEnds>`
 * (player-cause-runs.ts RunsArm: the game, the strongest player's spec, the seeds, the difficulty), lands with the
 * reading; the default path a stage writes it to is `runs/<game>/lab/fight-ends.json` (FIGHT_ENDS_FILE).
 */
export type FightEndsOptions = {
  /** Worker threads (0: this one). */
  readonly workers: number;
  /** FIGHT_ENDS_WIDTH when absent. */
  readonly width?: number;
};

/** Where a stage keeps the reading, under the run folder's lab (as player-cause.json). */
export const FIGHT_ENDS_FILE = "fight-ends.json";
