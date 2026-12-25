import * as THREE from 'three';

// A shape out of one block (2026-12-24): it is told by how far a place is from its skin, less than 0 within it, so that what is
// put together of balls, bars and bites taken out of them is one body with one skin.

const { min, max, sqrt, floor, ceil, hypot } = Math;
/** How far a place is from the skin. */
export type Field = (x: number, y: number, z: number) => number;

/** Two that run into one another over `k`. */
export const joined = (a: number, b: number, k: number): number => { const h = max(0, k - Math.abs(a - b)) / k; return min(a, b) - h * h * k * .25; };
/** The first with the second taken out of it, its edge broken by `k`. */
export const without = (a: number, b: number, k: number): number => -joined(-a, b, k);
/** A bar from one place to another, as thick at each end as is said, `flat` how deep it is for its width. */
export function taper(ax: number, ay: number, az: number, bx: number, by: number, bz: number, ra: number, rb: number, flat = 1): Field {
  const dx = bx - ax, dy = by - ay, dz = (bz - az) / flat, l = dx * dx + dy * dy + dz * dz;
  return (x, y, z) => { const px = x - ax, py = y - ay, pz = (z - az) / flat, t = min(1, max(0, (px * dx + py * dy + pz * dz) / l)); return (hypot(px - dx * t, py - dy * t, pz - dz * t) - ra - (rb - ra) * t) * min(1, flat); };
}
export const ball = (cx: number, cy: number, cz: number, rx: number, ry = rx, rz = rx): Field => (x, y, z) => { const a = (x - cx) / rx, b = (y - cy) / ry, c = (z - cz) / rz, k = sqrt(a * a + b * b + c * c), g = hypot(a / rx, b / ry, c / rz); return g < 1e-6 ? -min(rx, ry, rz) : k * (k - 1) / g; };

const THROWN = Float32Array.from({ length: 4096 }, (_, n) => { const s = Math.sin(n * 127.1 + 74.7) * 43758.5453; return s - floor(s); });
const thrown = (i: number, j: number, k: number): number => THROWN[(i * 73 + j * 179 + k * 283) & 4095]!;
/** A smooth random height, 0 to 1, in space. */
export function lump(x: number, y: number, z: number): number {
  const i = floor(x), j = floor(y), k = floor(z); let u = x - i, v = y - j, w = z - k; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  const a = thrown(i, j, k), b = thrown(i + 1, j, k), c = thrown(i, j + 1, k), d = thrown(i + 1, j + 1, k), e = thrown(i, j, k + 1), f = thrown(i + 1, j, k + 1), g = thrown(i, j + 1, k + 1), h = thrown(i + 1, j + 1, k + 1);
  const p = a + (b - a) * u, q = c + (d - c) * u, r = e + (f - e) * u, s = g + (h - g) * u, m = p + (q - p) * v, n = r + (s - r) * v;
  return m + (n - m) * w;
}

/** Its skin as a net, between two corners of a box, `cell` from point to point. */
export function sculpted(field: Field, low: readonly [number, number, number], high: readonly [number, number, number], cell: number): THREE.BufferGeometry {
  const B = 4, [nx, ny, nz] = [0, 1, 2].map(k => ceil((high[k]! - low[k]!) / cell / B) * B + 1) as [number, number, number], all = new Float32Array(nx * ny * nz), at = (i: number, j: number, k: number): number => i + nx * (j + ny * k);
  // Whole blocks that lie clear of the skin are not asked about point by point.
  const wide = cell * B * .5 * 1.7320508 * 1.35;
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const d = field(low[0] + (i + B / 2) * cell, low[1] + (j + B / 2) * cell, low[2] + (k + B / 2) * cell), far = Math.abs(d) > wide;
    for (let c = k; c < min(nz, k + B); c++) for (let b = j; b < min(ny, j + B); b++) for (let a = i; a < min(nx, i + B); a++) all[at(a, b, c)] = far ? d : field(low[0] + a * cell, low[1] + b * cell, low[2] + c * cell);
  }
  const which = new Int32Array(nx * ny * nz).fill(-1), points: number[] = [], index: number[] = [], v = new Float32Array(8), CORNERS = [0, 1, nx, nx + 1, nx * ny, nx * ny + 1, nx * ny + nx, nx * ny + nx + 1];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let mask = 0; const o = i + nx * (j + ny * k);
    for (let n = 0; n < 8; n++) { const d = all[o + CORNERS[n]!]!; v[n] = d; if (d < 0) mask |= 1 << n; }
    if (mask === 0 || mask === 255) continue;
    let x = 0, y = 0, z = 0, many = 0;
    for (let n = 0; n < 8; n++) for (let bit = 1; bit < 8; bit <<= 1) { if (n & bit) continue; const m = n | bit, a = v[n]!, b = v[m]!; if (a < 0 === b < 0) continue; const t = a / (a - b); x += (n & 1) + (bit === 1 ? t : 0); y += (n >> 1 & 1) + (bit === 2 ? t : 0); z += (n >> 2) + (bit === 4 ? t : 0); many++; }
    which[o] = points.length / 3;
    points.push(low[0] + (i + x / many) * cell, low[1] + (j + y / many) * cell, low[2] + (k + z / many) * cell);
  }
  // Round every step from within to without there is a square of four of them.
  const [sx, sy, sz] = [1, nx, nx * ny];
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const o = at(i, j, k), within = all[o]! < 0;
    for (const [step, u, v] of [[sx, sy, sz], [sy, sz, sx], [sz, sx, sy]] as const) {
      if (within === all[o + step]! < 0) continue;
      const a = which[o]!, b = which[o - u]!, c = which[o - u - v]!, d = which[o - v]!;
      if (min(a, b, c, d) < 0) continue;
      if (within) index.push(a, b, c, a, c, d); else index.push(a, c, b, a, d, c);
    }
  }
  const e = cell * .55, normals = new Float32Array(points.length);
  for (let n = 0; n < points.length; n += 3) {
    const x = points[n]!, y = points[n + 1]!, z = points[n + 2]!, a = field(x + e, y - e, z - e), b = field(x - e, y - e, z + e), c = field(x - e, y + e, z - e), d = field(x + e, y + e, z + e), gx = a - b - c + d, gy = -a - b + c + d, gz = -a + b - c + d, l = hypot(gx, gy, gz) || 1;
    normals[n] = gx / l; normals[n + 1] = gy / l; normals[n + 2] = gz / l;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(points), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  g.setIndex(new THREE.BufferAttribute(Uint32Array.from(index), 1));
  return g;
}
