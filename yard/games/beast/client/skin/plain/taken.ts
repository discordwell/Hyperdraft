// The cards' own pictures for the wiki, as the game draws them, his fur and all: taken in a browser (../wiki-shots.ts, by
// art/wiki-cards.ts) and kept in taken.json, since no build of the wiki has a page to draw them on (2026-12-24: it
// had him on every card without his fur). One is shown while the card's shot and his body are the
// ones it was taken of; any other is drawn by hand as before (cards.ts).

import { keyOf } from "../acts.ts";
import { BORROWED, shotOf } from "../shots.ts";

/** `of`: of which body (body.ts `markOf`). By each card's key: what its shot said then (`signOf`), and the picture as a data address. */
export type Taken = { readonly of: string; readonly cards: Readonly<Record<string, { readonly sign: string; readonly url: string }>> };

/** What names a text among others like it. */
function sumOf(text: string): string {
  let sum = 0x811c9dc5;
  for (let k = 0; k < text.length; k++) sum = Math.imul(sum ^ text.charCodeAt(k), 0x01000193) >>> 0;
  return sum.toString(16).padStart(8, "0");
}
/** Whose picture a card shows (shots.ts `BORROWED`). */
export const shownBy = (card: string): string => { const key = keyOf(card); return BORROWED[key] ?? key; };
/** What a card's shot says, in short: another once anything of it is changed. */
export const signOf = (card: string): string => sumOf(JSON.stringify(shotOf(shownBy(card))));

/** A card's picture out of `taken`, for a body named `of`; null where there is none of it as it is now. */
export function takenOf(taken: Taken | undefined, of: string | null, card: string): string | null {
  const it = taken?.cards[shownBy(card)];
  return it === undefined || taken!.of !== of || it.sign !== signOf(card) ? null : it.url;
}
