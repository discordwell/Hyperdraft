// Her body: the long gentle hull, the cage of ribs and the crates it holds, and how all of it thickens and hardens as she grows.
import { LAYER } from './field.ts';
import type { V3 } from './sculpt.ts';
import { limb } from './kinds.ts';
import { Sculpt, add, clamp, inFrame, lerp, mix, mul, rng, smooth, unit } from './sculpt.ts';
import type { Frame } from './sculpt.ts';

export type Crate = { readonly c: V3; readonly x: V3; readonly y: V3; readonly a: number; readonly b: number; readonly d: number; readonly paint: number; readonly seed: number; readonly part: number };
/** A place on her that something has taken: where along x, which way round (radians from the back), how large. */
export type Taken = { readonly x: number; readonly phi: number; readonly size: number; readonly mass: number };

/** Where along x a place 0..1 (bow to stern) is. */
export const alongX = (at: number) => 8.3 - 16.4 * at;

// x, up, down, half width, centre: as she sets out, and as she ends
const GENTLE: readonly (readonly [number, number, number, number, number])[] = [
  [9.72, 0.42, 0.4, 0.4, 0.12], [9.66, 0.72, 0.62, 0.66, 0.12], [9.45, 1.0, 0.9, 0.92, 0.12], [9.05, 1.24, 1.18, 1.12, 0.1], [8.3, 1.46, 1.54, 1.33, 0.06], [7.2, 1.58, 1.84, 1.45, 0.02], [6.0, 1.62, 1.98, 1.51, 0.0], [4.8, 1.6, 2.0, 1.54, 0.0], [2.5, 1.62, 1.92, 1.55, 0.02],
  [0, 1.62, 1.82, 1.55, 0.03], [-2.5, 1.56, 1.66, 1.5, 0.05], [-4.6, 1.38, 1.36, 1.3, 0.1], [-6.0, 0.98, 0.92, 0.88, 0.16], [-7.2, 0.62, 0.58, 0.5, 0.2], [-8.2, 0.46, 0.44, 0.3, 0.22], [-8.9, 0.36, 0.36, 0.2, 0.22], [-9.3, 0.12, 0.12, 0.08, 0.22]];
const TERRIBLE: typeof GENTLE = [
  [11.3, 0.1, 0.1, 0.08, -0.5], [10.7, 0.46, 0.3, 0.3, -0.4], [9.6, 0.9, 0.62, 0.66, -0.22], [8.2, 1.26, 1.12, 1.05, -0.05], [6.6, 1.55, 1.6, 1.4, 0.05], [4.8, 1.86, 1.86, 1.66, 0.12], [2.8, 2.1, 1.95, 1.8, 0.2],
  [0.2, 2.12, 1.8, 1.7, 0.2], [-2.6, 1.8, 1.45, 1.42, 0.12], [-5.0, 1.36, 1.1, 1.08, 0.05], [-6.8, 0.98, 0.8, 0.76, 0.06], [-8.4, 0.68, 0.56, 0.5, 0.16], [-9.6, 0.48, 0.42, 0.32, 0.26], [-10.4, 0.34, 0.32, 0.2, 0.32], [-10.8, 0.1, 0.1, 0.08, 0.34]];

function sample(t: typeof GENTLE, x: number, v: 1 | 2 | 3 | 4): number {
  if (x >= t[0]![0]) return t[0]![v];
  for (let i = 0; i < t.length - 1; i++) {
    const a = t[i]!, b = t[i + 1]!;
    if (x <= a[0] && x >= b[0]) return lerp(a[v], b[v], smooth(0, 1, (a[0] - x) / (a[0] - b[0])) * 0.35 + 0.65 * ((a[0] - x) / (a[0] - b[0])));
  }
  return t[t.length - 1]![v];
}

/** Her sixteen racks: eight bays from the bow, two rows, on the side she shows. */
export const BAYS = 8, FORE = 4.85, PITCH = 1.175, AFT = FORE - BAYS * PITCH;
export type Rack = { readonly slot: number; readonly part: number; readonly paint: number; readonly crate: boolean };
/** The middle of a rack. */
export const bayOf = (B: Body, slot: number): V3 => { const x = FORE - PITCH * ((slot >> 1) + 0.5) - 0.02; return [x, B.mid(x) + 0.03 + (slot & 1 ? -0.385 : 0.385), B.wide(x) - 0.64]; };

