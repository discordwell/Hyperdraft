// What a card is read at. All names of a row stand at one size and all words of a hand at another, whatever the cards say,
// and both are found from the cards themselves by the letters' own widths (letters.ts), so they stay right as cards change.
// As asked, 2026-12-24: "one size for all names of a hand, every name on one line. The longest may be smaller by itself,
// never on two lines", and "card words: one size on all cards of a hand, picked by the number of places alone, as large as
// fits every card of the game". What a card has more to say it takes from its picture. Pure: no React, no DOM.

import { cardTextAt, topTier } from "../../../packages/core/src/index.ts";
import { textParts } from "../../../packages/shell/src/ui/card/keywords.ts";
import { TALL_STEPS } from "../../../packages/shell/src/ui/card/tall.ts";
import type { CompiledTerms } from "../../../packages/wiki/src/registry.ts";
import { compileTerms } from "../../../packages/wiki/src/registry.ts";
import { game } from "../content/index.ts";
import { terms } from "../wiki/terms.ts";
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
/** A card as a face says it: its name, its words, and whether it was made better. `whole`: its words with what the mark over its picture says for them, which they say themselves where that has no room for the mark. */
export type Said = { readonly name: string; readonly text: string; readonly better: boolean; readonly whole?: string | undefined };
/** Every card in each of its tiers. */
const SAID = CARDS.flatMap((c) => Array.from({ length: topTier(game) + 1 }, (_, tier): Said => {
  const text = cardTextAt({ game, combat: null }, c, tier);
  const short = text.replace(SAYS_LOUD, "") || text;
  return { name: `${c.name}${"+".repeat(tier)}`, text: short, better: tier > 0, whole: short !== text && /Loud \d/.test(text) ? text : undefined };
}));
/** Each word's width, of its size. */
const WORDS = SAID.map(({ text }) => text.split(" ").map((x) => widthOf(x, 1)));
const SPACE = widthOf(" ", 1);
let marked: CompiledTerms | null = null;
const runs = new Map<string, readonly number[]>();
/** The same of what a card's lines break between, as the page draws them: the words it marks bold, and a number on the line of the word it belongs to (the shell's ui/card/keywords.ts). */
function runsOf(text: string): readonly number[] {
  const had = runs.get(text);
  if (had !== undefined) return had;
  const out = [0];
  for (const p of textParts(text, (marked ??= compileTerms(terms))))
    if (p.t !== "glyph") p.text.split(" ").forEach((x, i) => (i > 0 ? out.push(0) : 0, (out[out.length - 1]! += widthOf(x.replaceAll("\u00a0", " "), 1, p.t === "keyword" ? "bold" : "plain"))));
  runs.set(text, out);
  return out;
}
/** What a face `w` wide has beside its words and its picture (the shell's ui/card/Card.tsx): its padding, its name's line, the gaps between its three parts. */
const edgesOf = (w: number) => (w < 136 ? { side: 12, over: 44 } : { side: 16, over: 52 });
/** A line of a card's words, of their size (the shell's ui/card/Card.tsx `LINE`). */
export const LEAD = 1.15;
/** How many lines `wide` px wide a card's words take at `px`. `spare`: a hundredth of the line is left for what a browser rounds. */
function linesOf(words: readonly number[], wide: number, px: number, spare = 0.99): number {
  const room = (wide / px) * spare;
  let [lines, used] = [1, 0];
  for (const x of words) [lines, used] = used > 0 && used + SPACE + x > room ? [lines + 1, x] : [lines, used + (used > 0 ? SPACE : 0) + x];
  return lines;
}
/** The most lines any card's words take on a face `w` wide at `px`. */
const linesAt = (w: number, px: number): number => Math.max(...WORDS.map((words) => linesOf(words, w - edgesOf(w).side, px)));
/** The picture the wordiest card of the game keeps on a face `w` by `h` with its words at `px`, in px; under 0, its words do not stand on it. */
const leastPicture = (w: number, h: number, px: number): number => h - edgesOf(w).over - linesAt(w, px) * px * LEAD;

