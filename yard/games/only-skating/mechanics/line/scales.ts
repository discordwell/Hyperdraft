// What a card the line fires grows with (core `scales`; `mechanic.scales`, `mechanic.scales-said`): a reader's count in
// `SCALE_COUNTS`' words, and nothing for a card that reads nothing. Unit `line-words`.
//
// The words a card says its count with are here too (`SAID`), so the statement and the card's words (`words.ts`) read
// one table. Each is the plan's `scalesSaid` for its count (bible/plan.ts; 11.6), which test/scales.test.ts holds.
// Only a reader states a count: the line itself, a card's own print and a plain card's points are no count a card
// grows with (promise 18; 5.2's readers).

import type { CardDef, Game } from "../../../../packages/core/src/index.ts";
import type { Arm, CardLine, ReaderCount } from "../types.ts";
import { SCALE_COUNTS } from "../types.ts";
import { cardLineOf } from "./data.ts";

/**
 * The words a reader's text says its count with (11.6). The Block a reader reads is said inside its own phrase ("plus
 * half the Block of your grind tricks"), so its entry is the noun phrase alone.
 */
export const SAID: Readonly<Record<ReaderCount, string>> = {
  otherSpins: "for each other spin on the bar",
  otherGrinds: "for each other grind on the bar",
  otherFlips: "for each other flip on the bar",
  handsWithGrip: "for each other Hands on the bar you hold a Grip for",
  kinds: "for each kind on the bar",
  // T5 r7 finding 14: "already" says a reader counts the rides behind it as it is played (model-d 9 read a count at the landing).
  paidRides: "for each ride you already paid for on this line",
  grindBlock: "the Block of your grind tricks",
  blessings: "for each blessing you hold",
  debtsLetGo: "for each debt let go this run",
};

/** A count's words in an arm: the session arm counts blessings awake (11.6; `state.ts` `blessingsCounted`). */
export function saidIn(count: ReaderCount, arm: Arm): string {
  return count === "blessings" && arm === "session" ? "for each blessing awake" : SAID[count];
}

/** The counts a card's line data grows with: its reader's count, the same at every tier; none for a card with no reader. */
export function dataScales(d: CardLine | null): readonly string[] {
  return d?.reader === undefined ? [] : [SCALE_COUNTS[d.reader.count]];
}

/** The counts a card grows with, in `SCALE_COUNTS`' words, at its tier-0 data (every tier reads the same count). */
export function lineScales(game: Game, card: CardDef): readonly string[] {
  if (card.type !== "attack" && card.type !== "skill") return [];
  return dataScales(cardLineOf(game, card));
}
