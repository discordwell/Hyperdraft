// Drafters (yard/notes/delve-why/WHY.md ask 5's player): who takes a card at a reward. The selective drafter takes a
// card only when a measured table says the card lifts the deck it has; the random drafter takes or skips at random.
// With take-none and take-the-first-offer they answer "does taking cards pay".
//
// The table is written by the census (the dud census, WHY.md ask 3, builder B's), read here. Its shape is below.

import type { Difficulty } from "@yard/core";

/** What taking one card does to one deck, in the table's unit, paired by seed. */
export type CardLift = {
  /** (the deck and the card) less the deck: what taking it does. Its 95% interval. */
  readonly lift: number;
  readonly lo: number;
  readonly hi: number;
  /** (the deck and the card) less (the deck and a dead card in its place): what the card does in the place it takes. */
  readonly pay?: number;
  /** Pairs read. */
  readonly n: number;
};

/** The lifts read against one deck. */
export type LiftContext = {
  /** The deck the lifts were read against: card ids, one entry a copy, as the run holds them at a reward. */
  readonly deck: readonly string[];
  /** By card id: each card a reward can offer that was read. A card not here is not taken. */
  readonly cards: Readonly<Record<string, CardLift>>;
};

/** The census's table. A drafter reads the context whose deck is nearest its own (fewest copies apart). */
export type LiftTable = {
  /** The measure that wrote it. */
  readonly tool: string;
  readonly game: string;
  /** The content it read (core `contentHash`): a table read on other content is refused. */
  readonly contentHash: string;
  readonly difficulty: Difficulty;
  /** Who played the arms, in words. */
  readonly player: string;
  /** The lifts' unit: "points of runs won", "HP a fight". */
  readonly unit: string;
  readonly contexts: readonly LiftContext[];
};
