import { Cartoon, G, circ, cut, poly, ramp, turn } from '../draw';

const WHITE = '#f6f0e2';
const at = (d: string, a: number, x: number, y: number, s = 1) => turn(d, a, 0, 0, s, x, y);

/** Call a Retainer: his banner with the diamond on it, his sword drawn across, his white headband flying from the pole. */
export default () => {
  const a = new Cartoon(300, 400, { c: (x, y) => ramp([G.straw, G.gold, G.orange, G.azure, G.cobalt, G.ink], (Math.hypot(x - 262, y - 330) - 20) / 370), cut: cut.rays(290, 372, 30, 0.012, [120, 196, 280, 360]), sun: [200, 210] });
  // the light they come out of
  a.s(circ(290, 372, 74), G.gold, { cut: cut.rays(290, 372, 20, 0.02) }).s(circ(290, 372, 50), G.white);
  // pole and crossbar
  a.s('M86 40L104 38L118 400L98 400Z', G.bark, { cut: cut.bands(0, 62) }).s('M66 56L234 38L236 56L68 76Z', G.umber, { cut: cut.bands(Math.PI / 2, 52) }).s(circ(94, 34, 13), G.gold).s(circ(238, 46, 13), G.gold);
  // his headband, knotted there
  a.s('M96 92C74 66 54 104 32 84C22 76 12 78 2 86L2 112C16 102 26 110 38 116C62 124 74 100 96 114Z', WHITE, { cut: cut.bands(1.35, 32), v: 0.07 }).s('M94 110C78 116 70 146 48 146C32 146 22 136 6 150L12 176C28 162 38 172 56 168C84 162 86 136 102 126Z', G.ice, { cut: cut.bands(1.35, 32) });
  // the cloth
  a.s('M104 68L230 54L242 296C224 286 214 306 196 300C176 292 160 314 142 306C130 302 122 306 114 310Z', WHITE, { cut: cut.bands(-0.1, 80, 6), v: 0.05 });
  a.s('M84 92C88 84 112 84 116 94C120 108 116 124 104 126C90 126 80 110 84 92Z', WHITE).p('M92 98L108 116M106 96L94 114', 2, 0.4);
  // its sign: a square, a diamond within it, a dark heart
  a.s(poly([116, 102], [222, 92], [228, 206], [122, 216]), G.amber, { cut: cut.rays(172, 154, 4) }).s(poly([134, 118], [206, 111], [211, 190], [139, 197]), WHITE).s(poly([171, 114], [208, 152], [174, 194], [136, 156]), G.orange).s(poly([172, 134], [190, 153], [173, 174], [154, 155]), '#5c2a1a');
  // the sword drawn across
  const A = -0.62, X = 92, Y = 322;
  a.s(at('M-98 -11L0 -11L0 11L-98 11Z', A, X, Y), G.ink, { cut: cut.bands(-0.95, 20) }).s(at('M-108 -13L-90 -13L-90 13L-108 13Z', A, X, Y), G.gold);
  a.s(at('M0 -15C90 -8 170 -22 262 -62C216 6 110 28 0 15Z', A, X, Y), G.white, { cut: cut.bands(1, 78), v: 0.04 }).s(at('M0 2C100 14 180 -4 262 -62C216 6 110 28 0 15Z', A, X, Y), G.steel, { cut: cut.bands(1, 66), v: 0.16 });
  a.s(at('M4 -13L26 -12L28 15L4 15Z', A, X, Y), G.gold).s(at(circ(0, 0, 14, 36), A, X, Y), G.gold, { cut: cut.bands(1, 26) }).s(at(circ(0, 0, 6, 17), A, X, Y), G.umber);
  for (const [x, y, t] of [[262, 88, 0.4], [272, 262, -0.5], [44, 226, 0.9], [226, 366, 0.1]]) a.s(at('M-13 0C-4 -10 8 -9 14 0C6 9 -6 9 -13 0Z', t, x, y), G.rose);
  return a.p(at('M-82 -10L-70 10M-66 -10L-54 10M-50 -10L-38 10M-34 -10L-22 10', A, X, Y), 2.4, 0.9, '#c9a24a').p('M118 246L186 238M124 270L170 264', 2, 0.3);
};
