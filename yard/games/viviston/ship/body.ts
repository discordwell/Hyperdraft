// Her body: the long hull with its heavy forehead, the cage of ribs and the crates it holds, the sails that carry her heat away, and how all of it
// thickens and hardens as she grows.
import { LAYER } from './field.ts';
import type { V3 } from './sculpt.ts';
import { limb } from './kinds.ts';
import { Sculpt, add, clamp, cross, dot, inFrame, lerp, mix, mul, rng, smooth, unit } from './sculpt.ts';
import type { Frame } from './sculpt.ts';

export type Crate = { readonly c: V3; readonly x: V3; readonly y: V3; readonly a: number; readonly b: number; readonly d: number; readonly paint: number; readonly seed: number; readonly part: number };
/** A place on her that something has taken: where along x, which way round (radians from the back), how large. */
export type Taken = { readonly x: number; readonly phi: number; readonly size: number; readonly mass: number };

/** Where along x a place 0..1 (bow to stern) is. */
export const alongX = (at: number) => 8.3 - 16.4 * at;

// x, up, down, half width, centre: as she sets out, and as she ends
const GENTLE: readonly (readonly [number, number, number, number, number])[] = [
  [9.74, 0.5, 0.42, 0.46, 0.32], [9.67, 0.86, 0.68, 0.78, 0.31], [9.43, 1.15, 0.94, 1.04, 0.28], [8.95, 1.37, 1.16, 1.24, 0.22], [8.3, 1.5, 1.36, 1.38, 0.15], [7.2, 1.59, 1.66, 1.47, 0.06], [6.0, 1.62, 1.88, 1.51, 0.0], [4.8, 1.6, 1.97, 1.54, 0.0], [2.5, 1.62, 1.92, 1.55, 0.02],
  [0, 1.62, 1.82, 1.55, 0.03], [-2.5, 1.56, 1.66, 1.5, 0.05], [-4.6, 1.38, 1.36, 1.3, 0.1], [-6.0, 1.02, 0.96, 0.94, 0.16], [-7.2, 0.74, 0.7, 0.66, 0.2], [-8.2, 0.55, 0.53, 0.47, 0.22], [-8.9, 0.36, 0.36, 0.31, 0.22], [-9.3, 0.13, 0.13, 0.12, 0.22]];
const TERRIBLE: typeof GENTLE = [
  [10.7, 0.62, 0.5, 0.56, 0.2], [10.6, 1.04, 0.8, 0.92, 0.2], [10.3, 1.36, 1.08, 1.2, 0.18], [9.7, 1.58, 1.34, 1.38, 0.14], [8.6, 1.68, 1.55, 1.48, 0.08], [6.8, 1.76, 1.75, 1.54, 0.06], [4.8, 1.9, 1.86, 1.66, 0.12], [2.8, 2.1, 1.95, 1.8, 0.2],
  [0.2, 2.12, 1.8, 1.7, 0.2], [-2.6, 1.8, 1.45, 1.42, 0.12], [-5.0, 1.36, 1.1, 1.08, 0.05], [-6.8, 1.02, 0.86, 0.84, 0.06], [-8.4, 0.78, 0.68, 0.64, 0.16], [-9.6, 0.55, 0.50, 0.44, 0.26], [-10.4, 0.34, 0.32, 0.29, 0.32], [-10.8, 0.13, 0.13, 0.12, 0.34]];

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
/** how far round from the top of her head the row of openings runs */
export const ROW = 1.66;
export type Rack = { readonly slot: number; readonly part: number; readonly paint: number; readonly crate: boolean };
/** The middle of a rack. */
export const bayOf = (B: Body, slot: number): V3 => { const x = FORE - PITCH * ((slot >> 1) + 0.5) - 0.02; return [x, B.mid(x) + 0.03 + (slot & 1 ? -0.385 : 0.385), B.wide(x) - 0.64]; };

export class Body {
  /** 0 as she set out .. 1 the horror, in steps */
  readonly g: number;
  /** her head follows late */
  readonly head: number;
  private readonly taken: readonly Taken[];
  /** the bays that hold a crate: nothing grows over those */
  readonly full: readonly boolean[];
  /** how far her forehead has worn through to the bone; past a little of it, the bone lies bare over the brow */
  get worn(): number { return smooth(0.2, 0.9, this.head); }
  get skull(): boolean { return this.worn > 0.12; }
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
  span(): readonly [number, number] { const a = this.stern() - 3.2 - 0.6 * this.g, b = this.bow() + 0.2 * this.head; return [(a + b) / 2, (b - a) / 2]; }
  bow() { return lerp(9.74, 10.7, this.head); }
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

