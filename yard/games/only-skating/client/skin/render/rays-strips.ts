// The rays themselves (rays.ts), run by each of its workers: takes the next strip of the picture until none is left. It knows
// no scene, only triangles, and does not load three.

import { parentPort, workerData } from "node:worker_threads";
import type { Lamp, Picture, Three, Work } from "./rays.ts";

const LINEAR = Float32Array.from({ length: 256 }, (_, i) => { const c = i / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; });
const display = (c: number): number => c <= .0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - .055;
const rgb = (c: number, k: number): Three => [LINEAR[c >> 16]! * k, LINEAR[c >> 8 & 255]! * k, LINEAR[c & 255]! * k];

function strips(w: Work): void {
  const { at, up, uv, on, box, link, surfaces, view, light, size: [W, H], rays, next, out } = w;
  let seed = 1;
  const chance = (): number => { seed = seed + 0x6d2b79f5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const stack = new Int32Array(96), found = { t: 0, k: -1, u: 0, v: 0 };
  /** The nearest triangle a ray meets before `most` (`any`: whichever, for a shadow). `front`: one that turns its back is looked through. */
  const meets = (ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, most: number, any: boolean, front: boolean): boolean => {
    const ix = 1 / dx, iy = 1 / dy, iz = 1 / dz; let top = 0, far = most; found.k = -1; stack[top++] = 0;
    while (top > 0) {
      const b = stack[--top]!, q = b * 6;
      const x0 = (box[q]! - ox) * ix, x1 = (box[q + 3]! - ox) * ix, y0 = (box[q + 1]! - oy) * iy, y1 = (box[q + 4]! - oy) * iy, z0 = (box[q + 2]! - oz) * iz, z1 = (box[q + 5]! - oz) * iz;
      if (Math.max(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1), 0) > Math.min(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1), far)) continue;
      const first = link[b * 2]!, n = link[b * 2 + 1]!;
      if (n === 0) {
        // The half nearer to the ray's start is looked into first.
        const r = first * 6, l = q + 6, a = (box[l]! + box[l + 3]! - box[r]! - box[r + 3]!) * dx + (box[l + 1]! + box[l + 4]! - box[r + 1]! - box[r + 4]!) * dy + (box[l + 2]! + box[l + 5]! - box[r + 2]! - box[r + 5]!) * dz;
        if (a < 0) { stack[top++] = first; stack[top++] = b + 1; } else { stack[top++] = b + 1; stack[top++] = first; }
        continue;
      }
      for (let k = first; k < first + n; k++) {
        const p = k * 9, ax = at[p]!, ay = at[p + 1]!, az = at[p + 2]!, ex = at[p + 3]! - ax, ey = at[p + 4]! - ay, ez = at[p + 5]! - az, fx = at[p + 6]! - ax, fy = at[p + 7]! - ay, fz = at[p + 8]! - az;
        const px = dy * fz - dz * fy, py = dz * fx - dx * fz, pz = dx * fy - dy * fx, det = ex * px + ey * py + ez * pz;
        if (front ? det < 1e-12 : Math.abs(det) < 1e-12) continue;
        const inv = 1 / det, tx = ox - ax, ty = oy - ay, tz = oz - az, u = (tx * px + ty * py + tz * pz) * inv; if (u < 0 || u > 1) continue;
        const qx = ty * ez - tz * ey, qy = tz * ex - tx * ez, qz = tx * ey - ty * ex, v = (dx * qx + dy * qy + dz * qz) * inv; if (v < 0 || u + v > 1) continue;
        const t = (fx * qx + fy * qy + fz * qz) * inv; if (t < 1e-5 || t >= far) continue;
        far = t; found.t = t; found.k = k; found.u = u; found.v = v; if (any) return true;
      }
    }
    return found.k >= 0;
  };
  const texel = new Float32Array(3);
  const look = (p: Picture, u: number, v: number, linear: boolean): void => {
    const x = Math.max(0, Math.min(p.wide - 1.001, u * p.wide - .5)), y = Math.max(0, Math.min(p.high - 1.001, v * p.high - .5)), i = Math.floor(x), j = Math.floor(y), s = x - i, t = y - j, a = (j * p.wide + i) * 3, b = a + p.wide * 3;
    for (let c = 0; c < 3; c++) { const f = (q: number): number => linear ? p.px[q + c]! / 255 : LINEAR[p.px[q + c]!]!; texel[c] = (f(a) * (1 - s) + f(a + 3) * s) * (1 - t) + (f(b) * (1 - s) + f(b + 3) * s) * t; }
  };
  const lampOf = (l: Lamp) => { const d = Math.hypot(...l.from); return { to: l.from.map((v) => v / d) as unknown as Three, rgb: rgb(l.color, l.power / Math.PI), broad: l.broad }; };
  const key = lampOf(light.key), lamps = [key, ...light.edges.map(lampOf)], above = rgb(light.sky.above, light.sky.power / Math.PI), below = rgb(light.sky.below, light.sky.power / Math.PI);
  const windows = light.windows.map((n) => { const d = Math.hypot(...n.from), z = n.from.map((v) => v / d) as unknown as Three, r = Math.hypot(z[0], z[2]), x: Three = [z[2] / r, 0, -z[0] / r], y: Three = [z[1] * x[2], z[2] * x[0] - z[0] * x[2], -z[1] * x[0]]; return { z, x, y, wide: n.wide / 2 / d, high: n.high / 2 / d, rgb: rgb(n.color, n.power) }; });
  const sky = new Float32Array(3);
  const skyAt = (x: number, y: number, z: number): void => {
    const s = y * .5 + .5; for (let c = 0; c < 3; c++) sky[c] = below[c]! + (above[c]! - below[c]!) * s;
    for (const n of windows) { const f = x * n.z[0] + y * n.z[1] + z * n.z[2]; if (f > 0 && Math.abs(x * n.x[0] + z * n.x[2]) < n.wide * f && Math.abs(x * n.y[0] + y * n.y[1] + z * n.y[2]) < n.high * f) for (let c = 0; c < 3; c++) sky[c]! += n.rgb[c]!; }
  };
  /** A lamp's direction, from somewhere in its breadth. */
  const aim = new Float64Array(3);
  const toward = (l: { to: Three; broad: number }): void => { const a = chance() * 6.2831853, r = Math.sqrt(chance()) * l.broad, [x, y, z] = l.to, h = Math.hypot(x, z) || 1, c = Math.cos(a) * r, s = Math.sin(a) * r; aim[0] = x + z / h * c - x * y / h * s; aim[1] = y + h * s; aim[2] = z - x / h * c - z * y / h * s; const d = Math.hypot(aim[0], aim[1], aim[2]); aim[0] /= d; aim[1] /= d; aim[2] /= d; };
  /** A direction off a surface, likelier the straighter up from it. */
  const scatter = (x: number, y: number, z: number): void => { const a = chance() * 6.2831853, h = 2 * chance() - 1, r = Math.sqrt(1 - h * h); aim[0] = x + Math.cos(a) * r; aim[1] = y + Math.sin(a) * r; aim[2] = z + h; const d = Math.hypot(aim[0], aim[1], aim[2]) || 1; aim[0] /= d; aim[1] /= d; aim[2] /= d; };

  /** What the ray that has just met `found` brings back. Once more from what it meets, and there it ends. */
  const shine = (ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, last: boolean): Three => {
    const { t, k, u, v } = found, p = k * 9, q = k * 6, s = surfaces[on[k]!]!, a = 1 - u - v, x = ox + dx * t, y = oy + dy * t, z = oz + dz * t;
    const ex = at[p + 3]! - at[p]!, ey = at[p + 4]! - at[p + 1]!, ez = at[p + 5]! - at[p + 2]!, fx = at[p + 6]! - at[p]!, fy = at[p + 7]! - at[p + 1]!, fz = at[p + 8]! - at[p + 2]!;
    let gx = ey * fz - ez * fy, gy = ez * fx - ex * fz, gz = ex * fy - ey * fx; const gl = (Math.hypot(gx, gy, gz) || 1) * (gx * dx + gy * dy + gz * dz > 0 ? -1 : 1); gx /= gl; gy /= gl; gz /= gl;
    let nx = up[p]! * a + up[p + 3]! * u + up[p + 6]! * v, ny = up[p + 1]! * a + up[p + 4]! * u + up[p + 7]! * v, nz = up[p + 2]! * a + up[p + 5]! * u + up[p + 8]! * v, nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
    // Where cloth folds over itself its light would fall from behind: there it is turned to the side that is seen.
    const turned = nx * gx + ny * gy + nz * gz; if (turned < 0) { nx -= 2 * turned * gx; ny -= 2 * turned * gy; nz -= 2 * turned * gz; }
    const U = uv[q]! * a + uv[q + 2]! * u + uv[q + 4]! * v, V = uv[q + 1]! * a + uv[q + 3]! * u + uv[q + 5]! * v;
    look(s.color, U, V, false); const r = texel[0]!, g = texel[1]!, b = texel[2]!;
    look(s.orm, U, V, true); const hollow = texel[0]!, rough = Math.max(.12, texel[1]!), metal = texel[2]!;
    look(s.glow, U, V, false); const back: [number, number, number] = [texel[0]! * s.glows, texel[1]! * s.glows, texel[2]! * s.glows];
    if (!last) {
      look(s.bumps, U, V, true);
      const du = uv[q + 2]! - uv[q]!, dv = uv[q + 3]! - uv[q + 1]!, eu = uv[q + 4]! - uv[q]!, ev = uv[q + 5]! - uv[q + 1]!, det = du * ev - eu * dv, sign = det < 0 ? -1 : 1;
      let tx = (ex * ev - fx * dv) * sign, ty = (ey * ev - fy * dv) * sign, tz = (ez * ev - fz * dv) * sign, bx = (fx * du - ex * eu) * sign, by = (fy * du - ey * eu) * sign, bz = (fz * du - ez * eu) * sign; const tl = Math.hypot(tx, ty, tz), bl = Math.hypot(bx, by, bz);
      if (tl > 1e-12 && bl > 1e-12) { const i = (texel[0]! * 2 - 1) / tl, j = -(texel[1]! * 2 - 1) / bl, h = texel[2]! * 2 - 1; tx = nx * h + tx * i + bx * j; ty = ny * h + ty * i + by * j; tz = nz * h + tz * i + bz * j; nl = Math.hypot(tx, ty, tz) || 1; nx = tx / nl; ny = ty / nl; nz = tz / nl; }
    }
    const sx = x + gx * 6e-4, sy = y + gy * 6e-4, sz = z + gz * 6e-4, matt = 1 - metal, f0 = .04 * s.gloss, wet = rough * rough, w2 = wet * wet, facing = Math.max(.02, -(nx * dx + ny * dy + nz * dz));
    for (const l of last ? [key] : lamps) {
      toward(l); const lx = aim[0]!, ly = aim[1]!, lz = aim[2]!, c = nx * lx + ny * ly + nz * lz; if (c <= 0 || gx * lx + gy * ly + gz * lz <= 0 || meets(sx, sy, sz, lx, ly, lz, 30, true, false)) continue;
      let hx = lx - dx, hy = ly - dy, hz = lz - dz; const hl = Math.hypot(hx, hy, hz) || 1; hx /= hl; hy /= hl; hz /= hl;
      const nh = Math.max(0, nx * hx + ny * hy + nz * hz), vh = Math.max(0, -(dx * hx + dy * hy + dz * hz)), d = w2 / (nh * nh * (w2 - 1) + 1) ** 2, G = .5 / (c * Math.sqrt(facing * facing * (1 - w2) + w2) + facing * Math.sqrt(c * c * (1 - w2) + w2)), F = (1 - vh) ** 5, shin = last ? 0 : d * G;
      back[0] += l.rgb[0] * c * (r * matt + shin * ((f0 * matt + r * metal) * (1 - F) + F * (s.gloss * matt + metal)));
      back[1] += l.rgb[1] * c * (g * matt + shin * ((f0 * matt + g * metal) * (1 - F) + F * (s.gloss * matt + metal)));
      back[2] += l.rgb[2] * c * (b * matt + shin * ((f0 * matt + b * metal) * (1 - F) + F * (s.gloss * matt + metal)));
    }
    if (last) { skyAt(nx, ny, nz); for (const [c, own] of [r, g, b].entries()) back[c]! += own * sky[c]! * .5 * hollow; return back; }
    const round = .35 + .65 * hollow;
    scatter(nx, ny, nz);
    { const rx = aim[0]!, ry = aim[1]!, rz = aim[2]!; let from: ArrayLike<number> = sky; if (meets(sx, sy, sz, rx, ry, rz, 30, false, false)) from = shine(sx, sy, sz, rx, ry, rz, true); else skyAt(rx, ry, rz); back[0] += r * matt * round * from[0]!; back[1] += g * matt * round * from[1]!; back[2] += b * matt * round * from[2]!; }
    if (metal > .15) {
      const c = 2 * (nx * dx + ny * dy + nz * dz), e = () => (chance() + chance() - 1) * wet * 1.6; let rx = dx - c * nx + e(), ry = dy - c * ny + e(), rz = dz - c * nz + e(); const l = Math.hypot(rx, ry, rz); rx /= l; ry /= l; rz /= l;
      if (rx * gx + ry * gy + rz * gz > 0) { let from: ArrayLike<number> = sky; if (meets(sx, sy, sz, rx, ry, rz, 30, false, false)) from = shine(sx, sy, sz, rx, ry, rz, true); else skyAt(rx, ry, rz); back[0] += r * metal * round * from[0]!; back[1] += g * metal * round * from[1]!; back[2] += b * metal * round * from[2]!; }
    }
    return back;
  };

  const down = view.down * Math.PI / 180, [mx, my, mz] = view.middle, ox = mx, oy = my + Math.sin(down) * view.far, oz = mz + Math.cos(down) * view.far;
  /** How much of the light that would fall on a point of the ground does not. */
  const dark = (x: number, z: number): number => { toward(key); const lamp = meets(x, 2e-4, z, aim[0]!, aim[1]!, aim[2]!, 30, true, false) ? 1 : 0; scatter(0, 1, 0); return lamp * .55 + (meets(x, 2e-4, z, aim[0]!, Math.abs(aim[1]!), aim[2]!, .9, true, false) ? .45 : 0); };
  const smooth = (v: number): number => { const s = Math.min(1, Math.max(0, v)); return s * s * (3 - 2 * s); };
  for (let row = Atomics.add(next, 0, 1); row < H; row = Atomics.add(next, 0, 1)) for (let col = 0; col < W; col++) {
    seed = Math.imul(row * W + col + 1, 0x9e3779b1);
    let R = 0, G = 0, B = 0, A = 0, S = 0;
    const grid = Math.floor(Math.sqrt(rays)), many = grid * grid;
    for (let i = 0; i < many; i++) {
      const px = (col + (i % grid + chance()) / grid) / W - .5, py = .5 - (row + (Math.floor(i / grid) + chance()) / grid) / H, vx = px * view.wide, vy = py * view.high;
      let dx = vx, dy = vy * Math.cos(down) - Math.sin(down) * view.far, dz = -vy * Math.sin(down) - Math.cos(down) * view.far; const dl = Math.hypot(dx, dy, dz); dx /= dl; dy /= dl; dz /= dl;
      if (meets(ox, oy, oz, dx, dy, dz, 60, false, true)) {
        const c = shine(ox, oy, oz, dx, dy, dz, false); let r = c[0] * light.exposure, g = c[1] * light.exposure, b = c[2] * light.exposure;
        // Bright light bends over and keeps its colour (Khronos' neutral tones, as the stage has them).
        const low = Math.min(r, g, b), off = low < .08 ? low - 6.25 * low * low : .04; r -= off; g -= off; b -= off;
        const peak = Math.max(r, g, b);
        if (peak > .76) { const to = 1 - .24 * .24 / (peak - .52), k = to / peak, m = 1 - 1 / (.15 * (peak - to) + 1); r = r * k * (1 - m) + to * m; g = g * k * (1 - m) + to * m; b = b * k * (1 - m) + to * m; }
        R += display(r); G += display(g); B += display(b); A++;
      } else if (light.shade > 0 && dy < 0) {
        const t = -oy / dy, x = ox + dx * t, z = oz + dz * t;
        // It ends before the picture does.
        const share = light.shade * smooth((.5 - Math.abs(px)) / .09) * smooth((py + .5) / .05) * smooth((z + 2.4) / 1);
        if (share > 0) S += dark(x, z) * share;
      }
    }
    const o = (row * W + col) * 5;
    out[o] = R / many; out[o + 1] = G / many; out[o + 2] = B / many; out[o + 3] = A / many; out[o + 4] = S / many;
  }
}
strips(workerData as Work);
parentPort!.postMessage(null);
