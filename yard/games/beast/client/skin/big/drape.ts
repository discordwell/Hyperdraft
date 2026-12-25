import * as THREE from 'three';
import { coats } from './strands.ts';

// A cloth that hangs (2026-12-24): points held to their neighbours by threads, which fall, lie on what is under them, are held
// where something holds them, and come after it late. It is reckoned as it goes, so it folds over whatever arms and knees are
// under it. What is drawn is a finer and softer skin over those points.
const { min, max, sqrt, floor, ceil } = Math;

type Three = readonly [x: number, y: number, z: number];
/** Something round it lies on: from one end to the other, so thick at each. */
export type Solid = { readonly a: Three; readonly b: Three; readonly ra: number; readonly rb: number };
/** What holds a point of it: a place of its own on something that moves (`on`), and how hard, 0 to 1. */
export type Pin = { readonly point: number; readonly on: number; readonly at: Three; readonly hard: number };
/** Its cut: `across` points in a row and `along` rows, and where each of them is in the cloth as it lies flat. */
export type Cut = { readonly across: number; readonly along: number; readonly flat: (i: number, j: number) => readonly [across: number, along: number] };

export class Drape {
  readonly across: number;
  readonly along: number;
  readonly flat: Float32Array;
  /** Where its points are, and where they were a step ago. */
  readonly at: Float64Array;
  private readonly was: Float64Array;
  private readonly pairs: Uint16Array;
  private readonly far: Float64Array;
  private readonly firm: Float64Array;
  private readonly free: Float64Array;

  /** `bends`: how stiff it is; `lies`: where its points are as nothing pulls at them, if that is not flat. */
  constructor(cut: Cut, bends = .25, lies?: ArrayLike<number>) {
    const { across: w, along: h } = cut;
    this.across = w; this.along = h;
    const many = w * h, pairs: number[] = [], far: number[] = [], firm: number[] = [];
    this.flat = new Float32Array(many * 2);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.flat.set(cut.flat(i, j), (j * w + i) * 2);
    this.at = new Float64Array(many * 3);
    this.was = new Float64Array(many * 3);
    this.free = new Float64Array(many).fill(1);
    const tie = (a: number, b: number, k: number): void => { pairs.push(a, b); far.push(lies === undefined ? Math.hypot(this.flat[a * 2]! - this.flat[b * 2]!, this.flat[a * 2 + 1]! - this.flat[b * 2 + 1]!) : Math.hypot(lies[a * 3]! - lies[b * 3]!, lies[a * 3 + 1]! - lies[b * 3 + 1]!, lies[a * 3 + 2]! - lies[b * 3 + 2]!)); firm.push(k); };
    // From the crown outward to both hems, so that one pass carries the weight of the whole cloth.
    const mid = floor(h / 2), rows = Array.from({ length: h }, (_, k) => (k % 2 ? mid + ceil(k / 2) : mid - k / 2)).filter((j) => j >= 0 && j < h);
    for (const j of rows) for (let i = 0; i < w; i++) {
      const o = j * w + i, step = j <= mid ? -1 : 1, n = j + step;
      if (i + 1 < w) tie(o, o + 1, 1);
      if (n >= 0 && n < h) { const p = n * w + i; tie(o, p, 1); if (i + 1 < w) { tie(o, p + 1, .5); tie(o + 1, p, .5); } }
      if (i + 2 < w) tie(o, o + 2, bends);
      if (n + step >= 0 && n + step < h) tie(o, (n + step) * w + i, bends);
    }
    // What the way out from the middle leaves out: the middle's own two sides.
    for (let i = 0; i < w && mid + 1 < h; i++) tie(mid * w + i, (mid + 1) * w + i, 1);
    this.pairs = Uint16Array.from(pairs); this.far = Float64Array.from(far, (x) => x * x); this.firm = Float64Array.from(firm);
  }

  /** Lays it where `place` says, and still. */
  put(place: (point: number) => Three): void { for (let p = 0; p < this.at.length / 3; p++) this.at.set(place(p), p * 3); this.was.set(this.at); }
  puts(points: ArrayLike<number>): void { this.at.set(points); this.was.set(points); }
  /** As it lies now, still. */
  stills(): void { this.was.set(this.at); }

  /** Brings every point of it a share of the way to where `to` has it: for a cloth that is pulled off or on. */
  goesTo(to: (point: number) => Three, much: number): void { const { at, was } = this; for (let p = 0, o = 0; o < at.length; p++, o += 3) { const q = to(p); for (let c = 0; c < 3; c++) { const d = (q[c]! - at[o + c]!) * much; at[o + c]! += d; was[o + c]! += d * .7; } } }

