import * as THREE from 'three';
import { gloss } from '../kit.ts';

// Long hair for the big ones (2026-12-24): fur on limbs, a mane, a curtain of wet hair, the loose nap of an old plush. Every
// strand is a thin ribbon of its own, gathered into tufts, all of them in one call. A limb lies along a line that is laid anew
// each frame, as those of soft.ts and nap.ts do; the frames along it go to the card as one small picture, and the strands stand
// on them there. The tips go by the same frames as they were a moment ago, each on a spring, so hair comes after its body,
// swings on as that stops, and hangs. The look of a strand is the Beast's own fur's: dark at its root, light at its tip.
const { sin, cos, PI, abs, min, max, sqrt, floor, exp, ceil } = Math;

/** A point a limb runs through: where, and how thick it is there, in the plane it lies in and across it. */
export type Bead = readonly [x: number, y: number, z: number, thick: number, across: number];
type Rgb = readonly [number, number, number];
/** A colour as light, for what is worked out here. */
export const lit = (hex: number): Rgb => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };
export const blend = (a: Rgb, b: Rgb, k: number): Rgb => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
/** The same row of numbers from 0 to 1 every time. */
export function dice(seed: number): () => number {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** What grows on a limb at a place along it (0 to 1) and round it (0 to 1: a quarter is the side to the lens, a half its right as it hangs). */
export type Grows = {
  /** How long the hair is there, in the figure's units; none where 0. */
  readonly long: (along: number, round: number) => number;
  readonly tint: (along: number, round: number) => Rgb;
  /** How many strands stand on a square of one unit. */
  readonly dense: number;
  /** How far apart its tufts are, and how hard they are gathered, 0 to 1. */
  readonly tuft: number;
  readonly gathers: number;
  /** How far it lies along the limb: 1 toward its end, -1 toward its root, 0 straight off. */
  readonly comb: number;
  /** How wide a strand is at its root. */
  readonly wide: number;
};
export type Skin = (along: number, round: number) => Rgb;
type Limb = { readonly from: number; readonly at: number; readonly rings: number; readonly round: number; readonly caps: number; readonly bare: boolean; readonly lumps: Float32Array | null; readonly ends: readonly [number, number] };

/** What the strands are made of besides their places: how much they hang, and how they shine. */
export type Look = {
  /** How far a tip falls of its own weight, in its own length. */
  readonly hangs: number;
  /** How wet it is: 0 dull fur, 1 wet hair with hard lights along it. */
  readonly wet?: number;
  /** How much of the cool light round its edges it takes, 1 as fur does. */
  readonly rim?: number;
  /** How often the tips swing in a second, and how soon they are still (1: they do not swing past). */
  readonly swings?: number;
  readonly still?: number;
};

const through = (a: number, b: number, c: number, d: number, u: number): number => b + .5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)));
/** Rows of the frames' picture: the place and the thickness, the way across the plane it lies in and the width, the way to the lens, the way along; and the same a moment ago. */
const ROWS = 8;
/** Pieces of a strand. */
const PIECES = 4;

/** One surface for all of a shape's points (kit.ts `coat`). */
export function coats(many: number, metal: number, glow: number, rim: number): Float32Array { const all = new Float32Array(many * 3); for (let i = 0; i < all.length; i += 3) { all[i] = metal; all[i + 1] = glow; all[i + 2] = rim; } return all; }

const STREWN = new Map<string, Roots>();

export class Shag {
  private readonly limbs: Limb[] = [];
  private columns = 0;
  private points: number[] = [];
  private tints: number[] = [];
  private index: number[] = [];
  private weft: number[] = [];
  private sewn = false;
  private readonly grown: { readonly limb: number; readonly beads: readonly Bead[]; readonly grows: Grows }[] = [];
  /** Every strand: where it stands in the frames (the column and the place in the frame), the way its skin faces, the way it leaves, its tuft, its lot, its colour. */
  private frames = new Float32Array(0);
  private picture: THREE.DataTexture | null = null;
  private position: THREE.BufferAttribute | null = null;
  private normal: THREE.BufferAttribute | null = null;
  private skinLit: ReturnType<typeof gloss> | null = null;
  private hair: THREE.ShaderMaterial | null = null;
  private speed = new Float32Array(0);
  private last = Number.NaN;
  private look: Look = { hangs: 0 };
  private readonly ring = new Float64Array(5);
  /** The skin under the hair, and the hair. */
  mesh: THREE.Mesh | null = null;
  strands: THREE.Mesh | null = null;

