// The names on the narrow cards of a phone's hand: two lines have to do, so a long name is written smaller. In a hand of
// nine or ten a card is as wide as a thumb: its name stands under its cost, in as many lines as go over its number.

import { game } from "../../content/index.ts";

/** The room for a line, px; how wide a letter of the pen's is, em; and the sizes, px. */
const ROOM = 70, LETTER = 0.54, LEAST = 13, MOST = 18;
/** The letters in the longer of a name's two lines, broken where that is shortest. */
function longer(name: string): number {
  const words = name.split(" ");
  return Math.min(...words.map((_, i) => Math.max(words.slice(0, i).join(" ").length, words.slice(i).join(" ").length)));
}
const sizeOf = (name: string): number => Math.max(LEAST, Math.min(MOST, Math.floor((ROOM / (longer(name) * LETTER)) * 2) / 2));

/** A slim card's name: the room for it, px, how high a line is, em, and the sizes, px. */
const SLIM = { w: 47, h: 43, line: 1.02, letter: 0.58, least: 9, most: 12.5 } as const;
/** How many lines a name takes where a line holds `letters`; null where one of its words is longer. */
function linesOf(name: string, letters: number): number | null {
  let lines = 1, at = 0;
  for (const { length } of name.split(" ")) {
    if (length > letters) return null;
    if (at > 0 && at + 1 + length > letters) [lines, at] = [lines + 1, length];
    else at += (at > 0 ? 1 : 0) + length;
  }
  return lines;
}
function slimOf(name: string): number {
  for (let px: number = SLIM.most; px > SLIM.least; px -= 0.5) {
    const lines = linesOf(name, SLIM.w / (px * SLIM.letter));
    if (lines !== null && lines * px * SLIM.line <= SLIM.h) return px;
  }
  return SLIM.least;
}
const SLIM_CSS = `[data-phone-card] .card.card.card .card-cost { width: 32px !important; height: 32px !important; font-size: 25px !important; }
[data-slim][data-slim] .card.card.card .card-cost { width: 27px !important; height: 27px !important; font-size: 21px !important; }
[data-slim] > .display { top: 31px !important; font-weight: 600; }`;

export const NAMES_CSS = SLIM_CSS + Object.values(game.content.cards).flatMap((c) => [c.name, `${c.name}+`]).flatMap((name) => {
  const px = sizeOf(name), slim = `[data-slim]:has([data-card="${name}"]) > .display { font-size: ${slimOf(name)}px !important; }`;
  return px === MOST ? [slim] : [slim, `.card[data-card-spine][data-card="${name}"] .display[style*="text-wrap"] { font-size: ${px}px !important; }`];
}).join("\n");