const SIZES = Array.from({ length: 27 }, (_, i) => 25 - i / 2);
/** What of a face's height the wordiest card's picture keeps: in a hand of `FULL` places and more or on faces under `READ.under` wide, and on any other face, whose words stand a step or two larger. */
const KEEPS = { full: 0.25, few: 0.19 } as const, FULL = 7;
/** What a card's words are read at, at the least, and on a face narrower than this: a phone's, and a hand's in a window up to 1440 wide. */
const READ = { words: 16, under: 140, small: 13 } as const;
/** What a card's name and its words are read at. */
export type Sizes = { readonly name: number; readonly words: number; /** The size of a name its row is as high as, where the name is larger than that (the shell's `FaceReads`). */ readonly row?: number };
const found = new Map<string, Sizes>();
/**
 * The size all cards' names have on faces `w` by `h`, and all their words, in a hand of `places` or on a face by itself, at the
 * normal size of the text: as large as every card of the game stands at, in a hand with its picture. Regression (three players,
 * 2026-12-28): in a hand of up to six the wordiest cards stood without one, and read as not loaded.
 */
export function sizesAt(w: number, h: number, places = 1): Sizes {
  const full = places >= FULL || (places > 1 && w < READ.under), key = `${w} ${h} ${full} ${places > 1}`, had = found.get(key);
  if (had !== undefined) return had;
  const at = (keeps: number): number => SIZES.find((px) => leastPicture(w, h, px) >= keeps * h) ?? SIZES.at(-1)!;
  const name = nameSize(w - NAME.sides, NAME.most), least = Math.min(w < READ.under ? READ.small : READ.words, at(0)), most = Math.max(at(full ? KEEPS.full : KEEPS.few), least);
  const sizes: Sizes = { name, words: places > 1 ? pictured(SAID, w, h, name, most) : most };
  found.set(key, sizes);
  return sizes;
}
/** What the words of a hand go down to so that each of its cards keeps its picture (the shell's ui/card/Card.tsx `PICTURE_WORDS`). */
const PICTURE_WORDS = 12;
/** The largest size up to `most` that leaves every one of the cards its picture; `most` where none does. */
const pictured = (cards: readonly Said[], w: number, h: number, name: number, most: number): number =>
  SIZES.find((px) => px <= most && px >= PICTURE_WORDS && cards.every((c) => (pictureHigh(c, w, h, px, name) ?? 0) > 0)) ?? most;
/** A hand's sizes with these cards in it: a face that counts something says more in a fight than anywhere else. */
const handSizes = (cards: readonly Said[], w: number, h: number, places: number): Sizes => {
  const at = sizesAt(w, h, places);
  return places > 1 ? { ...at, words: pictured(cards, w, h, at.name, at.words) } : at;
};
export const wordsSize = (w: number, h: number, places = 1): number => sizesAt(w, h, places).words;

/** A card's name at its largest at the normal size, and what of a face's width is not its. */
export const NAME = { most: 30, sides: 18 } as const;
/**
 * How the shell draws a card's picture over its words (its ui/card/Card.tsx `fitText`): the heights it steps down by, as shares
 * of its own; the lowest that is drawn; what stays blank over and under the words, and how little of it is enough where the picture would go for the rest; the gap between them; a name's line, and one
 * of the words under a picture at its whole height, of their letters; what a taller one leaves them blank; and what the words of a card made better keep clear of its inner frame.
 */
const DRAWN = { steps: [1, 0.75, 0.5, 0.43, 0.25], least: 26, blank: 12, enough: 4, gap: 6, name: 1.45, lead: 1.22, air: 8, clear: { w: 6, h: 2 } } as const;
/** The room a card's Loud mark takes over its picture (skin.tsx `loudOver`): the chip's height with a hair over it and under. */
export const LOUD_ROOM = 26;
const padOn = (w: number): number => (w < 136 ? 5 : 7);
/** Whether a picture drawn so high has room for the mark, inside its two lines. */
const marks = (high: number): boolean => high - 3 >= LOUD_ROOM;
/**
 * How high a card's picture is drawn, in px, its words at `px` and its name at `name`: 0 with no room for one, null where its
 * words do not stand whole. One drawn whole is taller by a few steps where the words leave it room (the shell's ui/card/tall.ts).
 */
