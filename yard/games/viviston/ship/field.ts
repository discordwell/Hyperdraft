// The field she is made of: distances to soft forms, melted into one another, and what the surface is at each place.
// Evaluated a block of points at a time, one form after another, so that each inner loop is one kind of arithmetic.

/** Floats for one form. */
export const STRIDE = 48;
export const FORM = { SEG: 0, ELL: 1, BOX: 2, CYL: 3, RING: 4, LOFT: 5 } as const;
/** The order in which forms join: flesh, then what is cut from it, then what stands in the cut; metal apart; crates last. */
export const LAYER = { FLESH: 0, CUT: 1, INNER: 2, METAL: 3, METALCUT: 4, CRATE: 5 } as const;
/** Where the numbers of a form lie. */
export const AT = { type: 0, layer: 1, k: 2, wet: 3, bone: 4, tendon: 5, glow: 6, part: 7, own: 8, u0: 9, u1: 10, bx: 11, by: 12, bz: 13, br: 14, group: 15, p: 16, ink: 46, coarse: 47 } as const;
/** Floats for one station of a loft: centre y, centre z, up, down, half width. */
export const STATION = 5;

const FAR = 1e3;

/** How far each form reaches, softness and all: six numbers a form (low corner, high corner). */
export function bounds(P: Float32Array): Float32Array {
  const n = P.length / STRIDE, out = new Float32Array(n * 6);
  for (let i = 0; i < n; i++) {
    const o = i * STRIDE, a = o + AT.p, k = P[o + AT.k]! + 0.06, r = P[o + AT.br]!;
    let lx: number, ly: number, lz: number, hx: number, hy: number, hz: number;
    if (P[o] === FORM.LOFT) { lx = P[a]! - 0.05; hx = P[a + 1]! + 0.05; ly = lz = r; hy = hz = -r; }
    else if (P[o] === FORM.SEG) {
      const q = Math.max(P[a + 6]!, P[a + 7]!) + Math.abs(P[a + 14]!);
      lx = Math.min(P[a]!, P[a + 3]!) - q; hx = Math.max(P[a]!, P[a + 3]!) + q; ly = Math.min(P[a + 1]!, P[a + 4]!) - q; hy = Math.max(P[a + 1]!, P[a + 4]!) + q; lz = Math.min(P[a + 2]!, P[a + 5]!) - q; hz = Math.max(P[a + 2]!, P[a + 5]!) + q;
    } else {
      // a turned box: how far its axes carry it along each of the world's
      const t = P[o]!, A = t === FORM.RING ? P[a + 13]! * P[a + 16]! + 0.02 : P[a + 12]!, R = P[a + 12]! + P[a + 13]! + Math.abs(P[a + 17]!);
      const B = t === FORM.RING ? R * P[a + 14]! : t === FORM.CYL ? Math.max(P[a + 13]!, P[a + 14]!) : t === FORM.BOX ? P[a + 13]! * (1 + Math.abs(P[a + 16]!)) : P[a + 13]!;
      const C = t === FORM.RING ? R : t === FORM.CYL ? B : t === FORM.BOX ? P[a + 14]! * (1 + Math.abs(P[a + 17]!)) : P[a + 14]!;
      const e = (j: number) => Math.min(r, Math.abs(P[a + 3 + j]!) * A + Math.abs(P[a + 6 + j]!) * B + Math.abs(P[a + 9 + j]!) * C);
      const x = e(0), y = e(1), z = e(2);
      lx = P[a]! - x; hx = P[a]! + x; ly = P[a + 1]! - y; hy = P[a + 1]! + y; lz = P[a + 2]! - z; hz = P[a + 2]! + z;
    }
    out.set([lx - k, ly - k, lz - k, hx + k, hy + k, hz + k], i * 6);
  }
  return out;
}

