// A block of the field turned into a smooth skin: one vertex in each cell the surface passes through (surface nets),
// carried onto the surface along the gradient, with the gradient as its normal and everything the shader needs baked in.
import { Field, bounds } from './field.ts';

/** Cells along the edge of a block. */
export const BLOCK = 16;
const S = BLOCK + 2, S2 = S * S, S3 = S * S * S;

export type Patch = {
  /** vertices, triangles' corners */
  readonly n: number; readonly m: number;
  readonly pos: Float32Array; readonly nor: Int16Array; readonly q: Float32Array;
  /** wet, bone, tendon, metal */
  readonly mat: Uint8Array;
  /** open (1 is unshaded), thin, curve (0.5 is flat, above it an edge), glow */
  readonly bake: Uint8Array;
  /** along the part, how much is the part's own, crate (hidden), part (low byte) */
  readonly anim: Uint8Array;
  readonly idx: Uint32Array;
};

const byte = (v: number) => (v <= 0 ? 0 : v >= 1 ? 255 : (v * 255 + 0.5) | 0);
const TX = [1, -1, -1, 1], TY = [1, 1, -1, -1], TZ = [1, -1, 1, -1];

/** The grid is worked in lumps of this many points a side, each with only the forms that reach it. */
const LUMP = 6, LUMPS = S / LUMP;
/** Points that can be asked about at once. */
const CAP = 4096;

export class Mesher {
  readonly field: Field;
  private readonly px: Float32Array = new Float32Array(CAP); private readonly py: Float32Array = new Float32Array(CAP); private readonly pz: Float32Array = new Float32Array(CAP);
  private readonly d: Float32Array = new Float32Array(S3); private readonly e: Float32Array = new Float32Array(CAP);
  private readonly cell = new Int32Array(S3);
  private readonly few = new Uint16Array(65535);
  private reach: Float32Array = new Float32Array(0);
  constructor() {
    this.field = new Field(CAP);
  }
  forms(prims: Float32Array, tables: Float32Array): void { this.field.prims = prims; this.field.tables = tables; this.reach = bounds(prims); }

  /** Those of the forms that reach a box; how many. */
  private cull(list: Uint16Array, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, more: number): number {
    const R = this.reach, few = this.few;
    let n = 0;
    for (let i = 0; i < list.length; i++) {
      const o = list[i]! * 6;
      if (R[o]! - more <= x1 && R[o + 3]! + more >= x0 && R[o + 1]! - more <= y1 && R[o + 4]! + more >= y0 && R[o + 2]! - more <= z1 && R[o + 5]! + more >= z0) few[n++] = list[i]!;
    }
    return n;
  }

