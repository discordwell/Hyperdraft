// How heavy a blow is felt to be. One number for all that answers it: how far back it is drawn and how long it holds, how
// far it throws the one it hits, the sea it throws up, the picture that moves with it, its sound.

const ramp = (x: number, from: number, to: number): number => Math.min(1, Math.max(0, (x - from) / (to - from)));

/** From here on it is a heavy one, and all there is moves with it. */
export const HEAVY = 0.5;

/** 0, a tap, to 1: `n` health taken of the `left` there was, of `most` in all. */
export function heftOf(n: number, left: number, most: number): number {
  if (n <= 0) return 0;
  // A great part of a small foe is still a tap where the number is small.
  const said = ramp(n, 2, 12);
  return Math.max(ramp(n, 8, 48), said * ramp(n / Math.max(1, most), 0.05, 0.35), said * ramp(n / Math.max(1, left), 0.3, 0.9));
}

/** How long both hold as it lands, in ms. */
export const holdOf = (heft: number): number => 30 + 130 * heft;
/** How much longer than a light one it is drawn back for, in ms. */
export const drawnOf = (heft: number): number => 120 * heft;
