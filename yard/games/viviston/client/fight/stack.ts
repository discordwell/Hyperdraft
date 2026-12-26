// Several of her containers that are one, as a hand has them: each is seen, and two straps hold them together, so that one
// glance says how many there are (asked for so, 2026-12-25).

import { box } from "./foes.ts";

/** How many stand in each row, the upper ones first. */
export function rowsOf(n: number): readonly number[] {
  if (n <= 2) return [n];
  const rows = n <= 8 ? 2 : Math.ceil(n / 5), each = Math.floor(n / rows), more = n % rows;
  return Array.from({ length: rows }, (_, i) => each + (i >= rows - more ? 1 : 0));
}
/** The middles of all of them, in widths and heights of one: the upper row lies at 0, the others under it. */
export const inStack = (n: number): readonly (readonly [x: number, y: number])[] => rowsOf(n).flatMap((of, y) => Array.from({ length: of }, (_, i) => [i - (of - 1) / 2, y] as const));
/** How many times as wide and as high as one of them all of it is. */
export const stackSize = (n: number): { readonly wide: number; readonly high: number } => { const rows = rowsOf(n); return { wide: Math.max(...rows), high: rows.length }; };

const STRAP = "#e27f93", UNDER = "#8c3a55";
/** About the middle of its upper row, one of them `wide` by `high`. */
export function stack(g: CanvasRenderingContext2D, paints: readonly (string | null)[], wide: number, high: number): void {
  const n = paints.length, all = stackSize(n), top = -high / 2, foot = top + all.high * high;
  for (const [i, [x, y]] of inStack(n).entries()) { g.save(); g.translate(x * wide, y * high); box(g, paints[i] ?? null, 0.97 * wide, 0.96 * high); g.restore(); }
  // The upper row may be shorter: a strap goes over what there is.
  const reach = (rowsOf(n)[0]! * wide) / 2;
  for (const side of [-1, 1]) for (const [color, width] of [[UNDER, 0.1], [STRAP, 0.065]] as const) {
    const x = side * 0.62 * reach; g.beginPath(); g.moveTo(x, top - 0.05 * high); g.lineTo(x, foot + 0.05 * high); g.lineCap = "round"; g.lineWidth = width * wide; g.strokeStyle = color; g.stroke();
  }
}
