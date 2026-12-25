// How a card's words stand on a face of any size, reckoned with no page to measure them on: the shell's own share of a
// face's height (Card.tsx `shareFace`) over the widths of the letters (type.ts). The hand reads by it how wide a card with
// much to say comes up (hand.tsx), and the tests that no face loses a word (test/face-room.test.tsx); and what cards read
// together have their letters at where the player has the text larger than normal (`grown`).

import type { Rarity } from "../../../packages/core/src/index.ts";
import type { CardFace, CardSlots } from "../../../packages/shell/src/game.ts";
import type { Settable } from "../../../packages/shell/src/ui/card/Card.tsx";
import { WORDED, WORDS_PAST_FIT, padOf, pictureMost, shareFace } from "../../../packages/shell/src/ui/card/Card.tsx";
import type { FaceAhead } from "../../../packages/shell/src/ui/card/FacesAhead.tsx";
import { Kept } from "../../../packages/shell/src/ui/card/kept.ts";
import { textParts } from "../../../packages/shell/src/ui/card/keywords.ts";
import type { NameStep } from "../../../packages/shell/src/ui/card/name.ts";
import { NAME_INK, NAME_LINE, lineNameSteps, plusesOf } from "../../../packages/shell/src/ui/card/name.ts";
import { rarityCornerRoom } from "../../../packages/shell/src/ui/card/rarity.tsx";
import { compileTerms } from "../../../packages/wiki/src/registry.ts";
import { terms } from "../wiki/terms.ts";
import { clearOf } from "./pins.ts";
import type { Reads } from "./reads.ts";
import { firstAt, readsAt } from "./reads.ts";
import { TRACK, ems, firstEms } from "./type.ts";

const TERMS = compileTerms(terms);
/** Sentences taken apart already (`runs`), and rows made larger (`largerOn`). */
const broken = new Kept<readonly number[]>(4000), rows = new Kept<Grown>(400);

type Size = { readonly w: number; readonly h: number };
/** What a face says: its name, the first thing it does, and its sentences after that. */
export type Printed = { readonly title: string; /** Behind it, as large as the name was asked for (the shell's `plusesOf`). */ readonly plus?: string; readonly rarity: Rarity; readonly first: string; readonly rest: readonly string[] };

/**
 * The size a title stands at on a face, on one line and with its pluses behind it: the largest of its steps that holds it,
 * and the smallest where none does, as the shell's own card sets it. Regression (2026-12-24): it threw there, and a hand of
 * fifteen with "Read the Stones+++" in it took The King's fight down, and the saved run with it at every reload.
 */
export function titleOn({ title, plus = "", rarity }: Pick<Printed, "title" | "plus" | "rarity">, { w, h }: Size, reads: Pick<Reads, "name"> = readsAt(w, h)): NameStep {
  const across = w - 2 * padOf(w) - 4 - rarityCornerRoom(rarity, Math.min(w, h)) - ems(plus, "names", TRACK) * reads.name;
  const steps = lineNameSteps(reads.name);
  return steps.find((s) => ems(title, "names", s.track === undefined ? TRACK : Number.parseFloat(s.track)) * s.px <= across) ?? steps.at(-1)!;
}

/** What of a sentence no line breaks inside, one after another, in ems: its words, a number with the marked word beside it (the shell's keywords.ts), and a word that has to be learned set bold. */
const runs = (sentence: string): readonly number[] => broken.of(sentence, () => {
  const out = [0];
  for (const p of textParts(sentence, TERMS)) {
    if (p.t === "glyph") continue;
    const wide = p.t === "keyword" && TERMS.byId.get(p.keyword.term ?? "")?.learned === true ? "strong" : "words";
    p.text.split(" ").forEach((w, i) => (i === 0 ? (out[out.length - 1]! += ems(w, wide)) : out.push(ems(w, wide))));
  }
  return out;
});

