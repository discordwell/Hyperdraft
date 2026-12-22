import { Cartoon, G, circ, cut, glow } from '../draw';

const NIGHT = '#2a2566', SCARF = '#8a4db8';

/** Storm Spirit: a hooded man with a silver beak of a mask, his cape in rags on the wind; from his hand a talon of blue light reaches out of its rings. */
export default () => {
  const a = new Cartoon(300, 400, { c: glow(76, 150, 310, [G.azure, G.azure, G.cobalt, G.cobalt, G.ink, G.ink]), cut: cut.rays(76, 150, 16, 0.02, [122, 176, 236]), sun: [80, 140] });
  // the rings
  a.s(circ(76, 150, 112), '#7cd3f6', { cut: cut.rays(76, 150, 14, 0.03) }).s(circ(76, 150, 96), G.cobalt, { cut: cut.rays(76, 150, 9) }).s(circ(76, 150, 70), '#7cd3f6', { cut: cut.rays(76, 150, 9, 0.05) }).s(circ(76, 150, 55), G.cobalt);
  a.s('M52 0L76 0L64 34L82 38L54 92L60 54L42 50Z', G.straw);
  // the cape in rags
  a.s('M184 92C190 56 212 34 256 20C242 38 238 54 246 70C262 58 282 58 300 66L288 82L300 100L282 108L296 136L278 136L294 172L276 172L300 222L300 318L270 300L262 340L236 300L190 220Z', NIGHT, { cut: cut.rays(166, 190, 32, 0.01) });
  a.s('M186 84C194 56 218 34 256 20C232 48 224 78 224 112Z', SCARF, { cut: cut.bands(-0.9, 34) });
  // legs and the long skirt
  a.s('M130 288C92 286 60 306 44 342L20 400L112 400L128 352L164 330Z', NIGHT, { cut: cut.bands(-0.5, 40) }).s('M64 306C92 312 104 336 96 362C88 380 74 392 62 400L48 400C70 380 84 358 78 336C74 326 66 320 56 320Z', G.gold, { cut: cut.bands(0, 40) });
  a.s('M136 280L230 276C250 310 266 344 276 400L240 380L218 400L194 372L164 400L152 340Z', '#5a35a0', { cut: cut.rays(174, 190, 26, 0.02) }).s('M140 290C150 330 172 366 208 392L190 400C156 372 134 332 126 296Z', G.gold, { cut: cut.bands(0.2, 44) });
  // the arm that casts
  a.s('M144 188C122 188 104 198 96 214L110 242L152 230Z', G.steel, { cut: cut.bands(1, 24) }).s('M104 204C92 202 84 204 76 200L84 236C94 244 106 242 114 234Z', NIGHT);
  // the talon of light
  a.s('M66 172C46 160 24 162 4 188C4 154 36 134 74 148Z', G.white).s('M74 156C58 132 40 120 12 116C38 94 78 108 94 142Z', G.ice).s('M86 146C88 118 80 98 60 80C94 80 120 114 112 154Z', G.white).s('M64 154C80 136 106 138 114 156C118 180 104 196 108 216L88 216C84 196 68 182 64 154Z', G.ice, { cut: cut.bands(0.1, 36) });
  // body
  a.s('M136 200L230 192L238 286L134 290Z', '#3d45a0', { cut: cut.bands(0.9, 36) }).s('M140 214L186 256L232 206L234 228L192 274L188 290L174 290L174 272L136 234Z', G.gold);
  a.s('M130 270L238 262L240 286L132 294Z', SCARF).s(circ(184, 278, 15), G.gold);
  // the other arm, its hand open and clawed
  a.s('M224 194C254 196 268 214 272 240L276 288L240 292L236 246Z', NIGHT, { cut: cut.bands(-0.1, 34) }).s('M212 178C238 164 268 174 278 206C264 226 244 232 226 228Z', G.steel, { cut: cut.rays(206, 232, 14) }).s('M238 262L278 258L282 278L242 284Z', G.gold);
  a.s('M240 284C224 292 212 306 208 324L222 316L220 344L234 322L240 354L250 326L262 350L266 320L278 332C284 312 284 296 276 282Z', G.steel);
  // scarf, hood, mask
  a.s('M112 176C122 204 144 222 166 224C196 220 222 200 230 168L212 150L122 156Z', SCARF, { cut: cut.rays(168, 110, 16, 0.02) }).s('M134 206L160 254L182 216Z', '#6a3494');
  a.s('M156 34C124 58 106 100 108 158L130 194L212 194C230 172 234 138 222 106C210 70 186 46 156 34Z', '#4a5ac4', { cut: cut.rays(160, 190, 15, 0.02) });
  a.s('M118 136C136 116 194 114 214 134C214 164 194 190 164 204C136 192 118 166 118 136Z', '#15122f');
  a.s('M120 150L142 158L146 172L126 166Z', G.white).s('M176 164L212 146C210 162 196 172 178 176Z', G.white);
  a.s('M138 130L104 104L108 134L142 154Z', G.gold).s('M180 128L228 96L222 126L176 154Z', G.gold);
  a.s('M156 44L132 126L160 214L160 120Z', G.white).s('M156 44L188 122L160 214L160 120Z', G.steel);
  for (const [x, y] of [[132, 238], [124, 254], [116, 270], [105, 284]]) a.s(circ(x, y, 8), G.ruby);
  return a.p('M122 146L142 156M176 160L212 142', 4, 0.95).p('M132 190C152 212 190 208 218 178M124 186C132 202 146 212 158 216', 2.4, 0.5).p('M222 300L218 318M240 304V328M258 302L260 324', 2.2, 0.6);
};
