// The parts of a card's words, what it does played and what it does laid, and how wide a face is before its words stand
// as wide as the page's own (cardwords.ts draws both). In a file with no letters or pictures in it, so that a tool in
// Node reads it too (art/faces.ts).

import type { CardSide } from "../../../packages/shell/src/game.ts";

/** The names a card's words open a part with: "Play", "Couple for 1", "Play or couple". */
const NAMES = /(?:^|(?<=[.!] ))(Play or couple|Play for \d+, or couple for \d+|(?:Play|Couple)(?: for \d+)?)(: )/g;

/** The parts of a card's words, or null for a card that says one thing (the Cinder, the Boxcar). Put together again they are the words, to the letter. */
export function cardSides(text: string): readonly CardSide[] | null {
  const heads = [...text.matchAll(NAMES)];
  if (heads[0]?.index !== 0) return null;
  return heads.map((h, i) => ({ name: h[1]!, mark: h[2]!, text: text.slice(h.index + h[0].length, heads[i + 1]?.index ?? text.length) }));
}

/** The widest face, in px, whose words stand narrower, so that a long text keeps its size: the hand's, the deck's, the shop's, and not a reward's. */
export const NARROW = 170;
