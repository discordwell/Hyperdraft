import { Cartoon, G, circ, cut, glow, poly, star, turn } from '../draw';

type P = [number, number];
/** A tapering band along a line through `p`, `r` wide at each of `n` ribs: its outline, and the ribs as cuts. */
const band = (p: P[], n: number, r: (t: number) => number) => {
  const at = (k: number) => p[Math.max(0, Math.min(p.length - 1, k))];
  const q = Array.from({ length: n * 5 + 1 }, (_, j): P => {
    const s = (j / (n * 5)) * (p.length - 1), i = Math.min(p.length - 2, Math.floor(s)), u = s - i, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const f = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u ** 3);
    return [f(0), f(1)];
  });
  const side = (m: number) => q.map(([x, y], j): P => {
    const a = q[Math.max(0, j - 1)], b = q[Math.min(q.length - 1, j + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = (m * r(j / (n * 5))) / l;
    return [+(x - (b[1] - a[1]) * w).toFixed(1), +(y + (b[0] - a[0]) * w).toFixed(1)];
  });
  const ribs = (x: number, y: number) => {
    let k = 0, best = 1e9;
    q.forEach((o, j) => { const e = Math.hypot(o[0] - x, o[1] - y); if (e < best) { best = e; k = j; } });
    return Math.floor(k / 5);
  };
  return { d: poly(...side(1), ...side(-1).reverse()), cut: ribs, line: q };
};

/** Arrow: the great curved blade of green and gold in flight, its own fire chasing it round. */
export default () => {
  const X = 156, Y = 206, near = cut.bands(0.75, 62, 6), rays = cut.rays(X, Y, 14, 0.03, [178]);
  const a = new Cartoon(300, 400, { c: glow(X, Y, 250, [G.wine, G.plum, G.ink, G.deep, G.ink]), cut: (x, y) => (Math.hypot(x - X, y - Y) < 92 ? near(x, y) : 1000 + rays(x, y)), sun: [150, 190] });
  const w = (d: string) => turn(d, -Math.PI / 4, 0, 0, 1, X, Y), arc = (r: number, from: number, to: number) => Array.from({ length: 9 }, (_, i): P => { const t = from + ((to - from) * i) / 8; return [X + Math.cos(t) * r, Y + Math.sin(t) * r]; });
  [-0.62, -0.18, 0.28, 0.76, 1.24, 1.7, 2.1].forEach((t, i) => a.s(turn('M96 -34C120 -34 134 -48 138 -84C168 -44 150 14 96 34Z', t + 0.1, 0, 0, i % 2 ? 0.96 : 1.06, X, Y), i % 2 ? G.ruby : G.flame));
  const fire = band(arc(104, -0.95, 2.52), 6, (t) => 4 + 25 * Math.sin(Math.PI * t) ** 0.7), core = band(arc(100, -0.72, 2.3), 4, (t) => 2 + 11 * Math.sin(Math.PI * t));
  a.s(fire.d, G.orange, { cut: fire.cut }).s(core.d, G.straw, { cut: core.cut });
  a.s(w('M-146 22C-158 -72 -84 -142 0 -142C84 -142 158 -72 146 22C104 -22 54 -36 0 -36C-54 -36 -104 -22 -146 22Z'), G.gold, { cut: cut.rays(X, Y, 8, 0.0625), v: 0.08 });
  a.s(w('M-122 -34C-108 -90 -58 -124 0 -124C58 -124 108 -90 122 -34C84 -50 44 -56 0 -56C-44 -56 -84 -50 -122 -34Z'), G.teal, { cut: cut.rays(X, Y, 8, 0) });
  for (const t of [-0.66, 0.66]) a.s(w(turn('M-9 -140L9 -140L8 -46L-8 -46Z', t, 0, 0)), G.amber);
  return a.s(w(circ(0, -90, 36)), G.gold).s(w(circ(0, -90, 24)), G.emerald).s(w(star(0, -90, 4, 19, 8)), G.white);
};