/** What the surface is, blended as the forms are. */
class Skin {
  wet: Float32Array; bone: Float32Array; tendon: Float32Array; glow: Float32Array; ink: Float32Array; u: Float32Array;
  part: Float32Array; own: Float32Array; qx: Float32Array; qy: Float32Array; qz: Float32Array;
  constructor(n: number) {
    const f = () => new Float32Array(n);
    this.wet = f(); this.bone = f(); this.tendon = f(); this.glow = f(); this.ink = f(); this.u = f();
    this.part = f(); this.own = f(); this.qx = f(); this.qy = f(); this.qz = f();
  }
  clear(n: number, px: Float32Array, py: Float32Array, pz: Float32Array) {
    this.wet.fill(0, 0, n); this.bone.fill(0, 0, n); this.tendon.fill(0, 0, n); this.glow.fill(0, 0, n); this.ink.fill(0, 0, n); this.u.fill(0, 0, n);
    this.part.fill(0, 0, n); this.own.fill(0, 0, n);
    for (let i = 0; i < n; i++) { this.qx[i] = px[i]!; this.qy[i] = py[i]!; this.qz[i] = pz[i]!; }
  }
}

// ---- lattice noise, for the unevenness that every grown thing has
const LAT = new Float32Array(32 * 32 * 32);
{
  let s = 1234567;
  for (let i = 0; i < LAT.length; i++) { s = (Math.imul(s, 1664525) + 1013904223) | 0; LAT[i] = ((s >>> 8) & 0xffff) / 32768 - 1; }
}
export function lattice(x: number, y: number, z: number): number {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  let fx = x - xi, fy = y - yi, fz = z - zi;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); fz = fz * fz * (3 - 2 * fz);
  const x0 = xi & 31, x1 = (xi + 1) & 31, y0 = (yi & 31) << 5, y1 = ((yi + 1) & 31) << 5, z0 = (zi & 31) << 10, z1 = ((zi + 1) & 31) << 10;
  const a = LAT[x0 + y0 + z0]!, b = LAT[x1 + y0 + z0]!, c = LAT[x0 + y1 + z0]!, d = LAT[x1 + y1 + z0]!;
  const e = LAT[x0 + y0 + z1]!, f = LAT[x1 + y0 + z1]!, g = LAT[x0 + y1 + z1]!, h = LAT[x1 + y1 + z1]!;
  const p = a + (b - a) * fx, q = c + (d - c) * fx, r = e + (f - e) * fx, t = g + (h - g) * fx;
  const v = p + (q - p) * fy, w = r + (t - r) * fy;
  return v + (w - v) * fz;
}

export class Field {
  prims: Float32Array = new Float32Array(0);
  tables: Float32Array = new Float32Array(0);
  readonly cap: number;
  readonly dF: Float32Array; readonly dM: Float32Array; readonly dC: Float32Array;
  readonly flesh: Skin; readonly metal: Skin;
  private readonly td: Float32Array; private readonly tu: Float32Array;
  private readonly tx: Float32Array; private readonly ty: Float32Array; private readonly tz: Float32Array;

  constructor(cap: number) {
    this.cap = cap;
    const f = () => new Float32Array(cap);
    this.dF = f(); this.dM = f(); this.dC = f(); this.td = f(); this.tu = f(); this.tx = f(); this.ty = f(); this.tz = f();
    this.flesh = new Skin(cap); this.metal = new Skin(cap);
  }

