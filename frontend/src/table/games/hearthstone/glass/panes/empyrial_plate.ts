import { Cartoon, G, circ, cut, glow, poly, star } from '../draw';

/** Ring of the Hammer: a white knight under a stone halo, sun on his breast; the blow goes out from him in rings, and plates fly. */
export default () => {
  const a = new Cartoon(300, 400, {
    c: glow(144, 196, 270, [G.gold, G.gold, G.orange, G.flame, G.ruby, G.blood, G.wine]),
    cut: cut.rays(144, 196, 16, 0.02, [104, 146, 192, 240]), sun: [144, 190], v: 0.2,
  });
  // Halo.
  a.s(circ(140, 88, 74), G.ice, { cut: cut.rays(140, 88, 16, 0.03), v: 0.2 }).s(circ(140, 88, 50), G.gold);
  // Legs.
  a.s('M70 300L122 300L126 400L44 400L40 348Z', G.steel, { cut: cut.bands(0.2, 34) }).s('M166 306L224 310L246 400L176 400Z', G.steel, { cut: cut.bands(-0.2, 34) });
  a.s('M54 324L88 316L104 350L78 384L42 362Z', G.gold).s('M62 336L84 330L92 350L76 370L54 356Z', G.white).s('M190 328L224 322L244 356L218 388L188 364Z', G.gold).s('M198 338L220 334L230 354L216 374L200 360Z', G.white);
  // Skirts of plate.
  a.s('M116 246L64 272L20 330L104 316L126 290Z', G.gold).s('M112 260L72 280L46 312L98 302Z', G.white, { cut: cut.rays(130, 240, 26) });
  a.s('M168 244L232 268L282 350L188 318L166 290Z', G.gold).s('M176 260L224 280L256 328L194 306Z', G.white, { cut: cut.rays(150, 230, 26) });
  a.s('M118 262L170 262L184 352L154 392L116 354Z', G.gold).s('M130 276L160 276L170 346L152 372L130 346Z', G.cream, { cut: cut.bands(0, 50) });
  // The far arm, thrown out, its fingers wide.
  a.s('M34 218L52 240C44 254 36 262 26 272C18 278 12 270 18 262L26 250L8 252C-2 250 -2 238 8 238L20 236L4 222C0 212 8 206 16 212L24 218L22 200C24 190 34 190 36 200Z', G.slate);
  a.s('M78 152L100 188L56 240L30 214Z', G.white, { cut: cut.bands(0.78, 26) }).s('M40 200L66 228L54 246L28 218Z', G.gold);
  a.s('M108 112C78 100 52 118 52 152L82 198L112 176Z', G.gold).s('M100 122C82 116 66 128 66 150L86 178L102 166Z', G.white, { cut: cut.bands(-0.8, 28) });
  // Breast, with the sun on it.
  a.s('M102 158L188 154L204 208L176 254L118 254L92 208Z', G.white, { cut: cut.rays(140, 200, 10, 0.03) });
  a.s(star(142, 200, 12, 44, 22), G.gold).s(circ(142, 200, 17), G.straw);
  a.s('M142 238L166 262L142 292L118 262Z', G.gold).s('M142 250L154 263L142 278L130 263Z', G.cobalt);
  a.s('M186 170L232 160L246 200L240 250L206 226Z', G.slate, { cut: cut.bands(0.3, 28) });
  // The near arm: the great shoulder, the bracer, the iron hand.
  a.s('M228 152L278 148C300 186 304 228 294 262L240 262C248 226 242 188 228 152Z', G.white, { cut: cut.bands(-0.1, 36) }).s('M238 190L298 180L300 200L242 210Z', G.gold).s('M238 246L298 246L296 268L238 268Z', G.gold);
  a.s('M240 262L292 262C300 286 298 310 290 332C286 342 276 340 276 330L276 312L272 340C270 350 258 350 258 338L256 314L248 334C244 342 234 338 236 328L238 300C228 304 218 300 212 292C210 284 216 280 224 280C234 280 238 272 240 262Z', G.slate);
  a.s('M172 112C196 76 256 80 280 128C286 152 278 172 264 184C244 158 212 160 190 190C172 168 164 138 172 112Z', G.gold).s('M184 118C204 92 246 96 264 130C268 144 264 156 260 162C240 142 212 144 192 168C182 152 178 134 184 118Z', G.white, { cut: cut.rays(220, 190, 16, 0.02) });
  // The helm, bent a little to one side.
  a.s('M134 36L166 62L172 108L156 146L132 160L108 144L98 108L106 62Z', G.white, { cut: cut.bands(1.5, 100) });
  a.s('M98 92L132 114L172 92L168 114L142 128L140 160L132 166L124 160L122 128L102 112Z', G.ink);
  a.s('M134 32L148 62L146 96L132 108L118 96L120 62Z', G.gold).s('M94 76L132 100L176 76L174 94L132 118L98 94Z', G.gold);
  // Plates and splinters flying.
  a.s(poly([14, 38], [44, 62], [54, 106], [26, 84]), G.straw).s(poly([286, 34], [262, 50], [252, 86], [278, 72]), G.straw).s(poly([62, 14], [78, 26], [82, 46], [66, 34]), G.straw);
  a.s(poly([8, 306], [32, 276], [62, 262], [36, 298]), G.teal).s(poly([4, 134], [24, 128], [40, 144], [18, 146]), G.teal).s(poly([10, 390], [18, 360], [34, 344], [28, 374]), G.teal);
  a.p('M276 312L276 296M256 314L258 294M238 300L242 288', 2.8);
  return a.f(star(150, 318, 4, 22, 7), 0.8, '#d98a10').p('M108 124L112 140M156 124L152 140M114 128L118 144', 2.6, 0.7);
};
