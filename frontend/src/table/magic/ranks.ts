import type { CSSProperties } from 'react';

const linesAt = (wide: readonly number[], room: number): number => {
  let lines = 1, used = 0;
  for (const w of wide) { if (used > 0 && used + w > room + 1e-6) { lines += 1; used = 0; } used += w; }
  return lines;
};

/** How wide the widest line is when things of these widths stand, in order, in at most so many lines. */
export function widest(wide: readonly number[], lines: number): number {
  const sums = wide.flatMap((_, i) => wide.slice(i).map((__, j) => wide.slice(i, i + j + 1).reduce((a, b) => a + b, 0)));
  const least = Math.max(1, ...wide);
  return [least, ...sums.filter((s) => s > least).sort((a, b) => a - b)].find((room) => linesAt(wide, room) <= lines) ?? least;
}

/** A crowd stands in one, two or three lines, whichever leaves each of it largest: `magic.css` picks by these. */
export const ranks = (wide: readonly number[]): CSSProperties =>
  ({ '--n1': widest(wide, 1), '--n2': widest(wide, 2), '--n3': widest(wide, 3) }) as CSSProperties;
