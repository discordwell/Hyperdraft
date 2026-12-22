import { Cartoon, G, circ, cut, glow, poly, star } from '../draw';

/** Smelt: a red goblin, welding mask thrown back, melts a green golem and draws the metal out as a glowing ribbon. */
export default () => {
  const a = new Cartoon(300, 400, {
    c: glow(46, 216, 330, [G.cream, G.gold, G.orange, G.violet, G.cobalt, G.cobalt, G.ink]),
    cut: cut.rays(46, 216, 20, 0.03, [64, 136, 214, 290]), sun: [60, 215],
  });
  // The goblin's body, his far arm, the spiked shoulder.
  a.s('M136 190L236 186L268 300L240 350L150 330L132 262Z', G.umber, { cut: cut.bands(0.1, 36) });
  a.s('M156 208L214 202L218 262L166 268Z', G.amber, { cut: cut.bands(0.1, 32) });
  a.s('M158 194C130 196 122 216 110 230L112 258C140 260 164 238 174 220Z', G.bark, { cut: cut.bands(1.1, 24) });
  a.s(poly([226, 184], [240, 146], [254, 174]), G.straw).s(poly([262, 182], [292, 158], [284, 200]), G.straw);
  a.s('M212 184C240 160 280 172 294 218L278 242L222 226Z', G.steel, { cut: cut.rays(214, 250, 16, 0.02) });
  a.s('M246 236L286 238C296 266 282 292 252 304L226 286C246 272 250 254 246 236Z', G.bark, { cut: cut.bands(0.5, 26) });
  // The golem below: shoulder, helm, shoulder with the gold scroll.
  a.s('M0 282C30 262 66 278 80 318L82 400L0 400Z', G.emerald, { cut: cut.rays(0, 400, 14, 0.01) });
  a.s('M66 330L200 330L210 400L62 400Z', G.deep, { cut: cut.rays(130, 260, 22) });
  a.s('M70 352C54 280 84 236 128 232C172 234 200 278 184 352Z', G.teal, { cut: cut.rays(128, 330, 14, 0.036) });
  a.s('M66 288L190 276L188 312L128 334L68 318Z', G.ink).s('M126 312L182 290L176 312L134 326Z', G.ice);
  a.s('M62 272L118 298L194 264L194 280L120 314L62 288Z', G.gold);
  a.s('M176 400C178 344 216 318 258 328C288 338 300 364 300 384L300 400Z', G.gold);
  a.s('M198 400C202 362 228 340 256 346C280 352 288 376 288 400Z', G.teal, { cut: cut.rays(244, 400, 10) });
  // The ribbon of molten metal, from the torch round to his fist.
  a.s('M34 220L58 226C40 262 38 296 58 322C86 350 154 334 212 278L226 298C158 364 72 388 34 338C6 304 14 254 34 220Z',
    glow(46, 216, 220, [G.white, G.straw, G.gold, G.amber, G.orange]), { cut: cut.rays(116, 250, 18, 0.02) });
  a.s('M206 260C196 260 192 272 200 277C191 280 191 291 199 294C193 299 197 309 207 308C210 317 222 317 228 310L254 302C262 286 258 266 248 258L224 252C214 250 207 254 206 260Z', G.clay);
  // The torch, its hose, and the hand on it.
  a.s('M116 206C130 186 126 170 108 164L112 152C142 158 146 190 128 214Z', G.slate, { cut: cut.rays(104, 184, 20) });
  a.s('M52 206L96 206L98 234L56 234Z', G.steel, { cut: cut.bands(Math.PI / 2, 22) });
  a.s('M80 196C86 188 98 190 100 197C108 193 118 198 118 206C127 208 129 219 122 225C126 234 120 244 110 243C104 252 90 252 84 243C74 242 72 232 78 226C72 216 72 204 80 196Z', G.clay);
  a.s(star(46, 218, 9, 38, 16), G.white);
  // His head: hair, ears, face, mouth, nose, eye, glass; the mask above.
  a.s(poly([218, 22], [264, 26], [246, 44], [276, 56], [238, 74]), G.ruby);
  a.s('M122 104L82 70C84 104 100 126 124 130Z', G.blood).s('M210 104C232 84 262 72 294 76C280 112 252 142 212 148Z', G.ruby);
  a.s('M222 112C238 100 254 92 274 90C262 112 244 126 222 132Z', G.wine);
  a.s('M118 88L214 88C228 118 220 150 202 172L158 214L142 180L118 146Z', G.flame, { cut: cut.rays(168, 60, 9, 0.02) });
  a.s('M136 162C160 162 186 150 204 130C208 160 190 188 162 192C146 190 136 178 136 162Z', G.blood);
  a.s('M144 104C162 114 164 138 150 154C138 170 114 172 108 162C110 148 124 144 130 124Z', G.orange);
  a.s('M162 114C172 98 198 96 210 110C200 128 176 130 162 114Z', G.gold);
  a.s(circ(126, 110, 21), G.gold).s(circ(126, 110, 13), G.pale);
  a.s('M106 90C106 60 136 42 176 42C214 46 236 68 234 104C200 82 150 78 106 98Z', G.ink);
  a.s('M84 68C88 30 134 4 184 8C224 14 248 46 244 88L218 92C212 58 178 40 142 44C122 48 106 60 98 78Z', G.steel, { cut: cut.rays(190, 110, 16, 0.02) });
  a.s('M112 34C128 20 152 14 176 16L174 34C154 32 138 36 124 46Z', G.emerald).s(circ(228, 82, 14), G.gold);
  a.f(circ(188, 112, 5), 0.95).p('M156 104C170 89 198 86 214 102', 4.5).p('M118 163C122 158 128 158 132 162', 2.8).p('M206 128C214 138 214 150 208 158', 2.4, 0.7);
  a.f('M142 163L149 180L156 163L164 180L171 159L180 174L185 151L195 163L201 137C186 151 164 162 142 163Z', 0.95, '#fff3d2');
  a.p('M200 277L224 273M199 294L224 290M207 308L226 304', 2.8).p('M100 197L104 214M118 206L114 220M78 226L92 228M84 243L96 238', 2.6);
  return a.p('M222 374C232 354 260 354 266 372C268 388 246 392 244 378', 5, 0.95, '#ffd257');
};
