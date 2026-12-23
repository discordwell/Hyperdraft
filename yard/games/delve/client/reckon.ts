// How a card's words stand on a face of any size, reckoned with no page to measure them on: the shell's own share of a
// face's height (Card.tsx `shareFace`) over the widths of the letters, as Liberation Sans has them, which stands in for
// Avenir Next where a machine has none and is the wider of the two. The hand reads by it how wide a card with much to say
// comes up (hand.tsx), and the tests that no face loses a word (test/face-room.test.tsx).

import type { Rarity } from "../../../packages/core/src/index.ts";
import type { Asks, Settable } from "../../../packages/shell/src/ui/card/Card.tsx";
import { WORDED, WORDS_PAST_FIT, padOf, pictureMost, shareFace } from "../../../packages/shell/src/ui/card/Card.tsx";
import { textParts } from "../../../packages/shell/src/ui/card/keywords.ts";
import type { NameStep } from "../../../packages/shell/src/ui/card/name.ts";
import { NAME_INK, NAME_LINE, SOFT_HYPHEN, keptNameSteps, nameSteps, syllables } from "../../../packages/shell/src/ui/card/name.ts";
import { rarityCornerRoom } from "../../../packages/shell/src/ui/card/rarity.tsx";
import { compileTerms } from "../../../packages/wiki/src/registry.ts";
import { terms } from "../wiki/terms.ts";
import { readsAt } from "./skin.tsx";

const TERMS = compileTerms(terms);

type Size = { readonly w: number; readonly h: number };
/** What a face says: its name, the first thing it does, and its sentences after that. */
export type Printed = { readonly title: string; readonly rarity: Rarity; readonly first: string; readonly rest: readonly string[] };

/** How wide each letter stands, in thousandths of its size, plain and bold; and in capitals, a title's. */
const REG = widths([556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500], 680);
const BOLD = widths([556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500], 720);
function widths(letters: readonly number[], capital: number): (s: string) => number {
  const one = (c: string): number => letters[c.charCodeAt(0) - 97] ?? (/\d/.test(c) ? 556 : /[A-Z]/.test(c) ? capital : c === "+" || c === "\u00d7" ? 584 : 278);
  return (s) => [...s].reduce((n, c) => n + one(c), 0) / 1000;
}
const NAME_EMS: Readonly<Record<string, number>> = { " ": 0.283, "'": 0.196, "-": 0.338, A: 0.672, B: 0.672, C: 0.727, D: 0.727, E: 0.672, F: 0.616, G: 0.783, H: 0.727, I: 0.283, J: 0.505, K: 0.672, L: 0.561, M: 0.838, N: 0.727, O: 0.783, P: 0.672, Q: 0.783, R: 0.727, S: 0.672, T: 0.616, U: 0.727, V: 0.672, W: 0.949, Y: 0.672, Z: 0.616 };
const ems = (s: string, table: Readonly<Record<string, number>>): number => [...s].reduce((n, c) => n + (table[c] ?? 0.6), 0);

/** How many lines words of these widths take, a space between two on a line. */
function linesOf(widths: readonly number[], space: number, room: number): number {
  let n = 1;
  let x = 0;
  for (const w of widths) {
    if (x > 0 && x + space + w > room) (n++, (x = 0));
    x += (x > 0 ? space : 0) + w;
  }
  return n;
}

/** How many lines a title takes at a step of its sizes, `across` px of room to a line; null where it does not stand in the lines the step has. */
function nameLines(title: string, step: NameStep, across: number): number | null {
  const track = step.track === undefined ? 0.03 : Number.parseFloat(step.track);
  const wide = (w: string): number => (ems(w.toUpperCase(), NAME_EMS) + track * w.length) * step.px;
  // A line may break after a hyphen, as a browser breaks it ("Through-Stone").
  const parts = title.split(step.wrap ? /(?<=-)| / : / /).flatMap((word) => {
    if (step.syllables !== true || wide(word) <= across) return [word];
    return syllables(word).split(SOFT_HYPHEN).reduce<string[]>((lines, s) => (lines.length > 0 && wide(`${lines.at(-1)!}${s}-`) <= across ? [...lines.slice(0, -1), lines.at(-1)! + s] : [...lines, s]), []);
  });
  const at = parts.map(wide);
  const n = linesOf(at, (0.28 + track) * step.px, across);
  return Math.max(...at) <= across && n <= (step.three === true ? 3 : step.wrap ? 2 : 1) ? n : null;
}