export class Body {
  /** 0 as she set out .. 1 the horror, in steps */
  readonly g: number;
  /** her head follows late: it is the whale's for more than half of the way */
  readonly head: number;
  private readonly taken: readonly Taken[];
  /** the bays that hold a crate: nothing grows over those */
  readonly full: readonly boolean[];
  /** how far the mouth she ends with has opened; past a little of it, the bone of her skull lies bare over the brow */
  get gape(): number { return smooth(0.2, 0.9, this.head); }
  get skull(): boolean { return this.gape > 0.12; }
  constructor(g: number, head: number, taken: readonly Taken[], racks: readonly Rack[]) { this.g = g; this.head = head; this.taken = taken; this.full = Array.from({ length: BAYS }, (_, i) => racks.some((r) => r.slot >> 1 === i)); }
  /** how much a crate at x keeps clear, 0..1 */
  clear(x: number): number { const b = (FORE - x) / PITCH; let c = 0; for (let i = 0; i < BAYS; i++) if (this.full[i]) c = Math.max(c, smooth(0.95, 0.55, Math.abs(b - i - 0.5))); return c; }
  /** how much has grown near x: 0..1 */
  mass(x: number): number {
    let s = 0;
    for (const t of this.taken) { const d = Math.abs(t.x - x) / 1.9; if (d < 1) s += t.mass * (1 - d * d) * (1 - d * d); }
    return 1 - Math.exp(-s * 0.55);
  }
  /** the whole length on the screen, flukes and all: middle and half */
  span(): readonly [number, number] { const a = this.stern() - 2.7 - 0.9 * this.g, b = this.bow() + 0.2 * this.head; return [(a + b) / 2, (b - a) / 2]; }
  bow() { return lerp(9.72, 11.3, this.head); }
  stern() { return lerp(-9.3, -10.8, this.g); }
  /** a measure of her at x: between the two shapes, each read at the same share of its own bow or tail */
  private of(x: number, v: 1 | 2 | 3 | 4): number {
    const read = (t: typeof GENTLE) => { const a = t[0]![0], b = t[t.length - 1]![0]; return sample(t, x > FORE ? FORE + ((x - FORE) * (a - FORE)) / (this.bow() - FORE) : x < AFT ? AFT + ((x - AFT) * (b - AFT)) / (this.stern() - AFT) : x, v); };
    return lerp(read(GENTLE), read(TERRIBLE), lerp(this.g, this.head, smooth(FORE - 0.5, FORE + 1.6, x)));
  }
  /** her posture: the line her middle follows */
  mid(x: number): number {
    return this.of(x, 4) + 0.22 * (Math.cos(x * 0.2 - 0.3 * this.g) - 0.6);
  }
  up(x: number) { return this.of(x, 1); }
  down(x: number) { return this.of(x, 2); }
  wide(x: number) { return this.of(x, 3); }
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

/** Her own arms, from the keel; the parts come after them in the numbering. */
export const ARMS = 8;
/** The five ribs where wounds open, bow to stern: where along x, and how far round. */
export const WOUNDS = [0, 1, 2, 3, 4].map((i) => FORE - 0.12 - PITCH * (1.96 * i));
export const WOUND_PHI = 2.2;
type Station = [number, number, number, number, number, number];

export function growBody(S: Sculpt, B: Body, crates: Crate[], racks: readonly Rack[], ownArms: boolean, seed: string): V3[] {
  const g = B.g, hd = B.head, mid = (x: number) => B.mid(x), hard = smooth(0.2, 0.9, g);
  S.part = 0;
  const st = (x: number, k: number): Station => [x, mid(x), 0, B.up(x) * k, B.down(x) * k, B.wide(x) * k];
  const nose = B.bow(), end = B.stern(), both = [1, -1] as const;

  // ---- head: blunt and kind, its throat in long grooves; it closes round the front of the cage like a lip
  const H: Station[] = [st(FORE - 0.35, 0.5), st(FORE - 0.05, 0.84), st(FORE + 0.35, 0.985)];
  for (let x = FORE + 0.8; x < nose - 0.6; x += 0.45) H.push(st(x, 1));
  H.push(st(nose - 0.45, 1), st(nose - 0.27, 1), st(nose - 0.16, 1), st(nose - 0.06, 1), st(nose, 1));
  S.loft(H, { k: 0.3, pleat: lerp(0.15, 0.07, hd), pleats: 9, from: FORE - 0.6, to: nose - 0.7 });
  // ---- tail
  const T: Station[] = [st(AFT + 0.12, 0.5), st(AFT - 0.12, 0.86), st(AFT - 0.45, 0.985)];
  for (let x = AFT - 0.85; x > end + 0.35; x -= 0.45) T.push(st(x, 1));
  T.push(st(end, 1));
  S.loft(T, { k: 0.3 });
  // ---- spine and keel: what holds the cage; and what fills it as she grows
  const L: Station[] = [], K: Station[] = [], C: Station[] = [];
  for (let x = AFT - 1.2; x <= FORE + 1.25; x += 0.35) {
    const free = B.clear(x), all = B.mass(x), m = all * (1 - 0.8 * free);
    L.push([x, mid(x) + B.up(x) - lerp(0.36, 0.62, m), 0, lerp(0.34, 0.6, m), lerp(0.34, 0.8, m), lerp(0.98, 1.2, m)]);
    K.push([x, mid(x) - B.down(x) + lerp(0.62, 0.66, m), 0, lerp(0.34, 0.6, m), lerp(0.62, 0.66, m), lerp(1.12, 1.2, m)]);
    const q = Math.sqrt(all);
    C.push([x, mid(x), -0.62 * free, B.up(x) * lerp(0.6, 0.94, q), B.down(x) * lerp(0.6, 0.94, q), B.wide(x) * lerp(0.3, lerp(0.94, 0.5, free), q)]);
  }
  S.loft(L, { k: 0.24 });
  S.loft(K, { k: 0.24, pleat: 0.12, pleats: 7, from: AFT - 1, to: FORE + 2 });
  S.loft(C, { k: 0.3, is: 'raw', ring: 0.045, rings: 1.7 });
  // pockets in the spine between the ribs, roofed with skin
  for (let i = 0; i < BAYS; i++) { const x = FORE - PITCH * (i + 0.5), m = B.mass(x) * (1 - B.clear(x)); if (m < 0.75) for (const s of both) S.sac(B.at(x - 0.02, 0.78 * s, 1.0), [1, 0, 0], unit([0, 0.6, s]), 0.36 * (1 - 0.5 * m), 0.3, 0.2 * (1 - 0.6 * m), { is: 'wet', layer: LAYER.CUT, k: 0.14 }); }

  // ---- the line of her back: low knots of bone under the skin
  const r = rng(`${seed}back`);
  for (let x = FORE + 1.4; x > end + 1.2; x -= PITCH / 2) S.tube([[x + 0.16, mid(x) + B.up(x) - 0.14, 0], [x - 0.02, mid(x) + B.up(x) + 0.035, 0], [x - 0.26, mid(x) + B.up(x) + 0.06 + 0.05 * hard, 0]], [0.13, 0.085, 0.03], { k: 0.17, flat: 1.4, blade: [0, 0, 1], fine: 2 });
  // ---- thorns swept back from it, with skin behind them
  const fins: [number, number][] = [[2.7, 0.62], [0.45, 0.82], [-2.3, 0.66], [-5.05, 1.55], [-6.7, 0.5]];
  if (g > 0.1) fins.push([4.4, 0.7], [-3.7, 0.9], [-7.7, 0.55]);
  if (g > 0.4) fins.push([1.6, 1.0], [-1.0, 1.1], [3.6, 0.75], [5.6, 0.5]);
  for (const [x, h] of fins) { const q = 1 + 1.15 * hard * (0.7 + 0.6 * r()), z = (r() - 0.5) * 0.35 * hard; thorn(S, B, x, z, h * q, 0.75 * h ** 0.5 * (1 + 0.45 * hard), 0.35 + 0.35 * hard, r); }

  // ---- ribs: slim frames that flow out of the spine and into the keel
  for (let i = 0; i <= BAYS; i++) {
    const x = FORE - i * PITCH, m = B.mass(x) * (1 - B.clear(x)), w = lerp(0.072, 0.12, Math.max(m * 0.6, hard));
    for (const s of both) {
      const bow = (q: number) => -0.3 * Math.sin(q * Math.PI) + 0.1, P: V3[] = [];
      for (let q = 0; q <= 6; q++) P.push(B.at(x + bow(q / 6), lerp(0.42, 2.55, q / 6) * s, 1.01 + 0.03 * Math.sin((q / 6) * Math.PI)));
      S.tube(P, [w * 2.2, w * 1.35, w, w * 0.95, w, w * 1.5, w * 2.5], { k: 0.16, is: hard > 0.5 ? 'tendon' : 'skin', flat: 1.2, blade: unit([0, 0.2, s]), fine: 3 });
      // where it leaves the spine and where it meets the keel it divides
      for (const d of [0.5, -0.5]) {
        S.tube([B.at(x + bow(0.3), 1.0 * s, 1.0), B.at(x + bow(0.1) + d * 0.35, 0.72 * s, 0.995), B.at(x + d, 0.4 * s, 0.97)], [w * 0.8, w * 0.95, w * 1.1], { k: 0.14, fine: 3 });
        S.tube([B.at(x + bow(0.7), 1.88 * s, 1.0), B.at(x + bow(0.9) + d * 0.4, 2.14 * s, 0.995), B.at(x + d * 1.15, 2.42 * s, 0.97)], [w * 0.8, w * 1.0, w * 1.2], { k: 0.14, fine: 3 });
      }
    }
  }
  // where wounds can open there is flesh enough to open
  for (const x of WOUNDS) for (const s of both) { const c = B.at(x - 0.1, WOUND_PHI * s, 0.93); S.sac(c, [1, 0, 0], unit([0, 1, 0.35 * s]), 0.53, 0.58, 0.24, { k: 0.3 }); }

  // ---- sinews that run the length of her and gather at the tail
  const rm = rng(`${seed}cords`), cords = Math.round(lerp(7, 14, g));
  for (let i = 0; i < cords; i++) for (const s of both) {
    const up = i % 3 !== 1, ph = !up ? 0.9 + 1.2 * rm() : i % 2 ? 0.28 + 0.42 * rm() : 2.35 + 0.5 * rm(), a = up && i % 4 !== 3 ? FORE + 1.6 - 5 * rm() : AFT + 0.5 - 0.4 * rm(), b = end + 0.8 + 1.3 * rm(), P: V3[] = [];
    for (let q = 0; q <= 7; q++) { const t = q / 7, x = lerp(a, b, t); P.push(B.at(x, (lerp(ph, 1.45 + (ph - 1.45) * 0.55, smooth(0.45, 1, t)) + 0.08 * Math.sin(t * 5.5 + i * 2.4)) * s, 0.98)); }
    const w = lerp(0.055, 0.15, g) * (0.7 + 0.6 * rm());
    S.tube(P, [0.02, w * 0.8, w, w * 1.1, w, w * 1.1, w * 0.8, 0.03], { k: 0.17, is: i % 5 === 1 ? 'tendon' : 'skin', fine: 3 });
  }
  // from the cheek, down and back into the belly
  for (let i = 0; i < 5; i++) for (const s of both) S.tube([B.at(FORE + 0.1, (1.02 + 0.25 * i) * s, 0.99), B.at(FORE + 0.8, (1.0 + 0.25 * i + 0.07 * Math.sin(i * 2.1)) * s, 1.0), B.at(FORE + 1.7 - 0.1 * i, (1.15 + 0.29 * i) * s, 1.0), B.at(FORE + 3.1 - 0.25 * i, (1.45 + 0.27 * i) * s, 0.985)], [0.1, 0.075 + 0.025 * Math.sin(i * 1.7 + 1), 0.06, 0.025], { k: 0.16, fine: 3 });

  // ---- vaults of thin skin under the spine and over the keel
  for (let i = 0; i < BAYS; i++) for (const s of both) {
    const xa = FORE - i * PITCH, xb = xa - PITCH, grow = B.full[i] ? 0.8 : 1 + 0.9 * B.mass(xa - PITCH / 2);
    S.sheet(10, 6, (u, v) => { const a = Math.sin(u * Math.PI), phi = 0.5 + (0.56 - 0.3 * a) * v * grow; return B.at(lerp(xa, xb, u) + 0.1 - 0.12 * v, phi * s, 0.99 - 0.03 * a); }, { is: 'skin', light: 0.22, free: (u, v) => 0.15 * v * Math.sin(u * Math.PI) });
    S.sheet(10, 5, (u, v) => { const a = Math.sin(u * Math.PI), phi = 2.5 - (0.5 - 0.3 * a) * v * grow; return B.at(lerp(xa, xb, u) + 0.05 - 0.1 * v, phi * s, 0.99 - 0.03 * a); }, { is: 'skin', light: 0.22, free: (u, v) => 0.15 * v * Math.sin(u * Math.PI) });
  }

  // ---- the head: a long shut mouth that will not always be shut
  const open = B.gape, hinge = hingeOf(B);
  if (B.skull) jaws(S, B, open, nose, hinge);
  if (hd > 0.5) crown(S, B, smooth(0.42, 1, hd), hinge);
  if (hd > 0.25) lamps(S, B, smooth(0.2, 1, hd), end);
  for (const s of both) {
    const P = lipOf(B, s);
    if (open < 0.5) S.tube(P, [0.03, 0.03, 0.032, 0.034, 0.034, 0.032, 0.026, 0.01], { is: 'wet', layer: LAYER.CUT, k: 0.09, fine: 4 });
    S.tube(P.map((p) => add(p, [0, 0.12, 0])), [0.05, 0.075, 0.09, 0.095, 0.09, 0.08, 0.06, 0.025], { k: 0.2, fine: 3 }); // the lip above it
    // gill holes
    for (let i = 0; i < 3; i++) { const c = B.at(FORE + 1.15 + 0.4 * i, (1.24 - 0.04 * i) * s, 1.0), n = unit([0.05, 0.3, s]), z = 1 - 0.22 * i; S.ring(c, n, [0.35, 1, 0], 0.13 * z, 0.05 * z, { squash: 1.5, k: 0.09 }); S.sac(c, n, [0.35, 1, 0], 0.16, 0.17 * z, 0.09 * z, { is: 'wet', layer: LAYER.CUT, k: 0.06 }); }
    // a small old eye
    const ex = nose - lerp(2.45, 3.1, hd), E = B.at(ex, 1.36 * s, 0.975), N = unit([0.18, 0.12, s]);
    S.sac(E, N, [0, 1, 0], 0.07, 0.11 + 0.03 * hd, 0.16 + 0.04 * hd, { is: 'wet', layer: LAYER.CUT, k: 0.05 });
    S.ball(add(E, mul(N, -0.045)), N, [0, 1, 0], 0.13 + 0.03 * hd, 0.135 + 0.04 * hd, 0.15 + 0.04 * hd, { is: 'wet', ink: 1, glow: 0.12 * hd });
    for (const [d, w] of [[0.125, 0.062], [-0.12, 0.055], [0.225, 0.045], [-0.21, 0.036], [0.31, 0.028]] as const) S.tube([B.at(ex + 0.3, (1.36 - d * 0.2) * s, 0.995), B.at(ex + 0.12, (1.36 - d * 0.95) * s, 1.012), B.at(ex - 0.1, (1.36 - d) * s, 1.012), B.at(ex - 0.36, (1.36 - d * 0.1) * s, 0.995)], [0.014, w, w, 0.012], { k: 0.05, layer: LAYER.INNER, fine: 4 });
    // windows: somebody is home
    for (let i = 0; i < 40; i++) { const x = nose - 2.6 - i * 0.29, p = B.at(x, (0.47 + 0.03 * Math.sin(i * 0.9) + (i % 3 === 1 ? 0.09 : 0)) * s, 0.995); if ((i * 7) % 5 !== 0) S.sac(p, unit([0, 0.8, s]), [1, 0, 0], 0.035, 0.045, 0.035, { is: 'wet', glow: 1, k: 0.012, layer: LAYER.INNER }); }
    // small fins, before and behind
    blade(S, B.at(-5.5, 2.35 * s, 0.9), unit([-0.9, -0.42, 0.42 * s]), unit([1, -0.1, 0]), 2.0 + 0.9 * g, 0.75, 0.13, s);
    blade(S, B.at(6.6, 2.75 * s, 0.92), unit([-0.75, -0.5, 0.35 * s]), unit([1, 0, 0]), 1.0 + 0.6 * g, 0.6, 0.1, s);
    // soft vents at the root of the tail, lidded, a breath of light in each
    for (let i = 0; i < 3; i++) {
      const x = -5.35 - 0.62 * i, p = B.at(x, 1.42 * s, 0.98), z = 1 - 0.14 * i, up: V3 = [0.32, 1, 0], n = unit([-0.45, 0.05, s]);
      S.sac(p, n, up, 0.2, 0.3 * z, 0.085, { is: 'wet', layer: LAYER.CUT, k: 0.08 });
      S.sac(add(p, [0.05, 0, -0.12 * s]), n, up, 0.06, 0.2 * z, 0.045, { is: 'wet', layer: LAYER.INNER, glow: 0.8, k: 0.05 });
      S.tube([add(p, [0.2, 0.4 * z, -0.03 * s]), add(p, [0.1, 0.05, 0.1 * s]), add(p, [-0.05, -0.38 * z, -0.02 * s])], [0.03, 0.085 * z, 0.03], { k: 0.09, fine: 4 });
    }
  }
  fluke(S, B, end, g);

  // ---- arms from the keel, that end in hands
  const roots: V3[] = [], many = 4 + Math.round(3 * smooth(0.25, 0.85, g));
  for (let i = 0; i < ARMS; i++) {
    const x = [3.55, 1.2, -1.15, -3.45, 4.6, 0.1, -4.6, 2.4][i]!, s = i % 2 ? -1 : 1, o = B.at(x, 2.62 * s, 0.94);
    roots.push(o);
    if (!ownArms || i >= many) continue;
    S.part = i + 1;
    limb(S, rng(`${seed}arm${i}`), o, s, lerp(1.0, 1.6, g) * (i < 4 ? 1 : 0.85), g);
  }
  S.part = 0;
  // ---- she grows lopsided: a hunched shoulder to starboard, one great thorn off the line, long feelers that trail on that side
  const hump = smooth(0.15, 0.5, g), tower = smooth(0.35, 0.75, g), trail = smooth(0.2, 0.7, g);
  if (hump > 0) {
    const c = B.at(4.1, 0.62, 0.86);
    S.sac(c, unit([1, -0.12, 0]), [0, 1, 0.4], 1.9, 0.75 * hump, 0.95 * hump, { k: 0.5 });
    const rh = rng(`${seed}hump`);
    for (let i = 0; i < 9; i++) { // muscle laid across muscle, fanning out of the shoulder
      const a = -0.15 + 1.35 * rh(), b2 = a + (rh() - 0.35) * 0.9, x0 = 6.9 - 1.6 * rh(), x1 = lerp(3.4, -0.4, rh()), w = (0.07 + 0.11 * rh()) * (0.6 + 0.4 * hump), mx = lerp(x0, x1, 0.45);
      S.tube([B.at(x0, a + 0.25, 0.96), B.at(lerp(x0, mx, 0.5), a + 0.05, 1.03 + 0.16 * hump), B.at(mx, lerp(a, b2, 0.4), 1.05 + 0.24 * hump), B.at(lerp(mx, x1, 0.6), lerp(a, b2, 0.8), 1.02 + 0.08 * hump), B.at(x1, b2, 0.95)], [0.03, w, w * 1.35, w * 0.8, 0.02], { k: 0.24, is: i % 3 === 1 ? 'tendon' : 'skin', fine: 4 });
    }
  }
  if (tower > 0) thorn(S, B, 2.0, 0.75, 1.1 + 2.0 * tower, 0.85, 0.15, r);
  const rf = rng(`${seed}feel`);
  for (let i = 0; i < Math.round(9 * trail); i++) {
    const x = lerp(5.4, -5.2, (i + rf() * 0.6) / 9), s = i % 4 === 3 ? -1 : 1, a = B.at(x, (2.1 + 0.5 * rf()) * s, 0.95), long = (2.6 + 3.2 * rf()) * trail, w = 0.075 + 0.05 * rf(), y = 0.55 + 0.35 * rf();
    const P: V3[] = [a, add(a, [-0.12 * long, -0.3 * long * y, 0.2 * s]), add(a, [-0.42 * long, -0.55 * long * y, 0.35 * s]), add(a, [-0.72 * long, -0.62 * long * y, 0.2 * s]), add(a, [-long, -0.5 * long * y - 0.3 * rf(), 0.1 * s])];
    S.tube([add(a, [0.2, 0.15, -0.05 * s]), a, mix(a, P[1]!, 0.6)], [w * 2.4, w * 1.8, w], { k: 0.2, fine: 3 });
    S.thread(P, [w * 1.7, w, w * 0.8, w * 0.5, 0.006], { sides: 9, fine: 8, ring: 0.07, rings: 4, u0: 0.05, u1: 0.95 });
  }
  // ---- what hangs from her as she changes: a curtain of threads
  const rt = rng(`${seed}threads`), strands = Math.round(70 * smooth(0.1, 1, g));
  for (let i = 0; i < strands; i++) {
    const x = lerp(7.5, -8, rt()), s = rt() < 0.5 ? 1 : -1, a = B.at(x, (2.3 + 0.8 * rt()) * s, 0.96), long = (0.5 + 1.8 * rt() * rt()) * (0.5 + 0.8 * g), w = 0.016 + 0.024 * rt();
    S.thread([a, add(a, [-0.15 * long, -0.28 * long, 0.08 * s]), add(a, [-0.45 * long, -0.55 * long, 0.1 * s * rt()]), add(a, [-0.95 * long, -0.72 * long, 0.02])], [w * 2.6, w, w * 0.8, 0.004], { is: 'skin', sides: 5, fine: 4 });
  }

  // ---- crates: in their racks, clear and clean, so that they can be counted
  for (const k of racks) {
    if (!k.crate) continue;
    const c = bayOf(B, k.slot), X = unit([1, mid(c[0] + 0.5) - mid(c[0] - 0.5), 0]), a = 0.515, b = 0.365, d = 0.42;
    crates.push({ c, x: X, y: [0, 1, 0], a, b, d, paint: k.paint, seed: (k.slot * 0.317 + 0.13) % 1, part: k.part });
    S.crate(c, X, [0, 1, 0], a, b, d);
  }
  return roots;
}

const bez = (a: V3, b: V3, c: V3, t: number): V3 => mix(mix(a, b, t), mix(b, c, t), t);

/** A thorn swept back from her spine: a hard leading edge, a hollow trailing one, thin skin between. */
function thorn(S: Sculpt, B: Body, x: number, z: number, h: number, w: number, sweep: number, r: () => number): void {
  const top = (q: number, d = 0): V3 => [q, B.mid(q) + B.up(q) * 0.97 - d, z * 0.6], a = top(x + w * 0.75, 0.05), b = top(x - w * 0.55, 0.05), tip: V3 = [x - w * 0.5 - h * (0.75 + sweep), top(x)[1] + h * 1.05, z], c1: V3 = [x + w * 0.1, top(x)[1] + h * 0.92, z * 0.9], c2: V3 = [x - w * 0.42, top(x)[1] + h * 0.42, z * 0.9];
  const lead = (t: number) => bez(a, c1, tip, t), trail = (t: number) => bez(b, c2, tip, t);
  S.tube([add(a, [0.25, -0.08, 0]), lead(0), lead(0.25), lead(0.5), lead(0.72)], [0.12, 0.13, 0.085, 0.062, 0.05].map((v) => v * (0.8 + 0.35 * h)), { k: 0.18, fine: 3, u1: 0.05 });
  S.thread([lead(0.68), lead(0.82), lead(0.92), lead(1)], [0.05, 0.036, 0.02, 0.003].map((v) => v * (0.8 + 0.35 * h)), { u0: 0.05, u1: 0.15 });
  S.tube([add(b, [-0.3, -0.06, 0]), trail(0.03), trail(0.2)], [0.05, 0.09, 0.03], { k: 0.16, fine: 3 });
  S.thread([trail(0.0), trail(0.3), trail(0.6), trail(1)], [0.06, 0.02, 0.013, 0.003], { sides: 5, u0: 0.02, u1: 0.15 });
  for (let i = 1; i < 4; i++) { const t = i / 4.2; S.thread([mix(a, b, t), mix(lead(0.3), trail(0.3), t + 0.05 * r()), mix(lead(0.62), trail(0.62), t), mix(lead(0.86), trail(0.86), t)], [0.05, 0.02, 0.012, 0.004], { sides: 5, u0: 0, u1: 0.12, fine: 4 }); }
  S.sheet(12, 14, (u, v) => { const t = v * 0.97; return add(mix(lead(t), trail(t), u), [0, 0, 0.05 * Math.sin(u * Math.PI) * h * (1 - v)]); }, { is: 'skin', free: (u, v) => 0.12 * v * Math.sin(u * Math.PI) });
}

/** The great tail: two lobes of veined skin on long rays, wide as she is high. */
function fluke(S: Sculpt, B: Body, end: number, g: number): void {
  const y = B.mid(end), o: V3 = [end + 0.75, y, 0], size = lerp(1, 1.25, g), ragged = smooth(0.3, 1, g);
  for (const s of [1, -1]) {
    const n = 7, rays: V3[][] = [];
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), a = lerp(1.0, 0.06, t ** 0.8), long = size * (lerp(3.7, 2.35, Math.sin(t * 1.6) ** 0.8) + (i % 2 ? 0.25 : 0.0) * (0.3 + ragged)), dir: V3 = [-Math.cos(a), Math.sin(a) * s, 0], base = add(o, [-0.12 * i * (1 - t), 0.26 * s * (1 - t), 0]), wave = 0.28 * Math.sin(t * 3 + (s > 0 ? 0 : 1.4));
      rays.push([base, add(base, [dir[0] * long * 0.55 - 0.1, dir[1] * long * 0.34, wave * 0.4]), add(base, [dir[0] * long - 0.22 * (1 - t), dir[1] * long + 0.14 * s * (1 - t), wave])]);
    }
    rays.forEach((q, i) => {
      const w = i === 0 ? 1.6 : 1;
      S.tube([add(q[0]!, [0.8, -0.12 * s, 0]), q[0]!, bez(q[0]!, q[1]!, q[2]!, 0.22), bez(q[0]!, q[1]!, q[2]!, 0.45)], [0.09 * w, 0.1 * w, 0.07 * w, 0.05 * w], { k: 0.16, u1: 0.12, fine: 3 });
      S.thread([0.4, 0.55, 0.7, 0.85, 1].map((t) => bez(q[0]!, q[1]!, q[2]!, t)), [0.052 * w, 0.034 * w, 0.02 * w, 0.011 * w, 0.003], { u0: 0.12, u1: 0.5, fine: 3 });
    });
    S.sheet((n - 1) * 7, 18, (u, v) => {
      const f = u * (n - 1), i = Math.min(n - 2, Math.floor(f)), w = f - i, V = v * (0.985 - (0.09 + 0.16 * ragged) * Math.sin(w * Math.PI)), p = mix(bez(...(rays[i]! as [V3, V3, V3]), V), bez(...(rays[i + 1]! as [V3, V3, V3]), V), w);
      return add(p, [0, 0, 0.07 * Math.sin(w * Math.PI) * v]);
    }, { is: 'skin', free: (_u, v) => 0.5 * v * v });
  }
}

