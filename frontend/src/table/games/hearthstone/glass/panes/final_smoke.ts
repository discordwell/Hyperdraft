import { Cartoon, G, circ, cut, glow, poly, turn } from '../draw';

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

/** Powder Keg: a black ninja makes the sign, a ring of blue smoke closes round him, and the keg behind him goes up. */
export default () => {
  const a = new Cartoon(300, 400, { c: glow(262, 104, 330, [G.white, G.gold, G.amber, G.orange, G.flame, G.ruby, G.blood]), cut: cut.rays(262, 104, 17, 0.02, [76, 236]), sun: [240, 110] });
  a.s('M300 0L262 40L280 48L240 84L262 92L230 132L292 92L272 84L300 58Z', '#c23ad2', { cut: cut.bands(0.7, 44) });
  for (const [x, y, t, s] of [[214, 44, -0.5, 1], [282, 128, 0.9, 1], [196, 92, 0.3, 0.7]]) a.s(turn('M-30 -8C-10 -16 10 -16 30 -8L30 6C10 -2 -10 -2 -30 6Z', t, 0, 0, s, x, y), G.umber, { cut: (px) => Math.floor((px - x + 200) / 26) });
  for (const [x, y, r, c] of [[60, 60, 44, G.smoke], [120, 32, 40, G.slate], [22, 116, 40, G.slate], [14, 190, 42, G.smoke], [40, 256, 42, G.slate], [96, 290, 36, G.smoke], [176, 34, 32, G.smoke]] as const) a.s(circ(x, y, r), c);
  const ring = band([[238, 118], [220, 76], [176, 48], [120, 48], [70, 80], [44, 134], [44, 196], [74, 248], [124, 272]], 11, (t) => 4 + 12 * Math.sin(Math.PI * Math.min(1, t * 1.05)));
  a.s('M130 60C190 40 240 90 240 150L200 280L110 270C60 240 40 190 54 134C66 96 94 70 130 60Z', G.orange, { cut: cut.rays(262, 104, 24, 0.02, [150]) }).s(ring.d, (_, __, k) => (k % 2 ? G.white : G.pale), { cut: ring.cut, v: 0.05 });
  a.s('M130 116C104 104 78 106 62 128L50 154C74 140 100 138 124 144Z', G.violet, { cut: cut.bands(1.2, 34) });
  a.s('M112 146C82 160 56 188 48 212C48 240 64 256 84 260L130 262L160 224L132 160Z', G.ink, { cut: cut.rays(140, 130, 18) });
  a.s('M230 128C262 132 290 148 304 158L304 344L170 344L146 292L150 220L200 200Z', G.ink, { cut: cut.rays(196, 120, 22, 0.01) });
  a.s('M218 190L230 160L292 146L304 156L304 170L268 178L252 206Z', G.gold).s('M230 188L238 168L286 156L264 170L248 194Z', G.slate);
  a.s('M56 352L98 332L150 300L176 344L158 366L146 404L14 404C20 380 36 362 56 352Z', G.cobalt, { cut: cut.rays(176, 420, 26) }).s('M62 344L98 326L134 350L182 336L186 350L132 370L96 344L68 358Z', G.gold);
  a.s('M176 344L304 338L304 404L150 404L160 366Z', G.ink, { cut: cut.rays(220, 280, 22) }).s('M150 306C200 322 254 318 304 300L304 318C254 336 200 340 156 326Z', G.gold, { cut: cut.bands(0.9, 20) }).s('M220 322L236 324L260 382L244 390Z', G.amber, { cut: cut.bands(0.3, 20) });
  a.s('M126 238L146 196L176 238L262 248L304 226L304 284L266 306L196 294L152 284Z', G.slate, { cut: cut.rays(146, 190, 20, 0.02) }).s('M172 238L188 242L190 292L172 288Z', G.gold).s('M254 248L272 244L282 298L264 306Z', G.gold).s('M200 268L222 254L244 270L222 286Z', G.gold);
  a.s('M118 128C124 170 150 196 188 196C214 190 232 160 232 122L252 132C250 182 224 220 182 224C148 218 120 192 112 158Z', G.cobalt, { cut: cut.rays(186, 90, 20, 0.02) });
  a.s('M128 104C130 82 150 68 174 66C200 68 216 84 218 106C224 134 216 164 200 180C180 194 150 184 138 162C130 142 126 122 128 104Z', G.ink, { cut: cut.rays(176, 130, 9, 0.03) });
  a.s('M134 136C158 148 196 146 218 126C220 148 212 170 200 180C180 194 150 184 138 162Z', G.slate).s('M178 146C196 144 210 136 218 126C220 148 212 170 200 180C192 186 184 186 176 184Z', G.cobalt);
  a.s('M126 106C150 124 190 126 218 100L220 120C196 144 156 146 130 130Z', G.gold, { cut: cut.rays(176, 40, 26) }).s('M168 126L180 114L192 124L180 138Z', G.ruby);
  a.s('M146 146C160 142 174 146 182 156C170 164 152 160 146 146Z', G.white).s('M196 154C198 144 208 136 218 134C218 148 208 156 196 154Z', G.white).p('M142 142C158 138 174 142 186 154', 5).p('M192 152C198 142 208 132 220 130', 5);
  a.s('M90 146C90 134 104 134 107 144L117 190L104 196Z', G.flesh).s('M107 142C109 132 122 132 124 143L130 188L117 190Z', G.flesh);
  a.s('M92 202C102 190 128 182 142 190C150 200 146 216 138 230C126 232 104 226 94 218Z', G.flesh).s('M108 244C112 230 132 226 142 234L146 254L128 264C114 262 108 254 108 244Z', G.flesh).p('M98 206C110 202 124 204 134 212M102 218C112 214 120 216 128 224M114 244C122 240 130 240 138 246', 3);
  return a;
};
