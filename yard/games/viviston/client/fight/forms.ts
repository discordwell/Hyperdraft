// The forms of what is too large for a few straight plates: hammer, press, guillotine, magnet and scoop. Each has something behind, a bent member that carries, a mass that works and plates laid over
// it, and is told by its outline (asked for so, 2026-12-23). Places are those of blows.ts and takes.ts: 0, 0 is what is struck or taken, y points away from the ship.
import type { P, Part, Shape } from "./castings.ts";

/** An outline from the words of a path: M, L, Q and C with places of their own, no steps. A bend is `n` sides. */
const path = (d: string, n = 7): Shape => {
  const pts: P[] = []; let at: P = [0, 0];
  for (const [, how, rest] of d.matchAll(/([MLQC])([^MLQC]*)/g)) {
    const q = (rest as string).trim().split(/[\s,]+/).map(Number), all = q.reduce<P[]>((s, x, i) => (i % 2 === 0 ? [...s, [x, q[i + 1] as number] as const] : s), []), step = how === "Q" ? 2 : how === "C" ? 3 : 1;
    for (let i = 0; i < all.length; i += step) { const to = [at, ...all.slice(i, i + step)] as P[]; if (step === 1) pts.push(to[1] as P); else for (let k = 1; k <= n; k++) { let r = to; while (r.length > 1) r = r.slice(1).map(([x, y], j) => { const [u, v] = r[j] as P; return [u + ((x - u) * k) / n, v + ((y - v) * k) / n] as const; }); pts.push(r[0] as P); } at = to[step] as P; }
  }
  return pts;
};
const round = (r: number, x = 0, y = 0, high = r, n = 26): Shape => Array.from({ length: n }, (_, i): P => { const a = (i / n) * Math.PI * 2; return [x + Math.cos(a) * r, y + Math.sin(a) * high]; });
/** Those sides of it that lie where `is` says: what is ground of it. */
const where = (pts: Shape, is: (x: number, y: number) => boolean): readonly P[] => pts.flatMap(([x, y], i): readonly P[] => { const [u, v] = pts[(i + 1) % pts.length] as P; return is(x, y) && is(u, v) ? [[i, i + 1]] : []; });
/** A rib, so wide, that stands out by `high` where `at` is 0. */
const rib = (at: number, wide: number, high = 1.6): number => high * Math.max(0, 1 - Math.abs(at / wide) ** 4);
type Parts = Readonly<Record<string, Part>>;

/** Lies as it strikes, its pivot at 0: a round head with a flat face and a ball at its back, on a bent haft. No side of it flares or is hollow: so it was read as an axe. */
const HEAD = path("M-129 47 L-64 47 L-58 41 L-58 20 L-63 14 L-66 9 Q-66 2 -62 -4 L-62 -18 Q-64 -28 -76 -33 Q-72 -42 -75 -51 Q-82 -64 -96 -65 Q-111 -64 -118 -51 Q-121 -42 -117 -33 Q-129 -28 -131 -18 L-131 -4 Q-127 2 -127 9 L-130 14 L-135 20 L-135 41");
export const HAMMER = {
  foot: { pts: path("M-13 -6 Q-2 -40 34 -66 L62 -82 L82 -60 L70 -36 Q42 -20 12 14 L-6 12"), holes: [path("M16 -22 Q28 -42 52 -56 L58 -44 Q38 -30 22 -14")], worn: 0.3, bevel: 3.5 },
  haft: { pts: path("M-80 -15 Q-44 -25 -2 -17 Q34 -11 74 -10 L78 12 Q36 13 -2 17 Q-44 14 -80 13"), holes: [path("M-60 -6 Q-42 -11 -22 -8 L-24 6 Q-42 6 -60 5")], bevel: 3.5 },
  heavy: { pts: path("M58 -20 Q70 -40 94 -36 Q120 -26 118 2 Q116 30 92 37 Q72 38 58 20 L66 0"), bevel: 6, relief: (x, y) => rib(Math.hypot(x - 62, y) - 30, 3) + rib(Math.hypot(x - 62, y) - 42, 3) },
  head: { pts: HEAD, keen: where(HEAD, (_x, y) => y > 45), ground: 4, bevel: 6, relief: (_x, y) => rib(y - 20, 3, 1.8) + rib(y + 31, 3, 1.6) },
  cheek: { pts: path("M-112 -13 Q-96 -19 -80 -13 L-74 -4 Q-77 8 -74 20 L-82 27 Q-96 31 -110 27 L-117 18 Q-113 6 -116 -4"), holes: [round(5.5, -96, 6, 5.5, 14)], bevel: 3 },
  hub: { pts: round(22), bevel: 4, relief: (x, y) => rib(Math.hypot(x, y) - 14, 2.6) }, pin: { pts: round(7.5, 0, 0, 7.5, 18), bevel: 2.6 },
} as const satisfies Parts;

