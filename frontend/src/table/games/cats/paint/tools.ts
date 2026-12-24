/** Small tools for everything that is painted: chance, curves, fur, a brush over flat colour, and numbers from a flat brush. */
export type Pt = number[];
export type Poly = Pt[];
export type Sheet = HTMLCanvasElement;
export type Brush = CanvasRenderingContext2D;
export type Rand = () => number;
export type Box = readonly number[]; // x, y, width, height

export const TAU = Math.PI * 2;
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
/** The same numbers every time for the same seed: a cat keeps its hairs. */
export function rng(seed: string | number): Rand {
  let a = typeof seed === 'string' ? [...seed].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) : seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const hex = (c: string) => {
  const n = parseInt(c.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
};
export const mix = (a: string, b: string, t: number) => {
  const A = hex(a),
    B = hex(b);
  return (
    '#' +
    A.map((v, i) =>
      Math.round(lerp(v, B[i], t))
        .toString(16)
        .padStart(2, '0'),
    ).join('')
  );
};
export const rgba = (c: string, a: number) => `rgba(${hex(c).join(',')},${a})`;
export const lum = (c: string) => {
  const [r, g, b] = hex(c);
  return (r * 0.3 + g * 0.59 + b * 0.11) / 255;
};
/** A sheet to paint on. In a worker there is no page to make one: both kinds are painted on alike. */
export function canvas(w: number, h: number): Sheet {
  const wide = Math.max(1, Math.ceil(w));
  const high = Math.max(1, Math.ceil(h));
  if (typeof document === 'undefined') return new OffscreenCanvas(wide, high) as unknown as Sheet;
  const c = document.createElement('canvas');
  c.width = wide;
  c.height = high;
  return c;
}
export const brushOf = (c: Sheet): Brush => c.getContext('2d')!;

/** A smooth curve through points; closed for a shape. */
export function curve(p: Poly, closed = true, n = 7): Poly {
  const out: Poly = [],
    N = p.length,
    at = (i: number) => (closed ? p[(i + N) % N] : p[clamp(i, 0, N - 1)]);
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const a = at(i - 1),
      b = at(i),
      c = at(i + 1),
      d = at(i + 2);
    for (let k = 0; k < n; k++) {
      const t = k / n,
        t2 = t * t,
        t3 = t2 * t;
      out.push(
        [0, 1].map(
          (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3),
        ),
      );
    }
  }
  if (!closed) out.push(p[N - 1]);
  return out;
}
export const mirror = (half: Poly): Poly => [
  ...half,
  ...half
    .slice()
    .reverse()
    .filter(([x]) => Math.abs(x) > 0.01)
    .map(([x, y]) => [-x, y]),
];
export function pathOf(poly: Poly, close = true) {
  const p = new Path2D();
  poly.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
  if (close) p.closePath();
  return p;
}
export function resample(poly: Poly, step: number, closed = true): Poly {
  const out: Poly = [];
  let rest = 0;
  const N = poly.length;
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const a = poly[i],
      b = poly[(i + 1) % N],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let s = rest;
    for (; s < l; s += step) out.push([lerp(a[0], b[0], s / l), lerp(a[1], b[1], s / l)]);
    rest = s - l;
  }
  return out;
}
const area = (p: Poly) =>
  p.reduce((s, a, i) => {
    const b = p[(i + 1) % p.length];
    return s + a[0] * b[1] - b[0] * a[1];
  }, 0) / 2;