  // ---- head: blunt and heavy, made to come alongside with; it closes round the front of the cage like a lip
  const H: Station[] = [st(FORE - 0.35, 0.5), st(FORE - 0.05, 0.84), st(FORE + 0.35, 0.985)];
  for (let x = FORE + 0.8; x < nose - 0.6; x += 0.45) H.push(st(x, 1));
  H.push(st(nose - 0.45, 1), st(nose - 0.27, 1), st(nose - 0.16, 1), st(nose - 0.06, 1), st(nose, 1));
  S.loft(H, { k: 0.3 });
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
  // ---- sails along it, in two rows, that give off her heat to the dark
  const sails: [number, number][] = [[2.7, 1.2], [0.45, 1.5], [-1.75, 1.7], [-3.95, 1.6]];
  if (g > 0.1) sails.push([4.4, 1.0], [-5.1, 1.3], [-0.65, 1.5]);
  if (g > 0.4) sails.push([1.6, 1.5], [-2.85, 1.6], [3.6, 1.2], [5.6, 0.8]);
  sails.sort((a, b) => a[0] - b[0]).forEach(([x, h], i) => { const e = i % 2 ? 1 : -1; sail(S, [x, mid(x) + B.up(x) * 0.93, 0.16 * e], unit([-1, 0.44, 0.24 * e]), [-0.44, -1, 0.35 * e], h * (1.5 + 0.8 * hard), r); });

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