  /** All of it but what is held stays behind by `x`, `y`, `z`, as the figure goes on under it. */
  stays(x: number, y: number, z: number): void { const { at, was } = this; for (let o = 0; o < at.length; o += 3) { at[o]! += x; at[o + 1]! += y; at[o + 2]! += z; was[o]! += x; was[o + 1]! += y; was[o + 2]! += z; } }

  /**
   * One step of `dt` seconds. `falls`: how fast it falls, in its units a second, each second; `keeps`: what is left of its way after the step; `blows`: a wind on it; `spreads`: how hard it is drawn apart to its two sides, for a cloth that hangs wide.
   * `holds`: the places its pins are at now.
   */
  steps(dt: number, passes: number, falls: number, keeps: number, pins: readonly Pin[], holds: ArrayLike<number>, solids: readonly Solid[], rubs = .35, blows: Three = [0, 0, 0], spreads = 0): void {
    const { at, was, pairs, far, firm, free } = this, many = at.length / 3, g = falls * dt * dt, wx = blows[0] * dt * dt, wy = blows[1] * dt * dt, wz = blows[2] * dt * dt;
    const { flat } = this, side = spreads * dt * dt;
    for (let o = 0, n = 0; o < at.length; o += 3, n += 2) {
      const x = at[o]!, y = at[o + 1]!, z = at[o + 2]!;
      at[o] = x + (x - was[o]!) * keeps + wx + flat[n]! * side; at[o + 1] = y + (y - was[o + 1]!) * keeps - g + wy; at[o + 2] = z + (z - was[o + 2]!) * keeps + wz;
      was[o] = x; was[o + 1] = y; was[o + 2] = z;
    }
    free.fill(1);
    pins.forEach(({ point, hard }, k) => {
      const o = point * 3;
      for (let c = 0; c < 3; c++) at[o + c]! += (holds[k * 3 + c]! - at[o + c]!) * hard;
      free[point] = min(free[point]!, 1 - hard);
    });
    for (let pass = 0; pass < passes; pass++) {
      for (let k = 0, i = 0; i < pairs.length; i += 2, k++) {
        const p = pairs[i]!, q = pairs[i + 1]!, wp = free[p]!, wq = free[q]!, sum = wp + wq;
        if (sum === 0) continue;
        // As far as they were in the flat cloth, near enough, and with no root to be drawn.
        const a = p * 3, b = q * 3, x = at[b]! - at[a]!, y = at[b + 1]! - at[a + 1]!, z = at[b + 2]! - at[a + 2]!, l = far[k]!, m = firm[k]! * (1 - 2 * l / (x * x + y * y + z * z + l)) / sum;
        at[a]! += x * m * wp; at[a + 1]! += y * m * wp; at[a + 2]! += z * m * wp;
        at[b]! -= x * m * wq; at[b + 1]! -= y * m * wq; at[b + 2]! -= z * m * wq;
      }
      if (pass !== passes >> 1 && pass !== passes - 1) continue;
      for (const { a, b, ra, rb } of solids) {
        const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], long = dx * dx + dy * dy + dz * dz || 1e-6, most = max(ra, rb);
        const x0 = min(a[0], b[0]) - most, x1 = max(a[0], b[0]) + most, y0 = min(a[1], b[1]) - most, y1 = max(a[1], b[1]) + most;
        for (let n = 0, o = 0; n < many; n++, o += 3) {
          const x = at[o]!, y = at[o + 1]!;
          if (x < x0 || x > x1 || y < y0 || y > y1 || free[n] === 0) continue;
          const z = at[o + 2]!, t = min(1, max(0, ((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / long)), r = ra + (rb - ra) * t;
          const ex = x - a[0] - dx * t, ey = y - a[1] - dy * t, ez = z - a[2] - dz * t, d = ex * ex + ey * ey + ez * ez;
          if (d >= r * r) continue;
          const out = (r / (sqrt(d) || 1e-6) - 1);
          at[o] = x + ex * out; at[o + 1] = y + ey * out; at[o + 2] = z + ez * out;
          was[o]! += (at[o]! - was[o]!) * rubs; was[o + 1]! += (at[o + 1]! - was[o + 1]!) * rubs; was[o + 2]! += (at[o + 2]! - was[o + 2]!) * rubs;
        }
      }
    }
    for (let o = 1; o < at.length; o += 3) if (at[o]! < .25) { at[o] = .25; was[o - 1]! += (at[o - 1]! - was[o - 1]!) * .6; was[o + 1]! += (at[o + 1]! - was[o + 1]!) * .6; }
  }
}

/** Twice as many points between those of `from`, `soft` how much it leaves out of them, 0 to 1; along a row of `count`, each `step` numbers from the next. */
function between(from: ArrayLike<number>, at: number, step: number, count: number, to: Float64Array | Float32Array, toAt: number, toStep: number, soft: number): void {
  const side = soft / 6, own = 1 - 2 * side, next = -.0625 + soft * .083, half = (1 - 2 * next) / 2;
  for (let i = 0; i < count; i++) {
    const a = at + max(0, i - 1) * step, b = at + i * step, c = at + min(count - 1, i + 1) * step, d = at + min(count - 1, i + 2) * step, e = toAt + 2 * i * toStep, end = i === 0 || i === count - 1;
    for (let k = 0; k < 3; k++) {
      to[e + k] = end ? from[b + k]! : from[a + k]! * side + from[b + k]! * own + from[c + k]! * side;
      if (i + 1 < count) to[e + toStep + k] = (from[b + k]! + from[c + k]!) * half + (from[a + k]! + from[d + k]!) * next;
    }
  }
}
/** The same for a whole cloth, `rows` for what lies between. */
function finer(from: ArrayLike<number>, w: number, h: number, to: Float64Array | Float32Array, rows: Float64Array, soft: number): void {
  const w2 = 2 * w - 1;
  for (let j = 0; j < h; j++) between(from, j * w * 3, 3, w, rows, j * w2 * 3, 3, soft);
  for (let i = 0; i < w2; i++) between(rows, i * 3, w2 * 3, h, to, i * 3, w2 * 3, soft);
}

/**
 * A cloth whose folds were worked out once, finely (`lies`, `cut.across` by `cut.along` points, both odd), and which hangs and comes after
 * as every second of those points does. The small folds between those go with it where they are. What is drawn is twice as fine again.
 */
export class Folds {
  readonly drape: Drape;
  readonly geometry = new THREE.BufferGeometry();
  private readonly w: number;
  private readonly h: number;
  /** What each fine point stands off the soft skin over the reckoned ones: across, along and out of it. */
  private readonly off: Float64Array;
  private readonly over: Float64Array;
  private readonly fine: Float64Array;
  private readonly rows: Float64Array;
  private readonly rows2: Float64Array;
  private readonly position: THREE.BufferAttribute;
  private readonly normal: THREE.BufferAttribute;
  private readonly fold: THREE.BufferAttribute;

