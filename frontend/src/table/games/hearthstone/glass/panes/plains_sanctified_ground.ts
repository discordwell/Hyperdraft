import { Cartoon, G, circ, cut, poly, ramp, star, turn } from '../draw';

const GOLD = '#f3cf77', SHADE = '#b07a34', DARK = '#3a2b58';
const at = (d: string, a: number, x: number, y: number, s = 1) => turn(d, a, 0, 0, s, x, y);

/** Break of Day: a knight in gold thrusts up his sword, and the morning bursts out of its point over everything. */
export default () => {
  const a = new Cartoon(300, 400, { c: (x, y) => ramp([G.white, G.gold, G.amber, G.flame, '#b0243c', G.wine, G.plum, '#331a5c'], Math.hypot(x - 96, y - 104) / 300), cut: cut.rays(96, 104, 26, 0.02, [96, 150, 216, 290]), sun: [96, 104] });
  // long beams
  for (const [t, l] of [[-0.15, 230], [0.62, 190], [1.72, 210], [2.5, 180], [-1.0, 200], [-2.2, 180], [3.05, 160]]) a.s(at(`M0 -9L${l} -2L${l} 2L0 9Z`, t, 96, 104), G.straw);
  // the meadow, and a ring of light run out over it
  a.s('M0 400L0 338C70 316 220 318 300 342L300 400Z', G.moss, { cut: cut.bands(-1.1, 34), v: 0.24 }).s('M30 372C60 344 236 340 276 370C250 398 60 402 30 372ZM62 372C86 386 226 384 244 370C214 358 92 358 62 372Z', G.gold, { cut: cut.bands(Math.PI / 2, 44) });
  // cape
  a.s('M176 214C130 216 96 262 24 262C46 278 50 296 40 330C84 300 110 330 160 326L210 300Z', G.ruby, { cut: cut.rays(210, 206, 34, 0.01), v: 0.2 });
  // legs
  a.s('M160 316L202 310L196 356L172 400L132 400L146 356Z', GOLD, { cut: cut.bands(0.3, 32) }).s('M204 312L248 306L262 346L250 380L262 400L214 400L212 356Z', SHADE, { cut: cut.bands(-0.2, 32) }).s(poly([170, 334], [190, 352], [172, 380], [150, 358]), G.straw);
  a.s('M156 296L250 288L262 328L226 320L208 356L186 326L148 334Z', G.blood, { cut: cut.rays(206, 240, 26) });
  // breast
  a.s('M156 206L250 200C258 240 250 270 246 296L160 302C160 270 146 240 156 206Z', GOLD, { cut: cut.bands(0.1, 46) }).s('M206 204L250 200C258 240 250 270 246 296L208 300Z', SHADE, { cut: cut.bands(-0.1, 46) }).s('M166 218L206 240L244 214L236 246L206 272L174 250Z', G.straw).s('M156 288L250 282L250 304L158 308Z', DARK, { cut: cut.bands(Math.PI / 2, 32) }).s(circ(204, 296, 13), G.gold);
  // the arm that lifts the sword
  a.s('M160 204C140 210 122 238 126 262L158 254L180 222Z', SHADE).s('M122 230L148 238L142 268L112 270L84 236L104 214Z', GOLD, { cut: cut.bands(-0.7, 28) }).s('M80 218L106 206L118 232L92 246Z', G.amber);
  a.s('M190 192C164 172 134 186 126 214L146 236L188 226Z', G.straw, { cut: cut.rays(180, 240, 22) }).s(circ(158, 218, 14), G.amber);
  // the sword and the burst
  a.s('M88 176L104 176L108 266L98 280L88 266Z', G.umber, { cut: cut.bands(0, 32) });
  a.s(star(96, 100, 12, 92, 40, -1.7), G.amber, { cut: cut.rays(96, 100, 12, 0.02) }).s(star(96, 100, 8, 74, 30), G.straw).s(poly([96, 8], [112, 96], [104, 172], [88, 172], [80, 96]), G.white).s(poly([96, 48], [103, 100], [96, 150], [89, 100]), G.gold);
  a.s('M62 164L78 172L114 172L130 164L126 186L66 186Z', G.gold, { cut: cut.bands(Math.PI / 2, 32) });
  a.s('M76 200C74 190 84 186 92 190L112 192C122 194 122 204 118 208C124 214 120 222 114 222C116 230 110 236 104 234L86 236C74 234 72 218 76 200Z', DARK).p('M88 206L116 208M86 220L112 222', 2.6, 0.9, '#f3cf77');
  // helm with a cross of light, and the ring over it
  a.s('M176 88C176 70 254 66 256 86C256 104 178 108 176 88ZM194 88C200 96 236 94 240 86C234 78 198 80 194 88Z', G.gold, { cut: cut.bands(Math.PI / 2, 26) });
  a.s('M184 184L236 180L246 206L212 226L176 210Z', G.blood).s('M182 138C184 116 202 106 220 108C240 110 250 126 248 146L242 190L212 210L188 194C182 180 178 160 182 138Z', GOLD).s('M220 108C240 110 250 126 248 146L242 190L212 210L208 150Z', SHADE).s('M182 142L198 146L198 112L210 108L212 148L236 142L236 156L212 162L210 208L198 200L198 160L182 156Z', G.white);
  // the near shoulder, and the shield like a door
  a.s('M232 198C254 180 284 192 292 216L286 250L240 236Z', G.straw, { cut: cut.rays(240, 260, 22) });
  a.s('M222 238L270 196L300 206L300 356L272 372L226 316Z', G.amber).s('M234 244L272 210L300 220L300 342L274 356L238 310Z', '#59527e', { cut: cut.bands(0.5, 40), v: 0.3 }).s(poly([270, 246], [290, 276], [272, 314], [250, 282]), G.gold);
  return a.p('M190 170L194 190M226 168L222 196', 2.2, 0.5).p('M36 268C70 276 110 262 150 246M52 300C90 290 120 300 156 290', 2.2, 0.35, '#3a0614').p('M20 352L28 336M50 346L56 330M288 350L284 334M12 384L22 366', 3, 0.5, '#20401a');
};
