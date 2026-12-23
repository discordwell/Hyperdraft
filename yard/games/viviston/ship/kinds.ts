// What can grow on her. Each kind is modelled in the frame of its place: f towards the bow, n out of her skin, s across.
import { LAYER } from './field.ts';
import type { Frame, Opt, V3 } from './sculpt.ts';
import { Sculpt, add, cross, inFrame, lerp, mix, mul, sub, unit } from './sculpt.ts';
import type { Origin } from './part.ts';
import { THINGS } from './things.ts';
import { tools } from './tools.ts';

export type Grow = {
  readonly S: Sculpt; readonly F: Frame; readonly r: () => number;
  /** 0, 1, 2: further grown */
  readonly level: number;
  /** a place in the part's frame */
  readonly p: (f: number, n: number, s: number) => V3;
  /** a direction in it */
  readonly d: (f: number, n: number, s: number) => V3;
  /** a place hanging from one: `down` metres of the world below it */
  readonly hang: (a: V3, down: number) => V3;
  readonly z: number;
  /** how far she has come, 0..1 */
  readonly g: number;
  /** the bone of her skull lies bare */
  readonly skull: boolean;
  /** a place on her own outline: dx along her from here, phi round from her back, r of the way out */
  readonly on: (dx: number, phi: number, r?: number) => V3;
  /** how far round she is here */
  readonly phi: number;
  /** it sits in one of the bays of the cage, not on her skin */
  readonly bay: boolean;
};
type Kind = { readonly origin: Origin; readonly about: string; readonly where: readonly [number, number, readonly number[]]; readonly mass: number; readonly grow: (g: Grow) => void;
  /** in a bay of the cage it reaches out this way: through the frames (missing), up from her back, or down past her keel */
  readonly out?: 'up' | 'down' };

const TAU = Math.PI * 2;

/** Roots: the flesh that holds a part, running out along her skin so that it seems to have come from inside. */
function roots(g: Grow, n: number, reach: number, thick: number, o: Opt = {}): void {
  if (g.bay) return;
  const { S, r, z } = g;
  for (let i = 0; i < n; i++) {
    const a = ((i + r() * 0.6) / n) * TAU, stretch = 1 + 0.7 * Math.abs(Math.cos(a)), R = reach * stretch * (0.75 + 0.5 * r()), c = Math.cos(a), s = Math.sin(a), w = thick * (0.7 + 0.5 * r());
    S.tube([g.p(c * 0.12, 0.3 * reach, s * 0.12), g.p(c * R * 0.42, 0.13 * reach, s * R * 0.42), g.p(c * R * 0.8, -0.0, s * R * 0.72 + 0.05 * c), g.p(c * R * 1.15, -0.1, s * R)], [w * z, w * 0.8 * z, w * 0.5 * z, 0.014], { k: 0.16 * z, is: i % 3 === 1 ? 'tendon' : 'skin', own: 0.7, fine: 3, ...o });
  }
}
/** A mound the part stands on. */
const mound = (g: Grow, a: number, h: number, b: number, o: Opt = {}) => g.S.sac(g.p(0, 0, 0), g.F.f, g.F.n, a * g.z, h * g.z, b * g.z, { k: 0.34 * g.z, own: 0.5, ...o });
/** Flesh that climbs a piece of metal: fingers along it and round it. */
function swallow(g: Grow, from: V3, to: V3, rad: number, n: number, thick = 0.06): void {
  const { S, r, z } = g, ax = unit(sub(to, from)), e = unit(cross(ax, Math.abs(ax[1]) < 0.8 ? [0, 1, 0] : [0, 0, 1])), h = cross(ax, e);
  for (let i = 0; i < n; i++) {
    const a0 = ((i + r() * 0.7) / n) * TAU, tw = (r() - 0.5) * 1.6, L = 0.45 + 0.55 * r(), P: V3[] = [];
    for (let j = 0; j <= 4; j++) { const t = j / 4, a = a0 + tw * t; P.push(add(mix(from, to, t * L), add(mul(e, Math.cos(a) * rad * (1.12 - 0.14 * t)), mul(h, Math.sin(a) * rad * (1.12 - 0.14 * t))))); }
    S.tube(P, [thick * 1.6 * z, thick * 1.2 * z, thick * z, thick * 0.7 * z, 0.014], { k: 0.09, is: i % 2 ? 'tendon' : 'raw', fine: 3 });
  }
}
/** A hooked nail or tooth. */
const nail = (g: Grow, a: V3, b: V3, c: V3, w: number, o: Opt = {}) => g.S.tube([a, b, c], [w, w * 0.72, 0.012], { is: 'horn', k: 0.035, fine: 5, tip: true, ...o });
/** Something nearly a hand: a narrow palm, four long fingers with too much knuckle, and one that stands off. */
function hand(g: Pick<Grow, 'S' | 'r'>, w: V3, dir: V3, back: V3, size: number, u: number): void {
  const { S, r } = g, D = unit(dir), N = unit(sub(back, mul(D, back[0] * D[0] + back[1] * D[1] + back[2] * D[2]))), A = cross(D, N);
  const at = (d: number, n: number, a: number): V3 => add(w, add(mul(D, d * size), add(mul(N, n * size), mul(A, a * size))));
  S.palm = at(0.42, -0.05, 0);
  S.sac(at(0.24, 0.01, 0), D, N, 0.34 * size, 0.1 * size, 0.2 * size, { k: 0.12 * size, u0: u, u1: u });
  for (let i = 0; i < 4; i++) {
    const a = (i - 1.5) * 0.115, L = [0.86, 1.08, 1.02, 0.78][i]!, sp = (i - 1.5) * 0.2 + (r() - 0.5) * 0.08, cu = 0.12 + 0.26 * r();
    S.tube([at(0.02, 0.05, a * 0.5), at(0.3, 0.075, a), at(0.47, 0.08, a * 1.2)], [0.04, 0.07, 0.06].map((v) => v * size), { k: 0.06 * size, u0: u, u1: u, fine: 3 });
    S.thread([at(0.3, 0.07, a), at(0.44, 0.08, a * 1.15), at(0.42 + L * 0.2, 0.1 + cu * 0.05, a + sp * 0.32), at(0.42 + L * 0.4, 0.09 - cu * 0.05, a + sp * 0.6), at(0.42 + L * 0.56, 0.02 - cu * 0.28, a + sp * 0.78), at(0.42 + L * 0.72, -0.06 - cu * 0.55, a + sp * 0.9), at(0.42 + L * 0.95, -0.24 - cu * 1.0, a + sp)], [0.05, 0.064, 0.042, 0.056, 0.037, 0.046, 0.01].map((v) => v * size), { u0: u, u1: 1, fine: 4, sides: 8 });
  }
  S.tube([at(0.04, 0, -0.08), at(0.2, -0.04, -0.25)], [0.07 * size, 0.07 * size], { k: 0.07 * size, u0: u, u1: u, fine: 3 });
  S.thread([at(0.12, -0.02, -0.17), at(0.24, -0.05, -0.31), at(0.4, -0.1, -0.42), at(0.52, -0.16, -0.46), at(0.7, -0.3, -0.42)], [0.06 * size, 0.062 * size, 0.043 * size, 0.054 * size, 0.01 * size], { u0: u, u1: 1, fine: 4, sides: 8 });
}

