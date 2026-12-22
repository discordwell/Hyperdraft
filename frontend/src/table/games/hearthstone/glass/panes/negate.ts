import { Cartoon, G, circ, cut, glow, poly, star } from '../draw';

/** Iron Wall: a bronze knight with a halo of carved links thrusts out one great open hand, and the lightning breaks on it. */
export default () => {
  const a = new Cartoon(300, 400, {
    c: glow(40, 176, 330, [G.white, G.ice, G.teal, G.azure, G.cobalt, G.violet, G.violet]),
    cut: cut.rays(40, 176, 22, 0.01, [80, 150, 230]), sun: [50, 180],
  });
  // The halo, the cloak.
  a.s(circ(214, 106, 84), G.amber, { cut: cut.rays(214, 106, 12, 0.02) }).s(circ(214, 106, 56), G.violet, { cut: cut.rays(214, 106, 7) });
  a.s('M84 236C44 270 14 330 0 400L190 400L190 250Z', G.ink, { cut: cut.rays(130, 190, 40, 0.01) }).s('M66 250C36 290 20 340 14 400L34 400C38 346 54 302 82 268Z', G.orange, { cut: cut.bands(0, 50) });
  // Shoulders, breastplate, belt, skirts.
  a.s('M246 172C280 158 304 190 300 246L268 250L240 216Z', G.gold, { cut: cut.rays(240, 246, 18) });
  a.s('M146 300L252 300L262 400L128 400Z', G.slate, { cut: cut.bands(Math.PI / 2, 26) });
  a.s('M184 330L228 330L236 400L176 400Z', G.gold, { cut: cut.bands(Math.PI / 2, 24) });
  a.s('M146 184L212 166L268 184L262 246L238 292L208 316L172 292L148 244Z', G.bark, { cut: cut.rays(212, 130, 26, 0.012) });
  a.s('M160 196L212 224L262 196L260 216L212 246L164 218Z', G.gold).s('M176 256L210 276L246 254L240 274L210 298L182 278Z', G.gold);
  a.s('M156 304L256 302L258 322L152 324Z', G.umber).s('M206 292L228 316L206 344L184 316Z', G.straw).s('M206 304L216 316L206 330L196 316Z', G.teal);
  // The shield at his side.
  a.s('M264 236L300 262L300 360L270 396L232 350L228 280Z', G.gold, { cut: cut.rays(266, 310, 7, 0.05) });
  a.s('M264 258L290 278L288 344L268 372L246 340L244 288Z', G.slate, { cut: cut.rays(266, 312, 5, 0.1) });
  // The helm.
  a.s('M214 50L252 80L246 140L214 170L182 140L176 80Z', G.amber, { cut: cut.rays(214, 104, 4, 0.125) });
  a.s('M214 50L252 80L214 104L176 80Z', G.straw, { cut: cut.bands(Math.PI / 2, 214) });
  a.s('M182 98L214 118L246 98L244 118L223 129L222 158L214 166L206 158L205 129L184 118Z', G.ink);
  // The lightning, breaking on the hand.
  a.s(star(48, 196, 10, 52, 20, 0.2), G.white);
  a.s('M0 34L34 78L24 88L52 124L46 158L22 112L32 100L0 62Z', G.white).s('M44 0L68 44L58 54L76 92L60 88L40 50L50 40L26 0Z', G.white);
  a.s('M0 262L30 236L30 252L50 232L40 262L18 272L18 262L0 284Z', G.white);
  a.s(poly([14, 300], [34, 276], [36, 298], [22, 318]), G.pale).s(poly([48, 306], [62, 282], [70, 302], [58, 326]), G.pale);
  // The hand: cuff, fingers, palm, thumb.
  a.s('M62 230C74 264 138 268 156 230L168 256C146 302 78 298 54 256Z', G.orange, { cut: cut.rays(110, 200, 18) });
  a.s('M64 204L28 146C20 130 40 116 54 130L88 172Z', G.teal, { cut: cut.bands(1.05, 40) });
  a.s('M68 180L54 92C54 74 80 70 86 88L98 166Z', G.sky, { cut: cut.bands(0, 38) });
  a.s('M90 164L96 60C98 40 126 40 128 60L126 166Z', G.gold, { cut: cut.bands(0, 40) });
  a.s('M116 168L144 82C150 66 174 70 174 88C174 98 156 152 150 182Z', G.gold, { cut: cut.bands(-0.3, 38) });
  a.s('M64 192C62 170 84 158 106 156C130 156 148 166 152 184C156 208 154 226 144 242C130 260 94 262 80 246C68 232 62 212 64 192Z', G.amber);
  a.s('M64 192C62 170 84 158 106 156C130 156 148 166 152 184C134 196 88 200 64 192Z', G.gold);
  a.s('M152 186C134 192 112 214 108 252C122 258 138 254 146 242C160 236 172 232 184 222C200 208 212 196 218 184C222 168 204 160 192 172C180 184 166 190 152 186Z', G.gold, { cut: cut.bands(-0.85, 200) });
  a.p('M180 184L192 210M60 150L42 160', 2.8, 0.8).p('M74 210C82 214 88 224 90 238M84 206C94 210 98 214 100 222', 2.6, 0.7);
  a.p('M94 176V188M112 174V190M130 172V186', 2.4, 0.6);
  a.f('M188 106L206 117L203 121L188 114ZM240 106L222 117L225 121L240 114Z', 1, '#9ff3ff');
  return a.p('M214 54V100M190 82L202 90M238 82L226 90', 2.4, 0.6);
};
