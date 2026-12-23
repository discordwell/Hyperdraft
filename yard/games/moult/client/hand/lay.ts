// How the hand is written on the page under the picture: every card an entry of the book (pages/entry.tsx), all of a hand
// with its words, and the picture gives way to them. While there is room every one has its miniature, as high as its
// neighbours', and all its words; then each is as wide as its words need, and has a picture where they leave one room; and
// in a hand too full for that as many as can have their words, and the rest a sum in their place (the slip says them,
// Entry.tsx). In two rows, with no words, only where a row has no room for the names.
// The letters are never made smaller to fit. Nothing here reads a page: how wide a word is, is handed in.

import { textParts } from "../../../../packages/shell/src/ui/card/keywords.ts";
import type { HandSpot } from "../../../../packages/shell/src/ui/hand/lay.ts";
import { compileTerms } from "../../../../packages/wiki/src/registry.ts";
import { terms } from "../pack.tsx";

/** One line of the ruled page, px: every part of an entry begins on one. */
export const LINE = 22;
/** How many of them a hand so high has, with a little left under them. */
export const linesIn = (h: number): number => Math.floor((h - 12) / LINE);
/** The words' sizes, the largest first. The least is 16 px as it is seen in a window 1728 px wide. */
export const WORDS_PX = [17, 16.2, 15.6] as const;
export const NAME_PX = [20, 18.5, 17, 15.6] as const;
/** An initial with the name beside it stands on two lines; the miniature on as many as the words leave, within these. */
export const HEAD = 2, MINI = { least: 2, most: 5 } as const;
/** From an entry's left edge: where its words begin, clear of the penwork, and its name, clear of the initial. */
export const WORDS_X = 25, NAME_X = 2 * LINE + 7;

/** How wide a piece of text is: in the book's hand, or in the pen its names are written with. */
export type Measure = (text: string, px: number, hand: "book" | "pen") => number;

const RULES = compileTerms(terms);
/** The words as they are drawn, a rule's name on one line with its number; a sign in a sentence is about as wide as this. */
const plain = (text: string): string => textParts(text, RULES).map((p) => (p.t === "glyph" ? "MM" : p.text)).join("");

/** How many lines a text takes at a size and a width; none of its words is broken, so one too wide is no fit. */
export function linesOf(text: string, px: number, wide: number, hand: "book" | "pen", measure: Measure): number {
  const space = measure(" ", px, hand);
  let lines = 1, at = 0;
  for (const word of plain(text).split(/[ \n]+/)) {
    const w = measure(word, px, hand);
    if (w > wide) return Number.POSITIVE_INFINITY;
    if (at > 0 && at + space + w > wide) [lines, at] = [lines + 1, w];
    else at += (at > 0 ? space : 0) + w;
  }
  return lines;
}

export type Name = { readonly px: number; readonly lines: number };
/** The largest of the sizes a name stands at in so many lines, each word whole; at the least of them it takes the lines it needs. */
export function nameAt(name: string, wide: number, lines: number, sizes: readonly number[], measure: Measure): Name {
  const at = (px: number): Name => ({ px, lines: linesOf(name, px, wide, "pen", measure) });
  return sizes.map(at).find((n) => n.lines <= lines) ?? at(sizes.at(-1)!);
}

/** The narrowest a name stands on two lines in, each word whole. */
export function nameNeeds(name: string, px: number, measure: Measure): number {
  const words = name.split(" "), wide = (of: readonly string[]): number => (of.length === 0 ? 0 : measure(of.join(" "), px, "pen"));
  return Math.ceil(Math.min(...words.map((_, k) => Math.max(wide(words.slice(0, k + 1)), wide(words.slice(k + 1))))));
}
/** So much room shared out: alike to all, but none gets less than it needs while there is enough; with too little each gives up its share of what it needs over `least`. */
export function shareOut(room: number, needs: readonly number[], least: number): readonly number[] {
  const all = needs.reduce((n, w) => n + w, 0), bare = least * needs.length;
  if (all >= room) return needs.map((w) => least + ((w - least) * (room - bare)) / Math.max(1, all - bare));
  let alike = room / Math.max(1, needs.length);
  // Whoever needs more than its share takes that, and what is left is shared by the others.
  for (let over = needs.filter((w) => w > alike), was = -1; over.length !== was; over = needs.filter((w) => w > alike)) {
    was = over.length;
    alike = (room - over.reduce((n, w) => n + w, 0)) / Math.max(1, needs.length - over.length);
  }
  return needs.map((w) => Math.max(w, alike));
}

