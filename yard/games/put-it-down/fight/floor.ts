// The floor: squares counted along the rows, from the top left.

export const WIDE = 8;
export const DEEP = 5;
export type Square = number;
export type Way = readonly [dx: number, dy: number];
export const WAYS: readonly Way[] = [[-1, 0], [0, -1], [0, 1], [1, 0]];
export const FLOOR: readonly Square[] = Array.from({ length: WIDE * DEEP }, (_, s) => s);

export const col = (s: Square): number => s % WIDE;
export const row = (s: Square): number => Math.floor(s / WIDE);
/** The square that far off, or null past the walls. */
export const to = (s: Square, dx: number, dy: number): Square | null => {
  const [x, y] = [col(s) + dx, row(s) + dy];
  return x < 0 || y < 0 || x >= WIDE || y >= DEEP ? null : y * WIDE + x;
};
export const far = (a: Square, b: Square): number => Math.abs(col(a) - col(b)) + Math.abs(row(a) - row(b));
/** The way from `a` to `b` where they stand in one line, or null. */
export const wayTo = (a: Square, b: Square): Way | null => (a !== b && (col(a) === col(b) || row(a) === row(b)) ? [Math.sign(col(b) - col(a)), Math.sign(row(b) - row(a))] : null);

/** The squares that can be walked to and the steps to each, the nearest first; the one it starts from is not among them. */
export function walk(from: Square, most: number, free: (s: Square) => boolean): ReadonlyMap<Square, number> {
  const steps = new Map<Square, number>([[from, 0]]);
  for (const [s, n] of steps) if (n < most) for (const [x, y] of WAYS) {
    const next = to(s, x, y);
    if (next !== null && !steps.has(next) && free(next)) steps.set(next, n + 1);
  }
  steps.delete(from);
  return steps;
}
