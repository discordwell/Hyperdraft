import { Cartoon, G, circ, cut, feather, poly, ramp } from '../draw';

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

/** Mother of the Pack: a horned wolf-mother in grey armour, jaws wide, her roar going out in rings. */
export default () => {
  const ring = cut.rings(196, 134, [52, 72, 92, 114, 138, 166]), rays = cut.rays(196, 134, 14, 0.03, [150, 230]), dusk = (x: number, y: number) => ramp([G.teal, G.teal, G.deep, G.ink], Math.hypot(x - 196, y - 134) / 300);
  const heard = (x: number, y: number) => Math.abs(Math.atan2(y - 134, x - 196) - 0.12) < 0.78;
  const a = new Cartoon(300, 400, { c: (x, y) => (heard(x, y) ? (ring(x, y) % 2 ? G.ice : G.teal) : dusk(x, y)), cut: (x, y) => (heard(x, y) ? ring(x, y) : 100 + rays(x, y)), sun: [220, 134] });
  for (const [x, y, l, w, t, c] of [[126, 110, 128, 30, 3.0, G.cobalt], [120, 130, 132, 32, 2.78, G.ink], [128, 150, 136, 32, 2.5, G.cobalt], [132, 160, 130, 32, 2.2, G.ink], [140, 166, 110, 30, 1.9, G.cobalt]] as const) a.s(feather(x, y, l, w, t), c);
  const far = band([[116, 100], [88, 76], [56, 84], [32, 62], [42, 34], [66, 24]], 9, (t) => 14 - 12 * t), near = band([[138, 92], [150, 62], [138, 38], [112, 26], [96, 12]], 7, (t) => 13 - 11 * t);
  a.s(far.d, G.steel, { cut: far.cut });
  a.s('M108 146L156 160L190 196L186 244L96 244Z', G.ink, { cut: cut.rays(130, 90, 22) });
  a.s('M176 232C196 226 212 232 220 246L232 284L262 300L252 324L212 314L186 288Z', G.ink, { cut: cut.bands(0.7, 36) }).s('M250 300L264 290C260 278 272 274 276 286L276 298L290 294C300 296 296 308 288 310L280 314C288 324 280 332 272 326L258 322Z', G.slate);
  a.s('M78 268L188 262L180 320L206 400L74 400L90 330Z', G.slate, { cut: cut.rays(134, 180, 26, 0.02) }).s('M88 318L184 314L186 334L86 338Z', G.steel).s(circ(136, 326, 15), G.ice);
  a.s('M92 224L112 236L152 246L186 226L204 262L176 300L152 286L124 304L92 270Z', G.steel).p('M150 268C140 256 122 264 124 280C128 292 142 290 142 280', 4, 0.8);
  a.s('M34 158C44 184 74 194 100 226L70 236C46 214 30 186 34 158Z', G.ice).s('M14 226C26 200 70 188 98 206C120 226 116 258 98 270C74 276 48 262 36 246Z', G.steel).p('M62 246C50 228 70 212 86 222C98 232 90 250 76 246C68 240 74 230 82 234', 4.4, 0.8);
  a.s('M12 244L36 250L74 272L62 298L18 292Z', G.ink).s('M6 288C16 272 48 276 62 296L58 336L14 340Z', G.steel, { cut: cut.bands(0.15, 28) });
  a.s('M8 342L64 336C82 334 92 346 88 368L78 356L68 356L74 386L52 366L50 390L32 370C16 370 2 356 8 342Z', G.pale).p('M40 348L54 366M26 350L32 368', 3);
  a.s('M154 146C176 120 206 104 238 92L232 104C210 124 200 156 200 190L206 216C180 200 156 178 154 146Z', G.flame).s('M160 160C180 154 196 172 200 200C180 192 164 178 160 160Z', G.rose);
  a.s('M52 92C80 92 104 90 120 104L118 128C90 126 66 114 52 92Z', G.ice).s('M96 150C110 146 118 136 124 126L146 154C130 164 110 162 96 150Z', G.pale);
  a.s('M108 116C112 92 132 80 152 84C178 80 200 62 224 50C240 48 248 60 246 76C246 88 242 96 234 100C206 108 178 124 160 150L140 160L116 146Z', G.steel);
  a.s('M108 116C112 92 132 80 152 84C178 80 200 62 224 50L232 70C208 82 182 98 158 104C138 104 122 114 116 130Z', G.ice).s('M222 52C234 44 250 52 250 66C248 74 240 76 234 74C226 70 222 62 222 52Z', G.ink);
  a.s('M130 160L156 146C158 172 176 196 208 210C216 218 214 232 202 236C170 232 142 202 130 160Z', G.steel);
  a.s(near.d, G.pale, { cut: near.cut });
  a.s('M224 100L238 95L232 134Z', G.cream).s('M190 206L206 212L202 174Z', G.cream);
  a.s('M134 116C142 104 156 102 168 106C162 120 148 126 134 116Z', G.gold).f(circ(151, 113, 3.4, 5.6), 0.95).p('M126 118C136 100 156 94 178 100', 6);
  a.f('M210 107L210 126L221 102ZM194 115L192 134L205 109ZM179 127L176 142L189 118ZM178 198L184 178L189 206ZM167 186L173 168L177 196Z', 1, '#fff8e4');
  return a.p('M200 92L206 100M212 86L217 94M188 98L193 106', 2.6, 0.5).p('M150 186C160 204 176 216 194 222', 2.4, 0.5);
};