/** One of her arms, hanging from o: thin and slack while she is gentle, bent and corded when she is not. */
function limb(S: Sculpt, r: () => number, o: V3, s: number, L: number, g: number, thin = 0.075): void {
  const j = () => r() - 0.5, bend = Math.min(1, Math.max(0, (g - 0.1) / 0.75)), w = lerp(thin, thin * 2.1, g) * L;
  const e = add(o, [lerp(-0.42, -1.3 - 0.5 * r(), bend) * L, lerp(-0.92, -0.75 - 0.4 * r(), bend) * L, lerp(0.14, 0.7, bend) * s * L]);
  const h = add(e, [lerp(0.02, 1.7 + 0.5 * j(), bend) * L, lerp(-0.86, -0.8 + 0.5 * j(), bend) * L, lerp(0.02, 0.25, bend) * s * L]), m1 = add(mix(o, e, 0.5), [lerp(-0.02, 0.1, bend) * L, 0.1 * L * bend, 0.05 * s]), m2 = add(mix(e, h, 0.5), [lerp(-0.14, -0.05, bend) * L, lerp(0, 0.12, bend) * L, 0]);
  S.tube([add(o, [0.12, 0.12, 0]), m1, e, m2, h], [w * 2.7, w * 1.25, w * 1.12, w * 1.05, Math.max(0.05, w * 0.72)], { k: 0.26, u0: 0, u1: 0.6, fine: 6, ring: 0.006, rings: 2.6 });
  for (const d of [0.55, -0.55]) S.tube([add(o, [d, 0.1, 0]), add(mix(o, m1, 0.3), [d * 0.35, 0, 0]), mix(o, m1, 0.75)], [w * 1.1, w * 0.9, w * 0.5], { k: 0.16, fine: 3, own: 0.5 });
  S.thread([mix(o, m1, 0.4), add(m1, [w * 1.0, 0, w * 0.7 * s]), add(e, [w * 0.8, 0.03, w * 0.9 * s]), add(m2, [w * 0.8, 0.05, w * 0.7 * s]), h], [w * 0.3, w * 0.42, w * 0.36, w * 0.34, w * 0.2], { is: 'tendon', u0: 0.1, u1: 0.6, fine: 5 });
  hand({ S, r }, h, add(sub(h, m2), [0.35 * L, -0.15 * L, 0]), [0.55, 0.8, 0.25 * s], lerp(0.6, 0.72, g) * L, 0.6);
  if (bend > 0.4) { const back = add(o, [-1.1 * L, 0.2, 0.05 * s]); S.sheet(12, 9, (u, v) => { const a = mix(mix(o, m1, u), mix(m1, e, u), u), b = mix(o, back, u); return add(mix(a, b, v), [0, (-0.35 * Math.sin(v * Math.PI) + 0.5 * v * (1 - u)) * u * L * 0.6, 0]); }, { is: 'wet', light: 0.42, free: (u, v) => 0.4 * u * Math.sin(v * Math.PI) }); }
}

