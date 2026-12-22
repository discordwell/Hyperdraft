// What can grow on her. Each kind is modelled in the frame of its place: f towards the bow, n out of her skin, s across.
import { LAYER } from './field.ts';
import type { Frame, Opt, V3 } from './sculpt.ts';
import { Sculpt, add, cross, inFrame, lerp, mix, mul, sub, unit } from './sculpt.ts';
import type { Origin } from './index.ts';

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
};
type Kind = { readonly origin: Origin; readonly about: string; readonly where: readonly [number, number, readonly number[]]; readonly mass: number; readonly grow: (g: Grow) => void };

const TAU = Math.PI * 2;

/** Roots: the flesh that holds a part, running out along her skin so that it seems to have come from inside. */
function roots(g: Grow, n: number, reach: number, thick: number, o: Opt = {}): void {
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
const nail = (g: Grow, a: V3, b: V3, c: V3, w: number, o: Opt = {}) => g.S.tube([a, b, c], [w, w * 0.72, 0.012], { is: 'horn', k: 0.035, flat: 1.25, fine: 5, ...o });
/** Something nearly a hand: a palm, four long fingers and one that stands off. */
function hand(g: Grow, w: V3, dir: V3, back: V3, size: number, u: number): void {
  const { S, r } = g, D = unit(dir), N = unit(sub(back, mul(D, back[0] * D[0] + back[1] * D[1] + back[2] * D[2]))), A = cross(D, N);
  const at = (d: number, n: number, a: number): V3 => add(w, add(mul(D, d * size), add(mul(N, n * size), mul(A, a * size))));
  S.sac(at(0.22, 0, 0), D, N, 0.3 * size, 0.1 * size, 0.2 * size, { k: 0.1 * size, u0: u, u1: u });
  for (let i = 0; i < 4; i++) {
    const a = (i - 1.5) * 0.12, L = [0.78, 0.95, 0.9, 0.7][i]!, sp = (i - 1.5) * 0.17 + (r() - 0.5) * 0.06, cu = 0.1 + 0.22 * r();
    S.tube([at(0.12, 0.02, a * 0.7), at(0.4, 0.05, a * 1.1), at(0.4 + L * 0.36, 0.09 + cu * 0.1, a + sp * 0.5), at(0.4 + L * 0.72, 0.02 - cu * 0.35, a + sp * 0.85), at(0.4 + L, -0.16 - cu * 0.8, a + sp)], [0.05 * size, 0.062 * size, 0.045 * size, 0.045 * size, 0.018 * size], { k: 0.05 * size, u0: u, u1: 1, ring: 0.006 * size, rings: 3 / size, fine: 4 });
  }
  S.tube([at(0.08, 0, -0.12), at(0.22, -0.03, -0.34), at(0.46, -0.12, -0.46), at(0.66, -0.24, -0.42)], [0.07 * size, 0.06 * size, 0.045 * size, 0.018 * size], { k: 0.06 * size, u0: u, u1: 1, fine: 4 });
}

export const MODELS: Record<string, Kind> = {
  container: { origin: 'cargo', about: 'a cargo container held in a grip of its own', where: [0.3, 0.75, [0, 1, -1, 2]], mass: 0.15, grow: (g) => {
    mound(g, 0.5, 0.2, 0.3); roots(g, 5, 0.6, 0.09);
    for (const f of [-0.55, 0.05, 0.6]) for (const s of [1, -1]) g.S.tube([g.p(f, 0, 0.1 * s), g.p(f + 0.03, 0.12, 0.36 * s), g.p(f, 0.42, 0.44 * s), g.p(f - 0.05, 0.7, 0.3 * s), g.p(f - 0.08, 0.74, 0.1 * s)], [0.1 * g.z, 0.085 * g.z, 0.065 * g.z, 0.05 * g.z, 0.014], { k: 0.1, is: 'tendon', fine: 4 });
  } },
  rib: { origin: 'grown', about: 'a great rib that closes round her side', where: [0.22, 0.78, [0.35, -0.35]], mass: 0.35, grow: (g) => {
    const { S, z } = g, L = 1 + 0.18 * g.level; mound(g, 0.5, 0.2, 0.34); roots(g, 5, 0.6, 0.1);
    for (let i = 0; i < 2 + (g.level > 0 ? 1 : 0); i++) { const f = 0.34 - i * 0.42, q = L * (1 - 0.14 * i);
      for (const s of [1, -1]) S.tube([g.p(f, -0.05, 0.05 * s), g.p(f - 0.08, 0.42 * q, 0.35 * s * q), g.p(f - 0.26, 0.55 * q, 0.95 * s * q), g.p(f - 0.42, 0.1, 1.5 * s * q), g.p(f - 0.36, -0.62 * q, 1.78 * s * q)], [0.17 * z, 0.14 * z, 0.11 * z, 0.08 * z, 0.014], { is: 'bone', flat: 1.5, blade: g.d(0, 1, 0), k: 0.14, ring: 0.008, rings: 2.6, fine: 6 }); }
  } },
  arm: { origin: 'grown', about: 'a long jointed arm, strong enough to throw a container', where: [0.12, 0.6, [1, -1, 1.4, -1.4]], mass: 0.4, grow: (g) => {
    const { S, z, r } = g, L = 1 + 0.2 * g.level; mound(g, 0.5, 0.34, 0.42); roots(g, 6, 0.75, 0.12);
    const a = g.p(0, 0.1, 0), e = g.hang(g.p(-0.5 * L, 1.05 * L, 0), -0.32 * z), w = g.hang(g.p(0.85 * L, 1.5 * L, 0), 0.75 * z * L), m = mix(a, e, 0.5), q = mix(e, w, 0.45);
    S.tube([a, m, e], [0.24 * z, 0.21 * z, 0.13 * z], { k: 0.2, u0: 0, u1: 0.15 });
    S.sac(add(m, g.d(0.05, 0.02, 0.1)), sub(e, a), g.F.n, 0.42 * z, 0.17 * z, 0.19 * z, { k: 0.12, u0: 0.07 });
    S.sac(e, sub(w, a), g.F.n, 0.16 * z, 0.14 * z, 0.15 * z, { k: 0.1, is: 'bone', u0: 0.15 });
    S.tube([e, q, w], [0.13 * z, 0.15 * z, 0.075 * z], { k: 0.08, u0: 0.15, u1: 0.45, ring: 0.007, rings: 4 });
    for (let i = 0; i < 3; i++) { const o = g.d(0.09 * z * (i - 1), 0.12 * z, 0.08 * z * (r() - 0.5)); S.tube([add(m, mul(o, 1.7)), add(e, mul(o, 1.5)), add(q, mul(o, 1.2)), add(w, mul(o, 0.4))], [0.035 * z, 0.04 * z, 0.032 * z, 0.018 * z], { k: 0.06, is: 'tendon', u0: 0.08, u1: 0.45, fine: 4 }); }
    hand(g, w, sub(w, q), g.F.n, 0.62 * z, 0.45);
  } },
  claw: { origin: 'grown', about: 'a hooked claw on a short thick limb', where: [0.05, 0.55, [1.2, -1.2, 1.7, -1.7, 0.7, -0.7]], mass: 0.4, grow: (g) => {
    const { S, z } = g, L = 1 + 0.22 * g.level; mound(g, 0.5, 0.36, 0.42); roots(g, 6, 0.75, 0.13);
    S.tube([g.p(-0.1, 0.1, 0), g.p(-0.15, 0.55, 0), g.p(0.2, 0.95 * L, 0)], [0.28 * z, 0.23 * z, 0.21 * z], { k: 0.2, u1: 0.2, ring: 0.012, rings: 3 });
    const k = g.p(0.2, 0.95 * L, 0); S.sac(k, g.F.f, g.F.n, 0.27 * z, 0.23 * z, 0.23 * z, { k: 0.12, u0: 0.2 });
    for (let i = 0; i < 2 + g.level; i++) { const s = (i - (1 + g.level) / 2) * 0.24, q = 1 - 0.18 * Math.abs(s) * 3; S.tube([g.p(0.18, 0.95 * L, s * 0.7), g.p(0.62 * L, 1.28 * L * q, s * 1.2), g.p(1.18 * L, 1.18 * L * q, s * 1.35), g.p(1.55 * L, 0.72 * L, s * 1.1), g.p(1.52 * L, 0.38 * L, s)], [0.15 * z, 0.135 * z, 0.1 * z, 0.055 * z, 0.01], { is: 'horn', k: 0.07, flat: 1.55, blade: g.F.s, u0: 0.25, u1: 0.55, fine: 7 }); }
    for (const s of [0.2, -0.2]) S.tube([g.p(-0.25, 0.3, s), g.p(-0.1, 0.8, s * 1.1), g.p(0.3, 1.18 * L, s), g.p(0.7 * L, 1.36 * L, s * 0.5)], [0.07 * z, 0.05 * z, 0.045 * z, 0.018], { is: 'tendon', k: 0.07, u1: 0.3 });
  } },
  maw: { origin: 'grown', about: 'a round mouth, ring in ring of teeth', where: [0.02, 0.5, [2, 1.6, -1.6, 1, -1]], mass: 0.5, grow: (g) => {
    const { S, z, r } = g, R = 0.46 + 0.07 * g.level; mound(g, 0.85, 0.42, 0.75); roots(g, 8, 0.9, 0.13);
    const ax = unit(g.d(0.32, 1, 0)), c = add(g.F.o, mul(ax, 0.36 * z));
    S.tube([g.F.o, c], [0.66 * z, (R + 0.12) * z], { k: 0.26, ring: 0.014, rings: 4, fine: 4 });
    S.ring(c, ax, g.F.s, R * z, 0.12 * z, { k: 0.1, fold: 0.022 * z, folds: 13, is: 'wet', u0: 0.1 });
    S.ring(add(c, mul(ax, -0.09 * z)), ax, g.F.s, (R + 0.17) * z, 0.1 * z, { k: 0.12, fold: 0.018 * z, folds: 9 });
    S.sac(add(c, mul(ax, 0.02 * z)), ax, g.F.s, 0.62 * z, (R - 0.05) * z, (R - 0.05) * z, { is: 'wet', layer: LAYER.CUT, k: 0.08 });
    const e = unit(cross(ax, g.F.s)), h = cross(ax, e);
    for (let ring = 0; ring < 2 + (g.level > 1 ? 1 : 0); ring++) { const m = 13 - ring * 3; for (let i = 0; i < m; i++) { const a = ((i + ring * 0.5 + r() * 0.3) / m) * TAU, o = add(mul(e, Math.cos(a)), mul(h, Math.sin(a))), y = -0.06 - ring * 0.17, q = (R - 0.01 - ring * 0.07) * z, l = (0.27 - ring * 0.04) * (0.8 + 0.45 * r()) * z;
      nail(g, add(c, add(mul(o, q), mul(ax, y * z))), add(c, add(mul(o, q - l * 0.45), mul(ax, y * z + l * 0.42))), add(c, add(mul(o, q - l), mul(ax, y * z + l * 0.3))), 0.052 * z, { layer: LAYER.INNER, u0: 0.1 }); } }
    S.sac(add(c, mul(ax, -0.5 * z)), ax, g.F.s, 0.1 * z, 0.2 * z, 0.2 * z, { is: 'wet', glow: 0.65, layer: LAYER.INNER, k: 0.1 });
  } },
  eye: { origin: 'grown', about: 'a wet dark eye with a slit of light', where: [0.03, 0.8, [0.6, -0.6, 1, -1, 1.4, -1.4]], mass: 0.2, grow: (g) => {
    const { S, z } = g, R = 0.27 + 0.05 * g.level; mound(g, 0.58, 0.26, 0.44); roots(g, 6, 0.55, 0.08);
    const c = g.p(0.05, 0.2, 0);
    for (const [s, q] of [[1, 1], [-1, 1.15]] as const) S.tube([g.p(-0.42, 0.13, 0), g.p(-0.18, 0.36, 0.25 * s * q), g.p(0.14, 0.4, 0.26 * s * q), g.p(0.46, 0.13, 0.02 * s)], [0.04 * z, 0.1 * z, 0.1 * z, 0.035 * z], { k: 0.07, fine: 5, ring: 0.008, rings: 5 });
    S.tube([g.p(-0.5, 0.2, 0.3), g.p(-0.05, 0.42, 0.44), g.p(0.42, 0.2, 0.34)], [0.03 * z, 0.09 * z, 0.03 * z], { k: 0.1 });
    S.sac(c, g.F.n, g.F.f, R * z, R * 1.12 * z, R * z, { is: 'wet', k: 0.03, layer: LAYER.INNER, own: 0.99 });
    S.sac(add(c, g.d(0, R * 0.9 * z, 0)), g.F.n, g.F.f, R * 0.16 * z, R * 0.66 * z, R * 0.13 * z, { is: 'wet', k: 0.02, layer: LAYER.INNER, glow: 1 });
  } },
  gland: { origin: 'grown', about: 'a cluster of sacs, full and faintly lit', where: [0.15, 0.85, [1.7, -1.7, 2, 0.5, -0.5]], mass: 0.4, grow: (g) => {
    const { S, z, r } = g, n = 7 + 3 * g.level; mound(g, 0.62, 0.32, 0.5, { is: 'wet' }); roots(g, 6, 0.75, 0.1);
    for (let i = 0; i < n; i++) { const a = i * 2.4, q = Math.sqrt((i + 0.4) / n) * 0.52, w = (0.26 - 0.13 * (i / n)) * (0.8 + 0.4 * r()), c = g.p(Math.cos(a) * q * 1.25, 0.36 - 0.3 * q * q + 0.1 * r(), Math.sin(a) * q);
      S.sac(c, g.F.n, g.F.f, w * 1.2 * z, w * z, w * z, { is: i % 3 ? 'wet' : 'skin', glow: 0.28 + 0.35 * r(), k: 0.055, u0: 0.25 }); }
    for (let i = 0; i < 4; i++) { const a = r() * TAU; S.tube([g.p(Math.cos(a) * 0.7, -0.02, Math.sin(a) * 0.6), g.p(Math.cos(a) * 0.4, 0.34, Math.sin(a) * 0.36), g.p(Math.cos(a + 0.8) * 0.1, 0.55, Math.sin(a + 0.8) * 0.1)], [0.05 * z, 0.035 * z, 0.014], { k: 0.05, is: 'tendon' }); }
  } },
  plate: { origin: 'grown', about: 'scutes of bone laid one over another', where: [0.05, 0.85, [0.25, -0.25, 0.75, -0.75, 1.1, -1.1]], mass: 0.35, grow: (g) => {
    const { S, z, r } = g, n = 4 + g.level; mound(g, 0.9, 0.22, 0.6);
    for (let i = 0; i < n; i++) { const f = 0.72 - i * 0.4, w = 0.62 * (1 - 0.08 * Math.abs(i - 1.2)) + 0.03 * r();
      const c = g.p(f, 0.17 + 0.03 * i, 0), X = unit(g.d(-1, 0.36, 0)), Y = unit(g.d(0.36, 1, 0));
      S.sac(c, X, Y, 0.42 * z, 0.085 * z, w * z, { is: 'bone', k: 0.03, own: 0.9 });
      S.tube([add(c, mul(X, -0.1 * z)), add(c, add(mul(X, 0.25 * z), mul(Y, 0.05 * z))), add(c, add(mul(X, (0.5 + 0.08 * g.level) * z), mul(Y, 0.06 * z)))], [0.07 * z, 0.06 * z, 0.014], { is: 'horn', k: 0.06 });
      for (const s of [1, -1]) S.tube([g.p(f + 0.1, -0.04, 0.5 * s), g.p(f - 0.02, 0.12, 0.56 * s), g.p(f - 0.2, 0.02, 0.72 * s)], [0.08 * z, 0.07 * z, 0.02], { k: 0.12 }); }
  } },
  spine: { origin: 'grown', about: 'a row of long spines raked back', where: [0.15, 0.95, [0, 0.2, -0.2]], mass: 0.3, grow: (g) => {
    const { S, z, r } = g, n = 4 + g.level; mound(g, 0.8, 0.26, 0.28); roots(g, 5, 0.6, 0.09);
    for (let i = 0; i < n; i++) { const f = 0.62 - i * (1.35 / n), h = (0.95 + 0.5 * Math.sin((i / (n - 1)) * 2.6 + 0.3)) * (0.85 + 0.25 * r()) * (1 + 0.16 * g.level), s = (r() - 0.5) * 0.14;
      S.tube([g.p(f, -0.05, s * 0.3), g.p(f - 0.02, h * 0.42, s), g.p(f - 0.2, h * 0.88, s * 1.3), g.p(f - 0.56, h * 1.3, s)], [0.15 * z, 0.09 * z, 0.055 * z, 0.01], { is: 'horn', k: 0.16, flat: 1.35, blade: g.F.s, u1: 0.08, fine: 6, ring: 0.005, rings: 5 });
      if (i < n - 1) S.sheet(8, 8, (u, v) => { const f1 = f - (1.35 / n) * u; return g.p(f1 - 0.25 * v * v, v * h * 0.62 * (1 - 0.35 * Math.sin(u * Math.PI)), s * (1 - u) + 0.0); }, { is: 'wet', free: (u, v) => 0.1 * v * Math.sin(u * Math.PI) }); }
  } },
  lung: { origin: 'grown', about: 'a ribbed sac that swells and falls', where: [0.2, 0.75, [0.7, -0.7, 1.2, -1.2, 1.7, -1.7]], mass: 0.55, grow: (g) => {
    const { S, z } = g, L = 1 + 0.15 * g.level; mound(g, 1.0, 0.34, 0.5); roots(g, 6, 0.8, 0.09);
    for (const s of [0.3, -0.3]) { S.sac(g.p(-0.12, 0.3, s), g.F.f, g.F.n, 0.92 * L * z, 0.42 * z, 0.35 * z, { is: 'wet', k: 0.1, glow: 0.12, u0: 0.12 }); }
    for (let i = 0; i < 6; i++) { const f = 0.6 - i * 0.28, h = 0.75 * Math.sqrt(Math.max(0.1, 1 - ((f + 0.12) / (1.02 * L)) ** 2)); S.tube([g.p(f + 0.05, 0.0, -0.66), g.p(f, h * 0.72, -0.5), g.p(f - 0.03, h * 1.0, -0.2), g.p(f - 0.03, h * 0.9, 0), g.p(f - 0.03, h * 1.0, 0.2), g.p(f, h * 0.72, 0.5), g.p(f + 0.05, 0.0, 0.66)], [0.06, 0.05, 0.045, 0.045, 0.045, 0.05, 0.06].map((v) => v * z), { is: 'tendon', k: 0.07, fine: 4, u0: 0.1 }); }
    S.tube([g.p(0.7, 0.26, 0), g.p(1.05, 0.36, 0), g.p(1.4, 0.05, 0), g.p(1.6, -0.12, 0)], [0.17 * z, 0.13 * z, 0.13 * z, 0.09 * z], { k: 0.12, ring: 0.02 * z, rings: 5, fine: 7 });
  } },
  sail: { origin: 'grown', about: 'a fan of skin on long rods', where: [0.3, 0.9, [0, 0.45, -0.45, 1, -1]], mass: 0.25, grow: (g) => {
    const { S, z } = g, n = 6 + g.level, H = 2.0 + 0.35 * g.level; mound(g, 0.55, 0.32, 0.34); roots(g, 6, 0.75, 0.11);
    const rods: V3[][] = [];
    for (let i = 0; i < n; i++) { const t = i / (n - 1), a = lerp(0.42, -1.12, t), h = H * (0.72 + 0.34 * Math.sin(t * 2.6 + 0.35)); rods.push([g.p(0.24 - 0.5 * t, 0.05, 0), g.p(0.24 - 0.5 * t + Math.sin(a) * h * 0.42, 0.1 + Math.cos(a) * h * 0.5, 0.05), g.p(0.15 - 0.5 * t + Math.sin(a - 0.16) * h, Math.cos(a - 0.16) * h, 0.0)]); }
    rods.forEach((q) => S.tube(q, [0.1 * z, 0.05 * z, 0.012], { is: 'tendon', k: 0.12, u1: 0.35, fine: 7, ring: 0.004, rings: 4 }));
    const at = (q: V3[], v: number): V3 => { const a = mix(q[0]!, q[1]!, v), b = mix(q[1]!, q[2]!, v); return add(mix(a, b, v), mul(sub(q[1]!, mix(q[0]!, q[2]!, 0.5)), v * (1 - v) * 1.0)); };
    S.sheet((n - 1) * 6, 16, (u, v) => { const f = u * (n - 1), i = Math.min(n - 2, Math.floor(f)), w = f - i, V = 0.03 + v * (0.95 - 0.2 * Math.sin(w * Math.PI)), c = mix(at(rods[i]!, V), at(rods[i + 1]!, V), w); return add(c, mul(g.F.s, 0.09 * z * Math.sin(w * Math.PI) * v)); }, { is: 'wet', free: (_u, v) => 0.35 * v });
  } },
  gun: { origin: 'taken', about: 'a cannon cut from a warship, half swallowed', where: [0.05, 0.6, [0, 0.55, -0.55, 1, -1]], mass: 0.45, grow: (g) => {
    const { S, z } = g, L = 1 + 0.16 * g.level; mound(g, 0.85, 0.42, 0.55); roots(g, 7, 0.85, 0.13);
    const y = 0.5, X = unit(g.d(1, 0.09, 0)), b = g.p(-0.35, y, 0);
    S.slab(g.p(-0.38, y, 0), X, g.F.n, 0.58 * z, 0.24 * z, 0.25 * z, 0.03 * z, -0.14, -0.2);
    S.slab(g.p(-0.5, y + 0.26, 0), X, g.F.n, 0.3 * z, 0.06 * z, 0.11 * z, 0.015 * z, -0.3, 0);
    for (const s of [0.26, -0.26]) S.slab(g.p(-0.42, y, s), X, g.F.n, 0.36 * z, 0.11 * z, 0.045 * z, 0.012 * z);
    const at = (d: number) => add(b, mul(X, d * z));
    S.barrel(at(0.85 * L), X, 0.7 * L * z, 0.135 * z, 0.1 * z, { groove: 0.018 * z, grooves: 3.4 / z });
    S.barrel(at(0.62), X, 0.2 * z, 0.19 * z, 0.17 * z, { groove: 0.02 * z, grooves: 7 / z });
    S.barrel(at(1.62 * L), X, 0.15 * z, 0.15 * z, 0.16 * z, { round: 0.02 * z });
    S.barrel(at(1.72 * L), X, 0.2 * z, 0.085 * z, 0.09 * z, { layer: LAYER.METALCUT, k: 0.01, glow: 0.35 });
    if (g.level > 0) for (const s of [0.2, -0.2]) S.barrel(g.p(0.5 * L, y - 0.12, s), X, 0.5 * L * z, 0.05 * z, 0.045 * z, { groove: 0.01 * z, grooves: 5 / z });
    swallow(g, g.p(-0.95, y - 0.1, 0), at(0.95), 0.27 * z, 9, 0.07);
    S.sac(g.p(-0.75, y - 0.18, 0), X, g.F.n, 0.5 * z, 0.34 * z, 0.38 * z, { k: 0.2 });
  } },
  battery: { origin: 'taken', about: 'a rack of tubes that flesh has closed round', where: [0.12, 0.75, [0.45, -0.45, 0, 1, -1]], mass: 0.45, grow: (g) => {
    const { S, z } = g, cols = 3 + (g.level > 0 ? 1 : 0), rows = 2 + (g.level > 1 ? 1 : 0); mound(g, 0.85, 0.36, 0.66); roots(g, 7, 0.85, 0.13);
    const X = unit(g.d(0.8, 0.6, 0)), Y = unit(g.d(-0.6, 0.8, 0)), c = g.p(0.0, 0.5, 0);
    S.slab(c, X, Y, 0.42 * z, (0.17 * rows) * z, (0.17 * cols) * z, 0.03 * z);
    S.slab(add(c, mul(X, 0.33 * z)), X, Y, 0.05 * z, (0.17 * rows + 0.035) * z, (0.17 * cols + 0.035) * z, 0.012 * z);
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const o = add(c, add(mul(Y, (i - (rows - 1) / 2) * 0.32 * z), mul(g.F.s, (j - (cols - 1) / 2) * 0.32 * z)));
      S.barrel(add(o, mul(X, 0.42 * z)), X, 0.14 * z, 0.14 * z, 0.14 * z, { round: 0.015 * z }); S.barrel(add(o, mul(X, 0.6 * z)), X, 0.4 * z, 0.1 * z, 0.1 * z, { layer: LAYER.METALCUT, k: 0.008 }); S.sac(add(o, mul(X, 0.24 * z)), X, Y, 0.12 * z, 0.075 * z, 0.075 * z, { layer: LAYER.INNER, is: 'wet', glow: 0.8, k: 0.01 }); }
    for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU, q = 0.17 * cols + 0.1; S.tube([g.p(Math.cos(a) * 0.75, 0.0, Math.sin(a) * q * 1.5), g.p(Math.cos(a) * 0.42, 0.42, Math.sin(a) * q * 1.15), add(c, add(mul(Y, Math.cos(a) * -0.33 * z), add(mul(g.F.s, Math.sin(a) * q * z), mul(X, (0.12 + 0.2 * g.r()) * z)))) ], [0.13 * z, 0.085 * z, 0.016], { k: 0.12, is: i % 2 ? 'raw' : 'skin' }); }
  } },
  engine: { origin: 'grown', about: 'a soft nozzle that pushes', where: [0.72, 0.97, [1, -1, 1.5, -1.5, 0.4, -0.4, 2]], mass: 0.45, grow: (g) => {
    const { S, z } = g, L = 1 + 0.15 * g.level, y = 0.42; mound(g, 0.9, 0.42, 0.5); roots(g, 6, 0.85, 0.13);
    S.tube([g.p(0.7, 0.05, 0), g.p(0.25, y, 0), g.p(-0.4, y + 0.06, 0), g.p(-1.0 * L, y + 0.14, 0), g.p(-1.4 * L, y + 0.2, 0)], [0.2 * z, 0.36 * z, 0.36 * z, 0.29 * z, 0.45 * z], { k: 0.2, ring: 0.03 * z, rings: 2.6 / z, fine: 7 });
    const a = g.p(-1.05 * L, y + 0.15, 0), b = g.p(-1.62 * L, y + 0.24, 0), X = unit(sub(b, a));
    S.tube([a, b], [0.14 * z, 0.46 * z], { is: 'wet', layer: LAYER.CUT, k: 0.05, glow: 0.3 }); S.sac(a, X, g.F.n, 0.14 * z, 0.19 * z, 0.19 * z, { is: 'wet', glow: 1, layer: LAYER.INNER, k: 0.06 });
    for (let i = 0; i < 9; i++) { const t = (i / 9) * TAU, c = Math.cos(t), s = Math.sin(t); S.tube([g.p(0.1, y + c * 0.35, s * 0.35), g.p(-0.6 * L, y + 0.08 + c * 0.36, s * 0.36), g.p(-1.2 * L, y + 0.17 + c * 0.4, s * 0.4), g.p(-1.6 * L, y + 0.23 + c * 0.53, s * 0.53)], [0.03 * z, 0.045 * z, 0.045 * z, 0.014], { is: i % 2 ? 'tendon' : 'bone', k: 0.06, fine: 4 }); }
  } },
  mast: { origin: 'grown', about: 'a thin mast of bone that listens', where: [0.08, 0.7, [0, 0.15, -0.15]], mass: 0.15, grow: (g) => {
    const { S, z, r } = g, H = 2.5 + 0.5 * g.level; mound(g, 0.36, 0.34, 0.3); roots(g, 7, 0.75, 0.1);
    S.tube([g.p(0, 0, 0), g.p(0.03, H * 0.35, 0.02), g.p(-0.05, H * 0.7, 0), g.p(-0.22, H, 0)], [0.17 * z, 0.09 * z, 0.06 * z, 0.014], { is: 'bone', k: 0.18, u1: 0.12, ring: 0.012 * z, rings: 3.4, fine: 6 });
    for (let i = 0; i < 3 + g.level; i++) { const y = H * (0.42 + i * 0.16), w = 0.62 * (1 - i * 0.17); for (const s of [1, -1]) { const e = g.p(-0.12 - 0.1 * i, y + 0.22, w * s); S.tube([g.p(-0.02 * i, y, 0), g.p(-0.04, y + 0.03, w * 0.55 * s), e], [0.05 * z, 0.036 * z, 0.026 * z], { is: 'bone', k: 0.06, u0: 0.05, u1: 0.15 }); S.sac(e, g.F.n, g.F.f, 0.07 * z, 0.045 * z, 0.045 * z, { is: 'wet', glow: 0.8, k: 0.03, u0: 0.15 }); S.thread([e, g.p(-0.45 - 0.1 * i, y * 0.6, w * 0.6 * s), g.p(-0.62 + 0.3 * r(), 0.0, 0.12 * s)], [0.012, 0.007, 0.02], { is: 'tendon', u0: 0.15, u1: 0.0 }); } }
  } },
  nerve: { origin: 'grown', about: 'cords of light laid along her', where: [0.2, 0.8, [0.8, -0.8, 0.3, -0.3, 1.3, -1.3]], mass: 0.15, grow: (g) => {
    const { S, z, r } = g; mound(g, 0.45, 0.2, 0.3);
    for (let i = 0; i < 5 + 2 * g.level; i++) { const s0 = (r() - 0.5) * 0.3, s1 = (r() - 0.5) * 1.3, d = i % 2 ? 1 : -1, L = 0.9 + 0.6 * r(); S.tube([g.p(0, 0.2, s0), g.p(0.45 * d * L, 0.17, lerp(s0, s1, 0.6)), g.p(1.05 * d * L, 0.09, s1), g.p(1.5 * d * L, -0.08, s1 * 1.2)], [0.075 * z, 0.05 * z, 0.042 * z, 0.014], { is: 'wet', glow: 0.75, k: 0.045, fine: 5, ring: 0.008, rings: 4 }); }
    for (const [f, s, w] of [[0, 0, 0.2], [0.5, 0.18, 0.12], [-0.5, -0.16, 0.13]] as const) S.sac(g.p(f, 0.22, s), g.F.f, g.F.n, w * 1.35 * z, w * z, w * z, { is: 'wet', glow: 0.55, k: 0.07 });
  } },
  tendril: { origin: 'grown', about: 'a tendril that ends in something nearly a hand', where: [0.1, 0.85, [1.6, -1.6, 2, 1.2, -1.2]], mass: 0.25, grow: (g) => {
    const { S, z, r } = g, L = 1 + 0.25 * g.level; mound(g, 0.42, 0.34, 0.36); roots(g, 6, 0.65, 0.1);
    const a = g.p(0, 0, 0), b = g.hang(g.p(-0.3, 0.6 * L, 0), 0.25 * z), c = g.hang(g.p(-1.1 * L, 0.95 * L, 0.1), 0.75 * z * L), d = g.hang(g.p(-1.7 * L, 0.75 * L, 0), 1.25 * z * L), e = g.hang(g.p(-2.1 * L, 0.85 * L, 0.05), 1.3 * z * L);
    S.tube([a, b, c, d, e], [0.2 * z, 0.125 * z, 0.085 * z, 0.065 * z, 0.06 * z], { k: 0.18, u1: 0.72, fine: 7, ring: 0.008 * z, rings: 5 });
    S.tube([add(a, g.d(0.15 * z, 0.1 * z, 0)), add(b, g.d(0.1 * z, 0.07 * z, 0)), add(c, g.d(0, 0.08 * z, 0)), d], [0.04 * z, 0.035 * z, 0.03 * z, 0.014], { k: 0.05, is: 'tendon', u1: 0.6, fine: 7 });
    hand(g, e, sub(e, d), add(g.F.n, [0, 1, 0]), 0.62 * z, 0.72); void r;
  } },
};

export type { Kind };
export { hand, mound, nail, roots, swallow, TAU, inFrame };