/** Two plates in an arch on straight legs with square feet, each on two pistons: drawn for the right side. Nothing of the frame bends inward or ends in a point: so it was read as claws (asked for so, 2026-12-23). */
const JAW = path("M1.7 -60 L1.7 20 L34 27 Q36 12 50 2 L50 -38 Q38 -46 34 -68 L12 -66");
export const PRESS = {
  yoke: { pts: path("M-64 -34 L-64 14 L-56 14 L-56 34 L-102 34 L-102 14 L-94 14 L-94 -40 L-102 -56 Q-84 -88 -52 -104 L-46 -118 L-16 -122 L16 -122 L46 -118 L52 -104 Q84 -88 102 -56 L94 -40 L94 14 L102 14 L102 34 L56 34 L56 14 L64 14 L64 -34 Q58 -66 30 -84 L-30 -84 Q-58 -66 -64 -34"), bevel: 5, relief: (x, y) => (y < -56 ? rib(((Math.atan2(y + 16, Math.abs(x)) * 8) % 3.2 + 3.2) % 3.2 - 1.6, 0.35, 1.4) : 0) },
  crown: { pts: path("M-40 -78 L-46 -96 Q-34 -112 -20 -128 L20 -128 Q34 -112 46 -96 L40 -78 L22 -74 Q0 -88 -22 -74"), bevel: 4 },
  heel: { pts: path("M58 -46 L66 -54 L92 -54 L100 -46 L100 0 L92 8 L66 8 L58 0"), bevel: 4, relief: (_x, y) => rib(y + 32, 2.4) + rib(y + 4, 2.4) },
  jaw: { pts: JAW, keen: where(JAW, (x, y) => x < 2 && y > -70), ground: 7, bevel: 5, relief: (x, y) => (x < 14 ? 1.1 * Math.abs(((y / 9) % 1 + 1) % 1 - 0.5) : rib(x - 22, 2.4) + rib(x - 40, 2.4)) },
  sleeve: { pts: [[-9, 0], [9, 0], [9, 5], [7.5, 6], [7.5, 24], [-7.5, 24], [-7.5, 6], [-9, 5]], body: "turned", bevel: 1.8 }, rod: { pts: [[-4.4, 0], [4.4, 0], [4.4, 60], [-4.4, 60]], length: true, body: "turned", worn: -0.5 },
} as const satisfies Parts;

/** A slab with a slanted edge between two bent horns that hold its guides; what weighs on it stands above it. */
const SLAB = path("M-46 -92 Q-30 -84 0 -84 Q30 -84 46 -92 L46 -2 L42 0 Q-6 -16 -46 -48");
export const FALLS = {
  back: { pts: path("M-40 -190 L40 -190 L36 -176 L-36 -176"), worn: 0.8 },
  post: { pts: path("M44 -200 L56 -210 Q72 -170 69 -110 Q66 -50 71 -14 L73 10 L88 12 L88 32 L36 32 L36 12 L44 10"), bevel: 4, relief: (x, y) => rib(x - 49, 1.6, -1.6) + rib(((y % 46) + 46) % 46 - 23, 2.2, x > 53 ? 1.4 : 0) },
  crown: { pts: path("M-84 -190 Q-72 -214 -44 -220 Q-22 -226 0 -226 Q22 -226 44 -220 Q72 -214 84 -190 L64 -182 Q50 -196 24 -190 L18 -174 L-18 -174 L-24 -190 Q-50 -196 -64 -182"), bevel: 5, relief: (x) => rib(Math.abs(x) - 26, 2.2) },
  slab: { pts: SLAB, keen: where(SLAB, (_x, y) => y > -49).filter(([i]) => (SLAB[i] as P)[0] < 45), ground: 13, bevel: 3 },
  load: { pts: path("M-46 -116 Q-40 -124 -22 -126 L-14 -134 L14 -134 L22 -126 Q40 -124 46 -116 L50 -90 Q26 -80 0 -80 Q-26 -80 -50 -90"), bevel: 5, relief: (x, y) => rib(y + 103, 2.4) + rib(Math.abs(x) - 30, 2.2) },
} as const satisfies Parts;