export const MODELS: Record<string, Kind> = {
  container: { origin: 'cargo', about: 'a cargo container held in a grip of its own', where: [0.3, 0.75, [0, 1, -1, 2]], mass: 0.15, grow: (g) => {
    mound(g, 0.5, 0.2, 0.3); roots(g, 5, 0.6, 0.09);
    for (const f of [-0.55, 0.05, 0.6]) for (const s of [1, -1]) g.S.tube([g.p(f, 0, 0.1 * s), g.p(f + 0.03, 0.12, 0.36 * s), g.p(f, 0.42, 0.44 * s), g.p(f - 0.05, 0.7, 0.3 * s), g.p(f - 0.08, 0.74, 0.1 * s)], [0.1 * g.z, 0.085 * g.z, 0.065 * g.z, 0.05 * g.z, 0.014], { k: 0.1, is: 'tendon', fine: 4 });
  } },
  rib: { origin: 'grown', about: 'a great rib that closes round her side', where: [0.22, 0.78, [0.35, -0.35]], out: 'up', mass: 0.35, grow: (g) => {
    const { S, z } = g, L = 1 + 0.18 * g.level; mound(g, 0.5, 0.2, 0.34); roots(g, 5, 0.6, 0.1);
    for (let i = 0; i < 2 + (g.level > 0 ? 1 : 0); i++) { const f = 0.34 - i * 0.42, q = L * (1 - 0.14 * i);
      for (const s of [1, -1]) S.tube([g.p(f, -0.05, 0.05 * s), g.p(f - 0.08, 0.42 * q, 0.35 * s * q), g.p(f - 0.26, 0.55 * q, 0.95 * s * q), g.p(f - 0.42, 0.1, 1.5 * s * q), g.p(f - 0.36, -0.62 * q, 1.78 * s * q)], [0.17 * z, 0.14 * z, 0.11 * z, 0.08 * z, 0.014], { is: 'bone', flat: 1.3, blade: g.d(0, 1, 0), k: 0.14, ring: 0.008, rings: 2.6, fine: 6, tip: true }); }
  } },
  arm: { origin: 'grown', about: 'a long arm that ends in a hand', where: [0.2, 0.75, [1.45, -1.45, 1.6, -1.6]], out: 'down', mass: 0.1, grow: (g) => {
    const side = g.F.o[2] >= 0 ? 1 : -1; mound(g, 0.36, 0.2, 0.3);
    limb(g.S, g.r, g.p(0, 0.02, 0), side, (0.86 + 0.13 * g.level) * g.z, g.g, 0.075 + 0.02 * g.level);
  } },
  claw: { origin: 'grown', about: 'a hooked claw on a short thick limb', where: [0.05, 0.55, [1.2, -1.2, 1.7, -1.7, 0.7, -0.7]], mass: 0.4, grow: (g) => {
    const { S, z } = g, L = 1 + 0.22 * g.level; mound(g, 0.5, 0.36, 0.42); roots(g, 6, 0.75, 0.13);
    S.tube([g.p(-0.1, 0.1, 0), g.p(-0.15, 0.55, 0), g.p(0.2, 0.95 * L, 0)], [0.28 * z, 0.23 * z, 0.21 * z], { k: 0.2, u1: 0.2, ring: 0.012, rings: 3 });
    const k = g.p(0.2, 0.95 * L, 0); S.sac(k, g.F.f, g.F.n, 0.27 * z, 0.23 * z, 0.23 * z, { k: 0.12, u0: 0.2 });
    for (let i = 0; i < 2 + g.level; i++) { const s = (i - (1 + g.level) / 2) * 0.24, q = 1 - 0.18 * Math.abs(s) * 3; S.tube([g.p(0.18, 0.95 * L, s * 0.7), g.p(0.62 * L, 1.28 * L * q, s * 1.2), g.p(1.18 * L, 1.18 * L * q, s * 1.35), g.p(1.55 * L, 0.72 * L, s * 1.1), g.p(1.52 * L, 0.38 * L, s)], [0.15 * z, 0.135 * z, 0.1 * z, 0.055 * z, 0.01], { is: 'horn', k: 0.07, flat: 1.3, blade: g.F.s, u0: 0.25, u1: 0.55, fine: 7, tip: true }); }
    for (const s of [0.2, -0.2]) S.tube([g.p(-0.25, 0.3, s), g.p(-0.1, 0.8, s * 1.1), g.p(0.3, 1.18 * L, s), g.p(0.7 * L, 1.36 * L, s * 0.5)], [0.07 * z, 0.05 * z, 0.045 * z, 0.018], { is: 'tendon', k: 0.07, u1: 0.3 });
  } },
  maw: { origin: 'grown', about: 'a round mouth, ring in ring of teeth', where: [0.02, 0.5, [2, 1.6, -1.6, 1, -1]], mass: 0.5, grow: (g) => {
    const { S, z, r } = g, R = 0.62 + 0.07 * g.level; mound(g, 0.85, 0.3, 0.7); roots(g, 9, 1.0, 0.13);
    const ax = unit(g.d(0.55, 1, 0)), c = add(g.F.o, mul(ax, 0.62 * z)), e = unit(cross(ax, g.F.s)), h = cross(ax, e), on = (a: number, q: number, y: number): V3 => add(c, add(mul(add(mul(e, Math.cos(a)), mul(h, Math.sin(a))), q * z), mul(ax, y * z)));
    S.tube([g.F.o, add(g.F.o, mul(ax, 0.3 * z)), c], [0.72 * z, 0.62 * z, (R + 0.06) * z], { k: 0.3, ring: 0.02, rings: 3.4, fine: 4 });
    S.ring(add(c, mul(ax, -0.02 * z)), ax, g.F.s, R * z, 0.125 * z, { k: 0.07, fold: 0.03 * z, folds: 15 });
    S.sac(add(c, mul(ax, 0.05 * z)), ax, g.F.s, 0.72 * z, (R - 0.07) * z, (R - 0.07) * z, { is: 'wet', layer: LAYER.CUT, k: 0.07 });
    for (let ring = 0; ring < 3; ring++) { const m = [14, 11, 8][ring]!; for (let i = 0; i < m; i++) { const a = ((i + ring * 0.5 + (r() - 0.5) * 0.35) / m) * TAU, q = R - 0.02 - ring * 0.1, y = 0.02 - ring * 0.2, l = [0.44, 0.33, 0.25][ring]! * (0.75 + 0.5 * r()) * (1 + 0.12 * g.level);
      nail(g, on(a, q + 0.03, y - 0.08), on(a, q - l * 0.12, y + l * 0.62), on(a, q - l * 0.72, y + l * (ring ? 0.7 : 1.0)), 0.075 * z, { layer: LAYER.INNER, u0: 0.1 }); } }
    S.sac(add(c, mul(ax, -0.58 * z)), ax, g.F.s, 0.1 * z, 0.16 * z, 0.16 * z, { is: 'wet', glow: 0.45, layer: LAYER.INNER, k: 0.14 });
  } },
  eye: { origin: 'grown', about: 'a wet dark eye with a slit of light', where: [0.03, 0.8, [0.6, -0.6, 1, -1, 1.4, -1.4]], mass: 0.2, grow: (g) => {
    const { S, z } = g, R = 0.36 + 0.05 * g.level; mound(g, 0.62, 0.2, 0.5); roots(g, 7, 0.62, 0.08);
    const c = g.p(0.02, 0.17, 0), top = g.p(0.02, 0.17 + R * 0.97, 0);
    S.sac(c, g.F.n, g.F.f, R * z, R * 1.12 * z, R * z, { is: 'wet', k: 0.02, layer: LAYER.INNER, own: 0.99, ink: 1 });
    S.tube([g.p(-R * 0.5, 0.17 + R * 0.87, 0), top, g.p(0.04 + R * 0.5, 0.17 + R * 0.87, 0)], [0.012, 0.042 * z, 0.012], { is: 'wet', k: 0.01, layer: LAYER.INNER, glow: 0.8, ink: 0.4, fine: 4 });
    // lids, fold on fold
    for (const s of [1, -1]) for (let i = 0; i < 3; i++) { const q = R * (0.86 + 0.27 * i), y = 0.17 + R * (0.52 - 0.3 * i); S.tube([g.p(-R * 1.25 - 0.12 * i, 0.12 - 0.03 * i, 0), g.p(-R * 0.72, y, q * 0.72 * s), g.p(0.02, y + 0.03, q * s), g.p(R * 0.8, y, q * 0.7 * s), g.p(R * 1.3 + 0.12 * i, 0.12 - 0.03 * i, 0)], [0.03, 0.085, 0.095 - 0.012 * i, 0.08, 0.03].map((v) => v * z), { k: 0.05, layer: LAYER.INNER, fine: 5, is: i === 0 ? 'raw' : 'skin' }); }
  } },
  gland: { origin: 'grown', about: 'a cluster of sacs, full and faintly lit', where: [0.15, 0.85, [1.7, -1.7, 2, 0.5, -0.5]], mass: 0.4, grow: (g) => {
    const { S, z, r } = g, n = 7 + 3 * g.level; mound(g, 0.62, 0.32, 0.5, { is: 'wet' }); roots(g, 6, 0.75, 0.1);
    for (let i = 0; i < n; i++) { const a = i * 2.4, q = Math.sqrt((i + 0.4) / n) * 0.52, w = (0.26 - 0.13 * (i / n)) * (0.8 + 0.4 * r()), c = g.p(Math.cos(a) * q * 1.25, 0.36 - 0.3 * q * q + 0.1 * r(), Math.sin(a) * q);
      S.sac(c, g.F.n, g.F.f, w * 1.2 * z, w * z, w * z, { is: i % 3 ? 'wet' : 'skin', glow: 0.28 + 0.35 * r(), k: 0.055, u0: 0.25 }); }
    for (let i = 0; i < 4; i++) { const a = r() * TAU; S.tube([g.p(Math.cos(a) * 0.7, -0.02, Math.sin(a) * 0.6), g.p(Math.cos(a) * 0.4, 0.34, Math.sin(a) * 0.36), g.p(Math.cos(a + 0.8) * 0.1, 0.55, Math.sin(a + 0.8) * 0.1)], [0.05 * z, 0.035 * z, 0.014], { k: 0.05, is: 'tendon' }); }
  } },
  plate: { origin: 'grown', about: 'scutes of bone, leaf over leaf', where: [0.05, 0.85, [0.25, -0.25, 1.7, -1.7, 2]], mass: 0.3, grow: (g) => {
    const { S, z, r } = g, n = 7 + 2 * g.level; mound(g, 0.66, 0.24, 0.46); roots(g, 5, 0.6, 0.08);
    for (let i = 0; i < n; i++) { // from the under ones out: each a keeled leaf with a point
      const t = i / (n - 1), a = 0.5 + i * 2.4, q = 0.42 * (1 - t) ** 0.7, X = unit(g.d(-1 + 0.5 * Math.cos(a) * (1 - t), 0.32 + 0.12 * r(), 0.75 * Math.sin(a) * (1 - 0.5 * t))), c = g.p(0.18 + Math.cos(a) * q * 0.9, 0.16 + 0.24 * t, Math.sin(a) * q), Y = unit(add(g.F.n, mul(X, -(g.F.n[0] * X[0] + g.F.n[1] * X[1] + g.F.n[2] * X[2])))), w = (0.4 + 0.1 * r()) * z;
      S.sac(c, X, Y, w, 0.07 * z, w * 0.56, { is: 'bone', k: 0.022, own: 0.95, layer: LAYER.INNER });
      S.tube([add(c, mul(X, -w * 0.7)), add(c, mul(Y, 0.05 * z)), add(c, add(mul(X, w * 0.8), mul(Y, 0.03 * z))), add(c, add(mul(X, w * 1.45), mul(Y, 0.08 * z)))], [0.03 * z, 0.05 * z, 0.05 * z, 0.01], { is: 'horn', k: 0.07, layer: LAYER.INNER, fine: 4, tip: true });
    }
  } },
  spine: { origin: 'grown', about: 'horns, ringed and raked back', where: [0.15, 0.95, [0, 0.2, -0.2]], out: 'up', mass: 0.3, grow: (g) => {
    const { S, z, r } = g, n = 3 + g.level; mound(g, 0.62, 0.3, 0.36); roots(g, 7, 0.75, 0.1);
    for (let i = 0; i < n; i++) {
      const f = 0.34 - i * 0.34, h = [1.0, 0.72, 0.5, 0.86, 0.6][i]! * (0.95 + 0.15 * r()) * (1 + 0.1 * g.level), s = [0.1, -0.16, 0.2, -0.05, 0.24][i]!, w = 0.2 * Math.sqrt(h);
      S.tube([g.p(f + 0.05, -0.05, s * 0.4), g.p(f + 0.12, 0.42 * h, s), g.p(f - 0.12 * h, 0.95 * h, s * 1.7), g.p(f - 0.72 * h, 1.28 * h, s * 2.1), g.p(f - 1.5 * h, 1.22 * h, s * 1.9)], [w * 1.25 * z, w * z, w * 0.78 * z, w * 0.48 * z, 0.008], { is: 'horn', k: 0.13, u1: 0.05, fine: 7, ring: 0.016 * z, rings: 5.5 / z, tip: true });
      S.tube([g.p(f + 0.3, -0.05, s * 0.4 + 0.12), g.p(f + 0.2, 0.16, s * 0.6 + 0.16), g.p(f + 0.02, 0.34 * h, s + 0.1)], [0.1 * z, 0.08 * z, 0.02], { k: 0.12, fine: 3 });
    }
    for (let i = 0; i < 4; i++) { const f = 0.7 - i * 0.42, h = 0.18 + 0.2 * r(), s = (r() - 0.5) * 0.7; nail(g, g.p(f, 0.02, s), g.p(f - 0.06, h * 0.7, s), g.p(f - 0.25, h * 1.3, s * 1.1), 0.075 * z, { k: 0.1 }); }
  } },
  lung: { origin: 'grown', about: 'a ribbed sac that swells and falls', where: [0.2, 0.75, [0.7, -0.7, 1.2, -1.2, 1.7, -1.7]], mass: 0.55, grow: (g) => {
    const { S, z } = g, L = 1 + 0.15 * g.level; mound(g, 1.0, 0.34, 0.5); roots(g, 6, 0.8, 0.09);
    for (const s of [0.3, -0.3]) { S.sac(g.p(-0.12, 0.3, s), g.F.f, g.F.n, 0.92 * L * z, 0.42 * z, 0.35 * z, { is: 'wet', k: 0.1, glow: 0.12, u0: 0.12 }); }
    for (let i = 0; i < 6; i++) { const f = 0.6 - i * 0.28, h = 0.75 * Math.sqrt(Math.max(0.1, 1 - ((f + 0.12) / (1.02 * L)) ** 2)); S.tube([g.p(f + 0.05, 0.0, -0.66), g.p(f, h * 0.72, -0.5), g.p(f - 0.03, h * 1.0, -0.2), g.p(f - 0.03, h * 0.9, 0), g.p(f - 0.03, h * 1.0, 0.2), g.p(f, h * 0.72, 0.5), g.p(f + 0.05, 0.0, 0.66)], [0.06, 0.05, 0.045, 0.045, 0.045, 0.05, 0.06].map((v) => v * z), { is: 'tendon', k: 0.07, fine: 4, u0: 0.1 }); }
    S.tube([g.p(0.7, 0.26, 0), g.p(1.05, 0.36, 0), g.p(1.4, 0.05, 0), g.p(1.6, -0.12, 0)], [0.17 * z, 0.13 * z, 0.13 * z, 0.09 * z], { k: 0.12, ring: 0.02 * z, rings: 5, fine: 7 });
  } },
  sail: { origin: 'grown', about: 'a fan of skin on long rods', where: [0.3, 0.9, [0, 0.45, -0.45, 1, -1]], out: 'up', mass: 0.25, grow: (g) => {
    const { S, z } = g, n = 6 + g.level, H = 2.0 + 0.35 * g.level; mound(g, 0.55, 0.32, 0.34); roots(g, 6, 0.75, 0.11);
    const rods: V3[][] = [];
    for (let i = 0; i < n; i++) { const t = i / (n - 1), a = lerp(0.42, -1.12, t), h = H * (0.72 + 0.34 * Math.sin(t * 2.6 + 0.35)); rods.push([g.p(0.24 - 0.5 * t, 0.05, 0), g.p(0.24 - 0.5 * t + Math.sin(a) * h * 0.42, 0.1 + Math.cos(a) * h * 0.5, 0.05), g.p(0.15 - 0.5 * t + Math.sin(a - 0.16) * h, Math.cos(a - 0.16) * h, 0.0)]); }
    rods.forEach((q) => S.tube(q, [0.1 * z, 0.05 * z, 0.012], { is: 'tendon', k: 0.12, u1: 0.35, fine: 7, tip: true }));
    const at = (q: V3[], v: number): V3 => { const a = mix(q[0]!, q[1]!, v), b = mix(q[1]!, q[2]!, v); return add(mix(a, b, v), mul(sub(q[1]!, mix(q[0]!, q[2]!, 0.5)), v * (1 - v) * 1.0)); };
    S.sheet((n - 1) * 6, 16, (u, v) => { const f = u * (n - 1), i = Math.min(n - 2, Math.floor(f)), w = f - i, V = 0.03 + v * (0.95 - 0.2 * Math.sin(w * Math.PI)), c = mix(at(rods[i]!, V), at(rods[i + 1]!, V), w); return add(c, mul(g.F.s, 0.09 * z * Math.sin(w * Math.PI) * v)); }, { is: 'wet', free: (_u, v) => 0.35 * v });
  } },
  gun: { origin: 'taken', about: 'twin guns cut from a warship, half swallowed', where: [0.05, 0.6, [0, 0.55, -0.55, 1, -1]], mass: 0.4, grow: (g) => {
    const { S, z, r } = g, L = 1.0 + 0.18 * g.level, y = 0.46; mound(g, 0.68, 0.24, 0.46); roots(g, 7, 0.8, 0.11);
    const X = unit(g.d(1, 0.1, 0)), Y = unit(g.d(-0.1, 1, 0)), b = g.p(-0.18, y, 0), at = (d: number, n = 0, s = 0): V3 => add(b, add(mul(X, d * z), add(mul(Y, n * z), mul(g.F.s, s * z))));
    // the ring it turned on, the house, its hatches and sights
    S.barrel(g.p(-0.18, 0.2, 0), g.F.n, 0.1 * z, 0.5 * z, 0.47 * z, { round: 0.02 * z, groove: 0.02 * z, grooves: 9 / z });
    S.slab(at(0), X, Y, 0.42 * z, 0.2 * z, 0.36 * z, 0.035 * z, -0.3, -0.24);
    S.slab(at(-0.16, 0.16), X, Y, 0.2 * z, 0.09 * z, 0.2 * z, 0.02 * z, -0.2, 0);
    S.slab(at(-0.42, -0.02), X, Y, 0.13 * z, 0.13 * z, 0.24 * z, 0.02 * z);
    for (const s of [0.37, -0.37]) S.slab(at(-0.06, -0.02, s), X, Y, 0.24 * z, 0.13 * z, 0.045 * z, 0.015 * z, -0.2, 0);
    S.barrel(at(0.1, 0.24, 0.12), X, 0.12 * z, 0.05 * z, 0.05 * z);
    for (const s of g.level > 1 ? [0.2, 0, -0.2] : [0.17, -0.17]) { const e = s === 0 ? 0.12 : 0;
      S.slab(at(0.4, e, s), X, Y, 0.14 * z, 0.12 * z, 0.11 * z, 0.02 * z, -0.25, -0.25);
      S.barrel(at(0.66, e, s), X, 0.26 * z, 0.092 * z, 0.084 * z, { groove: 0.014 * z, grooves: 7 / z });
      S.barrel(at(0.75 + 0.5 * L, e, s), X, 0.62 * L * z, 0.07 * z, 0.058 * z);
      S.barrel(at(0.72 + 1.06 * L, e, s), X, 0.12 * z, 0.085 * z, 0.088 * z, { round: 0.015 * z });
      S.barrel(at(0.82 + 1.06 * L, e, s), X, 0.14 * z, 0.045 * z, 0.05 * z, { layer: LAYER.METALCUT, k: 0.008 }); }
    // she has hold of it: cords drawn up over the house from every side
    for (let i = 0; i < 9; i++) { const a = 0.5 + (i / 9) * TAU * 0.86 + 0.2 * r(), c = Math.cos(a), s = Math.sin(a), w = 0.75 + 0.5 * r(); if (c > 0.75) continue; S.tube([g.p(-0.18 + c * 0.86, -0.02, s * 0.66), g.p(-0.18 + c * 0.62, 0.2, s * 0.53), g.p(-0.16 + c * 0.46, y + 0.02, s * 0.42), g.p(-0.14 + c * 0.26, y + 0.21, s * 0.27), g.p(-0.1 + c * 0.05 + 0.2 * r(), y + 0.27, s * 0.08)], [0.13, 0.095, 0.07, 0.045, 0.014].map((v) => v * z * w), { k: 0.12, is: i % 2 ? 'tendon' : 'skin', fine: 4 }); }
  } },
  battery: { origin: 'taken', about: 'launch tubes that stand in her like organ pipes', where: [0.12, 0.75, [0.45, -0.45, 0, 1, -1]], mass: 0.45, grow: (g) => {
    const { S, z, r } = g, n = 5 + g.level; mound(g, 0.95, 0.34, 0.5); roots(g, 8, 0.95, 0.12);
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1) - 0.5, H = (1.3 - 1.2 * Math.abs(t + 0.1)) * (0.9 + 0.3 * r()), s = (i % 2 ? 0.15 : -0.13), X = unit(g.d(1.0 - 0.45 * t, 1, s * 0.6)), o = g.p(-1.35 * t, 0.12, s), w = 0.145 * (1 - 0.25 * Math.abs(t)), at = (d: number) => add(o, mul(X, d * z));
      S.barrel(at(0.42 * H), X, 0.62 * H * z, w * z, w * z, { round: 0.015 * z, groove: 0.018 * z, grooves: 3.1 / z });
      S.barrel(at(0.98 * H), X, 0.09 * z, (w + 0.035) * z, (w + 0.05) * z, { round: 0.02 * z });
      S.barrel(at(1.08 * H), X, 0.36 * z, (w - 0.05) * z, (w - 0.04) * z, { layer: LAYER.METALCUT, k: 0.01 });
      S.sac(at(1.08 * H - 0.3), X, g.F.s, 0.1 * z, (w - 0.06) * z, (w - 0.06) * z, { layer: LAYER.INNER, is: 'wet', glow: 0.45, k: 0.01 });
      for (let k = 0; k < 3; k++) { const a = k * 2.1 + i, e = unit(cross(X, g.F.s)), v = add(mul(e, Math.cos(a)), mul(g.F.s, Math.sin(a))); S.tube([add(at(-0.1), mul(v, 0.36 * z)), add(at(0.22 * H), mul(v, (w + 0.07) * z)), add(at(0.5 * H), mul(add(v, mul(g.F.s, 0.5)), (w + 0.02) * z)), add(at((0.62 + 0.2 * r()) * H), mul(add(v, mul(g.F.s, 0.9)), (w - 0.02) * z))], [0.13 * z, 0.085 * z, 0.055 * z, 0.014], { k: 0.13, is: k === 1 ? 'raw' : k ? 'tendon' : 'skin', fine: 4 }); }
    }
  } },
  engine: { origin: 'grown', about: 'a soft nozzle that pushes', where: [0.72, 0.97, [1, -1, 1.5, -1.5, 0.4, -0.4, 2]], mass: 0.45, grow: (g) => {
    const { S, z } = g, L = 1 + 0.15 * g.level, y = 0.42; mound(g, 0.9, 0.42, 0.5); roots(g, 6, 0.85, 0.13);
    S.tube([g.p(0.7, 0.05, 0), g.p(0.25, y, 0), g.p(-0.4, y + 0.06, 0), g.p(-1.0 * L, y + 0.14, 0), g.p(-1.4 * L, y + 0.2, 0)], [0.2 * z, 0.36 * z, 0.36 * z, 0.29 * z, 0.45 * z], { k: 0.2, ring: 0.03 * z, rings: 2.6 / z, fine: 7 });
    const a = g.p(-1.05 * L, y + 0.15, 0), b = g.p(-1.62 * L, y + 0.24, 0), X = unit(sub(b, a));
    S.tube([a, b], [0.14 * z, 0.46 * z], { is: 'wet', layer: LAYER.CUT, k: 0.05, glow: 0.3 }); S.sac(a, X, g.F.n, 0.14 * z, 0.19 * z, 0.19 * z, { is: 'wet', glow: 1, layer: LAYER.INNER, k: 0.06 });
    for (let i = 0; i < 9; i++) { const t = (i / 9) * TAU, c = Math.cos(t), s = Math.sin(t); S.tube([g.p(0.1, y + c * 0.35, s * 0.35), g.p(-0.6 * L, y + 0.08 + c * 0.36, s * 0.36), g.p(-1.2 * L, y + 0.17 + c * 0.4, s * 0.4), g.p(-1.6 * L, y + 0.23 + c * 0.53, s * 0.53)], [0.03 * z, 0.045 * z, 0.045 * z, 0.014], { is: i % 2 ? 'tendon' : 'bone', k: 0.06, fine: 4 }); }
  } },
  mast: { origin: 'grown', about: 'a thin mast of bone that listens', where: [0.08, 0.7, [0, 0.15, -0.15]], out: 'up', mass: 0.15, grow: (g) => {
    const { S, z, r } = g, H = 2.5 + 0.5 * g.level; mound(g, 0.36, 0.34, 0.3); roots(g, 7, 0.75, 0.1);
    S.tube([g.p(0, 0, 0), g.p(0.03, H * 0.35, 0.02), g.p(-0.05, H * 0.7, 0), g.p(-0.22, H, 0)], [0.17 * z, 0.09 * z, 0.06 * z, 0.014], { is: 'bone', k: 0.18, u1: 0.12, ring: 0.012 * z, rings: 3.4, fine: 6, tip: true });
    for (let i = 0; i < 3 + g.level; i++) { const y = H * (0.42 + i * 0.16), w = 0.62 * (1 - i * 0.17); for (const s of [1, -1]) { const e = g.p(-0.12 - 0.1 * i, y + 0.22, w * s); S.tube([g.p(-0.02 * i, y, 0), g.p(-0.04, y + 0.03, w * 0.55 * s), e], [0.06 * z, 0.05 * z, 0.03 * z], { is: 'bone', k: 0.06, u0: 0.05, u1: 0.15, tip: true }); S.sac(e, g.F.n, g.F.f, 0.07 * z, 0.045 * z, 0.045 * z, { is: 'wet', glow: 0.8, k: 0.03, u0: 0.15 }); S.thread([e, g.p(-0.45 - 0.1 * i, y * 0.6, w * 0.6 * s), g.p(-0.62 + 0.3 * r(), 0.0, 0.12 * s)], [0.012, 0.007, 0.02], { is: 'tendon', u0: 0.15, u1: 0.0 }); } }
  } },
  nerve: { origin: 'grown', about: 'cords of light laid along her', where: [0.2, 0.8, [0.8, -0.8, 0.3, -0.3, 1.3, -1.3]], mass: 0.15, grow: (g) => {
    const { S, z, r } = g; mound(g, 0.45, 0.2, 0.3);
    for (let i = 0; i < 5 + 2 * g.level; i++) { const s0 = (r() - 0.5) * 0.3, s1 = (r() - 0.5) * 1.3, d = i % 2 ? 1 : -1, L = 0.9 + 0.6 * r(); S.tube([g.p(0, 0.2, s0), g.p(0.45 * d * L, 0.17, lerp(s0, s1, 0.6)), g.p(1.05 * d * L, 0.09, s1), g.p(1.5 * d * L, -0.08, s1 * 1.2)], [0.085 * z, 0.065 * z, 0.055 * z, 0.014], { is: 'wet', glow: 0.75, k: 0.045, fine: 5, ring: 0.006, rings: 4, tip: true }); }
    for (const [f, s, w] of [[0, 0, 0.2], [0.5, 0.18, 0.12], [-0.5, -0.16, 0.13]] as const) S.sac(g.p(f, 0.22, s), g.F.f, g.F.n, w * 1.35 * z, w * z, w * z, { is: 'wet', glow: 0.55, k: 0.07 });
  } },
  tendril: { origin: 'grown', about: 'a tendril that ends in something nearly a hand', where: [0.1, 0.85, [1.6, -1.6, 2, 1.2, -1.2]], out: 'down', mass: 0.25, grow: (g) => {
    const { S, z, r } = g, L = 1 + 0.25 * g.level; mound(g, 0.42, 0.34, 0.36); roots(g, 6, 0.65, 0.1);
    const a = g.p(0, 0, 0), b = g.hang(g.p(-0.3, 0.6 * L, 0), 0.25 * z), c = g.hang(g.p(-1.1 * L, 0.95 * L, 0.1), 0.75 * z * L), d = g.hang(g.p(-1.7 * L, 0.75 * L, 0), 1.25 * z * L), e = g.hang(g.p(-2.1 * L, 0.85 * L, 0.05), 1.3 * z * L);
    S.tube([a, b, c, d, e], [0.2 * z, 0.125 * z, 0.085 * z, 0.065 * z, 0.06 * z], { k: 0.18, u1: 0.72, fine: 7, ring: 0.008 * z, rings: 5 });
    S.tube([add(a, g.d(0.15 * z, 0.1 * z, 0)), add(b, g.d(0.1 * z, 0.07 * z, 0)), add(c, g.d(0, 0.08 * z, 0)), d], [0.04 * z, 0.035 * z, 0.03 * z, 0.014], { k: 0.05, is: 'tendon', u1: 0.6, fine: 7 });
    hand(g, e, sub(e, d), add(g.F.n, [0, 1, 0]), 0.62 * z, 0.72); void r;
  } },
};

