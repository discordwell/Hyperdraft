// The parts one by one, as their "on her" line says them. A part whose card has a drawing here is drawn so; any other takes its kind's.
// Places read as [f, n, s]: towards the bow, out of her, down her side (or, on her back, towards the eye).
import { LAYER } from './field.ts';
import type { Grow } from './kinds.ts';
import type { V3 } from './sculpt.ts';
import { PIECES, heavier } from './pieces.ts';
import { add, cross, dot, lerp, mul, sub, unit } from './sculpt.ts';
import { COURT, GLASS, GROUND, IRON, SPAR, VANE, handAt, tools } from './tools.ts';
import type { Tools } from './tools.ts';

export type Thing = {
  /** without it there is nothing to be seen, only a place on her */
  readonly draw?: (t: Tools, g: Grow) => void;
  /** in a bay it still stands up from her back */
  readonly up?: true;
  /** its own place on her, when it has no bay: along her 0..1, and which way round */
  readonly at?: readonly [number, number];
  readonly metal?: true;
  /** what its picture shows, when that is not all of it: what lies within r of a place (or of its hand, if no place is said), all of it, or `cut`: a
      stretch of a long thing, r on either side; and (if not the usual) the way it is seen from */
  readonly look?: Look | ((g: Grow) => Look);
};
/** the place and the way in the part's own frame, the width in its own unit; from a function, in the world's */
export type Look = { readonly c?: V3; readonly r: number; readonly d?: V3; readonly cut?: true };
const arc = (n: number, f: (a: number, i: number) => void, from = 0, to = 6.283) => { for (let i = 0; i < n; i++) f(from + ((to - from) * i) / (Math.abs(to - from) > 6.2 ? n : Math.max(1, n - 1)), i); };