  constructor(cut: Cut, lies: ArrayLike<number>, bends = .2) {
    const w = (this.w = cut.across), h = (this.h = cut.along), w1 = (w + 1) / 2, h1 = (h + 1) / 2, flat = (i: number, j: number): readonly [number, number] => cut.flat(i * 2, j * 2);
    const rough = new Float64Array(w1 * h1 * 3);
    for (let j = 0; j < h1; j++) for (let i = 0; i < w1; i++) for (let k = 0; k < 3; k++) rough[(j * w1 + i) * 3 + k] = lies[(j * 2 * w + i * 2) * 3 + k]!;
    this.drape = new Drape({ across: w1, along: h1, flat }, bends, rough);
    this.drape.puts(rough);
    this.off = new Float64Array(w * h * 3); this.over = new Float64Array(w * h * 3); this.fine = new Float64Array(w * h * 3); this.rows = new Float64Array(w * h1 * 3);
    finer(rough, w1, h1, this.over, this.rows, 0);
    this.frames((o, a, b, c) => { const x = lies[o]! - this.over[o]!, y = lies[o + 1]! - this.over[o + 1]!, z = lies[o + 2]! - this.over[o + 2]!; for (const [k, v] of [a, b, c].entries()) this.off[o + k] = x * v[0]! + y * v[1]! + z * v[2]!; });
    const W = 2 * w - 1, H = 2 * h - 1, many = W * H, index = new Uint16Array((W - 1) * (H - 1) * 6), on = new Float32Array(many * 2), g = this.geometry;
    this.rows2 = new Float64Array(W * h * 3);
    let n = 0;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const a = cut.flat(i >> 1, j >> 1), b = cut.flat((i + 1) >> 1, (j + 1) >> 1), p = j * W + i;
      on[p * 2] = (a[0] + b[0]) / 2; on[p * 2 + 1] = (a[1] + b[1]) / 2;
      if (i + 1 < W && j + 1 < H) { index.set((i + j) & 1 ? [p, p + W, p + 1, p + 1, p + W, p + W + 1] : [p, p + W + 1, p + 1, p, p + W, p + W + 1], n); n += 6; }
    }
    g.setIndex(new THREE.BufferAttribute(index, 1));
    g.setAttribute('position', (this.position = new THREE.BufferAttribute(new Float32Array(many * 3), 3)));
    g.setAttribute('normal', (this.normal = new THREE.BufferAttribute(new Float32Array(many * 3), 3)));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(many * 3).fill(1), 3));
    g.setAttribute('coat', new THREE.BufferAttribute(coats(many, -.8, .05, 0), 3));
    g.setAttribute('lies', new THREE.BufferAttribute(on, 2));
    g.setAttribute('fold', (this.fold = new THREE.BufferAttribute(new Float32Array(many), 1)));
  }

  /** Which way the soft skin looks at each fine point: across it, along it and out of it, the same three arrays every time. */
  private frames(each: (o: number, across: Float64Array, along: Float64Array, out: Float64Array) => void): void {
    const { w, h, over: p } = this, a = new Float64Array(3), b = new Float64Array(3), c = new Float64Array(3);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const o = (j * w + i) * 3, l = i > 0 ? o - 3 : o, r = i < w - 1 ? o + 3 : o, u = j > 0 ? o - w * 3 : o, d = j < h - 1 ? o + w * 3 : o;
      let x = p[r]! - p[l]!, y = p[r + 1]! - p[l + 1]!, z = p[r + 2]! - p[l + 2]!, m = 1 / (sqrt(x * x + y * y + z * z) || 1);
      x *= m; y *= m; z *= m;
      const e = p[u]! - p[d]!, f = p[u + 1]! - p[d + 1]!, g = p[u + 2]! - p[d + 2]!;
      let s = y * g - z * f, t = z * e - x * g, v = x * f - y * e;
      m = 1 / (sqrt(s * s + t * t + v * v) || 1);
      s *= m; t *= m; v *= m;
      a[0] = x; a[1] = y; a[2] = z; c[0] = s; c[1] = t; c[2] = v; b[0] = t * z - v * y; b[1] = v * x - s * z; b[2] = s * y - t * x;
      each(o, a, b, c);
    }
  }

  /** Lays what is drawn of it over its cloth as that is now. */
  lies(soft = .5): void {
    const { drape, off, over, fine } = this, w = this.w * 2 - 1, h = this.h * 2 - 1;
    finer(drape.at, drape.across, drape.along, over, this.rows, 0);
    this.frames((o, a, b, c) => { const x = off[o]!, y = off[o + 1]!, z = off[o + 2]!; fine[o] = over[o]! + a[0]! * x + b[0]! * y + c[0]! * z; fine[o + 1] = over[o + 1]! + a[1]! * x + b[1]! * y + c[1]! * z; fine[o + 2] = over[o + 2]! + a[2]! * x + b[2]! * y + c[2]! * z; });
    const p = this.position.array as Float32Array, n = this.normal.array as Float32Array, f = this.fold.array as Float32Array;
    finer(fine, this.w, this.h, p, this.rows2, soft);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const o = (j * w + i) * 3, l = i > 0 ? o - 3 : o, r = i < w - 1 ? o + 3 : o, u = j > 0 ? o - w * 3 : o, d = j < h - 1 ? o + w * 3 : o;
      const ax = p[r]! - p[l]!, ay = p[r + 1]! - p[l + 1]!, az = p[r + 2]! - p[l + 2]!, bx = p[u]! - p[d]!, by = p[u + 1]! - p[d + 1]!, bz = p[u + 2]! - p[d + 2]!;
      let x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx;
      const m = 1 / (sqrt(x * x + y * y + z * z) || 1);
      x *= m; y *= m; z *= m;
      n[o] = x; n[o + 1] = y; n[o + 2] = z;
      // How far it lies in from what is beside it: the bottom of a fold is dark.
      const e = (j * w + min(w - 1, i + 3)) * 3, g = (j * w + max(0, i - 3)) * 3, q = (min(h - 1, j + 3) * w + i) * 3, s = (max(0, j - 3) * w + i) * 3;
      f[j * w + i] = ((p[e]! + p[g]! + p[q]! + p[s]!) / 4 - p[o]!) * x + ((p[e + 1]! + p[g + 1]! + p[q + 1]! + p[s + 1]!) / 4 - p[o + 1]!) * y + ((p[e + 2]! + p[g + 2]! + p[q + 2]! + p[s + 2]!) / 4 - p[o + 2]!) * z;
    }
    this.position.needsUpdate = this.normal.needsUpdate = this.fold.needsUpdate = true;
  }
}
