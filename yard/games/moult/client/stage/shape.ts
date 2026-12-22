// How one picture is bent: a handful of numbers, all shares of the figure's own height, that the painters turn into a
// moved mesh (paint.ts) or a CSS transform (flat.ts). Forward is the way the figure faces.

export type Shape = {
  /** Moved: forward, and up off the ground. */
  x: number; y: number;
  /** Stretched about its feet. */
  sx: number; sy: number;
  /** Turned about its feet (radians, forward), or about the middle of its body with `about` 1. */
  rot: number; about: number;
  /** The upper part goes forward with the feet planted; the belly goes back as the head goes forward. */
  lean: number; bend: number;
  /** The front of it stretched forward, and lifted (a neck, a claw, a pair of horns). */
  reach: number; rear: number;
  /** The chest filled. */
  breath: number;
  /** A shiver through it. */
  shake: number;
  /** Down into the ground, cut off at the line it stands on. */
  sink: number;
};

export const REST: Readonly<Shape> = { x: 0, y: 0, sx: 1, sy: 1, rot: 0, about: 0, lean: 0, bend: 0, reach: 0, rear: 0, breath: 0, shake: 0, sink: 0 };
const KEYS = Object.keys(REST) as (keyof Shape)[];

export type Bent = Partial<Shape>;
export const shape = (b: Bent = {}): Shape => ({ ...REST, ...b });
/** Between two shapes, `k` of the way (past 1: overshot). */
export function mix(a: Bent, b: Bent, k: number): Shape {
  const out = { ...REST };
  for (const key of KEYS) {
    const p = a[key] ?? REST[key], q = b[key] ?? REST[key];
    out[key] = p + (q - p) * k;
  }
  return out;
}
/** One shape on top of another. */
export function add(to: Shape, b: Bent, k = 1): Shape {
  for (const key of KEYS) {
    const v = b[key];
    if (v === undefined) continue;
    if (key === "sx" || key === "sy") to[key] *= 1 + (v - 1) * k;
    else to[key] += v * k;
  }
  return to;
}

// ---- time -----------------------------------------------------------------------------------------------------------

export const clamp = (x: number, lo = 0, hi = 1): number => (x < lo ? lo : x > hi ? hi : x);
/** How far `t` is from `a` to `b`, 0 to 1. */
export const part = (t: number, a: number, b: number): number => (b <= a ? (t >= b ? 1 : 0) : clamp((t - a) / (b - a)));
export const ease = {
  /** Slow off, slow in. */
  both: (k: number): number => k * k * (3 - 2 * k),
  out: (k: number): number => 1 - (1 - k) ** 3,
  /** A thing let go: nothing, nothing, all of it. */
  hurl: (k: number): number => k ** 3.2,
  in: (k: number): number => k * k,
  /** Out past the end and back to it. */
  over: (k: number): number => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2,
};
/** A knocked thing settling: 1 at once, swinging past 0 `swings` times and still at k = 1. */
export const settle = (k: number, swings = 1.5): number => (k >= 1 ? 0 : (1 - k) ** 2 * Math.cos(k * Math.PI * swings));

/** The same numbers for the same blow, so a held clock draws the same picture twice. */
export function dice(seed: number): () => number {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const seedOf = (words: string): number => [...words].reduce((n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) >>> 0, 7);
