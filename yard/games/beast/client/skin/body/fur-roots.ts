// Where his fur grows: the furry part of a body read out of its file, and the places on it that each strand stands on. Plain
// numbers; fur.ts draws them.
//
// The file says two things of each of its points, as the attribute `_FUR` (the workshop's kit/fur.py writes it): which way
// a strand goes there from its root to its tip, and how long it is, as the root of its share of `fur.long` (in what the
// file says of itself, in the file's own lengths).

import type * as THREE from "three";

/** The furry part of a body, its points as they were painted. */
export type Pelt = {
  readonly index: Uint32Array;
  readonly root: Float32Array;
  /** The way the skin faces. */
  readonly facing: Float32Array;
  readonly way: Float32Array;
  readonly much: Float32Array;
  readonly uv: Float32Array;
  readonly bones: Uint8Array;
  readonly weights: Float32Array;
  /** The longest of it. */
  readonly long: number;
};

/** Every point's own facing, one for all that lie on one another: a skin is cut open where its picture is, and would part there as it is pulled in. */
export function welded(shape: THREE.BufferGeometry): Float32Array {
  const P = shape.getAttribute("position"), N = shape.getAttribute("normal"), sum = new Map<string, [number, number, number]>(), keys: string[] = [];
  for (let i = 0; i < P.count; i++) {
    const key = `${P.getX(i)} ${P.getY(i)} ${P.getZ(i)}`, all = sum.get(key) ?? [0, 0, 0];
    all[0] += N.getX(i); all[1] += N.getY(i); all[2] += N.getZ(i);
    sum.set(key, all);
    keys.push(key);
  }
  const out = new Float32Array(P.count * 3);
  keys.forEach((key, i) => {
    const [x, y, z] = sum.get(key)!, long = Math.hypot(x, y, z) || 1;
    out.set([x / long, y / long, z / long], i * 3);
  });
  return out;
}

/** The furry part of a shape; null where its file says nothing of fur, or that there is none on it. */
export function peltOf(shape: THREE.BufferGeometry, long: number, facings: Float32Array): Pelt | null {
  const fur = shape.getAttribute("_fur") as THREE.BufferAttribute | undefined, list = shape.getIndex();
  if (fur === undefined || list === null || !(long > 0)) return null;
  const P = shape.getAttribute("position"), U = shape.getAttribute("uv"), I = shape.getAttribute("skinIndex"), W = shape.getAttribute("skinWeight");
  const to = new Int32Array(fur.count).fill(-1), from: number[] = [], index: number[] = [];
  for (let i = 0; i < list.count; i += 3) {
    const corners = [list.getX(i), list.getX(i + 1), list.getX(i + 2)];
    if (!corners.some((k) => fur.getW(k) > 0)) continue;
    for (const k of corners) {
      if (to[k]! < 0) { to[k] = from.length; from.push(k); }
      index.push(to[k]!);
    }
  }
  if (from.length === 0) return null;
  const n = from.length, pelt = { index: Uint32Array.from(index), root: new Float32Array(n * 3), facing: new Float32Array(n * 3), way: new Float32Array(n * 3), much: new Float32Array(n), uv: new Float32Array(n * 2), bones: new Uint8Array(n * 4), weights: new Float32Array(n * 4) };
  from.forEach((k, i) => {
    pelt.root.set([P.getX(k), P.getY(k), P.getZ(k)], i * 3);
    const faces = facings.subarray(k * 3, k * 3 + 3), way = [fur.getX(k), fur.getY(k), fur.getZ(k)] as const, l = Math.hypot(...way);
    pelt.facing.set(faces, i * 3);
    pelt.way.set(l < 1e-3 ? faces : way.map((c) => c / l), i * 3);
    pelt.much[i] = Math.max(0, fur.getW(k)) ** 2 * long;
    pelt.uv.set([U.getX(k), U.getY(k)], i * 2);
    for (let c = 0; c < 4; c++) { pelt.bones[i * 4 + c] = I.getComponent(k, c); pelt.weights[i * 4 + c] = W.getComponent(k, c); }
  });
  return { ...pelt, long: pelt.much.reduce((most, much) => Math.max(most, much), 0) };
}

