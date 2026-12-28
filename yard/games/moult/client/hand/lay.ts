// How the hand is written on the page under the picture: every card an entry of the book (pages/entry.tsx), all of a hand
// with its words, and the picture gives way to them. While there is room every one has its miniature, as high as its
// neighbours', and all its words; then each is as wide as its words need, and has a picture where they leave one room; and
// in a hand too full for that as many as can have their words, and the rest are cost, what they do first and how much of
// it, name and picture. Words are there whole or they are not there: no part of them, no dots for what is left out, and
// no word of a name broken; the slip says them (Entry.tsx).
// At both ends of the row there is room for its cards to stand aside for one that is lifted, which is wider than its place.
// The letters are never made smaller to fit, but for the names of a hand of ten in a small window. Nothing here reads a page: how wide a word is, is handed in.

import { newIn } from "../../../../packages/shell/src/ui/card/diff.ts";
import { STOPS_ON, textParts, wordsMarked } from "../../../../packages/shell/src/ui/card/keywords.ts";
import type { CardMark } from "../../../../packages/shell/src/game.ts";
import type { HandSpot } from "../../../../packages/shell/src/ui/hand/lay.ts";
import { RULES } from "../pack.tsx";

/** One line of the ruled page, px: every part of an entry begins on one. */
export const LINE = 22;
/** How many of them a hand so high has, with a little left under them. */
export const linesIn = (h: number): number => Math.floor((h - 12) / LINE);
/** The words' sizes, the largest first. The least is 16 px as it is seen in a window 1728 px wide. */
export const WORDS_PX = [17, 16.2, 15.6] as const;
export const NAME_PX = [20, 18.5, 17, 15.6] as const;
/** A name in a hand of ten in a small window, before a word of it is broken: none ever is. */
const NAME_SMALL = 15;
/** An initial with the name beside it stands on two lines; the miniature on as many as the words leave, within these. */
export const HEAD = 2, MINI = { least: 2, most: 5 } as const;
/** From an entry's left edge: where its words begin, clear of the penwork, and its name, clear of the initial. */
export const WORDS_X = 25, NAME_X = 2 * LINE + 7;

/** How wide a piece of text is: in the book's hand, or in the pen its names are written with. */
export type Measure = (text: string, px: number, hand: "book" | "pen") => number;

/** The words as they are drawn, a rule's name on one line with its number; a sign in a sentence is about as wide as this. */
const plain = (text: string): string => textParts(text, RULES).map((p) => (p.t === "glyph" ? "MM" : p.text)).join("");

/** How much larger what is new in a card's words is written. */
export const FRESH = 1.2;
/**
 * The words of a text as a line can be broken between them, and what is new in each. Read against what it was (`was`) a number holds to the
 * word after it (packages/shell/src/ui/card/Card.tsx `NewRules`) and is written larger: counted as if neither were so, a card had a line more
 * than its place while Moult was pointed at, and the page's edge cut it (a player, 2026-12-27).
 */
type Word = { readonly word: string; readonly fresh: string };
function wordsIn(text: string, was: string | undefined): readonly Word[] {
  if (was === undefined || was === text) return plain(text).split(/[ \n]+/).map((word) => ({ word, fresh: "" }));
  const words = [{ word: "", fresh: "" }], put = (piece: string, fresh: boolean): void => piece.split(/[ \n]+/).forEach((part, i) => {
    if (i > 0) words.push({ word: "", fresh: "" });
    const last = words.at(-1)!;
    last.word += part;
    if (fresh) last.fresh += part;
  });
  newIn(was, text, (t) => wordsMarked(t, RULES)).forEach((run, i, runs) => {
    if (i > 0) put((/\d$/.test(runs[i - 1]!.at(-1)!.text) && !run[0]!.text.startsWith("{")) || STOPS_ON.test(run.map((p) => p.text).join("")) ? "\u00a0" : " ", false);
    for (const p of run) put(plain(p.text), p.fresh);
  });
  return words;
}

