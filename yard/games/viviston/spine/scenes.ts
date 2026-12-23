// What is set up on the bench: one bay close by (`bay`), and a whole fight (`fight`).
import { add, bone, clamp, cross, mix, smin, sub, unit } from './net.ts';
import type { Field, V } from './net.ts';
import { place, turned } from './pile.ts';
import type { Frame, Pile } from './pile.ts';
import { ampoules, arm, clampOn, disc, grown, hammer, POSE, rack, sac } from './units.ts';
import type { Bones, Strut } from './units.ts';

/** From one node above to the next: every bay is as long as every other. */
export const BAY = 4.2;
const T = (x: number): V => [x, 1, 1], B = (x: number): V => [x, -1, 1], R = 0.135;
const scaled = (f: Frame, k: number): Frame => ({ o: f.o, X: [f.X[0] * k, f.X[1] * k, f.X[2] * k], Y: [f.Y[0] * k, f.Y[1] * k, f.Y[2] * k], Z: [f.Z[0] * k, f.Z[1] * k, f.Z[2] * k] });

/** The frame from bay `from` to bay `to`: a bay that holds a part has no struts before it. `feet`: which nodes carry an arm. */
export function frame(p: Pile, from: number, to: number, parts: readonly number[], feet: readonly number[]) {
  const struts: Strut[] = [], nodes: Bones['nodes'] = [], S = (a: V, b: V, q = R) => struts.push({ a, b, r: q }), x0 = from * BAY, x1 = to * BAY;
  S(T(x0), T(x1)); S(B(x0 - BAY / 2), B(x1 + BAY / 2)); const node = (n: V, q: number) => { nodes.push({ at: n, r: q }); disc(p, n, q, feet.some((i) => i * BAY === n[0] && n[1] > 0) ? 0.17 : 0.12); };
  for (let i = from; i <= to; i++) { const x = i * BAY; node(T(x), 0.29); S(T(x), [x, 1, -1], 0.10); if (i < to && !parts.includes(i)) { S(T(x), B(x + BAY / 2)); S(B(x + BAY / 2), T(x + BAY)); } if (i < to) { node(B(x + BAY / 2), 0.25); S(B(x + BAY / 2), [x + BAY / 2, -1, -1], 0.10); } if (feet.includes(i)) { S(T(x), [x + 0.04, 1.42, 1], 0.22); struts.push({ a: [x - 0.85, 1.02, 1], b: [x - 0.12, 1.48, 1], r: 0.08, r1: 0.14 }, { a: [x + 0.92, 1.02, 1], b: [x + 0.22, 1.48, 1], r: 0.08, r1: 0.14 }); } }
  const front = grown({ struts, nodes, web: 0.30 }); p.skin(front.f, front.lo, front.hi, 0.032, 'bone', { open: 0.6 });
  const back: Strut[] = [{ a: [x0, 1, -1], b: [x1, 1, -1], r: 0.12 }, { a: [x0, -1, -1], b: [x1, -1, -1], r: 0.12 }]; for (let i = from; i < to; i++) back.push({ a: [i * BAY, 1, -1], b: [(i + 0.5) * BAY, -1, -1], r: 0.11 }, { a: [(i + 0.5) * BAY, -1, -1], b: [(i + 1) * BAY, 1, -1], r: 0.11 }); const far = grown({ struts: back, nodes: [] }); p.skin(far.f, far.lo, far.hi, 0.05, 'bone', { open: 0.6 });
  // muscle runs the whole length behind the struts, in clean bundles
  for (const [y, z, q] of [[-0.62, 0.45, 0], [0.62, 0.1, -0.05], [-0.1, -0.7, -0.22], [0.45, -0.75, -0.25], [-0.55, -0.75, -0.25]] as const) { const pts: V[] = []; for (let x = x0; x <= x1 + 0.1; x += BAY / 2) pts.push([x, y + (Math.round((x - x0) / (BAY / 2)) % 2 ? 0.07 : -0.05), z]); p.bundle(pts, [0.15, 0.16, 0.15], 7, 'muscle', { tone: q, twist: 1.4 * (to - from), ao: () => (z < -0.3 ? 0.72 : 1) }); }
  for (let i = from * 3; i < to * 3; i++) { const x = (i * BAY) / 3; p.bundle([[x - 0.5, 1, -0.95], [x + 0.35, 0.3, -1.05], [x + 0.75, -0.35, -1.05], [x + 1.6, -1, -0.95]], [0.24, 0.27, 0.24], 7, 'muscle', { tone: -0.30, ao: () => 0.62 }); p.bundle([[x + 1.4, 1, -1.2], [x + 0.8, 0.2, -1.3], [x + 0.2, -0.4, -1.3], [x - 0.6, -1, -1.2]], [0.26, 0.28, 0.26], 6, 'muscle', { tone: -0.36, ao: () => 0.55 }); }
}
/** A bay as she starts out: struts, organs in their sacs, ampoules, a rack above. */
export function clean(p: Pile, i: number, o: { boxes: readonly number[]; low?: 'panels' | readonly number[]; mirror?: boolean }) {
  const x = i * BAY; sac(p, [x + 2.1, 0.18, 0.42], [0.86, 0.44, 0.40], 0); ampoules(p, [x + 0.92, -0.30, 0.55], 3, 0.72, 0.09); sac(p, [x + 3.72, -0.12, 0.40], [0.42, 0.36, 0.34], 1);
  for (const c of [0.95, 3.25]) clampOn(p, [x + c, -1, 1], R); rack(p, [x + 0.62, 1.2, 0.35], [o.boxes], { s: [0.92, 0.44, 0.48], legs: -0.1 });
  if (o.low === 'panels') heat(p, [x + 0.35, -1.62, 1.02], 3.5, 0.48); else if (o.low) rack(p, [x + 0.45, -1.72, 0.9], [o.low], { s: [0.98, 0.46, 0.5], legs: 0.1 });
}
/** Heat leaves by flat panels that lie on the frame. */
export function heat(p: Pile, at: V, w: number, h: number) { const n = Math.round(w / 0.58), s = w / n; for (let k = 0; k < n; k++) p.box([at[0] + (k + 0.5) * s, at[1] + h / 2, at[2]], [s - 0.035, h, 0.05], 'heat', { tone: k % 2 }); for (const y of [0.0, h]) p.box([at[0] + w / 2, at[1] + y, at[2]], [w, 0.05, 0.09], 'rack'); for (let k = 0; k <= n; k += 2) p.box([at[0] + k * s, at[1] + h + 0.05, at[2]], [0.09, 0.16, 0.12], 'rack'); }