  /**
   * A limb of `rings` rings with `round` points to each, as it lies along `beads` where it is built, `skin` its colour and `grows` its
   * hair. Returns its number, for `lay`. `caps`: rings that close each end; `bare`: no skin of it is drawn; `lumps`: how far its skin stands out
   * at a place along and round it, for folds and seams; `ends`: how far each of its ends is rounded out, 0 cut off flat; `cloth`: what it is made of (woven.ts), whose threads run round it and along it.
   */
  limb(rings: number, round: number, beads: readonly Bead[], skin: Skin, grows?: Grows, { caps = 3, bare = false, lumps, cloth, ends = [1, 1] }: { caps?: number; bare?: boolean; ends?: readonly [first: number, last: number]; lumps?: (along: number, round: number) => number; cloth?: number | ((along: number, round: number) => number) } = {}): number {
    const at = this.points.length / 3, all = rings + 2 * caps;
    if (!bare) {
      let far = 0, [x, y, z] = beads[0]!;
      for (let i = 0; i < all; i++) {
        const s = min(1, max(0, (i - caps) / (rings - 1))), b = this.on(beads, s), r = b[3]! + b[4]!;
        far += sqrt((b[0]! - x) ** 2 + (b[1]! - y) ** 2 + (b[2]! - z) ** 2) + (i < caps || i >= rings + caps ? r / 2 / caps : 0);
        x = b[0]!; y = b[1]!; z = b[2]!;
        for (let k = 0; k < round; k++) { this.points.push(0, 0, 0); this.tints.push(...skin(s, k / round)); this.weft.push((k < round / 2 ? k : round - k) / round * PI * r, far, cloth === undefined ? -1 : typeof cloth === 'number' ? cloth : cloth(s, k / round)); }
        this.sewn ||= cloth !== undefined;
      }
      for (let i = 0; i < all - 1; i++) for (let k = 0; k < round; k++) { const a = at + i * round + k, b = at + i * round + (k + 1) % round; this.index.push(a, b, a + round, b, b + round, a + round); }
    }
    this.limbs.push({ from: this.columns, at, rings, round, caps, bare, lumps: lumps === undefined ? null : Float32Array.from({ length: rings * round }, (_, i) => lumps(floor(i / round) / (rings - 1), (i % round) / round)), ends });
    this.columns += rings;
    const n = this.limbs.length - 1;
    if (grows !== undefined) this.grown.push({ limb: n, beads, grows });
    return n;
  }

  /** A place for hair that stands on something stiff: where it stands and which way it faces are told in that thing's own room (`stand`), moved by `moves`. */
  private readonly set: { readonly column: number; readonly roots: readonly Root[] }[] = [];
  stiff(roots: readonly Root[]): number {
    const column = this.columns;
    this.columns += 1;
    this.set.push({ column, roots });
    return column;
  }