/** How many lines a text takes at a size and a width; none of its words is broken, so one too wide is no fit. */
export const linesOf = (...as: Parameters<typeof wrapped>): number => ((it) => (it.fits ? it.lines : Number.POSITIVE_INFINITY))(wrapped(...as));
/**
 * On how many lines it is drawn, and whether each word `fits` on one. Only what looks for a place asks for that: what is drawn has a height in any
 * place. Pointing at the moult after a card, its words were too wide for where it was raised, and the page stopped (a player, 2026-12-28).
 */
export function wrapped(text: string, px: number, wide: number, hand: "book" | "pen", measure: Measure, was?: string): { readonly lines: number; readonly fits: boolean } {
  const space = measure(" ", px, hand);
  let lines = 1, at = 0, fits = true;
  for (const { word, fresh } of wordsIn(text, was)) {
    const long = measure(word, px, hand) + (fresh === "" ? 0 : (FRESH - 1) * measure(fresh, px, hand)), w = Math.min(long, wide);
    if (long > wide) fits = false;
    if (at > 0 && at + space + w > wide) [lines, at] = [lines + 1, w];
    else at += (at > 0 ? space : 0) + w;
  }
  return { lines, fits };
}

export type Name = { readonly px: number; readonly lines: number; /** Each word of it stands whole on its line. */ readonly fits: boolean };
/** The largest of the sizes a name stands at in so many lines, each word whole; at the least of them it takes the lines it needs. */
export function nameAt(name: string, wide: number, lines: number, sizes: readonly number[], measure: Measure): Name {
  const at = (px: number): Name => ({ px, ...wrapped(name, px, wide, "pen", measure) });
  return sizes.map(at).find((n) => n.fits && n.lines <= lines) ?? at(sizes.at(-1)!);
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

type Says = { readonly title: string; readonly text: string; /** What it said before, where what is new in it is marked (`CardFace.was`). */ readonly was?: string | undefined; /** What it comes to, where it has no room for its words. */ readonly sum?: CardMark | undefined; /** Why it cannot be played, where that is a sentence of its own. */ readonly why?: string | undefined; };

/** How one entry is written. `long`: its miniature, on `mini` lines, over its words; `close`: its words, if it has them, right under its name, and what is left is the picture's. */
export type Form =
  | { readonly form: "long"; /** The size of its words, px. */ readonly px: number; readonly mini: number }
  | { readonly form: "close"; readonly px: number; readonly head: Head; /** Its words stand there, all of them. */ readonly whole: boolean }
  | { readonly form: "rows" | "phone" };
/** Where the name of a close entry stands, beside its initial or under it, and on how many lines: alike in all of a hand, so that their words begin on one line. */
export type Head = { readonly beside: boolean; readonly lines: number; /** Its longest words may be written a step smaller than any other name of a hand. */ readonly small?: true };
const HEADS: readonly Head[] = [{ beside: true, lines: 2 }, { beside: true, lines: 3 }, { beside: false, lines: 2 }, { beside: false, lines: 3 }];
/** Where some have no words: beside their initials stand their sums. */
const UNDER = HEADS.filter((h) => !h.beside), SMALL: readonly Head[] = [3, 4].map((lines) => ({ beside: false, lines, small: true }));
/** A card's place, with how it is written there and how large it is raised (packages/shell/src/ui/hand/raise.ts). */
export type EntrySpot = HandSpot & { readonly as: Form };
/** The hand, a place for each of its cards. `whole`: every word of it stands there. `tight`: what is left between two entries that go aside for a third. */
type HandLaid = { readonly whole: boolean; readonly tight: number; readonly at: readonly EntrySpot[] };
/** The row the hand stands in, and the highest one of its cards is raised to. */
type HandRoom = { readonly w: number; readonly h: number; readonly high: number };

/** What is left between two entries that go aside for a third: the penwork of the second stands there. In a hand too full for all its words it is no more than the points of that, or ten cards in a window 1440 px wide would stand in two rows. */
export const TIGHT = 11, CROWDED = 4;
export const GAP = { long: 22, close: 10, rows: 12 } as const, WIDEST = { long: 236, close: 190, rows: 200 } as const;
/** From a close entry's left edge: its words, clear of the penwork, and a name beside its initial, which is so large. */
export const CLOSE_X = 9, BESIDE_X = 43, CLOSE_INITIAL = 36, UNDER_INITIAL = 38;
/** The least an entry is wide. */
const LEAST_W = 52;
export const longName = (name: string, w: number, measure: Measure): Name => nameAt(name, w - NAME_X, 2, NAME_PX, measure);
export const closeName = (name: string, w: number, head: Head, measure: Measure): Name =>
  nameAt(name, w - (head.beside ? BESIDE_X : CLOSE_X), head.lines, head.small === true ? [...NAME_PX, NAME_SMALL] : NAME_PX, measure);
/** On which line the words of a close entry begin. */
export const wordsFrom = (head: Head): number => (head.beside ? head.lines : HEAD + head.lines);
/** How far down a row nothing may lie over its entries, for their costs and names are there; null where that is all of it. */
export const namedTo = (as: Form): number | null => (as.form === "long" ? HEAD * LINE : as.form === "close" ? wordsFrom(as.head) * LINE : null);

/** What was found of a card, by the measure it was found with: a hand is laid again at every move of the mouse. */
const known = new WeakMap<Measure, Map<string, number>>();
/** The narrowest it `fits` in, from `least` on; wider, a text never takes more lines. */
function narrowest(key: string, least: number, measure: Measure, fits: (w: number) => boolean): number {
  const of = known.get(measure) ?? new Map<string, number>(), was = of.get(key);
  if (was !== undefined) return was;
  let [no, yes] = [least - 1, 512];
  while (yes - no > 1) ((w) => (fits(w) ? (yes = w) : (no = w)))((no + yes) >> 1);
  const w = fits(yes) ? yes : Number.POSITIVE_INFINITY;
  known.set(measure, of.set(key, w));
  return w;
}
/** The narrowest a close entry is written in, on `on` lines: its name on the lines of its head, and its words under it, or none of them (`px` null). */
const needs = (card: Says, px: number | null, head: Head, on: number, measure: Measure): number =>
  narrowest([px, head.beside, head.lines, head.small, on, card.title, card.text, card.was].join("|"), LEAST_W, measure, (w) => ((n) => n.fits && n.lines <= head.lines)(closeName(card.title, w, head, measure)) && (px === null || wordsFrom(head) + linesOf(card.text, px, w - CLOSE_X, "book", measure, card.was) <= on));

/** The least a sign is painted at (signs/signs.ts). */
const PAINTED = 18;
export const signAt = (size: number): number => Math.max(PAINTED, Math.round(size * 1.02));
/** How wide a sum is written: its number after its sign, or `under` it. */
export function sumWide(of: CardMark, size: number, under: boolean, measure: Measure): number {
  const sign = of.glyph === undefined ? 0 : signAt(size), n = of.text === undefined ? 0 : measure(of.text, size, "pen");
  return under ? Math.max(sign, n) : sign + (sign > 0 ? 2 : 0) + n;
}
/** A close entry's sum stands beside its initial, the sign on the one line of it and the number on the other. */
export const CLOSE_SUM = { x: UNDER_INITIAL + 3, px: 18 } as const;
const sumNeeds = (card: Says, measure: Measure): number => (card.sum === undefined ? 0 : Math.ceil(CLOSE_SUM.x + sumWide(card.sum, CLOSE_SUM.px, true, measure)));

/** What a card or a jar that is picked up says on itself: the words the lead asked for, 2026-12-23. */
export const AGAIN = "Press again to use it", AT_A_FOE = "Press a foe";
/** Why a card is too dear. What it costs is on it already, and a sentence that said so too took a slip a quarter wider. */
export const tooDear = (cost: number | null, energy: number): string | undefined => (cost !== null && energy < cost ? `You have ${energy <= 0 ? "no" : energy} energy left.` : undefined);
/** All that stands at the foot of a slip, but for a card or two with a sentence of their own (`Says.why`). */
const FEET = [AGAIN, AT_A_FOE, tooDear(1, 0)!, tooDear(2, 1)!];
/** How large the letters of a slip are, the largest first. */
const SLIP_PX = [20, 18.5, 17.5, 16.6, 15.6] as const;
/** How much larger than its entry a slip is at the least. */
const GROWS = { long: 38, close: 18 } as const;
/** The narrowest a slip so high holds all a card says in, whatever stands at its foot; `drawn`: with its picture over what a press does, and a little larger. */
const slipNeeds = (card: Says, high: number, drawn: boolean, measure: Measure): number =>
  narrowest(["slip", high, drawn, card.title, card.text, card.was, card.why].join("|"), 100, measure, (w) => {
    const at = (px: number, foot: string): SlipLaid => slipOf(card, w, px, high, foot, measure, true);
    return drawn ? ((l) => l.fits && l.mini > 0)(at(SLIP_PX[2], AGAIN)) : [...FEET, ...(card.why === undefined ? [] : [card.why])].every((foot) => ((l) => l.fits && l.h <= high)(at(SLIP_PX[4], foot)));
  });

const sum = (of: readonly number[]): number => of.reduce((a, b) => a + b, 0);
type Written = { readonly as: Form; readonly lifted: { readonly w: number; readonly h: number } };
/** Entries so wide side by side in the middle of their row. */
function inRow(wide: readonly number[], gap: number, room: number, h: number, y: number, written: (i: number, w: number) => Written): readonly EntrySpot[] {
  const x0 = (room - sum(wide) - gap * (wide.length - 1)) / 2;
  return wide.map((w, i) => ({ x: Math.round(x0 + sum(wide.slice(0, i)) + gap * i), y, w: Math.floor(w), h, narrow: true, inSight: Math.floor(w), ...written(i, Math.floor(w)) }));
}

/** The hand in its row. Beside the raised one of them each shows as much as at rest: so much room is kept for that. */
function layEntries(cards: readonly Says[], { w: room, h, high }: HandRoom, measure: Measure): HandLaid {
  const n = cards.length, on = linesIn(h);
  if (n === 0) return { whole: true, tight: TIGHT, at: [] };
  const wide = Math.min(WIDEST.long, Math.floor((room - GAP.long * (n - 1)) / n)), spare = room - n * wide - TIGHT * (n - 1);
  for (const px of WORDS_PX) {
    const most = Math.max(1, ...cards.map((c) => linesOf(c.text, px, wide - WORDS_X, "book", measure, c.was)));
    if (HEAD + MINI.least + most <= on && cards.every((c) => ((n) => n.fits && n.lines <= 2)(longName(c.title, wide, measure)))) return { whole: true, tight: TIGHT, at: inRow(cards.map(() => wide), GAP.long, room, h, 0, () => ({ as: { form: "long", px, mini: Math.min(MINI.most, on - HEAD - most) }, lifted: { w: wide + Math.min(GROWS.long, spare), h: high } })) };
  }
  const free = room - GAP.close * (n - 1), least = WORDS_PX.at(-1)!;
  const bare = cards.map((c) => slipNeeds(c, high, false, measure)), drawn = cards.map((c, i) => Math.max(bare[i]!, slipNeeds(c, high, true, measure)));
  /** What has to be free beside entries so wide, for any one of them to be raised to so much. */
  const over = (slips: readonly number[], wide: readonly number[]): number => Math.max(GROWS.close, ...slips.map((s, i) => s - wide[i]!));
  const roomAt = (tight: number): number => room - tight * (n - 1);
  const fits = (wide: readonly number[], tight: number): boolean => sum(wide) <= free && sum(wide) + over(bare, wide) <= roomAt(tight);
  const close = (px: number, head: Head, need: readonly number[], whole: readonly boolean[], tight: number): HandLaid => {
    const kept = Math.min(roomAt(tight) - sum(need), over(drawn, need));
    return { whole: whole.every((w) => w), tight, at: inRow(shareOut(Math.min(free, roomAt(tight) - kept, WIDEST.close * n), need, LEAST_W), GAP.close, room, h, 0, (i, w) => ({ as: { form: "close", px, head, whole: whole[i]! }, lifted: { w: Math.max(w + GROWS.close, Math.min(drawn[i]!, w + kept)), h: high } })) };
  };
  const needOf = (px: number | null, head: Head): readonly number[] => cards.map((c) => Math.max(needs(c, px, head, on, measure), px === null ? sumNeeds(c, measure) : 0));
  for (const tight of [GAP.close, CROWDED]) for (const head of HEADS) for (const px of WORDS_PX) if (fits(needOf(px, head), tight)) return close(px, head, needOf(px, head), cards.map(() => true), tight);
  // As many with their words as have room, those first that take the least of it.
  const some = (heads: readonly Head[]): HandLaid | undefined => heads.flatMap((head) => {
    const bare = needOf(null, head), full = needOf(least, head), whole = cards.map(() => false), wide = [...bare];
    if (!fits(bare, CROWDED)) return [];
    for (const { i } of full.map((w, i) => ({ more: w - bare[i]!, i })).sort((a, b) => a.more - b.more)) if (fits(wide.with(i, full[i]!), CROWDED)) [wide[i], whole[i]] = [full[i]!, true];
    return [{ head, whole, wide }];
  }).sort((a, b) => b.whole.filter(Boolean).length - a.whole.filter(Boolean).length).map((s) => close(least, s.head, s.wide, s.whole, CROWDED))[0];
  return some(UNDER) ?? some(SMALL) ?? { whole: false, tight: TIGHT, at: inTwo(cards, { w: room, h, high }, measure) };
}

/** Whether a card says all it has to say in a place that was laid for other words: written there, and raised from there. */
function holds({ as, w, lifted }: EntrySpot, card: Says, h: number, measure: Measure): boolean {
  const lines = (from: number, x: number, px: number): boolean => from + linesOf(card.text, px, w - x, "book", measure, card.was) <= linesIn(h);
  const written = as.form === "long" ? lines(HEAD + as.mini, WORDS_X, as.px) : as.form === "close" && as.whole ? lines(wordsFrom(as.head), CLOSE_X, as.px) : sumNeeds(card, measure) <= w;
  return written && (lifted === undefined || slipNeeds(card, lifted.h, false, measure) <= lifted.w);
}
/**
 * The hand as it is drawn. While the moult is pointed at, its cards say what they will do after it (`drawn`). They stay where
 * they are if those words fit there, for nothing should move because a button is pointed at; else the hand is laid for them.
 * A blow that got "(Might ×2)" there was wider than its place, and the page stopped (a stranger's run, 2026-12-24).
 */
export function layDrawn(cards: readonly Says[], drawn: readonly Says[], room: HandRoom, measure: Measure): HandLaid {
  const still = layEntries(cards, room, measure);
  return still.at.every((spot, i) => drawn[i]!.text === cards[i]!.text || holds(spot, drawn[i]!, room.h, measure)) ? still : layEntries(drawn, room, measure);
}

/** Where a name ends that stands under its initial in one of two rows, on as many lines as it may take there. */
export const ROWS = { lines: 3, top: 38 } as const;
const NAMED = ROWS.top + ROWS.lines * NAME_PX.at(-1)! * 1.04;
/** Two rows, for a hand that is too much for one. A card raised in the one lies on no name in the other, so it is low, and wide enough for its words. */
function inTwo(cards: readonly Says[], { w: room, h, high }: HandRoom, measure: Measure): readonly EntrySpot[] {
  const across = Math.ceil(cards.length / 2), upper = Math.round(h * 0.52), lower = h - upper - GAP.rows, tall = Math.floor(Math.min(upper + high - h, high - NAMED));
  const slips = cards.map((c) => slipNeeds(c, tall, false, measure)), wide = Math.floor(Math.min(WIDEST.rows, (room - GAP.rows * (across - 1)) / across, (room - Math.max(...slips)) / (across - 1) - GAP.rows));
  return [upper, lower].flatMap((deep, row) => inRow(cards.slice(row * across, (row + 1) * across).map(() => wide), GAP.rows, room, deep, row * (upper + GAP.rows), (i, w) => ({ as: { form: "rows" }, lifted: { w: Math.max(w + GROWS.close, slips[row * across + i]!), h: tall } })));
}

/** The slip of a phone. */
export const PHONE_SLIP = { w: 186, px: 14.5, most: 200 } as const;

/** How a slip is written: as wide as it is told, and as long as its words. */
export type SlipLaid = { /** Every word of it stands whole on its line. */ readonly fits: boolean; readonly w: number; readonly h: number; readonly px: number; readonly name: number; readonly line: number; readonly initial: number; readonly head: number; readonly mini: number; readonly words: number; readonly foot: number; /** What is left bare round what is written on it, and how far in its words begin, for the penwork. */ readonly pad: number; readonly inset: number; /** Its picture stands under its words, as in a close entry. */ readonly close: boolean };
/** `most`: the highest it may stand; its miniature gives way first. `foot`: what is written under its words. `close`: written as closely as a close entry. */
export function slipOf(face: Says, w: number, px: number, most: number, foot: string | undefined, measure: Measure, close = false): SlipLaid {
  const line = Math.round(px * 1.26), initial = Math.round(px * (close ? 2.2 : 2.45)), [pad, inset] = close ? [8, 10] : [Math.round(px * 0.72), Math.round(px * 1.4)], wide = w - 2 * pad - inset;
  const said = wrapped(face.text, px, wide, "book", measure, face.was), under = foot === undefined ? null : wrapped(foot, footPx(px), wide, "pen", measure);
  const words = said.lines * line, feet = under === null ? 0 : Math.round((under.lines + 0.25) * line), left = most - 2 * pad - words - feet;
  const headOf = (n: Name): number => Math.max(initial, n.lines <= 2 ? 0 : n.lines * n.px * 1.04) + Math.round(px * 0.45), named = w - 2 * pad - initial - px * 0.5;
  // On three lines its name is no larger than leaves its words their room.
  const name = close ? nameAt(face.title, named, 3, NAME_PX.filter((s, i, all) => i === all.length - 1 || headOf(nameAt(face.title, named, 3, [s], measure)) <= left), measure) : nameAt(face.title, named, 2, [px * 1.24, px * 1.14, px * 1.05, px], measure);
  const head = headOf(name), room = left - head, mini = room < 2 * line ? 0 : Math.min(room, Math.round(wide * 0.62));
  return { w, px, name: name.px, line, initial, head, mini, words, foot: feet, pad, inset, close, fits: said.fits && name.fits && under?.fits !== false, h: 2 * pad + head + mini + words + feet };
}
/** A slip in the place the shell gives it: with the largest letters its picture has room beside, or all its words; what they leave is the picture's. Its letters are as large while it is read as once it is taken up. `close`: as a close entry is written, and so is one of a long entry with no room else. */
export function slipIn(card: Says, { w, h }: { readonly w: number; readonly h: number }, close: boolean, foot: string | undefined, measure: Measure): SlipLaid {
  const laid = (close ? [true] : [false, true]).flatMap((close) => SLIP_PX.map((px) => slipOf(card, w, px, h, foot ?? AGAIN, measure, close)));
  const as = laid.find((l) => l.fits && l.mini > 0) ?? laid.find((l) => l.fits && l.h <= h) ?? laid.at(-1)!, l = slipOf(card, w, as.px, h, foot, measure, as.close);
  return { ...l, h, mini: l.mini === 0 ? 0 : l.mini + h - l.h };
}
/** The size of what is written at its foot. */
export const footPx = (px: number): number => px * 1.02;