  /** Distances at n points; with `skin`, what the surface is there too (this.flesh, this.metal). */
  run(list: Uint16Array, count: number, n: number, px: Float32Array, py: Float32Array, pz: Float32Array, out: Float32Array, skin: boolean, rough: boolean): void {
    const { dF, dM, dC, td } = this;
    const P = this.prims;
    dF.fill(FAR, 0, n); dM.fill(FAR, 0, n); dC.fill(FAR, 0, n);
    if (skin) { this.flesh.clear(n, px, py, pz); this.metal.clear(n, px, py, pz); }
    let i = 0;
    while (i < count) {
      const o = list[i]! * STRIDE;
      const layer = P[o + AT.layer]!, group = P[o + AT.group]!;
      this.one(o, n, px, py, pz, skin, true);
      i++;
      // a chain of segments is one form: joined hard, since each ends as thick as the next begins
      if (group > 0) while (i < count && P[list[i]! * STRIDE + AT.group]! === group) { this.one(list[i]! * STRIDE, n, px, py, pz, skin, false); i++; }
      if (layer === LAYER.CRATE) { for (let j = 0; j < n; j++) if (td[j]! < dC[j]!) dC[j] = td[j]!; }
      else if (layer === LAYER.METAL) this.join(o, n, dM, this.metal, skin);
      else if (layer === LAYER.CUT) this.cut(o, n, dF, this.flesh, skin);
      else if (layer === LAYER.METALCUT) this.cut(o, n, dM, this.metal, skin);
      else this.join(o, n, dF, this.flesh, skin);
    }
    for (let j = 0; j < n; j++) {
      let f = dF[j]!;
      if (rough && f < 0.3 && f > -0.3) {
        const x = px[j]!, y = py[j]!, z = pz[j]!;
        f += 0.011 * lattice(x * 2.7 + 7, y * 2.7, z * 2.7);
        dF[j] = f;
      }
      const m = dM[j]!;
      // flesh climbs the metal: the hollow between the two is filled, and what fills it is flesh
      let d = f < m ? f : m;
      let h = 0.16 - Math.abs(f - m);
      if (h > 0) d -= (h * h) / (4 * 0.16);
      // against a crate only the hollow is filled: the crate itself is drawn by itself
      // (it stops a little way from the flesh, and under the crate's own side, so that its end is never seen)
      const c = dC[j]! + 0.045;
      if (c < d + 0.13) { h = 0.13 - Math.abs(d - c); const e = (c < d ? c : d) - (h > 0 ? (h * h) / (4 * 0.13) : 0); d = e > d - 0.1 ? e : d - 0.1; }
      out[j] = d;
    }
  }

  /** Only how near the nearest thing is: for shade, where softness does not matter. */
  nearest(list: Uint16Array, count: number, n: number, px: Float32Array, py: Float32Array, pz: Float32Array, out: Float32Array): void {
    const P = this.prims, td = this.td;
    out.fill(FAR, 0, n);
    for (let i = 0; i < count; i++) {
      const o = list[i]! * STRIDE, l = P[o + AT.layer]!;
      if (l === LAYER.CUT || l === LAYER.METALCUT) continue;
      this.one(o, n, px, py, pz, false, true);
      for (let j = 0; j < n; j++) if (td[j]! < out[j]!) out[j] = td[j]!;
    }
  }

  private join(o: number, n: number, D: Float32Array, S: Skin, skin: boolean): void {
    const { td, tu, tx, ty, tz } = this;
    const P = this.prims, k = Math.max(1e-4, P[o + AT.k]!);
    if (!skin) {
      for (let j = 0; j < n; j++) {
        const a = D[j]!, b = td[j]!, h = k - Math.abs(a - b);
        const m = a < b ? a : b;
        D[j] = h > 0 ? m - (h * h) / (4 * k) : m;
      }
      return;
    }
    const wet = P[o + AT.wet]!, bone = P[o + AT.bone]!, ten = P[o + AT.tendon]!, glow = P[o + AT.glow]!, part = P[o + AT.part]!, own = P[o + AT.own]!, ink = P[o + AT.ink]!;
    for (let j = 0; j < n; j++) {
      const a = D[j]!, b = td[j]!;
      let h = (k - Math.abs(a - b)) / k, t: number;
      if (h < 0) h = 0;
      const m = h * h * 0.5, s = m * k * 0.5;
      if (a < b) { D[j] = a - s; t = m; } else { D[j] = b - s; t = 1 - m; }
      if (t <= 0) continue;
      S.wet[j] = S.wet[j]! + (wet - S.wet[j]!) * t; S.bone[j] = S.bone[j]! + (bone - S.bone[j]!) * t; S.tendon[j] = S.tendon[j]! + (ten - S.tendon[j]!) * t;
      S.glow[j] = S.glow[j]! + (glow - S.glow[j]!) * t; S.u[j] = S.u[j]! + (tu[j]! - S.u[j]!) * t; S.ink[j] = S.ink[j]! + (ink - S.ink[j]!) * t;
      S.qx[j] = S.qx[j]! + (tx[j]! - S.qx[j]!) * t; S.qy[j] = S.qy[j]! + (ty[j]! - S.qy[j]!) * t; S.qz[j] = S.qz[j]! + (tz[j]! - S.qz[j]!) * t;
      if (S.part[j] === part) S.own[j] = S.own[j]! + (own - S.own[j]!) * t;
      // two limbs that touch: each stays its own up to there, or what lies between them is left hanging when they fold away
      else if (part !== 0 && S.part[j] !== 0 && own > 0.9 && S.own[j]! > 0.9) { if (t >= 0.5) { S.part[j] = part; S.own[j] = own; } }
      else if (t >= 0.5) { S.part[j] = part; S.own[j] = (2 * t - 1) * own; }
      else S.own[j] = S.own[j]! * (1 - 2 * t);
    }
  }

