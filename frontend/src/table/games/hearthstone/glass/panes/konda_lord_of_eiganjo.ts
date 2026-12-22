import { Cartoon, G, circ, cut, glow, poly, star, turn } from '../draw';

const WHITE = '#f0ede4', SHADE = '#b8b8c4', INK = '#23264a', MASK = '#e6e9ea';
const at = (d: string, a: number, x: number, y: number, s = 1) => turn(d, a, 0, 0, s, x, y);
const PETAL = 'M-12 0C-4 -9 8 -8 13 0C6 8 -6 8 -12 0Z';
const FIST = 'M-26 10C-30 -6 -26 -17 -17 -17C-13 -22 -5 -22 -2 -17C2 -22 10 -22 13 -17C18 -20 26 -17 27 -8C29 4 26 15 19 19L-15 21C-22 19 -26 16 -26 10Z';
const FINGERS = 'M-14 -15L-12 5M-1 -16L1 6M13 -15L13 5M-22 9C-8 14 6 12 12 6';

/** Lord of the Castle: a laughing white mask over a cleaver as big as a door, and at his feet a castle drawn in gold. */
export default () => {
  const a = new Cartoon(300, 400, { c: glow(216, 128, 300, ['#7cc4dc', G.azure, '#1f6aa8', '#1a4a8c', '#1c2f70', G.ink]), cut: cut.quarry(66, 84), sun: [190, 130], v: 0.22 });
  // walls in the dusk
  a.s('M0 400L0 262L16 262L16 250L30 250L30 262L46 262L46 290L62 290L62 280L78 280L78 400Z', '#22305f', { cut: cut.bricks(36, 26), v: 0.24 });
  // banner, and the scarf at his neck
  a.s('M222 0L234 0L226 150L214 150Z', G.bark, { cut: cut.bands(0, 50) }).s('M236 18L300 34L292 150L232 134Z', WHITE, { cut: cut.bands(0.2, 60), v: 0.05 }).s(circ(268, 82, 26), G.amber).s(poly([268, 62], [288, 82], [281, 82], [281, 98], [255, 98], [255, 82], [248, 82]), WHITE);
  a.s('M222 140C250 124 268 142 300 128L300 150C276 160 262 152 246 162C262 168 276 166 296 178C270 188 244 184 224 172Z', G.ice, { cut: cut.bands(1.4, 28) });
  // trousers and skirt
  a.s('M96 300L250 300L290 400L60 400Z', INK, { cut: cut.rays(170, 190, 32), v: 0.26 }).s('M104 304L160 312L152 364L70 350Z', G.amber).s('M112 314L149 320L144 350L88 340Z', WHITE);
  a.s('M28 400C26 366 44 348 68 350C94 354 104 376 98 400Z', G.amber).s('M42 400C42 376 54 364 68 366C82 368 88 382 86 400Z', WHITE);
  // breast
  a.s('M136 206L246 202C256 246 250 280 246 316L142 316C132 280 128 240 136 206Z', WHITE, { cut: cut.bands(0.04, 36) }).s('M196 204L246 202C256 246 250 280 246 316L198 316Z', SHADE, { cut: cut.bands(-0.04, 36) });
  // the circle of gold and the castle in it
  a.s(circ(214, 372, 84, 32), G.orange, { cut: cut.rays(214, 372, 16, 0.02) }).s(circ(214, 372, 68, 22), G.straw).s(poly([182, 376], [182, 344], [172, 344], [192, 326], [202, 326], [194, 318], [214, 298], [234, 318], [226, 326], [236, 326], [256, 344], [246, 344], [246, 376]), G.gold, { cut: cut.bands(0, 25) }).s('M206 376L206 358C206 348 222 348 222 358L222 376Z', G.flame);
  // the far arm
  a.s('M146 206C118 200 98 214 92 240L122 262L152 240Z', G.amber).s('M140 214C120 212 108 222 104 238L122 250L142 236Z', WHITE);
  // the near shoulder and arm
  a.s('M250 252L290 250L294 300L256 306Z', INK).s('M212 196C246 178 288 200 298 244L296 284C272 264 240 260 212 270Z', G.amber).s('M218 206C246 194 276 208 286 234C264 224 240 224 218 232Z', WHITE).s('M216 242C242 234 268 238 288 252L288 266C264 252 240 250 216 258Z', SHADE);
  a.s('M292 286C296 312 278 328 246 326L206 318L212 284L254 286Z', WHITE, { cut: cut.bands(1.5, 28) }).s('M224 282L208 282L200 318L218 322Z', G.gold);
  // the cleaver
  const A = -2.03, X = 146, Y = 266;
  a.s(at('M-74 -10L0 -10L0 10L-74 10Z', A, X, Y), INK, { cut: cut.bands(-0.5, 18) });
  a.s(at('M0 -26C80 -50 170 -60 232 -48C256 -38 264 -4 252 32C180 42 80 38 0 24Z', A, X, Y), G.white, { cut: cut.bands(-0.5, 84), v: 0.05 }).s(at('M0 -8C80 -24 150 -28 206 -20C222 -4 230 14 230 34C160 40 80 36 0 24Z', A, X, Y), '#59628c', { cut: cut.bands(-0.5, 70), v: 0.28 }).s(at('M0 6C70 -2 130 -4 184 0C194 10 198 22 198 37C130 40 60 34 0 24Z', A, X, Y), INK, { cut: cut.bands(-0.5, 70), v: 0.28 });
  a.s(at(circ(0, 0, 15, 42), A, X, Y), G.gold, { cut: cut.rays(X, Y, 9, 0.03) }).s(at(circ(0, 0, 6, 20), A, X, Y), G.bark);
  a.s(at(FIST, A + 0.15, 164, 300, 1.02), WHITE).p(at(FINGERS, A + 0.15, 164, 300, 1.02), 2.8).s(at(FIST, A + 3.3, 190, 304, 0.98), G.straw).p(at(FINGERS, A + 3.3, 190, 304, 0.98), 2.8);
  // hood, neck guard
  a.s('M152 122L236 118L246 186L200 222L150 196Z', INK, { cut: cut.rays(196, 130, 11) }).s('M224 96L248 108L264 170L228 190L214 144Z', G.amber).s('M228 110L240 118L252 164L234 174L224 144Z', WHITE);
  // the laughing mask
  a.s('M158 112L228 108C230 134 228 156 220 174C212 190 202 202 190 206C178 204 168 196 164 184L158 170C156 162 160 158 158 150L152 140C156 130 158 122 158 112Z', MASK).f('M206 110C216 140 210 176 186 206C206 200 220 180 226 156L228 108Z', 0.2);
  // helm and its two blades of horn
  a.s('M148 106C146 68 170 46 196 46C226 46 246 70 240 108Z', WHITE, { cut: cut.rays(194, 124, 13, 0.02) }).s('M140 116C160 90 226 86 250 112L244 128C216 112 172 114 146 132Z', G.gold, { cut: cut.rays(194, 210, 26, 0.02) });
  a.s('M168 104C142 84 132 40 152 0C156 40 166 66 190 84Z', G.gold, { cut: cut.bands(0.1, 38) }).s('M190 104C220 88 232 52 222 8C210 46 196 68 172 84Z', G.gold, { cut: cut.bands(0, 38) }).s(circ(181, 98, 11), G.flame);
  // eyes like pits, creased with laughing
  a.f('M156 134C166 128 176 132 180 142C172 148 162 148 156 134Z', 0.96).f('M190 142C196 130 212 126 224 132C218 146 202 150 190 142Z', 0.96).f(circ(170, 140, 2.8) + circ(207, 138, 3.2), 1, '#ffc23c');
  a.p('M154 128C164 121 176 125 183 134', 4.4).p('M187 134C196 122 214 118 228 124', 4.8).p('M184 140C182 150 172 156 174 161C179 165 186 165 191 161', 2.6);
  a.f('M162 164C176 172 198 172 214 158C214 180 202 196 190 197C176 196 166 184 162 164Z', 0.96, '#2a1020').f('M166 168C178 174 198 173 211 163L209 171C198 180 180 181 169 176Z', 1, '#fffaf0').p('M178 174L179 181M188 174L189 181M199 171L201 178', 1.8, 0.8).p('M216 150C224 156 222 168 216 176M158 158C156 164 158 170 161 174', 2.4, 0.6).p('M156 148L162 150M218 144L226 142', 2, 0.5);
  // sparks
  for (const [x, y, r] of [[96, 178, 15], [44, 226, 11], [104, 58, 10], [120, 118, 8]]) a.s(star(x, y, 4, r * 1.5, r * 0.45, 0.4), G.straw);
  for (const [x, y, t] of [[284, 212, 0.4], [22, 300, 0.6], [116, 24, -0.4]]) a.s(at(PETAL, t, x, y), G.rose);
  return a;
};
