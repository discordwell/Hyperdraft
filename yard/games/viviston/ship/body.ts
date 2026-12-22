// Her body: the long gentle hull, the cage of ribs and the crates it holds, and how all of it thickens and hardens as she grows.
import { LAYER } from './field.ts';
import type { V3 } from './sculpt.ts';
import { Sculpt, add, clamp, inFrame, lerp, mix, mul, rng, smooth, unit } from './sculpt.ts';
import type { Frame } from './sculpt.ts';

export type Crate = { readonly c: V3; readonly x: V3; readonly y: V3; readonly a: number; readonly b: number; readonly d: number; readonly paint: number; readonly seed: number; readonly part: number };
/** A place on her that something has taken: where along x, which way round (radians from the back), how large. */
export type Taken = { readonly x: number; readonly phi: number; readonly size: number; readonly mass: number };

/** Where along x a place 0..1 (bow to stern) is. */
export const alongX = (at: number) => 8.4 - 16.6 * at;

// x, up, down, half width, centre: as she sets out, and as she ends
const GENTLE: readonly (readonly [number, number, number, number, number])[] = [
  [9.35, 0.12, 0.1, 0.12, -0.42], [9.0, 0.5, 0.5, 0.5, -0.36], [8.2, 0.95, 0.98, 0.92, -0.24], [7.2, 1.3, 1.4, 1.22, -0.12], [6.1, 1.55, 1.68, 1.42, -0.03], [5.0, 1.7, 1.78, 1.52, 0], [3, 1.78, 1.82, 1.56, 0.02],
  [0, 1.8, 1.84, 1.58, 0.03], [-3, 1.74, 1.72, 1.54, 0.04], [-5.0, 1.52, 1.42, 1.36, 0.08], [-6.2, 1.12, 1.0, 1.0, 0.14], [-7.3, 0.74, 0.68, 0.7, 0.2], [-8.3, 0.62, 0.6, 0.72, 0.22], [-9.1, 0.5, 0.5, 0.66, 0.2], [-9.4, 0.16, 0.16, 0.3, 0.2]];
const TERRIBLE: typeof GENTLE = [
  [10.9, 0.1, 0.1, 0.08, -0.95], [10.3, 0.4, 0.36, 0.34, -0.85], [9.2, 0.86, 0.8, 0.66, -0.62], [7.8, 1.42, 1.3, 1.05, -0.35], [6.2, 2.0, 1.75, 1.5, -0.08], [4.6, 2.2, 1.95, 1.85, 0.1], [2.6, 2.3, 2.05, 1.95, 0.18],
  [0, 2.2, 2.1, 1.86, 0.16], [-3, 2.02, 1.9, 1.7, 0.06], [-5.0, 1.72, 1.5, 1.42, -0.02], [-6.6, 1.24, 1.05, 1.02, -0.02], [-8.0, 0.86, 0.75, 0.78, 0.1], [-9.3, 0.66, 0.6, 0.72, 0.28], [-10.3, 0.5, 0.45, 0.6, 0.42], [-10.7, 0.12, 0.12, 0.24, 0.46]];

function sample(t: typeof GENTLE, x: number, v: 1 | 2 | 3 | 4): number {
  if (x >= t[0]![0]) return t[0]![v];
  for (let i = 0; i < t.length - 1; i++) {
    const a = t[i]!, b = t[i + 1]!;
    if (x <= a[0] && x >= b[0]) return lerp(a[v], b[v], smooth(0, 1, (a[0] - x) / (a[0] - b[0])) * 0.35 + 0.65 * ((a[0] - x) / (a[0] - b[0])));
  }
  return t[t.length - 1]![v];
}

