// The visible size of a blow. Every source of damage uses this one scale so a scratch and a crushing hit read
// differently at a glance, while a hit of six remains the useful middle size.

export type BlowKind = "scratch" | "hit" | "heavy" | "crushing";

export type BlowStep = {
  readonly kind: BlowKind;
  readonly damage: number;
  readonly felled: boolean;
  /** The shell's optional force, also used by its number and star. */
  readonly force: number;
  /** How far the struck train is thrown at scale one. */
  readonly throw: number;
  /** Scratch damage nudges a figure without cutting it to its hurt drawing. */
  readonly nudge: boolean;
  /** Radius of the shell's contact star at scale one. */
  readonly size: number;
};

const clamp = (n: number, lo = 0, hi = 1): number => Math.max(lo, Math.min(hi, n));

/** The shell's punch is quiet through a normal hit, then rises in three clear steps. */
const forceOf = (n: number): number => (n <= 6 ? 0 : n < 15 ? (0.1 * (n - 6)) / 8 : n < 30 ? 0.3 + (0.15 * (n - 15)) / 14 : clamp(0.6 + (0.4 * (n - 30)) / 30));

const throwOf = (n: number): number => {
  if (n <= 0) return 0;
  const root = Math.sqrt(n);
  if (n <= 9) return 14 * root / 3;
  if (n <= 25) return 14 + 6 * (root - 3);
  return n <= 60 ? 26 + (14 * (root - 5)) / (Math.sqrt(60) - 5) : 40 + 5 * (root - Math.sqrt(60));
};

const sizeOf = (n: number, felled: boolean): number => {
  const step = felled ? Math.max(6, n < 15 ? 15 : n < 30 ? 30 : n) : n;
  return step <= 5 ? 18 + 2 * step : step < 15 ? 30 + 1.25 * (step - 6) : step < 30 ? 42 + 1.3 * (step - 15) : 60 + Math.min(30, step - 30);
};

/** Convert damage and felling to the one visible step used by cards, carriages and foes. */
export function blowOf(damage: number, felled = false): BlowStep {
  const n = Math.max(0, Math.round(damage));
  const base: BlowKind = n >= 30 ? "crushing" : n >= 15 ? "heavy" : n >= 6 ? "hit" : "scratch";
  const kind: BlowKind = !felled ? base : base === "scratch" ? "hit" : base === "hit" ? "heavy" : "crushing";
  const force = felled ? Math.max(forceOf(n), n < 6 ? 0.1 : n < 15 ? 0.3 : n < 30 ? 0.6 : 1) : forceOf(n);
  return {
    kind,
    damage: n,
    felled,
    force,
    // The spring throw reads as about 14 px at nine damage, 26 at twenty-five and 40 at sixty on the full train.
    throw: throwOf(n) * (felled ? 1.15 : 1),
    nudge: kind === "scratch" && !felled,
    size: sizeOf(n, felled),
  };
}