export const THINGS: Readonly<Record<string, Thing>> = {
  // ---- what she sets out with
  palm: { look: { r: 1.75 }, draw: (t) => { t.base(0.4, 0.2, 0.36, 5); t.limb([[0, 0, 0], [-0.15, 0.55, 0.5], [-0.3, 0.6, 1.3], [0.0, 0.45, 2.1]], 0.13, { pose: 'slack', size: 0.86, hand: { broad: 1.35 } }); } },
  // a torn wound drawn shut by its own tendons
  seam: { look: { c: [0, 0.2, 0], r: 1.25, d: [0.1, 1, -0.05] }, at: [0.3, 1.62], draw: (t) => {
    t.sac([0, 0.02, 0], 1.05, 0.34, 0.6, { k: 0.3, own: 0.7 }); const up = (f: number, s: number, more = 0): V3 => [f, 0.02 + 0.34 * Math.sqrt(Math.max(0.05, 1 - (f / 1.05) ** 2 - (s / 0.6) ** 2)) + more, s];
    for (const P of [[[-0.86, 0.2], [-0.5, 0.05], [-0.22, 0.13], [0.12, -0.03]], [[0.1, -0.03], [0.36, -0.14], [0.55, -0.12], [0.84, -0.27]], [[0.1, -0.02], [0.3, 0.12], [0.46, 0.13], [0.66, 0.33]]] as const) {
      t.tube(P.map(([f, s]) => up(f, s, 0.01)), [0.025, 0.045, 0.045, 0.025], { is: 'wet', ink: 0.5, layer: LAYER.CUT, k: 0.03, fine: 5 });
      for (const [i, q] of [0.22, 0.5, 0.78].entries()) { const j = q * 3, k = Math.min(2, Math.floor(j)), a = P[k]!, b = P[k + 1]!, f = lerp(a[0], b[0], j - k), s = lerp(a[1], b[1], j - k), l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = ((a[1] - b[1]) / l) * 0.17 + 0.03 * (i - 1), y = ((b[0] - a[0]) / l) * 0.17; t.tube([up(f - x, s - y, -0.04), up(f - x * 0.4, s - y * 0.4, 0.05), up(f + x * 0.4, s + y * 0.4, 0.05), up(f + x, s + y, -0.04)], [0.045, 0.03, 0.03, 0.045], { is: 'tendon', k: 0.03, fine: 4, own: 0.9 }); }
    }
  } },
  sling: { look: { c: [-2.1, 0.72, 1.15], r: 1.75 }, draw: (t) => { t.base(0.32, 0.2, 0.3, 4); t.limb([[0, 0, 0], [-0.7, 0.6, 0.35], [-1.6, 0.8, 1.2], [-2.5, 0.7, 1.35], [-3.1, 0.65, 0.9]], 0.085, { pose: 'cup', size: 0.6, u1: 1, back: [0, 0.2, 1] }); } },
  greatArm: { look: { c: [0.0, 0.9, 1.9], r: 2.3 }, at: [0.5, 1.5], draw: (t) => {
    t.base(0.8, 0.42, 0.66, 8); t.limb([[0, -0.05, 0], [-0.5, 0.75, 0.75], [-0.75, 0.95, 1.6], [0.1, 0.9, 2.5], [0.75, 0.7, 2.95]], 0.34, { taper: 0.55, pose: 'grip', size: 1.5, hand: { broad: 1.25 }, back: [0.6, 0.8, -0.4] });
    t.sac([-0.45, 0.85, 0.72], 0.34, 0.42, 0.62, { k: 0.2, u0: 0.2 }); t.sac([-0.45, 1.0, 1.95], 0.36, 0.26, 0.56, { k: 0.18, u0: 0.4 }, [0.6, 0, 1]); t.sac([-0.82, 0.95, 1.55], 0.22, 0.22, 0.22, { is: 'tendon', k: 0.14, u0: 0.3 });
  } },
  // ---- grown, common
  // a plate of living bone, as wide as its bay: broken off at one edge, and at the other her skin has begun to grow over it
  thickSkin: { draw: (t) => {
    t.base(0.8, 0.26, 0.6, 5); t.g.S.slab(t.p(0.02, 0.42, 0), t.D([1, 0.1, 0]), t.D([-0.1, 1, 0.12]), 0.74 * t.g.z, 0.1 * t.g.z, 0.5 * t.g.z, 0.07 * t.g.z, 0, 0, { is: 'bone', k: 0.03, own: 1, layer: LAYER.FLESH });
    for (const [f, s, w] of [[0.82, -0.36, 0.17], [0.74, -0.02, 0.09], [0.86, 0.22, 0.15], [0.66, 0.5, 0.12]] as const) t.sac([f, 0.46, s], w, 0.3, w, { is: 'raw', layer: LAYER.CUT, k: 0.03 });
    for (let i = 0; i < 3; i++) for (let j = -3; j < 3; j++) t.sac([0.22 + 0.15 * i, 0.58, 0.16 * j + 0.08 * (i % 2) + 0.05], 0.058, 0.12, 0.062, { is: 'raw', layer: LAYER.CUT, k: 0.02 });
    t.tube([[-0.5, 0.2, -0.64], [-0.42, 0.5, -0.42], [-0.3, 0.55, -0.1], [-0.44, 0.54, 0.24], [-0.4, 0.44, 0.46], [-0.5, 0.2, 0.62]], [0.12, 0.1, 0.12, 0.1, 0.11, 0.12], { k: 0.08, fine: 3 }); t.sac([-0.66, 0.36, 0], 0.26, 0.2, 0.5, { k: 0.12 });
  } },
  // five muscles on five sides, whose tendons run together into one cord
  everybodyPull: { look: { c: [0.2, 0.55, 0.05], r: 1.3 }, draw: (t) => {
    t.base(0.7, 0.24, 0.42, 5); const K: V3 = [0.1, 0.8, 0.02], N = 5;
    for (const [i, [f, s, w]] of ([[-1.05, -0.4, 0.14], [-1.0, 0.2, 0.15], [-0.55, 0.62, 0.13], [-0.35, -0.7, 0.13], [0.35, -0.62, 0.12]] as const).entries()) {
      const on = (q: number, n: number): V3 => [lerp(f, K[0], q), n, lerp(s, K[2], q)], end = (q: number): V3 => { const a = (i / N) * 6.283 + q * 3.4, v = 0.1 * (1 - 0.35 * q); return [lerp(0.2, 1.6, q), lerp(0.8, 0.62, q) + Math.sin(a) * v, lerp(0.05, 0.6, q) + Math.cos(a) * v * 1.3]; };
      t.tube([on(-0.12, -0.05), on(0.15, 0.32), on(0.42, 0.6), on(0.62, 0.7)], [0.05, w, w * 0.8, 0.035], { is: 'raw', k: 0.03, fine: 5, u1: 0.2 });
      t.tube([on(0.4, 0.62), on(0.68, 0.74), end(0), end(0.25), end(0.5), end(0.75), end(1)], [0.02, 0.05, 0.062, 0.068, 0.066, 0.062, 0.05], { is: 'tendon', k: 0.012, fine: 3, u0: 0.2, u1: 0.7 });
    }
  } },
  raw: { look: { r: 1.8 }, draw: (t) => { t.base(0.44, 0.24, 0.4, 5, { is: 'raw' }); const P: V3[] = [[0, 0, 0], [0.15, 0.7, 0.35], [-0.25, 0.85, 1.2], [0.25, 0.7, 2.0]]; t.limb(P, 0.17, { is: 'raw', pose: 'spread', size: 0.75, ring: 0 }); for (let i = 0; i < 7; i++) { const a = i * 0.9, c = Math.cos(a) * 0.15, s = Math.sin(a) * 0.12; t.tube(P.map((q, j): V3 => [q[0] + c * (j === 0 ? 1.8 : 1), q[1] + s, q[2] + c * 0.3]), [0.05, 0.06, 0.055, 0.02], { is: i % 3 ? 'raw' : 'tendon', k: 0.02, u1: 0.6, fine: 5 }); } } },
  itchyPalm: { draw: (t) => { t.base(0.4, 0.22, 0.36, 5); t.limb([[0, 0, 0.2], [-0.35, 0.5, 0.3], [-0.2, 0.8, -0.1]], 0.15, { pose: 'spread', size: 1.05, dir: [0.35, 0.3, -1], back: [0.1, -1, -0.2], hand: { broad: 1.2, palm: { is: 'raw' } } }); t.sac([-0.02, 0.98, -0.36], 0.17, 0.07, 0.2, { is: 'raw', k: 0.04, u0: 0.6 }); } },
  // a cord of muscle as long as an arm twice over
  whip: { look: { c: [2.1, 0.9, 0.95], r: 2.0 }, draw: (t) => { t.base(0.42, 0.3, 0.36, 5, { is: 'raw' }); t.tube([[0, 0, 0], [0.3, 0.7, 0.3], [1.1, 1.0, 0.1], [1.9, 0.8, 0.7], [2.4, 0.9, 1.6], [3.0, 0.8, 1.75], [3.7, 0.9, 1.25]], [0.22, 0.16, 0.12, 0.1, 0.075, 0.05, 0.03], { ring: 0.01, rings: 5, u1: 1, fine: 7, k: 0.1 }); for (const e of [0.09, -0.09]) t.tube([[e, 0.1, 0.05], [0.3 + e * 0.6, 0.78, 0.32], [1.1, 1.07, 0.1 + e * 0.6], [1.9, 0.87, 0.7 + e * 0.5]], [0.06, 0.05, 0.035, 0.01], { is: 'tendon', k: 0.03, fine: 6, u1: 0.5 }); for (const [c, d, r] of [[[0.72, 0.92, 0.2], [1, 0.35, -0.2], 0.14], [[1.9, 0.8, 0.7], [0.6, -0.05, 0.75], 0.1]] as [V3, V3, number][]) t.marks.push({ p: t.p(...c), d: t.D(d), r: r * t.g.z }); t.thread([[3.6, 0.9, 1.33], [3.95, 0.95, 0.95], [4.3, 1.0, 0.9]], [0.036, 0.026, 0.004], { is: 'horn', u0: 1, u1: 1 }); } },
  // a hand that lets go before it is told to: the muscle for it lies on the outside
  goodRiddance: { look: { r: 1.45 }, draw: (t) => { t.base(0.42, 0.22, 0.36, 5); t.limb([[0, 0, 0], [0.3, 0.6, 0.35], [0.75, 0.85, -0.05], [1.0, 0.9, -0.62]], 0.13, { pose: 'flick', size: 0.82, dir: [0.95, 0.15, -0.1], back: [-0.25, 1, -0.45] }); t.tube([[0.12, 0.35, 0.3], [0.45, 0.82, 0.28], [0.78, 1.0, -0.1], [1.02, 1.0, -0.55]], [0.05, 0.14, 0.12, 0.03], { is: 'raw', k: 0.04, fine: 5, u1: 0.5 }); t.tube([[0.9, 1.0, -0.36], [1.1, 1.02, -0.64], [1.35, 1.05, -0.72]], [0.03, 0.035, 0.01], { is: 'tendon', k: 0.03, fine: 4, u0: 0.5, u1: 0.6 }); } },
  // a palm without fingers, and in it a clot that has the shape of a wound
  cork: { draw: (t) => {
    t.base(0.6, 0.24, 0.5, 6); t.limb([[-1.0, 0.0, -0.12], [-0.78, 0.5, -0.06], [-0.35, 0.66, 0.0]], 0.2, { taper: 1.05, u1: 0.3 }); t.sac([0.18, 0.62, 0.03], 0.58, 0.19, 0.5, { k: 0.14, u0: 0.3 }, [1, 0.05, 0], [-0.05, 1, 0.12]);
    for (const [f, s, a, b, h] of [[-0.12, 0.09, 0.2, 0.09, 0.1], [0.08, 0.0, 0.24, 0.15, 0.13], [0.3, 0.04, 0.22, 0.17, 0.14], [0.5, 0.13, 0.17, 0.1, 0.1], [0.2, -0.13, 0.13, 0.09, 0.09]] as const) { t.sac([f, 0.77, s], a + 0.07, h, b + 0.07, { is: 'raw', k: 0.05, u0: 0.4 }); t.sac([f, 0.83, s], a, h, b, { is: 'wet', ink: 0.3, layer: LAYER.INNER, k: 0.05, u0: 0.4 }); }
    for (const P of [[[-0.05, 0.86, 0.3], [0.05, 0.96, 0.05], [0.2, 0.9, -0.24]], [[0.42, 0.86, 0.36], [0.36, 0.97, 0.05], [0.5, 0.84, -0.18]]] as V3[][]) t.thread(P, [0.02, 0.016, 0.02], { is: 'tendon', sides: 6, fine: 4, u0: 0.4, u1: 0.4 });
  } },
  // an arm to stop an engine with: broad, and nothing on it to get hold of
  hug: { draw: (t) => { t.base(0.6, 0.3, 0.44, 6); const P: V3[] = [[-0.9, 0.0, -0.2], [-0.75, 0.75, -0.05], [0.1, 1.05, 0.2], [0.95, 0.85, 0.28]]; t.limb(P, 0.29, { taper: 0.8, cords: false, pose: 'cup', size: 0.95, hand: { broad: 1.45 }, back: [0.4, 1, 0] }); t.sac([-0.78, 0.6, -0.05], 0.3, 0.42, 0.33, { k: 0.2, u0: 0.1 }); t.sac([0.0, 1.05, 0.2], 0.46, 0.25, 0.32, { k: 0.18, u0: 0.3 }); for (const e of [0.14, -0.1]) t.tube([[-0.85, 0.3, e], [-0.62, 1.02, e], [0.2, 1.33, 0.2 + e], [0.95, 1.02, 0.28 + e]], [0.05, 0.055, 0.045, 0.02], { is: 'tendon', k: 0.05, fine: 5, u1: 0.5 }); } },
  // a flat hand with the nerve that goes to it laid open
  holdStill: { draw: (t) => { t.base(0.44, 0.24, 0.4, 5); t.limb([[0, 0, 0.3], [-0.1, 0.65, 0.55], [0.0, 0.95, 0.1]], 0.17, { pose: 'flat', size: 1.15, dir: [0.05, 0.1, -1], back: [0.35, -1, -0.1], hand: { broad: 1.35 } }); t.tube([[0.2, 0.05, 0.5], [0.02, 0.62, 0.74], [-0.02, 1.02, 0.36], [0.0, 1.12, -0.06]], [0.05, 0.05, 0.045, 0.05], { is: 'bone', k: 0.03, fine: 6, u1: 0.5 }); for (const [f, s] of [[-0.24, -0.62], [-0.06, -0.78], [0.12, -0.76], [0.28, -0.58]] as const) t.thread([[0.0, 1.11, -0.04], [f * 0.5, 1.15, -0.3], [f, 1.12, s]], [0.036, 0.026, 0.008], { is: 'bone', sides: 7, fine: 4, u0: 0.5, u1: 0.6 }); } },
  // long, thin and patient
  pinkie: { look: { c: [0.2, 0.95, 1.5], r: 1.3 }, draw: (t) => { t.base(0.36, 0.22, 0.32, 5); t.limb([[0, 0, 0], [-0.25, 0.75, 0.35], [-0.2, 0.95, 1.15], [0.15, 0.9, 1.95]], 0.1, { taper: 0.66, pose: 'slack', size: 0.86, hand: { broad: 0.72 } }); } },
  // a pocket of her hide, half open, and somebody has put a box in it
  pouch: { at: [0.62, 1.7], draw: (t) => {
    const T = (x: number, n: number, y: number): V3 => [x * 0.8 + y * 0.6, n, y * 0.8 - x * 0.6], X: V3 = [0.8, 0, -0.6];
    t.sac([0.06, 0.14, 0.12], 0.74, 0.42, 0.62, { k: 0.2, u0: 0.1 }); t.sac(T(0.02, 0.5, -0.08), 0.4, 0.5, 0.09, { is: 'wet', ink: 1, layer: LAYER.CUT, k: 0.06 }, X, [0.2, 1, 0.24]);
    t.tube([T(-0.62, 0.3, -0.12), T(-0.34, 0.56, -0.02), T(0.04, 0.68, 0.08), T(0.42, 0.54, 0.0), T(0.66, 0.28, -0.1)], [0.05, 0.1, 0.14, 0.1, 0.05], { k: 0.08, fine: 4, own: 1 });
    for (const [x, y, l] of [[-0.3, 0.2, 0.36], [0.06, 0.26, 0.42], [0.36, 0.18, 0.3]] as const) t.tube([T(x, 0.56, y), T(x * 1.1, 0.5, y + l * 0.5), T(x * 0.9, 0.3, y + l)], [0.02, 0.045, 0.014], { k: 0.09, fine: 3, own: 0.9 });
    t.slab(T(0.05, 0.6, -0.1), 0.13, 0.2, 0.1, { is: 'metal', ink: 0.5, round: 0.012 }, [0.8, 0.3, -0.5], [-0.3, 1, 0.1]);
  } },
  // a heart with five open vessels, spread like a hand
  mother: { draw: (t) => { t.base(0.62, 0.32, 0.5, 7); t.tube([[0, -0.05, 0], [-0.05, 0.6, 0.22], [0.0, 0.86, 0.62]], [0.44, 0.33, 0.36], { k: 0.2, fine: 5, u1: 0.3 }); t.sac([0.0, 0.95, 0.78], 0.4, 0.34, 0.42, { is: 'raw', glow: 0.18, k: 0.09, u0: 0.4 }); t.sac([0.17, 1.06, 0.68], 0.22, 0.2, 0.26, { is: 'raw', glow: 0.12, k: 0.06, u0: 0.4 }); for (let i = 0; i < 5; i++) { const a = -1.15 + i * 0.575, d: V3 = [Math.sin(a), 0.2, Math.cos(a)], L = [0.95, 1.15, 1.25, 1.12, 0.85][i]!, at = (k: number, up = 0): V3 => [d[0] * k, 0.92 + d[1] * k + up, 0.78 + d[2] * k]; t.tube([at(0.12), at(L * 0.55, 0.05), at(L)], [0.21, 0.13, 0.145], { k: 0.09, fine: 5, u0: 0.4, u1: 0.8 }); t.ring(at(L + 0.02), d, 0.115, 0.036, { is: 'raw', k: 0.02, u0: 0.8 }); t.sac(at(L + 0.05), 0.085, 0.085, 0.24, { is: 'wet', layer: LAYER.CUT, k: 0.02 }, [1, 0, 0], [0, 1, -0.2]); t.tube([[0.0, 1.27, 0.72], at(0.42, 0.14), at(L * 0.8, 0.13)], [0.03, 0.035, 0.01], { is: 'wet', k: 0.02, fine: 5, u0: 0.4, u1: 0.7 }); } } },
  // two wrists on one arm: the one hand has shut, and the other is there to take over
  handMeDown: { look: { r: 1.75 }, draw: (t) => {
    t.base(0.42, 0.22, 0.38, 5); t.limb([[0, 0, 0], [0.08, 0.62, 0.35], [0.0, 0.76, 0.85]], 0.19, { taper: 0.85, u1: 0.4 });
    for (const e of [-1, 1]) t.tube([[0, 0.76, 0.75], [0.17 * e, 0.79, 1.06], [0.33 * e, 0.79, 1.36]], [0.14, 0.12, 0.1], { k: 0.1, fine: 4, u0: 0.4, u1: 0.6 });
    t.hand([-0.36, 0.79, 1.4], [-0.35, 0, 1], [0, 1, 0], 0.74, 'fist', { broad: 1.15, u: 0.6 }); t.hand([0.36, 0.79, 1.4], [0.42, 0.05, 1], [0, 1, 0], 0.82, 'spread', { broad: 1.2, u: 0.6 });
  } },
  // a hand whose palm is a gland, and new flesh comes up out of it
  greenThumb: { look: { r: 1.35 }, draw: (t) => {
    t.base(0.44, 0.24, 0.4, 5); t.limb([[0, 0, -0.1], [-0.42, 0.55, 0.1], [-0.36, 0.84, 0.6]], 0.18, { taper: 0.85, pose: 'spread', size: 1.2, dir: [0.5, 0.08, 0.86], back: [0, -1, 0.1], hand: { broad: 1.35 } });
    const at = (x: number, y: number, up: number): V3 => [-0.36 + 0.5 * x + 0.86 * y, 0.86 + 0.08 * x + up, 0.6 + 0.86 * x - 0.5 * y];
    for (let i = 0; i < 14; i++) { const a = i * 2.4, q = 0.24 * Math.sqrt((i + 0.3) / 14); t.sac(at(0.34 + q * Math.cos(a), q * 1.1 * Math.sin(a), 0.1 - q * 0.12), 0.078, 0.075, 0.078, { is: 'raw', glow: 0.16, k: 0.014, u0: 0.6 }); }
    for (const [y, l] of [[-0.18, 0.2], [0.0, 0.26], [0.17, 0.17]] as const) t.tube([at(0.52, y, 0.04), at(0.52 + l * 0.6, y * 1.2, 0.12), at(0.52 + l, y * 1.25, 0.11)], [0.06, 0.06, 0.03], { is: 'raw', k: 0.03, fine: 3, u0: 0.6, u1: 0.7 });
  } },
  // ---- grown, uncommon and rare
  // a bare rib with a cut in it, and three small hands that have come out of the cut
  nip: { look: { c: [0, 0.6, 0.05], r: 1.25 }, draw: (t) => {
    t.base(0.6, 0.24, 0.46, 6); t.tube([[-0.95, -0.05, 0.42], [-0.62, 0.52, 0.26], [-0.02, 0.78, 0.02], [0.55, 0.6, -0.24], [0.9, 0.0, -0.4]], [0.1, 0.125, 0.14, 0.125, 0.1], { is: 'bone', k: 0.03, own: 1, fine: 6, flat: 1.4 });
    t.sac([0.0, 0.94, 0.02], 0.07, 0.13, 0.3, { is: 'raw', layer: LAYER.CUT, k: 0.02 }, [1, -0.05, -0.4]); for (const e of [-1, 1]) t.tube([[-1.05 * e, -0.05, 0.44 * e], [-0.8 * e, 0.24, 0.35 * e], [-0.58 * e, 0.42, 0.26 * e]], [0.22, 0.2, 0.12], { k: 0.1, fine: 4 });
    for (const [d, L] of [[[-0.55, 0.7, -0.5], 0.34], [[0.1, 0.6, 0.8], 0.42], [[0.75, 0.6, -0.1], 0.3]] as [V3, number][]) { const e: V3 = [d[0] * L, 0.82 + d[1] * L, d[2] * L]; t.thread([[0, 0.72, 0.02], [d[0] * L * 0.5, 0.84 + d[1] * L * 0.5, d[2] * L * 0.5], e], [0.055, 0.045, 0.036], { is: 'raw', u0: 0.2, u1: 0.4, sides: 9 }); t.hand(e, d, [d[0] * 0.2, 1, 0.4], 0.37, 'cup', { is: 'raw', u: 0.4, broad: 1.2 }); }
  } },
  // a hand that has lifted a wound out whole
  takeThis: { draw: (t) => { t.base(0.46, 0.26, 0.4, 6); t.limb([[0, 0, -0.1], [-0.35, 0.7, 0.3], [0.15, 0.95, 0.55]], 0.2, { taper: 0.8, pose: 'grip', size: 1.05, dir: [1, 0.2, 0.05], back: [0, 0.25, -1], hand: { broad: 1.2 } }); t.sac([0.62, 0.92, 0.84], 0.34, 0.22, 0.2, { is: 'raw', k: 0.04, u0: 0.6 }); t.ring([0.62, 0.94, 1.0], [0.05, 0.1, 1], 0.19, 0.055, { is: 'raw', fold: 0.015, folds: 9, u0: 0.6 }); t.sac([0.62, 0.94, 1.04], 0.15, 0.13, 0.12, { is: 'wet', layer: LAYER.CUT, k: 0.03 }); for (let i = 0; i < 4; i++) { const f = 0.36 + 0.17 * i; t.thread([[f, 0.78, 0.86], [f + 0.03, 0.56, 0.9 + 0.05 * t.r()], [f + 0.02, 0.36 - 0.1 * t.r(), 0.82]], [0.034, 0.018, 0.005], { is: 'tendon', u0: 0.6, u1: 0.8 }); } } },
  // a palm with a mouth in it, and the gullet that runs down the arm
  secondBreakfast: { draw: (t) => { t.base(0.6, 0.24, 0.46, 5); t.limb([[0, 0, 0], [-0.35, 0.6, 0.3], [-0.05, 0.85, 0.95]], 0.21, { taper: 0.85, cords: false, pose: 'cup', size: 1.15, dir: [0.6, 0.3, 0.72], back: [-0.2, -1, 0.1], hand: { broad: 1.4 } }); t.tube([[0.28, 0.05, 0.05], [-0.05, 0.72, 0.36], [0.02, 1.0, 0.82], [0.2, 1.08, 1.2]], [0.13, 0.12, 0.1, 0.09], { is: 'wet', ring: 0.018, rings: 7, k: 0.05, fine: 7, u1: 0.6 }); t.ring([0.26, 1.1, 1.32], [0.1, 1, 0.05], 0.15, 0.062, { is: 'raw', fold: 0.02, folds: 11, u0: 0.6 }); t.sac([0.26, 1.12, 1.32], 0.10, 0.2, 0.10, { is: 'wet', layer: LAYER.CUT, k: 0.03 }); } },
  // a forearm that is meant to be left behind: a clean dry seam goes all round it
  giveAHand: { look: { r: 1.95 }, draw: (t) => {
    t.base(0.48, 0.26, 0.42, 6); t.limb([[0, 0, -0.15], [-0.5, 0.62, -0.05], [-0.42, 0.86, 0.42]], 0.25, { taper: 0.86, u1: 0.4 }); const E: V3 = [-0.38, 0.88, 0.52], d: V3 = [0.2, 0.05, 0.97];
    t.tube([[-0.36, 0.88, 0.58], [-0.12, 0.95, 0.98], [0.3, 0.96, 1.3]], [0.2, 0.19, 0.12], { k: 0.012, own: 1, fine: 6, u0: 0.5, u1: 0.6 }); t.ring(E, d, 0.19, 0.062, { is: 'bone', k: 0.03, u0: 0.5 });
    t.hand([0.32, 0.96, 1.32], [0.85, 0, 0.5], [0, 1, 0], 0.95, 'slack', { broad: 1.2, u: 0.6 });
  } },
  // an arm wound on a coil of its own tendon
  idleHands: { draw: (t) => { t.base(0.7, 0.3, 0.46, 6); t.limb([[-0.95, 0.0, -0.1], [-0.6, 0.65, -0.05], [0.25, 0.75, 0.1]], 0.3, { taper: 0.72 }); for (let i = 0; i < 6; i++) t.ring([-0.86 + 0.13 * i, 0.46 + 0.05 * i, -0.07 + 0.012 * i], [1, 0.3, 0.1], 0.40 - 0.03 * Math.abs(i - 2), 0.072, { is: 'tendon', k: 0.018, u0: 0.12 }); t.tube([[-0.2, 0.98, -0.1], [0.1, 0.98, 0.05], [0.42, 0.92, 0.1]], [0.05, 0.09, 0.03], { is: 'tendon', k: 0.04, fine: 4, u0: 0.2, u1: 0.3 }); t.sac([0.42, 0.78, 0.1], 0.3, 0.13, 0.32, { k: 0.12, u0: 0.3 }); for (let i = 0; i < 4; i++) { const q = (i - 1.5) * 0.16, h = [0.05, 0.2, 0.15, 0.02][i]!; t.thread([[0.45, 0.8, 0.08 + q], [0.72, 0.86, 0.08 + q * 1.2], [0.98, 0.88 + h, 0.08 + q * 1.4], [1.22, 0.7 + h, 0.08 + q * 1.5], [1.4, 0.45 + h, 0.08 + q * 1.5]], [0.075, 0.095, 0.066, 0.078, 0.014], { u0: 0.3, u1: 1, sides: 9 }); } } },
  boa: { look: { c: [0.0, 0.7, -0.5], r: 1.9 }, draw: (t, g) => { t.base(0.6, 0.3, 0.5, 6); const P: V3[] = []; for (let i = 0; i <= 16; i++) { const a = 1.45 - (i / 16) * 6.6; P.push(g.on(0.25 - i * 0.075, a, 1.04 + 0.03 * Math.sin(i * 1.3))); } P.unshift(g.p(0, 0, 0)); const e = P[P.length - 1]!; P.push(add(e, g.d(-0.1, 0.6, -0.3)), add(e, g.d(0.35, 1.15, -0.2)), add(e, g.d(0.95, 1.3, 0.1))); const w = g.z; g.S.tube(P, P.map((_, i) => w * (i > P.length - 4 ? 0.17 : 0.24)), { k: 0.09, ring: 0.02, rings: 3.2, fine: 2, u1: 0 }); for (const q of [0.12, -0.12]) g.S.tube(P.slice(1, -3).map((c, i) => add(c, [q * w, c[1] * 0.045, c[2] * 0.075 + 0 * i])), P.slice(1, -3).map(() => 0.05 * w), { is: 'tendon', k: 0.05, fine: 2 }); handAt(g, P[P.length - 1]!, g.d(1, 0.1, 0.35), g.F.n, 0.95 * w, 'grip', { broad: 1.2, u: 0.4 }); for (const k of [P.length - 3, 4]) t.marks.push({ p: P[k]!, d: unit(sub(P[k + 1]!, P[k - 1]!)), r: (k > 4 ? 0.2 : 0.25) * w }); } },
  lastGasp: { look: { r: 1.85 }, draw: (t) => { t.base(0.44, 0.24, 0.38, 6); const P: V3[] = [[0, 0, 0], [-0.5, 0.6, 0.25], [-0.4, 0.85, 1.0], [0.3, 0.9, 1.35]]; t.limb(P, 0.13, { taper: 0.7, is: 'bone', pose: 'spread', size: 0.9, back: [0.3, 1, -0.4], hand: { is: 'bone' } }); for (const q of [1, -1]) t.tube(P.map((c, i): V3 => [c[0] + 0.08 * q, c[1] + 0.07, c[2] + (i === 0 ? 0.1 : 0)]), [0.05, 0.035, 0.03, 0.014], { is: 'tendon', k: 0.03, u1: 0.6 }); t.sac([0.05, 0.4, -0.1], 0.4, 0.3, 0.28, { is: 'wet', glow: 0.35, k: 0.08 }); for (let i = 0; i < 5; i++) t.tube([[-0.25 + 0.15 * i, 0.3, -0.36], [-0.25 + 0.15 * i, 0.72, -0.1], [-0.25 + 0.15 * i, 0.4, 0.2]], [0.025, 0.035, 0.025], { is: 'bone', k: 0.04, fine: 3 }); } },
  // a broad palm with nine fingers coming along its edge, and three of them are loose
  milkTeeth: { draw: (t) => {
    t.base(0.6, 0.24, 0.44, 6); t.limb([[0, 0, -0.62], [0, 0.52, -0.6], [0, 0.72, -0.2]], 0.25, { taper: 0.95, u1: 0.2 }); t.sac([0, 0.74, 0.06], 0.6, 0.13, 0.36, { k: 0.14, u0: 0.2 }, [1, 0, 0], [0, 1, -0.2]);
    for (let i = 0; i < 9; i++) {
      const a = -1.35 + i * 0.3375, loose = i === 2 || i === 5 || i === 7, L = [0.17, 0.26, 0.24, 0.36, 0.28, 0.25, 0.34, 0.22, 0.15][i]!, at = (k: number, up = 0): V3 => [Math.sin(a) * (0.56 + k), 0.77 + up - k * 0.1, 0.08 + Math.cos(a) * (0.32 + k)], k0 = loose ? 0.17 : -0.08;
      if (loose) { t.thread([at(0, 0.02), at(0.1, 0.03), at(0.2)], [0.02, 0.009, 0.014], { is: 'tendon', sides: 6, u0: 0.3, u1: 0.3 }); t.sac(at(0.0), 0.05, 0.05, 0.05, { is: 'raw', k: 0.03, u0: 0.3 }); }
      t.thread([at(k0), at(k0 + 0.07, 0.01), at(k0 + L * 0.55, 0.03), at(k0 + L * 0.9, 0.02), at(k0 + L * 1.25, -0.03)], [loose ? 0.02 : 0.07, 0.078, 0.066, 0.072, 0.02], { is: loose ? 'raw' : 'skin', sides: 10, fine: 3, u0: 0.3, u1: 0.5 });
    }
  } },
  // a joint as large as a door, laid open: the ball, the socket, and five cords that pull at one place
  heaveHo: { look: { c: [0.15, 0.6, 0.1], r: 1.3 }, draw: (t) => {
    t.base(0.8, 0.28, 0.5, 7); t.ring([-0.32, 0.4, -0.04], [0.55, 1, 0.2], 0.42, 0.15, { fold: 0.02, folds: 7 }); t.sac([-0.3, 0.42, -0.02], 0.4, 0.26, 0.38, { is: 'raw', layer: LAYER.CUT, k: 0.04 }); const J: V3 = [-0.16, 0.66, 0.0], E: V3 = [0.72, 0.92, 0.3];
    t.sac(J, 0.31, 0.3, 0.3, { is: 'bone', k: 0.02, layer: LAYER.INNER, u0: 0.1 }); t.tube([J, [0.3, 0.84, 0.14], E, [1.5, 0.84, 0.62]], [0.17, 0.12, 0.13, 0.18], { is: 'bone', k: 0.06, layer: LAYER.INNER, fine: 5, u0: 0.1, u1: 0.7 }); t.tube([[0.66, 0.9, 0.27], [0.95, 0.9, 0.4], [1.5, 0.8, 0.62], [1.95, 0.55, 0.85]], [0.12, 0.25, 0.27, 0.22], { k: 0.05, layer: LAYER.INNER, fine: 5, ring: 0.005, rings: 2.6, u0: 0.4, u1: 1 });
    for (let i = 0; i < 5; i++) { const a = 1.1 + i * 1.02, c = Math.cos(a), s = Math.sin(a), b: V3 = [-0.38 + c * 0.72, 0.1, -0.02 + s * 0.62], m: V3 = [-0.12 + c * 0.42, 0.72 + 0.1 * Math.cos(a - 3.1), 0.02 + s * 0.42]; t.tube([b, [lerp(b[0], m[0], 0.55), 0.48, lerp(b[2], m[2], 0.55)], m], [0.13, 0.15, 0.05], { is: 'raw', k: 0.05, layer: LAYER.INNER, fine: 4 }); t.tube([[lerp(b[0], m[0], 0.8), 0.62, lerp(b[2], m[2], 0.8)], m, [lerp(m[0], E[0], 0.6), 0.94 + 0.05 * Math.cos(a), lerp(m[2], E[2], 0.55)], [E[0], E[1] + 0.1 * Math.cos(a - 3.1), E[2] + 0.1 * s]], [0.03, 0.055, 0.045, 0.05], { is: 'tendon', k: 0.02, layer: LAYER.INNER, fine: 5, u1: 0.4 }); }
  } },
  // hide that has been struck in one place for a lifetime: layer on layer of it, and two dents
  fatLip: { draw: (t) => {
    t.base(0.85, 0.3, 0.62, 5); for (let i = 0; i < 6; i++) t.g.S.sac(t.p(-0.03 + 0.05 * Math.sin(i * 1.9), 0.2 + 0.075 * i, 0.03 * Math.cos(i * 2.3)), t.g.F.f, t.g.F.n, (0.86 - 0.105 * i) * t.g.z, 0.085 * t.g.z, (0.62 - 0.075 * i) * t.g.z, { is: 'horn', k: 0.006, own: 1 });
    for (const [f, s, a, b] of [[-0.34, 0.2, 0.2, 0.15], [0.32, -0.14, 0.24, 0.17]] as const) t.sac([f, 0.66, s], a, 0.2, b, { is: 'horn', layer: LAYER.CUT, k: 0.02 });
  } },
  // a long scar that has opened in the middle, for a small new hand
  midwife: { draw: (t) => {
    t.base(0.85, 0.34, 0.6, 5); t.sac([0, 0.52, 0], 0.4, 0.3, 0.085, { is: 'wet', layer: LAYER.CUT, k: 0.05 }, [1, 0, 0.12]);
    for (const e of [-1, 1]) t.tube([[-0.72, 0.24, -0.09], [-0.36, 0.42, -0.05 + 0.11 * e], [0.02, 0.45, 0.14 * e], [0.36, 0.42, 0.05 + 0.11 * e], [0.72, 0.24, 0.09]], [0.05, 0.07, 0.08, 0.07, 0.05], { k: 0.05, fine: 4, own: 1, is: 'raw' }); for (const e of [-1, 1]) t.tube([[0.66 * e, 0.27, 0.08 * e], [0.9 * e, 0.16, 0.12 * e], [1.15 * e, -0.02, 0.1 * e]], [0.05, 0.045, 0.02], { is: 'tendon', k: 0.04, fine: 3 });
    t.tube([[0.0, 0.12, 0.0], [0.0, 0.5, 0.0], [0.03, 0.76, -0.02]], [0.13, 0.105, 0.09], { layer: LAYER.INNER, k: 0.02, u0: 0.1, u1: 0.3 }); t.hand([0.03, 0.78, -0.03], [0.16, 0.62, -0.75], [0, -0.75, -0.62], 0.78, 'spread', { broad: 1.1, u: 0.3 });
  } },
  badBlood: { look: { c: [0, 0.4, 0], r: 1.25, cut: true }, draw: (t, g) => { const B = { is: 'wet', ink: 0 } as const; t.base(0.56, 0.3, 0.48, 4, { ...B, own: 1 }); t.sac([-0.06, 0.34, 0.04], 0.44, 0.4, 0.4, { ...B, k: 0.08 }); t.sac([0.26, 0.42, -0.24], 0.24, 0.24, 0.22, { ...B, k: 0.05 }); t.sac([-0.3, 0.4, -0.24], 0.17, 0.2, 0.18, { ...B, k: 0.05 }); for (let i = 0; i < 7; i++) { const a = -0.5 + 0.16 * i, b = a + 0.12 * (t.r() - 0.5); t.thread([[a * 0.5, 0.45, -0.42], [a, 0.76 - a * a * 0.5, -0.14], [b, 0.77 - b * b * 0.5, 0.14], [a * 0.4, 0.42, 0.46]], [0.012, 0.03, 0.026, 0.01], { is: 'raw', sides: 7, u0: 0, u1: 0 }); } for (const e of [1, -1]) for (const w of [1, -1]) for (let i = 0; i < 2; i++) { const x = e * (0.5875 + i * 1.175), P: V3[] = [g.p(e * 0.3, 0.35, w * 0.2)], y0 = 1.45 + 0.25 * w; for (let k = 0; k < 8; k++) { const ph = y0 + w * k * 0.17, u = (ph - 0.42) / 2.13; P.push(g.on(x + (u > 0 && u < 1 ? 0.12 - 0.3 * Math.sin(u * Math.PI) : 0.1) + 0.05 * Math.sin(k * 1.7 + i), ph, 1.075)); } g.S.thread(P, P.map((_, k) => lerp(0.075, 0.026, k / 8) * (1 + 0.18 * Math.sin(k * 2.3))), { is: 'wet', sides: 10, fine: 5, u0: 0, u1: 0 }); for (const k of [4, 6, 7]) { const b = P[k]!, ph = y0 + w * (k - 1) * 0.17; for (const q of [1, -1]) g.S.thread([b, g.on(x + 0.1 + q * 0.2, ph + w * 0.08, 1.02), g.on(x + 0.1 + q * 0.42, ph + w * 0.22, 1.012), g.on(x + 0.12 + q * 0.7, ph + w * 0.2, 1.0)], [0.03, 0.026, 0.02, 0.005], { is: 'wet', sides: 7, fine: 4, u0: 0, u1: 0 }); } } } },
  // a healed wrist, and beyond it the nerves of the hand that is not there
  phantomLimb: { look: { r: 1.6 }, draw: (t) => {
    t.base(0.46, 0.26, 0.42, 6); t.limb([[0, 0, 0], [-0.2, 0.65, 0.35], [-0.1, 0.8, 0.9]], 0.2, { taper: 0.9, u1: 0.4 }); t.sac([-0.08, 0.81, 0.98], 0.18, 0.18, 0.16, { k: 0.08, u0: 0.4 });
    const E: V3 = [-0.06, 0.81, 1.08], hand = [[-0.27, 0.42, -0.42, 0.74], [-0.1, 0.5, -0.13, 0.9], [0.09, 0.49, 0.14, 0.86], [0.26, 0.4, 0.44, 0.7], [0.3, 0.12, 0.95, 0.62]] as const;
    /** along finger i, 0 at the wrist, 1 at its knuckle, 2 at its tip */
    const on = (i: number, k: number, a: number, w: number): V3 => { const [x, y, d, L] = hand[i]!, q = Math.max(0, k - 1), c = Math.cos(a) * w, h = Math.sin(a) * w; return [E[0] + x * Math.min(1, k) + Math.sin(d) * L * q + c, E[1] + 0.05 * Math.min(1, k) - 0.28 * q * q + h, E[2] + y * Math.min(1, k) + Math.cos(d) * L * q]; };
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { const a = j * 1.571 + i; t.thread([on(i, -0.12, a, 0.07), on(i, 0.5, a + 0.5, 0.075), on(i, 1, a + 0.9, 0.062), on(i, 1.22, a + 1.3, 0.042), on(i, 1.42, a + 1.7, 0.055), on(i, 1.62, a + 2.1, 0.034), on(i, 1.76, a + 2.4, 0.044), on(i, 2, a, 0.004)], [0.02, 0.017, 0.021, 0.015, 0.02, 0.014, 0.018, 0.009], { is: 'tendon', glow: 0.15, sides: 6, fine: 4, u0: 0.4, u1: 1 }); }
    for (const k of [0.45, 0.72, 0.98]) for (let i = 0; i < 4; i++) t.thread([on(i, k, 1, 0.05), on(i === 3 ? 4 : i + 1, k * (i === 3 ? 0.8 : 1), 2, 0.05)], [0.012, 0.012], { is: 'tendon', glow: 0.15, sides: 5, fine: 2, u0: 0.5, u1: 0.6 });
  } },
  // every cord in it pulls at once
  tantrum: { draw: (t) => { t.base(0.5, 0.26, 0.42, 6); const P: V3[] = [[0, 0, 0.1], [0.05, 0.62, 0.3], [-0.1, 1.05, 0.55], [0.35, 1.2, 1.0]]; t.limb(P, 0.19, { taper: 0.8, pose: 'fist', size: 0.95, dir: [0.9, -0.35, 0.3], back: [0.35, 1, -0.2], hand: { broad: 1.2 } }); t.sac([-0.05, 0.92, 0.42], 0.2, 0.22, 0.22, { is: 'raw', k: 0.08, u0: 0.3 }); for (let i = 0; i < 6; i++) { const a = i * 1.047, c = Math.cos(a) * 0.17, q = Math.sin(a) * 0.17; t.tube(P.map((v, j): V3 => [v[0] + c * (j === 0 ? 1.8 : 1), v[1] + q * 0.6, v[2] + q * (j === 3 ? 0.4 : 1)]), [0.05, 0.05, 0.04, 0.016], { is: i % 2 ? 'raw' : 'tendon', k: 0.018, fine: 6, u1: 0.6 }); } } },
  // one nerve cell as large as a door, its branches out on every side
  ticklishBit: { look: { c: [0, 0.6, 0], r: 1.35 }, draw: (t) => {
    t.base(0.5, 0.22, 0.4, 5); t.tube([[0, 0.05, 0], [0, 0.35, 0], [0, 0.6, 0]], [0.2, 0.13, 0.16], { k: 0.1, fine: 3 }); t.sac([0, 0.68, 0], 0.27, 0.2, 0.24, { is: 'raw', glow: 0.12, k: 0.08, u0: 0.2 }); t.sac([0.02, 0.84, -0.02], 0.1, 0.07, 0.1, { is: 'wet', glow: 0.3, k: 0.03, u0: 0.2 });
    const C: V3 = [0, 0.7, 0]; for (let i = 0; i < 6; i++) {
      const a = -2.75 + i * 0.86, L = 0.95 + 0.12 * Math.sin(i * 2.7), on = (k: number, b: number, up = 0): V3 => [C[0] + Math.cos(a + b) * k * L, C[1] + up + 0.16 * k, C[2] + Math.sin(a + b) * k * L * 0.86];
      t.tube([on(0.1, 0), on(0.3, 0.05), on(0.56, -0.03, 0.03)], [0.13, 0.075, 0.056], { is: 'raw', k: 0.06, fine: 4, u0: 0.2, u1: 0.5 });
      for (const e of [-1, 1]) { t.thread([on(0.5, -0.02, 0.02), on(0.72, 0.13 * e, 0.06), on(0.9, 0.2 * e, 0.1)], [0.05, 0.036, 0.026], { is: 'raw', sides: 9, fine: 4, u0: 0.5, u1: 0.7 }); for (const f of [-1, 1]) t.thread([on(0.86, 0.19 * e, 0.09), on(1.02, 0.2 * e + 0.05 * f, 0.13), on(1.18, 0.22 * e + 0.1 * f, 0.13)], [0.027, 0.018, 0.005], { is: 'tendon', sides: 7, fine: 3, u0: 0.7, u1: 1 }); }
    }
    for (let i = 0; i < 4; i++) { const q = i / 4, at = (k: number): V3 => [-0.2 - 0.95 * k, 0.6 - 0.18 * k, 0.16 + 0.75 * k + 0.12 * Math.sin(k * 5)]; t.tube([at(q + 0.02), at(q + 0.12), at(q + 0.22)], [0.045, 0.1, 0.045], { is: 'tendon', k: 0.01, fine: 3, u0: 0.4 }); }
  } },
  // two arms that have locked in each other
  hush: { draw: (t) => { t.base(0.8, 0.26, 0.44, 7); t.limb([[-0.75, 0, -0.1], [-0.95, 0.75, 0.3], [-0.1, 1.05, 0.85], [0.6, 0.95, 0.72]], 0.19, { taper: 0.72, pose: 'grip', size: 0.72, dir: [0.9, -0.35, -0.2], back: [0.3, 0.9, 0.3], hand: { broad: 1.2 } }); t.limb([[0.8, 0, -0.1], [0.98, 0.65, 0.35], [0.15, 0.78, 1.12], [-0.62, 0.92, 0.78]], 0.18, { taper: 0.72, pose: 'grip', size: 0.7, dir: [-0.9, 0.2, -0.35], back: [-0.2, 0.5, 0.85], hand: { broad: 1.2 } }); } },
  // a bed of raw flesh with a splinter of theirs in it, and her vessels have begun to grow over the splinter
  welcomeAboard: { draw: (t) => {
    t.base(0.8, 0.26, 0.54, 6, { is: 'raw' }); t.sac([0, 0.2, 0], 0.72, 0.2, 0.48, { is: 'raw', k: 0.1 }); t.ring([0, 0.22, 0], [0, 1, 0], 0.5, 0.13, { squash: 1, stretch: 1.4, fold: 0.02, folds: 9, k: 0.07 });
    t.cut([[-0.66, -0.03], [-0.28, -0.19], [0.3, -0.15], [0.82, 0.0], [0.26, 0.13], [-0.3, 0.15]], [0.0, 0.46, 0.0], 0.055, 0.05, COURT, GROUND, [1, 0.16, 0.22], [-0.16, 1, 0.12]);
    for (const [f, e] of [[-0.42, 1], [-0.12, -1], [0.16, 1], [0.4, -1]] as const) { t.tube([[f - 0.06, 0.26, 0.42 * e], [f - 0.02, 0.5, 0.24 * e], [f + 0.03, 0.57, 0.05 * e], [f + 0.1, 0.55, -0.12 * e]], [0.04, 0.04, 0.032, 0.012], { is: 'wet', k: 0.03, fine: 4, layer: LAYER.INNER }); t.thread([[f + 0.02, 0.57, 0.08 * e], [f - 0.08, 0.58, -0.04 * e], [f - 0.12, 0.55, -0.16 * e]], [0.018, 0.014, 0.004], { is: 'wet', sides: 6, fine: 3, u1: 0 }); }
  } },
  // a hand still without fingers, and in it the fingers of quite another one begin to show
  growingPains: { look: { r: 1.4 }, draw: (t) => {
    t.base(0.46, 0.26, 0.4, 7); t.limb([[0, 0, 0], [0.15, 0.6, 0.3], [0.0, 0.8, 0.85]], 0.2, { taper: 0.85, u1: 0.5 }); t.sac([0.03, 0.82, 1.2], 0.3, 0.14, 0.34, { k: 0.12, u0: 0.5 }); t.sac([0.05, 0.8, 1.66], 0.3, 0.105, 0.34, { k: 0.1, u0: 0.7 }); t.tube([[0.2, 0.8, 1.05], [0.42, 0.8, 1.3], [0.48, 0.77, 1.5]], [0.1, 0.095, 0.07], { k: 0.08, fine: 4, u0: 0.6, u1: 0.8 });
    for (let i = 0; i < 4; i++) { const q = (i - 1.5) * 0.15, L = [0.2, 0.32, 0.27, 0.14][i]!; t.tube([[0.03 + q * 0.8, 0.88, 1.3], [0.04 + q, 0.905, 1.62], [0.05 + q * 1.1, 0.87, 1.82 + L * 0.6], [0.05 + q * 1.15, 0.8, 1.84 + L]], [0.03, 0.075, 0.08, 0.05], { is: i % 2 ? 'raw' : 'skin', k: 0.035, fine: 4, own: 1, u0: 0.7, u1: 0.95 }); }
  } },
  // an open palm, held out
  afterYou: { draw: (t) => { t.base(0.4, 0.22, 0.36, 5); t.limb([[0, 0, -0.1], [-0.35, 0.7, 0.1], [0.12, 0.96, 0.44]], 0.16, { taper: 0.8, pose: 'cup', size: 1.1, dir: [1, 0.3, 0.12], back: [0.1, -0.9, 0.35], hand: { broad: 1.2 } }); } },
  // a hand that is still shut in its bud
  wisdomTooth: { draw: (t) => { t.base(0.75, 0.3, 0.55, 7, { is: 'raw' }); t.ring([0, 0.3, 0], [0, 1, 0], 0.48, 0.15, { is: 'raw', fold: 0.03, folds: 12 }); t.sac([0.0, 0.58, 0.0], 0.34, 0.42, 0.32, { k: 0.1, u0: 0.1 }); arc(5, (a, i) => { const c = Math.cos(a + 0.4), s = Math.sin(a + 0.4), h = 1.02 + 0.05 * (i % 2); t.tube([[c * 0.34, 0.3, s * 0.32], [c * 0.40, 0.66, s * 0.37], [c * 0.22, 0.96, s * 0.2], [c * 0.02 + 0.03, h, s * 0.02]], [0.14, 0.135, 0.105, 0.05], { k: 0.022, fine: 5, u0: 0.1, u1: 0.2 }); }); } },
  // a fist whose tendons have a catch of bone, and stay where they are pulled to
  neverLetGo: { draw: (t) => { t.base(0.5, 0.26, 0.42, 6); t.limb([[0, 0, 0], [-0.3, 0.75, 0.35], [0.1, 0.95, 0.9]], 0.2, { taper: 0.8, pose: 'fist', size: 1.05, dir: [0.8, 0.05, 0.55], back: [0.2, 1, -0.2], hand: { broad: 1.25 } }); t.ring([0.02, 0.92, 0.8], [0.55, 0.25, 0.7], 0.2, 0.055, { is: 'bone', k: 0.02, u0: 0.5, layer: LAYER.INNER }); for (let i = 0; i < 4; i++) { const q = (i - 1.5) * 0.1; t.tube([[-0.36 + q * 0.3, 0.86, 0.34 + q], [-0.02 - q * 0.5, 1.13, 0.72 + q], [0.3 - q * 0.6, 1.16, 1.04 + q], [0.55 - q * 0.6, 1.1, 1.22 + q]], [0.03, 0.055, 0.045, 0.02], { is: 'tendon', k: 0.02, fine: 6, u0: 0.3, u1: 0.6 }); for (const k of [0.2, 0.5, 0.8]) t.sac([lerp(-0.02, 0.3, k) - q * 0.55, 1.18, lerp(0.72, 1.04, k) + q], 0.035, 0.03, 0.035, { is: 'bone', k: 0.01, layer: LAYER.INNER, u0: 0.5 }); } } },
  // two hands held together, hollow, as for water
  lap: { look: { c: [0, 0.6, 0.1], r: 1.5 }, draw: (t) => {
    t.base(0.8, 0.28, 0.5, 6); for (const e of [-1, 1]) {
      t.limb([[0.62 * e, 0, -0.05], [0.86 * e, 0.5, 0.5], [0.52 * e, 0.62, 1.0], [0.24 * e, 0.62, 0.72]], 0.19, { taper: 0.72, cords: false, u1: 0.5 });
      t.hand([0.235 * e, 0.62, 0.68], [0.24 * e, 0.12, -1], [0.18 * e, -1, 0.05], 1.02, 'cup', { broad: 1.3, u: 0.5, ...(e < 0 ? { left: true as const } : {}) });
    }
  } },
  // ---- taken off their ships
  ...PIECES,
  // ---- theirs, and never on her: only a picture is made of it, for the page where she holds a wreck (`bake.mjs`)
  tether: { metal: true, at: [0.47, 1.4], look: { c: [0, 0.6, 0], r: 1.6 }, draw: (t) => {
    const on = (q: number, a: number, w: number): V3 => [lerp(-1.25, 0.72, q) + Math.cos(a) * w * 0.35, 0.6 + Math.sin(a) * w, 0.62 - 1.05 * q + 0.34 * Math.sin(q * 3.1) + Math.cos(a) * w];
    for (let i = 0; i < 9; i++) { const a = i * 0.698, w = i % 3 === 2 ? 0.1 : 0.17, end = 0.86 + 0.14 * t.r(), P: V3[] = Array.from({ length: 9 }, (_, j) => on((j / 8) * end, a + j * 0.75, w)); const l = P[8]!, d = 0.5 + 0.35 * t.r(); P.push([l[0] + 0.3 * d, l[1] + Math.sin(a) * 0.12, l[2] - 0.16 * d + Math.cos(a) * 0.2], [l[0] + 0.62 * d, l[1] + Math.sin(a) * 0.34, l[2] - 0.12 * d + Math.cos(a) * 0.55]); t.thread(P, [...Array(9).fill(0.072), 0.05, 0.012], { ...VANE, sides: 10, fine: 4, u1: 0 }); }
    for (const q of [0.2, 0.58]) { const a = on(q - 0.05, 0, 0), b = on(q + 0.05, 0, 0); t.g.S.turn(t.P(on(q, 0, 0)), unit(sub(t.P(b), t.P(a))), [[-0.2, 0.17], [-0.19, 0.25], [-0.1, 0.28], [0.1, 0.28], [0.19, 0.25], [0.2, 0.17]].map(([x, y]) => [x! * t.g.z, y! * t.g.z] as const), SPAR, 30); t.bead([on(q, 0, 0)[0] + 0.02, 0.88, on(q, 0, 0)[2]], 0.09, GLASS); }
  } },
  // ---- hands that no deck holds
  finger: { draw: (t) => { t.base(0.46, 0.3, 0.42, 6); t.sac([0, 0.3, 0.12], 0.26, 0.2, 0.3, { k: 0.12 }); t.hand([0, 0.26, 0.28], [-0.1, 0.42, -0.95], [-0.25, 0.92, 0.4], 1.3, 'flat', { fingers: 1, alone: true, broad: 0.7 }); for (const e of [-1, 1]) t.tube([[0.3 * e, 0.1, 0.3], [0.17 * e, 0.5, 0.02], [0.1 * e, 0.56, -0.24]], [0.05, 0.07, 0.03], { is: e > 0 ? 'raw' : 'tendon', k: 0.07, u1: 0.2 }); } },
  newborn: { look: { r: 1.2 }, draw: (t) => { t.base(0.5, 0.26, 0.44, 7, { is: 'raw' }); t.limb([[0, 0, 0], [0.05, 0.5, 0.35], [-0.05, 0.75, 0.95]], 0.13, { taper: 0.85, pose: 'grip', size: 0.8, back: [0.2, 1, 0], dir: [0.15, 0.1, 1], hand: { broad: 1.25, is: 'raw' } }); for (let i = 0; i < 3; i++) t.bead([-0.12 + 0.13 * i, 0.62, 1.3 + 0.22 * t.r()], 0.028, { is: 'wet', u0: 0.4 }, 1.6); } },
};