/** A kind that has a drawing among the single things: that one stands for all of its kind. */
const like = (what: string, origin: Origin, about: string, where: Kind['where'], mass: number): Kind => ({ origin, about, where, mass, ...(THINGS[what]!.up ? { out: 'up' as const } : {}), grow: (g) => THINGS[what]!.draw?.(tools(g), g) });
const SIDE = [0.9, -0.9, 0.5, -0.5, 1.4, -1.4], BACK = [0, 0.2, -0.2, 0.4, -0.4];
Object.assign(MODELS, {
  tongue: like('whip', 'grown', 'a long wet lash', [0.05, 0.8, SIDE], 0.2), fan: like('ticklishBit', 'grown', 'a tuft of feelers that flinch', [0.1, 0.85, SIDE], 0.2),
  jaw: like('milkTeeth', 'grown', 'a gum with a row of teeth', [0.05, 0.7, SIDE], 0.3), heart: like('badBlood', 'grown', 'a dark heart with its veins on the outside', [0.25, 0.7, SIDE], 0.35),
  lamp: like('readingLamp', 'taken', 'a hard white lamp on a bent arm', [0.05, 0.8, BACK], 0.2), cable: like('dogLead', 'taken', 'a long black chain', [0.1, 0.8, [1.5, -1.5, 1.2, -1.2]], 0.15), hook: like('coatHooks', 'taken', 'a rail of hooks', [0.1, 0.85, SIDE], 0.2),
  horn: like('bootScraper', 'taken', 'a ram with an edge on it', [0.02, 0.4, SIDE], 0.35), furnace: like('teaUrn', 'taken', 'a boiler with a tap', [0.3, 0.85, SIDE], 0.4), clamp: like('coldHands', 'taken', 'a pair of steel grabs', [0.1, 0.8, [1.4, -1.4, 1.0, -1.0]], 0.3),
  net: like('bagOfBolts', 'taken', 'a hopper full of scrap', [0.2, 0.85, SIDE], 0.35), bell: like('dinnerGong', 'taken', 'a bronze gong with a dent in it', [0.1, 0.8, SIDE], 0.25),
} satisfies Record<string, Kind>);

export type { Kind };
export { hand, limb, mound, nail, roots, swallow, TAU, inFrame };
