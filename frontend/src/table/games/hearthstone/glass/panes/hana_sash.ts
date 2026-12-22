import { Cartoon, G, TAU, circ, cut, feather, glow, poly, turn } from '../draw';

type P = [number, number];
/** A tapering band along a line through `p`, `r` wide at each of `n` ribs: its outline, and the ribs as cuts. */
const band = (p: P[], n: number, r: (t: number) => number) => {
  const at = (k: number) => p[Math.max(0, Math.min(p.length - 1, k))];
  const q = Array.from({ length: n * 9 + 1 }, (_, j): P => {
    const s = (j / (n * 9)) * (p.length - 1), i = Math.min(p.length - 2, Math.floor(s)), u = s - i, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const f = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u ** 3);
    return [f(0), f(1)];
  });
  const side = (m: number) => q.map(([x, y], j): P => {
    const a = q[Math.max(0, j - 1)], b = q[Math.min(q.length - 1, j + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = (m * r(j / (n * 9))) / l;
    return [+(x - (b[1] - a[1]) * w).toFixed(1), +(y + (b[0] - a[0]) * w).toFixed(1)];
  });
  const ribs = (x: number, y: number) => {
    let k = 0, best = 1e9;
    q.forEach((o, j) => { const e = Math.hypot(o[0] - x, o[1] - y); if (e < best) { best = e; k = j; } });
    return Math.floor(k / 9);
  };
  return { d: poly(...side(1), ...side(-1).reverse()), cut: ribs, line: q };
};
/** A flower of five petals. */
const bloom = (x: number, y: number, r: number, t: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = t + (i * TAU) / 5, at = (q: number, l: number) => `${(x + Math.cos(q) * l).toFixed(1)} ${(y + Math.sin(q) * l).toFixed(1)}`;
    return i ? `C${at(a - 1.2, r * 1.25)} ${at(a - 0.06, r * 1.25)} ${at(a, r * 0.6)}` : `M${at(a, r * 0.6)}`;
  }).join('') + 'Z';

