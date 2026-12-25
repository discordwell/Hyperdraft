// What a card has its letters at, wherever it stands (the skin's `reads`). reckon.ts makes them larger for a player who has
// the text larger than normal.

/** What a card has its letters at (the shell's `FaceReads`), in design px. */
export type Reads = { readonly name: number; readonly words: number; readonly first: number; readonly one: true; /** The size of a name its row is as high as, where `name` is larger than that. */ readonly row?: number | undefined };

/** How many times as large as normal letters are tried at, for a player who has the text `larger`: that, then less by steps to normal. */
export const sharesOf = (larger: number): readonly number[] => [...Array.from({ length: Math.max(0, Math.ceil(20 * (larger - 1) - 1e-6)) }, (_, i) => larger - i / 20), 1];

/** The first thing a card does, for words at `words`. */
export const firstAt = (words: number): number => Math.round(2.8 * words) / 2;

/**
 * What a card's face `w` by `h` has its name, its words and the first thing it does at, wherever it stands: one size on all
 * cards of a hand and every name on one line, as asked (2026-12-24). The words' is the largest at which all but a few of the
 * cards keep their picture (test/face-room.test.tsx). A card with more to say gives up picture and not letters, and each
 * picture has all that its own card's words leave, so no card ends in a white field.
 *
 * The name's goes by the face's width: the largest at which all but the few longest stand.
 */
export function readsAt(w: number, h: number): Reads {
  const words = h < 130 ? 13 : h < 150 ? 15.5 : h < 180 ? 14 : h < 200 ? 15.5 : w < 156 ? 16 : 17;
  const name = h < 180 ? (w < 120 ? 14 : 15.5) : Math.min(19, Math.max(15.5, Math.floor(w / 4.4) / 2));
  return { name, words, first: firstAt(words), one: true };
}