/** A title as it stands on a face: the largest of its steps that holds it, and the lines it takes. */
export function titleOn(title: string, rarity: Rarity, { w, h }: Size): { readonly step: NameStep; readonly lines: number } {
  const narrow = w < 136, kept = readsAt({ title }, w, h), name = kept?.title ?? title, across = w - 2 * padOf(w) - 4 - rarityCornerRoom(rarity, w), many = name.includes(" ");
  const step = (kept === null ? nameSteps(narrow, many) : keptNameSteps(narrow, many, kept.name, kept.whole)).find((s) => nameLines(name, s, across) !== null);
  if (step === undefined) throw new Error(`${title} fits at no size on ${w} by ${h}`);
  return { step, lines: nameLines(name, step, across)! };
}
const barOf = (title: string, rarity: Rarity, size: Size): number => {
  const { step, lines } = titleOn(title, rarity, size);
  return Math.max(size.w < 136 ? 22 : 26, (lines * NAME_LINE + 2 * NAME_INK) * step.px);
};

/** What of a sentence no line breaks inside, one after another, in ems: its words, a number with the marked word beside it (the shell's keywords.ts), and a word that has to be learned set bold. */
function runs(sentence: string): readonly number[] {
  const out = [0];
  for (const p of textParts(sentence, TERMS)) {
    if (p.t === "glyph") continue;
    const wide = p.t === "keyword" && TERMS.byId.get(p.keyword.term ?? "")?.learned === true ? BOLD : REG;
    p.text.split(" ").forEach((w, i) => (i === 0 ? (out[out.length - 1]! += wide(w)) : out.push(wide(w))));
  }
  return out;
}

/** A card's words on a face with `across` px for them, as the page sets them (Card.tsx `wordsAt`): the first thing larger, its number larger still, and the rest on from it where its line holds it whole. */
function wordsOn({ first, rest }: Pick<Printed, "first" | "rest">, across: number): Settable {
  const said = rest.map(runs), { over, most, steps } = WORDED.first;
  const lines = (s: readonly number[], px: number, from = 0): number => {
    let n = 1, x = from;
    for (const at of s.map((w) => w * px)) {
      if (x > 0 && x + 0.278 * px + at > across) (n++, (x = 0));
      x += (x > 0 ? 0.278 * px : 0) + at;
    }
    return n;
  };
  const opens = first.split(/([+\u00d7]?\d+)/).reduce((n, part, i) => n + BOLD(part) * (i % 2 === 0 ? 1 : 1.62), 0);
  return {
    lines: rest.length,
    opens: first !== "",
    at: (px, shown) => {
      // In the 64ths of a px a browser lays out in.
      const now = said.slice(0, shown), high = Math.floor(1.1 * px * 64) / 64, tall = (s: readonly (readonly number[])[]): number => s.reduce((n, one) => n + lines(one, px) * high, 0);
      if (now.some((s) => s.some((w) => w * px > across))) return null;
      if (first === "") return { px, first: px, broken: false, tall: Math.ceil(tall(now) - WORDS_PAST_FIT) };
      const big = steps.map((step) => Math.min(most, px * over) * step).find((n) => opens * n <= across);
      if (big === undefined) return null;
      const on = /^[a-z]/.test(rest[0] ?? "") && shown > 0 && lines(now[0]!, px, opens * big) === 1;
      const top = Math.max(high, (/\d/.test(first) ? 1.62 : 1) * 0.95 * big);
      return { px, first: big, broken: !on, tall: Math.ceil(top + tall(now.slice(on ? 1 : 0)) - WORDS_PAST_FIT) };
    },
  };
}

/** A card on a face of this size, as the shell shares its height out (Card.tsx `shareFace`), on the level its row's words begin on. `past`: how far its words stand past the face's foot, in px. */
export function shared(c: Printed, size: Size, short?: "first" | "sentences", level: (own: Asks | null) => number = () => 0, asked = 0) {
  const { w, h } = size, pad = padOf(w), room = h - 2 * pad - barOf(c.title, c.rarity, size) - 2 * (w < 136 ? 2 : 3);
  const words = wordsOn(c, w - 2 * pad), at = shareFace(words, h, room, pictureMost(w, h), Math.max(asked, readsAt({ title: c.title }, w, h)?.words ?? 11), short, level);
  return { ...at, past: Math.round((words.at(at.px, at.lines)?.tall ?? 0) + at.high - room) };
}
