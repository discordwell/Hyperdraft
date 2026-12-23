// The units she is built of: node, strut, rail, clamp, muscle bundle, clear sac, ampoules, rack with its containers, crane arm with a right human hand, and a captured part grown in.
import { add, bone, clamp, cross, dot, egg, len, mix, smin, sub, unit } from './net.ts';
import type { Field, V } from './net.ts';
import { PLAIN, turned } from './pile.ts';
import type { Four, Frame, Pile } from './pile.ts';

export type Strut = { a: V; b: V; r: number; r1?: number };
export type Bones = { struts: Strut[]; nodes: { at: V; r: number }[]; more?: { f: Field; lo: V; hi: V }[]; web?: number };
/** Many bones as one: each place only asks those that are near it. */
export function grown(b: Bones): { f: Field; lo: V; hi: V } {
  const P: { f: Field; lo: V; hi: V }[] = [...(b.more ?? [])], M = 0.35, web = b.web ?? 0.24;
  for (const s of b.struts) { const r = Math.max(s.r, s.r1 ?? s.r); P.push({ f: bone(s.a, s.b, s.r, s.r1 ?? s.r), lo: [0, 1, 2].map((i) => Math.min(s.a[i]!, s.b[i]!) - r) as unknown as V, hi: [0, 1, 2].map((i) => Math.max(s.a[i]!, s.b[i]!) + r) as unknown as V }); }
  for (const n of b.nodes) P.push({ f: egg(n.at, [n.r, n.r, n.r * 0.62]), lo: add(n.at, [-n.r, -n.r, -n.r]), hi: add(n.at, [n.r, n.r, n.r]) });
  const lo = [0, 1, 2].map((i) => Math.min(...P.map((p) => p.lo[i]!)) - 0.1) as unknown as V, hi = [0, 1, 2].map((i) => Math.max(...P.map((p) => p.hi[i]!)) + 0.1) as unknown as V, C = 0.5, n = [0, 1, 2].map((i) => Math.ceil((hi[i]! - lo[i]!) / C) + 1), grid: Field[][] = Array.from({ length: n[0]! * n[1]! * n[2]! }, () => []);
  for (const p of P) { const a = [0, 1, 2].map((i) => Math.max(0, Math.floor((p.lo[i]! - M - lo[i]!) / C))), z = [0, 1, 2].map((i) => Math.min(n[i]! - 1, Math.floor((p.hi[i]! + M - lo[i]!) / C))); for (let k = a[2]!; k <= z[2]!; k++) for (let j = a[1]!; j <= z[1]!; j++) for (let i = a[0]!; i <= z[0]!; i++) { const c: V = [lo[0] + (i + 0.5) * C, lo[1] + (j + 0.5) * C, lo[2] + (k + 0.5) * C]; if (p.f(...c) < C * 0.87 + M) grid[i + n[0]! * (j + n[1]! * k)]!.push(p.f); } }
  return { lo, hi, f: (x, y, z) => { const i = Math.floor((x - lo[0]) / C), j = Math.floor((y - lo[1]) / C), k = Math.floor((z - lo[2]) / C), l = i < 0 || j < 0 || k < 0 || i >= n[0]! || j >= n[1]! || k >= n[2]! ? undefined : grid[i + n[0]! * (j + n[1]! * k)]; let d = M; if (l) for (const f of l) d = smin(d, f(x, y, z), web); return d; } };
}
/** The flat disc on a node, looking out along z. */
export const disc = (p: Pile, at: V, r: number, out = 0) => p.within(turned(at, -Math.PI / 2), () => { p.drum(-0.02, r * 0.86 + out, 0, 0, r * 0.80, 'rack', { n: 40, soft: true }); p.drum(r * 0.86 + out, r * 0.861 + out, 0, 0, r * 0.80, 'rack', { n: 40 }); p.drum(r * 0.86 + out, r * 0.90 + out, 0, 0, r * 0.68, 'disc', { n: 40 }); });
/** A clamp round a rail that runs along x. */
export const clampOn = (p: Pile, at: V, r: number, w = 0.2) => { const id = p.id(); p.drum(at[0] - w / 2, at[0] + w / 2, at[1], at[2], r * 1.45, 'rack', { n: 10, id }); p.box([at[0], at[1], at[2] + r * 1.36], [w * 0.62, r * 1.5, r * 0.5], 'rack', { id }); };