  /** Hangs it from a joint, once all its limbs are on it. `kind`: whose hair it is, which is strewn once for all of that kind. */
  finish(parent: THREE.Object3D, look: Look, kind: string, dull = -.6, coat: () => ReturnType<typeof gloss> = gloss): this {
    this.look = look;
    this.frames = new Float32Array(this.columns * ROWS * 4);
    this.speed = new Float32Array(this.columns * 16);
    const geometry = new THREE.BufferGeometry(), many = this.points.length / 3;
    if (many > 0) {
      geometry.setIndex(this.index);
      geometry.setAttribute('position', (this.position = new THREE.Float32BufferAttribute(this.points, 3)));
      geometry.setAttribute('normal', (this.normal = new THREE.BufferAttribute(new Float32Array(many * 3), 3)));
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(this.tints, 3));
      geometry.setAttribute('coat', new THREE.BufferAttribute(coats(many, dull, .03, -.6), 3));
      if (this.sewn) geometry.setAttribute('weft', new THREE.Float32BufferAttribute(this.weft, 3));
      this.skinLit = coat();
      this.mesh = new THREE.Mesh(geometry, this.skinLit.material);
      this.mesh.frustumCulled = false;
      parent.add(this.mesh);
    }
    this.picture = new THREE.DataTexture(this.frames, this.columns, ROWS, THREE.RGBAFormat, THREE.FloatType);
    let roots = STREWN.get(kind);
    if (roots === undefined) STREWN.set(kind, (roots = this.rooted(dice(kind.length * 977 + this.columns))));
    if (roots.many > 0) {
      this.hair = hairOf(this.picture, look, roots.wide);
      this.strands = new THREE.Mesh(ribbons(roots), this.hair);
      this.strands.frustumCulled = false;
      this.strands.userData['strands'] = { ...roots, ...look, frames: this.frames, columns: this.columns };
      parent.add(this.strands);
    }
    this.points = []; this.tints = []; this.index = []; this.weft = [];
    return this;
  }

  /** Strews the strands over every limb, tuft by tuft, as many on each as it has skin. */
  private rooted(rnd: () => number): Roots {
    const STEPS = 40, plans = this.grown.map(({ limb, beads, grows }) => {
      const { from, rings, caps, ends } = this.limbs[limb]!, sum = new Float64Array(STEPS + 1);
      let long = 0, [x, y, z, r] = [0, 0, 0, 0];
      for (let i = 0; i <= STEPS; i++) {
        const b = this.on(beads, i / STEPS), l = i === 0 ? 0 : sqrt((x - b[0]!) ** 2 + (y - b[1]!) ** 2 + (z - b[2]!) ** 2);
        long += l;
        if (i > 0) sum[i] = sum[i - 1]! + l * PI / 2 * (r + b[3]! + b[4]!);
        x = b[0]!; y = b[1]!; z = b[2]!; r = b[3]! + b[4]!;
      }
      const end = (s: 0 | 1): number => { if (caps === 0 || ends[s] < .5 || grows.long(s, .25) + grows.long(s, .75) <= .04) return 0; const b = this.on(beads, s); return 2 * PI * min(b[3]!, b[4]!) ** 2; };
      const root = end(0), cap = root + end(1), area = sum[STEPS]!, cell = grows.tuft * grows.tuft * .8, each = max(1, Math.round(cell * grows.dense));
      return { grows, from, rings, ends, sum, long, cap, root, area, beads, each, tufts: ceil((area + cap) / cell) };
    });
    const most = plans.reduce((n, p) => n + p.tufts * p.each, 0) + this.set.reduce((n, s) => n + s.roots.length, 0);
    const root = new Float32Array(most * 4), pull = new Float32Array(most * 3), facing = new Int8Array(most * 4), way = new Int8Array(most * 4), seeds = new Uint8Array(most * 4), tint = new Uint8Array(most * 4);
    let n = 0, longest = .001, wide = 0;
    for (const p of plans) for (let i = 0; i <= 12; i++) for (let k = 0; k < 8; k++) longest = max(longest, p.grows.long(i / 12, k / 8) * 1.05);
    for (const s of this.set) for (const r of s.roots) longest = max(longest, r.long);
    const put = (x: number, lx: number, u: number, v: number, nx: number, nu: number, nv: number, wx: number, wu: number, wv: number, long: number, px: number, pu: number, pv: number, c0: number, c1: number, c2: number, c3: number): void => {
      const o = n * 4, nl = 126 / (sqrt(nx * nx + nu * nu + nv * nv) || 1), wl = 126 / (sqrt(wx * wx + wu * wu + wv * wv) || 1);
      root[o] = x; root[o + 1] = lx; root[o + 2] = u; root[o + 3] = v;
      pull[n * 3] = px; pull[n * 3 + 1] = pu; pull[n * 3 + 2] = pv;
      facing[o] = nx * nl; facing[o + 1] = nu * nl; facing[o + 2] = nv * nl;
      way[o] = wx * wl; way[o + 1] = wu * wl; way[o + 2] = wv * wl; way[o + 3] = min(127, 127 * long / longest);
      seeds[o] = 255 * rnd(); seeds[o + 1] = 255 * rnd(); seeds[o + 2] = 255 * rnd(); seeds[o + 3] = 255 * rnd();
      tint[o] = c0; tint[o + 1] = c1; tint[o + 2] = c2; tint[o + 3] = c3;
      n++;
    };
    const light = (c: number): number => 255 * sqrt(min(1, c));
    for (const { grows, from, rings, ends, sum, long, cap, root: first, area, beads, each, tufts } of plans) {
      const g = grows.tuft * .74, k2 = grows.gathers, side = 1 - .5 * abs(grows.comb);
      wide = max(wide, grows.wide);
      for (let t = 0, k = 0; t < tufts; t++) {
        // The tufts one after another along it, each at a turn of its own.
        const q = (t + rnd()) / tufts * (area + cap), turn = (t * .618034 + .05 * rnd()) % 1;
        if (q > area) {
          // On one of its round ends.
          const start = q < area + first, s = start ? 0 : 1, way1 = start ? -1 : 1, l = grows.long(s, turn), r = this.on(beads, s), c = grows.tint(s, turn), x = start ? from : from + rings - 1.001, high = min(r[3]!, r[4]!) * ends[start ? 0 : 1];
          if (l > .02) for (let m = 0; m < each; m++) { const lift = Math.asin(rnd() * .98), a = rnd() * 2 * PI, h = cos(lift), u = cos(a) * h, v = sin(a) * h, w = way1 * sin(lift); put(x, w * high, u, v, w, u, v, grows.comb * .6 + w, u, v, l, 0, 0, 0, light(c[0]), light(c[1]), light(c[2]), 90); }
          continue;
        }
        while (k < STEPS - 1 && sum[k + 1]! < q) k++;
        const s = (k + (q - sum[k]!) / max(1e-6, sum[k + 1]! - sum[k]!)) / STEPS, l = grows.long(s, turn);
        if (l <= .02) continue;
        const r = this.on(beads, s), ru = r[3]!, ra = r[4]!, round = PI * (ru + ra), c = grows.tint(s, turn), own = .62 + .76 * rnd(), c0 = light(c[0] * own), c1 = light(c[1] * own), c2 = light(c[2] * own), b = turn * 2 * PI, bu = cos(b), bv = sin(b);
        for (let m = 0; m < each; m++) {
          const out = sqrt(rnd()) * g, way1 = rnd() * 2 * PI, ds = out * cos(way1) / long, a = b + out * sin(way1) / round * 2 * PI, s1 = min(1, max(0, s + ds)), u = cos(a), v = sin(a);
          put(from + s1 * (rings - 1.001), 0, u, v, 0, u, v, grows.comb, u * side, v * side, l, (s - s1) * long * k2, (bu - u) * ru * k2, (bv - v) * ra * k2, c0, c1, c2, 200 * out / g);
        }
      }
    }
    for (const { column, roots } of this.set) for (const r of roots) {
      const [px, py, pz] = r.pull ?? [0, 0, 0];
      wide = max(wide, r.wide ?? 0);
      put(column, r.at[1], r.at[0], r.at[2], r.faces[1], r.faces[0], r.faces[2], r.way[1], r.way[0], r.way[2], r.long, py, px, pz, light(r.tint[0]), light(r.tint[1]), light(r.tint[2]), 120);
    }
    return { many: n, longest, wide, root: root.subarray(0, n * 4), pull: pull.subarray(0, n * 3), facing: facing.subarray(0, n * 4), way: way.subarray(0, n * 4), seeds: seeds.subarray(0, n * 4), tint: tint.subarray(0, n * 4) };
  }

  /** Where a limb through `beads` is at `along`, 0 to 1: x, y, z, its thickness and its width there. The same array every time. */
  on(beads: readonly Bead[], along: number): Float64Array {
    const last = beads.length - 1, t = min(1, max(0, along)) * last, i = min(last - 1, floor(t)), u = t - i;
    const a = beads[max(0, i - 1)]!, b = beads[i]!, c = beads[i + 1]!, d = beads[min(last, i + 2)]!;
    for (let k = 0; k < 5; k++) this.ring[k] = through(a[k]!, b[k]!, c[k]!, d[k]!, u);
    this.ring[3] = max(.05, this.ring[3]!); this.ring[4] = max(.05, this.ring[4]!);
    return this.ring;
  }

  /** Lays limb `n` along `beads`. `toward`: the way its front looks at its root; it is carried along it without a twist. */
  lay(n: number, beads: readonly Bead[], toward: readonly [number, number, number] = [0, 0, 1]): void {
    const { from, at, rings, round, caps, bare, lumps, ends } = this.limbs[n]!, f = this.frames, w = this.columns * 4, step = .5 / (rings - 1);
    let [ax, ay, az] = toward;
    const p = this.position?.array as Float32Array, q = this.normal?.array as Float32Array;
    for (let i = 0; i < rings; i++) {
      const s = i / (rings - 1);
      let r = this.on(beads, s - step);
      const x0 = r[0]!, y0 = r[1]!, z0 = r[2]!, r0 = r[3]! + r[4]!;
      r = this.on(beads, s + step);
      let tx = r[0]! - x0, ty = r[1]! - y0, tz = r[2]! - z0;
      const long = sqrt(tx * tx + ty * ty + tz * tz) || 1e-6, swells = max(-1, min(1, (r[3]! + r[4]! - r0) / 2 / long));
      tx /= long; ty /= long; tz /= long;
      r = this.on(beads, s);
      const d = ax * tx + ay * ty + az * tz;
      ax -= d * tx; ay -= d * ty; az -= d * tz;
      const l = sqrt(ax * ax + ay * ay + az * az) || 1e-6;
      ax /= l; ay /= l; az /= l;
      const ux = ay * tz - az * ty, uy = az * tx - ax * tz, uz = ax * ty - ay * tx, c = (from + i) * 4, [cx, cy, cz, ru, ra] = r as unknown as [number, number, number, number, number];
      f[c] = cx; f[c + 1] = cy; f[c + 2] = cz; f[c + 3] = ru;
      f[w + c] = ux; f[w + c + 1] = uy; f[w + c + 2] = uz; f[w + c + 3] = ra;
      f[2 * w + c] = ax; f[2 * w + c + 1] = ay; f[2 * w + c + 2] = az;
      f[3 * w + c] = tx; f[3 * w + c + 1] = ty; f[3 * w + c + 2] = tz;
      if (bare) continue;
      const first = i === 0 ? 0 : i + caps, end = i === rings - 1 ? i + 2 * caps : i + caps;
      for (let j = i === 0 ? 0 : first; j <= end; j++) {
        const cap = j < caps ? -(caps - j) / caps : j >= rings + caps ? (j - rings - caps + 1) / caps : 0, turn = cap * PI / 2 * .985, shut = cos(turn), out = sin(turn) * min(ru, ra) * ends[cap < 0 ? 0 : 1], lean = cap === 0 ? -swells : sin(turn);
        for (let k = 0; k < round; k++) {
          const g = k / round * 2 * PI, a = cos(g), b = sin(g), o = (at + j * round + k) * 3, more = lumps === null ? 0 : lumps[i * round + k]!, u = a * (ru + more) * shut, v = b * (ra + more) * shut;
          p[o] = cx + tx * out + ux * u + ax * v; p[o + 1] = cy + ty * out + uy * u + ay * v; p[o + 2] = cz + tz * out + uz * u + az * v;
          let n1 = a * ra, n2 = b * ru;
          const m = (cap === 0 ? 1 : shut) / (sqrt(n1 * n1 + n2 * n2) || 1);
          n1 *= m; n2 *= m;
          const nx = ux * n1 + ax * n2 + tx * lean, ny = uy * n1 + ay * n2 + ty * lean, nz = uz * n1 + az * n2 + tz * lean, e = 1 / (sqrt(nx * nx + ny * ny + nz * nz) || 1);
          q[o] = nx * e; q[o + 1] = ny * e; q[o + 2] = nz * e;
        }
      }
    }
    if (lumps !== null) this.creases(n);
  }

  /** How a skin with folds faces, by where its points are now. */
  private creases(n: number): void {
    const { at, rings, round, caps } = this.limbs[n]!, p = this.position!.array as Float32Array, q = this.normal!.array as Float32Array;
    for (let j = 1; j < rings + 2 * caps - 1; j++) for (let k = 0; k < round; k++) {
      const o = (at + j * round + k) * 3, l = (at + j * round + (k + round - 1) % round) * 3, r = (at + j * round + (k + 1) % round) * 3, u = o - round * 3, d = o + round * 3;
      const ax = p[r]! - p[l]!, ay = p[r + 1]! - p[l + 1]!, az = p[r + 2]! - p[l + 2]!, bx = p[d]! - p[u]!, by = p[d + 1]! - p[u + 1]!, bz = p[d + 2]! - p[u + 2]!;
      const x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, m = 1 / (sqrt(x * x + y * y + z * z) || 1);
      q[o] = x * m; q[o + 1] = y * m; q[o + 2] = z * m;
    }
  }

  /** A place on limb `n` as it lies now, `along` and `round` it (0 to 1), `out` off its skin: where, which way it faces, and which way it runs. */
  spot(n: number, along: number, round: number, out: number, at: THREE.Vector3, faces: THREE.Vector3, runs: THREE.Vector3): void {
    const { from, rings } = this.limbs[n]!, f = this.frames, w = this.columns * 4, x = min(1, max(0, along)) * (rings - 1), i = min(rings - 2, floor(x)), u = x - i, c = (from + i) * 4, a = cos(round * 2 * PI), b = sin(round * 2 * PI);
    const v = (row: number, k: number): number => f[row * w + c + k]! * (1 - u) + f[row * w + c + 4 + k]! * u, ru = v(0, 3), ra = v(1, 3);
    faces.set(v(1, 0) * a / ru + v(2, 0) * b / ra, v(1, 1) * a / ru + v(2, 1) * b / ra, v(1, 2) * a / ru + v(2, 2) * b / ra).normalize();
    at.set(v(0, 0) + v(1, 0) * a * ru + v(2, 0) * b * ra, v(0, 1) + v(1, 1) * a * ru + v(2, 1) * b * ra, v(0, 2) + v(1, 2) * a * ru + v(2, 2) * b * ra).addScaledVector(faces, out);
    runs.set(v(3, 0), v(3, 1), v(3, 2)).normalize();
  }

  /** Moves a stiff thing's hair to where that thing is, in the room the hair hangs in. */
  moves(column: number, by: THREE.Matrix4): void {
    const f = this.frames, w = this.columns * 4, c = column * 4, m = by.elements;
    f[c] = m[12]!; f[c + 1] = m[13]!; f[c + 2] = m[14]!; f[c + 3] = 1;
    f[w + c] = m[0]!; f[w + c + 1] = m[1]!; f[w + c + 2] = m[2]!; f[w + c + 3] = 1;
    f[2 * w + c] = m[8]!; f[2 * w + c + 1] = m[9]!; f[2 * w + c + 2] = m[10]!;
    f[3 * w + c] = m[4]!; f[3 * w + c + 1] = m[5]!; f[3 * w + c + 2] = m[6]!;
  }

  /**
   * Once a frame, after everything is laid: has the tips come after, and the coat pale and glow as its figure does. `shift`: how far the
   * whole figure has gone since the last frame, in its own units: its tips stay behind by that.
   */
  goes(time: number, pale: number, attack: number, shift: readonly [number, number, number] = [0, 0, 0], gone = 0): void {
    const f = this.frames, half = this.columns * 16, v = this.speed, gap = time - this.last, turn = 2 * PI * (this.look.swings ?? 2.6), stiff = turn * turn, slow = 2 * (this.look.still ?? .3) * turn;
    this.last = time;
    if (time === 0 || !(gap >= 0 && gap < .3)) { f.copyWithin(half, 0, half); v.fill(0); }
    else if (gap > 0) {
      const steps = ceil(gap / .009), h = gap / steps, keeps = exp(-slow * h);
      for (let c = 0; c < this.columns; c++) for (let k = 0; k < 3; k++) f[half + c * 4 + k]! -= shift[k]!;
      for (let s = 0; s < steps; s++) for (let i = 0; i < half; i++) { v[i] = (v[i]! + (f[i]! - f[half + i]!) * stiff * h) * keeps; f[half + i]! += v[i]! * h; }
    }
    this.picture!.needsUpdate = true;
    if (this.position !== null) this.position.needsUpdate = this.normal!.needsUpdate = true;
    if (this.skinLit !== null) { this.skinLit.flinch.value = pale; this.skinLit.charge.value = max(0, attack); this.skinLit.gone.value = gone; }
    if (this.hair !== null) { const u = this.hair.uniforms; u['flinch']!.value = pale; u['charge']!.value = max(0, attack); u['gone']!.value = gone; u['time']!.value = time; }
  }
}
/** One strand on something stiff, all of it in that thing's room. */
export type Root = { readonly at: readonly [number, number, number]; readonly faces: readonly [number, number, number]; readonly way: readonly [number, number, number]; readonly long: number; readonly tint: Rgb; readonly pull?: readonly [number, number, number]; readonly wide?: number };
export type Roots = { readonly many: number; readonly longest: number; readonly wide: number; readonly root: Float32Array; readonly pull: Float32Array; readonly facing: Int8Array; readonly way: Int8Array; readonly seeds: Uint8Array; readonly tint: Uint8Array };