export class Body {
  /** 0 as she set out .. 1 the horror, in steps */
  readonly g: number;
  private readonly taken: readonly Taken[];
  constructor(g: number, taken: readonly Taken[]) { this.g = g; this.taken = taken; }
  /** how much has grown near x: 0..1 */
  mass(x: number): number {
    let s = 0;
    for (const t of this.taken) { const d = Math.abs(t.x - x) / 1.9; if (d < 1) s += t.mass * (1 - d * d) * (1 - d * d); }
    return 1 - Math.exp(-s * 0.55);
  }
  bow() { return lerp(9.35, 10.9, this.g); }
  stern() { return lerp(-9.4, -10.7, this.g); }
  /** her posture: the line her middle follows */
  mid(x: number): number {
    const arch = lerp(0.1, 0.55, this.g);
    return lerp(sample(GENTLE, x, 4), sample(TERRIBLE, x, 4), this.g) + arch * (Math.cos(x * 0.19 - 0.25 * this.g) - 0.75);
  }
  up(x: number) { return lerp(sample(GENTLE, x, 1), sample(TERRIBLE, x, 1), this.g); }
  down(x: number) { return lerp(sample(GENTLE, x, 2), sample(TERRIBLE, x, 2), this.g); }
  wide(x: number) { return lerp(sample(GENTLE, x, 3), sample(TERRIBLE, x, 3), this.g); }
  /** a point on her outline at x, phi from the back round by starboard, `r` of the way out */
  at(x: number, phi: number, r = 1): V3 {
    const c = Math.cos(phi), s = Math.sin(phi), b = c > 0 ? this.up(x) : this.down(x), w = this.wide(x);
    const k = r / Math.sqrt((c / b) ** 2 + (s / w) ** 2);
    return [x, this.mid(x) + c * k, s * k];
  }
  frame(x: number, phi: number, z: number, sink = 0.93): Frame {
    const o = this.at(x, phi, sink), a = this.at(x + 0.25, phi), b = this.at(x - 0.25, phi), p = this.at(x, phi - 0.08), q = this.at(x, phi + 0.08);
    const f = unit([a[0] - b[0], a[1] - b[1], a[2] - b[2]]), t = unit([q[0] - p[0], q[1] - p[1], q[2] - p[2]]);
    const n = unit([f[1] * -t[2] - f[2] * -t[1], f[2] * -t[0] - f[0] * -t[2], f[0] * -t[1] - f[1] * -t[0]]);
    const s: V3 = [f[1] * n[2] - f[2] * n[1], f[2] * n[0] - f[0] * n[2], f[0] * n[1] - f[1] * n[0]];
    return { o, f, n, s, z };
  }
}

const BAYS = 5, ROWS = 5, CAGE = 5.0, PITCH = (CAGE * 2) / BAYS;