export const BOX: V = [1.0, 0.42, 0.44];
/** A rack along x: `rows` of colours (0 red, 1 yellow, 2 blue, 3 olive, -1 an empty place), its foot at `at` (left, below, middle). */
export function rack(p: Pile, at: V, rows: readonly (readonly number[])[], o: { s?: V; up?: boolean; legs?: number } = {}) {
  const s = o.s ?? BOX, t = 0.055, gap = 0.075, cols = Math.max(...rows.map((r) => r.length)), w = cols * (s[0] + gap) + gap, h = rows.length * (s[1] + 0.02) + 0.04, d = s[2] + 0.04;
  for (const z of [-d / 2, d / 2]) { const id = p.id(); p.box([at[0] + w / 2, at[1] + t / 2, at[2] + z], [w, t, t * 1.1], 'rack', { id }); }
  for (let c = 0; c <= cols; c++) { const x = at[0] + gap / 2 + c * (s[0] + gap); p.box([x, at[1] + t / 2, at[2]], [t, t * 0.9, d], 'rack'); for (const z of [-d / 2, d / 2]) { p.box([x, at[1] + (c === 0 || c === cols ? h : h * 0.45) / 2 + t, at[2] + z], [t, c === 0 || c === cols ? h : h * 0.45, t], 'rack', {}); } }
  for (const c of [0]) { const x = at[0] + gap / 2 + c * (s[0] + gap); p.box([x, at[1] + h + t / 2, at[2]], [t, t, d], 'rack'); p.box([x, at[1] + h * 0.5, at[2]], [t, t, d], 'rack'); }
  if (o.legs !== undefined) for (let c = 0; c < cols; c += 1) p.box([at[0] + w * ((c + 0.5) / cols), at[1] + (o.legs < 0 ? o.legs / 2 : h + o.legs / 2), at[2]], [0.13, Math.abs(o.legs), 0.16], 'rack');
  rows.forEach((r, j) => r.forEach((c, i) => { if (c >= 0) p.box([at[0] + gap + s[0] / 2 + i * (s[0] + gap), at[1] + t + s[1] / 2 + j * (s[1] + 0.02), at[2]], s, 'crate', { tone: c }); }));
}
/** A clear sac. what: 0 a vessel in its fluid, 1 a clutch, 2 full. */
export function sac(p: Pile, at: V, r: V, what: 0 | 1 | 2) {
  const k = Math.min(...r) * 0.92, f: Field = (x, y, z) => { const q: V = [Math.abs(x - at[0]) - (r[0] - k), Math.abs(y - at[1]) - (r[1] - k), Math.abs(z - at[2]) - (r[2] - k)]; return Math.hypot(Math.max(q[0], 0), Math.max(q[1], 0), Math.max(q[2], 0)) + Math.min(0, Math.max(...q)) - k; };
  p.skin(f, add(at, r, -1.12), add(at, r, 1.12), Math.min(...r) / 13, 'sac', { open: 0.4, paint: (q) => [(q[0] - at[0]) / r[0], (q[1] - at[1]) / r[1], what, 0] });
  for (const y of [-1, 1]) for (const x of r[0] > 0.6 ? [-0.45, 0.45] : [0]) p.within(turned([at[0] + x * r[0], at[1] + y * r[1], at[2]], 0, 0, Math.PI / 2), () => p.drum(-0.07, 0.07, 0, 0, 0.075, 'film', { soft: true, n: 14 }));
}
/** Ampoules in a row. */
export const ampoules = (p: Pile, at: V, n: number, h: number, r: number, step = r * 2.3) => { for (let i = 0; i < n; i++) p.within(turned([at[0] + i * step, at[1], at[2]], 0, 0, Math.PI / 2), () => { const id = p.id(); p.drum(-h / 2, h / 2, 0, 0, r, 'tube', { soft: true, n: 18, tone: 0.32 + 0.2 * p.r(), id }); p.drum(h / 2, h / 2 + r * 0.5, 0, 0, r, 'tube', { soft: true, n: 18, r1: r * 0.45, tone: 0, id }); p.drum(h / 2 + r * 0.5, h / 2 + r * 1.3, 0, 0, r * 0.45, 'film', { soft: true, n: 12 }); p.drum(-h / 2 - r * 0.5, -h / 2, 0, 0, r * 0.5, 'tube', { soft: true, n: 18, r1: r, tone: 1, id }); }); };

