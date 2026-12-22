import { Cartoon, G, circ, cut, glow, turn } from '../draw';

const WHITE = '#f6efdf', SHADE = '#d9cdb4', SKIN = '#cf8a54', INK = '#2c2344';
const at = (d: string, a: number, x: number, y: number, s = 1) => turn(d, a, 0, 0, s, x, y);
const FIST = 'M-26 10C-30 -6 -26 -17 -17 -17C-13 -22 -5 -22 -2 -17C2 -22 10 -22 13 -17C18 -20 26 -17 27 -8C29 4 26 15 19 19L-15 21C-22 19 -26 16 -26 10Z';
const FINGERS = 'M-14 -15L-12 5M-1 -16L1 6M13 -15L13 5M-22 9C-8 14 6 12 12 6';

/** Retainer: a fair-haired young swordsman shouting, his blade alight across him, a ring of gold about his head. */
export default () => {
  const a = new Cartoon(300, 400, { c: glow(140, 132, 270, [G.gold, G.amber, G.orange, '#d8731c', '#8f6a34', '#2f6f70', G.deep]), cut: cut.rays(140, 132, 18, 0.03, [92, 150, 214]), sun: [140, 126], v: 0.16 });
  a.s(circ(144, 118, 96), G.white, { cut: cut.rays(144, 118, 14, 0.02), v: 0.05 }).s(circ(144, 118, 83), '#c9571a', { cut: cut.rays(144, 118, 14, 0.05) });
  // the banner on his back
  a.s('M218 20L231 23L210 226L196 226Z', G.umber, { cut: cut.bands(0, 64) }).s('M230 44L292 60L284 190L217 172Z', WHITE, { cut: cut.bands(0.2, 52), v: 0.06 });
  a.s('M252 150L250 134C230 132 226 108 240 94C248 104 250 112 252 120C252 104 258 94 266 88C272 98 272 110 268 122C274 116 280 112 286 112C288 128 278 138 262 136L260 152Z', G.amber);
  // hakama, skirts and sash
  a.s('M64 400L84 330L224 330L266 400Z', INK, { cut: cut.rays(150, 250, 40) }).s('M86 344L140 352L128 400L46 400Z', WHITE, { cut: cut.bands(0.15, 30) }).s('M190 352L214 344L240 400L200 400Z', G.gold, { cut: cut.bands(0, 30) });
  // breastplate: a lit side and a shaded side about the ridge
  a.s('M104 196L152 214L150 346L96 346L80 280Z', WHITE, { cut: cut.bands(0.1, 50) }).s('M152 214L196 188L220 270L210 346L150 346Z', SHADE, { cut: cut.bands(-0.1, 50) }).s('M92 332L212 328L216 354L94 360Z', G.bark, { cut: cut.bands(Math.PI / 2, 34) });
  // his far arm swings back, the fist closed
  a.s('M52 252L90 266L70 318L34 306Z', INK).s('M100 200C72 200 48 222 44 254L84 276L108 244Z', WHITE, { cut: cut.bands(0.5, 24) }).s('M36 296L74 308L64 350L28 340Z', G.gold, { cut: cut.bands(0.25, 26) });
  a.s('M26 340C32 332 56 336 62 344C70 356 66 376 56 382C48 390 40 386 38 384C30 388 24 382 22 376C14 366 18 350 26 340Z', SKIN);
  // neck and collar
  a.s('M118 166L174 156L188 200L146 224L106 206Z', INK).s('M96 200L112 186L146 208L182 180L200 188L150 232Z', G.gold, { cut: cut.rays(147, 160, 9, 0.01) });
  // back of the hair, face, ear
  a.s('M160 34C200 40 220 76 206 114C204 134 198 146 190 158L170 150L150 60Z', G.orange);
  a.s('M108 80C104 98 102 110 105 120L99 137C101 147 106 153 109 161C113 175 124 188 138 189C155 186 169 172 177 154L184 116L180 76Z', SKIN).s('M180 112C192 104 201 114 197 129C193 142 184 146 178 140Z', SKIN);
  // locks of hair
  a.s('M150 38C174 42 190 58 194 84C196 104 192 116 186 128C184 114 180 104 172 96Z', G.amber).s('M150 38C172 50 180 72 176 92C174 104 170 112 164 118C160 106 156 96 146 88Z', G.straw).s('M150 38C158 60 156 82 148 98C144 106 140 112 134 116C130 106 126 98 120 92Z', G.gold).s('M150 38C146 62 134 78 122 92C114 102 110 108 108 118C100 112 94 98 96 84C102 58 122 40 150 38Z', G.straw);
  a.s('M98 82L84 74L102 58L98 44L118 44L122 26L142 34L158 16L166 34L188 28L186 48L204 58L190 70C176 48 160 40 148 42C124 44 106 58 98 82Z', G.cream, { cut: cut.rays(146, 80, 10, 0.05) });
  // the great shoulder plate and the arm that holds the sword
  a.s('M236 240L276 236L292 304L250 318Z', INK).s('M178 200C196 164 258 162 288 206L298 262C264 246 230 248 196 272Z', G.gold).s('M188 200C206 176 254 174 280 210L286 244C256 232 224 236 200 254Z', WHITE, { cut: cut.rays(236, 330, 26, 0.02) }).s(circ(236, 208, 17), G.amber, { cut: cut.rays(236, 208, 5) });
  // the sword
  const A = -2.42, X = 168, Y = 300;
  a.s(at('M-112 -9L0 -9L0 9L-112 9Z', A, X, Y), G.ruby, { cut: cut.bands(-0.85, 20) }).s(at('M0 -16C90 -20 170 -18 270 0L270 16C170 8 90 12 0 16Z', A, X, Y), G.white, { cut: cut.bands(-0.7, 86), v: 0.04 }).s(at('M0 -16C90 -20 170 -18 270 0L270 4C170 -5 90 -3 0 1Z', A, X, Y), G.flame, { cut: cut.bands(-0.7, 70) });
  a.s(at(circ(0, 0, 12, 29), A, X, Y), G.gold);
  a.s('M292 288L298 344L242 372L218 332Z', WHITE, { cut: cut.bands(1, 30) }).s('M236 324L218 334L238 374L256 366Z', G.gold).s(at(FIST, A - 3.3, 206, 334, 1.1), SKIN).p(at(FINGERS, A - 3.3, 206, 334, 1.1), 2.8);
  a.p('M31 356L30 376M42 356L41 380M53 358L51 378', 2.8);
  // the shout
  a.f('M150 100C162 128 158 160 138 188C156 186 170 170 177 154L183 116Z', 0.2).f('M108 110C120 120 134 122 164 112L160 132L112 134Z', 0.16);
  a.p('M101 118L122 129', 5.5).p('M134 130L166 114', 6).f(circ(113, 136, 4), 0.95).f(circ(148, 135, 4.8), 0.95).p('M105 133C111 129 118 130 122 135', 3).p('M135 135C143 127 155 127 163 132', 3.6).p('M137 141C146 144 154 142 160 137', 2, 0.7);
  a.p('M126 131C124 142 115 150 116 155C120 159 127 159 132 155', 2.8).f('M109 165C120 159 138 159 150 165C148 181 117 185 109 165Z', 0.95, '#5c1418').f('M113 165C122 162 136 162 145 165L143 171C134 168 122 168 116 171Z', 1, '#fff3d2');
  a.p('M155 158C159 166 159 174 154 180M100 140C104 147 108 151 109 157', 2.2, 0.6);
  return a.p('M240 208L232 208M236 260L238 236M212 262L220 240M262 256L256 234', 2.2, 0.5).p('M112 244L144 252M112 290L146 298M158 250L200 240', 2.2, 0.35);
};
