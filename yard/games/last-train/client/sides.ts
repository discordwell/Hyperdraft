// The parts of a card's words: what it does played and what it does laid (ticket.tsx draws them), and above them, on a few
// cards, what it does by being in the deck, or in the hand (the Cinder). In a file with no
// letters or pictures in it, so that a tool in Node reads it too (art/faces.ts).

import type { CardSide } from "../../../packages/shell/src/game.ts";

/** The names a card's words open a part with: "Play", "Couple for 1", "Play or couple". */
const NAMES = /(?:^|(?<=[.!] ))(Play or couple|Play for \d+, or couple for \d+|(?:Play|Couple)(?: for \d+)?)(: )/g;

/** What a card does played and what it does laid, or null for a card that says one thing (the Ear Tag, the Boxcar). */
export function cardSides(text: string): readonly CardSide[] | null {
  const heads = [...text.matchAll(NAMES)];
  if (heads.length === 0) return null;
  return heads.map((h, i) => ({ name: h[1]!, mark: h[2]!, text: text.slice(h.index + h[0].length, heads[i + 1]?.index ?? text.length) }));
}

/** What a card does by being in the deck or the hand, in its words before its first side; "" for a card that says nothing of it. */
export function deckLine(text: string): string {
  const [first] = text.matchAll(NAMES);
  return first === undefined ? "" : text.slice(0, first.index);
}

/** Where a card does what stands above its sides: in the deck, or in the hand. */
export const lineGlyph = (above: string): "deck" | "hand" => (above.startsWith("If you still hold it") ? "hand" : "deck");

/** All the parts of a card's words, what it does by being there above its sides, with the sign of where. Put together again they are the words, to the letter. */
export function cardParts(text: string): readonly CardSide[] | null {
  const sides = cardSides(text), above = deckLine(text);
  return sides === null || above === "" ? sides : [{ name: "", mark: "", text: above, glyph: lineGlyph(above) }, ...sides];
}