// ---- the arm and its hand ----
export type Pose = { /** how far each finger is bent at its three joints, in degrees, from the first finger to the little one */ bend: readonly (readonly [number, number, number])[]; spread: number; /** the thumb: 0 beside the hand, 1 across before it; and its own bend */ thumb: number; tuck: number };
const all = (a: number, b: number, c: number, step = 3): Pose['bend'] => [0, 1, 2, 3].map((i) => [a + i * step, b + i * step, c] as const);
export const POSE = { open: { bend: all(-4, 12, 8, 2), spread: 1.25, thumb: 0.1, tuck: 0.1 }, rest: { bend: all(10, 26, 14, 4), spread: 0.7, thumb: 0.25, tuck: 0.2 }, press: { bend: all(16, 26, 16, 2), spread: 0.9, thumb: 0.3, tuck: 0.15 }, grip: { bend: all(46, 58, 34, 3), spread: 0.35, thumb: 0.95, tuck: 0.5 }, fist: { bend: all(76, 92, 58, 2), spread: 0.1, thumb: 1.0, tuck: 0.85 } } satisfies Record<string, Pose>;
export type PoseName = keyof typeof POSE;
export const poseBetween = (a: Pose, b: Pose, t: number): Pose => ({ bend: a.bend.map((q, i) => q.map((v, j) => v + (b.bend[i]![j]! - v) * t) as unknown as [number, number, number]), spread: a.spread + (b.spread - a.spread) * t, thumb: a.thumb + (b.thumb - a.thumb) * t, tuck: a.tuck + (b.tuck - a.tuck) * t });

