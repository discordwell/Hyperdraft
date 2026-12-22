import { Cartoon, G, TAU, cut, type Cut } from '../draw';

const PLATE = '#1a2358', EDGE = '#2c6a92', RIM = '#58e0c0';
/** The arms of a whirl, round (cx, cy). */
const whirl = (cx: number, cy: number, n: number): Cut => (x, y) => {
  const r = Math.hypot(x - cx, y - cy) + 1, a = Math.atan2(y - cy, x - cx) / TAU;
  return r < 24 ? 99 : Math.floor(((((a + Math.log(r) * 0.42) % 1) + 1) % 1) * n) + 100 * (r > 128 ? 2 : 1);
};
const SKY = ['#0d6a52', '#2fc08c', '#0b4a4a', '#1a9a70'];

/** Eye of the Storm: an armoured fiend with hair of gold fire crouches before the green whirl, lightning in his fist for a sword. */
export default () => {
  const a = new Cartoon(300, 400, { c: (_x, _y, k) => (k === 99 ? '#f2ffe0' : SKY[k % 4]), cut: whirl(244, 226, 12), sun: [240, 220] });
  // hair of fire, blown back
  a.s('M154 118C124 126 96 118 82 104C72 96 60 96 48 102C60 78 92 74 110 86C126 96 144 98 162 102Z', G.orange, { cut: cut.bands(1.4, 50) }).s('M170 110C138 106 106 92 94 72C86 60 74 56 58 58C76 36 110 42 124 60C140 80 160 84 180 96Z', G.gold, { cut: cut.bands(1.1, 48) });
  a.s('M180 106C150 94 130 78 122 56C116 40 122 24 110 8C138 16 148 40 158 56C168 72 186 84 190 102Z', G.amber, { cut: cut.bands(0.5, 40) }).s('M186 104C168 82 158 58 168 36C174 22 170 10 160 0C192 6 202 34 194 56C188 74 200 88 200 104Z', G.gold, { cut: cut.bands(0.1, 42) });
  // legs
  a.s('M94 256L60 280L20 330L0 400L78 400L104 340L130 300Z', PLATE, { cut: cut.bands(-0.6, 34) }).s('M40 262L88 248L74 292L22 336Z', EDGE, { cut: cut.bands(0.9, 26) });
  a.s('M110 262L176 258C202 276 212 306 208 330L186 400L132 400L128 330Z', PLATE, { cut: cut.bands(-0.3, 34) }).s('M146 304L178 282L212 306L206 354L172 396L150 352Z', EDGE, { cut: cut.rays(176, 274, 12, 0.02) });
  // far arm, clawed
  a.s('M206 154C230 160 250 178 256 200L276 238L256 250L236 222C220 208 206 198 198 188Z', PLATE, { cut: cut.bands(0.8, 26) }).s('M250 236L276 226L290 246L298 276L286 266L284 288L272 268L264 288L260 266L246 276L248 252Z', EDGE);
  // body
  a.s('M98 158L218 152C218 186 200 214 176 230L172 264L104 268C104 230 92 194 98 158Z', PLATE, { cut: cut.rays(160, 280, 16, 0.02) }).s('M112 176L158 196L206 168L198 196L162 226L122 206Z', EDGE, { cut: cut.rays(160, 170, 14, 0.02) }).s('M152 188L168 188L172 220L160 238L150 222Z', RIM);
  // shoulders: a horned one, a spiked one
  a.s('M118 164C96 158 62 154 26 160C44 144 40 130 12 122C30 116 40 106 34 84C32 66 40 50 56 40C54 70 70 88 98 92C124 100 134 130 128 160Z', EDGE, { cut: cut.rays(140, 170, 26, 0.01) }).s('M66 104C94 100 118 116 128 160L98 144Z', RIM);
  a.s('M198 150C200 104 210 62 218 26C232 60 240 100 236 122L252 112C256 138 240 160 212 170Z', EDGE, { cut: cut.rays(200, 180, 20, 0.02) });
  // near arm and fist
  a.s('M84 148C54 154 30 172 18 196L44 230C60 208 84 196 104 190Z', PLATE, { cut: cut.bands(-0.9, 26) }).s('M18 190C10 210 14 226 28 236L88 250L94 220L58 210L44 194Z', EDGE, { cut: cut.bands(1.35, 26) });
  // the lightning he holds
  a.s('M104 214L148 222L142 206L176 230L186 216L196 246L216 242L220 268L246 276L300 334L300 344L238 314L214 318L206 300L180 304L176 282L146 288L150 262L104 250Z', '#e9fff2', { cut: cut.bands(-0.75, 48), v: 0.05 });
  a.s('M82 212C92 198 122 198 132 212C140 230 134 252 118 258C98 262 82 252 78 236Z', EDGE);
  // helmet: brow, wings, beak
  a.s('M126 128C126 100 144 88 168 90C196 92 212 108 208 134C202 164 184 186 170 198C146 184 130 158 126 128Z', PLATE);
  a.s('M168 140L118 74C114 112 118 142 142 162L166 200L160 160Z', EDGE, { cut: cut.bands(0.7, 38) }).s('M168 140L224 72C228 112 218 142 196 160L170 200L176 160Z', EDGE, { cut: cut.bands(-0.7, 38) });
  a.s('M156 88L170 68L184 90L180 122L168 142L160 122Z', G.gold).s('M158 164L168 146L180 164L169 204Z', RIM);
  a.s('M130 132L158 152L154 164L138 154Z', G.gold).s('M210 130L180 152L184 164L202 152Z', G.gold);
  a.p('M126 126L160 151M214 124L178 151', 5, 0.95).p('M92 208L96 250M106 204L110 254M120 206L124 250', 2.6, 0.7);
  return a.p('M34 176L52 190L44 206M20 300L44 288M182 300L178 340L190 356', 3, 0.7, '#8ff5d6').p('M190 250L210 262L228 286L256 298', 3.4, 0.8, '#46d8a8');
};