/** An edge of fur: tufts that lean along the outline. */
export function furry(poly: Poly, amp: number, per: number, R: Rand, lean = 0.8, where: ((x: number, y: number) => number) | null = null): Poly {
  if (amp < 0.05) return poly;
  const p = resample(poly, 0.7),
    sg = Math.sign(area(p)) || 1,
    N = p.length,
    out: Poly = [];
  let left = 0,
    len = 1,
    big = 1;
  for (let i = 0; i < N; i++) {
    if (left <= 0) {
      len = per * (0.55 + R() * 0.9);
      left = len;
      big = 0.35 + R() * 0.85;
    }
    const a = p[(i + N - 2) % N],
      b = p[(i + 2) % N],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      tx = (b[0] - a[0]) / l,
      ty = (b[1] - a[1]) / l;
    const f = 1 - left / len,
      up = f < 0.72 ? (f / 0.72) ** 1.5 : (1 - f) / 0.28,
      k = amp * big * up * (where ? where(p[i][0], p[i][1]) : 1);
    out.push([p[i][0] + (ty * sg + tx * lean) * k, p[i][1] + (-tx * sg + ty * lean) * k]);
    left -= 0.7;
  }
  return out;
}
/** A limb: a centre line (`mid`) with a width that changes, round at the end. */
export function limb(pts: Poly, w: number[] | ((t: number) => number), n = 8): Poly & { mid: Poly } {
  const c = curve(pts, false, n),
    N = c.length,
    L: Poly = [],
    R: Poly = [],
    W = (t: number) => (typeof w === 'function' ? w(t) : lerp(w[0], w[1], t));
  let ang = 0;
  for (let i = 0; i < N; i++) {
    const a = c[Math.max(0, i - 1)],
      b = c[Math.min(N - 1, i + 1)];
    ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const r = W(i / (N - 1)) / 2;
    L.push([c[i][0] + Math.sin(ang) * r, c[i][1] - Math.cos(ang) * r]);
    R.push([c[i][0] - Math.sin(ang) * r, c[i][1] + Math.cos(ang) * r]);
  }
  const e = c[N - 1],
    r = W(1) / 2,
    cap: Poly = [];
  for (let k = 1; k < 8; k++) {
    const t = ang - Math.PI / 2 + (Math.PI * k) / 8;
    cap.push([e[0] + Math.cos(t) * r, e[1] + Math.sin(t) * r]);
  }
  const s = c[0],
    q = Math.atan2(c[1][1] - s[1], c[1][0] - s[0]),
    r0 = W(0) / 2,
    cap0: Poly = [];
  for (let k = 1; k < 8; k++) {
    const t = q + Math.PI / 2 + (Math.PI * k) / 8;
    cap0.push([s[0] + Math.cos(t) * r0, s[1] + Math.sin(t) * r0]);
  }
  return Object.assign([...L, ...cap, ...R.reverse(), ...cap0], { mid: c });
}
export const ell = (x: number, y: number, a: number, b: number, rot = 0, n = 28): Poly =>
  Array.from({ length: n }, (_, i) => {
    const t = (i / n) * TAU,
      X = Math.cos(t) * a,
      Y = Math.sin(t) * b;
    return [x + X * Math.cos(rot) - Y * Math.sin(rot), y + X * Math.sin(rot) + Y * Math.cos(rot)];
  });

// A brush: rows of bristle, used over a flat colour so that it looks laid on by hand.
let bristle: Sheet | null = null;
function bristles(): Sheet {
  if (bristle) return bristle;
  const c = canvas(512, 512),
    g = brushOf(c),
    R = rng(7),
    d = g.createImageData(512, 512);
  const row: number[] = [];
  let v = 0;
  for (let y = 0; y < 512; y++) {
    v = v * 0.72 + (R() - 0.5) * 0.9;
    row[y] = v;
  }
  const slow = Array.from({ length: 17 * 17 }, () => R() - 0.5),
    S = (x: number, y: number) => {
      const X = x / 32,
        Y = y / 32,
        i = X | 0,
        j = Y | 0,
        f = X - i,
        h = Y - j,
        q = (a: number, b: number) => slow[(b % 16) * 17 + (a % 16)];
      return lerp(lerp(q(i, j), q(i + 1, j), f), lerp(q(i, j + 1), q(i + 1, j + 1), f), h);
    };
  for (let y = 0; y < 512; y++)
    for (let x = 0; x < 512; x++) {
      const k = clamp(0.5 + row[y] * 0.32 + S(x, y) * 0.75 + (R() - 0.5) * 0.12),
        i = (y * 512 + x) * 4;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = k * 255;
      d.data[i + 3] = 255;
    }
  g.putImageData(d, 0, 0);
  return (bristle = c);
}
export function brushed(g: Brush, path: Path2D | null, amount = 0.35, ang = 0, scale = 1, mode: GlobalCompositeOperation = 'soft-light') {
  const p = g.createPattern(bristles(), 'repeat')!;
  p.setTransform(new DOMMatrix().rotate(ang * 57.3).scale(scale * 1.6, scale));
  g.save();
  g.globalCompositeOperation = mode;
  g.globalAlpha = amount;
  g.fillStyle = p;
  if (path) g.fill(path);
  else g.fillRect(-4000, -4000, 9000, 9000);
  g.restore();
}
export interface Strokes {
  ang?: number;
  tex?: number;
  near?: string[];
  n?: number;
  box?: Box | null;
  R?: Rand;
  w?: number;
  len?: number;
  a?: number;
  scale?: number;
}
/** Flat colour, then a few strokes of its neighbours, then the bristle. */
export function gouache(g: Brush, path: Path2D, col: string, o: Strokes = {}) {
  const { ang = 0, tex = 0.4, near = [], n = 0, box = null, R = Math.random, w = 26, len = 140, a = 0.22, scale = 1 } = o;
  g.fillStyle = col;
  g.fill(path);
  if (n && box) {
    g.save();
    g.clip(path);
    g.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const x = box[0] + R() * box[2],
        y = box[1] + R() * box[3],
        l = len * (0.4 + R()),
        t = ang + (R() - 0.5) * 0.25;
      g.strokeStyle = rgba(near[(R() * near.length) | 0], a * (0.4 + R() * 0.8));
      g.lineWidth = w * (0.4 + R());
      g.beginPath();
      g.moveTo(x - (Math.cos(t) * l) / 2, y - (Math.sin(t) * l) / 2);
      g.quadraticCurveTo(x + (R() - 0.5) * 14, y + (R() - 0.5) * 14, x + (Math.cos(t) * l) / 2, y + (Math.sin(t) * l) / 2);
      g.stroke();
    }
    g.restore();
  }
  brushed(g, path, tex, ang, scale);
}

