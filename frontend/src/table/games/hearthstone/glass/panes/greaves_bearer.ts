import { Cartoon, G, circ, cut, glow, poly, turn } from '../draw';

/** Anvil Brute: seen from under his boot. The gold and green sole fills the pane; the helmed knight in his red cape hangs behind it. */
export default () => {
  const a = new Cartoon(300, 400, {
    c: glow(170, 200, 300, [G.pale, G.teal, G.teal, G.azure, G.violet, G.plum, G.ink]),
    cut: cut.rays(210, 170, 24, 0.01, [130, 190, 250]), sun: [200, 190],
  });
  // Cape and hood.
  a.s('M176 92C196 100 230 110 262 96L300 84L300 6C274 26 252 24 236 34L190 66Z', G.ruby, { cut: cut.rays(190, 90, 30, 0.01) });
  a.s('M244 250C268 262 288 286 300 316L300 376L280 346L270 378L250 340L236 350Z', G.ruby, { cut: cut.rays(236, 240, 30) });
  a.s('M190 80L186 34L222 6L262 26L272 78Z', G.ink, { cut: cut.rays(228, 100, 14) });
  // The leg behind.
  a.s('M196 284L250 288L262 334L288 366L276 398L236 392L216 350Z', G.slate, { cut: cut.bands(-0.5, 28) }).s('M212 334L258 322L264 340L220 354Z', G.amber);
  // Body, arm, reaching hand, shoulder.
  a.s('M176 128L256 118L276 190L254 236L190 210Z', G.steel, { cut: cut.rays(230, 90, 26) });
  a.s('M258 152L298 156L300 206L264 208Z', G.slate, { cut: cut.bands(0, 28) }).s('M258 196L300 194L300 214L260 214Z', G.gold);
  a.s('M264 212L298 212C302 226 300 244 294 262C290 272 280 270 280 260C278 270 268 272 266 262C262 258 262 252 262 246C254 252 244 248 246 238C252 230 258 222 264 212Z', G.clay);
  a.s('M230 150C232 112 268 98 300 124L300 158C276 140 254 144 244 166Z', G.gold).s('M242 142C246 118 274 112 300 134L300 146C280 130 258 132 246 154Z', G.azure);
  // Helm.
  a.s('M194 66C192 36 212 22 230 22C252 24 266 44 262 74L252 112L228 128L204 108Z', G.azure, { cut: cut.bands(Math.PI / 2, 23) });
  a.s('M200 82L228 100L258 78L252 100L230 110L230 126L224 124L222 108L204 100Z', G.ink);
  a.s('M188 58L228 82L268 52L266 70L228 100L192 76Z', G.gold);
  // Thigh, knee and greave, coming forward.
  a.s('M216 196L274 204L272 280L222 292Z', G.ink, { cut: cut.rays(180, 240, 24) });
  a.s('M156 186C186 160 232 168 244 206L242 270C226 300 180 306 150 282Z', G.gold, { cut: cut.rays(196, 236, 10, 0.02) });
  a.s('M166 200C188 180 220 186 228 212L226 262C214 284 184 286 164 270Z', G.emerald, { cut: cut.rays(200, 236, 7, 0.06) });
  a.p('M184 262C174 236 186 206 204 208C222 212 220 242 204 240C194 238 196 226 204 226', 7, 0.95, '#ffd257');
  // The boot from below: its side, then the sole with its nails; the toe up and near, the heel down and away.
  const toe = cut.rays(82, 112, 13, 0.02), heel = cut.rays(98, 286, 10, 0.04);
  const t = (d: string) => turn(d, -0.13, 82, 180, 1.04, 18, 8);
  a.s(t('M80 10C142 0 186 58 184 124C182 168 158 186 152 212C148 236 156 256 154 284C150 326 124 350 84 348Z'), G.ink, { cut: cut.rays(70, 190, 17, 0.02) });
  a.s(t('M80 10C128 10 158 62 156 120C154 158 136 180 126 206C120 224 124 244 126 266C130 316 112 348 84 348C56 348 40 316 42 268C44 246 46 226 38 206C22 180 4 158 4 118C6 60 36 10 80 10Z'), G.gold, { cut: (x, y) => (y < 212 ? toe(x, y) : 900 + heel(x, y)) });
  a.s(t('M80 34C112 34 132 72 132 118C130 148 116 168 108 186L54 186C44 168 28 148 28 116C30 72 50 34 80 34Z'), G.emerald, { cut: cut.rays(72, 118, 10, 0.05) });
  a.s(t('M50 180L112 180C104 204 102 226 104 248L62 248C64 226 62 204 50 180Z'), G.ink, { cut: cut.bands(-0.13, 28) });
  a.s(t('M62 244L104 244C108 268 108 290 104 304C100 320 94 326 84 326C72 326 66 318 62 304C58 288 58 266 62 244Z'), G.emerald, { cut: cut.bands(-0.13, 200) });
  a.s(t('M76 244L91 244L91 326L77 326Z'), G.amber);
  a.s(t('M80 28L92 70L122 66L104 94L54 94L38 66L68 70Z'), G.straw, { cut: cut.rays(81, 80, 2, 0.24) });
  a.s(t(circ(80, 126, 36, 38)), G.gold, { cut: cut.rays(82, 130, 8) }).s(t(circ(80, 126, 22, 24)), G.emerald).s(t(poly([68, 118], [78, 108], [86, 114], [74, 128])), G.white);
  a.p(t('M106 176C122 168 124 146 110 148C102 154 110 164 116 158M56 176C40 168 38 146 52 148C60 154 52 164 46 158'), 5, 0.95, '#ffd257');
  for (const [x, y] of [[16, 118], [22, 78], [44, 38], [80, 22], [116, 40], [138, 80], [144, 120], [130, 158], [30, 160], [52, 262], [53, 300], [84, 337], [115, 300], [114, 262]])
    a.f(t(circ(x, y, 4.2)), 0.85);
  a.f('M206 88L222 98L220 104L206 96ZM254 84L236 97L238 103L252 94Z', 1, '#9ff3ff');
  return a.p('M266 246L268 232M280 260L280 238M250 240L262 228', 2.6);
};
