// The plates under a row of figures, by the signs that are written on them. Where a plate's signs do not fit beside one
// another the plates give one another room, then the signs move closer, and then more rows of them open below, for which the hand
// begins lower. The health's own line stands where it is whatever is written under it: a foe's lay on the picture's frame as
// a second row of signs lifted it (2026-12-23).

import type { PlateModel, Rect } from "../../../packages/shell/src/game.ts";

/** A sign's width on a plate, with its number: the shell's (ui/plate/PlateParts.tsx `ChipFace`) at the size it has on this page, with no room at its left (book/sheet.ts), and each figure as wide as a 4, the widest. */
export const signWide = (c: PlateModel["statuses"][number]): number => 31 + (c.shown === "none" ? 0 : 2 + 13.7 * (String(c.n).length + (c.shown === "adds" ? 1 : 0)));

/** The narrowest a plate reads at, and what is left between two. */
export const PLATE_LEAST = 132, GAP = 10;
/** What a plate leaves bare round what is on it, both sides. */
const PAD = 6;

/** How far a plate may stand from its place under its beast before its signs go into a further row: one reads by it whose it is. */
export const STRAYS = 40;

/** A plate where the row has it, and how wide its signs are. */
export type Stands = { readonly plate: Rect; readonly signs: readonly number[] };
export type Signs = { /** How many rows of them the fullest plate has. */ readonly rows: number; /** What is left between two, px. */ readonly apart: number };

/** How many rows signs take on a plate so wide. */
export function rowsOf(signs: readonly number[], wide: number, apart: number): number {
  let rows = 1, at = 0;
  for (const w of signs) [rows, at] = at > 0 && at + w > wide - PAD ? [rows + 1, w + apart] : [rows, at + w + apart];
  return rows;
}
/** The narrowest plate they stand on in so many rows. */
function leastFor(signs: readonly number[], rows: number, apart: number): number {
  const runs = signs.flatMap((_, i) => signs.slice(i).map((_, k) => signs.slice(i, i + k + 1).reduce((n, w) => n + w, apart * k)));
  return Math.max(PLATE_LEAST, Math.ceil(PAD + Math.min(...runs.filter((w) => rowsOf(signs, w + PAD, apart) <= rows), Number.POSITIVE_INFINITY)));
}

/** The plates of a row, left to right, between `from` and `to`. */
export function platesOf(row: readonly Stands[], from: number, to: number): Signs & { readonly plates: readonly Rect[] } {
  const ways = [1, 2, 3, 4].flatMap((rows) => [4, 0].map((apart) => {
    const least = row.map((s) => (s.signs.length === 0 ? PLATE_LEAST : leastFor(s.signs, rows, apart)));
    // From the right each gets thinner under its own beast first, and only then gives way to the left; and none past the row's start.
    const plates = row.reduceRight<Rect[]>((right, { plate: p }, i) => {
      const end = right.length === 0 ? to : right[0]!.x - GAP, mid = p.x + p.w / 2, w = Math.round(Math.max(least[i]!, Math.min(p.w, (end - mid) * 2)));
      return [{ ...p, x: Math.round(Math.min(mid - w / 2, end - w)), w }, ...right];
    }, []);
    for (let i = 0, at = from; i < plates.length; i++) {
      plates[i] = { ...plates[i]!, x: Math.max(at, plates[i]!.x) };
      at = plates[i]!.x + plates[i]!.w + GAP;
    }
    const last = plates.at(-1);
    return { rows: Math.max(1, ...plates.map((p, i) => rowsOf(row[i]!.signs, p.w, apart))), apart, plates, fits: last === undefined || last.x + last.w <= to, own: plates.every(({ x, w }, i) => Math.abs(x + w / 2 - row[i]!.plate.x - row[i]!.plate.w / 2) <= STRAYS) };
  }));
  return ways.find((w) => w.fits && w.own) ?? ways.find((w) => w.fits) ?? ways.at(-1)!;
}