/** Numbers that look like chance and are the same on every page, so that no two pictures of him differ. */
function chance(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The strands: any first so many of them stand evenly all over him. */
export type Roots = {
  readonly many: number;
  readonly root: Float32Array;
  /** The way the skin faces, and how wide the tuft is there, a share of the widest. */
  readonly facing: Int8Array;
  /** The way the strand lies, and the root of its share of `long`. */
  readonly way: Int8Array;
  /** Its own two numbers, its tuft's, and whether it stands out of every tuft. */
  readonly seed: Uint8Array;
  /** From its root to the middle of its tuft. */
  readonly pull: Float32Array;
  readonly uv: Float32Array;
  readonly bones: Uint8Array;
  readonly weights: Uint8Array;
};

/** Fur of this length has as many strands to a place as asked; shorter fur more, which covers less, and as many as `MOST` times. */
const EVEN = 0.14, MOST = 5;
/** Shorter than this none is seen, and none grows. */
const LEAST = 0.005;
/** Fur of this length and longer has tufts as wide as asked, shorter fur narrower ones, down to this share. */
const FULL = 0.13, SMALLEST = 0.14;
/** Of all strands so many are in no tuft. */
const WILD = 0.07;

/** Has `many` strands stand on a pelt; `tuft`: how far apart the middles of two tufts are, in the file's lengths. */
export function rootsOf(pelt: Pelt, many: number, tuft: number): Roots {
  const all = growing(pelt, many, tuft);
  for (;;) {
    const { done, value } = all.next();
    if (done === true) return value;
  }
}
/** The same in short pieces, for a page that has something else to do: it stops after so many places. */
const PIECE = 1500;
export function* growing({ index: X, root: R, facing: N, way: D, much: M, uv: U, bones: B, weights: W, long }: Pelt, many: number, tuft: number): Generator<void, Roots> {
  const r = chance(7), faces = X.length / 3, sum = new Float64Array(faces + 1);
  let surface = 0;
  for (let i = 0; i < faces; i++) {
    const a = X[i * 3]! * 3, b = X[i * 3 + 1]! * 3, c = X[i * 3 + 2]! * 3;
    const ux = R[b]! - R[a]!, uy = R[b + 1]! - R[a + 1]!, uz = R[b + 2]! - R[a + 2]!, vx = R[c]! - R[a]!, vy = R[c + 1]! - R[a + 1]!, vz = R[c + 2]! - R[a + 2]!;
    const much = (M[a / 3]! + M[b / 3]! + M[c / 3]!) / 3, area = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2;
    surface += area;
    sum[i + 1] = sum[i]! + area * (much < LEAST ? 0 : Math.min(MOST, Math.sqrt(EVEN / much)));
  }

  // A place on the skin, by chance: its three corners, how much of each, and what it has of them.
  let k0 = 0, k1 = 0, k2 = 0, w0 = 0, w1 = 0, w2 = 0, x = 0, y = 0, z = 0, nx = 0, ny = 0, nz = 0, much = 0;
  const at = (from: Float32Array, size: number, c: number): number => from[k0 * size + c]! * w0 + from[k1 * size + c]! * w1 + from[k2 * size + c]! * w2;
  function pick(): void {
    const u = r() * sum[faces]!;
    let low = 0, high = faces;
    while (high - low > 1) {
      const half = (low + high) >> 1;
      if (sum[half]! <= u) low = half; else high = half;
    }
    let p = r(), q = r();
    if (p + q > 1) [p, q] = [1 - p, 1 - q];
    [k0, k1, k2, w0, w1, w2] = [X[low * 3]!, X[low * 3 + 1]!, X[low * 3 + 2]!, 1 - p - q, p, q];
    [x, y, z, nx, ny, nz, much] = [at(R, 3, 0), at(R, 3, 1), at(R, 3, 2), at(N, 3, 0), at(N, 3, 1), at(N, 3, 2), at(M, 1, 0)];
    const l = 1 / (Math.hypot(nx, ny, nz) || 1);
    nx *= l; ny *= l; nz *= l;
  }

  // The middles of the tufts, none near another, each with a number of its own: place, facing, number.
  const cell = tuft * 0.8, grid = new Map<number, number[]>(), tufts: number[] = [];
  const keyOf = (i: number, j: number, k: number): number => ((i + 512) * 1024 + (j + 512)) * 1024 + (k + 512);
  const cellOf = (v: number): number => Math.floor(v / cell);
  /** The nearest tuft on this side of the skin, as near as that, or -1. */
  function nearest(reach: number): number {
    const i1 = cellOf(x + reach), j0 = cellOf(y - reach), j1 = cellOf(y + reach), k0_ = cellOf(z - reach), k1_ = cellOf(z + reach);
    let best = -1, far = reach * reach;
    for (let i = cellOf(x - reach); i <= i1; i++) for (let j = j0; j <= j1; j++) for (let k = k0_; k <= k1_; k++) {
      const all = grid.get(keyOf(i, j, k));
      if (all === undefined) continue;
      for (let n = 0; n < all.length; n++) {
        const s = all[n]!, dx = tufts[s]! - x, dy = tufts[s + 1]! - y, dz = tufts[s + 2]! - z, d = dx * dx + dy * dy + dz * dz;
        if (d < far && tufts[s + 3]! * nx + tufts[s + 4]! * ny + tufts[s + 5]! * nz > 0.3) { far = d; best = s; }
      }
    }
    return best;
  }
  const wide = (): number => Math.min(1, Math.max(SMALLEST, much / FULL));
  for (let i = 0, tries = Math.min(60_000, (surface / (tuft * tuft)) * 16); i < tries; i++) {
    if (i % PIECE === PIECE - 1) yield;
    pick();
    if (nearest(wide() * tuft * 0.8) >= 0) continue;
    const key = keyOf(cellOf(x), cellOf(y), cellOf(z)), had = grid.get(key);
    if (had === undefined) grid.set(key, [tufts.length]); else had.push(tufts.length);
    tufts.push(x, y, z, nx, ny, nz, r());
  }

  const has = { many, root: new Float32Array(many * 3), facing: new Int8Array(many * 4), way: new Int8Array(many * 4), seed: new Uint8Array(many * 4), pull: new Float32Array(many * 3), uv: new Float32Array(many * 2), bones: new Uint8Array(many * 4), weights: new Uint8Array(many * 4) };
  const holds = new Float32Array(256), on: number[] = [];
  for (let i = 0; i < many; i++) {
    if (i % PIECE === PIECE - 1) yield;
    pick();
    const s = nearest(wide() * tuft * 1.4), wild = r() < WILD, i2 = i * 2, i3 = i * 3, i4 = i * 4;
    has.root[i3] = x; has.root[i3 + 1] = y; has.root[i3 + 2] = z;
    has.facing[i4] = nx * 127; has.facing[i4 + 1] = ny * 127; has.facing[i4 + 2] = nz * 127; has.facing[i4 + 3] = wide() * 127;
    const dx = at(D, 3, 0), dy = at(D, 3, 1), dz = at(D, 3, 2), l = 127 / (Math.hypot(dx, dy, dz) || 1);
    has.way[i4] = dx * l; has.way[i4 + 1] = dy * l; has.way[i4 + 2] = dz * l; has.way[i4 + 3] = Math.sqrt(much / long) * 127;
    if (s >= 0 && !wild) { has.pull[i3] = tufts[s]! - x; has.pull[i3 + 1] = tufts[s + 1]! - y; has.pull[i3 + 2] = tufts[s + 2]! - z; }
    has.seed[i4] = r() * 255; has.seed[i4 + 1] = r() * 255; has.seed[i4 + 2] = (s >= 0 ? tufts[s + 6]! : r()) * 255; has.seed[i4 + 3] = wild ? 255 : 0;
    has.uv[i2] = at(U, 2, 0); has.uv[i2 + 1] = at(U, 2, 1);
    // What bones hold the three corners, together, and the four of them that hold most.
    on.length = 0;
    for (let c = 0; c < 12; c++) {
      const corner = c < 4 ? k0 : c < 8 ? k1 : k2, by = W[corner * 4 + (c & 3)]! * (c < 4 ? w0 : c < 8 ? w1 : w2), bone = B[corner * 4 + (c & 3)]!;
      if (by <= 0) continue;
      if (holds[bone] === 0) on.push(bone);
      holds[bone]! += by;
    }
    if (on.length > 4) on.sort((a, b) => holds[b]! - holds[a]!);
    let all = 0;
    for (let c = 0; c < on.length && c < 4; c++) all += holds[on[c]!]!;
    for (let c = 0; c < on.length; c++) {
      if (c < 4) { has.bones[i4 + c] = on[c]!; has.weights[i4 + c] = Math.round((holds[on[c]!]! / all) * 255); }
      holds[on[c]!] = 0;
    }
  }
  return has;
}
