import { Cartoon, G, circ, cut, fall, feather, flip, turn } from '../draw';

const COAT = '#1c4a72', WIND = '#4fe0dc', HAIR = '#33509c';
// A spirit like smoke with a wolfish head, looking right, its brow at the origin.
const BEAST = 'M-10 140C-44 110 -56 76 -46 46L-72 42L-50 20L-74 2L-44 -8L-58 -50L-30 -34L-24 -72L2 -34C16 -32 30 -22 44 -14L66 -6C70 4 66 12 58 12L22 12L52 26C50 38 40 42 28 40L6 42C14 74 12 112 -10 140Z';
const EYE = 'M-2 -16L26 -8L10 2Z';

/** Four Winds: a boy with his hair on end shouts the four winds out of the dark, a blade of wind in one hand and their sign over the other. */
export default () => {
  const a = new Cartoon(300, 400, { c: fall(0, 400, ['#191a56', '#1f2f7c', '#28489a', '#243a86']), cut: cut.bands(-1.1, 40, 8, 40), sun: [150, 150] });
  // the four winds: fire, stone, rain, storm
  const winds: [number, number, number, number, string, boolean][] = [
    [62, 82, -0.5, 0.74, G.flame, true], [44, 176, -1.0, 0.66, WIND, true], [246, 64, 0.6, 0.7, G.gold, false], [246, 304, 1.2, 0.72, '#5aa8f4', false],
  ];
  for (const [x, y, t, s, c, left] of winds) {
    const at = (d: string) => turn(left ? flip(d, 0) : d, t, 0, 0, s, x, y);
    a.s(at(BEAST), c, { cut: cut.rings(x, y, [66 * s, 112 * s]) }).f(at(EYE), 0.95, '#ffffff').f(at(circ(12, -7, 4.5)), 0.95);
  }
  // legs and the split coat
  a.s('M108 306L196 302C228 312 252 336 262 400L190 400L156 356L120 400L36 400C48 350 74 320 108 306Z', '#232a6c', { cut: cut.rays(152, 260, 20, 0.02) });
  a.s('M106 286L200 280L226 318L186 326L166 306L150 366L120 354L132 306L98 330L70 318Z', COAT, { cut: cut.rays(152, 240, 24, 0.02) });
  // the sword arm, and its blade of wind
  a.s('M104 204C84 212 70 236 58 262L78 282C98 268 116 250 126 230Z', COAT, { cut: cut.bands(-0.8, 28) }).s('M54 258L82 280L74 294L46 272Z', G.gold).s('M34 270C44 262 62 270 70 284C70 298 56 306 44 302C32 294 28 282 34 270Z', '#f3c39c');
  a.s('M62 236C14 238 -2 306 34 346C60 372 98 366 110 342C82 354 52 340 44 310C38 282 46 256 62 236Z', '#d9fff6', { cut: cut.rays(80, 300, 12, 0.02) });
  // the arm thrown out, the open hand
  a.s('M190 196C214 200 228 210 244 216L238 250C212 252 192 244 178 232Z', COAT, { cut: cut.bands(1.3, 24) }).s('M234 210L250 208L254 250L236 252Z', G.gold);
  a.s('M250 212L246 192L250 164L258 164L260 188L270 156L278 158L274 192L290 168L297 174L284 204L298 204L298 212L280 224L264 244L252 246Z', '#f3c39c');
  // body
  a.s('M108 196L196 190C202 220 196 250 200 284L104 290C110 256 98 226 108 196Z', COAT, { cut: cut.bands(0.05, 34) }).s('M102 262L200 256L204 280L102 286Z', G.violet, { cut: cut.bands(1.6, 34) }).s('M126 208L152 200L176 206L172 236L150 254L130 238Z', G.gold, { cut: cut.rays(150, 226, 6, 0.08) });
  a.s('M88 216C90 196 106 184 126 190L128 214L96 230Z', '#2f6ea0').s('M178 186C202 178 220 188 226 212L198 222L176 210Z', '#2f6ea0', { cut: cut.bands(1.1, 22) });
  a.s('M112 176L150 194L190 172L198 196L152 214L108 198Z', G.violet);
  // head
  a.s('M106 118C102 146 118 176 146 186C172 184 192 158 194 128L186 96L116 92Z', '#f6cda6').s('M112 126C100 118 92 128 98 142C102 152 110 154 114 150Z', '#f3c39c');
  a.s('M148 162C154 152 172 148 180 154C180 166 172 176 160 176C152 174 148 168 148 162Z', G.blood);
  a.s('M96 142L74 146L86 128L62 122L82 108L64 88L88 86L80 58L104 66L108 38L130 54L146 26L158 52L184 34L182 60L212 58L198 78L222 92L202 100L212 122L194 116L190 130L180 106L166 124L156 104L142 128L132 108L120 132L112 118Z', HAIR, { cut: cut.rays(146, 130, 17, 0.02) });
  // the sign over his hand
  for (let i = 0; i < 5; i++) a.s(turn(feather(0, 0, 30, 15, 0), -1.57 + i * 1.2566, 0, 0, 1, 262, 130), '#eafff4');
  a.s(circ(262, 130, 7), WIND);
  a.f('M124 134C130 128 142 130 146 138C142 144 130 144 124 134ZM166 134C170 126 180 124 186 128C184 138 174 142 166 134Z', 0.95, '#ffffff').f(circ(138, 136, 4.4) + circ(175, 133, 4.2), 0.95, '#1b2a6c').p('M122 134C130 127 142 129 148 139M164 135C169 126 180 122 188 127', 3).p('M118 120L148 130M162 128L190 114', 5, 0.95, '#1b2350').p('M158 138L162 148L156 150', 2.2, 0.7).f('M154 158Q166 152 176 156L174 160Q164 158 156 162Z', 0.95, '#ffffff');
  return a.p('M36 284L52 280M36 292L54 290', 2, 0.6).p('M262 190L264 200M274 194L270 204', 2, 0.5);
};