/** A card's words on a face with `across` px for them, as the page sets them (Card.tsx `wordsAt`): the first thing larger, its number larger still, and the rest on from it where its line holds it whole. */
function wordsOn({ first, rest }: Pick<Printed, "first" | "rest">, across: number, over: number): Settable {
  const said = rest.map(runs), space = ems(" ", "words");
  const lines = (s: readonly number[], px: number, from = 0): number => {
    let n = 1, x = from;
    for (const at of s.map((w) => w * px)) {
      if (x > 0 && x + space * px + at > across) (n++, (x = 0));
      x += (x > 0 ? space * px : 0) + at;
    }
    return n;
  };
  const opens = firstEms(first, 1.62);
  return {
    lines: rest.length,
    opens: first !== "",
    at: (px, shown) => {
      // In the 64ths of a px a browser lays out in.
      const now = said.slice(0, shown), high = Math.floor(1.1 * px * 64) / 64, tall = (s: readonly (readonly number[])[]): number => s.reduce((n, one) => n + lines(one, px) * high, 0);
      if (now.some((s) => s.some((w) => w * px > across))) return null;
      if (first === "") return { px, first: px, broken: false, tall: Math.ceil(tall(now) - WORDS_PAST_FIT) };
      const big = WORDED.first.steps.map((step) => px * over * step).find((n) => opens * n <= across);
      if (big === undefined) return null;
      const on = /^[a-z]/.test(rest[0] ?? "") && shown > 0 && lines(now[0]!, px, opens * big) === 1;
      const top = Math.max(high, (/\d/.test(first) ? 1.62 : 1) * 0.95 * big);
      return { px, first: big, broken: !on, tall: Math.ceil(top + tall(now.slice(on ? 1 : 0)) - WORDS_PAST_FIT) };
    },
  };
}

/** A card on a face of this size, as the shell shares its height out (Card.tsx `shareFace`), its letters at `reads` and its words `clear` of its left, its right and its foot by so much. `past`: how far they stand past that foot, in px. */
export function shared(c: Printed, size: Size, short?: "first" | "sentences", reads: Reads = readsAt(size.w, size.h), clear: OnFace["wordsClear"] = [0, 0]) {
  const { w, h } = size, [left, right, foot = 0] = clear, pad = padOf(w), narrow = w < 136, bar = Math.max(narrow ? 22 : 26, (NAME_LINE + 2 * NAME_INK) * Math.min(titleOn(c, size, reads).px, reads.row ?? Infinity));
  const room = h - 2 * pad - bar - 2 * (narrow ? 2 : 3) - foot, words = wordsOn(c, w - 2 * pad - left - right, reads.first / reads.words);
  const at = shareFace(words, h, room, pictureMost(w, h), reads.words, short, true);
  return { ...at, past: Math.round((words.at(at.px, at.lines)?.tall ?? 0) + at.high - room) };
}

/** A face as a page draws it: all that its letters are set by. */
export type OnFace = Pick<FaceAhead, "w" | "h" | "short" | "wordsClear"> & { readonly face: Pick<CardFace, "title" | "upgraded" | "plus" | "rarity" | "first" | "text" | "pinned"> };

/** What a face says, to be reckoned with. */
const printedOf = (face: OnFace["face"]): Printed => ({ title: face.title, plus: plusesOf(face), rarity: face.rarity, first: face.first ?? "", rest: face.text === "" ? [] : face.text.split("\n") });

/** How far the words of a phone's face stand clear of what is pinned on it (pins.ts `clearOf`), its letters at `reads`. */
export function pinsClear(on: OnFace, reads: Reads = readsAt(on.w, on.h)): OnFace["wordsClear"] {
  const at = (bare: boolean) => clearOf(on.face.pinned, on.w, on.h, padOf(on.w), bare), foot = at(false);
  return shared(printedOf(on.face), on, on.short, reads, foot).high === 0 ? at(true) : foot;
}

/** A face as it is drawn, its letters at `reads`. */
export const drawnAs = (on: OnFace, reads: Reads, phone: boolean) => shared(printedOf(on.face), on, on.short, reads, on.wordsClear ?? (phone ? pinsClear(on, reads) : undefined));

/** How many times as large as at the normal size cards have their words, and their names. */
export type Grown = { readonly words: number; readonly name: number };
const half = (px: number): number => Math.floor(2 * px + 1e-6) / 2;
/** `reads` so much larger, its names over a row as high as it was, so that they take nothing from the pictures. */
export const largerBy = (reads: Reads, by: Grown): Reads => ({ ...reads, row: reads.row ?? reads.name, words: half(reads.words * by.words), first: firstAt(half(reads.words * by.words)), name: half(reads.name * by.name) });

