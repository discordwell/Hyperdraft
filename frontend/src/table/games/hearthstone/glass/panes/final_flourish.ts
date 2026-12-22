import { Cartoon, G, circ, cut, feather, ramp, type Fill } from '../draw';

const BLACK = '#30304a', RUST = '#b8431f';
const laced: Fill = (_x, _y, k) => (k % 2 ? RUST : BLACK);
/** The Wounded General: bare-faced and bleeding, hair flying, he holds the blow off with one shining hand and lowers his sword. */
export default () => {
  const a = new Cartoon(300, 400, {
    c: (x, y) => {
      const d = Math.hypot(x - 66, y - 116);
      return d < 190 && y < 230 ? ramp([G.white, G.ice, G.sky, G.azure, G.cobalt, G.ink], d / 190) : y < 230 ? ramp([G.ink, G.violet], (d - 190) / 80) : ramp([G.plum, G.orange, G.amber, G.orange, G.wine], (y - 230) / 170);
    },
    cut: cut.rays(66, 116, 22, 0.03, [70, 126, 190, 260]), sun: [80, 130],
  });
  // Hair and cords in the wind.
  a.s('M186 60C220 60 238 30 262 34C284 24 290 12 300 10L300 48C280 58 266 60 250 70C270 72 288 84 300 80L300 110C270 112 240 104 206 104Z', G.wine, { cut: cut.bands(-0.2, 22, 4) });
  a.s('M236 112C262 118 276 130 300 126L300 154C280 158 256 148 236 142Z', RUST, { cut: cut.bands(1.4, 32) });
  a.s('M134 262C108 270 96 300 60 296L34 322L36 296C66 268 100 260 126 240Z', RUST, { cut: cut.bands(1.2, 34) });
  // Skirts of plate, body.
  a.s('M130 290L262 280L300 400L70 400Z', laced, { cut: cut.rays(190, 200, 34) });
  a.s('M130 172L236 172L250 250L232 306L148 306L128 240Z', (_x, _y, k) => (k % 2 ? RUST : '#8c2618'), { cut: (x, y) => Math.floor((y + ((x - 186) * (x - 186)) / 150) / 25) });
  a.s('M136 180L176 188L222 176L220 206L178 216L138 206Z', G.steel, { cut: cut.bands(Math.PI / 2, 60) });
  // The raised arm, the ring of light, the open hand.
  a.s('M96 176L74 204L108 236L146 226L148 178L124 164Z', BLACK, { cut: cut.bands(0.9, 27) }).s('M66 186L98 160L112 178L82 206Z', RUST);
  a.s(circ(66, 112, 66), G.white, { cut: cut.rays(66, 112, 16, 0.02) }).s(circ(66, 112, 52), G.sky, { cut: cut.rays(66, 112, 9) });
  a.s('M56 184C52 168 48 160 42 150C32 146 22 144 14 138C10 130 18 124 26 126L38 130C28 118 16 108 14 98C16 90 26 90 30 98L46 114C40 98 32 82 34 70C38 62 48 64 50 72L62 106C60 90 56 70 60 58C66 50 76 54 76 64L82 108C88 102 90 92 96 86C104 82 110 90 106 98C102 112 98 128 92 142C90 156 92 166 96 172Z', G.flesh);
  // The sword, low.
  a.s('M2 238C30 296 90 330 174 336L172 356C84 354 22 316 2 238Z', G.ice, { cut: cut.rays(170, 170, 30, 0.01) }).s('M2 238C36 286 96 316 176 320L174 338C88 334 30 298 2 238Z', G.steel, { cut: cut.rays(170, 170, 22, 0.02) });
  // The near arm: shoulder plates, sleeve, bracer, fist and guard.
  a.s('M232 236L290 232C300 262 296 296 280 316L240 300Z', BLACK, { cut: cut.bands(0.4, 26) });
  a.s('M246 280L284 306L236 356L212 332Z', G.steel, { cut: cut.bands(-0.8, 60) }).s('M206 322L244 352L232 366L198 338Z', G.gold);
  a.s('M214 152C258 144 290 180 300 232L240 256L206 196Z', laced, { cut: cut.bands(-0.42, 22) }).s('M300 222L300 240L240 268L232 252Z', G.gold);
  a.s('M184 324C196 314 218 320 222 334C230 344 228 362 218 368C208 378 190 376 184 366C176 356 176 334 184 324Z', G.flesh);
  a.s('M170 306C184 306 190 330 188 346C188 364 180 382 170 382C160 378 164 360 166 344C168 328 160 316 170 306Z', G.gold);
  // The head: neck guard, face, hair, helmet with two flat horns.
  a.s('M186 92L230 84L252 130L214 172L190 150Z', laced, { cut: cut.bands(-1.0, 20) }).s('M224 78L240 84L262 130L248 140Z', G.gold);
  a.s('M126 100L198 96C204 122 202 144 190 164L164 184C146 180 134 164 132 146L122 130Z', G.flesh);
  a.s('M186 100L204 96C206 124 204 150 190 168L166 188L160 184C178 168 188 150 186 126Z', G.umber);
  a.s('M132 154C142 148 164 150 172 158C176 166 172 176 164 184C146 180 136 168 132 154Z', G.clay);
  a.s('M114 98C112 58 138 38 166 40C194 44 208 66 202 100C176 84 144 84 114 98Z', BLACK, { cut: cut.rays(160, 104, 11, 0.02) });
  a.s('M108 96C138 78 176 78 208 96L206 116C176 98 140 98 112 116Z', RUST, { cut: cut.bands(Math.PI / 2, 40) });
  a.s('M140 98C112 90 100 56 108 14L122 20C122 48 130 68 146 74C162 68 170 52 164 34L176 0L196 6C194 20 190 28 188 40C186 72 170 96 140 98Z', G.gold, { cut: cut.rays(145, 40, 9, 0.02) });
  a.s(circ(143, 86, 11), G.cream);
  // His face, worn and calling out.
  a.p('M126 120C132 116 140 119 144 125M156 126C164 117 176 116 184 121', 5);
  a.f('M127 129C132 124 140 126 144 131C139 136 131 136 127 129ZM156 133C162 126 173 125 180 129C174 137 163 138 156 133Z', 1, '#fff8ea').f(circ(136, 131, 3.4) + circ(167, 132, 3.8), 1, '#1d50b8');
  a.p('M126 129C132 123 140 125 145 131M155 133C162 125 174 124 181 129', 2.4).p('M148 126C146 136 139 143 138 148C142 152 148 152 153 149', 2.8);
  a.f('M138 170C140 160 148 157 154 157C160 157 167 161 169 171C166 179 160 181 153 181C146 181 140 177 138 170Z', 0.95, '#4c0a12').f('M142 167C145 161 149 160 154 160C159 160 163 162 166 168C158 165 150 164 142 167Z', 1, '#fff8ea').p('M134 166C138 154 146 153 153 153C162 153 170 157 174 168', 3.6);
  a.p('M160 143L184 152', 4, 0.95, '#c4152c').p('M174 149L173 160', 3, 0.95, '#c4152c');
  for (const [x, y, r] of [[8, 60, -0.9], [30, 30, -1.2], [90, 22, -1.6], [4, 176, 0.5], [44, 206, 1.4]]) a.s(feather(x, y, 28, 14, r), G.rose);
  a.p('M46 142C56 134 72 132 86 136M66 170C64 156 72 146 88 144', 2.6, 0.7);
  return a.p('M222 334L204 338M226 350L204 352M218 368L202 364', 2.8);
};