type HandShape = { palm: Field; fingers: { f: Field; joints: { at: V; d: V; r: number }[] }[]; nails: Field; ends: V[]; f: Field };
/** A right hand. `h`: where its wrist is; Y along the fingers, Z out of its back, so that the thumb is at -X. `s`: from the wrist to the tip of the middle finger. */
export function hand(h: Frame, s: number, pose: Pose): HandShape {
  const W = (x: number, y: number, z: number): V => add(add(add(h.o, h.X, x * s), h.Y, y * s), h.Z, z * s), D = (x: number, y: number, z: number): V => add(add([h.X[0] * x, h.X[1] * x, h.X[2] * x], h.Y, y), h.Z, z);
  const base = [[-0.135, 0.495, 0.004], [-0.042, 0.52, 0.016], [0.05, 0.5, 0.010], [0.13, 0.45, -0.006]] as const, L = [[0.245, 0.150, 0.115], [0.275, 0.172, 0.12], [0.255, 0.160, 0.118], [0.195, 0.118, 0.103]] as const, R = [0.0455, 0.0470, 0.0445, 0.0390] as const, fan = [-0.11, -0.025, 0.055, 0.15] as const;
  const inner: Field[] = [], nailF: Field[] = [], fingers: HandShape['fingers'] = [], ends: V[] = [], rad = Math.PI / 180;
  const chain = (at: V, d0: V, n0: V, lens: readonly number[], bends: readonly number[], r: readonly number[], nail: number) => {
    let p = at, a = 0; const parts: Field[] = [], joints: { at: V; d: V; r: number }[] = [];
    lens.forEach((l, i) => { a += bends[i]! * rad; const d = add([d0[0] * Math.cos(a), d0[1] * Math.cos(a), d0[2] * Math.cos(a)], n0, -Math.sin(a)), n = add([n0[0] * Math.cos(a), n0[1] * Math.cos(a), n0[2] * Math.cos(a)], d0, Math.sin(a)), q = add(p, d, l * s), rA = r[i]! * s, rB = r[i + 1]! * s;
      // a finger is not a pipe: thinner between its joints, a pad below, flat above
      parts.push(bone(p, add(p, d, l * s * 0.5), rA, (rA + rB) * 0.482)); parts.push(bone(add(p, d, l * s * 0.5), q, (rA + rB) * 0.482, rB)); parts.push(egg(add(add(p, d, l * s * 0.5), n, -rA * 0.34), [rA * 0.78, l * s * 0.42, rA * 0.72], cross(d, n), d, n)); if (i > 0) { parts.push(egg(add(p, n, rA * 0.12), [rA * 0.94, rA * 1.3, rA * 0.90], cross(d, n), d, n)); joints.push({ at: add(p, n, rA), d, r: rA }); }
      if (i === lens.length - 1) { const c = add(add(p, d, l * s * 0.80), n, rB * 0.80); nailF.push(egg(c, [rB * 0.78, l * s * 0.36, rB * 0.32], cross(d, n), d, n)); ends.push(add(q, d, rB)); }
      p = q; }); void nail;
    fingers.push({ joints, f: (x, y, z) => { let v = 9; for (const f of parts) v = smin(v, f(x, y, z), 0.032 * s); return v; } });
  };
  base.forEach((b, i) => { const t = fan[i]! * pose.spread, r = R[i]!; chain(W(b[0]!, b[1]!, b[2]!), D(Math.sin(t), Math.cos(t), 0), h.Z, L[i]!, pose.bend[i]!, [r * 1.04, r, r * 0.9, r * 0.78], 1); });
  // the thumb: its ball in the palm, and three bones that swing before the hand
  const k = pose.thumb, td = unit(D(-0.62 + 0.42 * k, 0.74 - 0.10 * k, -0.22 - 0.62 * k)), tn = unit(cross(td, unit(D(0.30 + 0.5 * k, 0.55, -0.35 + 0.9 * k)))), side = dot(tn, D(-0.5, 0, 0.85 - k)) < 0 ? ([-tn[0], -tn[1], -tn[2]] as V) : tn;
  chain(W(-0.095, 0.105, -0.022), td, side, [0.21, 0.165, 0.125], [0, 8 + 30 * pose.tuck, 6 + 38 * pose.tuck], [0.078, 0.057, 0.053, 0.041], 1);
  // the palm, and the back of the hand with its long bones and tendons
  const wrist: V[] = [W(-0.05, -0.03, 0), W(-0.018, -0.03, 0.006), W(0.018, -0.03, 0.006), W(0.05, -0.03, 0)]; base.forEach((b, i) => { inner.push(bone(wrist[i]!, W(b[0], b[1] - 0.015, b[2] - 0.004), 0.058 * s, (R[i]! + 0.004) * s)); });
  const palmy = egg(W(0.0, 0.29, -0.028), [0.175 * s, 0.255 * s, 0.062 * s], h.X, h.Y, h.Z), heel = egg(W(0.085, 0.17, -0.035), [0.075 * s, 0.17 * s, 0.062 * s], h.X, h.Y, h.Z), web = egg(W(-0.13, 0.27, -0.03), [0.075 * s, 0.13 * s, 0.032 * s], h.X, h.Y, h.Z);
  const fist = clamp((pose.bend[1]![0] - 20) / 55), cords = base.map((b, i) => bone(W(b[0] * 0.30, 0.05, 0.046), W(b[0], b[1] - 0.03, b[2] + R[i]! * 0.80), 0.010 * s, 0.013 * s)), knob = base.map((b, i) => egg(W(b[0], b[1] - 0.004 + 0.012 * fist, b[2] + R[i]! * (0.46 + 0.16 * fist)), [R[i]! * 0.78 * s, R[i]! * 1.5 * s, R[i]! * 0.62 * s], h.X, h.Y, h.Z));
  const palm: Field = (x, y, z) => { let v = 9; for (const f of inner) v = smin(v, f(x, y, z), 0.055 * s); v = smin(v, palmy(x, y, z), 0.05 * s); v = smin(v, heel(x, y, z), 0.05 * s); v = smin(v, web(x, y, z), 0.05 * s); for (const f of cords) v = smin(v, f(x, y, z), 0.026 * s); for (const f of knob) v = smin(v, f(x, y, z), 0.026 * s); return v; };
  const nails: Field = (x, y, z) => { let v = 9; for (const f of nailF) v = Math.min(v, f(x, y, z)); return v; };
  return { palm, fingers, nails, ends, f: (x, y, z) => { const p = palm(x, y, z); let v = p; fingers.forEach((q, i) => { v = Math.min(v, smin(p, q.f(x, y, z), (i === 4 ? 0.085 : 0.040) * s)); }); return Math.min(v, nails(x, y, z)); } };
}
export type Arm = { foot: V; elbow: V; wrist: V; /** which way the fingers point, and which way the back of the hand looks */ fingers: V; back: V; s: number; pose: Pose; cell?: number };
/** An arm that stands on her like a harbour crane: a bone foot, open muscle above it, and from the elbow on a closed skin with a hand. */
export function arm(p: Pile, a: Arm) {
  const Y = unit(a.fingers), Z = unit(sub(a.back, [Y[0] * dot(a.back, Y), Y[1] * dot(a.back, Y), Y[2] * dot(a.back, Y)])), X = cross(Y, Z), h = hand({ o: a.wrist, X, Y, Z }, a.s, a.pose), s = a.s;
  const fd = unit(sub(a.wrist, a.elbow)), ud = unit(sub(a.elbow, a.foot)), L = len(sub(a.wrist, a.elbow)), fold = unit(sub(ud, fd)), out = unit(add(ud, fd, -1)); void fold;
  const across = unit(cross(fd, [0, 0, 1])), belly = dot(across, sub(a.foot, a.elbow)) > 0 ? across : ([-across[0], -across[1], -across[2]] as V), sk: Field[] = [];
  // two bones in the forearm, thick below the elbow, slender and broad at the wrist
  sk.push(bone(add(a.elbow, fd, 0.05), add(a.elbow, fd, L * 0.36), 0.125 * s, 0.160 * s), bone(add(a.elbow, fd, L * 0.36), add(add(a.wrist, X, 0.022 * s), Y, -0.02 * s), 0.168 * s, 0.070 * s), bone(add(a.elbow, fd, L * 0.36), add(add(a.wrist, X, -0.026 * s), Y, -0.02 * s), 0.150 * s, 0.072 * s), egg(add(add(a.elbow, fd, L * 0.22), belly, 0.07 * s), [0.13 * s, L * 0.24, 0.15 * s], cross(fd, belly), fd, belly));
  // the point of the elbow, and the two edges of the skin that run down beside the open muscle to the foot
  const U = len(sub(a.elbow, a.foot)), un = unit(cross(ud, [0, 0, 1])), outer = dot(un, fd) < 0 ? un : ([-un[0], -un[1], -un[2]] as V), edge = (k: number, w0: number, w1: number, z: number) => { const at = (t: number, q: number): V => add(add(add(a.foot, ud, U * t), outer, k * q), [0, 0, z]); return [bone(at(0.02, 0.24), at(0.5, 0.21), w0, w1), bone(at(0.5, 0.21), add(add(a.elbow, outer, k * 0.05 * s), [0, 0, z * 0.6]), w1, 0.10 * s)]; };
  sk.push(egg(add(a.elbow, out, 0.0), [0.125 * s, 0.125 * s, 0.135 * s]), ...edge(1.12, 0.10, 0.085, 0.10), ...edge(-1.05, 0.085, 0.07, 0.06));
  const skin: Field = (x, y, z) => { let v = 9; for (const f of sk) v = smin(v, f(x, y, z), 0.16 * s); return v; }, f: Field = (x, y, z) => { const v = skin(x, y, z), w = (x - a.wrist[0]) * fd[0] + (y - a.wrist[1]) * fd[1] + (z - a.wrist[2]) * fd[2]; return w < -0.5 * s ? v : smin(v, h.f(x, y, z), 0.05 * s); };
  const pts: V[] = [a.foot, a.elbow, a.wrist, ...h.ends, add(a.wrist, Y, 0.6 * s)], lo = [0, 1, 2].map((i) => Math.min(...pts.map((q) => q[i]!)) - 0.42) as unknown as V, hi = [0, 1, 2].map((i) => Math.max(...pts.map((q) => q[i]!)) + 0.42) as unknown as V;
  p.skin(f, lo, hi, a.cell ?? 0.0125 * s, 'skin', { open: 0.35, paint: (q, n): Four => { const nail = h.nails(...q); let c = 9, w = 0; for (const g of h.fingers) for (const j of g.joints) { const d = sub(q, j.at), along = dot(d, j.d); if (Math.abs(along) < j.r * 0.9 && len(d) < j.r * 1.15) { c = Math.min(c, Math.abs(Math.abs(along) - j.r * 0.22)); w = 1; } } void n; return [Math.max(nail - 0.004 * s, -1), Math.min(c, 0.2), w, 0]; } });
  // the muscle between the edges, from the foot to the inside of the forearm
  const M = (t: number, k: number, z: number): V => add(add(add(a.foot, ud, U * t), outer, k), [0, 0, z]), into = add(add(a.elbow, fd, L * 0.30), belly, 0.05 * s); for (const [k, z, n] of [[0.10, 0.02, 8], [-0.09, 0.04, 8], [0.01, 0.0, 7]] as const) p.bundle([M(-0.06, k * 1.1, z), M(0.35, k, z * 1.4), M(0.72, k - 0.03, z * 1.3), mix(M(0.95, k - 0.10, z * 0.4), into, 0.35), into], [0.11, 0.165 * Math.min(1.1, s / 1.4 + 0.1), 0.05], n, 'muscle', { twist: 0.5 });
  return h;
}

