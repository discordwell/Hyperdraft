// Until a ship is painted: a stand-in with its own outline, put together from pieces of the painted ships and from drawn layers, blown up round or flat, and lit like the paintings.
// A layer: { on: shapes, off: shapes cut out of it, ramp, thick (how high at the most, in pixels), light, plates (their size), tint, glow, soft }.
const TAU = Math.PI * 2;
const poly = (...p) => `stroke none fill white polygon ${p.map(([x, y]) => `${x},${y}`).join(' ')} `;
export const ball = (x, y, rx, ry = rx) => `stroke none fill white ellipse ${x},${y} ${rx},${ry} 0,360 `;
const line = (w, ...p) => `stroke white stroke-width ${w} stroke-linecap round stroke-linejoin round fill none polyline ${p.map(([x, y]) => `${x},${y}`).join(' ')} `;
const path = (d) => `stroke none fill white path '${d}' `;
const curve = (p, t) => { const n = p.length - 1, i = Math.min(n - 1, Math.floor(t * n)), f = t * n - i, g = (k) => p[Math.max(0, Math.min(n, k))]; return [0, 1].map((k) => { const [a, b, c, d] = [g(i - 1)[k], g(i)[k], g(i + 1)[k], g(i + 2)[k]]; return 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3); }); };
/** A limb through these points, as thick as `r` says at each share of its way. */
const limb = (r, ...p) => { let s = ''; for (let i = 0; i <= 90; i++) { const [x, y] = curve(p, i / 90); s += ball(x.toFixed(1), y.toFixed(1), Math.max(0.8, r(i / 90)).toFixed(1)); } return s; };
const taper = (a, b, by = 1) => (t) => a + (b - a) * t ** by;
const round = (n, f, from = 0) => Array.from({ length: n }, (_, i) => f(from + (i / n) * TAU, i));