/** A round one, seen a little from below: a ribbed bell on its yoke, the coil in its mouth, and the pole. */
const BELL: Shape = ((): Shape => { const half: P[] = [[9, -94], [13, -92], [14, -84], [24, -82], [35, -75], [41, -66], [45, -65], [45, -60], [42, -59], [43, -54], [48, -53], [48, -48], [45, -47], [46, -42], [54, -40], [55, -33], [47, -27], [30, -23], [0, -21.5]]; return [...half, ...half.slice(0, -1).toReversed().map(([x, y]) => [-x, y] as const)]; })();
export const MAGNET = {
  bell: { pts: BELL, body: "turned", bevel: 2.4 },
  yoke: { pts: path("M-40 -66 Q-42 -80 -30 -84 Q-14 -96 -8 -104 L8 -104 Q14 -96 30 -84 Q42 -80 40 -66 L30 -64 Q28 -72 20 -75 Q0 -84 -20 -75 Q-28 -72 -30 -64"), bevel: 3 },
  mouth: { pts: round(47, 0, -32, 8.6, 34), bevel: 1.6, worn: 0.7, relief: (x, y) => rib(Math.hypot(x, (y + 32) * 5.4) - 36, 2.4, 1.2) + rib(Math.hypot(x, (y + 32) * 5.4) - 29, 2.4, 1.2) }, pole: { pts: round(22, 0, -31, 4.6, 24), bevel: 1.2, worn: -0.9 },
} as const satisfies Parts;

/** A deep bucket between two cheeks, its lip flat and ground, on a boom with a joint above it. */
const LIP = path("M-50 -52 L-76 -38 Q-90 -4 -74 24 L-54 42 L46 42 L72 24 L84 -12 L70 -17 L58 10 L38 25 L-34 25 Q-56 14 -57 -12 L-40 -40");
export const SCOOP = {
  rail: { pts: [[-3.5, 0], [3.5, 0], [3.5, 90], [-3.5, 90]], length: true, bevel: 2 },
  back: { pts: path("M-46 -46 L-38 -50 L68 -22 L74 -12 L60 14 L40 29 L-36 29 Q-60 16 -61 -12"), worn: 0.9, bevel: 2 },
  boom: { pts: path("M-13 -126 Q0 -138 14 -126 Q18 -110 4 -98 Q-22 -78 -34 -40 L-56 -40 Q-72 -56 -58 -72 Q-32 -92 -13 -126"), holes: [path("M-14 -98 Q-30 -80 -46 -68 Q-50 -58 -44 -54 Q-32 -76 -14 -98")], bevel: 3.5 },
  shell: { pts: LIP, keen: where(LIP, (x, y) => x > 56 && y < 25), ground: 8, bevel: 5, relief: (x, y) => rib((((y > 20 ? x : y) % 26) + 26) % 26 - 13, 2, 1.4) },
  cheek: { pts: path("M-66 -30 L-52 -34 Q-30 -10 8 -4 L62 -2 L56 16 L40 33 L-44 33 L-66 14 Q-74 -8 -66 -30"), bevel: 3, relief: (x, y) => rib(Math.hypot(x + 30, y - 12) - 9, 2.4) + rib(Math.hypot(x - 22, y - 14) - 7, 2.4) },
  knee: { pts: round(12, -52, -50, 12, 20), bevel: 3, relief: (x, y) => rib(Math.hypot(x + 52, y + 50) - 6, 2) }, pin: { pts: round(11, 0, -122, 11, 20), bevel: 3, relief: (x, y) => rib(Math.hypot(x, y + 122) - 5.5, 1.8) },
} as const satisfies Parts;
