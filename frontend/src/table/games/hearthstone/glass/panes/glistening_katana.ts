import { Cartoon, G, circ, cut, glow, star, turn, type Fill } from '../draw';

const BLACK = '#2d3050';
const opal: Fill = (_x, _y, k) => [G.white, G.ice, G.pale, G.white, '#e9c9ee'][k % 5];
/** Finishing Cut: a warrior in black and gold drops low, and the great opal blade sweeps out in front of him, glinting. */
export default () => {
  const a = new Cartoon(300, 400, {
    c: glow(212, 130, 300, [G.gold, G.amber, G.orange, G.flame, G.ruby, G.wine, G.plum]), cut: cut.bricks(66, 46), sun: [200, 130],
  });
  // The arm flung back, its hand open.
  a.s('M222 128L262 108L278 128L250 164L226 160Z', BLACK, { cut: cut.bands(0.9, 24) }).s('M250 118L268 98L286 118L272 136Z', G.gold);
  a.s(turn('M262 112C256 98 246 90 238 80C236 70 246 68 252 76L264 88C262 70 258 54 260 38C264 28 274 32 274 42L278 76C282 58 286 42 294 34C302 32 306 40 302 48L292 84C300 74 308 66 316 66C322 72 318 80 312 86L292 112C286 120 278 122 272 122Z', 0.35, 272, 116, 0.92, -8, -2), G.slate);
  // Legs: one knee out to the left, the other folded under him.
  a.s('M150 270C110 268 72 290 58 328L20 400L116 400L166 330Z', BLACK, { cut: cut.rays(170, 260, 26, 0.01) });
  a.s('M56 306L108 314L98 372L42 362Z', G.gold).s('M66 319L95 324L88 358L56 352Z', (_x, _y, k) => (k % 2 ? G.steel : G.slate), { cut: cut.bands(0.85, 200) });
  a.s('M206 270C246 272 284 300 292 338L262 400L196 400L176 330Z', BLACK, { cut: cut.rays(180, 250, 26) }).s('M246 330L296 318L296 340L250 354Z', G.gold);
  // Body.
  a.s('M168 158L240 150L250 200L236 268L174 274L162 214Z', BLACK, { cut: cut.rays(206, 130, 24, 0.01) });
  a.s('M176 172L206 196L238 168L240 186L208 216L174 192Z', G.gold).s('M170 246L244 240L242 262L172 268Z', G.gold, { cut: cut.bands(1.5, 26) });
  a.s('M166 268L206 268L214 356L186 372L164 340Z', G.plum, { cut: cut.bands(0, 40) });
  a.s('M228 262L266 276L288 310L240 300Z', G.gold).s('M232 272L258 282L270 298L242 292Z', BLACK);
  // The near arm, down to the hilt.
  a.s('M176 148C146 142 122 160 116 194L160 214L190 180Z', BLACK, { cut: cut.bands(-0.6, 28) }).s('M116 184L164 206L158 226L112 204Z', G.gold);
  a.s('M124 206L162 218L186 262L150 276L126 246Z', G.slate, { cut: cut.bands(0.4, 27) });
  // The blade: the bright edge, and the dark back of it.
  a.s('M34 24C-4 96 6 190 62 246C100 280 140 298 184 302L190 250C140 232 96 190 70 134C54 98 44 62 34 24Z', opal, { cut: cut.rays(206, 40, 34, 0.012) });
  a.s('M34 24C50 76 74 124 108 162C134 192 162 214 196 232L188 272C142 254 96 212 68 158C52 118 42 72 34 24Z', G.cobalt, { cut: cut.rays(206, 40, 24, 0.01) });
  // Guard, hub, fist.
  a.s('M232 276L288 300L282 318L230 304Z', G.umber, { cut: cut.bands(-1.2, 20) });
  a.s('M212 262C228 252 250 256 258 268C268 276 268 290 262 296C262 308 252 318 240 318C224 322 206 314 202 302Z', G.clay);
  a.s(circ(192, 280, 42), G.gold).s(circ(192, 280, 30), (_x, _y, k) => (k % 2 ? G.umber : G.amber), { cut: cut.rays(192, 280, 10) }).s(circ(188, 280, 14), G.straw);
  // The head, bent over the blade.
  a.s('M158 74L128 84L124 122L150 140L172 112Z', BLACK, { cut: cut.bands(-0.3, 26) }).s('M222 80L250 96L248 136L222 148L208 118Z', BLACK, { cut: cut.bands(0.5, 26) });
  a.s('M150 98L214 96C218 118 214 138 204 152L180 172C162 166 154 150 154 136L148 124Z', G.flesh);
  a.s('M202 100L228 98L224 138L190 174L180 172L204 140Z', G.gold);
  a.s('M146 100C142 58 164 28 188 26C216 28 234 56 230 98C204 84 172 86 146 100Z', BLACK, { cut: cut.rays(190, 110, 13, 0.03) });
  a.s('M178 24L198 24L198 80L176 82Z', G.gold);
  a.s('M126 56L150 88L186 96L222 84L244 50C246 84 236 104 216 110L186 118L156 112C138 104 126 84 126 56Z', G.gold, { cut: cut.bands(Math.PI / 2, 186) });
  a.s(star(36, 34, 4, 38, 12), G.white).s(star(98, 84, 4, 34, 11), G.white).s(star(30, 214, 4, 26, 10), G.white);
  a.p('M152 121C157 118 162 121 165 126M176 127C182 119 192 118 200 121', 5).f('M153 128C158 125 163 128 165 132C160 135 156 134 153 128ZM177 133C182 127 191 127 197 130C191 136 183 137 177 133Z', 0.95);
  a.p('M169 126C167 134 162 139 161 144C164 148 169 148 173 145', 2.8).p('M164 157C170 153 178 153 185 155', 3.4).p('M168 163L176 163', 2.2, 0.6).p('M198 138C196 146 190 152 186 158', 2.2, 0.6);
  return a.p('M264 276L244 274M264 294L244 292M254 312L242 306', 2.8);
};
