// How words lie in a balloon: broken into lines so that the middle ones are the longest, as a letterer has them. The
// widths come from the letters themselves (letters.py), so nothing here needs a page.

import WIDTHS from "./letters.json" with { type: "json" };

/** The size of the letters on a page, and from line to line in shares of it. */
export const LETTER = 31, LINE = 1.02;
/** From the middle of a line to where its capitals stand, in shares of the size. */
export const SINK = 0.33;
const wide = WIDTHS as Readonly<Record<string, number>>;

/** How one bit of a line is stressed. */
export type Stress = "" | "slope" | "heavy";
export type Bit = { readonly text: string; readonly stress: Stress };
type Word = { readonly bits: readonly Bit[]; readonly w: number };

const width = (text: string, stress: Stress): number => { let w = 0; for (const c of text) w += wide[c] ?? 500; return (w / 1000) * (stress === "heavy" ? 1.05 : 1); };
const SPACE = width(" ", "");

/** Its words, each with its stress: `a *b* **c**`. They are written in capitals. */
function wordsOf(text: string): readonly Word[] {
  const words: Word[] = [];
  let stress: Stress = "", bits: Bit[] = [], had = "";
  const bit = (): void => { if (had !== "") bits.push({ text: had, stress }); had = ""; };
  const word = (): void => { bit(); if (bits.length > 0) words.push({ bits, w: bits.reduce((w, b) => w + width(b.text, b.stress), 0) }); bits = []; };
  for (const part of text.toUpperCase().split(/(\*\*|\*|\s+)/)) {
    if (part === "**" || part === "*") { bit(); const is: Stress = part === "*" ? "slope" : "heavy"; stress = stress === is ? "" : is; }
    else if (/^\s+$/.test(part)) word();
    else had += part;
  }
  word();
  return words;
}

export type Line = { readonly bits: readonly Bit[]; readonly w: number };
/** All numbers in shares of the letters' size. */
export type Set = { readonly lines: readonly Line[]; readonly w: number; readonly h: number };

const joined = (on: readonly Word[]): readonly Bit[] => on.flatMap((x, k) => (k === 0 ? x.bits : [{ text: " ", stress: "" as const }, ...x.bits]));
const roomAt = (i: number, n: number, w: number): number => { const y = ((i + 0.5) / n) * 2 - 1; return w * Math.sqrt(1 - 0.5 * y * y); };
/** The words in `n` lines no longer than `w` in the middle, or null. */
function broken(words: readonly Word[], n: number, w: number): readonly Line[] | null {
  const lines: Line[] = [];
  let i = 0;
  for (let l = 0; l < n && i < words.length; l++) {
    const room = roomAt(l, n, w), on: Word[] = [];
    let has = 0;
    while (i < words.length && (on.length === 0 || has + SPACE + words[i]!.w <= room)) { has += (on.length === 0 ? 0 : SPACE) + words[i]!.w; on.push(words[i++]!); }
    if (has > room) return null;
    lines.push({ w: has, bits: joined(on) });
  }
  return i < words.length || lines.length < n ? null : lines;
}
/** The narrowest they go in `n` lines. */
function narrowest(words: readonly Word[], n: number): Set | null {
  let best: readonly Line[] | null = null;
  const all = words.reduce((w, x) => w + x.w + SPACE, 0), least = Math.max(...words.map((x) => x.w));
  // The more room, the fewer lines they fill: so the widths are tried from the narrow end.
  for (let w = Math.max(least, all / n); w < all * 1.6 && best === null; w *= 1.012) best = broken(words, n, w);
  return best === null ? null : { lines: best, w: Math.max(...best.map((l) => l.w)), h: n * LINE };
}

/** Its words in lines: with `most` the fewest lines that are no longer than that, else the ones that come nearest to `shape` (width to height). */
export function set(text: string, { most, shape = 2.1 }: { readonly most?: number | undefined; readonly shape?: number } = {}): Set {
  const words = wordsOf(text);
  let best: { readonly it: Set; readonly bad: number } | null = null;
  for (let n = 1; n <= Math.min(14, words.length); n++) {
    const it = narrowest(words, n);
    if (it === null) continue;
    if (most !== undefined && it.w <= most) return it;
    const off = Math.abs(Math.log((it.w + 1.4) / (it.h + 0.9) / shape)), last = it.lines.at(-1)!.w / it.w;
    // One short word alone on the last line looks like a mistake.
    const bad = off + (n > 1 && last < 0.28 ? 0.35 : 0);
    if (best === null || bad < best.bad) best = { it, bad };
  }
  return best?.it ?? { lines: [], w: 0, h: 0 };
}

/** The same for a narrator's box: lines as long as they may be, from the left. */
export function filled(text: string, most: number): Set {
  const lines: Line[] = [];
  let on: Word[] = [], has = 0;
  const line = (): void => { if (on.length > 0) lines.push({ w: has, bits: joined(on) }); on = []; has = 0; };
  for (const x of wordsOf(text)) { if (on.length > 0 && has + SPACE + x.w > most) line(); has += (on.length === 0 ? 0 : SPACE) + x.w; on.push(x); }
  line();
  return { lines, w: Math.max(0, ...lines.map((l) => l.w)), h: lines.length * LINE };
}