type Says = { readonly title: string; readonly text: string };

/** How one entry is written. `long`: its miniature, on `mini` lines, over its words; `close`: its words, or its sum, right under its name, and what is left is the picture's. */
export type Form =
  | { readonly form: "long"; /** The size of its words, px. */ readonly px: number; readonly mini: number }
  | { readonly form: "close"; readonly px: number; readonly head: Head; /** Its words stand there, all of them; else its sum. */ readonly whole: boolean }
  | { readonly form: "rows" | "phone" };
/** Where the name of a close entry stands, beside its initial or under it, and on how many lines: alike in all of a hand, so that their words begin on one line. */
export type Head = { readonly beside: boolean; readonly lines: number };
const HEADS: readonly Head[] = [{ beside: true, lines: 2 }, { beside: true, lines: 3 }, { beside: false, lines: 2 }, { beside: false, lines: 3 }];
/** The hand, a place for each of its cards. `whole`: every word of it stands there. */
export type HandLaid = { readonly whole: boolean; readonly at: readonly { readonly spot: HandSpot; readonly as: Form }[] };

export const GAP = { long: 22, close: 12, rows: 12 } as const, WIDEST = { long: 236, close: 190, rows: 200 } as const;
/** From a close entry's left edge: its words, clear of the penwork, and a name beside its initial, which is so large. */
export const CLOSE_X = 9, BESIDE_X = 43, CLOSE_INITIAL = 36;
/** The least an entry with a sum in place of its words is wide. */
const SUM_W = 72;
export const longName = (name: string, w: number, measure: Measure): Name => nameAt(name, w - NAME_X, 2, NAME_PX, measure);
export const closeName = (name: string, w: number, head: Head, measure: Measure): Name => nameAt(name, w - (head.beside ? BESIDE_X : CLOSE_X), head.lines, NAME_PX, measure);
/** On which line the words of a close entry begin. */
export const wordsFrom = (head: Head): number => (head.beside ? head.lines : HEAD + head.lines);

/** What `needs` found, by the measure it was found with: a hand is laid again at every move of the mouse. */
const known = new WeakMap<Measure, Map<string, number>>();
/** The narrowest a close entry is written in, on `on` lines: its name on the lines of its head, and its words under it, or none of them (`px` null). */
function needs(card: Says, px: number | null, head: Head, on: number, measure: Measure): number {
  const of = known.get(measure) ?? new Map<string, number>(), key = [px, head.beside, head.lines, on, card.title, card.text].join("|"), was = of.get(key);
  if (was !== undefined) return was;
  const fits = (w: number): boolean => closeName(card.title, w, head, measure).lines <= head.lines && (px === null || wordsFrom(head) + linesOf(card.text, px, w - CLOSE_X, "book", measure) <= on);
  // Wider, a text never takes more lines.
  let [no, yes] = [0, 512];
  while (yes - no > 1) ((w) => (fits(w) ? (yes = w) : (no = w)))((no + yes) >> 1);
  const w = fits(yes) ? Math.max(yes, px === null ? SUM_W : 0) : Number.POSITIVE_INFINITY;
  known.set(measure, of.set(key, w));
  return w;
}