  private cut(o: number, n: number, D: Float32Array, S: Skin, skin: boolean): void {
    const { td, tx, ty, tz } = this;
    const P = this.prims, k = Math.max(1e-4, P[o + AT.k]!);
    const wet = P[o + AT.wet]!, bone = P[o + AT.bone]!, ten = P[o + AT.tendon]!, glow = P[o + AT.glow]!;
    for (let j = 0; j < n; j++) {
      const a = D[j]!, b = -td[j]!;
      let h = (k - Math.abs(a - b)) / k, t: number;
      if (h < 0) h = 0;
      const m = h * h * 0.5, s = m * k * 0.5;
      if (a > b) { D[j] = a + s; t = m; } else { D[j] = b + s; t = 1 - m; }
      if (!skin || t <= 0) continue;
      S.wet[j] = S.wet[j]! + (wet - S.wet[j]!) * t; S.bone[j] = S.bone[j]! + (bone - S.bone[j]!) * t; S.tendon[j] = S.tendon[j]! + (ten - S.tendon[j]!) * t;
      S.glow[j] = S.glow[j]! + (glow - S.glow[j]!) * t;
      S.qx[j] = S.qx[j]! + (tx[j]! - S.qx[j]!) * t; S.qy[j] = S.qy[j]! + (ty[j]! - S.qy[j]!) * t; S.qz[j] = S.qz[j]! + (tz[j]! - S.qz[j]!) * t;
    }
  }