/** The hammer in its bay: a collar of cartilage round its base, muscle on its drive, threads in its cables, skin over the torn edge. */
export function hammerBay(p: Pile, i: number, o: { boxes: readonly number[]; low: readonly number[] }) {
  const x = i * BAY, K = 0.75, base: V = [x + 0.92, -0.02, 0.06], F = scaled(turned(base, -0.36), K), G = (q: V) => place(F, q), E = (q: V): V => [base[0] + q[0] * 0.8, q[1] * 0.78, q[2] * 0.85]; let sockets: V[] = []; p.within(F, () => { sockets = hammer(p, 0.7); });
  rack(p, [x + 1.05, 1.2, -0.45], [o.boxes], { s: [0.92, 0.44, 0.48], legs: -0.1 }); rack(p, [x + 0.05, -1.74, 0.75], [o.low], { s: [0.98, 0.46, 0.5], legs: 0.1 });
  p.within(turned([x - 0.75, 0.46, -0.25], -0.05), () => { p.drum(0, 1.5, 0, 0, 0.27, 'slate', { n: 20, tone: 0.02 }); p.drum(-0.12, 0, 0, 0, 0.18, 'slate', { n: 20, tone: 0.05 }); for (const q of [0.2, 0.62, 1.02]) p.drum(q, q + 0.08, 0, 0, 0.292, 'slate', { n: 20, tone: 0.08 }); });
  p.within(turned([x + 0.75, -0.86, 0.22], -0.12), () => { p.box([1.9, 0, 0.2], [3.7, 0.12, 0.6], 'slate', { tone: 0.04 }); p.box([1.9, 0.11, 0.2], [3.7, 0.08, 0.4], 'slate', { tone: -0.05 }); for (let k = 0; k < 5; k++) p.box([0.6 + k * 0.7, 0.17, 0.3], [0.22, 0.08, 0.24], 'slate', { tone: 0.08 }); });
  const ring: Field[] = [], N = 20, C = (a: number, q: number, u: number): V => G([u, Math.cos(a) * q, Math.sin(a) * q]); for (let k = 0; k < N; k++) ring.push(bone(C((k / N) * 6.2832, 1.07, -0.14), C(((k + 1) / N) * 6.2832, 1.07, -0.14), 0.125, 0.125), bone(C((k / N) * 6.2832, 1.03, -0.42), C(((k + 1) / N) * 6.2832, 1.03, -0.42), 0.10, 0.10));
  const horns: readonly (readonly [V, V])[] = [[C(0.60, 1.0, -0.45), E([-1.05, 0.98, 1.05])], [C(1.10, 1.0, -0.45), E([-1.30, 0.50, 1.30])], [C(1.62, 1.0, -0.45), E([-1.36, -0.02, 1.38])], [C(2.12, 1.0, -0.45), E([-1.22, -0.55, 1.30])]], tongue: Field[] = [bone(C(2.2, 1.05, -0.2), G([1.2, -1.12, 1.0]), 0.15, 0.10), bone(C(2.6, 1.05, -0.2), G([0.7, -1.2, 0.9]), 0.15, 0.11)];
  const cart = [...ring, ...horns.map(([a, b]) => bone(a, b, 0.20, 0.085)), ...tongue]; p.skin((X, Y, Z) => { let v = 9; for (const f of cart) v = smin(v, f(X, Y, Z), 0.19); return v; }, [x - 0.35, -1.3, -1.2], [x + 3.2, 1.2, 1.9], 0.025, 'collar', { open: 0.35, paint: (q) => { let w = 9; for (let k = 0; k < 9; k++) { const a = 0.30 + k * 0.34, c = C(a, 1.17, -0.10), d = Math.hypot((q[0] - c[0]) * 1.5, (q[1] - c[1]) * 0.85, (q[2] - c[2]) * 0.85); w = Math.min(w, d - 0.115); } return [w, 0, 0, 0]; } });
  const from: readonly V[] = [[x - 1.9, 0.72, -0.2], [x - 1.7, 0.1, 0.0], [x - 1.6, -0.35, 0.2], [x - 1.5, -0.75, 0.3]]; horns.forEach(([, h], k) => { const f = from[k]!; p.bundle([f, mix(f, h, 0.35), add(mix(f, h, 0.68), [0, 0.08 - 0.03 * k, 0.10]), h, add(h, [0.10, -0.02, -0.06])], [0.17, 0.19, 0.055], 8, 'muscle', { twist: 0.55 }); if (k > 0) p.bundle([add(f, [0, -0.16, -0.25]), add(mix(f, h, 0.5), [0, -0.17, -0.18]), add(h, [0.08, -0.12, -0.1])], [0.15, 0.16, 0.06], 7, 'muscle', { twist: 0.4, tone: -0.12 }); });
  sockets.forEach((q, k) => { const s = G(q), row = k < 6 ? 0 : 1, j = row ? k - 6 : k; for (let n = 0; n < 4; n++) { const e = C(1.9 + 0.075 * j + 0.035 * n + row * 0.32, 1.17, -0.02 - 0.06 * n), sag = 0.24 + 0.08 * p.r() + row * 0.08; p.cord([s, add(s, [-0.04, -0.015, 0.14]), add(mix(s, e, 0.35), [0, -0.08 - sag * 0.35, 0.30]), add(mix(s, e, 0.72), [0, -sag * 0.75, 0.26]), add(e, [0, 0, 0.015])], () => 0.0105, 'film', { n: 5, steps: 30, tone: n }); } });
  for (let k = 0; k < 16; k++) p.cord([add(horns[3]![1], [0.1 + 0.02 * k, -0.05 - 0.01 * k, 0.05]), [x - 0.25 - 0.05 * k, -0.55 - 0.015 * k, 1.28], [x - 0.6 - 0.08 * k, -0.78, 1.25], [x - 0.95 - 0.09 * k, -0.90, 1.08]], () => 0.013, 'film', { n: 6 });
  // the torn plate of its ship, and new skin that creeps over the edge
  p.prism([[x + 2.0, -2.3], [x + 4.3, -2.3], [x + 5.0, -1.62], [x + 5.05, -1.05], [x + 3.4, -1.0], [x + 2.1, -1.12]], 1.2, 1.62, 'slate', { bevel: 0.06 }); p.prism([[x + 3.9, -2.2], [x + 4.4, -2.1], [x + 4.85, -1.6], [x + 4.2, -1.32]], 1.62, 1.68, 'slate', { tone: 0.07, bevel: 0.04 }); p.prism([[x + 2.4, -2.25], [x + 3.6, -2.25], [x + 4.0, -1.45], [x + 2.9, -1.55]], 1.62, 1.66, 'slate', { tone: 0.03, bevel: 0.03 });
  const NX = 150, NY = 16, id = p.id(), at: number[] = [], low = (u: number) => -1.13 - 0.42 * Math.sin(Math.min(1, u * 1.5 + 0.12) * Math.PI) - 0.07 * Math.abs(Math.sin(u * 14)) - 0.05 * Math.sin(u * 27), sheet = (u: number, v: number): V => { const a = -0.98 + 0.03 * Math.sin(u * 8), b = low(u), fold = Math.sin(v * 9 + 2.6 * Math.sin(u * 5) + u * 6) * 0.035 * (1 - u * 0.4), lip = Math.sin(clamp((v - 0.86) / 0.14) * Math.PI) * 0.04; return [x + 1.35 + 3.6 * u + 0.1 * v, a + (b - a) * v, 1.42 + 0.30 * Math.min(1, u * 3) + 0.08 * Math.sin(v * 2.6) + fold + lip - (v > 0.97 ? 0.08 : 0)]; };
  for (let a = 0; a <= NX; a++) for (let j = 0; j <= NY; j++) { const u = a / NX, v = j / NY, q = sheet(u, v), e = sheet(u + 0.004, v), g = sheet(u, v + 0.02), n = unit(cross(sub(e, q), sub(g, q))); at.push(p.corner(q, n[2] < 0 ? [-n[0], -n[1], -n[2]] : n, 'creep', 0, 1, id, [u * 4, v, 0, 0])); }
  for (let a = 0; a < NX; a++) for (let j = 0; j < NY; j++) { const k = a * (NY + 1) + j; p.idx.push(at[k]!, at[k + 1]!, at[k + NY + 1]!, at[k + 1]!, at[k + NY + 2]!, at[k + NY + 1]!); }
}
/** A clean bay beside a full one, and an arm that stands between them with its hand on the hammer. */
export function bay(p: Pile) {
  frame(p, -2, 3, [0], [0]); clean(p, -1, { boxes: [0, 1, 2], low: 'panels' }); clean(p, -2, { boxes: [3, 1, 0], low: [2, 0, 1] }); clean(p, 1, { boxes: [1, 0, 3], low: [3, 0, 1] }); hammerBay(p, 0, { boxes: [-1, 1, 2], low: [0, 1] });
  arm(p, { foot: [0.06, 1.56, 1.0], elbow: [0.98, 3.02, 1.1], wrist: [2.52, 1.72, 1.62], fingers: [0.84, -0.50, 0.14], back: [0.40, 0.66, 0.55], s: 1.42, pose: POSE.press });
  return { at: [0.55, 0.78, 0.6] as V };
}

