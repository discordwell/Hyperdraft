import { Cartoon, G, circ, cut, glow, tongue, turn } from '../draw';

const WHITE = '#f7e8bd', SHADE = '#dcb868', SKIN = '#d9a866', INK = '#1f2352', DARK = '#6b4320';
const at = (d: string, a: number, x: number, y: number, s = 1) => turn(d, a, 0, 0, s, x, y);
const PETAL = 'M-12 0C-4 -9 8 -8 13 0C6 8 -6 8 -12 0Z';
const FIST = 'M-26 10C-30 -6 -26 -17 -17 -17C-13 -22 -5 -22 -2 -17C2 -22 10 -22 13 -17C18 -20 26 -17 27 -8C29 4 26 15 19 19L-15 21C-22 19 -26 16 -26 10Z';
const FINGERS = 'M-14 -15L-12 5M-1 -16L1 6M13 -15L13 5M-22 9C-8 14 6 12 12 6';

const FIRE = 'M-6 0C-30 -18 -32 -46 -14 -66C-2 -80 2 -96 -4 -120C18 -104 30 -84 24 -60C34 -66 38 -76 38 -90C52 -62 52 -22 26 0Z';

/** Golden Oath: under the moon a warrior bows over his sword, and the oath takes him as golden fire. */
export default () => {
  const a = new Cartoon(300, 400, { c: glow(58, 84, 330, [G.pale, G.azure, G.cobalt, '#20399c', '#1c2f86', G.ink]), cut: cut.rays(58, 84, 16, 0.03, [62, 112, 176, 250, 320]), sun: [150, 250], v: 0.2 });
  a.s(circ(58, 84, 33), G.white, { v: 0 }).p('M48 74C54 68 64 70 66 78M56 96C62 98 70 94 72 88', 2.4, 0.25);
  // the roof of a hall, far off
  a.s('M0 300L0 200L14 188L10 176L40 162L62 176L58 188L76 200L70 214L84 240L80 300Z', '#151d5a', { cut: cut.bands(0, 40) });
  // bare banner
  a.s('M216 0L230 0L216 150L202 150Z', G.umber, { cut: cut.bands(0, 50) }).s('M232 14L300 24L286 160L252 138L220 146Z', '#cfc3c8', { cut: cut.bands(-0.3, 50), v: 0.08 });
  // trousers and skirt, already half fire
  a.s('M86 304L214 304L250 400L66 400Z', INK, { cut: cut.rays(150, 210, 34) }).s('M196 290L250 276L288 366L222 384Z', G.amber).s('M206 300L244 290L254 314L212 326Z', WHITE).s('M216 338L260 326L270 354L226 368Z', WHITE);
  // the trunk burns: tongues that sweep up to the right
  a.s('M100 206L210 200C226 250 218 300 210 330L104 330C92 290 90 246 100 206Z', G.amber, { cut: cut.rays(20, 340, 34, 0.01) });
  a.s('M96 330C112 292 150 290 170 262C186 238 180 220 196 204C200 230 216 236 212 262C208 292 182 306 176 336Z', G.gold).s('M116 336C128 312 152 310 164 288C172 272 170 262 178 250C186 274 184 300 162 318C152 326 148 334 146 342Z', G.white).s('M98 300C94 276 104 262 108 240C122 256 126 274 116 292C110 302 108 312 108 326Z', G.flame);
  // the near shoulder in rows of plates
  a.s('M170 200C200 174 252 186 276 222L284 282C254 262 216 260 184 278Z', DARK).s('M176 204C202 182 244 190 266 218L268 230C240 208 206 206 180 220Z', WHITE, { cut: cut.rays(220, 330, 30) }).s('M181 230C208 216 242 220 270 242L272 254C244 234 210 232 184 246Z', WHITE, { cut: cut.rays(220, 340, 30, 0.01) }).s('M186 256C210 246 240 246 274 266L276 278C246 260 214 260 188 272Z', SHADE, { cut: cut.rays(220, 350, 30) });
  // sword arm
  a.s('M104 198C74 196 54 216 52 240L84 262L114 236Z', G.amber, { cut: cut.bands(0.5, 24) }).s('M50 244L88 262L92 290L56 292L40 274Z', WHITE, { cut: cut.bands(0.25, 24) });
  // the fire that stands up from the blade
  for (const [x, y, k, t, c, d] of [[236, 366, 1.72, 0.1, G.orange, G.gold], [176, 340, 1.16, 0.2, G.flame, G.amber], [124, 316, 0.74, 0.16, G.orange, '']] as const) {
    a.s(at(FIRE, t, x, y, k), c, { cut: cut.bands(0.3, 74) });
    if (d) a.s(at(FIRE, t, x + 3 * k, y, k * 0.6), d).s(at(tongue(9, 0, 22, 52, 4), t, x + 2 * k, y, k * 0.6), G.white);
  }
  // the sword
  const A = 0.37, X = 76, Y = 282;
  a.s(at('M-78 -9L0 -9L0 9L-78 9Z', A, X, Y), DARK, { cut: cut.bands(-1.1, 18) }).s(at('M0 -13C80 -20 160 -14 232 14C150 18 70 20 0 13Z', A, X, Y), G.white, { cut: cut.bands(-1.1, 70), v: 0.03 }).s(at('M0 2C80 -2 160 2 232 14C150 18 70 20 0 13Z', A, X, Y), G.gold, { cut: cut.bands(-1.1, 60) }).s(at(circ(0, 0, 11, 28), A, X, Y), G.orange).s(at(FIST, A, 46, 270, 0.98), DARK).p(at(FINGERS, A, 46, 270, 0.98), 2.6, 0.95, '#f3cf7c');
  // neck guard falling to the right, neck
  a.s('M160 112L200 118L238 186L196 214L150 184Z', DARK).s('M168 122L196 126L206 142L174 144Z', WHITE).s('M174 150L210 149L220 166L178 172Z', WHITE).s('M178 178L224 172L230 186L196 206L182 196Z', SHADE).s('M112 176L176 180L190 208L146 224L104 206Z', DARK).s('M98 202L146 212L188 196L194 212L148 234L98 220Z', G.gold, { cut: cut.rays(146, 150, 14, 0.01) });
  // the bowed face
  a.s('M102 128L98 146L92 160C92 166 98 168 101 172C102 186 110 200 124 202C142 200 156 188 162 170L166 130Z', SKIN).s('M156 126L172 128C174 158 164 186 146 206L132 204C150 188 158 158 156 126Z', G.orange);
  // helm and the two moons of its crest
  a.s('M90 110C92 72 118 56 146 60C174 64 186 92 180 126L156 128Z', DARK, { cut: cut.rays(136, 130, 13, 0.03), v: 0.25 }).s('M80 130C82 110 96 100 118 102C146 104 170 114 184 132L176 146C150 130 116 130 86 146Z', G.gold, { cut: cut.rays(126, 220, 24, 0.01) });
  a.s('M108 112C84 88 78 44 108 4C100 44 106 74 132 96Z', G.gold, { cut: cut.bands(0.1, 38) }).s('M138 112C170 104 190 70 176 28C172 58 158 80 126 94Z', G.gold, { cut: cut.bands(0.2, 34) }).s('M118 90L132 108L120 134L106 110Z', G.flame);
  // eyes closed, mouth set
  a.f('M96 140C118 130 146 132 166 144L164 156C146 146 118 144 96 154Z', 0.42).f('M128 200C150 184 160 160 158 140L144 142C146 164 136 186 118 200Z', 0.22);
  a.p('M97 150L112 153', 4.4).p('M124 154L149 148', 4.8).p('M99 159C103 163 109 163 113 159', 3.2).p('M125 161C132 166 143 164 150 157', 3.6).p('M127 166L124 171M135 167L134 172M143 165L145 170', 2, 0.7);
  a.p('M117 154C115 166 107 172 108 176C112 179 118 179 122 176', 2.6).p('M107 187C113 185 122 185 130 188', 3.2).p('M150 168C150 176 146 184 140 190', 2, 0.5);
  for (const [x, y, t] of [[26, 144, 0.5], [214, 170, -0.5], [36, 344, 0.7], [274, 384, 0.2], [78, 150, -0.3]]) a.s(at(PETAL, t, x, y), G.rose);
  return a;
};