  /** One form's distance into td (the smaller of what is there, unless it is the first of its chain). */
  private one(o: number, n: number, px: Float32Array, py: Float32Array, pz: Float32Array, skin: boolean, first: boolean): void {
    const { td, tu, tx, ty, tz } = this;
    const P = this.prims, u0 = P[o + AT.u0]!, u1 = P[o + AT.u1]!;
    const t = P[o]!, p = o + AT.p;
    if (first) td.fill(FAR, 0, n);
    if (t === FORM.SEG) {
      const ax = P[p]!, ay = P[p + 1]!, az = P[p + 2]!, bx = P[p + 3]! - ax, by = P[p + 4]! - ay, bz = P[p + 5]! - az;
      const ra = P[p + 6]!, rb = P[p + 7]! - ra, nx = P[p + 8]!, ny = P[p + 9]!, nz = P[p + 10]!, flat = P[p + 11]!;
      const s0 = P[p + 12]!, sl = P[p + 13]! - s0, amp = P[p + 14]!, freq = P[p + 15]!;
      const ex = P[p + 16]!, ey = P[p + 17]!, ez = P[p + 18]!, gx = P[p + 19]!, gy = P[p + 20]!, gz = P[p + 21]!;
      const inv = 1 / Math.max(1e-9, bx * bx + by * by + bz * bz), f2 = flat * flat - 1;
      for (let j = 0; j < n; j++) {
        const x = px[j]! - ax, y = py[j]! - ay, z = pz[j]! - az;
        let h = (x * bx + y * by + z * bz) * inv;
        h = h < 0 ? 0 : h > 1 ? 1 : h;
        const vx = x - bx * h, vy = y - by * h, vz = z - bz * h;
        let l2 = vx * vx + vy * vy + vz * vz, r = ra + rb * h;
        if (amp !== 0) r += amp * Math.cos((s0 + sl * h) * freq);
        let d: number;
        if (f2 !== 0) {
          const vn = vx * nx + vy * ny + vz * nz, e = vn * vn;
          const L2 = l2 + e * f2, L = Math.sqrt(L2);
          d = (L - r) / Math.sqrt(1 + (f2 * (f2 + 1) * e) / Math.max(1e-9, L2));
          l2 = L2;
        } else d = Math.sqrt(l2) - r;
        if (d < td[j]!) {
          td[j] = d;
          if (skin) { tu[j] = u0 + (u1 - u0) * h; tx[j] = s0 + sl * h; ty[j] = vx * ex + vy * ey + vz * ez; tz[j] = vx * gx + vy * gy + vz * gz; }
        }
      }
      return;
    }
    if (t === FORM.LOFT) { this.loft(o, n, px, py, pz, skin); return; }
    const cx = P[p]!, cy = P[p + 1]!, cz = P[p + 2]!;
    const a = P[p + 3]!, b = P[p + 4]!, c = P[p + 5]!, d0 = P[p + 6]!, e = P[p + 7]!, f = P[p + 8]!, g = P[p + 9]!, h0 = P[p + 10]!, i0 = P[p + 11]!;
    const A = P[p + 12]!, B = P[p + 13]!, C = P[p + 14]!, R = P[p + 15]!, E = P[p + 16]!, G = P[p + 17]!, H = P[p + 18]!;
    for (let j = 0; j < n; j++) {
      const x = px[j]! - cx, y = py[j]! - cy, z = pz[j]! - cz;
      const X = a * x + b * y + c * z, Y = d0 * x + e * y + f * z, Z = g * x + h0 * y + i0 * z;
      let d: number;
      if (t === FORM.ELL) {
        const q1 = X / A, q2 = Y / B, q3 = Z / C, k0 = Math.sqrt(q1 * q1 + q2 * q2 + q3 * q3);
        const w1 = q1 / A, w2 = q2 / B, w3 = q3 / C, k1 = Math.sqrt(w1 * w1 + w2 * w2 + w3 * w3);
        d = k1 < 1e-6 ? -Math.min(A, B, C) : (k0 * (k0 - 1)) / k1;
      } else if (t === FORM.BOX) {
        // half sizes A B C, rounding R, taper of Y and Z along X (E, G)
        const w = X / A, tp = w < -1 ? -1 : w > 1 ? 1 : w;
        const u = Math.abs(X) - A + R, v = Math.abs(Y) - B * (1 + E * tp) + R, q = Math.abs(Z) - C * (1 + G * tp) + R;
        const mu = u > 0 ? u : 0, mv = v > 0 ? v : 0, mq = q > 0 ? q : 0;
        d = Math.sqrt(mu * mu + mv * mv + mq * mq) + Math.min(0, Math.max(u, v, q)) - R;
      } else if (t === FORM.CYL) {
        // half length A along X, radii B (at -A) and C (at +A), rounding R, bore E, turned grooves G deep, H a unit
        const w = X / A, tp = w < -1 ? -1 : w > 1 ? 1 : w, rr = Math.sqrt(Y * Y + Z * Z);
        let r = B + (C - B) * (tp * 0.5 + 0.5);
        if (G !== 0) { const s = X * H - Math.floor(X * H); if (s < 0.4) r -= G * Math.min(1, Math.min(s, 0.4 - s) * 12); }
        let q = rr - r + R;
        if (E > 0) q = Math.max(q, E - rr + R);
        const u = Math.abs(X) - A + R, mu = u > 0 ? u : 0, mq = q > 0 ? q : 0;
        d = Math.sqrt(mu * mu + mq * mq) + Math.min(0, Math.max(u, q)) - R;
      } else {
        // a ring round X: radius A, thickness B, squashed by C along Y, folds G deep and H of them, E stretched along X
        const y1 = Y / C, rr = Math.sqrt(y1 * y1 + Z * Z), q = rr - A;
        let r = B;
        if (G !== 0) r += G * Math.cos(Math.atan2(Z, y1) * H);
        const x1 = X / E;
        d = (Math.sqrt(x1 * x1 + q * q) - r) * Math.min(1, E, C);
      }
      if (d < td[j]!) {
        td[j] = d;
        if (skin) { tx[j] = X; ty[j] = Y; tz[j] = Z; tu[j] = u0 + (u1 - u0) * Math.min(1, Math.max(0, 0.5 + 0.5 * (Y / Math.max(B, 0.05)))); }
      }
    }
  }