export function growBody(S: Sculpt, B: Body, crates: Crate[], taken: readonly Taken[], count: number, seed: string): void {
  const g = B.g, mid = (x: number) => B.mid(x);
  S.part = 0;
  const st = (x: number, k: number): [number, number, number, number, number, number] => [x, mid(x), 0, B.up(x) * k, B.down(x) * k, B.wide(x) * k];

  // ---- head: closes round the front of the cage like a lip
  const nose = B.bow(), H: [number, number, number, number, number, number][] = [st(CAGE - 0.55, 0.62), st(CAGE - 0.3, 0.9), st(CAGE, 0.99)];
  for (let x = CAGE + 0.5; x < nose; x += 0.45) H.push(st(x, 1));
  H.push(st(nose, 1));
  S.loft(H, { k: 0.3, pleat: lerp(0.075, 0.05, g), pleats: 9, from: CAGE - 0.4, to: nose - 0.6 });
  // ---- tail
  const end = B.stern(), T: [number, number, number, number, number, number][] = [st(-CAGE + 0.55, 0.6), st(-CAGE + 0.3, 0.88), st(-CAGE, 0.97)];
  for (let x = -CAGE - 0.45; x > end; x -= 0.45) T.push(st(x, 1));
  T.push(st(end, 1));
  S.loft(T, { k: 0.3, ring: 0.022, rings: 1.9 });
  // ---- back and keel: what holds the cage
  const L: [number, number, number, number, number, number][] = [], K: typeof L = [], C: typeof L = [];
  let core = false;
  for (let x = -CAGE - 0.9; x <= CAGE + 0.95; x += 0.5) {
    const m = B.mass(x), sag = 0.05 * Math.sin(x * 2.5);
    L.push([x, mid(x) + B.up(x) - lerp(0.34, 0.5, m), 0, lerp(0.34, 0.5, m), lerp(0.36, 0.6, m), lerp(0.62, 0.95, m)]);
    K.push([x, mid(x) - B.down(x) + lerp(0.32, 0.55, m), 0, lerp(0.3, 0.6, m), lerp(0.36, 0.55, m) + sag, lerp(0.66, 1.0, m)]);
    const r = m < 0.04 ? 0.35 : lerp(0.5, 0.95, Math.sqrt(m));
    if (m >= 0.04) core = true;
    C.push([x, mid(x), 0, B.up(x) * r, B.down(x) * r, B.wide(x) * r]);
  }
  S.loft(L, { k: 0.28, ring: 0.02, rings: 1.9 });
  S.loft(K, { k: 0.28, pleat: 0.05, pleats: 5, from: -CAGE - 1, to: CAGE + 1 });
  if (core) S.loft(C, { k: 0.3, is: 'raw', ring: 0.03, rings: 1.3 });

  // ---- vertebrae under the skin of the back; later they come through it
  const r = rng(`${seed}back`);
  for (let x = nose - 1.7; x > end + 0.7; x -= lerp(0.5, 0.56, g)) {
    const m = B.mass(x), y = mid(x) + B.up(x), t = smooth(end, end + 3, x) * smooth(nose, nose - 3, x), h = (0.07 + 0.1 * m + 0.75 * g * m * (0.55 + 0.45 * Math.sin(x * 1.7 + 1))) * (0.4 + 0.6 * t);
    S.tube([[x + 0.12, y - 0.2, 0], [x, y + 0.02 + h * 0.3, 0], [x - 0.16 - h * 0.55, y + 0.03 + h, 0]], [0.17, 0.11, lerp(0.07, 0.022, Math.max(g, m * 0.6))], { k: 0.14, is: h > 0.25 ? 'horn' : 'skin', flat: 1.35, blade: [0, 0, 1], fine: 3 });
  }

  // ---- ribs
  const rr = rng(`${seed}ribs`);
  for (let i = 0; i <= BAYS * 2; i++) {
    const x = CAGE - (i * PITCH) / 2, major = i % 2 === 0, m = B.mass(x);
    for (const s of [1, -1]) {
      const j = (rr() - 0.5) * 0.1, w = (major ? 0.165 : 0.1) * lerp(1, 1.25, m), rake = lerp(0.35, 0.75, g) * (major ? 1 : 0.8), out = 1.0 + 0.06 * m;
      const P: V3[] = [];
      for (let q = 0; q <= 6; q++) {
        const phi = lerp(0.14, 2.86, q / 6) * s, lift = Math.sin((q / 6) * Math.PI);
        const p = B.at(x + j - rake * lift * 0.5 + 0.18, phi, out + 0.045 * lift);
        P.push([p[0], p[1], p[2]]);
      }
      S.tube(P, [w * 1.5, w * 1.15, w, w * 0.95, w * 0.9, w * 0.95, w * 1.4], { k: 0.16, is: major ? 'bone' : 'tendon', flat: 1.5, blade: unit([0, 0.3, s]), fine: 4, ring: 0.008, rings: 2.3 });
      // the flesh that carries the rib, at the back and at the keel
      S.tube([B.at(x + 0.5, 0.1 * s, 0.93), B.at(x + 0.16, 0.42 * s, 1.0), B.at(x - rake * 0.2, 0.95 * s, 1.0)], [0.2, 0.16, 0.03], { k: 0.22, fine: 3 });
      S.tube([B.at(x + 0.35, 2.98 * s, 0.93), B.at(x + 0.1, 2.6 * s, 1.0), B.at(x - rake * 0.2, 2.1 * s, 1.0)], [0.2, 0.15, 0.03], { k: 0.22, fine: 3 });
      // fingers that lap the crates' edges
      if (major && i > 0 && i < BAYS * 2) for (const [ph, d] of [[1.15, 0.7], [1.62, -0.62], [2.05, 0.6]] as const) {
        const a = B.at(x - rake * 0.42, ph * s, 1.03);
        S.tube([a, B.at(x - rake * 0.42 + d * 0.45, (ph + 0.07) * s, 0.99), B.at(x - rake * 0.42 + d * (0.8 + 0.3 * rr()), (ph + 0.02 + 0.1 * rr()) * s, 0.93)], [0.075, 0.052, 0.022], { k: 0.12, is: 'tendon', fine: 4 });
      }
    }
  }
  // ---- long tendons lashed from rib to rib
  for (const s of [1, -1]) for (const ph of [0.72, 1.32, 1.86, 2.4]) {
    const P: V3[] = [];
    for (let i = 0; i <= BAYS * 2 + 2; i++) { const x = CAGE + 0.6 - (i * (PITCH / 2) * (BAYS * 2 + 1.2)) / (BAYS * 2 + 2); P.push(B.at(x, (ph + 0.05 * Math.sin(i * 1.9 + ph * 7)) * s, i % 2 ? 1.0 : 1.045)); }
    S.tube(P, P.map((_, i) => (i === 0 || i === P.length - 1 ? 0.09 : 0.043 + 0.012 * Math.sin(i * 2.3 + ph))), { k: 0.1, is: 'tendon', fine: 3 });
  }
  // ---- skin between the ribs, high up, like the web of a foot
  for (let i = 0; i < BAYS * 2; i++) for (const s of [1, -1]) {
    const xa = CAGE - (i * PITCH) / 2 + 0.05, xb = xa - PITCH / 2, q = r();
    const reach = lerp(0.55, 1.15, q) * lerp(1, 1.5, B.mass(xa));
    S.sheet(10, 9, (u, v) => { const x = lerp(xa, xb, u), dip = 1 - 0.42 * Math.sin(u * Math.PI), phi = 0.3 + reach * v * dip; return B.at(x - 0.24 * Math.sin((phi / 3) * Math.PI), phi * s, 1.015 - 0.05 * Math.sin(u * Math.PI) * (0.4 + v)); }, { is: 'wet', free: (u, v) => 0.25 * v * Math.sin(u * Math.PI), fade: (_u, v) => 1 - 0.35 * smooth(0.75, 1, v) });
  }

  // ---- the face: a long shut mouth, small eyes in a row, a blowhole
  const mx = nose;
  for (const s of [1, -1]) {
    const P: V3[] = [];
    for (let i = 0; i <= 6; i++) { const t = i / 6; P.push(B.at(mx - 0.25 - t * 3.3, (1.68 + 0.16 * Math.sin(t * 3.1) - 0.35 * t * t) * s, 1.0)); }
    S.tube(P, [0.05, 0.05, 0.055, 0.055, 0.05, 0.04, 0.012], { is: 'wet', layer: LAYER.CUT, k: 0.09, fine: 4 });
    // the lip above it
    S.tube(P.map((p) => add(p, [0, 0.13, 0.0])), [0.05, 0.075, 0.09, 0.09, 0.08, 0.06, 0.02], { k: 0.16, fine: 4 });
    // lights along her side: somebody is home
    for (let i = 0; i < 13; i++) {
      const x = mx - 1.5 - i * 0.24, p = B.at(x, (1.28 - 0.012 * i) * s, 0.985), n = unit([0.1, 0.1, s]);
      S.sac(p, n, [1, 0, 0], 0.035, 0.05, 0.038, { is: 'wet', glow: 0.9, k: 0.025, layer: LAYER.INNER });
    }
    // steering fins
    fin(S, B, 4.9, 2.0 * s, 1.5 + 0.7 * g, s, 0.9);
    fin(S, B, -7.6, 1.45 * s, 2.0 + 0.9 * g, s, 1.25);
    // folds behind the jaw
    for (let i = 0; i < 3; i++) { const x = CAGE + 0.55 + i * 0.3, Q: V3[] = []; for (let q = 0; q <= 5; q++) Q.push(B.at(x - 0.2 * Math.sin((q / 5) * 3.1), lerp(0.5, 2.3, q / 5) * s, 1.0)); S.tube(Q, [0.02, 0.06, 0.075, 0.075, 0.06, 0.02], { k: 0.12, fine: 3 }); }
  }

  // ---- three soft nozzles at the stern
  const e = end + 0.5;
  for (const [dy, dz, q] of [[0.3, 0, 1], [-0.18, 0.4, 0.86], [-0.18, -0.4, 0.86]] as const) {
    const a: V3 = [e + 0.9, mid(e + 0.9) + dy * 0.6, dz * 0.6], b: V3 = [e - 0.1, mid(e) + dy, dz], c: V3 = [e - 0.75 * q, mid(e) + dy * 1.25, dz * 1.3], w = lerp(1, 1.25, g) * q;
    S.tube([a, b, c], [0.3 * w, 0.33 * w, 0.42 * w], { k: 0.16, ring: 0.022, rings: 3.4, fine: 4 });
    const dir = unit([c[0] - b[0], c[1] - b[1], c[2] - b[2]]);
    S.tube([mix(b, c, 0.1), add(c, mul(dir, 0.5))], [0.12 * w, 0.42 * w], { is: 'wet', layer: LAYER.CUT, k: 0.06, glow: 0.25, fine: 3 });
    S.sac(mix(b, c, 0.12), dir, [0, 1, 0], 0.1, 0.17 * w, 0.17 * w, { is: 'wet', layer: LAYER.INNER, glow: 1, k: 0.06 });
  }

  // ---- crates: row on row, but not where something has grown
  const rc = rng(`${seed}crates`);
  const a = PITCH / 2 - 0.075, b = 0.205, d = 0.2, fewer = clamp((count - 6) / 62);
  for (let bay = 0; bay < BAYS; bay++) for (let row = 0; row < ROWS; row++) for (let col = 0; col < 6; col++) {
    const half = [3, 5, 6, 5, 4][row]! / 2, z = (col - 2.5) * 0.425, seedAt = rc(), paint = rc(), jx = (rc() - 0.5) * 0.05;
    if (Math.abs(col - 2.5) > half) continue;
    const x = CAGE - PITCH * (bay + 0.5) + jx, y = mid(x) + 0.03 + (2 - row) * 0.43, phi = Math.atan2(z, y - mid(x));
    if (seedAt < fewer * 0.97) continue;
    let gone = false;
    for (const t of taken) { let dp = Math.abs(t.phi - phi); if (dp > Math.PI) dp = 2 * Math.PI - dp; if (Math.hypot(Math.max(0, Math.abs(t.x - x) - 0.75), dp * 1.35) < 0.72 * t.size) gone = true; }
    if (gone) continue;
    const slope = (mid(x + 0.5) - mid(x - 0.5)), X = unit([1, slope, 0]);
    const c: V3 = [x, y, z];
    crates.push({ c, x: X, y: [0, 1, 0], a, b, d, paint, seed: seedAt, part: 0 });
    S.crate(c, X, [0, 1, 0], a, b, d);
  }
}