// ---- numbers, painted with a flat brush
let glyphs: Record<string, { w: number; p: Path2D }> | null = null;
function glyphsOf() {
  if (glyphs) return glyphs;
  const l = (...p: Poly) => curve(p, false, 9),
    s = (...p: Poly) => {
      const o: Poly = [];
      for (let i = 0; i + 1 < p.length; i++)
        for (let k = 0; k <= 12; k++) o.push([lerp(p[i][0], p[i + 1][0], k / 12), lerp(p[i][1], p[i + 1][1], k / 12)]);
      return o;
    };
  const six = [[45, 17], [27, 24], [14, 46], [13, 70], [30, 87], [47, 75], [46, 57], [31, 47], [15, 59]];
  const D: Record<string, [number, ...Poly[]]> = {
    0: [62, ell(31, 50, 19, 37, 0, 60).concat([[50, 50]])],
    1: [46, s([10, 30], [28, 15], [28, 87]), s([12, 87], [43, 87])],
    2: [60, l([12, 31], [18, 17], [32, 13], [46, 22], [45, 38], [30, 60], [13, 86]), s([13, 86], [50, 86])],
    3: [58, l([12, 23], [27, 13], [43, 20], [42, 37], [26, 46]), l([26, 46], [46, 55], [46, 74], [29, 87], [11, 79])],
    4: [62, s([36, 14], [10, 63], [54, 63]), s([39, 40], [39, 88])],
    5: [59, s([46, 15], [19, 15], [16, 46]), l([16, 46], [32, 40], [48, 53], [46, 73], [31, 87], [11, 80])],
    6: [60, l(...six)],
    7: [56, s([10, 16], [48, 16], [23, 88])],
    8: [60, l([30, 48], [16, 38], [18, 20], [30, 13], [43, 20], [44, 37], [30, 48], [13, 60], [13, 77], [30, 88], [47, 77], [47, 60], [30, 48])],
    9: [60, l(...six.map(([x, y]) => [60 - x, 101 - y]))],
    '+': [58, s([10, 54], [48, 54]), s([29, 35], [29, 73])],
    '-': [50, s([8, 54], [42, 54])],
    '>': [54, s([12, 32], [42, 52], [12, 72])],
    '<': [54, s([42, 32], [12, 52], [42, 72])],
    '/': [40, s([30, 14], [8, 90])],
    '=': [58, s([10, 41], [48, 41]), s([10, 66], [48, 66])],
    '±': [58, s([10, 45], [48, 45]), s([29, 26], [29, 64]), s([10, 80], [48, 80])],
    '?': [52, l([10, 28], [20, 14], [38, 16], [42, 32], [26, 48], [25, 62]), s([25, 86], [25.5, 87])],
  };
  const out: Record<string, { w: number; p: Path2D }> = {};
  for (const k in D) {
    const [w, ...lines] = D[k],
      p = new Path2D();
    for (const q of lines)
      for (const [x, y] of resample(q, 1.3, false)) {
        p.moveTo(x + 11, y);
        p.ellipse(x, y, 10.5, 7.6, -0.42, 0, TAU);
      }
    out[k] = { w, p };
  }
  return (glyphs = out);
}
export const numW = (s: string | number, h: number) => ([...String(s)].reduce((n, c) => n + (glyphsOf()[c]?.w || 30), 0) * h) / 100;
export function num(g: Brush, value: string | number, x: number, y: number, h: number, fill: string, align = 0.5) {
  const s = String(value).replace('−', '-');
  g.save();
  g.translate(x - numW(s, h) * align, y - h / 2);
  g.scale(h / 100, h / 100);
  g.fillStyle = fill;
  for (const c of s) {
    const q = glyphsOf()[c];
    if (q) {
      g.fill(q.p);
      g.translate(q.w, 0);
    }
  }
  g.restore();
}