/** What an upgrade adds to what she grew. The metal's way: along each bone of it a plate of bright steel, screwed down and held by two clamps. Her own way: a
 *  second muscle has wound itself round it, and there is light in the vessels. What is no limb takes it as the pieces of their ships do. */
export function further(t: Tools, g: Grow, way: 'own' | 'metal'): void {
  if (t.marks.length === 0) { heavier(t, g, way, false); return; }
  const z = g.z, S = g.S;
  t.marks.slice(0, 3).forEach(({ p, d, r }, i) => {
    const eye: V3 = [0, 0.35, g.F.o[2] < 0 ? -1 : 1], out = unit(sub(eye, mul(d, dot(eye, d)))), side = cross(d, out), u = Math.min(0.5, i * 0.2), L = (0.32 - 0.05 * i) * z;
    const on = (along: number, a: number, k: number): V3 => add(p, add(mul(d, along), add(mul(out, Math.cos(a) * k), mul(side, Math.sin(a) * k))));
    if (way === 'metal') {
      const w = Math.max(0.05 * z, r * 0.42), h = 0.035 * z; S.block(on(0, 0, r + h * 1.4), d, out, L, h, w, 0.012 * z, 0, 0, { ...GROUND, u0: u });
      for (const e of [-1, 1]) { const b = 0.05 * z; S.turn(on(e * L * 0.56, 0, 0), d, [[-b, r * 0.8], [-b, r + h * 0.9], [-b * 0.7, r + h * 1.6], [b * 0.7, r + h * 1.6], [b, r + h * 0.9], [b, r * 0.8]], { ...IRON, u0: u }, 26); for (const k of [0.2, 0.86]) S.ball(on(e * L * k, 0, r + h * 2.4), d, out, 0.03 * z, 0.02 * z, 0.03 * z, { ...IRON, u0: u }); }
    } else if (i < 2) {
      S.tube([-1.5, -0.6, 0.2, 1.0, 1.8, 2.6].map((a, k) => on(lerp(-1.15, 1.15, k / 5) * L, a, r * (k === 0 || k === 5 ? 0.8 : 1.02))), [0.03, 0.085, 0.11, 0.115, 0.09, 0.03].map((v) => v * z), { is: 'raw', k: 0.035 * z, fine: 4, own: 1, u0: u });
      for (const a of [0.75, -0.55]) S.thread([on(-1.5 * L, a, r * 0.95), on(-0.7 * L, a - 0.25, r + 0.03 * z), on(0, a + 0.1, r + 0.1 * z), on(0.7 * L, a + 0.35, r + 0.04 * z), on(1.5 * L, a + 0.1, r * 0.95)], [0.01, 0.018, 0.021, 0.018, 0.01].map((v) => v * z), { is: 'wet', glow: 0.3, sides: 8, fine: 4, u0: u, u1: u });
    }
  });
}
export { tools };