/** A fin: rods of bone with skin between. */
function fin(S: Sculpt, B: Body, x: number, phi: number, size: number, side: number, sweep: number): void {
  const F = B.frame(x, phi, size), rods: V3[][] = [], n = 5;
  const outv: V3 = unit([0, -0.18, side]);
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), root = add(F.o, [0.32 * size * (0.5 - t), 0, 0]), long = size * lerp(1, 0.42, t ** 1.4);
    const dir = unit([-lerp(0.55, 1.25, t) * sweep, -0.2, side]);
    rods.push([root, add(root, add(mul(outv, long * 0.4), [-0.08 * size, 0, 0])), add(root, mul(dir, long))]);
  }
  rods.forEach((q, i) => S.tube(q, [lerp(0.13, 0.07, i / 4) * size * 0.8, 0.055 * size, 0.014], { k: 0.12, is: 'skin', u0: 0, u1: 0.25, fine: 4 }));
  const at = (q: V3[], v: number): V3 => { const a = mix(q[0]!, q[1]!, v), b = mix(q[1]!, q[2]!, v); return mix(a, b, v); };
  S.sheet(16, 10, (u, v) => { const f = u * (n - 1), i = Math.min(n - 2, Math.floor(f)), w = f - i, vv = v * (0.97 - 0.13 * Math.sin(w * Math.PI)); return add(mix(at(rods[i]!, vv), at(rods[i + 1]!, vv), w), [0, 0.02 * Math.sin(w * Math.PI) * size, 0]); }, { is: 'wet', free: (_u, v) => 0.25 * v });
}
export { inFrame };
