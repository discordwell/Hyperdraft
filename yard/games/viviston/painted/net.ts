// A skin over a field of distances: evaluated only near where it is, put onto it exactly, with its slope and with how open each place lies.
export type V = readonly [number, number, number];
export type Field = (x: number, y: number, z: number) => number;
export const add = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a: V) => Math.hypot(a[0], a[1], a[2]);
export const unit = (a: V): V => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const mix = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const smin = (a: number, b: number, k: number) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
/** A bone from `a` to `b`, round, its thickness running from one end to the other; `flat` squeezes it along `n`. */
export function bone(a: V, b: V, ra: number, rb: number): Field {
  const d = sub(b, a), dd = dot(d, d) || 1e-9;
  return (x, y, z) => { const px = x - a[0], py = y - a[1], pz = z - a[2], h = clamp((px * d[0] + py * d[1] + pz * d[2]) / dd), qx = px - d[0] * h, qy = py - d[1] * h, qz = pz - d[2] * h; return Math.sqrt(qx * qx + qy * qy + qz * qz) - (ra + (rb - ra) * h); };
}
/** An egg with its own axes. */
export function egg(c: V, r: V, X: V = [1, 0, 0], Y: V = [0, 1, 0], Z: V = [0, 0, 1]): Field {
  return (x, y, z) => { const p: V = [x - c[0], y - c[1], z - c[2]], a = dot(p, X) / r[0], b = dot(p, Y) / r[1], d = dot(p, Z) / r[2], k0 = Math.sqrt(a * a + b * b + d * d), k1 = Math.sqrt((a / r[0]) ** 2 + (b / r[1]) ** 2 + (d / r[2]) ** 2); return k1 < 1e-9 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1; };
}
export type Net = { pos: number[]; nor: number[]; ao: number[]; idx: number[] };
export function net(f: Field, lo: V, hi: V, cell: number, open = 0.5): Net {
  const n = [0, 1, 2].map((i) => Math.ceil((hi[i]! - lo[i]!) / cell) + 1) as [number, number, number], [nx, ny, nz] = n, B = 6, g = new Float32Array(nx * ny * nz).fill(NaN), id = new Int32Array(nx * ny * nz).fill(-1), at = (i: number, j: number, k: number) => i + nx * (j + ny * k);
  const near: V[] = [], half = (B * cell * Math.sqrt(3)) / 2 + cell;
  for (let k = 0; k < nz - 1; k += B) for (let j = 0; j < ny - 1; j += B) for (let i = 0; i < nx - 1; i += B) if (Math.abs(f(lo[0] + (i + B / 2) * cell, lo[1] + (j + B / 2) * cell, lo[2] + (k + B / 2) * cell)) < half) near.push([i, j, k]);
  const val = (i: number, j: number, k: number) => { const o = at(i, j, k); let v = g[o]!; if (v !== v) { v = f(lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell) || 1e-7; g[o] = v; } return v; };
  const out: Net = { pos: [], nor: [], ao: [], idx: [] }, cells: V[] = [];
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]] as const, v = new Float64Array(8);
  for (const [bi, bj, bk] of near) for (let k = bk; k < Math.min(bk + B, nz - 1); k++) for (let j = bj; j < Math.min(bj + B, ny - 1); j++) for (let i = bi; i < Math.min(bi + B, nx - 1); i++) {
    let m = 0; for (let c = 0; c < 8; c++) { v[c] = val(i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2)); if (v[c]! < 0) m++; }
    if (m === 0 || m === 8) continue;
    let x = 0, y = 0, z = 0, q = 0; for (const [a, b] of E) { const va = v[a]!, vb = v[b]!; if (va < 0 === vb < 0) continue; const t = va / (va - vb); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; q++; }
    let p: V = [lo[0] + (i + x / q) * cell, lo[1] + (j + y / q) * cell, lo[2] + (k + z / q) * cell], s: V = [0, 0, 1];
    for (let r = 0; r < 2; r++) { const e = cell * 0.45, w: V = [f(p[0] + e, p[1], p[2]) - f(p[0] - e, p[1], p[2]), f(p[0], p[1] + e, p[2]) - f(p[0], p[1] - e, p[2]), f(p[0], p[1], p[2] + e) - f(p[0], p[1], p[2] - e)]; s = unit(w); if (r === 0) p = add(p, s, -clamp(f(...p), -cell, cell)); }
    let o = 0, tot = 0; for (const d of [0.12, 0.3, 0.7]) { const r = d * open; o += clamp(f(...add(p, s, r)) / r) / d ** 0.3; tot += 1 / d ** 0.3; }
    id[at(i, j, k)] = out.ao.length; out.pos.push(...p); out.nor.push(...s); out.ao.push(o / tot); cells.push([i, j, k]);
  }
  for (const [i, j, k] of cells) { const a = val(i, j, k) < 0; for (let d = 0; d < 3; d++) { const e: V = [d === 0 ? 1 : 0, d === 1 ? 1 : 0, d === 2 ? 1 : 0]; if (val(i + e[0], j + e[1], k + e[2]) < 0 === a) continue; const u: V = d === 0 ? [0, 1, 0] : [1, 0, 0], w: V = d === 2 ? [0, 1, 0] : [0, 0, 1];
    const c = (s: number, t: number) => { const x = i - u[0] * s - w[0] * t, y = j - u[1] * s - w[1] * t, z = k - u[2] * s - w[2] * t; return x < 0 || y < 0 || z < 0 ? -1 : id[at(x, y, z)]!; }, q = [c(0, 0), c(1, 0), c(1, 1), c(0, 1)]; if (q.some((x) => x < 0)) continue; out.idx.push(q[0]!, q[1]!, q[2]!, q[0]!, q[2]!, q[3]!); } }
  return out;
}
