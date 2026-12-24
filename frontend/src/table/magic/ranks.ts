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

/** One that stays at home while others fight: how wide it is, in its own widths, and its place in the whole row. */
export interface Stays { wide: number; at: number }
/** Where it stands: beside the lanes, so many widths away from them, at the back or in a second line before it. */
export interface Spot { side: 'left' | 'right'; line: 0 | 1; off: number }
export interface Row { stays: readonly Stays[]; out: readonly number[]; all: number }

/**
 * For a fight nobody lays the table out again: who fights steps out of the row into a lane where it stood, and the others make
 * room to the left and to the right of the lanes. `attack`, `guard`: both rows; `out` are the places in it of those who fight. The
 * attackers' row parts where they stood; the other parts so that both take least room, and stays so while its blockers go out.
 */
export function standAside(attack: Row, guard: Row, lines: 1 | 2): { attack: Spot[]; guard: Spot[]; left: number; right: number } {
  const middle = attack.out.length ? attack.out.reduce((a, b) => a + b, 0) / attack.out.length : attack.all / 2;
  const before = attack.stays.filter((s) => s.at < middle).length, after = attack.stays.length - before;
  const costs = (cut: number) => Math.max(before, cut) + Math.max(after, guard.all - cut) + Math.abs(cut - guard.all / 2) / 1000;
  const cut = Array.from({ length: guard.all + 1 }, (_, i) => i).reduce((best, i) => (costs(i) < costs(best) - 1e-9 ? i : best), 0);
  const wide = { left: 0, right: 0 };
  const stand = (row: Row, parts: number): Spot[] => {
    const spots = new Map<Stays, Spot>();
    for (const side of ['left', 'right'] as const) {
      const long = [0, 0], own = row.stays.filter((s) => (s.at < parts) === (side === 'left')).sort((a, b) => (side === 'left' ? b.at - a.at : a.at - b.at));
      for (const s of own) {
        const line = lines === 2 && long[1] < long[0] - 1e-9 ? 1 : 0;
        spots.set(s, { side, line, off: long[line] });
        long[line] += s.wide;
      }
      wide[side] = Math.max(wide[side], ...long);
    }
    return row.stays.map((s) => spots.get(s)!);
  };
  return { attack: stand(attack, middle), guard: stand(guard, cut), ...wide };
}