/** `skin`: a painted piece of her, { w, h, l }: its light over the light round it, which the stand-ins' flesh is made of. */
export function forge({ im, inflate, blur, RAMP, noise, smooth, clamp, skin }) {
  const mask = (w, h, on) => { const b = im(['-size', `${w}x${h}`, 'xc:black', '-draw', on, '-colorspace', 'Gray', '-depth', '8', 'gray:-']); return Float32Array.from(b, (x) => x / 255); };
  /** Lays the layers on a picture, the first at the bottom. */
  return (p, layers) => {
    const { w, h, d } = p;
    layers.forEach(({ on, off, ramp = 'steel', thick = 26, light = 1, plates = 0, tint = [1, 1, 1], glow, soft = 0, rough = 1 }, n) => {
      let m = mask(w, h, on); if (off) { const o = mask(w, h, off); m = m.map((x, i) => x * (1 - o[i])); } if (soft) m = blur(m, w, h, soft);
      const up = blur(inflate(m.map((x) => (x > 0.5 ? 1 : 0)), w, h), w, h, 1.2), Z = up.map((z) => thick * (1 - Math.exp((-z * 1.5) / thick))), shade = blur(m, w, h, 7), R = RAMP[ramp];
      // What lies under it is darker beside it.
      if (n > 0 || d.some((x, i) => (i & 3) === 3 && x > 0)) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, s = shade[Math.max(0, y - 7) * w + Math.max(0, x - 4)] * 0.75; if (s > 0.01) for (let k = 0; k < 3; k++) d[i * 4 + k] *= 1 - s; }
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x, a = m[i]; if (a <= 0) continue;
        const gx = (Z[y * w + Math.min(w - 1, x + 1)] - Z[y * w + Math.max(0, x - 1)]) / 2, gy = (Z[Math.min(h - 1, y + 1) * w + x] - Z[Math.max(0, y - 1) * w + x]) / 2, grit = noise(x / 5 + n * 9, y / 5) - 0.5, big = noise(x / 46 + n * 5, y / 38) - 0.5, l = Math.hypot(gx, gy, 1);
        const nx = -gx / l + grit * 0.12 * rough, ny = gy / l + (noise(x / 4, y / 11 + n * 7) - 0.5) * 0.14 * rough, nz = 1 / l, dif = Math.max(0, nx * -0.42 + ny * 0.68 + nz * 0.6), spec = Math.max(0, nx * -0.25 + ny * 0.42 + nz * 0.87) ** (ramp === 'steel' ? 26 : 14) * (rough > 1.9 ? 0 : 1);
        let v = (0.10 + 0.40 * dif + (ramp === 'steel' ? 0.42 : 0.22) * spec + (ramp === 'steel' ? 0.05 : 0.24)) * light * (1 + big * 0.5 * rough) + grit * 0.06 * rough;
        // Flesh has the painted arm's own sinew in it, running along her.
        if (ramp === 'flesh' && skin) { const su = Math.abs(((y * 1.3 + n * 97 + big * 30) % (2 * skin.w)) - skin.w + 0.5) | 0, sv = Math.abs(((x * 0.8 + n * 41 + big * 26) % (2 * skin.h)) - skin.h + 0.5) | 0; v = v * 0.80 * skin.l[Math.round(skin.h * (0.24 + 0.52 * clamp(sv / skin.h))) * skin.w + Math.min(skin.w - 1, su)] ** 1.15 + 0.01; }
        if (plates) { const s = plates * 1.7, row = Math.floor((y + 6 * big) / (s * 0.62)), px = (((x + (row % 2) * s * 0.5) % s) + s) % s, py = (((y + 6 * big) % (s * 0.62)) + s * 0.62) % (s * 0.62), e = Math.min(px, py); v *= 0.86 + 0.28 * noise(row * 7.3 + n, Math.floor((x + (row % 2) * s * 0.5) / s) * 3.7); if (e < 1.5) v *= 0.55; else if (e < 3) v += 0.08; if (Math.hypot(px - 7, py - 7) < 1.7) v += 0.22; }
        if (ramp !== 'flesh') v -= 0.10 * rough * smooth(0.62, 0.9, noise(x / 3.5 + n * 11, y / 60)); const q = clamp(v) * 3.999, j = Math.floor(q), f = q - j;
        for (let k = 0; k < 3; k++) { let c = (R[j][k] * (1 - f) + R[j + 1][k] * f) * tint[k]; if (glow) c = Math.max(c, glow[k] * (0.45 + 0.55 * nz) * (0.8 + 0.4 * noise(x / 9, y / 9))); const b = d[i * 4 + 3] / 255, t = b <= 0 ? 1 : a; d[i * 4 + k] = d[i * 4 + k] * (1 - t) + c * t; }
        d[i * 4 + 3] = 255 * (a + d[i * 4 + 3] / 255 - (a * d[i * 4 + 3]) / 255);
      }
    });
    return p;
  };
}

/** Pieces of the painted ships: which one, and the outline to cut it with, both ways in shares of that ship's width. */
export const PIECES = {
  tug: ['tagalong', [0.12, 0.38], [0.45, 0.385], [0.7, 0.36], [1, 0.44], [1, 0.56], [0.30, 0.72], [0.2, 0.68]],
  board: ['bailiff', [0.757, 0], [1, 0.08], [1, 0.205], [0.80, 0.135]],
  boat: ['bailiff', [0, 0.5], [0.1, 0.23], [0.2, 0.22], [0.33, 0.42], [0.33, 0.55], [0.2, 0.65], [0.02, 0.68]],
  kiosk: ['usualChannels', [0.665, 0.26], [0.84, 0.26], [0.84, 0.40], [0.665, 0.40]],
  manta: ['greaser'],
};
/** The Orders' ships that nobody has painted yet, put together from pieces of the painted ones on a square of 640: a piece is [name, x, y of its middle, how wide, turn, mirrored], the rest is drawn.
 * `gun`: where it fires from, when that isn't the point of its bow. `pale`: how white it is. */
export const KITS = {
  pigeon: { parts: [['manta', 0.5, 0.5, 0.9, 0.25, -1]] },
  clerk: { parts: [['kiosk', 0.5, 0.42, 0.78], ['tug', 0.5, 0.74, 0.86]], gun: [0.45, 0.45] },
  porter: { parts: [['board', 0.58, 0.24, 0.62, 0.05], { on: line(20, [330, 230], [300, 420]), thick: 9, light: 1.3 }, ['boat', 0.40, 0.64, 0.50]] },
};
