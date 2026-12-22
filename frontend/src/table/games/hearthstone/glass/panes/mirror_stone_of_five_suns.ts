import { Cartoon, G, circ, cut, glow, star } from '../draw';

const PLATE = '#3b3f7c', EDGE = '#8e9cc8';
const LIGHT = ['#ffffff', '#ffe27a', '#ff9f4a', '#f27fa8', '#b78af0', '#6fb4ff', '#7fe8e4', '#a8f0a0', '#fff3c0', '#d8f4ff'];

/** Clear Sky: a knight with a mirror for a breast leaps up through the thorns; the light breaks in it, the dark sky opens and five stones shine again. */
export default () => {
  const a = new Cartoon(300, 400, { c: glow(134, 158, 300, [G.white, '#d9f2fb', '#a5dcf4', '#6cbcec', '#3f86d6', '#2c4fae']), cut: cut.rays(134, 158, 20, 0.02, [104, 176, 250]), sun: [134, 158] });
  // thorns drawing back
  a.s('M0 96C14 40 60 6 124 0L0 0Z', '#0e4a5c', { cut: cut.rays(130, 140, 26) }).s('M300 120C294 60 262 18 212 0L300 0Z', '#0e4a5c', { cut: cut.rays(180, 140, 26) }).s('M0 286C22 344 70 384 134 400L0 400Z', '#0e4a5c', { cut: cut.rays(140, 260, 26) }).s('M300 296C286 340 262 374 226 400L300 400Z', '#0e4a5c', { cut: cut.rays(170, 260, 26) });
  // legs in the leap
  a.s('M118 252L160 262C158 284 142 296 118 300L146 330L158 372L132 366L104 334L74 304C70 280 88 258 118 252Z', PLATE, { cut: cut.bands(-0.6, 32) }).s('M72 286C74 266 92 258 110 268L116 298L92 312Z', EDGE);
  a.s('M156 256L198 246C216 270 224 296 232 318L262 372L252 392L228 376L204 334C186 312 166 290 156 256Z', PLATE, { cut: cut.bands(0.5, 32) }).s('M196 290L226 282L236 316L210 326Z', EDGE);
  // ribbons
  a.s('M192 226C222 214 236 226 262 212L272 230C250 246 226 240 200 248Z', G.steel, { cut: cut.bands(1.4, 28) }).s('M194 250C218 252 230 268 254 266L250 286C224 288 210 272 192 270Z', G.steel, { cut: cut.bands(1.7, 28) });
  // arms: one thrown up, one down
  a.s('M168 104C188 86 208 84 224 80L240 106C222 122 200 134 178 138Z', PLATE, { cut: cut.bands(1.2, 26) }).s('M216 74L234 68L250 104L230 114Z', EDGE).s('M232 74L238 58L228 34L242 46L248 26L256 48L272 34L268 56L292 56L272 70L286 86L262 84L250 100Z', PLATE);
  a.s('M96 182C82 200 72 214 58 226L74 250C96 236 112 220 120 204Z', PLATE, { cut: cut.bands(-0.8, 26) }).s('M56 216L82 240L72 256L46 232Z', EDGE).s('M50 230L70 252L60 262L62 286L50 270L42 290L38 266L22 278L30 256L12 254L32 242Z', PLATE);
  // body
  a.s('M92 116C112 84 160 82 182 108C196 140 190 190 176 222L156 244L118 240C98 210 86 156 92 116Z', PLATE, { cut: cut.rays(136, 158, 14, 0.02) });
  a.s('M112 226L186 218L202 250L172 246L156 282L138 250L100 260Z', EDGE, { cut: cut.rays(150, 180, 22, 0.02) });
  // the crest and the shoulder
  a.s('M94 124C80 102 74 72 80 40C96 60 118 72 146 76L170 92L176 114C150 92 120 96 94 124Z', PLATE, { cut: cut.rays(136, 166, 18, 0.01) }).s('M158 100C174 74 190 66 200 48C208 70 206 96 194 118L204 126L184 142C182 124 172 108 158 100Z', EDGE, { cut: cut.rays(160, 150, 18) });
  // the mirror
  a.s('M134 92C168 92 184 126 180 160C176 192 156 214 134 224C112 214 92 192 88 160C84 126 100 92 134 92Z', G.gold, { cut: cut.rays(134, 158, 18, 0.02) }).s('M134 104C160 104 172 130 168 158C164 184 150 202 134 210C118 202 104 184 100 158C96 130 108 104 134 104Z', (_x, _y, k) => LIGHT[k % 10], { cut: cut.rays(134, 150, 10, 0.04), v: 0.05 });
  // the five stones
  const stones: [number, number, string, string][] = [[56, 104, G.orange, '#fff0c0'], [152, 38, G.ruby, '#ffd9d9'], [40, 184, '#22b04c', '#e4ffd8'], [246, 172, '#8a4ae0', '#f0dcff'], [226, 338, G.gold, '#ffffff']];
  for (const [x, y, c, l] of stones) a.s(circ(x, y, 23), c).f(star(x, y, 4, 17, 5), 0.95, l);
  return a.f(star(134, 150, 8, 26, 5), 0.95, '#ffffff').p('M240 62L252 78M252 58L258 74M264 64L264 76', 2, 0.5, '#c8d6f4');
};
