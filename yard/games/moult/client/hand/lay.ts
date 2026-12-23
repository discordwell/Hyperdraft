// How the hand is written on the page under the picture: every card an entry of the book (pages/entry.tsx), all of a hand
// in the same way. Whole, with its miniature and all its words, while there are few and the words of each stand there at a
// size one reads; else all of them short: initial, sum, name and miniature, and the words come with the slip (Entry.tsx);
// and in two rows where a row has no room for the names.
// The letters are never made smaller to fit. Nothing here reads a page: how wide a word is, is handed in.

import type { HandSpot } from "../../../../packages/shell/src/ui/hand/lay.ts";

/** One line of the ruled page, px, and how many of them the hand stands on: every part of an entry begins on one. */
export const LINE = 22, LINES = 11;
/** How many of them a hand so high has, with a little left under them. */
export const linesIn = (h: number): number => Math.floor((h - 12) / LINE);
/** The words' sizes, the largest first. The least is 16 px as it is seen in a window 1728 px wide. */
export const WORDS_PX = [17, 16.2, 15.6] as const;
export const NAME_PX = [20, 18.5, 17, 15.6] as const;
/** From so many cards on the hand is short, whatever they say. */
export const SHORT_FROM = 7;
/** An initial with the name beside it stands on two lines; the miniature on as many as the words leave, within these. */
export const HEAD = 2, MINI = { least: 2, most: 5 } as const;
/** From an entry's left edge: where its words begin, clear of the penwork, and its name, clear of the initial. */
export const WORDS_X = 25, NAME_X = 2 * LINE + 7;

/** How wide a piece of text is: in the book's hand, or in the pen its names are written with. */
export type Measure = (text: string, px: number, hand: "book" | "pen") => number;

/** A sign in a sentence is about as wide as this. */
const plain = (text: string): string => text.replace(/\{[^}]*\}/g, "MM");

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

export type Written = { readonly form: "long"; /** The size of its words, px. */ readonly px: number; /** How many lines its miniature stands on. */ readonly mini: number } | { readonly form: "short" | "rows" };
type Says = { readonly title: string; readonly text: string };

export const GAP = { long: 22, short: 10, rows: 12 } as const, WIDEST = { long: 236, short: 150, rows: 200 } as const;
/** How many entries stand side by side. */
const across = (form: Written["form"], n: number): number => Math.max(1, form === "rows" ? Math.ceil(n / 2) : n);
const wideOf = (form: Written["form"], n: number, room: number): number => Math.min(WIDEST[form], Math.floor((room - GAP[form] * (across(form, n) - 1)) / across(form, n)));

/** A short entry's name stands so far in, clear of the penwork; each at the largest size it has two lines at, else on this many at most. */
export const SHORT_X = 9, NAME_LINES = 3;
export const shortName = (name: string, w: number, measure: Measure): Name => nameAt(name, w - SHORT_X, 2, NAME_PX, measure);

/** How a hand is written that holds `n` places in a row `room` wide, on so many lines. */
export function written(cards: readonly Says[], n: number, room: number, measure: Measure, on: number = LINES): Written {
  const wide = wideOf("long", n, room) - WORDS_X;
  if (n < SHORT_FROM)
    for (const px of WORDS_PX) {
      const most = Math.max(1, ...cards.map((c) => linesOf(c.text, px, wide, "book", measure)));
      if (HEAD + MINI.least + most <= on && cards.every((c) => longName(c.title, wide + WORDS_X, measure).lines <= 2)) return { form: "long", px, mini: Math.min(MINI.most, on - HEAD - most) };
    }
  return { form: cards.every((c) => shortName(c.title, wideOf("short", n, room), measure).lines <= NAME_LINES) ? "short" : "rows" };
}
export const longName = (name: string, w: number, measure: Measure): Name => nameAt(name, w - NAME_X, 2, NAME_PX, measure);

/** The places of `n` entries: side by side in the middle of their row, or in two rows, the first of them the fuller one. */
export function entrySpots(form: Written["form"], n: number, room: number, h: number): readonly HandSpot[] {
  const w = wideOf(form, n, room), step = w + GAP[form], k = across(form, n), x0 = (room - step * k + GAP[form]) / 2, high = form === "rows" ? Math.floor((h - GAP.rows) / 2) : h;
  return Array.from({ length: n }, (_, i) => ({ x: Math.round(x0 + (i % k) * step), y: Math.floor(i / k) * (high + GAP.rows), w, h: high, narrow: true, inSight: w }));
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
type Over = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
/**
 * Where a slip lies and how it is written: on the foot of the hand, over its card, and never on what stands under the picture
 * (`plates`): a player weighs the card against that number. Under a plate it begins where the hand does, its miniature as high as
 * is left; where its words alone are too long for that it is wider.
 */
export function slipLies(face: { readonly title: string; readonly text: string }, w: number, as: { readonly px: readonly number[]; readonly most: number; /** How far one taken up stands out of its row at the least; null: it lies in it. */ readonly out: number | null }, foot: string | undefined, on: { readonly hand: Over; /** The middle of its card. */ readonly mid: number; /** The page, from and to. */ readonly page: readonly [number, number]; readonly plates: readonly Over[] }, measure: Measure): { readonly laid: SlipLaid; readonly rect: Over } {
  const end = on.hand.y + on.hand.h + 5, [from, to] = on.page;
  const lie = (laid: SlipLaid, out: number | null) => ({ laid, rect: { x: Math.max(from + 4, Math.min(to - laid.w - 4, on.mid - laid.w / 2)), y: Math.min(end - laid.h, out === null ? end : on.hand.y - out), w: laid.w, h: laid.h } });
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