function ribbons(r: Roots): THREE.InstancedBufferGeometry {
  const shape = new THREE.InstancedBufferGeometry(), corner: number[] = [], index: number[] = [];
  for (let s = 0; s <= PIECES; s++) { corner.push(-1, s / PIECES, 1, s / PIECES); if (s < PIECES) index.push(s * 2, s * 2 + 1, s * 2 + 2, s * 2 + 1, s * 2 + 3, s * 2 + 2); }
  shape.setIndex(index);
  shape.setAttribute('corner', new THREE.BufferAttribute(Float32Array.from(corner), 2));
  // Whoever asks this shape how far it reaches hears of the skin alone.
  shape.setAttribute('position', new THREE.BufferAttribute(new Float32Array(corner.length / 2 * 3), 3));
  const each = (name: string, data: THREE.TypedArray, size: number, share = false): void => void shape.setAttribute(name, new THREE.InstancedBufferAttribute(data, size, share));
  each('root', r.root, 4); each('pull', r.pull, 3); each('facing', r.facing, 4, true); each('way', r.way, 4, true); each('seed', r.seeds, 4, true); each('tint', r.tint, 4, true);
  // So few of them are drawn on a phone, which shows it small.
  shape.instanceCount = onHand() ? ceil(r.many * .45) : r.many;
  return shape;
}
const onHand = (): boolean => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;

