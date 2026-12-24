// One row for each word a foe says to the train (types.ts `TrainEnemyEv`): what it does, its clause in the intent, and the
// carriage it brackets while it is shown; and one for each thing a foe has of its own (`FoeData`): its rule in a sentence.
// table.ts joins the files of them, as the acts' rows are joined.
//
// A word that names a carriage says it after a colon ("board:rear"); which carriage that is, is one reading for the
// bracket and for what lands (cars.ts).

import type { WordHit } from "../../../../../packages/core/src/index.ts";
import type { FoeCar, FoeData, FoeView, TrainCtx, TrainEnemyEv } from "../../types.ts";

/** A word without the carriage it names. */
export type FoeWord = Exclude<TrainEnemyEv, `${string}:${string}`> | "board" | "hook" | "light" | "freeze";

/** A word as it is said: its number, the foe that says it (none for a word said by no one), and the carriage it names, for one that names any. */
export type Said = { readonly n: number; readonly by: number | null; readonly car: FoeCar | null };

export type FoeWordRow = {
  /** Does it. The foes are settled after it. */
  readonly does: (ctx: TrainCtx, said: Said) => void;
  /** Its clause in the intent, a verb first: "adds 2 Drag to your train". `lands`: in a fight, what a word with a `hit` lands for now, the foe's Strength in it. */
  readonly says: (n: number, car: FoeCar | null, lands?: number) => string;
  /** The number it shows and says now, where that is not the one its move is written with (core `enemyOp.now`). */
  readonly now?: (ctx: TrainCtx, said: Said) => number;
  /** What a word whose number is a hit's lands for on Daisy, before the foe's Strength, and whether it is that one hit as the train and the foes stand (core `WordHit`). Absent: it deals none. */
  readonly hit?: (ctx: TrainCtx, said: Said) => WordHit;
  /** The flatcar it is about now, which the screen brackets while the word is shown. Absent: it is about none. `foes`: the board. */
  readonly names?: (ctx: TrainCtx, said: Said, foes: readonly FoeView[]) => number | null;
};

/** What a foe has of its own, beside where it stands, its part with a boss and what one of its words says already (`town`, `bets`, `bottles`): a badge on it, whose rule is the row's sentence. */
export type FoeTrait = Exclude<keyof FoeData, "at" | "role" | "town" | "bets" | "bottles">;

export type FoeTraitRow = {
  /** Its data with the numbers that change in a fight as they are now, for this foe. Absent: none does. */
  readonly now?: (ctx: TrainCtx, data: FoeData, foe: number) => FoeData;
  /** Its rule, a whole sentence or two. `nameOf`: another foe's name, for one it brings or becomes. */
  readonly says: (data: FoeData, nameOf: (foe: string) => string) => string;
  /** What its wiki page says of it after that, where its badge has no room. */
  readonly more?: (data: FoeData) => string;
};

