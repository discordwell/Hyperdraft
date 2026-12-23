// The names on the narrow cards of a phone's hand: two lines have to do, so a long name is written smaller.

import { game } from "../../content/index.ts";

/** The room for a line, px; how wide a letter of the pen's is, em; and the sizes, px. */
const ROOM = 70, LETTER = 0.54, LEAST = 13, MOST = 18;
/** The letters in the longer of a name's two lines, broken where that is shortest. */
function longer(name: string): number {
  const words = name.split(" ");
  return Math.min(...words.map((_, i) => Math.max(words.slice(0, i).join(" ").length, words.slice(i).join(" ").length)));
}
const sizeOf = (name: string): number => Math.max(LEAST, Math.min(MOST, Math.floor((ROOM / (longer(name) * LETTER)) * 2) / 2));

export const NAMES_CSS = Object.values(game.content.cards).flatMap((c) => [c.name, `${c.name}+`]).flatMap((name) => {
  const px = sizeOf(name);
  return px === MOST ? [] : [`.card[data-card-spine][data-card="${name}"] .display[style*="text-wrap"] { font-size: ${px}px !important; }`];
}).join("\n");
