// A body worked out of clay (2026-12-24): muscles, bones and ribs are laid on as rounded lumps that run into one another, and what
// comes out is one skin round all of them, with no joint, no ball and no tube to be seen. Each lump hangs on a bone, so the
// skin knows by itself how much of it goes with which. It is worked out once for all of a kind, in a few hundredths of a
// second: only where the skin runs is anything reckoned at all. No three here: numbers in, numbers out (hide.ts makes a
// figure of them).

const { sqrt, min, max, abs, floor, ceil, exp } = Math;
export type V3 = readonly [x: number, y: number, z: number];

/** How a lump is made: how wide it is to its side against how thick (`wide`, at both its ends), which way that side is, how softly it runs into what is there, which tint it has, and whether it is cut out and not laid on. */
export type Way = { readonly wide?: number | readonly [number, number]; readonly side?: V3; readonly soft?: number; readonly tint?: number; readonly cut?: true };

/** What comes out of the clay: its points with the way out at each, the bones each hangs on (four, and how much on each), how open it lies to the light (0 in a deep fold, 1 in the open), and how much of each tint it has. */
export type Skin = {
  readonly count: number;
  readonly position: Float32Array; readonly normal: Float32Array;
  readonly bones: Uint8Array; readonly shares: Float32Array;
  readonly open: Float32Array; readonly tints: Float32Array;
  readonly index: number[];
};

/** Numbers a lump: its start, its way, its length, its side, its two thicknesses and widths, how soft it is, its bone, its tint, whether it is cut; and what is divided by most: one over its length, and over four times its softness. */
const N = 20;
const NONE = -1, EMPTY = 1e6;
/** How many tints there are at the most. */
export const TINTS = 6;

export class Clay {
  private readonly lumps: number[] = [];
  private p = new Float64Array(0);
  private low = [0, 0, 0];
  /** What is laid on now is so much larger, seen from this place. */
  private from: V3 = [0, 0, 0];
  private size = 1;