function hairOf(frames: THREE.DataTexture, look: Look, wide: number): THREE.ShaderMaterial {
  const uniforms = {
    ...THREE.UniformsUtils.clone(THREE.UniformsLib.lights), frames: { value: frames }, longest: { value: 1 }, wide: { value: wide * (onHand() ? 1.5 : 1) }, hangs: { value: look.hangs }, wet: { value: look.wet ?? 0 }, rim: { value: look.rim ?? 1 },
    flinch: { value: 0 }, charge: { value: 0 }, gone: { value: 0 }, time: { value: 0 }, light: { value: 1 },
  };
  const material = new THREE.ShaderMaterial({ uniforms, vertexShader: GROWS, fragmentShader: SHOWS, lights: true, side: THREE.DoubleSide });
  // Its soft edges are laid on the picture's own finer points: nothing has to be drawn in any order, and it hides what is behind it; and what is half covered by a strand does not let the page through.
  material.alphaToCoverage = true;
  Object.assign(material, { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor });
  material.onBeforeRender = (renderer, _scene, camera, geometry, object) => {
    void geometry;
    uniforms.longest.value = (object.userData['strands'] as Roots).longest;
    // A point of the picture in the hair's own room.
    const eye = camera as THREE.OrthographicCamera, high = renderer.getCurrentViewport(VIEW).w, e = object.matrixWorld.elements, size = sqrt(e[0]! ** 2 + e[1]! ** 2 + e[2]! ** 2) || 1;
    material.uniforms['point']!.value = eye.isOrthographicCamera ? (eye.top - eye.bottom) / eye.zoom / max(1, high) / size : .02;
  };
  material.uniforms['point'] = { value: .02 };
  return material;
}
const VIEW = new THREE.Vector4();

