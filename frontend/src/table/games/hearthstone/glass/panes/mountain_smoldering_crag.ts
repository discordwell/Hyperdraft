import { Cartoon, G, circ, cut, fall, tongue, turn } from '../draw';

const ROCK = ['#4b5474', '#3a4160', '#5f6a8c', '#454c6c'], EDGE = '#7f8bad', DARK = '#2c3048', MAGMA = '#ff8a1c';
const stone = (_x: number, _y: number, k: number) => ROCK[(k * 7) % 4];

/** Broken stone: every place belongs to the nearest of a scatter of seeds, about `w` apart. */
const crag = (w: number, seed = 0) => (x: number, y: number) => {
  const i = Math.floor(x / w), j = Math.floor(y / w);
  let best = 1e9, k = 0;
  for (let u = i - 1; u <= i + 1; u++) for (let v = j - 1; v <= j + 1; v++) {
    const n = Math.sin(u * 127.1 + v * 311.7 + seed) * 43758.5, a = n - Math.floor(n), b = n * 7.3 - Math.floor(n * 7.3);
    const d = Math.hypot((u + 0.15 + a * 0.7) * w - x, (v + 0.15 + b * 0.7) * w - y);
    if (d < best) { best = d; k = (u + 8) * 32 + v + 8; }
  }
  return k;
};

/** Ember Mountain: a mountain that has stood up, black crags with fire in the cracks, one huge fist drawn back over the lava. */
export default () => {
  const heat = cut.rings(176, 430, [120, 176, 236, 290, 342, 392]), split = cut.rays(176, 430, 30, 0.01);
  const a = new Cartoon(300, 400, { c: fall(0, 330, ['#7a1450', '#b0184a', '#dd2b36', '#f0541e', G.orange, G.gold]), cut: (x, y) => heat(x, y) * 32 + ((split(x, y) + heat(x, y) * 7) % 30), sun: [176, 240] });
  a.s(circ(262, 116, 30), G.orange).s(circ(262, 116, 19), G.ruby).s(circ(262, 116, 8), G.gold);
  a.s('M30 240L50 232L62 246L52 262L34 258Z', DARK).s('M46 284L62 278L70 292L58 304L44 298Z', '#3a4160').s('M280 58L294 66L292 86L276 82Z', DARK);
  a.s(tongue(20, 400, 64, 130, 10), G.flame).s(tongue(276, 400, 70, 128, -6), G.flame).s(tongue(150, 400, 70, 120, 6), G.gold);
  // Legs like foothills.
  a.s('M118 262L160 276L150 332L116 372L46 380L52 322L82 282Z', stone, { cut: crag(44, 1) }).s('M176 278L222 266L256 296L280 344L286 392L206 392L186 344Z', stone, { cut: crag(46, 5) });
  a.s('M36 372L70 354L130 362L134 400L30 400Z', EDGE, { cut: cut.bands(1.4, 36) }).s('M196 376L240 356L290 376L296 400L190 400Z', EDGE, { cut: cut.bands(1.5, 36) });
  // The arm held low.
  a.s('M230 158L268 170L280 214L256 236L226 210Z', stone, { cut: cut.bands(-0.7, 32) }).s('M246 226L286 208L300 224L300 282L264 292L240 266Z', stone, { cut: crag(34, 4) });
  // Crags of the back, then the chest with the ember in it.
  a.s('M128 146L112 88L146 104L150 128ZM232 140L262 84L262 140L244 168Z', DARK).s('M120 150L166 124L232 130L252 170L232 232L212 282L160 290L128 246L112 196Z', stone, { cut: crag(44, 2) });
  a.s('M186 168L222 206L190 258L156 212Z', G.flame).s('M187 184L209 208L189 240L168 212Z', G.gold).s('M188 198L198 210L188 224L179 212Z', G.white).s('M150 276L172 264L186 288L166 318L146 300Z', EDGE).s('M194 286L212 268L226 286L208 312Z', EDGE);
  // The great fist.
  a.s('M96 128L140 116L160 154L144 206L104 214L70 196Z', stone, { cut: cut.bands(0.9, 34) });
  a.s('M14 118L24 160L58 200L104 196L124 152L118 110L60 100Z', stone, { cut: crag(42, 3) });
  a.s('M20 74L44 50L66 62L64 106L34 122L12 104Z', EDGE).s('M46 48L78 34L100 48L98 96L66 106L62 62Z', '#97a4c6').s('M102 48L126 58L136 86L124 112L98 104L100 70Z', EDGE).s('M36 122L66 108L100 108L112 130L92 152L50 148Z', ROCK[2]);
  a.p('M30 78L44 72M60 60L74 54M108 62L122 72M46 132L78 128', 2.4, 0.5);
  // Head: peaks for a crown, a brow of rock, fire behind the eyes.
  const h = (d: string) => turn(d, 0.05, 190, 100, 1.14, 0, 6);
  a.s(h('M150 112L134 64L154 74L150 34L170 56L182 8L200 48L216 18L222 58L244 40L236 80L254 78L232 118Z'), (_x, _y, k) => [DARK, '#4b5474'][k % 2], { cut: cut.rays(192, 130, 30, 0.01) });
  a.s(h('M156 86L190 72L226 90L228 118L212 144L194 164L174 144L154 118Z'), '#5f6a8c');
  a.s(h('M150 92L188 108L190 124L156 112ZM234 94L198 108L196 124L228 114Z'), DARK).s(h('M190 74L204 104L194 136L182 104Z'), EDGE);
  a.s(h('M158 112L186 122L182 132L164 126Z'), G.gold).s(h('M228 114L200 122L204 132L222 128Z'), G.gold);
  a.s(h('M168 134L192 128L218 134L212 148L176 148Z'), G.gold).s(h('M166 142L178 140L186 147L193 139L200 147L208 140L220 140L212 160L194 172L176 160Z'), '#4b5474');
  a.f(h(circ(174, 122, 2.6) + circ(213, 122, 2.6)), 1, G.white);
  // Fire in the cracks.
  a.p('M126 158L146 176L138 204L154 226M236 170L224 190M84 300L104 316L94 340L108 356M226 300L236 326L228 348M40 164L60 170L70 188M100 164L92 182M262 240L274 256L270 276M138 134L128 160', 4.4, 0.95, MAGMA).p('M126 158L146 176L138 204L154 226M84 300L104 316L94 340L108 356M226 300L236 326L228 348M40 164L60 170L70 188', 1.6, 1, G.straw);
  return a;
};
