// ── light that goes round corners: for every quarter block, how much sky it sees and what the lit ground throws back ──
export const Q = 4; // cells of the light grid to a block
const RAYS = (() => { const n = 40, out = [], g = Math.PI * (3 - Math.sqrt(5)); for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y); out.push([Math.cos(g * i) * r, y, Math.sin(g * i) * r]); } return out; })();
/** `grid` = {w,h,d, solid:Uint8Array, alb:Float32Array*3} in light cells; `min` its corner in blocks. */
export function bake(grid, min, sky, torches) {
  const { w, h, d, solid, alb } = grid, wd = w * d, N = w * h * d, out = new Float32Array(N * 4), sunny = new Float32Array(N);
  const march = (x, y, z, D, max) => { // walks from a cell's middle; the index of the solid cell it meets, or -1
    let px = x + .5, py = y + .5, pz = z + .5;
    for (let k = 0; k < max; k++) {
      px += D[0]; py += D[1]; pz += D[2];
      if (px < 0 || pz < 0 || py < 0 || px >= w || pz >= d || py >= h) return -1;
      const i = (px | 0) + w * ((pz | 0) + d * (py | 0)); if (solid[i]) { march.prev = i; return i; }
    }
    return -1;
  };
  const S = sky.sunDir;
  for (let i = 0; i < N; i++) if (!solid[i]) { const x = i % w, z = ((i / w) | 0) % d, y = (i / wd) | 0; sunny[i] = march(x, y, z, S, 90) < 0 ? 1 : 0; }
  const near = (i, D) => i - Math.sign(Math.round(D[0])) - w * Math.sign(Math.round(D[2])) - wd * Math.sign(Math.round(D[1]));
  for (let y = 0; y < h; y++) for (let z = 0; z < d; z++) for (let x = 0; x < w; x++) {
    const i = x + w * (z + d * y); if (solid[i]) continue;
    let r = 0, g = 0, b = 0;
    for (const D of RAYS) {
      const hit = march(x, y, z, D, 26);
      if (hit < 0) {
        const t = Math.max(0, D[1]), k = D[1] < -.05 ? sky.ground : null;
        for (let c = 0; c < 3; c++) { const L = k ? k[c] * .8 : sky.skySide[c] * (1 - t) + sky.skyUp[c] * t; if (c === 0) r += L; else if (c === 1) g += L; else b += L; }
      } else {
        const j = near(hit, D), sun = j >= 0 && j < N && !solid[j] ? sunny[j] : 0, up = .35 + .65 * Math.max(0, S[1]);
        for (let c = 0; c < 3; c++) { const L = alb[hit * 3 + c] * (sun * sky.sunCol[c] * up * .55 + sky.skyUp[c] * .22); if (c === 0) r += L; else if (c === 1) g += L; else b += L; }
      }
    }
    const k = 1 / RAYS.length; out[i * 4] = r * k; out[i * 4 + 1] = g * k; out[i * 4 + 2] = b * k;
    if (torches.length) {
      let F = 0, V = 0; const wx = min[0] + (x + .5) / Q, wy = min[1] + (y + .5) / Q, wz = min[2] + (z + .5) / Q;
      for (const t of torches) {
        const dx = t[0] - wx, dy = t[1] - wy, dz = t[2] - wz, r2 = dx * dx + dy * dy + dz * dz; if (r2 > t[3] * t[3]) continue;
        let f = 1 - r2 / (t[3] * t[3]); f = f * f / (.25 + r2 * .55); F += f;
        const len = Math.sqrt(r2) * Q, n = Math.max(1, Math.ceil(len)); let ok = 1;
        for (let k = 1; k < n - 1; k++) { const a = k / n, q = ((x + .5 + dx * Q * a) | 0) + w * (((z + .5 + dz * Q * a) | 0) + d * ((y + .5 + dy * Q * a) | 0)); if (solid[q]) { ok = 0; break; } }
        V += f * ok;
      }
      out[i * 4 + 3] = F > 0 ? V / F : 0;
    }
  }
  // cells inside things take the light of their free neighbours, so that faces do not sample black
  for (let i = 0; i < N; i++) if (solid[i]) {
    const x = i % w, z = ((i / w) | 0) % d, y = (i / wd) | 0; let n = 0, s = [0, 0, 0, 0];
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) { const X = x + a, Y = y + b, Z = z + c; if (X < 0 || Y < 0 || Z < 0 || X >= w || Y >= h || Z >= d) continue; const j = X + w * (Z + d * Y); if (solid[j]) continue; n++; for (let q = 0; q < 4; q++) s[q] += out[j * 4 + q]; }
    if (n) for (let q = 0; q < 4; q++) out[i * 4 + q] = s[q] / n;
  }
  return { w, h, d, out };
}

const LIN = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2.2);
/** A model on the light's own coarse grid: what stands in the way, and in what colour. */
export function gridOf(v) {
  const w = Math.ceil(v.w / Q), h = Math.ceil(v.h / Q), d = Math.ceil(v.d / Q), solid = new Uint8Array(w * h * d), alb = new Float32Array(w * h * d * 3), cnt = new Uint16Array(w * h * d);
  for (let y = 0, i = 0; y < v.h; y++) for (let z = 0; z < v.d; z++) for (let x = 0; x < v.w; x++, i++) {
    const c = v.c[i]; if (!c) continue;
    const j = (x >> 2) + w * ((z >> 2) + d * (y >> 2)); cnt[j]++;
    alb[j * 3] += LIN[c >> 16 & 255]; alb[j * 3 + 1] += LIN[c >> 8 & 255]; alb[j * 3 + 2] += LIN[c & 255];
  }
  for (let j = 0; j < cnt.length; j++) if (cnt[j]) { solid[j] = cnt[j] > 26 ? 1 : 0; for (let k = 0; k < 3; k++) alb[j * 3 + k] /= cnt[j]; }
  return { w, h, d, solid, alb };
}
