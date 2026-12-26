// The hand that models: limbs, sacs, slabs and barrels put down as forms of the field, in the frame of the part they belong to;
// and the two things too fine for the field, threads and membranes, made as surfaces of their own.
import { AT, FORM, Field, LAYER, STATION, STRIDE, bounds } from './field.ts';

export type V3 = readonly [number, number, number];
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a: V3, s: number): V3 => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
export const unit = (a: V3): V3 => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

/** A repeatable run of numbers from words. */
export function rng(seed: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** What a form is made of. */
export type Stuff = 'skin' | 'wet' | 'bone' | 'tendon' | 'metal' | 'horn' | 'raw';
const STUFF: Record<Stuff, readonly [number, number, number]> = { skin: [0, 0, 0], wet: [1, 0, 0], bone: [0, 1, 0], tendon: [0, 0, 1], metal: [0, 0, 0], horn: [0, 0.8, 0.25], raw: [0.55, 0, 0.5] };

export type Opt = {
  is?: Stuff; k?: number; glow?: number; layer?: number;
  /** thinner across this direction by `flat` */
  flat?: number; blade?: V3;
  /** rings along it: how deep, how many a unit */
  ring?: number; rings?: number;
  /** how free each end is to sway, 0..1 */
  u0?: number; u1?: number;
  own?: number;
  /** black and glassy, like an eye */
  ink?: number;
  /** its thin end is finer than the field can hold: make it a thread */
  tip?: boolean;
  /** points between two given ones */
  fine?: number;
};

export type Frame = { readonly o: V3; readonly f: V3; readonly n: V3; readonly s: V3; readonly z: number };
export const inFrame = (F: Frame, f: number, n: number, s: number): V3 => [
  F.o[0] + (F.f[0] * f + F.n[0] * n + F.s[0] * s) * F.z, F.o[1] + (F.f[1] * f + F.n[1] * n + F.s[1] * s) * F.z, F.o[2] + (F.f[2] * f + F.n[2] * n + F.s[2] * s) * F.z];

/** A smooth curve through points, and values that run along with them. */
export function curve(p: readonly V3[], r: readonly number[], per: number): { p: V3[]; r: number[] } {
  const P: V3[] = [], R: number[] = [], n = p.length;
  for (let i = 0; i < n - 1; i++) {
    const a = p[Math.max(0, i - 1)]!, b = p[i]!, c = p[i + 1]!, d = p[Math.min(n - 1, i + 2)]!;
    const ra = r[Math.max(0, i - 1)]!, rb = r[i]!, rc = r[i + 1]!, rd = r[Math.min(n - 1, i + 2)]!;
    for (let j = 0; j < per; j++) {
      const t = j / per, t2 = t * t, t3 = t2 * t;
      const w0 = -0.5 * t3 + t2 - 0.5 * t, w1 = 1.5 * t3 - 2.5 * t2 + 1, w2 = -1.5 * t3 + 2 * t2 + 0.5 * t, w3 = 0.5 * t3 - 0.5 * t2;
      P.push([a[0] * w0 + b[0] * w1 + c[0] * w2 + d[0] * w3, a[1] * w0 + b[1] * w1 + c[1] * w2 + d[1] * w3, a[2] * w0 + b[2] * w1 + c[2] * w2 + d[2] * w3]);
      R.push(Math.max(0.004, ra * w0 + rb * w1 + rc * w2 + rd * w3));
    }
  }
  P.push(p[n - 1]!); R.push(Math.max(0.004, r[n - 1]!));
  return { p: P, r: R };
}

/** Vertices with the same things baked in as the field's own skin. */
export class Soup {
  /** 1 where it is a made thing, whole and hard, that moves as one */
  made: number[] = [];
  pos: number[] = []; nor: number[] = []; q: number[] = []; mat: number[] = []; bake: number[] = []; anim: number[] = []; idx: number[] = [];
  get n() { return this.pos.length / 3; }
}

let groups = 1;

export class Sculpt {
  forms: Float32Array[] = [];
  tables: number[] = [];
  /** threads: opaque, too thin for the field */
  threads = new Soup();
  /** the middle of the last hand that was made */
  palm: V3 | null = null;
  /** membranes: seen from both sides, light comes through */
  sheets = new Soup();
  part = 0;

  private form(type: number, o: Opt, layer: number): Float32Array {
    const f = new Float32Array(STRIDE), m = STUFF[o.is ?? 'skin'];
    f[AT.type] = type; f[AT.layer] = o.layer ?? (o.is === 'metal' ? LAYER.METAL : layer);
    f[AT.k] = o.k ?? (o.is === 'metal' ? 0.015 : 0.12);
    f[AT.wet] = m[0]; f[AT.bone] = m[1]; f[AT.tendon] = m[2]; f[AT.glow] = o.glow ?? 0; f[AT.part] = this.part; f[AT.own] = this.part === 0 ? 0 : (o.own ?? 1);
    f[AT.ink] = o.ink ?? 0; f[AT.u0] = o.u0 ?? 0; f[AT.u1] = o.u1 ?? o.u0 ?? 0;
    this.forms.push(f);
    return f;
  }

  private felt: { readonly n: number; readonly box: Float32Array; readonly field: Field } | null = null;
  /** Where a line from inside her comes out at last, of all that is grown so far, every fold of it; null: it does not. */
  leaves(from: V3, to: V3): V3 | null {
    const N = 48, n = this.forms.length;
    if (this.felt?.n !== n) {
      const forms = [...this.forms].filter((f) => f[AT.layer] !== LAYER.CRATE).sort((a, b) => a[AT.layer]! - b[AT.layer]!), field = new Field(N); field.prims = new Float32Array(forms.length * STRIDE); forms.forEach((f, i) => field.prims.set(f, i * STRIDE)); field.tables = Float32Array.from(this.tables);
      this.felt = { n, box: bounds(field.prims), field };
    }
    const { box, field } = this.felt, near: number[] = [], lo = from.map((v, i) => Math.min(v, to[i]!)), hi = from.map((v, i) => Math.max(v, to[i]!));
    for (let i = 0; i < box.length / 6; i++) { const b = i * 6; if (lo.every((v, a) => v <= box[b + 3 + a]!) && hi.every((v, a) => v >= box[b + a]!)) near.push(i); }
    const x = new Float32Array(N), y = new Float32Array(N), z = new Float32Array(N), d = new Float32Array(N); for (let i = 0; i < N; i++) [x[i], y[i], z[i]] = mix(from, to, i / (N - 1)) as [number, number, number];
    field.run(Uint16Array.from(near), near.length, N, x, y, z, d, false, true);
    for (let i = N - 2; i >= 0; i--) if (d[i]! < 0 && d[i + 1]! >= 0) return mix(from, to, (i + d[i]! / (d[i]! - d[i + 1]!)) / (N - 1));
    return null;
  }

  /** A limb through points, with a thickness at each. */
  tube(points: readonly V3[], radii: readonly number[], o: Opt = {}): void {
    const c = curve(points, radii, o.fine ?? 5), P = c.p, R = c.r;
    let n = P.length - 1;
    if (o.tip) {
      const thin = 0.05, whole = n;
      while (n > 1 && R[n]! < thin) n--;
      if (n < whole) {
        const from = Math.max(0, n - 1), u = (i: number) => lerp(o.u0 ?? 0, o.u1 ?? o.u0 ?? 0, i / whole);
        this.thread(P.slice(from), R.slice(from).map((r, i) => (i === 0 ? r * 0.9 : i === whole - from ? 0.003 : r)), { ...o, ring: 0, fine: 1, sides: 8, u0: u(from), u1: u(whole) });
        R[n] = Math.max(R[n]!, thin * 0.9);
      }
    }
    const g = groups++;
    let s = P[0]![0];
    // a frame that does not twist
    let d0 = unit(sub(P[1]!, P[0]!));
    let e = unit(cross(d0, Math.abs(d0[1]) < 0.8 ? [0, 1, 0] : [1, 0, 0]));
    const total = n;
    for (let i = 0; i < n; i++) {
      const a = P[i]!, b = P[i + 1]!, ab = sub(b, a), L = len(ab);
      if (L < 1e-5) continue;
      const d = mul(ab, 1 / L);
      e = unit(sub(e, mul(d, dot(e, d))));
      const h = cross(d, e);
      const f = this.form(FORM.SEG, o, LAYER.FLESH), p = AT.p;
      f[AT.group] = g;
      let bl: V3 = o.blade ?? e;
      bl = unit(sub(bl, mul(d, dot(bl, d))));
      f.set([a[0], a[1], a[2], b[0], b[1], b[2], R[i]!, R[i + 1]!, bl[0], bl[1], bl[2], o.flat ?? 1, s, s + L, o.ring ?? 0, (o.rings ?? 0) * Math.PI * 2, e[0], e[1], e[2], h[0], h[1], h[2]], p);
      const u0 = o.u0 ?? 0, u1 = o.u1 ?? u0;
      f[AT.u0] = lerp(u0, u1, i / total); f[AT.u1] = lerp(u0, u1, (i + 1) / total);
      f[AT.bx] = (a[0] + b[0]) / 2; f[AT.by] = (a[1] + b[1]) / 2; f[AT.bz] = (a[2] + b[2]) / 2; f[AT.br] = L / 2 + Math.max(R[i]!, R[i + 1]!) + Math.abs(o.ring ?? 0);
      s += L; d0 = d;
    }
  }

  private solid(type: number, c: V3, x: V3, y: V3, dims: readonly number[], reach: number, o: Opt, layer: number): Float32Array {
    const X = unit(x), Y = unit(sub(y, mul(X, dot(y, X)))), Z = cross(X, Y);
    const f = this.form(type, o, layer);
    f.set([c[0], c[1], c[2], X[0], X[1], X[2], Y[0], Y[1], Y[2], Z[0], Z[1], Z[2], ...dims], AT.p);
    f[AT.bx] = c[0]; f[AT.by] = c[1]; f[AT.bz] = c[2]; f[AT.br] = reach;
    return f;
  }
  /** A swelling: half sizes along x, y and the third way. */
  sac(c: V3, x: V3, y: V3, a: number, b: number, d: number, o: Opt = {}) { this.solid(FORM.ELL, c, x, y, [a, b, d], Math.max(a, b, d), o, LAYER.FLESH); }
  /** A slab, tapering along x. */
  slab(c: V3, x: V3, y: V3, a: number, b: number, d: number, round: number, ty = 0, tz = 0, o: Opt = {}) { this.solid(FORM.BOX, c, x, y, [a, b, d, round, ty, tz], Math.hypot(a, b * (1 + Math.abs(ty)), d * (1 + Math.abs(tz))), { is: 'metal', ...o }, LAYER.METAL); }
  /** A turned barrel along x, radius r0 at the back and r1 at the front. */
  barrel(c: V3, x: V3, a: number, r0: number, r1: number, o: Opt & { bore?: number; groove?: number; grooves?: number; round?: number } = {}) {
    const y: V3 = Math.abs(unit(x)[1]) < 0.8 ? [0, 1, 0] : [1, 0, 0];
    this.solid(FORM.CYL, c, x, y, [a, r0, r1, o.round ?? 0.012, o.bore ?? 0, o.groove ?? 0, o.grooves ?? 0], Math.hypot(a, Math.max(r0, r1)), { is: 'metal', ...o }, LAYER.METAL);
  }
  /** A ring round x: a lip, a sphincter, a coil. */
  ring(c: V3, x: V3, y: V3, R: number, r: number, o: Opt & { squash?: number; stretch?: number; fold?: number; folds?: number } = {}) {
    this.solid(FORM.RING, c, x, y, [R, r, o.squash ?? 1, 0, o.stretch ?? 1, o.fold ?? 0, o.folds ?? 0], (R + r + Math.abs(o.fold ?? 0)) * Math.max(1, o.squash ?? 1) + r * (o.stretch ?? 1), o, LAYER.FLESH);
  }
  crate(c: V3, x: V3, y: V3, a: number, b: number, d: number) { this.solid(FORM.BOX, c, x, y, [a, b, d, 0.01, 0, 0], Math.hypot(a, b, d), { k: 0 }, LAYER.CRATE); }

  /** The hull through stations: [x, centre y, centre z, up, down, half width]. */
  loft(st: readonly (readonly [number, number, number, number, number, number])[], o: Opt & { pleat?: number; pleats?: number; from?: number; to?: number } = {}) {
    const S = [...st].sort((a, b) => a[0] - b[0]), x0 = S[0]![0], x1 = S[S.length - 1]![0], m = 96, tab = this.tables.length;
    for (let i = 0; i < m; i++) {
      const x = lerp(x0, x1, i / (m - 1));
      let j = 0;
      while (j < S.length - 2 && S[j + 1]![0] < x) j++;
      const a = S[Math.max(0, j - 1)]!, b = S[j]!, c = S[j + 1]!, d = S[Math.min(S.length - 1, j + 2)]!, t = clamp((x - b[0]) / (c[0] - b[0]));
      for (let v = 1; v <= STATION; v++) {
        // a monotone cubic, so that nothing overshoots
        const s1 = (c[v]! - b[v]!) / (c[0] - b[0]), s0 = b === a ? s1 : (b[v]! - a[v]!) / (b[0] - a[0]), s2 = d === c ? s1 : (d[v]! - c[v]!) / (d[0] - c[0]);
        const m1 = s0 * s1 <= 0 ? 0 : (2 * s0 * s1) / (s0 + s1), m2 = s1 * s2 <= 0 ? 0 : (2 * s1 * s2) / (s1 + s2), w = c[0] - b[0], t2 = t * t, t3 = t2 * t;
        this.tables.push(b[v]! * (2 * t3 - 3 * t2 + 1) + m1 * w * (t3 - 2 * t2 + t) + c[v]! * (-2 * t3 + 3 * t2) + m2 * w * (t3 - t2));
      }
    }
    // cut in lengths, so that each block meets only what is near it: bounds by length, one form each
    const f = this.form(FORM.LOFT, o, LAYER.FLESH);
    f.set([x0, x1, tab, m, o.pleat ?? 0, o.pleats ?? 0, o.from ?? 0, o.to ?? 0, o.ring ?? 0, (o.rings ?? 0) * Math.PI * 2], AT.p);
    let r = 0;
    for (const s of S) r = Math.max(r, Math.hypot(s[1], s[2]) + Math.max(s[3], s[4], s[5]));
    f[AT.bx] = (x0 + x1) / 2; f[AT.by] = 0; f[AT.bz] = 0; f[AT.br] = -r; // below zero: a box round the axis, not a ball
  }

  /** A thread: a fine tube of its own, flared at the root so that it seems grown. */
  thread(points: readonly V3[], radii: readonly number[], o: Opt & { sides?: number } = {}): void {
    const c = curve(points, radii, o.fine ?? 6), P = c.p, R = c.r, thick = Math.max(...R), blunt = R[R.length - 1]!, T = this.threads, k = Math.max(o.sides ?? 7, thick > 0.09 ? 14 : thick > 0.05 ? 11 : thick > 0.03 ? 9 : 0), m = STUFF[o.is ?? 'skin'], base = T.n;
    if (blunt > 0.02) { const a = P[P.length - 1]!, d = unit(sub(a, P[P.length - 2]!)); for (const [out, r] of [[0.5, 0.86], [0.85, 0.52], [1, 0.1]] as const) { P.push(add(a, mul(d, blunt * out))); R.push(blunt * r); } } // a round end, not a cut one
    const n = P.length;
    let e: V3 = [0, 0, 1], s = P[0]![0];
    for (let i = 0; i < n; i++) {
      const a = P[Math.max(0, i - 1)]!, b = P[Math.min(n - 1, i + 1)]!, d = unit(sub(b, a));
      if (i === 0) e = unit(cross(d, Math.abs(d[1]) < 0.8 ? [0, 1, 0] : [1, 0, 0]));
      e = unit(sub(e, mul(d, dot(e, d))));
      const h = cross(d, e), t = i / (n - 1);
      if (i > 0) s += len(sub(P[i]!, P[i - 1]!));
      const slope = (R[Math.min(n - 1, i + 1)]! - R[Math.max(0, i - 1)]!) / Math.max(1e-4, len(sub(b, a)));
      const rr = R[i]! * (1 + (o.ring ?? 0) * Math.cos(s * (o.rings ?? 0) * Math.PI * 2));
      for (let j = 0; j < k; j++) {
        const A = (j / k) * Math.PI * 2, u = add(mul(e, Math.cos(A)), mul(h, Math.sin(A))), nn = unit(sub(u, mul(d, slope)));
        const p = add(P[i]!, mul(u, i === n - 1 ? 0.001 : rr));
        T.pos.push(...p); T.nor.push(nn[0], nn[1], nn[2]); T.q.push(s, u[0] * rr, u[1] * rr + u[2] * rr);
        T.mat.push(m[0], m[1], m[2], o.is === 'metal' ? 1 : 0); T.bake.push(lerp(o.tip ? 0.9 : 0.55, 1, Math.min(1, t * 4)), o.is === 'bone' || o.is === 'horn' ? 0.2 : 0.8, 0.6, o.glow ?? 0);
        T.anim.push(lerp(o.u0 ?? 0, o.u1 ?? 1, t), this.part === 0 ? 0 : 1, o.ink ?? 0, this.part);
      }
    }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < k; j++) {
      const a = base + i * k + j, b = base + i * k + ((j + 1) % k), c2 = a + k, d = b + k;
      T.idx.push(a, b, c2, b, d, c2);
    }
  }

  /** where a hard thing is set in her: it is darker down there */
  seat: { o: V3; n: V3; z: number } | null = null;
  private hard(pos: readonly V3[], nor: readonly V3[], q: readonly V3[], idx: readonly number[], o: Opt): void {
    const T = this.threads, base = T.n, m = STUFF[o.is ?? 'metal'], metal = (o.is ?? 'metal') === 'metal' ? 1 : 0, e = this.seat;
    pos.forEach((p, i) => {
      const n = nor[i]!, h = e ? smooth(-0.05, 0.75, dot(sub(p, e.o), e.n) / e.z) : 1;
      T.made[base + i] = this.part === 0 ? 0 : 1;
      T.pos.push(...p); T.nor.push(...n); T.q.push(...q[i]!); T.mat.push(m[0], m[1], m[2], metal); T.bake.push(lerp(0.5, 1, h), 0, 0.55, o.glow ?? 0);
      T.anim.push(o.u0 ?? 0, this.part === 0 ? 0 : 1, o.ink ?? 0, this.part);
    });
    for (const i of idx) T.idx.push(base + i);
  }
  /** A cut block with its edges taken off, tapering along x: what is made, not grown, has true edges. */
  block(c: V3, x: V3, y: V3, a: number, b: number, d: number, round: number, ty = 0, tz = 0, o: Opt = {}): void {
    const X = unit(x), Y = unit(sub(y, mul(X, dot(y, X)))), Z = cross(X, Y), r = Math.min(round, a * 0.45, b * 0.45 * (1 - Math.abs(ty) * 0.6), d * 0.45 * (1 - Math.abs(tz) * 0.6)), pos: V3[] = [], nor: V3[] = [], q: V3[] = [], idx: number[] = [], id = new Map<string, number>();
    const world = (v: V3): V3 => add(mul(X, v[0]), add(mul(Y, v[1]), mul(Z, v[2])));
    for (const sx of [1, -1]) for (const sy of [1, -1]) for (const sz of [1, -1]) for (let f = 0; f < 3; f++) {
      const B = b * (1 + ty * sx), D = d * (1 + tz * sx), l: V3 = [sx * (f === 0 ? a : a - r), sy * Math.max(0.002, f === 1 ? B : B - r), sz * Math.max(0.002, f === 2 ? D : D - r)];
      id.set(`${sx}${sy}${sz}${f}`, pos.length); pos.push(add(c, world(l))); nor.push(world(f === 0 ? [sx, 0, 0] : unit(f === 1 ? [-ty * b / a, sy, 0] : [-tz * d / a, 0, sz]))); q.push(l);
    }
    const g = (sx: number, sy: number, sz: number, f: number) => id.get(`${sx}${sy}${sz}${f}`)!;
    const tri = (i: number, j: number, k: number) => { const n = cross(sub(pos[j]!, pos[i]!), sub(pos[k]!, pos[i]!)), out = add(add(nor[i]!, nor[j]!), nor[k]!); if (dot(n, out) > 0) idx.push(i, j, k); else idx.push(i, k, j); };
    const quad = (i: number, j: number, k: number, l: number) => { tri(i, j, k); tri(i, k, l); };
    for (const s of [1, -1]) { quad(g(s, 1, 1, 0), g(s, -1, 1, 0), g(s, -1, -1, 0), g(s, 1, -1, 0)); quad(g(1, s, 1, 1), g(-1, s, 1, 1), g(-1, s, -1, 1), g(1, s, -1, 1)); quad(g(1, 1, s, 2), g(-1, 1, s, 2), g(-1, -1, s, 2), g(1, -1, s, 2)); }
    for (const s of [1, -1]) for (const t of [1, -1]) { quad(g(1, s, t, 1), g(-1, s, t, 1), g(-1, s, t, 2), g(1, s, t, 2)); quad(g(s, 1, t, 0), g(s, -1, t, 0), g(s, -1, t, 2), g(s, 1, t, 2)); quad(g(s, t, 1, 0), g(s, t, -1, 0), g(s, t, -1, 1), g(s, t, 1, 1)); for (const u of [1, -1]) tri(g(s, t, u, 0), g(s, t, u, 1), g(s, t, u, 2)); }
    this.hard(pos, nor, q, idx, o);
  }
  /** Turned on a lathe: [how far along x, radius] from end to end. A corner stays a corner. */
  turn(c: V3, x: V3, line: readonly (readonly [number, number])[], o: Opt = {}, sides = 22): void {
    const X = unit(x), e = unit(cross(X, Math.abs(X[1]) < 0.8 ? [0, 1, 0] : [1, 0, 0])), h = cross(X, e), pos: V3[] = [], nor: V3[] = [], q: V3[] = [], idx: number[] = [];
    for (let i = 0; i + 1 < line.length; i++) {
      const [d0, r0] = line[i]!, [d1, r1] = line[i + 1]!, l = Math.hypot(d1 - d0, r1 - r0); if (l < 1e-5) continue;
      const nd = -(r1 - r0) / l, nr = (d1 - d0) / l, base = pos.length;
      for (const [d, r] of [[d0, r0], [d1, r1]] as const) for (let k = 0; k <= sides; k++) { const a = (k / sides) * Math.PI * 2, u = add(mul(e, Math.cos(a)), mul(h, Math.sin(a))); pos.push(add(c, add(mul(X, d), mul(u, r)))); nor.push(add(mul(X, nd), mul(u, nr))); q.push([d, Math.cos(a) * r, Math.sin(a) * r]); }
      for (let k = 0; k < sides; k++) { const a = base + k, b = a + sides + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    }
    this.hard(pos, nor, q, idx, o);
  }
  /** A thick plate cut to a line that goes round it once, [along x, along x × y]; y is the way its face looks. `h` is half its thickness, and its
   *  edges are ground off by `off`: `edge` is what shows there. */
  cut(c: V3, x: V3, y: V3, round: readonly (readonly [number, number])[], h: number, off: number, o: Opt = {}, edge: Opt = o): void {
    const X = unit(x), Y = unit(sub(y, mul(X, dot(y, X)))), Z = cross(X, Y), n = round.length, area = round.reduce((a, p, i) => a + p[0] * round[(i + 1) % n]![1] - p[1] * round[(i + 1) % n]![0], 0);
    const line = area > 0 ? round : [...round].reverse(), out = line.map((p, i): readonly [number, number] => { const q = line[(i + 1) % n]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[1] - p[1]) / l, (p[0] - q[0]) / l]; });
    const inner = line.map((p, i): readonly [number, number] => { const a = out[(i + n - 1) % n]!, b = out[i]!, k = off / Math.max(0.35, 1 + a[0] * b[0] + a[1] * b[1]); return [p[0] - (a[0] + b[0]) * k, p[1] - (a[1] + b[1]) * k]; });
    const at = (p: readonly [number, number], d: number): V3 => add(c, add(mul(X, p[0]), add(mul(Y, d), mul(Z, p[1])))), local = (p: readonly [number, number], d: number): V3 => [p[0], d, p[1]], way = (v: readonly [number, number], up: number): V3 => unit(add(add(mul(X, v[0]), mul(Z, v[1])), mul(Y, up)));
    // its faces, an ear at a time
    const ears: number[] = [], left = line.map((_, i) => i), turn = (a: number, b: number, d: number) => (line[b]![0] - line[a]![0]) * (line[d]![1] - line[a]![1]) - (line[b]![1] - line[a]![1]) * (line[d]![0] - line[a]![0]);
    for (let tries = 0, i = 0; left.length > 2 && tries <= left.length; i++) {
      const m = left.length, a = left[(i + m - 1) % m]!, b = left[i % m]!, d = left[(i + 1) % m]!;
      if (turn(a, b, d) > 1e-9 && !left.some((k) => k !== a && k !== b && k !== d && turn(a, b, k) > 1e-9 && turn(b, d, k) > 1e-9 && turn(d, a, k) > 1e-9)) { ears.push(a, b, d); left.splice(i % m, 1); tries = 0; } else tries++;
    }
    const back = ears.flatMap((_, i) => (i % 3 === 0 ? [ears[i]! + n, ears[i + 1]! + n, ears[i + 2]! + n] : [])), face = ears.flatMap((_, i) => (i % 3 === 0 ? [ears[i]!, ears[i + 2]!, ears[i + 1]!] : []));
    this.hard([...inner.map((p) => at(p, h)), ...line.map((p) => at(p, -h))], [...line.map(() => Y), ...line.map(() => mul(Y, -1))], [...inner.map((p) => local(p, h)), ...line.map((p) => local(p, -h))], [...face, ...back], o);
    const strip = (lo: readonly (readonly [number, number])[], d0: number, hi: readonly (readonly [number, number])[], d1: number, up: number, s: Opt) => {
      const pos: V3[] = [], nor: V3[] = [], q: V3[] = [], idx: number[] = [];
      for (let i = 0; i < n; i++) { const j = (i + 1) % n, v = way(out[i]!, up), b = pos.length; for (const [l, d] of [[lo, d0], [hi, d1]] as const) for (const k of [i, j]) { pos.push(at(l[k]!, d)); nor.push(v); q.push(local(l[k]!, d)); } idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); }
      this.hard(pos, nor, q, idx, s);
    };
    strip(line, -h, line, h - off, 0, o); strip(line, h - off, inner, h, 1, edge);
  }
  /** A ring bent of round bar. */
  loop(c: V3, x: V3, y: V3, R: number, r: number, squash = 1, o: Opt = {}, n = 30, k = 9): void {
    const X = unit(x), Y = unit(sub(y, mul(X, dot(y, X)))), Z = cross(X, Y), pos: V3[] = [], nor: V3[] = [], q: V3[] = [], idx: number[] = [];
    for (let i = 0; i <= n; i++) for (let j = 0; j <= k; j++) { const a = (i / n) * Math.PI * 2, b = (j / k) * Math.PI * 2, u = add(mul(Y, Math.cos(a)), mul(Z, Math.sin(a) * squash)), w = add(mul(unit(u), Math.cos(b)), mul(X, Math.sin(b))); pos.push(add(c, add(mul(u, R), mul(w, r)))); nor.push(w); q.push([a * R, Math.cos(b) * r, Math.sin(b) * r]); }
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = i * (k + 1) + j, b = a + k + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    this.hard(pos, nor, q, idx, o);
  }
  /** A ball, or a lens, or a rivet. */
  ball(c: V3, x: V3, y: V3, a: number, b: number, d: number, o: Opt = {}): void {
    const X = unit(x), Y = unit(sub(y, mul(X, dot(y, X)))), Z = cross(X, Y), big = Math.max(a, b, d), n = big < 0.07 ? 8 : big < 0.2 ? 14 : 24, m = n >> 1, pos: V3[] = [], nor: V3[] = [], q: V3[] = [], idx: number[] = [];
    for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) { const t = (i / m) * Math.PI, f = (j / n) * Math.PI * 2, v: V3 = [Math.cos(t), Math.sin(t) * Math.cos(f), Math.sin(t) * Math.sin(f)]; pos.push(add(c, add(mul(X, v[0] * a), add(mul(Y, v[1] * b), mul(Z, v[2] * d))))); nor.push(unit(add(mul(X, v[0] / a), add(mul(Y, v[1] / b), mul(Z, v[2] / d))))); q.push([v[0] * a, v[1] * b, v[2] * d]); }
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const p = i * (n + 1) + j, r = p + n + 1; idx.push(p, r, p + 1, p + 1, r, r + 1); }
    this.hard(pos, nor, q, idx, o);
  }

  /** A membrane: a surface over (u, v) in 0..1; `edge` says how torn or how thick it is there. */
  sheet(nu: number, nv: number, at: (u: number, v: number) => V3, o: Opt & { free?: (u: number, v: number) => number; fade?: (u: number, v: number) => number; /** how much of the light outside gets to it */ light?: number; /** of a sail that gives off her heat: how long it is. It has veins across it, and v goes to its point */ sail?: number } = {}): void {
    const S = this.sheets, base = S.n, m = STUFF[o.is ?? 'wet'];
    const g: V3[] = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) g.push(at(i / nu, j / nv));
    const id = (i: number, j: number) => j * (nu + 1) + i;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const a = g[id(Math.max(0, i - 1), j)]!, b = g[id(Math.min(nu, i + 1), j)]!, c = g[id(i, Math.max(0, j - 1))]!, d = g[id(i, Math.min(nv, j + 1))]!;
      const nn = unit(cross(sub(b, a), sub(d, c))), p = g[id(i, j)]!, u = i / nu, v = j / nv;
      S.pos.push(...p); S.nor.push(...nn); S.q.push(u, v, o.sail ?? 0); S.mat.push(m[0], m[1], m[2], 0);
      S.bake.push(o.fade ? o.fade(u, v) : 1, o.light ?? 1, 0.5, o.glow ?? 0);
      S.anim.push(o.free ? o.free(u, v) : 0, this.part === 0 ? 0 : 1, 0, this.part);
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = base + id(i, j), b = a + 1, c = a + nu + 1, d = c + 1; S.idx.push(a, b, c, b, d, c); }
  }
}