const hingeOf = (B: Body): number => B.bow() - lerp(3.1, 4.4, B.head);
/** Where her lips meet on one side of her, from the front of her mouth back to its corner. */
export function lipOf(B: Body, s: 1 | -1): V3[] {
  const hd = B.head, nose = B.bow(), hinge = hingeOf(B), lip = lerp(1.74, 1.5, hd);
  return Array.from({ length: 8 }, (_, i) => { const t = i / 7; return B.at(nose - 0.05 - t * (nose - hinge), (lip - lerp(0.1, -0.12, hd) * Math.sin(t * 2.6) + 0.36 * t ** 3) * s, 1.0); });
}
/** The mouth she ends with: a beak of bone over a cage of gill bars. */
function jaws(S: Sculpt, B: Body, open: number, nose: number, hinge: number): void {
  const mid = (x: number) => B.mid(x), late = smooth(0.55, 1, B.head), drop = 0.95 * open + 0.75 * late;
  // the gape
  const X = unit([1, -0.02, 0]), c: V3 = [nose - 1.55, mid(nose - 1.2) - 0.36 - 0.34 * open, 0];
  S.sac(c, X, [0, 1, 0], 2.6, 0.5 * open + 0.03, 1.3, { is: 'wet', layer: LAYER.CUT, k: 0.14 });
  // the skull drawn on over the brow
  const M: Station[] = [];
  for (let x = hinge - 0.4; x < nose; x += 0.4) { const t = smooth(hinge - 0.4, hinge + 1.2, x); M.push([x, mid(x) + B.up(x) * lerp(0.75, 0.5, t), 0, B.up(x) * lerp(0.2, 0.56, t), B.up(x) * lerp(0.15, 0.3, t), B.wide(x) * lerp(0.6, 1.03, t)]); }
  const crown = smooth(0.12, 0.5, open), F: Station[] = M.map((m): Station => [m[0], m[1] - 0.12 * (1 - crown), 0, m[3], m[4], m[5] * lerp(0.9, 1, crown)]);
  F.push([nose - 0.02, mid(nose) + 0.02, 0, 0.07, 0.07, 0.05]);
  if (B.skull) S.loft(F, { k: 0.12, is: 'bone', layer: LAYER.INNER });
  for (const s of [1, -1]) {
    const a = B.at(hinge - 0.1, 1.85 * s, 0.94), tip: V3 = [nose + lerp(-0.35, 0.12, open), mid(nose) - lerp(0.22, 0.42, open) - drop, 0.03 * s], m1: V3 = [hinge + 1.5, a[1] - 0.62 * open - 0.1, 0.95 * s], m2: V3 = [hinge + 3.3, mid(nose - 1) - 0.72 - drop, 0.55 * s];
    S.tube([a, m1, m2, tip], [0.3, 0.24, 0.17, 0.03], { k: 0.16, is: 'bone', layer: LAYER.INNER, flat: 1.4, blade: [0, 0, 1], fine: 7 });
    S.sheet(16, 6, (u, v) => { const p = mix(mix(mix(a, m1, u), mix(m1, m2, u), u), mix(mix(m1, m2, u), mix(m2, tip, u), u), u); return [p[0], p[1] - (0.1 + 0.16 * Math.sin(v * Math.PI)) * (1 - u), p[2] * (1 - v)]; }, { is: 'wet' });
    // cheek bone, from the brow to the hinge
    S.tube([B.at(hinge + 1.9, 1.32 * s, 1.0), B.at(hinge + 0.9, 1.3 * s, 1.03), B.at(hinge - 0.1, 1.42 * s, 1.03), a], [0.12, 0.16, 0.17, 0.2], { k: 0.14, is: 'bone', layer: LAYER.INNER, fine: 4 });
    // bars, one behind another, from the skull to the jaw
    for (let i = 0; i < 9; i++) { const t = i / 9, x = lerp(hinge - 0.15, nose - 1.5, t), q = mix(mix(a, m1, t * 1.1), mix(m1, m2, t * 1.1), t * 1.1), top = B.at(x + 0.25, 1.35 * s, 0.93), w = 0.085 * (1 - 0.45 * t); S.tube([top, [x - 0.12, (top[1] + q[1]) / 2, Math.max(Math.abs(top[2]), Math.abs(q[2])) * 1.02 * s], [q[0], q[1] + 0.04, q[2] * 0.97]], [w, w * 0.9, w * 1.1], { k: 0.09, is: i % 2 ? 'bone' : 'tendon', layer: LAYER.INNER, flat: 1.3, blade: [1, 0, 0], fine: 4 }); }
    for (let i = 0; i < 8; i++) { const x = nose - 0.25 - i * 0.24, p = B.at(x, 1.52 * s, 0.9), l = (0.16 + 0.22 * Math.sin(i * 1.7 + 1) ** 2) * open; S.tube([add(p, [0, 0.1, 0]), add(p, [0.03, -l * 0.5, 0]), add(p, [-0.05, -l - 0.06, -0.02 * s])], [0.07, 0.05, 0.012], { is: 'bone', layer: LAYER.INNER, k: 0.07, fine: 3 }); }
  }
  S.sac([hinge + 0.4, mid(hinge) - 0.45, 0], [1, 0, 0], [0, 1, 0], 0.5, 0.32, 0.5, { is: 'wet', layer: LAYER.INNER, glow: 0.6 * open, k: 0.25 });
}

