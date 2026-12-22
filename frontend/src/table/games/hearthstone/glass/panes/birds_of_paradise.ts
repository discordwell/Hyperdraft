import { Cartoon, G, TAU, circ, cut, glow, turn } from '../draw';

const STEEL = '#2348b8', LIT = '#3a74dc', DUSK = '#5a3bb0', FIRE = '#6fe8f6';
const WING = ['#35c4d8', '#2ba6d6', '#2587d0', '#2368c4', '#2450b4', '#3a3fae'], TAIL = [DUSK, G.cobalt, '#4a49b8', '#2560c0', DUSK];

/** A long feather that bends: from (x, y), `len` long, at an angle, its tip drawn aside by `bend`. */
const plume = (x: number, y: number, len: number, w: number, t: number, bend: number) =>
  turn(`M0 ${-w * 0.4}C${len * 0.35} ${-w} ${len * 0.75} ${-w * 0.7 + bend * 0.5} ${len} ${bend}C${len * 0.7} ${w + bend * 0.5} ${len * 0.3} ${w} 0 ${w * 0.5}Z`, t, 0, 0, 1, x, y);

/** Ashborn Falconer: a blue and gold bird-knight swooping down, one hand over a ring of blue fire with a soul in it. */
export default () => {
  const a = new Cartoon(300, 400, { c: glow(160, 190, 260, ['#ff8f86', '#e6324a', G.ruby, '#a81030', G.wine]), cut: cut.rays(160, 190, 20, 0.01, [150]), sun: [160, 170] });
  [0.42, 0.68, 0.94, 1.2, 1.46].forEach((t, i) => a.s(plume(170, 236, [146, 176, 186, 176, 160][i], 15, t, 14), TAIL[i]));
  [2.5, 2.2, 1.92].forEach((t, i) => a.s(plume(154, 240, [124, 160, 164][i], 14, t, -12), TAIL[i]));
  // Wings held high: feathers rooted along a golden bone.
  [[142, 164, 116, 3.0], [128, 148, 128, -2.98], [112, 128, 120, -2.72], [100, 104, 106, -2.5], [92, 78, 88, -2.3], [86, 54, 58, -2.05]].forEach(([x, y, l, t], i) => a.s(plume(x, y, l, 15, t, 10), WING[5 - i]));
  [[192, 166, 104, 0.2], [206, 150, 112, -0.1], [220, 130, 104, -0.36], [230, 106, 92, -0.6], [238, 80, 78, -0.82], [242, 56, 54, -1.08]].forEach(([x, y, l, t], i) => a.s(plume(x, y, l, 15, t, -10), WING[5 - i]));
  a.s('M146 170C112 156 82 108 78 34C96 62 104 96 126 122C138 136 150 146 156 154Z', G.gold, { cut: cut.rings(150, 170, [50, 88]) }).s('M184 170C220 156 250 108 252 40C234 66 226 98 206 124C196 136 184 146 178 154Z', G.gold, { cut: cut.rings(182, 170, [50, 88]) });
  // Legs: one driving down, one folded behind.
  a.s('M176 250C210 256 238 276 246 300C244 318 226 326 208 320L168 290Z', LIT).s('M208 316L246 302C250 328 240 350 226 366L204 352C212 340 212 330 208 316Z', STEEL).s('M204 348L230 360C234 376 226 392 214 396L210 382L198 390L200 374L188 376C190 362 196 354 204 348Z', G.gold);
  a.s('M150 248L194 254C194 288 178 312 160 328L122 312C122 288 134 264 150 248Z', STEEL).s('M118 326L156 332C146 358 132 380 126 400L90 400C96 372 106 350 118 326Z', LIT).s('M120 302C132 292 156 296 168 310L154 346L136 354L112 334Z', G.gold).s(circ(138, 322, 11), FIRE);
  // Body, and the arm flung back.
  a.s('M194 176C222 178 242 194 250 214L232 230C218 216 204 208 190 204Z', LIT).s('M226 216L256 204L268 236L240 248Z', G.gold);
  a.s('M240 244L268 234C280 244 290 258 296 276C294 284 286 282 280 274L284 298C280 306 270 302 268 292L262 278L260 302C254 310 246 304 246 294L244 274L234 284C226 286 224 278 228 268Z', G.amber);
  a.s('M130 176C146 164 184 164 200 176C204 204 194 230 190 260L152 258C140 232 128 208 130 176Z', STEEL, { cut: cut.rays(166, 330, 28, 0.018) });
  a.s('M130 172L166 206L202 172L200 194L166 232L134 196Z', G.gold).s(circ(166, 214, 11, 13), FIRE).s('M146 246L170 264L196 248L204 262L172 304L136 260Z', G.gold);
  a.s('M178 162C200 148 230 158 240 180L208 190L188 180Z', G.gold).s('M146 188C122 198 98 194 80 178L92 158C108 168 126 172 144 166Z', LIT).s('M154 164C136 150 114 154 104 174L126 190L150 182Z', G.gold);
  // The ring of blue fire, and the one curled up in it.
  for (let i = 0; i < 9; i++) {
    const t = (i * TAU) / 9 + 0.2, at = (r: number, o: number) => `${(68 + Math.cos(t + o) * r).toFixed(1)} ${(276 + Math.sin(t + o) * r).toFixed(1)}`;
    a.s(`M${at(46, -0.34)}C${at(66, -0.2)} ${at(72, 0.1)} ${at(80, 0.42)}C${at(66, 0.36)} ${at(56, 0.36)} ${at(46, 0.36)}Z`, '#2f9fd8');
  }
  a.s(circ(68, 276, 57), (_x, _y, k) => (k % 2 ? G.ice : FIRE), { cut: cut.rays(68, 276, 12) }).s(circ(68, 276, 41), G.wine);
  a.s('M42 308C36 288 42 270 56 264C52 248 62 238 74 240C86 242 90 254 84 264C80 270 76 270 74 272L78 282C92 276 102 284 100 296L98 310C82 318 58 318 42 308Z', FIRE);
  a.p('M56 264C62 268 70 270 74 270M60 278C62 290 72 298 90 292M58 308C66 298 78 300 86 312M78 282C74 288 72 292 74 296', 2.8, 0.8, '#0e3a66');
  a.s('M96 158C82 146 66 138 50 136C40 138 42 146 50 150L30 150C22 154 24 162 34 164L52 166L36 176C32 184 38 188 46 186L64 180L58 194C58 202 66 202 72 196L84 184Z', G.amber).p('M52 150L70 158M52 166L70 168M64 180L76 174', 2.2, 0.7);
  // Head bent to the ring: a tall crest, a helm like a hawk's face, two slits of light.
  const h = (d: string) => turn(d, 0.2, 156, 120, 1.02, -4, 4);
  a.s(h('M132 84C122 48 138 20 170 0C164 26 194 46 186 86Z'), G.cobalt).s(h('M148 82C140 56 150 36 166 22C166 46 180 58 174 84Z'), DUSK);
  a.s(h('M116 96C120 68 192 68 196 96C200 122 186 148 156 172C126 148 112 122 116 96Z'), STEEL);
  a.s(h('M118 106L104 58L138 84L156 58L174 84L208 58L194 106L164 122L156 178L148 122Z'), G.gold, { cut: (x) => (x < 156 ? 0 : 1) });
  a.s(h('M120 110L146 122L146 136L128 128Z'), G.ice).s(h('M192 110L166 122L166 136L184 128Z'), G.ice);
  return a.p(h('M116 106L148 121M196 106L164 121'), 4.6).f(h(circ(138, 125, 3) + circ(174, 125, 3)), 0.95).p(h('M136 142L148 154M176 142L164 154'), 2.4, 0.6);
};
