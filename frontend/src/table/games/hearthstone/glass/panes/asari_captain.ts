import { Cartoon, G, circ, cut, poly, ramp, turn } from '../draw';

const WHITE = '#f3eee6', SHADE = '#c5c8de', SKIN = '#9c5f38', INK = '#2a2148';
const at = (d: string, a: number, x: number, y: number, s = 1) => turn(d, a, 0, 0, s, x, y);
const PETAL = 'M-12 0C-4 -9 8 -8 13 0C6 8 -6 8 -12 0Z';
const FIST = 'M-26 10C-30 -6 -26 -17 -17 -17C-13 -22 -5 -22 -2 -17C2 -22 10 -22 13 -17C18 -20 26 -17 27 -8C29 4 26 15 19 19L-15 21C-22 19 -26 16 -26 10Z';
const FINGERS = 'M-14 -15L-12 5M-1 -16L1 6M13 -15L13 5M-22 9C-8 14 6 12 12 6';

/** Drill Captain: eyes over a white war-mask, bent low behind a blade as broad as his chest. */
export default () => {
  const a = new Cartoon(300, 400, { c: (x, y) => ramp(['#e2578e', '#b23a86', '#7d2f8f', G.plum, '#2f1c63'], (400 - y + Math.abs(x - 150) * 0.3) / 420), cut: cut.bands(-0.62, 46, 7, 50), sun: [140, 130], v: 0.22 });
  // burning towers
  a.s('M0 262L0 118L14 104L20 74L28 104L42 116L44 146L58 150L60 262Z', G.rose, { cut: cut.bands(0, 38), v: 0.2 }).s('M270 400L272 250L284 238L290 216L300 232L300 400Z', G.rose, { cut: cut.bands(0, 38), v: 0.2 });
  // a wisp of golden fire
  a.s('M60 210C30 196 40 160 66 156C44 140 40 106 70 92C62 112 74 126 92 128C74 142 70 158 86 172C70 176 58 190 60 210Z', G.amber, { cut: cut.bands(0.3, 40) });
  // flag
  a.s('M218 22L230 20L236 190L224 190Z', G.gold, { cut: cut.bands(0, 50) }).s('M232 34C252 26 270 44 300 38L294 128C270 134 258 116 236 124Z', WHITE, { cut: cut.bands(1.35, 40), v: 0.06 }).s(circ(264, 80, 24), G.amber, { cut: cut.rays(264, 80, 8) }).s(circ(264, 80, 9), G.white);
  // cloak and body
  a.s('M64 214C100 176 214 172 252 214L272 400L46 400Z', SHADE, { cut: cut.rays(150, 90, 34, 0.02) }).s('M98 210L196 206L206 330L96 330Z', WHITE, { cut: cut.bands(0.05, 34) }).s('M100 224C130 246 170 246 196 220L200 238C170 264 126 264 98 242Z', G.gold, { cut: cut.bands(Math.PI / 2, 34) });
  a.s('M58 344L150 330L142 400L40 400Z', G.amber).s('M68 354L138 343L132 372L60 380Z', WHITE);
  // far shoulder and arm
  a.s('M96 196C66 194 42 216 38 250L84 272L108 236Z', G.amber).s('M92 206C70 206 54 222 50 244L82 260L98 232Z', WHITE).s('M34 258L82 276L78 324L30 316Z', WHITE, { cut: cut.bands(0.3, 26) });
  // side plates of the helm
  a.s('M84 104L58 122L44 196L88 208L104 152Z', G.amber).s('M82 118L68 130L58 186L82 193L94 150Z', WHITE).s('M198 104L226 120L250 190L204 210L184 152Z', G.amber).s('M200 118L217 130L234 182L209 195L194 150Z', WHITE);
  // face: a band of brown skin, then the mask
  a.s('M94 112L190 112L190 168L94 168Z', SKIN).s('M92 152L122 158L141 170L162 158L192 152L190 188C182 210 160 226 142 236C124 226 102 210 95 188Z', WHITE).s('M141 170L162 158L192 152L190 188C182 210 160 226 142 236Z', SHADE);
  a.s('M88 148L122 155L141 168L162 155L196 148L194 160L163 170L141 184L121 170L90 160Z', G.gold, { cut: cut.rays(141, 100, 15, 0.02) });
  // bowl, brow band, horns, spike
  a.s('M84 108C82 66 108 42 142 42C178 42 204 66 200 108Z', WHITE, { cut: cut.rays(142, 130, 13, 0.04) }).s('M78 118C96 92 190 92 206 118L200 134C176 122 160 126 142 144C124 126 108 122 84 134Z', G.gold, { cut: cut.rays(142, 210, 26, 0.02) });
  a.s('M112 106C84 98 68 68 74 30C86 58 100 74 128 84Z', G.gold, { cut: cut.bands(0.2, 38) }).s('M172 106C200 98 216 70 212 36C200 60 184 74 156 84Z', G.gold, { cut: cut.bands(-0.2, 38) }).s(poly([142, 4], [157, 58], [142, 84], [127, 58]), G.amber, { cut: cut.bands(Math.PI / 2, 142) }).s('M142 84C154 90 156 108 142 124C128 108 130 90 142 84Z', G.ruby);
  // the broad blade
  const A = -0.72, X = 108, Y = 318;
  a.s(at('M0 -20C90 -52 190 -60 262 -50C250 -10 210 24 150 32C90 36 40 28 0 20Z', A, X, Y), G.white, { cut: cut.bands(1, 84), v: 0.05 }).s(at('M0 -20C90 -52 190 -60 262 -50C250 -34 226 -20 190 -14C120 -4 60 2 0 4Z', A, X, Y), G.azure, { cut: cut.bands(1, 70), v: 0.2 }).s(at('M0 -4C70 -18 130 -24 196 -28C186 -18 176 -16 160 -12C110 -4 60 4 0 8Z', A, X, Y), INK, { cut: cut.bands(1, 70) });
  // near arm across, hands on the hilt
  a.s('M236 262C266 270 282 300 268 330L236 352L206 326Z', SHADE, { cut: cut.bands(0.7, 30) }).s('M250 330L232 372L132 380L128 340L212 324Z', WHITE, { cut: cut.bands(1.45, 38) }).s('M148 336L128 340L132 382L152 379Z', G.gold);
  a.s(at('M-88 -10L0 -10L0 10L-88 10Z', A, X, Y), G.umber, { cut: cut.bands(-0.8, 20) }).s(at(circ(0, 0, 20, 44), A, X, Y), G.amber, { cut: cut.rays(X, Y, 10, 0.03) }).s(at(circ(0, 0, 9, 20), A, X, Y), G.umber);
  a.s(at(FIST, A, 70, 346, 1.02), '#4a3a78').p(at(FINGERS, A, 70, 346, 1.02), 2.6, 0.95, '#d5c8f4').s('M112 358C104 348 114 338 124 340L136 346L134 380L118 380C106 378 104 366 112 358Z', '#4a3a78');
  // the eyes
  a.f('M94 124C112 122 126 128 142 146C158 128 172 122 190 124L190 134C172 132 160 138 142 156C124 138 112 132 94 134Z', 0.5).f('M100 143C110 136 124 142 130 154C118 156 106 152 100 143Z', 1, '#fff8ea').f('M184 143C174 136 160 142 154 154C166 156 178 152 184 143Z', 1, '#fff8ea').f(circ(117, 148, 4.6), 1).f(circ(167, 148, 4.6), 1);
  a.p('M94 132L132 151', 5.5).p('M190 132L152 151', 5.5).p('M100 144C108 152 118 156 130 155M184 144C176 152 166 156 154 155', 2);
  a.p('M108 176L112 200M122 182L126 214M176 176L172 200M160 182L157 214', 2.4, 0.4).p('M114 60C106 72 102 84 102 96M170 60C178 72 182 84 182 96', 2, 0.35);
  for (const [x, y, t] of [[30, 48, 0.4], [250, 160, -0.5], [20, 290, 0.8], [286, 178, 0.2]]) a.s(at(PETAL, t, x, y), G.rose);
  return a;
};