/** A face, and what it has its letters at, at the normal size of the text. */
type AtNormal = { readonly on: OnFace; readonly reads: Reads };
/**
 * How much larger the letters of cards that are read together stand for a player who has the text `larger` than normal (as
 * asked, 2026-12-25): their words as much as he asks for, as long as each card says all that it said at normal and its
 * picture keeps half of the height it had, else as much as that allows, half a px at a time; then their names, as far as the line of
 * each holds its own. One too long for its size at normal has its whole line already, and stays as it is.
 */
export function grown(cards: readonly AtNormal[], larger: number, phone = false): Grown {
  const none: Grown = { words: 1, name: 1 };
  if (larger <= 1 || cards.length === 0) return none;
  const was = cards.map(({ on, reads }) => ({ ...drawnAs(on, reads, phone), name: titleOn(printedOf(on.face), on, reads).px }));
  // The one that stood in the way of a size is asked first at the next.
  const order = cards.map((_, i) => i);
  const every = (holds: (i: number) => boolean): boolean => {
    const at = order.findIndex((i) => !holds(i));
    if (at > 0) order.unshift(...order.splice(at, 1));
    return at < 0;
  };
  const holds = (by: Grown): boolean =>
    every((i) => {
      const { on, reads } = cards[i]!, then = was[i]!, at = largerBy(reads, by), now = drawnAs(on, at, phone);
      return now.px >= (then.px < reads.words ? then.px : at.words) && now.first >= then.first && now.lines >= then.lines && now.past <= Math.max(0, then.past) && 2 * now.high >= then.high;
    });
  const named = (by: Grown): boolean =>
    every((i) => {
      const { on, reads } = cards[i]!, then = was[i]!.name, at = largerBy(reads, by);
      return titleOn(printedOf(on.face), on, at).px >= (then < reads.name ? then : at.name);
    });
  const most = (from: number, stands: (by: number) => boolean): number => {
    for (let px = half(from * larger); px > from; px -= 0.5) if (stands(px / from)) return px / from;
    return 1;
  };
  const words = most(Math.max(...cards.map((c) => c.reads.words)), (by) => holds({ ...none, words: by }));
  return { words, name: most(Math.max(...cards.map((c) => c.reads.name)), (name) => named({ words, name })) };
}

/** What a card on a face has its letters at for a player who has the text `larger`, read together with `row`: other cards of its row or list, or none for one that is read by itself. */
export function largerOn(on: OnFace, row: readonly OnFace[], larger: number, phone = false): Reads {
  const only = ({ face: { title, upgraded, plus, rarity, first, text, pinned }, w, h, short, wordsClear }: OnFace): unknown => ({ face: { title, upgraded, plus, rarity, first, text, pinned }, w, h, short, wordsClear });
  const own = JSON.stringify(only(on)), all = row.map((x) => JSON.stringify(only(x))), key = (all.includes(own) ? all : [...all, own]).join();
  const by = rows.of(`${larger}|${phone}|${key}`, () => grown((JSON.parse(`[${key}]`) as OnFace[]).map((x) => ({ on: x, reads: readsAt(x.w, x.h) })), larger, phone));
  return largerBy(readsAt(on.w, on.h), by);
}

/**
 * What a card the shell draws by itself is read at, and what its words keep clear of. Delve's own cards say theirs (card.tsx).
 * The page alone adds it to the skin (index.tsx). Regression (measured, 2026-12-25): skin.tsx loaded this file, and with it the
 * worker that draws the cards' pictures loaded the shell's whole card, more than twice what it has to fetch before the first one.
 */
export const cardRead: Pick<CardSlots, "reads" | "clear"> = {
  reads: (face, w, h, larger, at) => (larger > 1 ? largerOn({ face, w, h }, [], larger, at?.form === "phone") : readsAt(w, h)),
  clear: (face, w, h, at, reads) => (at.form === "phone" ? pinsClear({ face, w, h }, { ...readsAt(w, h), ...reads }) : undefined),
};
