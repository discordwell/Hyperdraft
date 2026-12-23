// Soft bodies for the scenes: a person, a cow's burger, a cloud. Each is a few plain solids run together (a distance
// field), and `skin` lays one mesh over them, so an arm grows out of a shoulder without a seam and the ink finds one
// outline round the whole. Metres; y is up; a figure looks along +z.

import * as THREE from "three";

export type Vec = readonly [x: number, y: number, z: number];
/** A solid: how far a point is from its surface (less than 0 inside), the box it lies in, and how softly it runs into what it is joined to. */
export type Solid = { readonly d: (x: number, y: number, z: number) => number; readonly lo: Vec; readonly hi: Vec; readonly soft: number };

const SOFT = 0.02;

/** A ball, or an egg by its three half-lengths. */
export function ball(c: Vec, r: number | Vec, soft = SOFT): Solid {
  const [a, b, e] = typeof r === "number" ? [r, r, r] : r;
  return {
    d: (x, y, z) => {
      const [px, py, pz] = [(x - c[0]) / a, (y - c[1]) / b, (z - c[2]) / e];
      const k0 = Math.sqrt(px * px + py * py + pz * pz);
      const [qx, qy, qz] = [px / a, py / b, pz / e];
      const k1 = Math.sqrt(qx * qx + qy * qy + qz * qz);
      return k1 === 0 ? -Math.min(a, b, e) : (k0 * (k0 - 1)) / k1;
    },
    lo: [c[0] - a, c[1] - b, c[2] - e],
    hi: [c[0] + a, c[1] + b, c[2] + e],
    soft,
  };
}

/** A limb through its points, each with its own thickness. */
export function limb(points: readonly (readonly [x: number, y: number, z: number, r: number])[], soft = SOFT): Solid {
  const lo: [number, number, number] = [Infinity, Infinity, Infinity];
  const hi: [number, number, number] = [-Infinity, -Infinity, -Infinity];
  for (const p of points) for (let i = 0; i < 3; i++) [lo[i], hi[i]] = [Math.min(lo[i]!, p[i]! - p[3]), Math.max(hi[i]!, p[i]! + p[3])];
  return {
    d: (x, y, z) => {
      let least = Infinity;
      for (let i = 0; i + 1 < points.length; i++) {
        const a = points[i]!;
        const b = points[i + 1]!;
        const [bx, by, bz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
        const [px, py, pz] = [x - a[0], y - a[1], z - a[2]];
        const t = Math.max(0, Math.min(1, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz || 1)));
        const [dx, dy, dz] = [px - bx * t, py - by * t, pz - bz * t];
        least = Math.min(least, Math.sqrt(dx * dx + dy * dy + dz * dz) - (a[3] + (b[3] - a[3]) * t));
      }
      return least;
    },
    lo,
    hi,
    soft,
  };
}

/** A block with rounded edges, turned by `turn` (radians about x, y, z). */
export function slab(c: Vec, half: Vec, round: number, turn: Vec = [0, 0, 0], soft = SOFT): Solid {
  const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...turn)).elements;
  const [hx, hy, hz] = [half[0] - round, half[1] - round, half[2] - round];
  const reach = Math.hypot(...half);
  return {
    d: (x, y, z) => {
      const [px, py, pz] = [x - c[0], y - c[1], z - c[2]];
      const qx = Math.abs(m[0]! * px + m[1]! * py + m[2]! * pz) - hx;
      const qy = Math.abs(m[4]! * px + m[5]! * py + m[6]! * pz) - hy;
      const qz = Math.abs(m[8]! * px + m[9]! * py + m[10]! * pz) - hz;
      const [ox, oy, oz] = [Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)];
      return Math.sqrt(ox * ox + oy * oy + oz * oz) + Math.min(Math.max(qx, qy, qz), 0) - round;
    },
    lo: [c[0] - reach, c[1] - reach, c[2] - reach],
    hi: [c[0] + reach, c[1] + reach, c[2] + reach],
    soft,
  };
}

/** The same solid, thicker all round by `by`: a coat over what wears it. */
export const over = (s: Solid, by: number): Solid => ({ ...s, d: (x, y, z) => s.d(x, y, z) - by, lo: [s.lo[0] - by, s.lo[1] - by, s.lo[2] - by], hi: [s.hi[0] + by, s.hi[1] + by, s.hi[2] + by] });

