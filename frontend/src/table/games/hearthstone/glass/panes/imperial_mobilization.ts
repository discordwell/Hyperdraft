import { Cartoon, G, circ, cut, glow, turn } from '../draw';

const LACQUER = '#33205c', GHOST = '#46d8c8';

/** Fox Spirits: a horned general roars and points with his fan, and two guards of green light kneel up out of the ground behind their shields. */
export default () => {
  const a = new Cartoon(300, 400, { c: glow(130, 330, 330, [G.white, '#6fe6d6', G.teal, G.deep, '#0b2c40', '#0c1a34']), cut: cut.bands(-0.95, 34), sun: [130, 320] });
  // the general's far arm, body
  a.s('M240 196C274 204 290 244 292 296L262 304C258 266 248 240 232 224Z', LACQUER, { cut: cut.bands(0.1, 24) }).s('M240 176C266 176 288 196 294 230L262 244L236 214Z', G.gold, { cut: cut.bands(0.4, 20) });
  a.s('M142 196L254 190L268 310L146 316Z', LACQUER, { cut: cut.bands(0.02, 30) }).s('M150 214L252 208L250 234L200 254L152 240Z', G.gold, { cut: cut.rays(200, 120, 18) }).s('M194 206L208 206L214 268L200 286L188 270Z', G.ruby, { cut: cut.bands(0, 30) }).s('M144 286L264 280L268 304L146 310Z', G.ruby, { cut: cut.bands(1.4, 40) });
  // the fan and the arm that swings it
  a.s('M84 140L4 134C0 100 24 62 60 58C78 58 92 66 100 76Z', G.ruby, { cut: cut.rays(94, 144, 18, 0.01) }).s('M80 170L54 186L34 220L50 218L60 226L72 206L94 180Z', G.ruby, { cut: cut.bands(1, 90) });
  a.s('M172 188C144 182 126 172 112 158L90 180C108 210 136 228 166 236Z', LACQUER, { cut: cut.bands(-0.8, 30) }).s('M138 170C154 158 176 168 180 186L172 220L134 212C126 196 128 180 138 170Z', G.gold, { cut: cut.bands(-0.5, 18) }).s('M108 152L122 166L104 198L86 184Z', G.amber);
  a.s('M76 140C88 128 108 132 114 148C116 168 106 182 92 184C76 180 68 158 76 140Z', G.clay);
  // horns, helmet, face
  a.s('M192 98C162 86 146 58 146 22L178 12C170 44 178 66 200 80Z', G.gold, { cut: cut.rays(196, 30, 13, 0.02) }).s('M204 80C226 66 236 44 238 16L276 24C268 64 244 92 214 100Z', G.gold, { cut: cut.rays(206, 26, 13, 0.02) });
  a.s('M148 112L174 100L178 138L154 150Z', G.amber).s('M232 100L262 110L254 150L228 138Z', G.amber);
  a.s('M166 120C162 86 180 66 202 66C226 66 242 86 238 120Z', LACQUER, { cut: cut.rays(202, 130, 14) }).s('M190 72L202 42L214 72L202 96Z', G.amber);
  a.s('M168 116L236 116C240 150 228 182 204 190C180 182 164 150 168 116Z', '#7486c8');
  a.s('M166 142L182 152L184 184L222 184L224 152L240 140C244 178 226 206 204 218C180 206 162 178 166 142Z', G.flame, { cut: cut.rays(203, 120, 24) });
  a.s('M164 110L202 118L240 110L242 126L204 136L162 126Z', G.gold, { cut: cut.bands(1.57, 26) });
  a.s('M184 164C194 156 214 156 222 164L220 188C212 196 194 196 186 188Z', G.blood);
  a.s('M174 138L198 146L194 154L178 150Z', G.gold).s('M232 138L210 146L213 154L229 150Z', G.gold);
  // the light they come out of
  a.s('M0 346C50 300 90 296 150 300C210 296 262 306 300 336L300 400L0 400Z', '#0d6572', { cut: cut.rays(150, 250, 26, 0.01) }).s('M0 384C90 356 210 356 300 380L300 400L0 400Z', G.white, { cut: cut.bands(1.57, 62) });
  // the two guards
  const guard = (dx: number, dy: number, s: number) => {
    const at = (d: string) => turn(d, 0, 0, 0, s, dx, dy);
    a.s(at('M-34 14C-20 -2 24 -2 38 14L46 62L34 92L-38 92L-44 60Z'), '#25aaa2', { cut: cut.bands(0.1, 26) });
    a.s(at('M20 10C36 8 48 22 48 40L34 52L18 34Z'), GHOST);
    a.s(at('M-22 -8L-26 -44L-8 -32C-2 -36 8 -36 14 -32L30 -44L28 -8L22 12L4 22L-14 12Z'), GHOST).s(at('M-15 -10L22 -10L16 8L4 14L-9 8Z'), '#0b2c40');
    a.s(at('M-30 24L-12 14L6 24L6 74L-12 94L-30 74Z'), G.ice, { cut: cut.rays(dx - 12 * s, dy + 54 * s, 4, 0.125) });
    a.p(at('M-9 -3L-1 0M16 -3L8 0'), 3, 1, '#f4ffd8');
  };
  guard(78, 296, 0.98);
  guard(196, 304, 1.04);
  a.f(circ(188, 149, 2.6) + circ(219, 149, 2.6), 0.95).p('M172 134L200 145M234 134L208 145', 5, 0.95).p('M203 146L198 158L208 159', 2.4, 0.8).p('M190 162L193 170L198 163L203 171L208 163L213 170L217 162M192 190L196 183L201 190L206 183L211 190', 2.6, 1, '#fff6df');
  return a.p('M94 150L112 154M90 160L110 166M90 170L106 176', 2.2, 0.6);
};