/** Horns that sweep back from her brow, late: three to a side, the first the longest. */
function crown(S: Sculpt, B: Body, q: number, hinge: number): void {
  for (const s of [1, -1]) for (let i = 0; i < 3; i++) {
    const L = (3.3 - 0.8 * i) * (0.35 + 0.65 * q), a = B.at(hinge + 0.5 + 0.8 * i, (0.55 + 0.2 * i) * s, 0.95), P: V3[] = [a, add(a, [0.06 * L, 0.36 * L, 0.2 * L * s]), add(a, [-0.16 * L, 0.74 * L, 0.36 * L * s]), add(a, [-0.72 * L, 1.02 * L, 0.36 * L * s])], w = 0.21 - 0.03 * i;
    S.tube([add(a, [0.2, -0.12, 0]), mix(a, P[1]!, 0.45)], [w * 1.7, w * 0.95], { k: 0.22, fine: 2 });
    S.tube(P, [w * 1.15, w, w * 0.62, 0.02], { is: 'bone', layer: LAYER.INNER, k: 0.08, fine: 7, ring: 0.012, rings: 4 });
  }
}
/** Lights of her own, let into the ribs and the tail: the further she has come, the more of them are lit, from the tail forward. */
function lamps(S: Sculpt, B: Body, q: number, end: number): void {
  const at: [number, number, number][] = [];
  for (let i = 0; i < 9; i++) at.push([end + 1.0 + i * 0.52, 1.3 + 0.12 * Math.sin(i * 1.7), 0.7 + 0.04 * i]);
  for (let i = BAYS; i >= 0; i--) for (const t of [0.3, 0.46, 0.62]) at.push([FORE - i * PITCH - 0.3 * Math.sin(t * Math.PI) + 0.1, lerp(0.42, 2.55, t), 1 - 0.25 * Math.abs(t - 0.46) * 6]);
  for (const s of [1, -1]) at.slice(0, Math.round(q * at.length)).forEach(([x, phi, z]) => {
    const p = B.at(x, phi * s, 1.035), n = B.frame(x, phi * s, 1).n;
    S.sac(p, n, [0.25, 1, 0], 0.07 * z, 0.2 * z, 0.14 * z, { k: 0.1 });
    S.ring(add(p, mul(n, 0.075 * z)), n, [0.25, 1, 0], 0.115 * z, 0.032 * z, { squash: 1.5, k: 0.03, layer: LAYER.INNER }); // a lid about it
    S.sac(add(p, mul(n, 0.085 * z)), n, [0.25, 1, 0], 0.075 * z, 0.135 * z, 0.085 * z, { is: 'wet', glow: 0.78, k: 0.012, layer: LAYER.INNER });
  });
}

