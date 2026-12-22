import { Cartoon, G, circ, cut, poly, type Fill } from '../draw';

const facets: Fill = (_x, _y, k) => [G.azure, G.cobalt, G.sky, G.azure, G.slate][k % 5];
/** Master of the Forge: a giant of cut crystal in gold, a gem for a face, a wheel of golden stones turning over his hand. */
export default () => {
  const a = new Cartoon(300, 400, {
    c: (_x, _y, k) => [G.ruby, G.flame, G.wine, G.orange, G.blood][k % 5],
    cut: cut.bands(-0.86, 36), sun: [170, 170],
  });
  // Legs and skirts.
  a.s('M60 300L140 290L132 400L30 400Z', facets, { cut: cut.rays(100, 260, 30) }).s('M150 292L226 290L262 400L160 400Z', facets, { cut: cut.rays(180, 250, 34) });
  a.s('M104 270L176 268L164 372L140 398L112 368Z', G.gold).s('M116 280L164 278L154 366L140 382L122 362Z', facets, { cut: cut.rays(140, 300, 6, 0.08) });
  // Body.
  a.s('M72 160L196 156L206 230L182 288L98 292L66 226Z', facets, { cut: cut.rays(134, 200, 11, 0.04) });
  // The arm on the right, its great hand hanging open.
  a.s('M196 172L236 180L258 214L220 236L190 216Z', G.cobalt);
  a.s('M222 196C250 182 290 194 298 236L290 274L230 268C216 242 214 218 222 196Z', facets, { cut: cut.rays(256, 234, 7, 0.06) });
  a.s('M220 254L296 266L292 288L218 274Z', G.gold);
  a.s('M224 280L290 290C298 308 296 332 290 356C286 364 276 364 274 354L272 340C274 354 270 366 262 368C252 368 250 358 250 346C250 358 244 364 236 360C228 354 230 344 230 334C222 338 214 334 214 322C214 308 216 292 224 280Z', G.steel);
  // The wheel.
  a.s(circ(226, 100, 72), G.gold, { cut: cut.rays(226, 100, 8, 0.05), v: 0.3 }).s(circ(226, 100, 44), G.orange, { cut: cut.rays(226, 100, 6) }).s(circ(226, 100, 28), G.cream);
  for (let i = 0; i < 8; i++) {
    const t = (i + 0.1) * Math.PI / 4, x = 226 + Math.cos(t) * 58, y = 100 + Math.sin(t) * 58;
    a.f(poly([x - 8, y], [x - 3, y - 8], [x + 6, y - 6], [x + 8, y + 3], [x, y + 8]), 0.6, '#7a3c06');
  }
  a.f(poly([226, 78], [234, 94], [248, 100], [234, 106], [226, 122], [218, 106], [204, 100], [218, 94]), 0.75, '#b06410');
  // The shoulder and arm on the left.
  a.s('M20 176C8 206 10 236 24 262L84 250L90 186Z', facets, { cut: cut.rays(60, 220, 7, 0.05) });
  a.s('M4 150L30 90L74 74L104 96L106 160L88 188Z', G.gold).s('M20 142L40 100L74 88L92 104L92 148L82 170Z', facets, { cut: cut.rays(66, 122, 6, 0.09) });
  // The gem on his breast.
  a.s('M136 152L186 180L178 218L136 262L94 218L88 180Z', G.gold);
  a.s('M136 166L172 186L166 214L136 244L106 214L102 186Z', (_x, _y, k) => [G.white, G.pale, G.sky, G.ice][k % 4], { cut: cut.rays(136, 196, 8) });
  // The sword, low across him.
  a.s('M94 222L212 294L240 344L80 246Z', G.white, { cut: cut.bands(-0.75, 52) }).s('M80 246L240 344L184 340L66 268Z', G.sky, { cut: cut.bands(-0.3, 40) });
  a.s('M76 204L104 214L82 284L54 276Z', G.gold).s('M78 226L88 230L76 264L68 260Z', G.azure);
  a.s('M22 238C34 226 62 226 74 238L78 276C70 292 48 298 32 290C20 278 16 254 22 238Z', G.steel);
  a.s('M14 226L78 214L82 232L16 246Z', G.gold);
  // Head and crown.
  a.s('M88 96L160 96L170 148L126 174L82 148Z', G.gold).s('M96 104L154 104L156 142L126 160L96 142Z', G.ink);
  a.s('M78 74L126 58L172 74L168 106L126 156L82 106Z', (_x, _y, k) => [G.ice, G.pale, G.sky, G.pale, G.ice, G.azure][k % 6], { cut: cut.rays(125, 104, 6, 0.0) });
  a.s('M78 78L125 104L172 78L170 66L126 58L80 66Z', G.azure, { cut: cut.bands(Math.PI / 2, 125) });
  a.s('M88 96L117 111L100 122Z', G.white).s('M162 96L133 111L150 122Z', G.white);
  a.s('M74 78L62 28L96 48L125 4L154 48L188 28L176 78L125 60Z', facets, { cut: cut.rays(125, 78, 14, 0.036) });
  a.s('M70 66L125 46L180 66L178 84L125 64L74 84Z', G.gold).s('M125 34L138 54L125 74L112 54Z', G.white);
  for (const [x, y] of [[26, 48], [16, 312], [286, 196], [40, 372]]) a.s(poly([x, y - 16], [x + 11, y + 2], [x + 2, y + 16], [x - 10, y - 2]), G.pale);
  return a.p('M34 260L34 288M48 260L48 294M62 258L62 290', 3).p('M230 334L232 312M250 346L250 314M272 340L270 314', 3);
};
