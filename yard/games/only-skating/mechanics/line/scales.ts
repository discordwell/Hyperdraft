// What a card the line fires grows with (unit line-words; HJ `scales`; 13.7): for a reader, its count in
// `SCALE_COUNTS`'s words; for every other card, none. Owe It's "gifts you hold" is the line's to state (11.2).
//
// A reader's count, its words and its step at a tier are read here once (`readerAt`), under the game's tuning, so the
// statement (`lineScales`) and the card's words (`line/words.ts`) cannot say two things: fork hold-reader's other arm
// makes Hang On read grabs in the line, and fork quick-line's `seven` arm makes Roll Away 1 more a flip. The words a
// card says a count with are the plan's `scalesSaid` (bible/plan.ts), which test/scales.test.ts holds equal to `SAID`.
//
// Every other card states nothing. Bail Out ("half the line"), Wind Up (a half turn more) and Crooked Grind ("if the
// line has ridden") read the line, and none is a count the plan names: the line is what every trick raises, so stating
// it would make every trick a feeder and Bail Out the scaler of every deck (13.5 and 13.7 name seven scalers).

import type { CardDef, Game } from "../../../../packages/core/src/index.ts";
import type { CardLine, LineCount, LineTuning } from "../types.ts";
import { READS_IF, SCALE_COUNTS } from "../types.ts";
import { cardLineOf } from "./data.ts";
import { lineTuning } from "./tuning.ts";

/** The words a reader's text says its count with (13.7, the plan's `scalesSaid`), after "and N more". */
export const SAID: Readonly<Record<LineCount, string>> = {
  grinds: "for each grind in the line",
  flips: "for each flip in the line",
  held: "for each hit this line has held through",
  spinning: "if the line is spinning",
  kinds: "for each kind of trick in the line",
  bails: "if your line has bailed this fight",
  gifts: "for each gift of the gods you hold",
};

/** Fork hold-reader's other arm (`LineTuning.holdReader: "grabs"`): Hang On counts grabs in the line, in these words. */
export const GRABS = { scale: "grabs in the line", said: "for each grab in the line" } as const;

/** What a reader reads under the game's tuning: its count as `scales` states it, the words its text says it with, its step at the tier, and whether it pays once (`READS_IF`). */
export type ReaderRead = { readonly scale: string; readonly said: string; readonly per: number; readonly once: boolean };

/** A reader's count, words and step at a tier, under the game's tuning; null for a card that reads nothing. */
export function readerAt(t: LineTuning, d: CardLine, tier: number): ReaderRead | null {
  const r = d.reader;
  if (r === undefined) return null;
  const at = tier > 0 ? 1 : 0;
  // Fork quick-line: `seven` is Roll Away at one more a flip (13.3). `freeFlip` ("a free flip that draws") has no rule
  // on the page yet, so it reads as the built arm until the card op that plays it says what it is.
  const per = r.per[at] + (r.count === "flips" && t.quickLine === "seven" ? 1 : 0);
  if (r.count === "held" && t.holdReader === "grabs") return { scale: GRABS.scale, said: GRABS.said, per, once: false };
  return { scale: SCALE_COUNTS[r.count], said: SAID[r.count], per, once: READS_IF[r.count] };
}

/** The counts a card's line data grows with: a reader's count, the same at every tier; none for any other card. */
export function dataScales(t: LineTuning, d: CardLine): readonly string[] {
  const r = readerAt(t, d, 0);
  return r === null ? [] : [r.scale];
}

export function lineScales(game: Game, card: CardDef): readonly string[] {
  const d = card.type === "junk" ? null : cardLineOf(game, card);
  return d === null ? [] : dataScales(lineTuning(game), d);
}
