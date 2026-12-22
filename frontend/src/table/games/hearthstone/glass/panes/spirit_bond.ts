import { Cartoon, G, circ, cut, flip, glow, turn } from '../draw';

// A spirit rising like smoke, with a wolfish head looking right; it stands on (-10, 140), its brow at the origin.
const BEAST = 'M-10 140C-44 110 -56 76 -46 46L-72 42L-50 20L-74 2L-44 -8L-58 -50L-30 -34L-24 -72L2 -34C16 -32 30 -22 44 -14L66 -6C70 4 66 12 58 12L22 12L52 26C50 38 40 42 28 40L6 42C14 74 12 112 -10 140Z';
const EYE = 'M-4 -18L28 -9L10 4Z';

/** Call a Spirit: an open hand, and out of its light rise four beasts of smoke: fire, stone, rain and storm. */
export default () => {
  const a = new Cartoon(300, 400, { c: glow(150, 270, 290, [G.straw, '#4fc98a', G.emerald, '#0d5a4c', '#0b2f3c']), cut: cut.rays(150, 268, 20, 0, [120, 206]), sun: [150, 250] });
  const beasts: [number, number, number, number, string, boolean][] = [
    [242, 200, 0.95, 0.86, '#3f97ee', false], [58, 200, -0.95, 0.86, G.flame, true],
    [218, 92, 0.3, 1.0, G.gold, false], [82, 92, -0.3, 1.0, '#46dccc', true],
  ];
  for (const [x, y, t, s, c, left] of beasts) {
    const at = (d: string) => turn(left ? flip(d, 0) : d, t, 0, 0, s, x, y);
    a.s(at(BEAST), c, { cut: cut.rings(x, y, [66 * s, 100 * s]) }).f(at(EYE), 0.95, '#ffffff').f(at(circ(13, -8, 5)), 0.95);
  }
  // the hand
  a.s('M104 400L112 356L188 356L196 400Z', G.umber, { cut: cut.bands(0.12, 22) }).s('M108 344L192 344L196 362L104 362Z', G.violet);
  a.s('M112 346C104 326 98 312 82 296C68 286 60 270 70 264C82 260 96 272 108 284L104 236C102 220 120 218 124 234L130 270L134 218C136 204 154 204 156 218L158 270L168 226C172 212 188 216 188 230L182 276L196 252C204 240 218 246 214 260C208 290 202 322 188 346Z', G.cream);
  a.s(circ(150, 306, 25), G.gold, { cut: cut.rays(150, 306, 8) }).s(circ(150, 306, 12), G.white);
  return a.p('M108 284C112 294 116 300 120 304M130 270L132 282M158 270L156 282M182 276L176 286', 3, 0.7).p('M108 256L120 254M138 238L152 238M170 246L184 249M198 268L208 272M84 284L92 276', 2.2, 0.45).p('M118 332C134 342 166 342 182 332', 2.4, 0.5);
};
