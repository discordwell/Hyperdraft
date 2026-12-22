import { Cartoon, G, circ, cut, glow, poly, tongue } from '../draw';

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

/** The Horned King: a red demon lord laughing under great coiled horns, a burning chain between his fists. */
export default () => {
  const a = new Cartoon(300, 400, { c: glow(152, 110, 270, [G.gold, G.gold, G.orange, G.flame, G.ruby, G.blood]), cut: cut.rays(152, 120, 18, 0.03, [118]), sun: [152, 90] });
  const dark = '#3b2033';
  a.s('M108 206C80 170 46 150 0 146L0 372C10 350 20 340 32 336C34 310 48 296 66 292C70 262 86 236 108 206Z', G.plum, { cut: cut.rays(110, 200, 26, 0.02) }).s('M192 206C220 170 254 150 300 146L300 372C290 350 280 340 268 336C266 310 252 296 234 292C230 262 214 236 192 206Z', G.plum, { cut: cut.rays(190, 200, 26, 0.02) });
  a.s('M84 300L216 300L236 400L64 400Z', G.ink, { cut: cut.rays(150, 160, 30, 0.01) });
  a.s('M54 236C62 206 92 194 124 194L180 194C212 194 240 206 248 236C254 262 240 290 222 300L210 346L92 346L80 300C60 290 48 262 54 236Z', G.ruby);
  a.s('M54 236C62 206 88 196 108 200C94 220 88 250 90 276L66 326L30 318C32 290 44 262 54 236Z', G.blood, { cut: cut.bands(0.35, 46) }).s('M248 236C240 206 214 196 194 200C208 220 214 250 212 276L236 326L272 318C270 290 258 262 248 236Z', G.blood, { cut: cut.bands(-0.35, 46) });
  a.s('M92 224C112 208 138 214 149 228L149 264C128 282 102 274 90 254Z', G.ruby).s('M210 224C190 208 164 214 153 228L153 264C174 282 200 274 212 254Z', G.ruby).p('M112 296C126 304 140 304 149 298M153 298C162 304 176 304 190 296', 3.4, 0.75).p('M104 262C98 246 108 236 118 242C126 250 114 258 112 250M198 262C204 246 194 236 184 242C176 250 188 258 190 250', 3.4, 0.7);
  a.s('M12 274L74 284L68 312L6 302Z', G.gold, { cut: cut.bands(1.3, 24) }).s('M290 274L228 284L234 312L296 302Z', G.gold, { cut: cut.bands(-1.3, 24) });
  const chain = band([[44, 336], [76, 360], [112, 356], [151, 366], [190, 356], [226, 360], [258, 336]], 11, () => 10);
  for (const [x, y, w, l, lean, c] of [[92, 366, 44, 88, -12, G.orange], [210, 366, 44, 88, 12, G.orange], [124, 368, 42, 74, 8, G.gold], [178, 368, 42, 74, -8, G.gold], [151, 374, 40, 92, 4, G.orange], [68, 366, 36, 60, 4, G.gold], [234, 366, 36, 60, -4, G.gold]] as const) a.s(tongue(x, y, w, l, lean), c);
  a.s('M40 350C90 382 210 382 262 350L262 400L40 400Z', G.orange, { cut: cut.bands(Math.PI / 2, 44) }).s(chain.d, dark, { cut: chain.cut });
  a.s('M4 312C18 296 56 298 70 314C82 332 78 360 62 372C40 380 14 374 4 360C-4 344 -4 326 4 312Z', G.ruby).p('M4 330C20 324 38 328 50 338M4 346C20 340 36 344 48 354M12 362C24 356 36 360 44 368M58 306C48 318 52 332 68 338', 4);
  a.s('M298 312C284 296 246 298 232 314C220 332 224 360 240 372C262 380 288 374 298 360C306 344 306 326 298 312Z', G.ruby).p('M298 330C282 324 264 328 252 338M298 346C282 340 266 344 254 354M290 362C278 356 266 360 258 368M244 306C254 318 250 332 234 338', 4);
  a.s('M58 206L84 196L74 178L100 182L98 156L204 156L202 182L228 178L218 196L244 206L216 212L218 232L192 220L182 246L166 228L152 256L136 228L120 246L110 220L84 232L86 212Z', dark, { cut: cut.rays(151, 140, 24, 0.02) });
  const left = band([[126, 116], [104, 80], [76, 84], [50, 112], [22, 106], [14, 76], [34, 50], [66, 46]], 12, (t) => 19 - 16 * t * t), right = band([[176, 116], [198, 76], [230, 70], [262, 92], [276, 128], [262, 160], [240, 154]], 12, (t) => 19 - 16 * t * t);
  a.s(left.d, G.umber, { cut: left.cut, v: 0.3 }).s(right.d, G.umber, { cut: right.cut, v: 0.3 });
  a.s('M112 132L72 118C78 142 92 158 112 160Z', G.blood).s('M190 132L230 118C224 142 210 158 190 160Z', G.blood);
  a.s('M108 116C122 98 180 98 194 116C200 142 194 168 184 188C174 206 162 216 151 220C140 216 128 206 118 188C108 168 102 142 108 116Z', G.ruby).s('M138 206L151 244L164 206C156 212 146 212 138 206Z', dark);
  a.s('M108 116C122 98 180 98 194 116L186 134L162 144L151 134L140 144L116 134Z', G.flame);
  a.s('M106 120L104 82L124 98L151 52L178 98L198 82L196 120C176 104 126 104 106 120Z', G.gold).s('M151 72L160 90L151 106L142 90Z', G.ruby);
  a.s('M112 134L144 148C138 160 118 158 112 134Z', G.gold).s('M190 134L158 148C164 160 184 158 190 134Z', G.gold).f(circ(132, 149, 3, 4.6) + circ(170, 149, 3, 4.6), 0.95).p('M108 128L148 147', 7).p('M194 128L154 147', 7).p('M146 156L140 166L151 170L162 166L156 156', 3);
  a.s('M112 164C126 176 176 176 190 164C192 188 176 210 151 210C126 210 110 188 112 164Z', G.wine);
  a.f('M114 167L121 184L127 172L134 189L140 175L146 190L151 176L156 190L162 175L168 189L175 172L181 184L188 167C176 177 126 177 114 167ZM126 203L131 192L138 206L144 194L151 208L158 194L164 206L171 192L176 203C164 212 138 212 126 203Z', 1, '#fff3d2');
  return a.p('M110 162C104 156 102 152 104 148M192 162C198 156 200 152 198 148', 3.4);
};
