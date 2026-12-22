import { Cartoon, G, circ, cut, glow, poly } from '../draw';

const STONE = '#d2a144', SHADE = '#8a5a26', DEEP = '#4a2c1c';
const RAYS = [G.blood, G.wine, G.ruby, '#2f5a3c', G.blood, '#5a1238', G.ruby, G.wine, '#1f4a40'];
const coil = (x: number, y: number, r: number) =>
  `M${x - r} ${y + r * 0.9}C${x - r * 1.3} ${y - r * 0.4} ${x - r * 0.3} ${y - r * 1.2} ${x + r * 0.5} ${y - r * 0.8}C${x + r * 1.3} ${y - r * 0.2} ${x + r * 0.7} ${y + r * 0.8} ${x} ${y + r * 0.6}C${x - r * 0.6} ${y + r * 0.3} ${x - r * 0.3} ${y - r * 0.35} ${x + r * 0.15} ${y - r * 0.2}`;

/** Stone Elder: a tomb that stood up: a coffin lid for a breast, a visor for a face, one fist in the air, and a hook of fire driven through his shoulder. */
export default () => {
  const a = new Cartoon(300, 400, { c: (x, y, k) => (Math.hypot(x - 180, y - 200) < 116 ? G.flame : RAYS[(k & 63) % 9]), cut: cut.rays(180, 200, 18, 0.01, [116]), sun: [200, 170] });
  // far leg
  a.s('M194 268L246 252L266 292L254 322L200 326Z', SHADE, { cut: cut.bands(-0.3, 26) }).s('M204 312L262 286L286 292L300 344L300 400L196 400Z', STONE, { cut: cut.bricks(54, 40) });
  // far arm
  a.s('M222 112L262 104L280 134L270 172L234 186Z', SHADE, { cut: cut.bands(-0.5, 28) }).s('M236 196L268 172L298 188L300 236L274 256L242 244Z', STONE, { cut: cut.bands(1.2, 22) });
  // body
  a.s('M96 176L142 60L158 34L220 42L236 152L238 246L206 324L128 324L92 240Z', DEEP, { cut: cut.bands(0.3, 44) });
  // near leg
  a.s('M34 300L112 312L104 400L0 400L0 372Z', SHADE, { cut: cut.bands(0.18, 32) }).s('M54 274C58 238 88 226 122 238L132 276L116 316L48 304Z', STONE);
  // the lid of the coffin
  a.s('M146 120L220 130L234 198L200 306L132 300L114 190Z', STONE, { cut: cut.rays(214, 204, 11, 0.03) }).s('M130 292L202 298L200 318L134 312Z', SHADE);
  // the head: a stone box with a slot
  a.s('M148 58L214 66L224 134L138 122Z', SHADE).s('M150 26L212 34L218 70L144 62Z', STONE, { cut: cut.bands(1.7, 34) }).s('M156 72L206 78L212 124L150 116Z', '#2a1420');
  a.s('M160 80L182 90L204 84L190 98L188 122L174 120L172 96Z', G.amber);
  // near arm: shoulder, upper arm, forearm, fist
  a.s('M58 138L108 126L118 164L76 184Z', SHADE, { cut: cut.bands(-0.3, 26) }).s('M72 104C88 74 124 74 140 104L132 140L108 152L72 132Z', STONE);
  a.s('M8 128L66 114L84 166L64 190L14 182L0 160Z', SHADE, { cut: cut.bands(-0.2, 26) });
  a.s('M20 52L52 38L80 58L86 88L70 114L24 124L4 92Z', STONE, { cut: cut.bands(-1.25, 22) }).s('M50 92L84 72L98 88L92 104L60 116Z', G.amber);
  // the hook of fire
  a.s('M184 218L200 204L194 186L208 192L212 172L220 184C228 162 244 144 254 122C264 100 262 84 252 82C242 82 246 94 254 102C234 108 216 88 226 60C238 30 284 28 296 68C306 106 290 138 268 160C252 176 244 188 236 198L252 204L234 212L236 230L220 220L210 238L206 220Z', glow(216, 206, 170, [G.white, '#fff0a0', G.gold, G.orange, G.flame]), { cut: cut.rays(196, 90, 11, 0.02), v: 0.05 });
  // what flies about
  for (const q of [[[10, 214], [34, 204], [46, 224], [30, 244], [12, 238]], [[60, 6], [84, 2], [92, 20], [72, 30]], [[136, 346], [160, 340], [172, 360], [150, 374], [134, 366]], [[118, 30], [134, 40], [126, 56], [112, 48]]] as [number, number][][]) a.s(poly(...q), SHADE);
  a.p(coil(168, 172, 25), 7, 0.75, '#5a3212').p(coil(168, 252, 19), 6, 0.75, '#5a3212').p(coil(106, 112, 14), 5.5, 0.75, '#5a3212').p(coil(90, 272, 17), 5.5, 0.75, '#5a3212');
  a.f('M156 90L170 96L169 106L156 102ZM194 98L208 94L209 106L194 109Z', 1, '#ffb43a').p('M154 86L172 95M192 97L210 90', 4, 0.95);
  return a.p('M128 206L142 214L138 232M214 150L204 160M150 286L160 276L176 280', 2.2, 0.5).f(circ(262, 268, 4) + circ(16, 270, 4) + circ(286, 156, 3.5) + circ(120, 344, 4), 0.85, DEEP);
};
