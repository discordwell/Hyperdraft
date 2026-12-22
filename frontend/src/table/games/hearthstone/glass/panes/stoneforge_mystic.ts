import { Cartoon, G, circ, cut, ramp, star, turn } from '../draw';

/** Forge Maiden: silver hair and red eyes under a ring of light, hammer up, one hand thrown out over the glowing anvil. */
export default () => {
  const a = new Cartoon(300, 400, {
    c: (x, y) => {
      const d = Math.hypot(x - 146, y - 336);
      return d < 104 ? ramp([G.cream, G.gold, G.orange], d / 104) : ramp([G.teal, G.teal, G.azure, G.deep, G.ink], (d - 104) / 280);
    },
    cut: cut.rays(146, 336, 24, 0.02, [104, 176, 246, 300]), sun: [150, 300],
  });
  // The ring over her head, and the hair that streams away.
  a.s(circ(168, 74, 62), G.gold, { cut: cut.rays(168, 74, 12) }).s(circ(168, 74, 47), G.teal);
  a.s('M206 84C244 96 272 124 276 160C280 184 270 200 262 210C262 186 254 170 240 168C246 184 244 200 236 212C230 184 216 160 200 146Z', G.ice, { cut: cut.rays(190, 60, 34, 0.01) });
  // Skirts and cloak.
  a.s('M118 250C70 274 30 320 6 400L294 400C278 330 250 280 210 250Z', G.umber, { cut: cut.rays(160, 170, 40, 0.01) });
  // The blades she has made, hanging in the air.
  const sword = 'M0 -44L10 -30L9 10L22 12L22 22L7 23L7 42L-7 42L-7 23L-22 22L-22 12L-9 10L-10 -30Z';
  a.s(turn(sword, -0.62, 0, 0, 1.05, 252, 62), G.pale, { cut: cut.bands(-0.62, 36) }).s(turn(sword, 2.7, 0, 0, 1.1, 40, 236), G.pale, { cut: cut.bands(-0.44, 36) });
  // The raised arm and the hammer.
  a.s('M126 186L84 196L52 162L78 138L104 154L128 160Z', G.slate, { cut: cut.bands(1.1, 28) });
  a.s('M138 166C112 156 88 170 84 196L116 220L144 196Z', G.steel, { cut: cut.bands(-0.7, 28) }).s('M80 188L120 214L114 228L74 202Z', G.gold);
  a.s(turn('M-8 -40L8 -40L8 92L-8 92Z', -0.3, 0, 0, 1, 56, 84), G.bark, { cut: cut.bands(-0.3, 34) });
  a.s(turn('M-44 -26L44 -26L44 26L-44 26Z', -0.3, 0, 0, 1, 60, 70), G.clay, { cut: cut.bands(Math.PI / 2 - 0.3, 30), v: 0.25 });
  a.s(turn('M-12 -32L12 -32L12 32L-12 32Z', -0.3, 0, 0, 1, 60, 70), G.umber).s(turn('M-44 -26L-30 -26L-30 26L-44 26Z', -0.3, 0, 0, 1, 60, 70), G.amber);
  a.s('M50 112C58 104 80 104 86 112C92 118 90 126 86 130C90 138 86 146 80 148C74 156 58 156 52 148C44 140 44 120 50 112Z', G.wine);
  // Body: breastplate, collar, belt.
  a.s('M128 170L208 170L216 226L196 270L138 270L118 226Z', G.slate, { cut: cut.rays(168, 130, 22, 0.02) });
  a.s('M124 194L164 204L162 236L142 246L122 226Z', G.steel).s('M172 204L212 194L214 226L192 246L174 236Z', G.steel);
  a.s('M136 164L200 164L186 188L168 200L150 188Z', G.gold).s('M130 256L204 256L212 278L124 278Z', G.clay, { cut: cut.bands(Math.PI / 2, 30) }).s(circ(168, 267, 14), G.gold);
  // The other arm: shoulder, bracer, the open glove.
  a.s('M204 192L246 204L256 232L226 250L204 226Z', G.umber, { cut: cut.bands(-0.6, 26) });
  a.s('M196 166C222 158 246 174 250 202L216 220L194 196Z', G.steel, { cut: cut.bands(0.7, 28) }).s('M252 192L212 214L218 230L258 208Z', G.gold);
  a.s('M224 226L252 212L264 232L238 250Z', G.gold);
  a.s('M236 240C246 226 258 224 266 218C270 206 276 194 284 190C292 194 288 204 284 216C292 210 300 208 304 212L304 222C296 226 290 230 286 234C294 234 300 238 302 244C298 252 288 248 280 248C286 256 290 266 284 272C276 274 270 262 264 258C254 262 244 270 232 278C222 280 220 270 226 266C234 260 236 252 236 240Z', G.amber);
  // The anvil, white hot on top.
  a.s('M52 326L236 326L272 344L214 358L206 400L96 400L90 360L62 350Z', G.slate, { cut: cut.rays(150, 250, 22) }).s('M66 318L230 318L240 336L62 336Z', G.gold, { cut: cut.bands(Math.PI / 2, 44) });
  a.s(star(146, 312, 9, 46, 13, -1.4), G.white);
  // Hair behind the face, the face, the locks over it, the circlet.
  a.s('M168 40C126 40 106 74 112 118C114 146 108 166 98 184C120 190 134 180 140 164L198 164C206 178 214 186 226 186C218 164 222 142 224 118C230 74 210 40 168 40Z', G.ice, { cut: cut.rays(168, 40, 26, 0.01) });
  a.s('M134 98L204 98C206 126 196 152 168 168C142 152 132 126 134 98Z', G.flesh);
  a.s('M168 42C138 44 124 66 124 104C122 136 126 156 116 180C140 172 146 140 142 116C146 104 156 98 164 78Z', G.white, { cut: cut.bands(1.35, 60) });
  a.s('M168 42C198 44 214 66 214 104C216 136 212 160 222 184C198 176 192 140 196 116C192 104 178 98 164 78Z', G.white, { cut: cut.bands(1.75, 60) });
  a.s('M118 86C108 78 104 60 108 40C114 56 124 66 134 72Z', G.gold).s('M118 82C146 66 190 66 218 82L216 98C190 82 146 82 120 98Z', G.gold, { cut: cut.bands(Math.PI / 2, 200) }).s(circ(168, 80, 14), G.straw);
  // Her face: a shout.
  a.p('M145 112C150 108 158 112 162 118M176 118C180 112 188 108 194 112', 4);
  a.f('M144 121C148 115 158 117 162 124C158 131 148 131 144 121ZM176 124C180 117 190 115 194 121C190 131 180 131 176 124Z', 1, '#fff8ea');
  a.f(circ(154, 124, 4.8, 5.6) + circ(184, 124, 4.8, 5.6), 1, '#c4152c').f(circ(154, 124, 2) + circ(184, 124, 2), 1);
  a.p('M143 121C147 114 158 115 163 124M175 124C180 115 191 114 195 121', 2.6).p('M170 128L167 137L171 138', 2).f('M160 146C166 143 172 143 177 146C176 156 162 156 160 146Z', 0.95, '#7c1420');
  return a.p('M88 114L70 118M88 130L70 133M80 148L66 146', 2.6);
};
