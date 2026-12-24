// How a card's words stand on a face of any size, reckoned with no page to measure them on: the shell's own share of a
// face's height (Card.tsx `shareFace`) over the widths of the letters (type.ts). The hand reads by it how wide a card with
// much to say comes up (hand.tsx), and the tests that no face loses a word (test/face-room.test.tsx).

import type { Rarity } from "../../../packages/core/src/index.ts";
import type { Settable } from "../../../packages/shell/src/ui/card/Card.tsx";
import { WORDED, WORDS_PAST_FIT, padOf, pictureMost, shareFace } from "../../../packages/shell/src/ui/card/Card.tsx";
import { textParts } from "../../../packages/shell/src/ui/card/keywords.ts";
import type { NameStep } from "../../../packages/shell/src/ui/card/name.ts";
import { NAME_INK, NAME_LINE, lineNameSteps } from "../../../packages/shell/src/ui/card/name.ts";
import { rarityCornerRoom } from "../../../packages/shell/src/ui/card/rarity.tsx";
import { compileTerms } from "../../../packages/wiki/src/registry.ts";
import { terms } from "../wiki/terms.ts";
import type { Reads } from "./skin.tsx";
import { readsAt } from "./skin.tsx";
import { TRACK, ems, firstEms } from "./type.ts";

const TERMS = compileTerms(terms);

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
function runs(sentence: string): readonly number[] {
  const out = [0];
  for (const p of textParts(sentence, TERMS)) {
    if (p.t === "glyph") continue;
    const wide = p.t === "keyword" && TERMS.byId.get(p.keyword.term ?? "")?.learned === true ? "strong" : "words";
    p.text.split(" ").forEach((w, i) => (i === 0 ? (out[out.length - 1]! += ems(w, wide)) : out.push(ems(w, wide))));
  }
  return out;
}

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

/** A card on a face of this size, as the shell shares its height out (Card.tsx `shareFace`), its letters at `reads`. `past`: how far its words stand past the face's foot, in px. */
export function shared(c: Printed, size: Size, short?: "first" | "sentences", reads: Reads = readsAt(size.w, size.h)) {
  const { w, h } = size, pad = padOf(w), narrow = w < 136, bar = Math.max(narrow ? 22 : 26, (NAME_LINE + 2 * NAME_INK) * titleOn(c, size, reads).px);
  const room = h - 2 * pad - bar - 2 * (narrow ? 2 : 3), words = wordsOn(c, w - 2 * pad, reads.first / reads.words);
  const at = shareFace(words, h, room, pictureMost(w, h), reads.words, short, true);
  return { ...at, past: Math.round((words.at(at.px, at.lines)?.tall ?? 0) + at.high - room) };
}
