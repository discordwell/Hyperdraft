// What a card is read at. All names of a row stand at one size and all words of a hand at another, whatever the cards say,
// and both are found from the cards themselves by the letters' own widths (letters.ts), so they stay right as cards change.
// As asked, 2026-12-24: "one size for all names of a hand, every name on one line. The longest may be smaller by itself,
// never on two lines", and "card words: one size on all cards of a hand, picked by the number of places alone, as large as
// fits every card of the game". What a card has more to say it takes from its picture. Pure: no React, no DOM.

import { cardTextAt, topTier } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { TRACK, widthOf } from "./letters.ts";

const CARDS = Object.values(game.content.cards);

/** So many of the game's names, one in ten, are too long for the size all of a row have, and stand smaller by themselves. */
const LONG = 0.1;
/** How wide the longest of the other names stands, of its size. */
const NAME_EM = CARDS.flatMap((c) => [c.name, `${c.name}+`]).map((x) => widthOf(x, 1, "loud", TRACK)).sort((a, b) => b - a)[Math.floor(2 * CARDS.length * LONG)]!;
/** The size all names of a row have in `room` px, a half at a time, `most` at the most. */
export const nameSize = (room: number, most: number): number => Math.min(most, Math.floor((2 * room) / NAME_EM) / 2);

/** How wide a name stands at `px`, its letters `track` ems apart. */
export const nameW = (name: string, px: number, track: number = TRACK): number => widthOf(name, px, "loud", track);
/** The letters of a name too long for its row's size come this much closer before they are smaller (the shell's ui/card/name.ts `lineNameSteps`). */
const CLOSE = -0.02;
/** A name's own letters, and the + behind a card made better (plus.tsx). */
export function apart(label: string): { readonly name: string; readonly plus: string } {
  const name = label.replace(/\++$/, "");
  return { name, plus: label.slice(name.length) };
}
/** A name on its line: its letters at `px`, `track` ems apart, and its + at `size`, the row's. */
export type NameSet = ReturnType<typeof apart> & { readonly px: number; readonly track: number; readonly size: number };
/** How `label` is set on its one line of `room` px in a row whose names are `size` px: never cut, never ended by dots, its + never smaller than the row. */
export function nameIn(label: string, room: number, size: number): NameSet {
  const { name, plus } = apart(label), left = room - nameW(plus, size);
  return { name, plus, size, ...(nameW(name, size) <= left ? { px: size, track: TRACK } : { px: Math.min(size, Math.floor((2 * left) / nameW(name, 1, CLOSE)) / 2), track: CLOSE }) };
}
/** How wide a name so set stands, its + with it. */
export const setW = (s: NameSet): number => nameW(s.name, s.px, s.track) + nameW(s.plus, s.size);

/** The sentence a card's words end on, which its mark says too; not one that counts ("Loud 2 for each"). */
export const SAYS_LOUD = /\s*\b(?:Loud \d+(?: so far)?(?: \((?:\d+|quiet) now\))?|Quiet(?: \(Loud \d+ now\))?)\.$/;
/** Every card's words in each of its tiers, each word's width of its size. */
const WORDS = CARDS.flatMap((c) => Array.from({ length: topTier(game) + 1 }, (_, tier) => cardTextAt({ game, combat: null }, c, tier))).map((text) => (text.replace(SAYS_LOUD, "") || text).split(" ").map((x) => widthOf(x, 1)));
const SPACE = widthOf(" ", 1);
/** What a face `w` wide has beside its words and its picture (the shell's ui/card/Card.tsx): its padding, its name's line, the gaps between its three parts. */
const edgesOf = (w: number) => (w < 136 ? { side: 12, over: 44 } : { side: 16, over: 52 });
/** A line of a card's words, of their size (the shell's ui/card/Card.tsx `LINE`). */
export const LEAD = 1.15;
/** The most lines any card's words take on a face `w` wide at `px`. */
function linesAt(w: number, px: number): number {
  // A hundredth of the line is left for what a browser rounds.
  const room = ((w - edgesOf(w).side) / px) * 0.99;
  let most = 0;
  for (const words of WORDS) {
    let [lines, used] = [1, 0];
    for (const x of words) [lines, used] = used > 0 && used + SPACE + x > room ? [lines + 1, x] : [lines, used + (used > 0 ? SPACE : 0) + x];
    most = Math.max(most, lines);
  }
  return most;
}
/** The picture the wordiest card of the game keeps on a face `w` by `h` with its words at `px`, in px; under 0, its words do not stand on it. */
export const leastPicture = (w: number, h: number, px: number): number => h - edgesOf(w).over - linesAt(w, px) * px * LEAD;

const SIZES = Array.from({ length: 27 }, (_, i) => 25 - i / 2);
/** What of a face's height the wordiest card's picture keeps: in a hand of `FULL` places and more, and on any other face, whose words stand a step or two larger. */
const KEEPS = { full: 0.25, few: 0.19 } as const, FULL = 7;
/** What a card's words are read at, at the least, and on a face narrower than this: a phone's, and a hand's in a window up to 1440 wide. */
const READ = { words: 16, under: 140, small: 13 } as const;
const found = new Map<string, number>();
/** The size all cards' words have on faces `w` by `h`, in a hand of `places` or on a face by itself: as large as every card of the game stands at. */
export function wordsSize(w: number, h: number, places = 1): number {
  const key = `${w} ${h} ${places >= FULL}`, had = found.get(key);
  if (had !== undefined) return had;
  const at = (keeps: number): number => SIZES.find((px) => leastPicture(w, h, px) >= keeps * h) ?? SIZES.at(-1)!;
  const px = Math.max(at(places >= FULL ? KEEPS.full : KEEPS.few), Math.min(w < READ.under ? READ.small : READ.words, at(0)));
  found.set(key, px);
  return px;
}