const sum = (of: readonly number[]): number => of.reduce((a, b) => a + b, 0);
/** Entries so wide side by side in the middle of their row. */
function inRow(wide: readonly number[], gap: number, room: number, h: number): readonly HandSpot[] {
  const x0 = (room - sum(wide) - gap * (wide.length - 1)) / 2;
  return wide.map((w, i) => ({ x: Math.round(x0 + sum(wide.slice(0, i)) + gap * i), y: 0, w: Math.floor(w), h, narrow: true, inSight: Math.floor(w) }));
}

/** The hand in a row `room` wide and `h` high. A place whose card is not known is kept for it. */
export function layEntries(cards: readonly (Says | undefined)[], room: number, h: number, measure: Measure): HandLaid {
  const n = cards.length, on = linesIn(h), there = cards.filter((c) => c !== undefined), shared = (gap: number, across = n): number => Math.floor((room - gap * (across - 1)) / across);
  if (n === 0) return { whole: true, at: [] };
  const wide = Math.min(WIDEST.long, shared(GAP.long));
  for (const px of WORDS_PX) {
    const most = Math.max(1, ...there.map((c) => linesOf(c.text, px, wide - WORDS_X, "book", measure)));
    if (HEAD + MINI.least + most <= on && there.every((c) => longName(c.title, wide, measure).lines <= 2)) return { whole: true, at: inRow(cards.map(() => wide), GAP.long, room, h).map((spot) => ({ spot, as: { form: "long", px, mini: Math.min(MINI.most, on - HEAD - most) } })) };
  }
  const free = room - GAP.close * (n - 1), least = WORDS_PX.at(-1)!;
  const close = (px: number, head: Head, need: readonly number[], whole: readonly boolean[]): HandLaid => ({ whole: whole.every((w) => w), at: inRow(shareOut(Math.min(free, WIDEST.close * n), need, SUM_W), GAP.close, room, h).map((spot, i) => ({ spot, as: { form: "close", px, head, whole: whole[i]! } })) });
  const needOf = (px: number | null, head: Head): readonly number[] => cards.map((c) => (c === undefined ? SUM_W : needs(c, px, head, on, measure)));
  for (const head of HEADS) for (const px of WORDS_PX) if (sum(needOf(px, head)) <= free) return close(px, head, needOf(px, head), cards.map(() => true));
  // As many with their words as have room, those first that take the least of it.
  const some = HEADS.flatMap((head) => {
    const bare = needOf(null, head), full = needOf(least, head), whole = cards.map(() => false);
    let left = free - sum(bare);
    if (left < 0) return [];
    for (const { more, i } of full.map((w, i) => ({ more: Math.max(0, w - bare[i]!), i })).sort((a, b) => a.more - b.more)) if (more <= left) [whole[i], left] = [true, left - more];
    return [{ head, whole, need: full.map((w, i) => (whole[i] ? Math.max(w, bare[i]!) : bare[i]!)) }];
  }).sort((a, b) => b.whole.filter(Boolean).length - a.whole.filter(Boolean).length)[0];
  if (some !== undefined) return close(least, some.head, some.need, some.whole);
  const across = Math.ceil(n / 2), high = Math.floor((h - GAP.rows) / 2), row = inRow(Array.from({ length: across }, () => Math.min(WIDEST.rows, shared(GAP.rows, across))), GAP.rows, room, high);
  return { whole: false, at: cards.map((_, i) => ({ spot: { ...row[i % across]!, y: Math.floor(i / across) * (high + GAP.rows) }, as: { form: "rows" } })) };
}

/** A slip pointed at is large enough to read from a chair; one held hides less of the page. Its width, its words, and the highest it stands, px. */
export const SLIP = { read: { w: 258, px: [20, 18.5, 17], most: 316, out: null }, held: { w: 226, px: [16.6], most: 285, out: 26 }, phone: { w: 186, px: [14.5], most: 200 } } as const;