/** A stand-in for the painter's picture: a plain long smooth body, no proposal. It is drawn once, on green, and from then on is only a picture. */
export function standIn(p: Pile) {
  const size = (x: number) => 1.2 * Math.max(0.0001, 1 - (x < -1 ? Math.abs((x + 1) / 5.1) ** 3.4 : Math.abs((x + 1) / 7.2) ** 2.5)) ** (x < -1 ? 0.42 : 0.62), axis = (x: number) => 0.10 * clamp((x + 1) / 7) ** 2;
  p.skin((x, y, z) => { const e = clamp(x, -6.08, 6.18), r = size(e), Y = y - axis(e), a = Math.atan2(Y, Math.abs(z)), low = clamp((-a - 0.30) * 3) * clamp((x + 5.6) * 0.9) * clamp((2.2 - x) * 0.3), back = Math.exp(-(((a - 1.0) / 0.07) ** 2)) * clamp((x + 4.6) * 0.8) * clamp((5.0 - x) * 0.5); return (Math.hypot(Y, z) - r + 0.022 * low * (0.5 + 0.5 * Math.cos(a * 26)) - 0.03 * back) * 0.72 + Math.abs(x - e); }, [-6.4, -1.5, -1.5], [6.5, 1.6, 1.5], 0.034, 'bone', { open: 0.01 });
  return { at: [0.1, 0, 0] as V };
}