/** Snare: a masked woman whirls her flowered sash, and it has a sword in its coils already. */
export default () => {
  const a = new Cartoon(300, 400, { c: glow(180, 130, 290, [G.straw, G.amber, G.orange, G.umber, G.deep, G.deep]), cut: cut.rays(180, 130, 17, 0.02, [110, 176, 236]), sun: [180, 120] });
  const h = (d: string) => turn(d, 0, 0, 0, 1.18, -38, 0), silk = (_: number, __: number, k: number) => (k % 2 ? G.cream : G.flesh);
  const back = band([[206, 100], [240, 116], [276, 100], [312, 108]], 2, () => 14), top = band([[220, 60], [176, 34], [122, 30], [68, 46], [32, 88], [26, 138], [50, 182], [92, 200]], 6, (t) => 14 + 5 * t);
  const under = band([[92, 200], [106, 222], [84, 244], [44, 246], [16, 254]], 2, () => 17), low = band([[20, 250], [8, 280], [40, 306], [84, 314], [128, 346], [190, 362], [246, 344], [286, 292]], 6, (t) => 18 - 3 * t);
  a.s(back.d, G.rose, { cut: back.cut }).s(under.d, G.rose, { cut: under.cut });
  a.s(h('M124 160L104 158L88 174L92 194L126 198Z'), G.slate, { cut: cut.bands(0.4, 20) });
  a.s(h('M138 254L212 244L248 240L286 312L290 344L72 344L116 276Z'), G.ink, { cut: cut.rays(170, 160, 24) }).s(h('M200 248L246 240L284 306L240 322Z'), G.gold).s(h('M208 254L242 249L272 302L242 312Z'), G.plum, { cut: cut.bands(-0.6, 28) });
  a.s(h('M132 142C122 154 116 176 116 202C122 218 132 228 136 246L210 240L216 202L218 170L190 150Z'), G.plum, { cut: cut.rays(170, 90, 22, 0.02) }).s(h('M122 200C146 216 186 214 216 194L214 208C188 226 148 228 124 212Z'), G.gold).s(h(circ(168, 208, 13)), G.gold).s(h(circ(168, 208, 6)), G.ruby);
  a.s(h('M134 240C158 252 188 248 214 228L218 248C192 266 160 270 136 262Z'), G.ruby).s(h('M160 262L146 312L160 316L172 268Z'), G.blood).s(h('M172 262L188 306L200 300L184 258Z'), G.blood).s(h('M166 256C150 244 136 250 136 262C138 276 154 276 166 264Z'), G.ruby).s(h('M172 256C186 242 202 244 204 256C204 270 188 274 172 264Z'), G.ruby).s(h(circ(169, 260, 7)), G.gold);
  a.s(h('M214 172L262 160L292 186L296 230L280 236L258 216L234 212L214 198Z'), G.ink, { cut: cut.bands(-0.8, 26) }).s(h('M262 212L286 192L292 200L270 222Z'), G.gold);
  a.s(h('M180 160C184 136 200 128 218 130L264 148L266 164L230 172L208 184Z'), G.gold).s(h('M190 158C194 142 204 136 218 138L254 152L230 162L208 172Z'), G.slate, { cut: cut.bands(1.1, 28) });
  a.s(h('M124 178C146 190 168 186 186 168L190 180C170 198 144 200 126 190Z'), G.ruby);
  a.s(h('M216 136C224 104 218 76 202 64C190 44 166 32 138 36C118 40 102 52 94 70C110 60 128 58 142 62C116 70 98 86 90 108C106 96 122 92 136 94C120 104 108 120 106 140C122 128 138 124 150 128L168 100L198 86L208 110L208 142Z'), G.ink, { cut: cut.rays(212, 60, 20, 0.01) });
  a.s(h('M200 62C178 48 150 46 128 56C134 58 140 60 142 62C124 68 112 76 104 86C134 76 172 74 200 62Z'), G.violet).s(h('M202 70C180 82 156 88 136 94C126 100 118 110 114 120C128 110 142 108 154 112C172 104 190 92 202 70Z'), G.cobalt);
  a.s(h('M150 108C166 108 186 98 198 84C204 100 204 116 200 130L176 134L150 126Z'), G.flesh);
  a.s(h('M148 121C164 127 184 125 201 118C203 134 192 148 178 154C164 152 150 142 148 121Z'), G.plum);
  a.s(h('M150 110C160 94 182 74 204 66C214 78 220 100 214 124C210 104 206 94 198 84C188 98 168 108 150 110Z'), G.cobalt, { cut: cut.rays(150, 130, 22, 0.02) });
  a.f(h('M157 114C162 107 172 107 177 114C172 118 162 119 157 114ZM185 112C188 105 196 103 200 107C199 113 192 116 185 112Z'), 1, '#ffffff').f(h(circ(168, 112.5, 3.6, 4) + circ(193, 109.5, 3.2, 4)), 1, '#1f86d8').f(h(circ(168, 112.5, 1.6) + circ(193, 109.5, 1.6)), 1).p(h('M155 113C161 104 172 104 179 112M184 110C188 103 196 100 202 104'), 3.6).p(h('M158 103L178 105M186 103L200 96'), 3);
  a.s('M40 372L58 374L54 400L34 400Z', G.umber).s('M46 352L66 122L76 148L70 354Z', G.steel).s('M46 352L66 122L60 353Z', G.white).s('M22 346L92 354L90 370L20 362Z', G.gold);
  a.s(top.d, silk, { cut: top.cut, v: 0.05 }).s(low.d, silk, { cut: low.cut, v: 0.05 });
  for (const [x, y, t] of [[124, 292, 0.4], [38, 122, 2.2], [146, 34, 0.2], [118, 336, 0.9], [220, 356, -0.4]]) a.s(feather(x, y, 24, 9, t), G.emerald);
  for (const [x, y, r, t] of [[46, 74, 17, 0.2], [58, 184, 19, 0.6], [44, 306, 18, 0.1], [152, 354, 19, 0.5], [252, 338, 17, 0.2], [112, 32, 15, 0.4]]) a.s(bloom(x, y, r, t), G.rose).s(circ(x, y, r * 0.36), G.gold);
  a.s('M262 250L300 238L304 262L268 272Z', G.gold).s('M258 268C270 260 290 260 304 266L304 312L286 316C280 322 272 320 272 312C264 312 260 304 264 298C256 294 254 286 260 282C254 278 254 272 258 268Z', G.flesh).p('M260 282C270 280 280 282 288 286M264 298C272 294 280 296 288 300M272 312C278 308 284 308 290 312', 3);
  return a;
};