const GROWS = `
#include <common>
#include <lights_pars_begin>
attribute vec2 corner;
attribute vec4 root, facing, way, seed, tint;
attribute vec3 pull;
uniform highp sampler2D frames;
uniform float longest, wide, hangs, wet, rim, point, time, charge;
varying vec3 vBase, vLit;
varying float vAcross, vThin;

struct Frame { vec3 at, u, a, t; vec2 thick; };
Frame frameAt(int column, int rows) {
	vec4 c = texelFetch(frames, ivec2(column, rows), 0), u = texelFetch(frames, ivec2(column, rows + 1), 0);
	return Frame(c.xyz, u.xyz, texelFetch(frames, ivec2(column, rows + 2), 0).xyz, texelFetch(frames, ivec2(column, rows + 3), 0).xyz, vec2(c.w, u.w));
}
Frame half_(Frame a, Frame b, float k) { return Frame(mix(a.at, b.at, k), mix(a.u, b.u, k), mix(a.a, b.a, k), mix(a.t, b.t, k), mix(a.thick, b.thick, k)); }
vec3 turned(Frame f, vec3 v) { return f.t * v.x + f.u * v.y + f.a * v.z; }
vec3 lamp(vec3 L, vec3 color, vec3 N, vec3 T, vec3 V, float t, float open, float edge, float wild) {
	float behind = clamp(-dot(L, V), 0., 1.);
	color = mix(color, vec3(dot(color, vec3(.25, .5, .25))), .45 * smoothstep(-.2, .4, -dot(L, V)));
	float faces = dot(N, L), wraps = clamp((faces + .3) / 1.3, 0., 1.), along = dot(T, L), h = dot(T, normalize(L + V));
	float sheen = pow(max(0., 1. - pow2(h + .12 + .1 * wild)), mix(60., 260., wet)), glow = pow(max(0., 1. - pow2(h - .16 + .1 * wild)), mix(14., 40., wet));
	vec3 all = vBase * mix(max(0., faces), wraps * wraps * mix(1., sqrt(max(0., 1. - along * along)), .6), .85) * open;
	all += (vec3(mix(.05, 1.5, wet)) * sheen + mix(vBase * .3, vec3(.16), wet) * glow) * wraps * open;
	all += (vBase * .8 + vec3(.05, .046, .042)) * behind * edge * clamp(faces + .5, 0., 1.) * t * 1.6;
	return all * color * RECIPROCAL_PI;
}
void main() {
	float t = corner.y, share = way.w, L = share * longest * mix(.62, 1.12, seed.x);
	int column = int(root.x);
	Frame a = frameAt(column, 0), b = frameAt(column + 1, 0), f = half_(a, b, fract(root.x)), late = frameAt(column, 4);
	vec3 stands = vec3(root.y, root.zw * f.thick), N = normalize(turned(f, vec3(facing.x, facing.yz / f.thick * min(f.thick.x, f.thick.y)))), D = normalize(turned(f, way.xyz) + N * .001);
	vec3 side = normalize(cross(N, D) + vec3(1e-5, 0., 0.));
	float lean = seed.z * 2. - 1., own = seed.y * 2. - 1.;
	vec3 leaves = normalize(D + N * .5), ends = normalize(D - N * .2 + side * (lean * .3 + own * .16) + N * lean * .14);
	vec3 gathers = turned(f, pull);
	vec3 bend = L * (leaves * t + (ends - leaves) * t * t * .5) + gathers * t * t * (3. - 2. * t);
	vec3 goes = L * (leaves + (ends - leaves) * t) + gathers * 6. * t * (1. - t);
	// Its tip is where the skin under it was a moment ago, and hangs; never through the skin, and no longer for it.
	vec3 was = late.at + turned(late, stands + vec3(dot(bend, a.t), dot(bend, a.u), dot(bend, a.a))) - a.at - turned(a, stands + vec3(dot(bend, a.t), dot(bend, a.u), dot(bend, a.a)));
	vec3 off = was + vec3(0., -hangs, 0.) * L + L * .05 * vec3(sin(time * 1.5 + root.y + root.x), 0., cos(time * 1.2 + root.x * 1.7));
	off -= N * min(0., dot(off, N)) * .8;
	float far = length(off), most = L * max(.95, hangs);
	if (far > most) off *= most / max(far, 1e-6);
	vec3 bent = bend + off * t * t;
	bent *= mix(1., length(bend) / max(1e-6, length(bent)), .85);
	vec3 T = normalize(goes + off * 2. * t + N * 1e-5), at = f.at + turned(f, stands) - N * .3 * min(1., L * .3) + bent;
	mat3 toEye = mat3(modelViewMatrix);
	vec3 V = normalize(transpose(toEye) * vec3(0., 0., 1.)), across = normalize(cross(T, V) + vec3(1e-6, 0., 0.));
	float w = wide * mix(.7, 1.3, seed.y) * (.35 + .65 * min(1., L * .7)) * (1. - .93 * t * t), used = max(w, point * .6);
	vThin = clamp(w / used, 0., 1.);
	at += across * corner.x * used;
	vec3 lies = normalize(toEye * normalize(N - gathers * .32 / (length(gathers) + .35) + across * corner.x * .25)), runs = normalize(toEye * T), eye = vec3(0., 0., 1.);
	float down = pow2(dot(runs, eye));
	vec3 paint = tint.rgb * tint.rgb, deep = paint * (paint * .5 + .16) * vec3(1., .92, .88), tip = paint * vec3(2.1, 2.05, 1.92) + vec3(.014, .013, .012);
	vBase = mix(mix(deep, paint, smoothstep(0., .5, t)), tip, smoothstep(.5, 1., t)) * (1.1 + .55 * (fract(seed.z * 7.3 + seed.y * .6) - .5)) * mix(1., .78, tint.a * (1. - t));
	float open = mix(.3 + .3 * down, 1., pow(t, .75)), edge = pow2(1. - clamp(dot(lies, eye), 0., 1.));
	vLit = getAmbientLightIrradiance(ambientLightColor) * vBase * open * RECIPROCAL_PI;
	#if NUM_HEMI_LIGHTS > 0
	for (int i = 0; i < NUM_HEMI_LIGHTS; i++) vLit += mix(hemisphereLights[i].groundColor, hemisphereLights[i].skyColor, .5 * dot(lies, hemisphereLights[i].direction) + .5) * vBase * open * RECIPROCAL_PI;
	#endif
	#if NUM_DIR_LIGHTS > 0
	for (int i = 0; i < NUM_DIR_LIGHTS; i++) vLit += lamp(directionalLights[i].direction, directionalLights[i].color, lies, runs, eye, t, open, edge, own);
	#endif
	vLit += vBase * .05 * (1. + charge) + vec3(.28, .67, .69) * edge * (.3 + lies.y * .24 + .24 * charge) * .55 * rim * (.25 + .75 * t);
	vAcross = corner.x;
	vec3 transformed = at;
	#include <project_vertex>
}`;

const SHOWS = `
#include <common>
uniform float light, flinch, gone;
varying vec3 vBase, vLit;
varying float vAcross, vThin;
void main() {
	if (gone > 0. && mod(gl_FragCoord.y, 7.) < gone * 7.) discard;
	vec4 diffuseColor = vec4(vBase, vThin);
	vec3 outgoingLight = mix(vLit * light * light * (1. - .25 * vAcross * vAcross), vec3(1.3, 1.26, 1.15), flinch);
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`;
