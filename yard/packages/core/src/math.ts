// The only file in core allowed to divide or round. Game math is integer
// math: percentages are basis points (10000 = 100%), rounded down once.
// test/determinism.test.ts fails on `/`, Math.floor and float literals anywhere
// else in core/src.

/** Basis points: 10000 is 100%. */
export type Bps = number;

/** Integer division rounded toward negative infinity. Exact for safe integers. */
export function idiv(a: number, b: number): number {
  if (b === 0) throw new Error("idiv by zero");
  return Math.floor(a / b);
}

/** Integer division rounded up. */
export function idivCeil(a: number, b: number): number {
  return -idiv(-a, b);
}

/** `x` times a percentage in basis points, rounded down. */
export function mulBps(x: number, bps: Bps): number {
  return idiv(x * bps, 10000);
}

/** `x` times a percentage in basis points, rounded up (rule 137's "rounded up"). */
export function mulBpsCeil(x: number, bps: Bps): number {
  return idivCeil(x * bps, 10000);
}

/** `x` so many times over, in whole ones, rounded down: `times` may be a half (content `EconomyField` goldTimes). A ten-thousandth is its finest. */
export function timesWhole(x: number, times: number): number {
  return idiv(x * Math.round(times * 10000), 10000);
}

/** A place in a picture (content.ts Mark) from basis points of its width: 2000 is a fifth of the way in. Not game math. */
export function markAt(bps: Bps): number {
  return bps / 10000;
}

/** Halfway between two whole numbers: exact in floating point, and only ever compared (new-run.ts: when a run's map showed a boss). */
export function midway(a: number, b: number): number {
  return (a + b) / 2;
}

export function clamp(x: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, x));
}