  /** The skin in one block whose first cell begins at (x0, y0, z0); null if the surface does not pass there. */
  block(near: Uint16Array, far: Uint16Array, x0: number, y0: number, z0: number, h: number): Patch | null {
    const { field, px, py, pz, d, e, cell, few } = this;
    const lump = (LUMP - 1) * h, half = lump / 2, reach = half * Math.sqrt(3) * 1.3 + 0.03;
    let lo = 1e9, hi = -1e9;
    for (let K = 0; K < LUMPS; K++) for (let J = 0; J < LUMPS; J++) for (let I = 0; I < LUMPS; I++) {
      const ax = x0 + (I * LUMP - 1) * h, ay = y0 + (J * LUMP - 1) * h, az = z0 + (K * LUMP - 1) * h;
      const c = this.cull(near, ax, ay, az, ax + lump, ay + lump, az + lump, h);
      let v = 1;
      if (c > 0) { px[0] = ax + half; py[0] = ay + half; pz[0] = az + half; field.run(few, c, 1, px, py, pz, e, false, true); v = e[0]!; }
      const all = c > 0 && Math.abs(v) < reach;
      if (all) {
        let n = 0;
        for (let k = 0; k < LUMP; k++) for (let j = 0; j < LUMP; j++) for (let i = 0; i < LUMP; i++) { px[n] = ax + i * h; py[n] = ay + j * h; pz[n] = az + k * h; n++; }
        field.run(few, c, n, px, py, pz, e, false, true);
      }
      let n = 0;
      for (let k = 0; k < LUMP; k++) for (let j = 0; j < LUMP; j++) for (let i = 0; i < LUMP; i++) {
        const w = all ? e[n++]! : v;
        d[I * LUMP + i + (J * LUMP + j) * S + (K * LUMP + k) * S2] = w;
        if (w < lo) lo = w;
        if (w > hi) hi = w;
      }
    }
    if (lo >= 0 || hi < 0) return null;

    // a vertex for each crossed cell, kept with its lump
    const vx: number[] = [], vy: number[] = [], vz: number[] = [], home: number[][] = Array.from({ length: LUMPS ** 3 }, () => []);
    const gx: number[] = [], gy: number[] = [], gz: number[] = [];
    for (let k = 0; k < S - 1; k++) for (let j = 0; j < S - 1; j++) for (let i = 0; i < S - 1; i++) {
      const o = i + j * S + k * S2;
      cell[o] = -1;
      const d0 = d[o]!, d1 = d[o + 1]!, d2 = d[o + S]!, d3 = d[o + S + 1]!, d4 = d[o + S2]!, d5 = d[o + S2 + 1]!, d6 = d[o + S2 + S]!, d7 = d[o + S2 + S + 1]!;
      const neg = (d0 < 0 ? 1 : 0) + (d1 < 0 ? 1 : 0) + (d2 < 0 ? 1 : 0) + (d3 < 0 ? 1 : 0) + (d4 < 0 ? 1 : 0) + (d5 < 0 ? 1 : 0) + (d6 < 0 ? 1 : 0) + (d7 < 0 ? 1 : 0);
      if (neg === 0 || neg === 8) continue;
      let sx = 0, sy = 0, sz = 0, m = 0;
      const X = (a: number, b: number, y: number, z: number) => { if (a < 0 !== b < 0) { sx += a / (a - b); sy += y; sz += z; m++; } };
      const Y = (a: number, b: number, x: number, z: number) => { if (a < 0 !== b < 0) { sy += a / (a - b); sx += x; sz += z; m++; } };
      const Z = (a: number, b: number, x: number, y: number) => { if (a < 0 !== b < 0) { sz += a / (a - b); sx += x; sy += y; m++; } };
      X(d0, d1, 0, 0); X(d2, d3, 1, 0); X(d4, d5, 0, 1); X(d6, d7, 1, 1); Y(d0, d2, 0, 0); Y(d1, d3, 1, 0); Y(d4, d6, 0, 1); Y(d5, d7, 1, 1); Z(d0, d4, 0, 0); Z(d1, d5, 1, 0); Z(d2, d6, 0, 1); Z(d3, d7, 1, 1);
      cell[o] = vx.length;
      home[Math.floor(i / LUMP) + Math.floor(j / LUMP) * LUMPS + Math.floor(k / LUMP) * LUMPS * LUMPS]!.push(vx.length);
      vx.push(x0 + (i - 1 + sx / m) * h); vy.push(y0 + (j - 1 + sy / m) * h); vz.push(z0 + (k - 1 + sz / m) * h);
      const ex = d1 - d0 + d3 - d2 + d5 - d4 + d7 - d6, ey = d2 - d0 + d3 - d1 + d6 - d4 + d7 - d5, ez = d4 - d0 + d5 - d1 + d6 - d2 + d7 - d3, l = Math.sqrt(ex * ex + ey * ey + ez * ez) || 1;
      gx.push(ex / l); gy.push(ey / l); gz.push(ez / l);
    }
    const N = vx.length, idx: number[] = [];
    const quad = (a: number, b: number, c: number, q: number, flip: boolean) => {
      if (a < 0 || b < 0 || c < 0 || q < 0) return;
      const ac = (vx[a]! - vx[c]!) ** 2 + (vy[a]! - vy[c]!) ** 2 + (vz[a]! - vz[c]!) ** 2, bq = (vx[b]! - vx[q]!) ** 2 + (vy[b]! - vy[q]!) ** 2 + (vz[b]! - vz[q]!) ** 2;
      if (ac <= bq) { if (flip) idx.push(a, c, b, a, q, c); else idx.push(a, b, c, a, c, q); }
      else if (flip) idx.push(b, a, q, b, q, c); else idx.push(b, q, a, b, c, q);
    };
    for (let k = 1; k <= BLOCK; k++) for (let j = 1; j <= BLOCK; j++) for (let i = 1; i <= BLOCK; i++) {
      const o = i + j * S + k * S2, a = d[o]! < 0;
      if (a !== d[o + 1]! < 0) quad(cell[o - S - S2]!, cell[o - S2]!, cell[o]!, cell[o - S]!, !a);
      if (a !== d[o + S]! < 0) quad(cell[o - 1 - S2]!, cell[o - 1]!, cell[o]!, cell[o - S2]!, !a);
      if (a !== d[o + S2]! < 0) quad(cell[o - 1 - S]!, cell[o - S]!, cell[o]!, cell[o - 1]!, !a);
    }
    if (idx.length === 0) return null;

    const pos = new Float32Array(N * 3), nor = new Int16Array(N * 4), q = new Float32Array(N * 3), mat = new Uint8Array(N * 4), bake = new Uint8Array(N * 4), anim = new Uint8Array(N * 4);
    const F = field.flesh, M = field.metal, eps = h * 0.42;
    for (const all of home) for (let from = 0; from < all.length; from += 400) {
      const v = all.slice(from, from + 400), c = v.length;
      let ax = 1e9, ay = 1e9, az = 1e9, bx = -1e9, by = -1e9, bz = -1e9;
      for (let i = 0; i < c; i++) { const w = v[i]!, x = vx[w]!, y = vy[w]!, z = vz[w]!; px[i] = x; py[i] = y; pz[i] = z; if (x < ax) ax = x; if (y < ay) ay = y; if (z < az) az = z; if (x > bx) bx = x; if (y > by) by = y; if (z > bz) bz = z; }
      const m = this.cull(near, ax, ay, az, bx, by, bz, h);
      // onto the surface, along the grid's slope
      field.run(few, m, c, px, py, pz, e, false, true);
      const X = new Float64Array(c), Y = new Float64Array(c), Z = new Float64Array(c);
      for (let i = 0; i < c; i++) { const w = v[i]!, s = Math.max(-0.7 * h, Math.min(0.7 * h, e[i]!)); X[i] = vx[w]! - gx[w]! * s; Y[i] = vy[w]! - gy[w]! * s; Z[i] = vz[w]! - gz[w]! * s; }
      // its slope there
      for (let t = 0; t < 4; t++) for (let i = 0; i < c; i++) { const o = t * c + i; px[o] = X[i]! + TX[t]! * eps; py[o] = Y[i]! + TY[t]! * eps; pz[o] = Z[i]! + TZ[t]! * eps; }
      field.run(few, m, c * 4, px, py, pz, e, false, true);
      const nx = new Float64Array(c), ny = new Float64Array(c), nz = new Float64Array(c);
      for (let i = 0; i < c; i++) {
        const a0 = e[i]!, a1 = e[c + i]!, a2 = e[2 * c + i]!, a3 = e[3 * c + i]!, x = a0 - a1 - a2 + a3, y = a0 + a1 - a2 - a3, z = a0 - a1 + a2 - a3, l = Math.sqrt(x * x + y * y + z * z) || 1;
        nx[i] = x / l; ny[i] = y / l; nz[i] = z / l;
      }
      // what it is
      for (let i = 0; i < c; i++) { px[i] = X[i]!; py[i] = Y[i]!; pz[i] = Z[i]!; }
      field.run(few, m, c, px, py, pz, e, true, true);
      for (let i = 0; i < c; i++) {
        const w = v[i]!, f = field.dF[i]!, g = field.dM[i]!, t = Math.max(0, Math.min(1, 0.5 + (f - g - 0.05) / 0.3)), T = t > 0.5 ? M : F, B = t > 0.5 ? 0 : 1;
        pos[w * 3] = X[i]!; pos[w * 3 + 1] = Y[i]!; pos[w * 3 + 2] = Z[i]!;
        nor[w * 4] = nx[i]! * 32767; nor[w * 4 + 1] = ny[i]! * 32767; nor[w * 4 + 2] = nz[i]! * 32767;
        q[w * 3] = T.qx[i]!; q[w * 3 + 1] = T.qy[i]!; q[w * 3 + 2] = T.qz[i]!;
        mat[w * 4] = byte(B * F.wet[i]!); mat[w * 4 + 1] = byte(B * F.bone[i]!); mat[w * 4 + 2] = byte(B * F.tendon[i]!); mat[w * 4 + 3] = byte(t);
        bake[w * 4 + 3] = byte(T.glow[i]!);
        anim[w * 4] = byte(T.u[i]!); anim[w * 4 + 1] = byte(T.own[i]!); anim[w * 4 + 2] = byte(T.ink[i]!); anim[w * 4 + 3] = T.part[i]!;
      }
      // how enclosed, how curved, how thin: a look outward and a look inward
      const D = [0.09, 0.26, -0.09, -0.24];
      for (let t = 0; t < 4; t++) for (let i = 0; i < c; i++) { const o = t * c + i, s = D[t]!; px[o] = X[i]! + nx[i]! * s; py[o] = Y[i]! + ny[i]! * s; pz[o] = Z[i]! + nz[i]! * s; }
      field.run(few, m, c * 4, px, py, pz, e, false, true);
      const near1 = Float32Array.from(e.subarray(0, c * 4));
      const w8 = this.cull(far, ax, ay, az, bx, by, bz, 0.7);
      for (let i = 0; i < c; i++) { px[i] = X[i]! + nx[i]! * 0.75; py[i] = Y[i]! + ny[i]! * 0.75; pz[i] = Z[i]! + nz[i]! * 0.75; }
      field.nearest(few, w8, c, px, py, pz, e);
      for (let i = 0; i < c; i++) {
        const w = v[i]!, o1 = 1 - near1[i]! / 0.09, o2 = 1 - near1[c + i]! / 0.26, o3 = 1 - e[i]! / 0.75, i1 = 1 + near1[2 * c + i]! / 0.09, i2 = 1 + near1[3 * c + i]! / 0.24;
        bake[w * 4] = byte(1 - Math.max(0, o1) * 0.3 - Math.max(0, o2) * 0.35 - Math.max(0, Math.min(1.2, o3)) * 0.45);
        bake[w * 4 + 1] = byte(Math.max(0, i1) * 0.45 + Math.max(0, Math.min(1, i2)) * 0.75);
        bake[w * 4 + 2] = byte(0.5 + (i1 - o1) * 0.25);
      }
    }
    return { n: N, m: idx.length, pos, nor, q, mat, bake, anim, idx: Uint32Array.from(idx) };
  }
}
