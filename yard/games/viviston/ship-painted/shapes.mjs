// Dark shapes for the ships nobody has painted yet: one form for each people, in three sizes, black, with a rim of sun from the upper left and one line of its people's light.
// Each is made of simple bodies whose distance is known, and looked at along straight rays, so that its shape in the light is a true one.
import { smooth, tiles } from './pix.mjs';

const v = (a, b, f) => [f(a[0], b[0]), f(a[1], b[1]), f(a[2], b[2])], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a) => a.map((x) => x / Math.hypot(...a)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** How it lies before us: forward, up and to its side, each as right, up and towards us. The bow is at the lower left. */
const lies = (fore, up) => { const FORE = unit(fore), d = dot(up, FORE), UP = unit(v(up, FORE, (a, b) => a - b * d)); return { FORE, UP, SIDE: cross(FORE, UP) }; };
const VIEW = lies([-0.80, -0.37, 0.47], [-0.12, 0.90, 0.42]), /** Absolute is a wall before the sky. */ WALL = lies([-1, -0.055, 0.10], [-0.02, 0.965, 0.26]);

/** A block: its middle and half its size, forward, up, sideways. A spar: from, to, how thick at each end, and how flat. */
const block = (x, y, z, a, b, c) => ({ far: (p) => { const q = [Math.abs(p[0] - x) - a, Math.abs(p[1] - y) - b, Math.abs(p[2] - z) - c]; return Math.hypot(Math.max(q[0], 0), Math.max(q[1], 0), Math.max(q[2], 0)) + Math.min(Math.max(...q), 0); } });
const spar = (from, to, r0, r1, flat = 1) => { const d = v(to, from, (a, b) => a - b), l = dot(d, d); return { far: (p) => { const w = v(p, from, (a, b) => a - b), t = Math.max(0, Math.min(1, dot(w, d) / l)), y = (w[1] - d[1] * t) * flat; return (Math.hypot(w[0] - d[0] * t, y, w[2] - d[2] * t) - (r0 + (r1 - r0) * t)) / Math.max(1, flat * 0.75); } }; };
/** A blade that stands out of the keel and is swept back: where it begins, to which side (or up), how far out, half how broad, how far back and up its end lies, half how thick. */
const vane = (x, y, side, out, broad, back, up, thick, dorsal = false) => ({ far: (p) => { const z = dorsal ? p[1] - y : p[2] * side, h = dorsal ? p[2] : p[1] - y, t = Math.max(0, Math.min(1, z / out)), q = [Math.abs(p[0] - x - back * t) - broad * (1 - 0.78 * t), dorsal ? Math.abs(h) - thick * (1 - 0.6 * t) : Math.abs(h - up * t) - thick * (1 - 0.6 * t), Math.max(-z, z - out)]; return (Math.hypot(Math.max(q[0], 0), Math.max(q[1], 0), Math.max(q[2], 0)) + Math.min(Math.max(...q), 0)) * 0.62; } });
const pairs = (n, f) => Array.from({ length: n }, (_, i) => [1, -1].flatMap((s) => f(i, n > 1 ? i / (n - 1) : 0, s))).flat();

/** The Court: a stepped wall, square and heavy, buttressed like a dam. The Bitaxi: a long keel, with broad spars swept back from it. `line`: where the one line of light runs. */
const FORMS = {
  court: (n) => {
    if (n === 3) {
      const gates = Array.from({ length: 23 }, (_, i) => block(-1.10 + i * 0.10, -0.02, -0.29, 0.022, 0.115, 0.022)), all = [block(0, 0, 0, 1.24, 0.17, 0.28), block(0, -0.185, 0, 1.27, 0.03, 0.36), block(0, 0.125, 0, 1.25, 0.018, 0.325), ...gates];
      for (const [x, y, a, b] of [[-0.05, 0.215, 1.06, 0.050], [-0.12, 0.310, 0.84, 0.050], [-0.18, 0.405, 0.60, 0.050], [-0.22, 0.500, 0.36, 0.050], [-0.22, 0.61, 0.15, 0.075], [0.98, 0.25, 0.075, 0.11], [0.74, 0.32, 0.045, 0.09], [-1.12, 0.22, 0.06, 0.08]]) all.push(block(x, y, 0, a, b, 0.25 - y * 0.24));
      return { all, line: (p) => Math.abs(p[1] - 0.158) < 0.0046 && p[2] < -0.2 };
    }
    const long = [0.86, 1.02][n - 1], steps = [3, 4][n - 1], ribs = [5, 8][n - 1], wide = 0.30, all = [block(0, 0, 0, long, 0.20, wide), block(0, -0.21, 0, long + 0.05, 0.035, wide + 0.05), block(long - 0.03, 0.03, 0, 0.07, 0.28, wide + 0.05)];
    for (let i = 1; i < steps; i++) { const k = 1 - i / (steps + 0.4); all.push(block(-0.10 * i * (1 - 0.06 * n), 0.20 + 0.115 * (i - 0.5), 0, long * k * 0.96, 0.0585, wide * (0.30 + 0.62 * k))); }
    all.push(...pairs(ribs, (_, t, s) => [block(-long + 0.10 + t * (2 * long - 0.32), -0.02, s * wide, 0.030, 0.185, 0.045)]));
    return { all, line: (p) => Math.abs(p[1] - 0.085) < 0.0085 && p[0] > -long + 0.02 };
  },
  bitaxi: (n) => {
    const many = [2, 4, 7][n - 1], span = [0.60, 0.62, 0.66][n - 1], thick = [0.115, 0.135, 0.165][n - 1], broad = [0.21, 0.145, 0.105][n - 1], all = [spar([1.32, -0.07, 0], [0.30, 0, 0], 0.012, thick), spar([0.30, 0, 0], [-1.05, 0.07, 0], thick, thick * 0.5), vane(0.05, 0.02, 0, 0.50, 0.16, -0.42, 0.30, 0.020, true)];
    all.push(...pairs(many, (_, t, s) => [vane(0.34 - 1.00 * t, 0.02, s, span * (0.66 + 0.42 * Math.sin(Math.PI * (0.15 + 0.75 * t))), broad, -0.62 + 0.10 * t, 0.12, 0.022)]));
    return { all, line: (p) => p[0] < 0.70 && p[0] > -0.98 && Math.abs(p[1] - 0.004 + (p[0] - 0.30) * 0.052) < 0.0075 && Math.hypot(p[1], p[2]) < thick * 1.04 };
  },
};
const LIGHT = { court: [216, 207, 162], bitaxi: [95, 191, 138] };

/** The picture of one, trimmed, and its relief. */
export function shape(people, n) {
  const { FORE, UP, SIDE } = people === 'court' && n === 3 ? WALL : VIEW, { all, line } = FORMS[people](n), many = n === 3 ? 1400 : 940, over = 2, W = many * over, H = Math.round(W * 0.62), scale = 2.62 / W, N = W * H, hit = new Uint8Array(N), nor = new Float32Array(N * 3), deep = new Float32Array(N), lamp = new Uint8Array(N);
  // First in squares: what a square cannot meet is not asked about in it, and most of the sky meets nothing.
  const SQ = 16, reach = SQ * scale * 0.72, STEP = 0.05, place = (a, b, z) => { const c = [a, b, z]; return [dot(c, FORE), dot(c, UP), dot(c, SIDE)]; }; let near = all;
  const far = (p) => { let d = 9; for (const b of near) { const e = b.far(p); if (e < d) d = e; } return d; };
  for (let ty = 0; ty < H; ty += SQ) for (let tx = 0; tx < W; tx += SQ) {
    const ca = (tx + SQ / 2 - W / 2) * scale, cb = (H / 2 - ty - SQ / 2) * scale, line1 = []; for (let z = 1.8; z > -1.8; z -= STEP) line1.push(place(ca, cb, z));
    let first = line1.length; near = all.filter((b) => { const k = line1.findIndex((p) => b.far(p) < reach + STEP * 0.5); if (k >= 0) first = Math.min(first, k); return k >= 0; }); if (near.length === 0) continue; const from = 1.8 - (first - 1.5) * STEP;
  for (let y = ty; y < Math.min(H, ty + SQ); y++) for (let x = tx; x < Math.min(W, tx + SQ); x++) {
    const a = (x - W / 2) * scale, b = (H / 2 - y) * scale; let z = from, d = 9; const at = () => place(a, b, z);
    for (let k = 0; k < 160 && z > -1.8; k++) { d = far(at()); if (d < scale * 0.35) break; z -= Math.max(d * 0.95, scale * 0.3); }
    if (d >= scale * 0.35) continue; const i = y * W + x, p = at(), e = scale * 0.9; hit[i] = 1; deep[i] = z; lamp[i] = line(p) ? 1 : 0;
    const g = unit([far([p[0] + e, p[1], p[2]]) - far([p[0] - e, p[1], p[2]]), far([p[0], p[1] + e, p[2]]) - far([p[0], p[1] - e, p[2]]), far([p[0], p[1], p[2] + e]) - far([p[0], p[1], p[2] - e])].map((q) => q || 1e-9));
    for (let c = 0; c < 3; c++) nor[i * 3 + c] = FORE[c] * g[0] + UP[c] * g[1] + SIDE[c] * g[2];
  }}
  // The rim: where, a little further towards the sun, there is nothing, or something much further back.
  const rgb = new Float32Array(N * 4), SUN = unit([-0.58, 0.62, 0.53]), rim = over * (n === 3 ? 2.6 : 2.0), stepX = Math.round(-0.66 * rim), stepY = Math.round(-0.75 * rim);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x; if (hit[i] === 0) continue; const j = Math.max(0, y + stepY) * W + Math.max(0, x + stepX), open = hit[j] === 0 ? 1 : smooth(0.03, 0.10, deep[i] - deep[j]) * 0.42, q = [nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]], sun = Math.max(0, dot(q, SUN)), low = Math.max(0, -q[1]) * (1 - q[2]);
    const c = lamp[i] ? LIGHT[people] : [13 + 17 * sun ** 2 + 5 * low + 150 * open, 15 + 18 * sun ** 2 + 9 * low + 160 * open, 19 + 20 * sun ** 2 + 14 * low + 172 * open]; for (let k = 0; k < 3; k++) rgb[i * 4 + k] = c[k]; rgb[i * 4 + 3] = 255;
  }
  let x0 = W, x1 = 0, y0 = H, y1 = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (hit[y * W + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const room = 26 * over, w = Math.round((x1 - x0 + 2 * room) / over / 4) * 4, h = Math.round((y1 - y0 + 2 * room) / over / 4) * 4, less = (cells, put) => { for (let y = 0; y < h * over; y += cells) for (let x = 0; x < w * over; x += cells) { let n = 0; const s = [0, 0, 0, 0, 0, 0, 0]; for (let b = 0; b < cells; b++) for (let a = 0; a < cells; a++) { const X = x + a + x0 - room, Y = y + b + y0 - room; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const i = Y * W + X; if (!hit[i]) continue; n++; for (let k = 0; k < 3; k++) { s[k] += rgb[i * 4 + k]; s[k + 3] += nor[i * 3 + k]; } s[6] += lamp[i]; } put(x / cells, y / cells, n, s, cells * cells); } };
  const p = { w, h, d: new Uint8ClampedArray(w * h * 4) }; less(over, (x, y, m, s, of) => { const o = (y * w + x) * 4; for (let k = 0; k < 3; k++) p.d[o + k] = m ? s[k] / m : 0; p.d[o + 3] = (255 * m) / of; });
  const rw = w >> 1, rh = h >> 1, t = [0, 1, 2, 3].map(() => new Float32Array(rw * rh)); less(over * 2, (x, y, m, s, of) => { const o = y * rw + x; if (o >= rw * rh) return; /* it stays black: its faces turn to the sun by a third of what they are */t[0][o] = m ? 0.5 + (0.166 * s[3]) / m : 0.5; t[1][o] = m ? 0.5 + (0.166 * s[4]) / m : 0.5; t[2][o] = m / of; t[3][o] = m ? s[6] / of : 0; });
  return { p, relief: tiles(rw, rh, t) };
}