  // ---- the forehead: what three hundred years of pushing against quays have made of it
  const brow = nose - lerp(2.9, 3.6, hd);
  if (B.skull) helm(S, B, B.worn, nose, brow);
  if (hd > 0.5) braces(S, B, smooth(0.42, 1, hd), nose);
  if (B.worn < 0.6) callus(S, B, nose);
  // what a hull left in her: long ridges, healed a lifetime ago
  for (const [x0, p0, x1, p1, w] of [[1.1, 0.35, 3.0, 0.72, 0.05], [1.45, 0.5, 3.3, 0.9, 0.035], [0.7, 1.35, 2.2, 1.72, 0.045], [2.2, -0.5, 4.1, -0.3, 0.05], [2.7, 1.2, 4.1, 1.05, 0.03]] as const) {
    const P = [0, 0.35, 0.7, 1].map((t) => B.at(nose - lerp(x0, x1, t), lerp(p0, p1, t) + 0.05 * Math.sin(t * 5), 1.0));
    S.tube(P, [0.02, w * 1.9, w * 1.6, 0.02], { k: 0.10, fine: 4 }); S.tube(P, [0.01, w * 0.7, w * 0.6, 0.01], { is: 'horn', k: 0.05, fine: 4 });
  }
  for (const s of both) {
    // one row of small openings: she breathes nothing, they let go of what she has no use for
    for (let i = 0; i < 6; i++) {
      const x = FORE + 0.75 + 0.47 * i, c = B.at(x, ROW * s, 1.0), n = B.frame(x, ROW * s, 1).n, y: V3 = [0.25, 1, 0];
      S.ring(c, n, y, 0.095, 0.045, { squash: 1.35, k: 0.06, fold: 0.01, folds: 9 }); S.sac(c, n, y, 0.11, 0.095, 0.05, { is: 'wet', layer: LAYER.CUT, k: 0.04 });
      // a hole this small comes out of the field with corners: its lip is laid on, as high as her skin lies there
      const lip = add(c, mul(n, 0.02 + 0.02 * Math.max(0, i - 3))); S.seat = { o: lip, n, z: 0.07 }; S.loop(lip, n, y, 0.112, 0.036, 0.66, { is: 'skin' }, 22, 7); S.seat = null;
    }
    // sails under her, before and behind
    sail(S, B.at(-5.2, 2.35 * s, 0.9), unit([-1, -0.62, 0.4 * s]), [-0.62, 1, 0], 2.1 + 0.9 * g, r); if (g > 0.1) sail(S, B.at(-4.2, 2.35 * s, 0.9), unit([-1, -0.62, 0.4 * s]), [-0.62, 1, 0], 1.9 + 0.8 * g, r);
    // soft vents at the root of the tail, lidded, a breath of light in each
    for (let i = 0; i < 3; i++) {
      const x = -5.35 - 0.62 * i, p = B.at(x, 1.42 * s, 0.98), z = 1 - 0.14 * i, up: V3 = [0.32, 1, 0], n = unit([-0.45, 0.05, s]);
      S.sac(p, n, up, 0.2, 0.3 * z, 0.085, { is: 'wet', layer: LAYER.CUT, k: 0.08 });
      S.sac(add(p, [0.05, 0, -0.12 * s]), n, up, 0.06, 0.2 * z, 0.045, { is: 'wet', layer: LAYER.INNER, glow: 0.8, k: 0.05 });
      S.tube([add(p, [0.2, 0.4 * z, -0.03 * s]), add(p, [0.1, 0.05, 0.1 * s]), add(p, [-0.05, -0.38 * z, -0.02 * s])], [0.03, 0.085 * z, 0.03], { k: 0.09, fine: 4 });
    }
  }
  stern(S, B, end, g);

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
  // ---- she grows lopsided: a hunched shoulder to starboard, one great sail off the line, long feelers that trail on that side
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
  if (tower > 0) sail(S, [2.0, mid(2) + B.up(2) * 0.9, 0.5], unit([-1, 1.2, 0.34]), [-1, -0.8, 0], 1.6 + 2.6 * tower, r);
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

/**
 * One of her radiators: a long narrow sail of skin on one straight spar of tendon, swept back to a point. The spar leaves her at `root` and goes `way` for
 * `long`; the skin hangs behind it, to the side `behind`.
 */
function sail(S: Sculpt, root: V3, way: V3, behind: V3, long: number, r: () => number): void {
  const c = unit(add(behind, mul(way, -dot(behind, way)))), n = unit(cross(way, c)), z = 0.5 + 0.16 * long, wide = 0.14 + 0.13 * long, sag = 0.10 + 0.05 * r(), spar = (t: number): V3 => add(root, mul(way, long * t));
  S.tube([spar(-0.08), spar(0), spar(0.07), spar(0.17)], [0.14 * z, 0.12 * z, 0.075 * z, 0.05], { k: 0.16, fine: 3, u1: 0.03 });
  S.thread([0.12, 0.35, 0.6, 0.85, 1.03].map(spar), [0.06, 0.048, 0.034, 0.02, 0.004].map((w) => w * z), { is: 'tendon', u0: 0.02, u1: 0.22, fine: 2 });
  // nearly as wide as it will be from low down, and drawn out to a point; a narrow strip of it lies before the spar
  const over = (t: number) => wide * smooth(-0.02, 0.24, t) * (1 - 0.25 * t) * Math.max(0, 1 - (t / 0.99) ** 3.2) ** 0.8;
  S.sheet(8, Math.round(6 + 4 * long), (u, v) => { const t = lerp(0.05, 0.985, v), q = lerp(-0.13, 1, u); return add(spar(t), add(mul(c, q * over(t)), mul(n, over(t) * (sag * Math.sin(q * 2.6) + 0.05 * q * Math.sin(v * 8 + long * 3))))); }, { is: 'skin', sail: long, free: (u, v) => 0.22 * v + 0.05 * u });
}

/** What stands at her stern, where she is hottest: two ranks of sails, one above and one below, one close behind the other. */
function stern(S: Sculpt, B: Body, end: number, g: number): void {
  const r = rng('stern'), n = g > 0.4 ? 6 : 5;
  for (const e of [1, -1]) for (let i = 0; i < n; i++) {
    const x = end + 0.25 + 0.62 * i, long = lerp(4.3, 2.4, i / (n - 1)) * lerp(1, 1.22, g) * (e > 0 ? 1 : 0.94);
    sail(S, [x, B.mid(x) + e * B.up(x) * 0.7, 0], unit([-1, 0.6 * e, i % 2 ? 0.14 : -0.14]), [-0.6, -e, 0.3], long, r);
  }
}

/** The hide she pushes with: a few broad plates of it, worn smooth, that lie over the end of her with a thick edge behind. */
function callus(S: Sculpt, B: Body, nose: number): void {
  for (const [back, thick] of [[2.5, 0.045], [1.45, 0.095]] as const) {
    const M: Station[] = []; for (let x = nose - back; x < nose - 0.02; x += back / 9) { const k = lerp(0.95, 1 + thick, smooth(0, 0.16, x - nose + back)); M.push([x, B.mid(x), 0, B.up(x) * k, B.up(x) * k, B.wide(x) * k]); }
    S.loft(M, { k: 0.02 });
    // between one plate and the next
    for (const phi of back > 2 ? [0.62, 1.42, 2.5, -0.35, -1.2, -2.0] : [0.22, 1.08, 2.0, -0.7, -1.6, -2.6]) S.tube([0, 0.3, 0.65, 1].map((t) => { const x = nose - back - 0.05 + (back - (back > 2 ? 1.0 : 0.25)) * t; return B.at(x, phi + 0.07 * Math.sin(t * 5 + phi * 3), 1.015 + thick); }), [0.10, 0.085, 0.085, 0.06], { layer: LAYER.CUT, k: 0.05, fine: 3 });
  }
}

/** The bone of her forehead, where years of coming alongside have worn the hide off it. */
function helm(S: Sculpt, B: Body, worn: number, nose: number, brow: number): void {
  const mid = (x: number) => B.mid(x), M: Station[] = [], full = smooth(0.12, 0.5, worn);
  for (let x = brow - 0.4; x < nose - 0.1; x += 0.3) { const t = smooth(brow - 0.4, brow + 1.0, x); M.push([x, mid(x) + B.up(x) * lerp(0.75, 0.42, t) - 0.10 * (1 - full), 0, B.up(x) * lerp(0.2, 0.645, t), B.up(x) * lerp(0.15, 0.55, t), B.wide(x) * lerp(0.6, 1.04, t) * lerp(0.92, 1, full)]); }
  M.push([nose + 0.02, mid(nose) + 0.05, 0, 0.5, 0.45, 0.5]);
  S.loft(M, { k: 0.1, is: 'bone', layer: LAYER.INNER });
  // where the plates of it have grown together
  for (const phi of [0.02, 0.8, -0.8]) S.tube([0.05, 0.3, 0.6, 0.95].map((t) => { const x = lerp(nose - 0.1, brow + 0.2, t); return B.at(x, phi + 0.1 * Math.sin(t * 9 + phi), 1.05); }), [0.012, 0.035, 0.03, 0.01], { is: 'horn', layer: LAYER.CUT, k: 0.05, fine: 5 });
  for (const s of [1, -1]) for (let i = 0; i < 4; i++) { const x = nose - 0.35 - 0.5 * i, F = B.frame(x, (1.25 + 0.12 * Math.sin(i * 2.2)) * s, 1, 1.0); S.sac(F.o, F.f, F.n, 0.30, 0.15 * worn, 0.36 - 0.03 * i, { is: 'bone', layer: LAYER.INNER, k: 0.08 }); }
}

/** Late, bone runs back from the forehead over her cheeks to the first rib, and takes what the forehead is given. */
function braces(S: Sculpt, B: Body, q: number, nose: number): void {
  for (const s of [1, -1]) for (let i = 0; i < 3; i++) {
    const phi = 0.3 + 0.36 * i, w = (0.19 - 0.03 * i) * (0.5 + 0.5 * q), P = [0, 0.25, 0.5, 0.75, 1].map((t) => B.at(lerp(nose - 1.3 - 0.2 * i, FORE + 0.15, t * (0.6 + 0.4 * q)), (phi + 0.12 * Math.sin(t * 3 + i)) * s, 1.03 + 0.05 * Math.sin(t * Math.PI)));
    S.tube(P, [w * 1.2, w, w * 0.85, w * 0.7, w * 0.4], { is: 'bone', layer: LAYER.INNER, k: 0.12, fine: 4, flat: 1.4, blade: [0, Math.cos(phi), Math.sin(phi) * s] });
    for (const t of [0.35, 0.7]) S.tube([B.at(lerp(nose - 1.3, FORE + 0.15, t), (phi - 0.2) * s, 0.98), B.at(lerp(nose - 1.3, FORE + 0.15, t + 0.03), (phi + 0.05) * s, 1.1), B.at(lerp(nose - 1.3, FORE + 0.15, t + 0.02), (phi + 0.27) * s, 0.98)], [0.09, 0.05, 0.09], { is: 'tendon', k: 0.1, fine: 4 });
  }
}
export { inFrame };
