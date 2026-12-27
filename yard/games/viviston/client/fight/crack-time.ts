// When a blow that runs up a chain of hands is at each of them (crack.ts).

/** Milliseconds: from hand to hand on average, all of a long one, and until the last hand has flown over. The last step is so much of the first. */
const STEP = 130, MOST = 1500, LAST = 0.35;
export const FLIES = 190;
/** When it is at each of so many hands, the first at 0. `most`: all of it is over by then. */
export function passes(n: number, most = MOST): readonly number[] {
  if (n < 2) return n === 1 ? [0] : [];
  const q = LAST ** (1 / Math.max(1, n - 2)), steps = Array.from({ length: n - 1 }, (_, i) => q ** i), k = Math.min(most, STEP * (n - 1)) / steps.reduce((a, b) => a + b, 0); let at = 0;
  return [0, ...steps.map((s) => (at += s * k))];
}
/** How long all of it takes before the blow is there. */
export const lasts = (n: number): number => (n === 0 ? 0 : passes(n).at(-1)! + FLIES);