/** How a slip is written: as wide as it is told, and as long as its words. */
export type SlipLaid = { readonly w: number; readonly h: number; readonly px: number; readonly name: number; readonly line: number; readonly initial: number; readonly head: number; readonly mini: number; readonly words: number; readonly foot: number };
/** `most`: the highest it may stand; its miniature gives way first. `foot`: what is written under its words. */
export function slipOf(face: { readonly title: string; readonly text: string }, w: number, px: number, most: number, foot: string | undefined, measure: Measure): SlipLaid {
  const line = Math.round(px * 1.26), initial = Math.round(px * 2.45), pad = slipPad(px);
  const name = nameAt(face.title, w - 2 * pad - initial - px * 0.5, 2, [px * 1.24, px * 1.14, px * 1.05, px], measure).px;
  const words = linesOf(face.text, px, w - 2 * pad - wordsIn(px), "book", measure) * line, feet = foot === undefined ? 0 : Math.round((linesOf(foot, footPx(px), w - 2 * pad - wordsIn(px), "pen", measure) + 0.25) * line);
  const head = initial + Math.round(px * 0.45), room = most - 2 * pad - head - words - feet, mini = room < 2 * line ? 0 : Math.min(room, Math.round((w - 2 * pad - wordsIn(px)) * 0.62));
  return { w, px, name, line, initial, head, mini, words, foot: feet, h: 2 * pad + head + mini + words + feet };
}
/** At the largest of these sizes at which its miniature is there too, else at the least of them. */
export function slipAs(face: { readonly title: string; readonly text: string }, w: number, as: { readonly px: readonly number[]; readonly most: number }, foot: string | undefined, measure: Measure): SlipLaid {
  const laid = as.px.map((px) => slipOf(face, w, px, as.most, foot, measure));
  return laid.find((l) => l.mini > 0) ?? laid.at(-1)!;
}
/** How far a slip may lie out over the ends of the hand. */
const SLIP_OUT = 8;
type Over = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
/**
 * Where a slip lies and how it is written: on the foot of the hand, over its card, and never on her Shell and the moult beside the
 * hand, nor on what stands under the picture (`plates`): a player weighs the card against those numbers. Under a plate it begins where the hand does, its miniature as high as
 * is left; where its words alone are too long for that it is wider.
 */
export function slipLies(face: { readonly title: string; readonly text: string }, w: number, as: { readonly px: readonly number[]; readonly most: number; /** How far one taken up stands out of its row at the least; null: it lies in it. */ readonly out: number | null }, foot: string | undefined, on: { readonly hand: Over; /** The middle of its card. */ readonly mid: number; readonly plates: readonly Over[] }, measure: Measure): { readonly laid: SlipLaid; readonly rect: Over } {
  const end = on.hand.y + on.hand.h + 5;
  const lie = (laid: SlipLaid, out: number | null) => ({ laid, rect: { x: Math.max(on.hand.x - SLIP_OUT, Math.min(on.hand.x + on.hand.w + SLIP_OUT - laid.w, on.mid - laid.w / 2)), y: Math.min(end - laid.h, out === null ? end : on.hand.y - out), w: laid.w, h: laid.h } });
  /** How far down what is written at the feet of those it would stand over goes. */
  const under = (r: Over): number => Math.max(0, ...on.plates.filter((p) => p.x < r.x + r.w && p.x + p.w > r.x).map((p) => p.y + p.h));
  const high = lie(slipAs(face, w, as, foot, measure), as.out);
  if (high.rect.y >= under(high.rect)) return high;
  const low = [0, 44, 88, 132, 176].map((more) => lie(slipAs(face, w + more, { ...as, most: end - under(high.rect) }, foot, measure), as.out)), fit = low.filter((l) => l.rect.y >= under(l.rect));
  return fit.find((l) => l.laid.mini > 0) ?? fit[0] ?? low.at(-1)!;
}
/** The size of what is written at its foot. */
export const footPx = (px: number): number => px * 1.02;
/** What of a slip is left bare round what is written on it, and how far in its words begin, for the penwork. */
export const slipPad = (px: number): number => Math.round(px * 0.72);
export const wordsIn = (px: number): number => Math.round(px * 1.4);