  /** All that `lay` lays on is `size` as large, seen from `from`. */
  larger(from: V3, size: number, lay: () => void): this { this.from = from; this.size = size; lay(); this.size = 1; return this; }
  /** Lays a lump on, from `a` to `b`, `thick` there and there, hung on `bone`. */
  lump(bone: number, a: V3, b: V3, thick: number, end = thick, { wide = 1, side = [0, 0, 1], soft = 3, tint = 0, cut }: Way = {}): this {
    const { size, from } = this;
    if (size !== 1) { a = [from[0] + (a[0] - from[0]) * size, from[1] + (a[1] - from[1]) * size, from[2] + (a[2] - from[2]) * size]; b = [from[0] + (b[0] - from[0]) * size, from[1] + (b[1] - from[1]) * size, from[2] + (b[2] - from[2]) * size]; thick *= size; end *= size; soft *= size; }
    let [dx, dy, dz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const long = sqrt(dx * dx + dy * dy + dz * dz);
    if (long < 1e-6) [dx, dy, dz] = [1, 0, 0]; else { dx /= long; dy /= long; dz /= long; }
    const along = side[0] * dx + side[1] * dy + side[2] * dz;
    let [sx, sy, sz] = [side[0] - along * dx, side[1] - along * dy, side[2] - along * dz];
    const l = sqrt(sx * sx + sy * sy + sz * sz);
    if (l < 1e-3) [sx, sy, sz] = abs(dx) < .8 ? [1, 0, 0] : [0, 1, 0]; else { sx /= l; sy /= l; sz /= l; }
    const [w0, w1] = typeof wide === 'number' ? [wide, wide] : wide;
    this.lumps.push(a[0], a[1], a[2], dx, dy, dz, max(long, 1e-6), sx, sy, sz, thick, end, thick * w0, end * w1, soft, bone, tint, cut === true ? 1 : 0, 1 / max(long, 1e-6), 1 / (4 * soft));
    return this;
  }
  /** A rounded cord of lumps through points, each with its thickness there. */
  cord(bone: number, points: readonly (readonly [x: number, y: number, z: number, thick: number])[], way: Way = {}): this {
    for (let i = 0; i + 1 < points.length; i++) { const [a, b] = [points[i]!, points[i + 1]!]; this.lump(bone, [a[0], a[1], a[2]], [b[0], b[1], b[2]], a[3], b[3], way); }
    return this;
  }

  /** Where a line from `from` along `way` (its length 1) comes out of it, no further than `most`: for what is to stand on its skin. */
  out(from: V3, way: V3, most: number): V3 {
    const p = (this.p = Float64Array.from(this.lumps)), all = Int32Array.from({ length: p.length / N }, (_, n) => n * N);
    let [a, b] = [0, most];
    for (let k = 0; k < 11; k++) { const t = (a + b) / 2; if (this.far(all, 0, all.length, from[0] + way[0] * t, from[1] + way[1] * t, from[2] + way[2] * t) < 0) a = t; else b = t; }
    return [from[0] + way[0] * a, from[1] + way[1] * a, from[2] + way[2] * a];
  }
  /** How far a point is from lump `i`, below 0 in it. */
  private off(i: number, x: number, y: number, z: number): number {
    const p = this.p, qx = x - p[i]!, qy = y - p[i + 1]!, qz = z - p[i + 2]!, long = p[i + 6]!;
    const t = qx * p[i + 3]! + qy * p[i + 4]! + qz * p[i + 5]!, v = qx * p[i + 7]! + qy * p[i + 8]! + qz * p[i + 9]!;
    const u = t < 0 ? 0 : t > long ? long : t, over = t - u, s = u * p[i + 18]!, r0 = p[i + 10]!, w0 = p[i + 12]!;
    const r = r0 + (p[i + 11]! - r0) * s, w = w0 + (p[i + 13]! - w0) * s, up = qx * qx + qy * qy + qz * qz - t * t - v * v, across = up > 0 ? up : 0;
    if (r === w) return sqrt(across + v * v + over * over) - r;
    const a = 1 / r, b = 1 / w, c = a > b ? a : b, aa = a * a, bb = b * b, cc = c * c, ar = across * aa, av = v * v * bb, ac = over * over * cc, k0 = sqrt(ar + av + ac);
    if (k0 < 1e-5) return -1 / c;
    return k0 * (k0 - 1) / sqrt(ar * aa + av * bb + ac * cc);
  }
  /** How far a point is from the skin, by the lumps in `list`. */
  private far(list: Int32Array, from: number, to: number, x: number, y: number, z: number): number {
    const p = this.p;
    let d = EMPTY;
    for (let n = from; n < to; n++) {
      const i = list[n]!, e = this.off(i, x, y, z), k = p[i + 14]!;
      if (p[i + 17] === 0) { const g = d - e, h = k - (g < 0 ? -g : g); d = g > 0 ? e : d; if (h > 0) d -= h * h * p[i + 19]!; } else { const g = d + e, h = k - (g < 0 ? -g : g); d = g > 0 ? d : -e; if (h > 0) d += h * h * p[i + 19]!; }
    }
    return d;
  }

  /**
   * The skin round all of it, in meshes `fine` wide. `from` and `to`: the part of the room it is made in here (a head is made finer
   * than a back, and the two lie on one another where they meet). `reach`: how wide a hollow still darkens what lies in it.
   * `relief`: how far the skin stands out over the lumps at a place, for ribs, cords and folds that would be too many lumps.
   * `half`: it is alike on both sides of z = 0, and only the near one is made.
   */
  skin(fine: number, { from: least3 = [-EMPTY, -EMPTY, -EMPTY], to: most3 = [EMPTY, EMPTY, EMPTY], reach = 14 * fine, relief, half: halved = false }: { readonly from?: V3; readonly to?: V3; readonly reach?: number; readonly relief?: (x: number, y: number, z: number) => number; readonly half?: boolean } = {}): Skin {
    const p = (this.p = Float64Array.from(this.lumps)), many = p.length / N, h = fine;
    const low = [EMPTY, EMPTY, EMPTY], high = [-EMPTY, -EMPTY, -EMPTY];
    for (let n = 0; n < many; n++) {
      const i = n * N;
      if (p[i + 17] === 1) continue;
      const wide = max(p[i + 10]!, p[i + 11]!, p[i + 12]!, p[i + 13]!) + 2 * h;
      for (let k = 0; k < 3; k++) { const a = p[i + k]!, b = a + p[i + 3 + k]! * p[i + 6]!; low[k] = min(low[k]!, a - wide, b - wide); high[k] = max(high[k]!, a + wide, b + wide); }
    }
    // Whoever is alike on both sides is made as one half and its mirror: the middle lies on a plane of the net.
    for (let k = 0; k < 3; k++) { low[k] = floor(max(low[k]!, least3[k]! - reach) / h) * h; high[k] = min(high[k]!, most3[k]! + reach); }
    if (halved) low[2] = -h;
    const [ax, ay, az] = halved ? [least3[0], least3[1], -h] : least3, [ex, ey, ez] = most3;
    this.low = low;
    // The room in blocks of sixteen meshes, each in four by four by four, and those in halves: what is far from every lump is left out at once.
    const B = 4, G = 4, big = B * G;
    const blocks = [0, 1, 2].map((k) => ceil((high[k]! - low[k]!) / h / big)), [bx, by, bz] = blocks as [number, number, number];
    const nx = bx * big + 1, ny = by * big + 1, nz = bz * big + 1, plane = nx * ny;
    const field = new Float32Array(plane * nz).fill(NaN), vert = new Int32Array(plane * nz).fill(NONE);
    // What the wide hollows are reckoned by: how far the middle of each small block is from the nearest lump.
    const cx = bx * G, cy = by * G, cz = bz * G, coarse = new Float32Array(cx * cy * cz);
    // The lumps each block has to do with, one block after the other.
    let lists = new Int32Array(1 << 17), used = 0, least = EMPTY;
    const room = (more: number): void => { if (used + more > lists.length) { const next = new Int32Array(2 * lists.length + more); next.set(lists); lists = next; } };
    // What stands on the far side alone has nothing to do with the near one.
    const all = Int32Array.from(Array.from({ length: many }, (_, n) => n * N).filter((i) => !halved || max(p[i + 2]!, p[i + 2]! + p[i + 5]! * p[i + 6]!) + max(p[i + 10]!, p[i + 11]!, p[i + 12]!, p[i + 13]!) + p[i + 14]! > -h)), near = new Float64Array(many);
    // One wider than thick is reckoned a little wrongly from afar, so it is kept for longer.
    const slack = Float64Array.from({ length: many * N }, (_, i) => (i % N === 0 && (p[i + 10] !== p[i + 12] || p[i + 11] !== p[i + 13]) ? 1.3 : 1.05));
    /** Keeps the lumps that count within `about` of a point, in `lists` from where it was used on; false where no skin can be. */
    const sift = (source: Int32Array, from: number, to: number, x: number, y: number, z: number, about: number): boolean => {
      least = EMPTY;
      let soft = 0, cuts = false;
      for (let n = from; n < to; n++) { const i = source[n]!, d = this.off(i, x, y, z); near[n - from] = d; if (p[i + 17] === 0 && d < least) least = d; }
      room(to - from);
      const start = used, nearest = least;
      for (let n = from; n < to; n++) {
        const i = source[n]!, d = near[n - from]!, k = p[i + 14]!, wide = about * slack[i]!;
        if (p[i + 17] === 0 ? d <= nearest + 2 * wide + k : d <= wide + k) { lists[used++] = i; if (p[i + 17] === 1) cuts = true; else soft = max(soft, k); }
      }
      if (nearest - .45 * soft > 1.3 * about || (nearest < -1.3 * about && !cuts)) { used = start; return false; }
      return true;
    };
    const cells: number[] = [], where: number[] = [], froms: number[] = [], tos: number[] = [];
    const half = big * h / 2, little = B * h / 2, tiny = h, R0 = half * sqrt(3), R1 = little * sqrt(3), R2 = tiny * sqrt(3);
    for (let kz = 0; kz < bz; kz++) for (let ky = 0; ky < by; ky++) for (let kx = 0; kx < bx; kx++) {
      const ox = low[0]! + kx * big * h, oy = low[1]! + ky * big * h, oz = low[2]! + kz * big * h, from0 = used, got = sift(all, 0, all.length, ox + half, oy + half, oz + half, R0), to0 = used, off0 = least;
      for (let jz = 0; jz < G; jz++) for (let jy = 0; jy < G; jy++) for (let jx = 0; jx < G; jx++) {
        const at0 = ((kz * G + jz) * cy + ky * G + jy) * cx + kx * G + jx;
        if (!got) { coarse[at0] = off0; continue; }
        const lx = ox + jx * B * h, ly = oy + jy * B * h, lz = oz + jz * B * h, from1 = used, runs = sift(lists, from0, to0, lx + little, ly + little, lz + little, R1), to1 = used;
        coarse[at0] = least;
        if (!runs || lx > ex || ly > ey || lz > ez || lx + B * h < ax || ly + B * h < ay || lz + B * h < az) continue;
        for (let i8 = 0; i8 < 8; i8++) {
          const ix = 2 * (i8 & 1), iy = 2 * (i8 >> 1 & 1), iz = 2 * (i8 >> 2), sx = lx + ix * h, sy = ly + iy * h, sz = lz + iz * h, from = used;
          if (!sift(lists, from1, to1, sx + tiny, sy + tiny, sz + tiny, R2)) continue;
          const to = used, gx = kx * big + jx * B + ix, gy = ky * big + jy * B + iy, gz = kz * big + jz * B + iz;
          for (let c = 0; c <= 2; c++) for (let b = 0; b <= 2; b++) { let at = (gz + c) * plane + (gy + b) * nx + gx; for (let a = 0; a <= 2; a++, at++) if (field[at]! !== field[at]!) field[at] = this.far(lists, from, to, sx + a * h, sy + b * h, sz + c * h); }
          for (let c = 0; c < 2; c++) for (let b = 0; b < 2; b++) { let at = (gz + c) * plane + (gy + b) * nx + gx; for (let a = 0; a < 2; a++, at++) {
            const s = Number(field[at]! < 0) + Number(field[at + 1]! < 0) + Number(field[at + nx]! < 0) + Number(field[at + nx + 1]! < 0) + Number(field[at + plane]! < 0) + Number(field[at + plane + 1]! < 0) + Number(field[at + plane + nx]! < 0) + Number(field[at + plane + nx + 1]! < 0);
            if (s === 0 || s === 8) continue;
            const mx = sx + (a + .5) * h, my = sy + (b + .5) * h, mz = sz + (c + .5) * h;
            if (mx < ax || mx > ex || my < ay || my > ey || mz < az || mz > ez) continue;
            vert[at] = cells.length; cells.push(at); where.push(gx + a, gy + b, gz + c); froms.push(from); tos.push(to);
          } }
        }
      }
    }

    const count = cells.length, position = new Float32Array(count * 3), normal = new Float32Array(count * 3), bones = new Uint8Array(count * 4), shares = new Float32Array(count * 4), open = new Float32Array(count), tints = new Float32Array(count * TINTS);
    const hang = new Float64Array(256), had: number[] = [], EDGES = [0, 1, 0, 2, 0, 4, 1, 3, 1, 5, 2, 3, 2, 6, 3, 7, 4, 5, 4, 6, 5, 7, 6, 7] as const, f = new Float64Array(8), few = new Int32Array(many);
    const deep = (x: number, y: number, z0: number): number => {
      const z = halved ? abs(z0) : z0, u = min(cx - 1.001, max(0, (x - low[0]!) / (B * h) - .5)), v = min(cy - 1.001, max(0, (y - low[1]!) / (B * h) - .5)), w = min(cz - 1.001, max(0, (z - low[2]!) / (B * h) - .5));
      const i = floor(u), j = floor(v), k = floor(w), a = u - i, b = v - j, c = w - k, at = (k * cy + j) * cx + i, up = cx * cy;
      const row = (o: number): number => (coarse[o]! * (1 - a) + coarse[o + 1]! * a) * (1 - b) + (coarse[o + cx]! * (1 - a) + coarse[o + cx + 1]! * a) * b;
      return row(at) * (1 - c) + row(at + up) * c;
    };
    const near1 = .11 * reach, e = .35 * h;
    for (let n = 0; n < count; n++) {
      const at = cells[n]!, from = froms[n]!, to = tos[n]!;
      f[0] = field[at]!; f[1] = field[at + 1]!; f[2] = field[at + nx]!; f[3] = field[at + nx + 1]!; f[4] = field[at + plane]!; f[5] = field[at + plane + 1]!; f[6] = field[at + plane + nx]!; f[7] = field[at + plane + nx + 1]!;
      let sx = 0, sy = 0, sz = 0, m = 0;
      for (let k = 0; k < 24; k += 2) {
        const a = EDGES[k]!, b = EDGES[k + 1]!, fa = f[a]!, fb = f[b]!;
        if (fa < 0 === fb < 0) continue;
        const u = fa / (fa - fb);
        sx += (a & 1) + ((b & 1) - (a & 1)) * u; sy += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * u; sz += (a >> 2) + ((b >> 2) - (a >> 2)) * u; m++;
      }
      let x = low[0]! + (where[n * 3]! + sx / m) * h, y = low[1]! + (where[n * 3 + 1]! + sy / m) * h, z = low[2]! + (where[n * 3 + 2]! + sz / m) * h;
      // Onto the skin itself, by the way out as the corners of its mesh have it.
      let gx = f[1]! - f[0]! + f[3]! - f[2]! + f[5]! - f[4]! + f[7]! - f[6]!, gy = f[2]! - f[0]! + f[3]! - f[1]! + f[6]! - f[4]! + f[7]! - f[5]!, gz = f[4]! - f[0]! + f[5]! - f[1]! + f[6]! - f[2]! + f[7]! - f[3]!, l = sqrt(gx * gx + gy * gy + gz * gz) || 1;
      const off = max(-h, min(h, this.far(lists, from, to, x, y, z) / max(.4, l / (4 * h))));
      x -= off * gx / l; y -= off * gy / l; z -= off * gz / l;
      // What it hangs on: every lump it is near, the nearest the most; and only those few are asked for the way out there, by four looks round it.
      let least = EMPTY, many = 0, sum = 0;
      for (let k = from; k < to; k++) { const i = lists[k]!, d = this.off(i, x, y, z); near[k - from] = d; if (p[i + 17] === 0 && d < least) least = d; }
      for (let k = from; k < to; k++) {
        const i = lists[k]!, d = near[k - from]!;
        if (d < least + p[i + 14]! + 2.6 * near1 || p[i + 17] === 1) few[many++] = i;
        if (p[i + 17] === 1) continue;
        const w = exp(-(d - least) / (.32 * p[i + 14]! + .15)), bone = p[i + 15]!;
        if (w < .004) continue;
        if (hang[bone] === 0) had.push(bone);
        hang[bone]! += w; sum += w;
        tints[n * TINTS + p[i + 16]!]! += w;
      }
      const a = this.far(few, 0, many, x + e, y - e, z - e), b = this.far(few, 0, many, x - e, y - e, z + e), c = this.far(few, 0, many, x - e, y + e, z - e), d = this.far(few, 0, many, x + e, y + e, z + e);
      gx = a - b - c + d; gy = -a - b + c + d; gz = -a + b - c + d;
      l = sqrt(gx * gx + gy * gy + gz * gz) || 1;
      gx /= l; gy /= l; gz /= l;
      let folded = 1;
      if (relief !== undefined) {
        const r = relief(x, y, z), i = .6 * h;
        if (r !== 0) {
          const ra = relief(x + i, y - i, z - i), rb = relief(x - i, y - i, z + i), rc = relief(x - i, y + i, z - i), rd = relief(x + i, y + i, z + i), q = 1 / (4 * i);
          let nx2 = (ra - rb - rc + rd) * q, ny2 = (-ra - rb + rc + rd) * q, nz2 = (-ra + rb - rc + rd) * q;
          const on = nx2 * gx + ny2 * gy + nz2 * gz;
          nx2 = gx - nx2 + on * gx; ny2 = gy - ny2 + on * gy; nz2 = gz - nz2 + on * gz;
          x += gx * r; y += gy * r; z += gz * r;
          l = sqrt(nx2 * nx2 + ny2 * ny2 + nz2 * nz2);
          gx = nx2 / l; gy = ny2 / l; gz = nz2 / l;
          // What lies lower than all round it is darker.
          folded = max(.35, min(1.12, 1 + .5 * (r - (ra + rb + rc + rd) / 4) / i + .3 * min(0, r)));
        }
      }
      position[n * 3] = x; position[n * 3 + 1] = y; position[n * 3 + 2] = z;
      normal[n * 3] = gx; normal[n * 3 + 1] = gy; normal[n * 3 + 2] = gz;
      for (let k = 0; k < TINTS; k++) tints[n * TINTS + k]! /= sum;
      let held = 0;
      for (let k = 0; k < 4 && k < had.length; k++) {
        let most = k;
        for (let j = k + 1; j < had.length; j++) if (hang[had[j]!]! > hang[had[most]!]!) most = j;
        const bone = had[most]!;
        had[most] = had[k]!; had[k] = bone; held += hang[bone]!;
      }
      for (let k = 0; k < 4 && k < had.length; k++) { bones[n * 4 + k] = had[k]!; shares[n * 4 + k] = hang[had[k]!]! / held; }
      for (let k = 0; k < had.length; k++) hang[had[k]!] = 0;
      had.length = 0;
      // How open it lies: near it by the lumps themselves, further off by the coarse measure.
      let dark = .6 * max(0, 1 - this.far(few, 0, many, x + gx * near1, y + gy * near1, z + gz * near1) / near1);
      dark += .4 * max(0, 1 - deep(x + gx * .32 * reach, y + gy * .32 * reach, z + gz * .32 * reach) / (.32 * reach)) + .45 * max(0, 1 - deep(x + gx * .6 * reach, y + gy * .6 * reach, z + gz * .6 * reach) / (.6 * reach)) + .4 * max(0, 1 - deep(x + gx * reach, y + gy * reach, z + gz * reach) / reach);
      open[n] = max(0, min(1, (1 - dark) * folded));
    }

    const index: number[] = [];
    const quad = (a: number, b: number, c: number, d: number, turned: boolean): void => {
      if (a < 0 || b < 0 || c < 0 || d < 0) return;
      // Cut along the shorter way across, so a ridge stays a ridge.
      const long = (i: number, j: number): number => (position[i * 3]! - position[j * 3]!) ** 2 + (position[i * 3 + 1]! - position[j * 3 + 1]!) ** 2 + (position[i * 3 + 2]! - position[j * 3 + 2]!) ** 2;
      const tri = (i: number, j: number, k: number): void => { if (turned) index.push(i, j, k); else index.push(i, k, j); };
      if (long(a, c) <= long(b, d)) { tri(a, b, c); tri(a, c, d); } else { tri(a, b, d); tri(b, c, d); }
    };
    for (let n = 0; n < count; n++) {
      const at = cells[n]!, i = where[n * 3]!, j = where[n * 3 + 1]!, k = where[n * 3 + 2]!, in0 = field[at]! < 0;
      if (j > 0 && k > 0 && in0 !== field[at + 1]! < 0) quad(vert[at]!, vert[at - nx]!, vert[at - nx - plane]!, vert[at - plane]!, in0);
      if (i > 0 && k > 0 && in0 !== field[at + nx]! < 0) quad(vert[at]!, vert[at - plane]!, vert[at - plane - 1]!, vert[at - 1]!, in0);
      if (i > 0 && j > 0 && in0 !== field[at + plane]! < 0) quad(vert[at]!, vert[at - 1]!, vert[at - 1 - nx]!, vert[at - nx]!, in0);
    }
    return { count, position, normal, bones, shares, open, tints, index };
  }
}