/** One mesh over all of `solids`, less what `cut` takes out of them. `cell`: how fine, in metres. */
export function skin(solids: readonly Solid[], cell: number, cut: readonly Solid[] = []): THREE.BufferGeometry {
  const pad = cell * 2;
  const lo = [0, 1, 2].map((i) => Math.min(...solids.map((s) => s.lo[i]! - s.soft)) - pad) as [number, number, number];
  const hi = [0, 1, 2].map((i) => Math.max(...solids.map((s) => s.hi[i]! + s.soft)) + pad) as [number, number, number];
  const [nx, ny, nz] = [0, 1, 2].map((i) => Math.ceil((hi[i]! - lo[i]!) / cell) + 1) as [number, number, number];
  const field = (x: number, y: number, z: number): number => {
    let d = 1e3;
    for (const s of solids) {
      const m = s.soft + pad;
      if (x < s.lo[0] - m || y < s.lo[1] - m || z < s.lo[2] - m || x > s.hi[0] + m || y > s.hi[1] + m || z > s.hi[2] + m) continue;
      const e = s.d(x, y, z);
      const h = Math.max(s.soft - Math.abs(d - e), 0) / s.soft;
      d = Math.min(d, e) - (h * h * s.soft) / 4;
    }
    for (const c of cut) d = Math.max(d, -c.d(x, y, z));
    return d;
  };
  const at = (i: number, j: number, k: number): number => i + nx * (j + ny * k);
  const f = new Float32Array(nx * ny * nz);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) f[at(i, j, k)] = field(lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell);

  // One point in each cell the surface passes, at the middle of where it crosses the cell's edges, and one face round
  // each grid edge it crosses.
  const point = new Int32Array(nx * ny * nz).fill(-1);
  const pos: number[] = [];
  const faces: number[] = [];
  const corner = [0, 1, 2, 3, 4, 5, 6, 7].map((c) => [c & 1, (c >> 1) & 1, (c >> 2) & 1] as const);
  const edges = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]] as const;
  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        const v = corner.map(([a, b, c]) => f[at(i + a, j + b, k + c)]!);
        const inside = v.reduce((n, x) => n + (x < 0 ? 1 : 0), 0);
        if (inside === 0 || inside === 8) continue;
        let [x, y, z, n] = [0, 0, 0, 0];
        for (const [a, b] of edges) {
          const [va, vb] = [v[a]!, v[b]!];
          if (va < 0 === vb < 0) continue;
          const t = va / (va - vb);
          const [ca, cb] = [corner[a]!, corner[b]!];
          x += ca[0] + (cb[0] - ca[0]) * t;
          y += ca[1] + (cb[1] - ca[1]) * t;
          z += ca[2] + (cb[2] - ca[2]) * t;
          n++;
        }
        point[at(i, j, k)] = pos.length / 3;
        pos.push(lo[0] + (i + x / n) * cell, lo[1] + (j + y / n) * cell, lo[2] + (k + z / n) * cell);
      }
  const face = (a: number, b: number, c: number, d: number, turned: boolean): void => void (turned ? faces.push(a, c, b, a, d, c) : faces.push(a, b, c, a, c, d));
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const here = f[at(i, j, k)]! < 0;
        if (here !== f[at(i + 1, j, k)]! < 0) face(point[at(i, j - 1, k - 1)]!, point[at(i, j, k - 1)]!, point[at(i, j, k)]!, point[at(i, j - 1, k)]!, !here);
        if (here !== f[at(i, j + 1, k)]! < 0) face(point[at(i - 1, j, k - 1)]!, point[at(i - 1, j, k)]!, point[at(i, j, k)]!, point[at(i, j, k - 1)]!, !here);
        if (here !== f[at(i, j, k + 1)]! < 0) face(point[at(i - 1, j - 1, k)]!, point[at(i, j - 1, k)]!, point[at(i, j, k)]!, point[at(i - 1, j, k)]!, !here);
      }
  const e = cell * 0.7;
  const normal = new Float32Array(pos.length);
  for (let p = 0; p < pos.length; p += 3) {
    const [x, y, z] = [pos[p]!, pos[p + 1]!, pos[p + 2]!];
    const [a, b, c] = [field(x + e, y, z) - field(x - e, y, z), field(x, y + e, z) - field(x, y - e, z), field(x, y, z + e) - field(x, y, z - e)];
    const l = Math.hypot(a, b, c) || 1;
    [normal[p], normal[p + 1], normal[p + 2]] = [a / l, b / l, c / l];
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("normal", new THREE.BufferAttribute(normal, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  g.setIndex(faces);
  return g;
}