export function pictureHigh(card: Said, w: number, h: number, px: number, name: number, spare?: number): number | null {
  const pad = padOn(w), [bar, gaps] = w < 136 ? [22, 4] : [26, 6], clear = card.better ? DRAWN.clear : { w: 0, h: 0 };
  const across = Math.min(w - 2 * pad, h * 0.75 - 2 * pad), high = (share: number): number => Math.round(across * share);
  const box = h - 2 * pad - Math.max(bar, name * DRAWN.name) - gaps, shown = DRAWN.steps.map((s) => high(s / 2)).filter((x) => x >= DRAWN.least);
  const over = (text: string): number | null => {
    const lines = linesOf(runsOf(text), w - 2 * pad - clear.w, px, spare), tall = lines * px * LEAD;
    if (tall > box - clear.h) return null;
    /** What the words leave blank under a picture so high. */
    const blank = (x: number): number => box - (x === shown[0] ? lines * px * DRAWN.lead : tall) - x - DRAWN.gap;
    const stands = (least: number): number | undefined => shown.find((x) => blank(x) >= least);
    // Under the lowest picture less blank is enough. With less than either even under no picture, the first height the words stand under is drawn.
    const low = shown.at(-1), at = stands(DRAWN.blank) ?? (low !== undefined && blank(low) >= DRAWN.enough ? low : box - tall >= DRAWN.blank ? 0 : (stands(clear.h) ?? 0));
    return at !== 0 && at === high(0.5) ? Math.max(at, ...TALL_STEPS.map(high).filter((x) => x <= at + blank(at) - DRAWN.air)) : at;
  };
  const at = over(card.text);
  return at === null || card.whole === undefined || marks(at) ? at : over(card.whole);
}

/**
 * What cards that stand together are read at by a player who has the text `larger` than normal (as asked, 2026-12-25): the words
 * as much larger than at the `normal` size as he asks for, as long as every card's stand whole and its picture keeps half of the
 * height it has at normal, and the mark it wears there; else as much as that allows, half a px at a time. The names are as
 * large as each one's line holds it, over a row as high as at normal, so that they take nothing from the pictures.
 */
function largerRow(cards: readonly Said[], w: number, h: number, normal: Sizes, larger: number): Sizes {
  const { name } = normal, worded = cards.filter((c) => c.text !== "");
  // With no line's hundredth spared, so that a picture that just stands today is one to keep.
  const before = worded.map((c) => pictureHigh(c, w, h, normal.words, name, 1) ?? 0);
  const holds = (words: number): boolean =>
    worded.every((c, i) => {
      const high = pictureHigh(c, w, h, words, name) ?? -1;
      return high >= before[i]! / 2 && (c.whole === undefined || !marks(before[i]!) || marks(high));
    });
  const most = (from: number, stands: (px: number) => boolean): number => {
    for (let px = Math.floor(2 * from * larger) / 2; px > from; px -= 0.5) if (stands(px)) return px;
    return from;
  };
  const words = most(normal.words, holds);
  // A name too long for its row's size is smaller by itself, and has its whole line already.
  const stands = (c: Said, px: number): boolean => nameIn(c.name, w - NAME.sides, px).px === px, named = cards.filter((c) => stands(c, name));
  return { words, name: most(name, (px) => named.every((c) => stands(c, px))), row: name };
}
/** Cards that stand together, a row, a list or a hand of `places`, or one by itself, on faces `w` by `h`: every one is read at the same. */
export const readTogether = (cards: readonly Said[], w: number, h: number, larger: number, places = 1): Sizes => ((at) => (larger <= 1 ? at : largerRow(cards, w, h, at, larger)))(handSizes(cards, w, h, places));

/** What a hand is read at while `of` lasts, a turn at one size of its cards. */
export type HandRead = { readonly of: string; readonly sizes: Sizes };
/** The same through a turn: as the wordiest card of a hand is played, the others' letters do not grow, for one hand has one size. One drawn with more to say makes them smaller. */
export const throughTurn = (was: HandRead | null, of: string, now: Sizes): HandRead => ({ of, sizes: was?.of !== of ? now : { ...now, name: Math.min(was.sizes.name, now.name), words: Math.min(was.sizes.words, now.words) } });