/** The hammer of a Melk ship, along x from its base at 0 to its head: a drum, rods, rails and a block. Nothing of hers. */
export function hammer(p: Pile, back = 0) {
  const S = 'slate' as const, k = back;
  p.drum(-0.32, 0.10, 0, 0, 0.98, S, { n: 32, tone: -0.02 }); p.drum(0.10, 0.20, 0, 0, 0.86, S, { n: 32, tone: -0.10 }); p.drum(0.20, 0.26, 0, 0, 0.62, S, { n: 8, tone: 0.05 });
  p.drum(0.26, 0.66, 0.16, 0.16, 0.40, S, { n: 10, tone: 0.06 }); p.drum(0.66, 0.90, 0.16, 0.16, 0.26, S, { n: 8, tone: 0.1 }); p.drum(0.90, 1.12, 0.16, 0.16, 0.20, S, { n: 6, tone: 0.02 });
  p.drum(1.0, 2.62 - k, 0.16, 0.16, 0.098, 'pale', { n: 8 });
  p.prism([[2.45 - k, -0.10], [3.30 - k, -0.10], [3.30 - k, 0.42], [2.62 - k, 0.42], [2.45 - k, 0.32]], -0.2, 0.52, S, { bevel: 0.04, tone: 0.04 });
  for (const [y, z, h, d, t] of [[0.70, 0.28, 0.19, 0.24, 0.02], [0.62, -0.34, 0.16, 0.2, -0.12], [-0.28, 0.42, 0.15, 0.2, 0.05], [-0.66, 0.46, 0.20, 0.3, 0.02]] as const) { p.box([1.9, y, z], [3.6, h, d], S, { tone: t }); p.box([0.55, y, z], [0.62, h * 1.35, d * 1.35], S, { tone: t + 0.05 }); p.box([3.15, y, z], [0.5, h * 1.3, d * 1.3], S, { tone: t + 0.04 }); }
  p.box([1.7, 0.25, -0.5], [3.2, 0.9, 0.1], S, { tone: -0.3, ao: 0.6 }); for (const x of [1.35, 2.2]) p.box([x, 0.2, -0.36], [0.16, 1.1, 0.12], S, { tone: -0.1 });
  // two panels of sockets, where her threads go in
  const sockets: V[] = []; for (const [x, y, n] of [[1.55, -0.24, 6], [1.85, -0.72, 5]] as const) { p.box([x + n * 0.075, y, 0.60], [n * 0.15 + 0.18, 0.24, 0.16], S, { tone: 0.06 }); p.box([x + n * 0.075, y, 0.683], [n * 0.15 + 0.06, 0.14, 0.012], S, { tone: -0.3 }); for (let i = 0; i < n; i++) { const c: V = [x + 0.075 + i * 0.15, y, 0.70]; p.box(c, [0.095, 0.10, 0.03], 'pale', {}); sockets.push(add(c, [0, 0, 0.02])); } }
  // the head: one block, its corner cut off, a sunk field in the cut
  const x0 = 3.45 - k, x1 = 4.55 - k, x2 = 5.25 - k, id = p.id(), a = 0.98, b = -0.95, q = 0.82, q2 = 0.02, H = -0.55; void H;
  p.hex([[x0, b, -0.6], [x1, b, -0.6], [x0, a, -0.6], [x1, a, -0.6], [x0, b, q], [x1, b, q], [x0, a - 0.30, q], [x1, a - 0.30, q]], S, { id, tone: 0 });
  p.hex([[x1, b, -0.6], [x2, b + 0.16, -0.6], [x1, a, -0.6], [x2, a - 0.22, -0.6], [x1, b, q], [x2, b + 0.16, q2], [x1, a - 0.30, q], [x2, a - 0.34, q2]], S, { id, tone: -0.08 });
  const on = (u: number, v: number, w: number): V => { const y0 = b + 0.16 * u, y1 = a - 0.30 - 0.04 * u, n = unit([q - q2, 0, x2 - x1]); return add([x1 + (x2 - x1) * u, y0 + (y1 - y0) * v, q + (q2 - q) * u], n, w); }, fr = [[0.24, 0.24], [0.80, 0.24], [0.80, 0.78], [0.24, 0.78]] as const, fi = [[0.33, 0.33], [0.71, 0.33], [0.71, 0.69], [0.33, 0.69]] as const;
  fr.forEach((c, i) => { const c2 = fr[(i + 1) % 4]!, d = fi[i]!, d2 = fi[(i + 1) % 4]!; p.face([on(c[0], c[1], 0.012), on(c2[0], c2[1], 0.012), on(d2[0], d2[1], 0.013), on(d[0], d[1], 0.013)], S, [-0.2, 0.03, 0.10, -0.12][i]!, p.id(), on(0.5, 0.5, -1)); }); p.face(fi.map((c) => on(c[0], c[1], 0.014)), S, -0.05, p.id(), on(0.5, 0.5, -1));
  p.prism([[x0 - 0.26, 0.36], [x0 + 0.12, 0.36], [x0 + 0.12, 0.62], [x0 - 0.02, 0.62], [x0 - 0.02, 0.98], [x0 - 0.26, 0.98]], -0.3, q + 0.06, S, { tone: 0.05, bevel: 0.03 }); p.prism([[x0 - 0.30, -0.95], [x0 + 0.30, -0.95], [x0 + 0.30, -0.60], [x0 - 0.02, -0.60], [x0 - 0.02, -0.24], [x0 - 0.30, -0.24]], -0.3, q + 0.05, S, { tone: 0.03, bevel: 0.03 });
  return sockets;
}
export { PLAIN };
