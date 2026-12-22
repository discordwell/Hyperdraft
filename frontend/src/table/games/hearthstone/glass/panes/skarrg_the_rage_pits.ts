import { Cartoon, G, circ, cut, flip, glow, star, tongue, turn } from '../draw';

/** Open the Pit: a ring of sunlit sand deep between red cliffs, a horned skull at its edge, and the hounds let loose. */
export default () => {
  const a = new Cartoon(300, 400, { c: glow(170, 150, 220, [G.white, G.straw, G.gold, G.orange, G.flame]), cut: cut.rays(210, -190, 64, 0.004, [300]), sun: [165, 130] });
  const rock: [string, string][] = [
    ['M-4 30L14 52L30 22L46 74L56 60L66 130L72 236L-4 250Z', G.ruby], ['M-4 104L18 92L32 128L30 262L-4 270Z', G.blood], ['M32 134L52 112L64 156L70 246L30 262Z', G.flame],
    ['M304 14L290 44L280 14L266 62L256 50L246 124L244 230L304 250Z', G.blood], ['M304 96L284 82L272 124L274 258L304 268Z', G.ruby], ['M272 130L254 108L244 160L244 244L274 258Z', G.clay],
  ];
  for (const [d, c] of rock) a.s(d, c, { cut: cut.bands(d.includes('304') ? 0.25 : -0.25, 62) });
  a.s('M-4 30L14 52L30 22L42 60C34 80 18 90 -4 94Z', G.moss, { cut: cut.rays(20, 10, 14) }).s('M304 14L290 44L280 14L268 54C276 76 288 84 304 88Z', G.emerald, { cut: cut.rays(284, 0, 14) });
  a.s(circ(150, 330, 200, 112), G.bark, { cut: cut.rays(150, 330, 26, 0.01) }).s(circ(150, 330, 176, 92), G.amber, { cut: cut.rays(150, 330, 15, 0.03, [112]) }).s(circ(158, 322, 92, 44), G.flame, { cut: cut.rays(158, 322, 9) }).s(circ(158, 320, 68, 31), G.gold);
  for (const [x, y] of [[88, 226], [234, 228]]) a.s(`M${x - 6} ${y}L${x + 6} ${y}L${x + 4} ${y + 34}L${x - 4} ${y + 34}Z`, G.umber).s(tongue(x, y + 8, 26, 50, 4), G.flame);
  const hound = 'M206 34L178 24L166 10L160 -18L148 2L134 -14L132 8L114 -2L116 18L96 10L98 28C80 38 60 38 42 42C26 32 14 16 12 -12C-6 14 -4 44 18 62C18 78 6 90 4 106L10 150L30 150L27 112L40 100L50 150L70 150L60 92C76 96 92 96 104 92L110 114L104 150L124 150L130 116L138 150L158 150L146 108L158 104L150 90L164 86L158 74L188 74L196 62L168 54L202 48Z';
  const jaws = 'M202 48L166 53L193 63Z', at = (d: string, s: number, x: number, y: number) => turn(d, 0, 0, 0, s, x, y), l = (d: string) => flip(d, 206);
  a.s(at(hound, 1.1, 50, 152), G.ink, { cut: cut.bands(1.25, 56) }).s(at(jaws, 1.1, 50, 152), G.ruby).s(at(circ(169, 32, 7, 5), 1.1, 50, 152), G.gold);
  a.f(at('M176 51L180 60L185 50ZM189 49L193 59L198 48Z', 1.1, 50, 152), 1, '#fff8e4').p(at('M158 20L178 30', 1.1, 50, 152), 4.5);
  a.s(at(l(hound), 0.7, 172, 290), G.plum, { cut: cut.bands(-1.25, 44) }).s(at(l(jaws), 0.7, 172, 290), G.ruby).s(at(l(circ(169, 32, 8, 6)), 0.7, 172, 290), G.gold);
  a.s('M-4 360C40 366 76 378 104 404L-4 404Z', G.wine);
  const k = (d: string) => turn(d, 0, 0, 0, 1.22, 0, -84);
  a.s(k('M40 332C20 314 6 288 14 246C-8 268 -14 308 4 340L26 356Z'), G.cream, { cut: cut.bands(0.3, 32) }).s(k('M60 326C76 318 90 300 90 270C110 294 104 326 82 348L64 350Z'), G.cream, { cut: cut.bands(-0.3, 30) });
  a.s(k('M22 342C28 320 58 314 76 328C88 340 92 352 90 362L108 378L106 392L84 398L52 398C32 390 18 366 22 342Z'), G.white).s(k('M48 344C60 336 74 342 76 356C68 368 50 360 48 344Z'), G.ink);
  a.s('M4 112L34 104L36 176L22 164L8 180Z', G.wine).s(star(20, 138, 4, 14, 6), G.gold);
  return a.f(k('M94 372L103 380L95 387Z'), 0.9).p(k('M56 397L58 382M68 397L69 382M80 395L80 382'), 3.4).p(k('M32 338C38 330 46 328 52 330'), 2.6, 0.5);
};
