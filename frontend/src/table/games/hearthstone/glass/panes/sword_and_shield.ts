import { Cartoon, G, circ, cut, glow, star, tongue, turn } from '../draw';

/** Shield Rush: a black horned knight comes flying in behind a great gold-rimmed shield, sword back, sparks where it strikes. */
export default () => {
  const a = new Cartoon(300, 400, {
    c: glow(150, 232, 300, [G.gold, G.violet, G.violet, G.cobalt, G.ink, G.plum]), cut: cut.rays(150, 232, 18, 0.04, [96, 168, 236]), sun: [150, 230],
  });
  // A ring of blue light behind the shield.
  a.s('M150 34C206 -6 292 20 300 100L300 260C296 280 280 296 262 306C300 210 280 70 150 34Z', G.sky, { cut: cut.rays(190, 150, 20) });
  // Cape, legs.
  a.s('M112 138C72 120 36 128 0 112L0 168L18 190L0 236L44 214L40 252L86 222L120 200Z', G.ruby, { cut: cut.rays(150, 130, 34, 0.01) });
  a.s('M150 262L206 262L236 318L206 346L176 330Z', G.slate, { cut: cut.bands(0.5, 28) }).s('M196 306L232 296L246 322L212 344Z', G.gold).s('M206 336L190 392L160 396L176 330Z', G.slate, { cut: cut.bands(0.2, 30) });
  // Fire thrown back from the blow.
  for (const [w, h, r, c] of [[62, 230, -2.5, G.flame], [54, 220, -2.05, G.flame], [46, 200, -2.28, G.gold]] as const) a.s(turn(tongue(0, 0, w, h), r, 0, 0, 1, 150, 226), c, { cut: cut.rays(150, 226, 1, 0, [70, 130, 186]) });
  // Body, shoulder, arm.
  a.s('M108 128L190 126L190 230L150 262L112 220Z', G.ink, { cut: cut.bands(0.2, 32) }).s('M128 146L172 142L170 196L148 216L128 190Z', G.amber, { cut: cut.rays(148, 214, 14) });
  a.s('M130 98C102 86 74 104 68 140L118 166L138 138Z', G.slate, { cut: cut.bands(-0.5, 27) }).s('M66 132L122 156L114 176L60 150Z', G.gold).s('M100 94C96 76 100 60 112 46C112 66 120 80 132 90Z', G.gold);
  a.s('M66 156L106 176L112 222L82 226L62 190Z', G.slate, { cut: cut.bands(0.2, 24) });
  // The horned helm.
  a.s('M126 94C120 58 140 42 158 42C180 42 196 60 192 96L178 124L158 146L140 124Z', G.ink, { cut: cut.rays(158, 116, 9, 0.02) });
  a.s('M130 76C104 62 102 28 126 2C124 32 138 46 154 56Z', G.gold, { cut: cut.bands(0.2, 32) }).s('M188 76C212 60 214 28 196 0C194 30 180 44 164 56Z', G.gold, { cut: cut.bands(-0.2, 32) });
  a.s('M128 82L158 100L190 82L184 112L158 148L136 116Z', G.amber, { cut: cut.bands(Math.PI / 2, 158) }).s('M134 92L156 106L154 118L138 108Z', G.ruby).s('M184 92L162 106L164 118L180 108Z', G.ruby);
  // The sword over his arm, fist on the hilt.
  a.s('M12 26L38 34L148 180L126 200Z', G.gold, { cut: cut.bands(-0.92, 46) }).s('M12 26L126 200L112 204L10 52Z', G.umber, { cut: cut.bands(-0.92, 46) });
  a.s('M108 200L152 170L162 184L118 216Z', G.amber);
  a.s('M56 250L98 222L106 236L64 266Z', G.umber, { cut: cut.bands(1, 18) }).s(circ(56, 260, 11), G.gold);
  a.s('M88 212C96 200 116 198 124 206C134 214 134 236 126 244C116 254 98 252 90 244C82 236 82 222 88 212Z', G.steel);
  // The shield.
  a.s('M176 112L230 74L286 100L298 180C300 240 276 292 240 336C204 292 178 220 176 112Z', G.gold, { cut: cut.rays(236, 190, 11, 0.03) });
  a.s('M192 122L230 94L272 114L282 182C282 230 266 272 240 308C212 268 194 208 192 122Z', G.wine, { cut: cut.rays(236, 190, 6, 0.05) });
  a.s('M236 96L250 150L240 162L250 190L240 304L228 220L216 196L228 160L220 146Z', G.gold).s('M236 148L254 178L236 212L218 178Z', G.straw).s('M236 160L246 178L236 200L226 178Z', G.ruby);
  a.p('M206 150C200 132 218 128 218 140C216 148 208 144 210 140M268 150C272 132 254 128 254 140C256 148 264 144 262 140M214 236C206 220 222 214 224 226C224 234 216 232 216 228M262 236C270 220 254 214 252 226C252 234 260 232 260 228', 5, 0.95, '#ffd257');
  a.s(star(152, 228, 9, 40, 15, 0.3), G.white);
  return a.p('M92 218L108 220M88 230L106 232M92 242L108 242', 2.8);
};