/** A fin: a thick leading edge, rods raked back from it, and skin between. */
function blade(S: Sculpt, root: V3, out: V3, fore: V3, long: number, chord: number, thick: number, side: number): void {
  const n = 7, at = (t: number): V3 => add(root, add(mul(out, long * t), mul(fore, -0.42 * long * t * t + 0.12 * chord))), rods: V3[][] = [];
  S.thread([at(0.93), at(1), add(at(1), add(mul(out, 0.05 * long), mul(fore, -0.12 * long)))], [0.05, 0.034, 0.004], { u0: 0.25, u1: 0.4 });
  S.tube([add(root, mul(fore, 0.12 * chord)), at(0.3), at(0.65), at(0.96)], [thick * 1.25, thick, Math.max(0.075, thick * 0.6), 0.055], { k: 0.2, flat: 1.7, blade: unit([out[1] * fore[2] - out[2] * fore[1], out[2] * fore[0] - out[0] * fore[2], out[0] * fore[1] - out[1] * fore[0]]), u1: 0.3, fine: 5 });
  for (let i = 0; i < n; i++) { const t = (i / (n - 1)) ** 0.9, a = at(t * 0.97), c = chord * (1.05 - 0.62 * t) * (1 + 0.25 * Math.sin(t * 5)) * (long / 2.2); rods.push([a, add(a, add(mul(fore, -c * 0.5), mul(out, 0.05 * long))), add(a, add(mul(fore, -c), mul(out, 0.16 * long)))]); }
  rods.forEach((q, i) => S.thread(q, [0.05, 0.026, 0.004], { is: 'skin', sides: 6, u0: 0.1 + 0.03 * i, u1: 0.3, fine: 4 }));
  const on = (q: V3[], v: number): V3 => mix(mix(q[0]!, q[1]!, v), mix(q[1]!, q[2]!, v), v);
  S.sheet((n - 1) * 5, 9, (u, v) => { const f = u * (n - 1), i = Math.min(n - 2, Math.floor(f)), w = f - i, V = v * (0.98 - 0.2 * Math.sin(w * Math.PI)); return add(mix(on(rods[i]!, V), on(rods[i + 1]!, V), w), [0, 0.03 * Math.sin(w * Math.PI) * v, 0]); }, { is: 'skin', free: (_u, v) => 0.3 * v });
  void side;
}
export { inFrame };
