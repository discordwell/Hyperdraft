import { Cartoon, G, circ, cut, glow, poly, tongue, turn } from '../draw';

const WHITE = '#f5efe2', SHADE = '#cfc6c0', INK = '#2c2a4e';
const at = (d: string, a: number, x: number, y: number, s = 1) => turn(d, a, 0, 0, s, x, y);

const FIST = 'M-26 10C-30 -6 -26 -17 -17 -17C-13 -22 -5 -22 -2 -17C2 -22 10 -22 13 -17C18 -20 26 -17 27 -8C29 4 26 15 19 19L-15 21C-22 19 -26 16 -26 10Z';
const FINGERS = 'M-14 -15L-12 5M-1 -16L1 6M13 -15L13 5M-22 9C-8 14 6 12 12 6';

/** Candle Priestess: a white mask with red eyes in a golden ring, a saw-toothed blade raised, candles burning in the air. */
export default () => {
  const a = new Cartoon(300, 400, { c: glow(166, 124, 310, [G.white, G.straw, '#c4e6b8', '#7fd0b4', G.teal, '#5a6ab0', G.violet]), cut: cut.rays(166, 124, 20, 0.03, [76, 122, 180, 250]), sun: [166, 124], v: 0.18 });
  // ribbons in the wind
  a.s('M200 196C240 170 276 190 288 222C298 262 270 296 234 292C262 280 270 254 260 232C250 212 226 210 206 224Z', WHITE, { cut: cut.rays(232, 246, 13, 0.02), v: 0.08 }).s('M104 262C60 236 24 262 18 300C14 340 40 366 72 372C54 344 44 322 56 300C66 284 88 282 108 292Z', WHITE, { cut: cut.rays(80, 316, 13, 0.02), v: 0.08 });
  // the ring behind her head
  a.s(circ(166, 122, 74), G.amber, { cut: cut.rays(166, 122, 16, 0.03) }).s(circ(166, 122, 59), G.straw, { cut: cut.rays(166, 122, 16, 0.03), v: 0.06 });
  for (const t of [-2.75, -2.1, -1.04, -0.39]) a.s(at('M-6 -92L6 -92L6 -80L18 -80L18 -68L-6 -68Z', t + Math.PI / 2, 166, 122), G.bark);
  // robe
  a.s('M112 300L218 296C250 330 268 366 274 400L56 400C66 360 86 326 112 300Z', '#2f6f86', { cut: cut.rays(164, 200, 30, 0.01), v: 0.22 }).s('M196 330C222 326 240 344 246 400L190 400Z', G.amber, { cut: cut.bands(0, 28) });
  // the far arm, its hand held open
  a.s('M214 208C244 208 260 234 256 262L226 270L206 240Z', G.amber, { cut: cut.bands(-0.4, 24) }).s('M224 264L254 258L268 292L240 304Z', WHITE).s('M238 298L268 286L274 302L246 314Z', G.gold).s('M248 308L272 298C284 304 292 314 298 326C300 334 292 336 288 330L282 324C288 334 290 342 288 350C284 356 278 352 277 344L272 332C272 342 272 350 266 354C260 354 258 346 260 338L258 328C250 324 246 316 248 308Z', INK);
  // breastplate
  a.s('M108 206L222 202C224 240 214 270 216 304L112 306C116 270 104 240 108 206Z', WHITE, { cut: cut.rays(166, 60, 36, 0.01) }).s('M116 218L166 236L216 214L212 246L166 282L120 250Z', G.gold).s('M130 230L166 246L202 228L198 242L166 266L134 246Z', SHADE).s(circ(166, 250, 14), G.orange);
  a.s('M106 294L222 290L224 312L106 316Z', G.amber, { cut: cut.bands(Math.PI / 2, 24) }).s(circ(168, 330, 33), G.gold).s(circ(168, 330, 23), G.white).s('M158 360L178 360L190 400L146 400Z', WHITE, { cut: cut.bands(Math.PI / 2, 14) });
  // neck, hood, plume
  a.s('M134 180L198 180L206 212L166 236L126 214Z', INK).s('M150 72C142 48 142 24 134 2C152 10 158 10 166 2C174 10 184 10 200 2C190 26 190 48 184 72Z', WHITE, { cut: cut.rays(167, 130, 34, 0.01), v: 0.08 }).s('M146 62L188 62L186 78L148 78Z', G.gold);
  a.s('M118 132C114 96 134 72 166 72C200 72 220 96 214 132L222 190L200 206L132 206L112 190Z', SHADE, { cut: cut.rays(166, 40, 24, 0.02) });
  // the mask
  a.s('M126 124C126 98 142 84 166 84C190 84 206 98 206 124C208 146 200 168 188 186L168 218L146 186C134 168 124 146 126 124Z', WHITE).s('M166 84C190 84 206 98 206 124L166 142L126 124C126 98 142 84 166 84Z', '#e8d9b8', { cut: cut.bands(Math.PI / 2, 166) }).s(poly([166, 92], [177, 112], [166, 134], [155, 112]), G.gold);
  a.s('M130 134C144 134 156 142 163 154C150 160 136 154 130 134Z', G.ruby).s('M202 134C188 134 176 142 170 154C183 160 197 154 202 134Z', G.ruby);
  // the blade, stepped like a temple wall
  const A = -1.815, X = 108, Y = 306;
  a.s(at('M0 -18L40 -21L40 -33L84 -29L84 -40L130 -35L130 -44L178 -37L178 -44L226 -35L226 -41L264 -29L290 -8L278 14L240 18L240 27L196 22L196 33L150 26L150 36L104 28L104 36L58 26L58 32L0 20Z', A, X, Y), '#2b2c56', { cut: cut.bands(-0.25, 50), v: 0.26 });
  a.s(at('M0 2L44 -4L44 9L90 4L90 -10L138 -10L138 7L186 3L186 -11L236 -8L262 -4L290 -8L278 14L240 18L240 27L196 22L196 33L150 26L150 36L104 28L104 36L58 26L58 32L0 20Z', A, X, Y), '#8a93bd', { cut: cut.bands(-0.25, 50), v: 0.2 });
  // sword arm coming forward
  a.s('M132 206C104 200 82 214 78 240L116 268L144 244Z', G.amber, { cut: cut.bands(0.5, 26) }).s('M82 288L132 262L150 290L108 324Z', G.gold).s('M104 330L124 316L136 372L120 384Z', INK).s(at(FIST, -0.25, 110, 316, 1.08), '#4a4678').p(at(FINGERS, -0.25, 110, 316, 1.08), 2.6, 0.9, '#cfd3f4');
  // candles crossed in the air
  for (const [x, y, t] of [[258, 96, 0.5], [246, 96, -0.42], [110, 58, 0.2]]) a.s(at('M-10 -26L10 -26L10 36L-10 36Z', t, x, y), G.cream).s(at(tongue(0, -26, 23, 46, 0), t, x, y), G.amber);
  // painted: the lids, the slit of the mask
  a.f(circ(149, 147, 3.4) + circ(184, 147, 3.4), 1, '#ffe08a').p('M126 129C142 128 156 138 164 152', 5).p('M206 129C190 128 176 138 169 152', 5).p('M166 156L167 212', 3.4).p('M140 172C148 178 154 186 158 196M194 172C186 178 180 186 176 196', 2.2, 0.45);
  return a.f('M188 100C202 116 204 150 186 184L168 214L168 168C184 160 196 140 188 100Z', 0.13).p('M158 322C164 316 174 316 180 322', 2, 0.4);
};
