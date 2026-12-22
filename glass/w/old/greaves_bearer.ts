import { Cartoon, G, circ, cut, glow, poly, turn } from '../draw';

/** Anvil Brute: seen from under his boot. The gold and green sole fills the pane; the helmed knight in his red cape hangs behind it. */
export default () => {
  const a = new Cartoon(300, 400, {
    c: glow(196, 190, 300, [G.pale, G.teal, G.azure, G.violet, G.plum, G.ink]),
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
  // Knee and thigh, coming forward.
  a.s('M222 192L272 210L268 282L224 296Z', G.ink, { cut: cut.rays(180, 240, 24) });
  a.s('M176 192C200 166 240 180 246 216L238 280L196 302L176 280Z', G.gold, { cut: cut.rays(206, 240, 8) });
  a.s('M190 206C206 188 228 196 230 220L224 264L198 280L186 256Z', G.emerald, { cut: cut.rays(206, 236, 5, 0.06) }).s(circ(208, 234, 13), G.gold);
  // The boot from below: its side, then the sole with its nails, toe up and heel down.
  a.s('M130 20C186 40 218 104 210 170C202 206 212 250 206 300L170 352L130 300Z', G.ink, { cut: cut.bands(0.12, 40) });
  const toe = cut.rays(98, 124, 14, 0.02), heel = cut.rays(110, 290, 12, 0.04);
  const t = (d: string) => turn(d, -0.07, 104, 200);
  a.s(t('M100 6C152 6 188 60 186 126C184 168 166 188 160 214C156 236 166 262 166 298C166 350 140 380 106 380C70 380 46 350 46 300C46 264 52 238 44 214C30 186 14 162 14 122C16 58 48 6 100 6Z'), G.gold, { cut: (x, y) => (y < 204 ? toe(x, y) : 900 + heel(x, y)) });
  a.s(t('M100 32C136 32 160 74 160 124C160 156 146 176 138 196L64 196C54 176 40 156 40 122C42 76 64 32 100 32Z'), G.emerald, { cut: cut.rays(98, 124, 10, 0.05) });
  a.s(t('M60 194L142 194C134 214 134 236 138 254L68 254C72 236 70 214 60 194Z'), G.ink, { cut: cut.bands(0, 30) });
  a.s(t('M68 252L140 252C144 272 144 300 142 314C138 342 124 354 106 354C86 354 70 340 68 314C66 300 66 272 68 252Z'), G.emerald, { cut: cut.rays(104, 296, 6, 0.08) });
  a.s(t('M94 252L116 252L116 354L94 354Z'), G.amber, { cut: cut.bands(0, 52, 0) });
  a.s(t('M99 26L112 70L146 64L128 94L70 94L52 66L86 70Z'), G.straw, { cut: cut.bands(Math.PI / 2, 99) });
  a.s(t(circ(99, 128, 38, 40)), G.gold, { cut: cut.rays(98, 128, 8) }).s(t(circ(99, 128, 23, 25)), G.emerald).s(t(poly([86, 120], [97, 110], [105, 116], [92, 130])), G.white);
  a.p(t('M132 186C152 176 150 152 136 156C128 162 136 172 142 166M68 186C48 176 50 152 64 156C72 162 64 172 58 166'), 5, 0.95, '#ffd257');
  a.p(t('M82 300C72 290 74 318 86 316M128 300C138 290 136 318 124 316'), 5, 0.95, '#ffd257');
  for (const [x, y] of [[27, 122], [34, 78], [58, 38], [100, 19], [144, 40], [168, 80], [173, 126], [160, 170], [40, 168], [56, 262], [56, 306], [72, 350], [106, 367], [140, 350], [155, 306], [153, 262]])
    a.f(t(circ(x, y, 4.5)), 0.85);
  a.f('M206 88L222 98L220 104L206 96ZM254 84L236 97L238 103L252 94Z', 1, '#9ff3ff');
  return a.p('M266 246L268 232M280 260L280 238M250 240L262 228', 2.6);
};
