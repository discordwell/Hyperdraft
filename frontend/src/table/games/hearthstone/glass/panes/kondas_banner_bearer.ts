import { Cartoon, G, circ, cut, ramp, turn } from '../draw';

const WHITE = '#f3ecdc', SHADE = '#cfd3df', SKIN = '#dd9a63', INK = '#1f2350';
const at = (d: string, a: number, x: number, y: number, s = 1) => turn(d, a, 0, 0, s, x, y);
const PETAL = 'M-12 0C-4 -9 8 -8 13 0C6 8 -6 8 -12 0Z';
const FIST = 'M-26 10C-30 -6 -26 -17 -17 -17C-13 -22 -5 -22 -2 -17C2 -22 10 -22 13 -17C18 -20 26 -17 27 -8C29 4 26 15 19 19L-15 21C-22 19 -26 16 -26 10Z';
const FINGERS = 'M-14 -15L-12 5M-1 -16L1 6M13 -15L13 5M-22 9C-8 14 6 12 12 6';

/** Banner Bearer: he roars to the left, and over his shoulder the great banner carries a sun that lights the sky. */
export default () => {
  const a = new Cartoon(300, 400, {
    c: (x, y) => (y > 250 ? ramp([G.azure, '#8f8fd8', G.rose, '#f3b48c'], (y - 230) / 150) : ramp([G.straw, G.gold, G.sky, G.azure, G.cobalt, '#1b3c9a'], Math.hypot(x - 236, y - 92) / 270)),
    cut: cut.rays(236, 92, 26, 0.02, [84, 124, 170, 226, 290]), sun: [236, 92],
  });
  // castles in the haze
  a.s('M0 400L0 340L12 330L4 318L30 306L38 290L46 306L70 318L62 330L78 342L82 400Z', '#4d4f9c', { cut: cut.bands(0, 32) });
  // the banner
  a.s('M180 0L196 0L176 262L160 262Z', G.umber, { cut: cut.bands(0, 58) }).s('M196 0L300 0L300 236L268 254L182 218Z', WHITE, { cut: cut.bands(0.35, 62), v: 0.05 });
  a.s(circ(244, 96, 47), G.amber, { cut: cut.rays(244, 96, 14, 0.02) }).s(circ(244, 96, 33), G.white).s(circ(244, 96, 24), G.gold);
  a.s('M176 40L202 38L204 54L176 56Z', G.gold).s('M168 130L196 128L198 144L168 146Z', G.gold);
  // his hair behind the helm
  a.s('M150 82C168 78 178 92 196 92C190 102 182 106 176 108C188 116 192 130 204 136C190 148 170 142 156 128Z', G.bark, { cut: cut.rays(130, 104, 18, 0.03) });
  // skirt of plates and trousers
  a.s('M96 340L230 336L270 400L70 400Z', INK, { cut: cut.rays(160, 260, 36) }).s('M92 352L146 354L138 400L60 400Z', G.amber).s('M98 362L134 364L128 400L76 400Z', WHITE, { cut: cut.bands(0.1, 24) }).s('M182 350L240 342L284 400L190 400Z', G.amber).s('M192 360L234 354L262 400L200 400Z', WHITE, { cut: cut.bands(-0.1, 24) });
  // breastplate in rows
  a.s('M96 226L200 212C220 256 218 306 210 346L98 350C84 310 82 262 96 226Z', WHITE, { cut: cut.bands(-0.08, 32) }).s('M146 222L200 212C220 256 218 306 210 346L156 348Z', SHADE, { cut: cut.bands(-0.08, 32) });
  a.s('M92 334L214 328L218 352L92 358Z', G.blood, { cut: cut.bands(Math.PI / 2, 36) });
  // the arm behind, reaching back
  a.s('M100 226C70 226 48 244 40 268L78 292L108 264Z', G.amber).s('M94 236C74 238 60 248 54 264L78 278L100 256Z', SHADE).s('M44 268L76 288L42 338L10 316Z', INK).s('M12 310L44 334L26 360L0 344L0 326Z', G.gold);
  // neck and collar
  a.s('M100 190L156 170L176 208L136 234L98 226Z', INK).s('M94 222L104 210L136 224L170 196L186 202L140 246Z', G.gold, { cut: cut.rays(136, 170, 11, 0.01) });
  // the helm's guard, falling over the neck
  a.s('M146 112L188 128L208 182L166 200L146 168Z', G.amber).s('M150 124L182 134L188 148L152 142Z', WHITE).s('M154 152L192 158L198 174L160 176Z', WHITE);
  // the face, roaring
  a.s('M88 110C88 122 86 130 82 138L70 153C69 160 74 162 80 163L79 172L92 180L84 190C82 196 86 200 86 204C90 212 100 216 110 213C128 208 146 192 152 172L154 112Z', SKIN).s('M78 171L110 170L106 184L85 192L83 188L92 180Z', '#7c1620');
  a.s('M136 132L156 128C160 156 152 184 128 214L112 212C130 192 140 164 136 132Z', G.amber);
  // bowl, brow plate and horns
  a.s('M86 114C84 82 106 62 132 64C158 66 170 88 166 118L146 124Z', WHITE, { cut: cut.rays(126, 130, 14, 0.02) }).s('M74 124C78 108 92 100 112 100C138 100 158 108 170 124L164 136C140 122 108 120 78 134Z', G.gold, { cut: cut.rays(122, 200, 24, 0.01) });
  a.s('M94 108C72 100 54 70 56 30L72 34C74 62 86 80 106 88Z', G.gold, { cut: cut.bands(0.1, 38) }).s('M106 100C132 84 142 54 140 14L160 6C164 56 150 94 118 112Z', G.gold, { cut: cut.bands(0.1, 40) }).s('M88 100L100 78L114 98L102 118Z', G.ruby);
  // the near shoulder and arm
  a.s('M222 268L262 270L268 318L224 322Z', INK).s('M176 210C206 188 250 204 268 244L272 296C244 276 214 272 186 286Z', G.amber).s('M184 218C208 202 240 214 256 242L258 252C232 236 206 236 186 246Z', WHITE).s('M188 256C212 246 238 252 262 270L262 280C236 266 212 264 190 272Z', WHITE);
  // the sword
  const A = -2.22, X = 146, Y = 296;
  a.s(at('M-96 -9L0 -9L0 9L-96 9Z', A, X, Y), INK, { cut: cut.bands(-0.65, 18) }).s(at('M0 -13C80 -18 160 -14 232 6C160 12 80 14 0 12Z', A, X, Y), G.white, { cut: cut.bands(-0.7, 90), v: 0.04 }).s(at('M0 0C80 -4 150 -2 232 6C160 12 80 14 0 12Z', A, X, Y), G.steel, { cut: cut.bands(-0.7, 70) }).s(at(circ(0, 0, 11, 27), A, X, Y), G.gold);
  a.s('M268 304C272 336 252 356 214 364L200 330C224 326 232 316 236 300Z', WHITE, { cut: cut.rays(210, 270, 22) }).s('M214 326L202 330L212 368L228 364Z', G.gold).s(at(FIST, A - 3.3, 180, 336, 1.04), SKIN).p(at(FINGERS, A - 3.3, 180, 336, 1.04), 2.8);
  a.p('M86 131L110 139', 5.5).p('M91 143C97 138 107 139 112 146', 3.6).f(circ(101, 145, 4.6), 0.95).p('M94 150C101 153 107 152 112 148', 1.8, 0.7).p('M80 160C84 156 88 156 90 160', 2.4).p('M79 172L111 170', 3).f('M84 173L106 171L104 176L88 178Z', 1, '#fff3d2');
  a.f('M112 212C130 192 140 164 136 132L122 136C126 164 116 192 96 212Z', 0.2).p('M112 162C118 170 120 180 114 192M74 152L80 146', 2.2, 0.6);
  a.p('M120 66C116 80 114 90 114 100M146 72C146 84 146 92 144 102', 2, 0.35);
  for (const [x, y, t] of [[24, 58, 0.5], [24, 214, -0.5], [284, 330, 0.7], [52, 372, 0.2]]) a.s(at(PETAL, t, x, y), G.rose);
  return a;
};
