// A sheet a finger opens over a page between fights (a card offered, for sale or to make better; a trophy for sale)
// belongs to the step it was opened on. Once the game moves on (the card taken, bought or made better, a pick skipped),
// the page's next offer opens with no sheet up, even where its cards are numbered as the last offer's were. Regression
// (beast-wiki verify r2, 2026-12-20): a reward of two card picks opened its second pick with the first card's sheet
// already up (both picks number their cards from 1000), its TAKE where the last TAKE was and SKIP covered, so a second
// tap took a card the player never chose.

import { useState } from "react";

/** A sheet open over a page: what it shows, and the observation it was opened on. */
export type SheetOpen<T> = { readonly what: T; readonly on: unknown };

/** What an open sheet shows now: what it was opened on while the game stands where it stood, else nothing. */
export function sheetNow<T>(open: SheetOpen<T> | null, now: unknown): T | null {
  return open !== null && open.on === now ? open.what : null;
}

/** A page's sheet, opened on the model's newest observation (`now`) and shut by the game's next step. */
export function useSheet<T>(now: unknown): readonly [T | null, (what: T | null) => void] {
  const [open, setOpen] = useState<SheetOpen<T> | null>(null);
  return [sheetNow(open, now), (what) => setOpen(what === null ? null : { what, on: now })];
}
