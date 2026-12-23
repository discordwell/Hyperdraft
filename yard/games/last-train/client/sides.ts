// The parts of a card's words, what it does played and what it does laid (ticket.tsx draws them). In a file with no
// letters or pictures in it, so that a tool in Node reads it too (art/faces.ts).

import type { CardSide } from "../../../packages/shell/src/game.ts";

/** The names a card's words open a part with: "Play", "Couple for 1", "Play or couple". */
const NAMES = /(?:^|(?<=[.!] ))(Play or couple|Play for \d+, or couple for \d+|(?:Play|Couple)(?: for \d+)?)(: )/g;

/** The parts of a card's words, or null for a card that says one thing (the Cinder, the Boxcar). Put together again they are the words, to the letter. */
export function cardSides(text: string): readonly CardSide[] | null {
  const heads = [...text.matchAll(NAMES)];
  // What can't be played says so first, with no name of a part over it (the Cinder, the Ear Tag).
  if (heads[0] !== undefined && heads[0].index > 0 && heads.length === 1 && heads[0][1]!.startsWith("Couple")) return [{ name: "", mark: "", text: text.slice(0, heads[0].index) }, { name: heads[0][1]!, mark: heads[0][2]!, text: text.slice(heads[0].index + heads[0][0].length) }];
  if (heads[0]?.index !== 0) return null;
  return heads.map((h, i) => ({ name: h[1]!, mark: h[2]!, text: text.slice(h.index + h[0].length, heads[i + 1]?.index ?? text.length) }));
}
