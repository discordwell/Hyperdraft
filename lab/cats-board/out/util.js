// ── small tools: chance, curves, paint ─────────────────────────────────────
const TAU = Math.PI * 2,
  lerp = (a, b, t) => a + (b - a) * t,
  clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2),
  easeOut = (t) => 1 - (1 - t) ** 3;
const backOut = (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
function rng(seed) {
  let a = typeof seed === 'string' ? [...seed].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) : seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hex = (c) => {
  const n = parseInt(c.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
};
const mix = (a, b, t) => {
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
const rgba = (c, a) => `rgba(${hex(c).join(',')},${a})`;
const lum = (c) => {
  const [r, g, b] = hex(c);
  return (r * 0.3 + g * 0.59 + b * 0.11) / 255;
};
function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  return c;
}

// a smooth curve through points; closed for a shape
function curve(p, closed = true, n = 7) {
  const out = [],
    N = p.length,
    at = (i) => (closed ? p[(i + N) % N] : p[clamp(i, 0, N - 1)]);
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
const mirror = (half) => [
  ...half,
  ...half
    .slice()
    .reverse()
    .filter(([x]) => Math.abs(x) > 0.01)
    .map(([x, y]) => [-x, y]),
];
function pathOf(poly, close = true) {
  const p = new Path2D();
  poly.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
  if (close) p.closePath();
  return p;
}
function resample(poly, step, closed = true) {
  const out = [];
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
const area = (p) =>
  p.reduce((s, a, i) => {
    const b = p[(i + 1) % p.length];
    return s + a[0] * b[1] - b[0] * a[1];
  }, 0) / 2;
// an edge of fur: tufts that lean along the outline
function furry(poly, amp, per, R, lean = 0.8, where = null) {
  if (amp < 0.05) return poly;
  const p = resample(poly, 0.7),
    sg = Math.sign(area(p)) || 1,
    N = p.length,
    out = [];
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
// a limb: a centre line with a width that changes, round at the end
function limb(pts, w, n = 8) {
  const c = curve(pts, false, n),
    N = c.length,
    L = [],
    R = [],
    W = (t) => (typeof w === 'function' ? w(t) : lerp(w[0], w[1], t));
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
    cap = [];
  for (let k = 1; k < 8; k++) {
    const t = ang - Math.PI / 2 + (Math.PI * k) / 8;
    cap.push([e[0] + Math.cos(t) * r, e[1] + Math.sin(t) * r]);
  }
  const s = c[0],
    q = Math.atan2(c[1][1] - s[1], c[1][0] - s[0]),
    r0 = W(0) / 2,
    cap0 = [];
  for (let k = 1; k < 8; k++) {
    const t = q + Math.PI / 2 + (Math.PI * k) / 8;
    cap0.push([s[0] + Math.cos(t) * r0, s[1] + Math.sin(t) * r0]);
  }
  const poly = [...L, ...cap, ...R.reverse(), ...cap0];
  poly.mid = c;
  return poly;
}
const ell = (x, y, a, b, rot = 0, n = 28) =>
  Array.from({ length: n }, (_, i) => {
    const t = (i / n) * TAU,
      X = Math.cos(t) * a,
      Y = Math.sin(t) * b;
    return [x + X * Math.cos(rot) - Y * Math.sin(rot), y + X * Math.sin(rot) + Y * Math.cos(rot)];
  });

// a brush: rows of bristle, used over a flat colour so that it looks laid on by hand
const BRISTLE = (() => {
  const c = canvas(512, 512),
    g = c.getContext('2d'),
    R = rng(7),
    d = g.createImageData(512, 512);
  const row = [];
  let v = 0;
  for (let y = 0; y < 512; y++) {
    v = v * 0.72 + (R() - 0.5) * 0.9;
    row[y] = v;
  }
  const slow = Array.from({ length: 17 * 17 }, () => R() - 0.5),
    S = (x, y) => {
      const X = x / 32,
        Y = y / 32,
        i = X | 0,
        j = Y | 0,
        f = X - i,
        h = Y - j,
        q = (a, b) => slow[(b % 16) * 17 + (a % 16)];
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
  return c;
})();
function brushed(g, path, amount = 0.35, ang = 0, scale = 1, mode = 'soft-light') {
  const p = g.createPattern(BRISTLE, 'repeat');
  p.setTransform(new DOMMatrix().rotate(ang * 57.3).scale(scale * 1.6, scale));
  g.save();
  g.globalCompositeOperation = mode;
  g.globalAlpha = amount;
  g.fillStyle = p;
  path ? g.fill(path) : g.fillRect(-4000, -4000, 9000, 9000);
  g.restore();
}
// flat colour, then a few strokes of its neighbours, then the bristle
function gouache(g, path, col, o = {}) {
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

// ── numbers, painted with a flat brush ─────────────────────────────────────
const GLYPH = (() => {
  const l = (...p) => curve(p, false, 9),
    s = (...p) => {
      const o = [];
      for (let i = 0; i + 1 < p.length; i++)
        for (let k = 0; k <= 12; k++) o.push([lerp(p[i][0], p[i + 1][0], k / 12), lerp(p[i][1], p[i + 1][1], k / 12)]);
      return o;
    };
  const six = [
    [45, 17],
    [27, 24],
    [14, 46],
    [13, 70],
    [30, 87],
    [47, 75],
    [46, 57],
    [31, 47],
    [15, 59],
  ];
  const D = {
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
    '?': [52, l([10, 28], [20, 14], [38, 16], [42, 32], [26, 48], [25, 62]), s([25, 86], [25.5, 87])],
  };
  const out = {};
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
  return out;
})();
const numW = (s, h) => ([...String(s)].reduce((n, c) => n + (GLYPH[c]?.w || 30), 0) * h) / 100;
function num(g, s, x, y, h, fill, align = 0.5) {
  s = String(s).replace('−', '-');
  g.save();
  g.translate(x - numW(s, h) * align, y - h / 2);
  g.scale(h / 100, h / 100);
  g.fillStyle = fill;
  for (const c of s) {
    const q = GLYPH[c];
    if (q) {
      g.fill(q.p);
      g.translate(q.w, 0);
    }
  }
  g.restore();
}
