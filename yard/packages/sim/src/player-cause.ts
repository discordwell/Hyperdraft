// Whether a measure's player is the cause of what the measure read (ledger LN86, LN90; yard/notes/delve-why/WHY.md ask
// 1's check). A measure's arm is played again by a wider player, the same player searching wider (several times the
// beam and the node cap), paired by seed. Two readings come of it:
//
// - Turn by turn, on the arm's own play: at each turn the arm's player searched, the wider player searches the same
//   public sample, scored by the same leaf. A turn is beaten when the wider search's best is more than `margin` above
//   the play made. A player that misses a play a wider search finds on that leaf misses it for want of width, not for a
//   wrong leaf.
// - The headline: the arm's own number (runs won, a fight's value) played by both, paired by seed, with its interval.
//
// The reading fails ("player") when more than `turnShare` of the turns read are beaten, or when the headline moves
// with an interval that excludes 0. Either way the arm's number is the player's as much as the game's, and is not
// trusted until the player is mended (LN90).

import type { BotSpec } from "./task.ts";

/** The lines a reading is judged by. */
export type PlayerCauseLimits = {
  /** HP by which the wider search's best must beat the play made for the turn to count as beaten. */
  readonly margin: number;
  /** The share of turns read that may be beaten. */
  readonly turnShare: number;
  /** How many times the arm's player's beam and node cap the wider player searches. */
  readonly width: number;
};

/** WHY.md ask 1: more than 1 HP in more than 2% of turns, at five times the beam. */
export const PLAYER_CAUSE_LIMITS: PlayerCauseLimits = { margin: 1, turnShare: 0.02, width: 5 };

/** One beaten turn: where it was, what the arm's player ended the turn on, and what the wider search found. */
export type TurnGap = {
  readonly seed: number;
  /** The fight in the run (or the lab's fight), from 0. */
  readonly fight: number;
  readonly turn: number;
  /** The wider search's best less the play made, in HP at the leaf. */
  readonly gain: number;
  /** The plan each made, as the screen names it: its plays, then how it ended the turn. */
  readonly made: string;
  readonly wider: string;
};

/** The turn-by-turn reading. */
export type TurnsRead = {
  /** Turns the arm's player searched, each read again by the wider player. */
  readonly read: number;
  /** Turns the wider search beat by more than the margin. */
  readonly beaten: number;
  /** beaten / read; 0 when none were read. */
  readonly share: number;
  /** The mean gain over the beaten turns, in HP. */
  readonly meanGain: number;
  /** The largest gains, at most ten, largest first. */
  readonly worst: readonly TurnGap[];
};

/** The headline, both ways, paired by seed. */
export type HeadlineRead = {
  /** What the number is, in words: "runs won", "a fight's value". */
  readonly name: string;
  /** Pairs read. */
  readonly n: number;
  readonly base: number;
  readonly wider: number;
  /** wider less base, its 95% interval. */
  readonly diff: number;
  readonly lo: number;
  readonly hi: number;
  /** Pairs the wider player did better in, and worse in. */
  readonly gained: number;
  readonly lost: number;
};

/**
 * "trusted": neither reading fails. "player": a reading fails, and `reasons` says which in words. "blind": the arm's
 * player does not search a turn (a random player, a run policy alone), so no turn could be read.
 */
export type PlayerCauseVerdict = "trusted" | "player" | "blind";

/** The reading's result: what a check binds and a measure prints beside its own number. */
export type PlayerCause = {
  readonly tool: "player-cause";
  readonly game: string;
  /** The arm read, in words: "the starter on Hard, dev seeds 0 to 199". */
  readonly arm: string;
  readonly player: BotSpec;
  readonly wider: BotSpec;
  readonly limits: PlayerCauseLimits;
  readonly turns: TurnsRead;
  readonly headline: HeadlineRead;
  readonly verdict: PlayerCauseVerdict;
  readonly reasons: readonly string[];
};