  /** A form drawn through stations along x: the hull. */
  private loft(o: number, n: number, px: Float32Array, py: Float32Array, pz: Float32Array, skin: boolean): void {
    const { td, tu, tx, ty, tz } = this;
    const P = this.prims, T = this.tables, p = o + AT.p;
    const x0 = P[p]!, x1 = P[p + 1]!, tab = P[p + 2]!, m = P[p + 3]!, pa = P[p + 4]!, pn = P[p + 5]!, pf = P[p + 6]!, pt = P[p + 7]!, ra = P[p + 8]!, rf = P[p + 9]!;
    const sc = (m - 1) / (x1 - x0);
    for (let j = 0; j < n; j++) {
      const X = px[j]!, cx = X < x0 ? x0 : X > x1 ? x1 : X;
      let s = (cx - x0) * sc, i = Math.floor(s);
      if (i > m - 2) i = m - 2;
      s -= i;
      const q = tab + i * STATION, w = 1 - s;
      const cy = T[q]! * w + T[q + 5]! * s, cz = T[q + 1]! * w + T[q + 6]! * s;
      const y = py[j]! - cy, z = pz[j]! - cz;
      let B = y > 0 ? T[q + 2]! * w + T[q + 7]! * s : T[q + 3]! * w + T[q + 8]! * s, C = T[q + 4]! * w + T[q + 9]! * s;
      const slope = ((T[q + 7]! - T[q + 2]!) + (T[q + 9]! - T[q + 4]!)) * 0.5 * sc;
      if (B < 0.01) B = 0.01;
      if (C < 0.01) C = 0.01;
      const q2 = y / B, q3 = z / C, k0 = Math.sqrt(q2 * q2 + q3 * q3), w2 = q2 / B, w3 = q3 / C, k1 = Math.sqrt(w2 * w2 + w3 * w3);
      let d = k1 < 1e-6 ? -Math.min(B, C) : (k0 * (k0 - 1)) / k1;
      if (d > -0.4 && d < 0.4) {
        if (pa !== 0) {
          // throat pleats: long grooves on the under side, fading at both ends
          const e = Math.min(1, Math.max(0, Math.min((X - pf) * 1.2, (pt - X) * 0.8))) * Math.min(1, Math.max(0, 0.7 - q2 * 1.7));
          if (e > 0) { const g = Math.abs(Math.sin(Math.atan2(z, -y) * pn)); d += pa * e * (0.55 - Math.pow(g, 0.6)); }
        }
        if (ra !== 0) d += ra * Math.cos(X * rf + 0.7 * Math.sin(q3 * 2.2));
        d += 0.05 * lattice(X * 0.95, py[j]! * 0.95, pz[j]! * 0.95) + 0.014 * lattice(X * 3.1, py[j]! * 1.3 + 9, pz[j]! * 1.3);
      }
      d /= Math.sqrt(1 + Math.min(4, slope * slope));
      if (cx !== X) { const e = X - cx, dd = d > 0 ? d : 0; d = Math.sqrt(e * e + dd * dd) + Math.min(0, d) * 0.0; }
      if (d < td[j]!) { td[j] = d; if (skin) { tx[j] = X; ty[j] = py[j]!; tz[j] = pz[j]!; tu[j] = 0; } }
    }
  }
}
