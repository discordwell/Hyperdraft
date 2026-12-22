import { Cartoon, G, circ, cut, glow, star, type Fill } from '../draw';

const molten: Fill = (_x, _y, k) => (k % 64 === 13 || k % 64 === 15 ? G.orange : k % 64 === 14 ? G.gold : G.flame);
/** Molten Steel: a horned samurai, teeth bared, drives his fist down a torrent of molten metal and into a blue-white blast. */
export default () => {
  const a = new Cartoon(300, 400, {
    c: glow(238, 112, 330, [G.white, G.pale, G.azure, G.violet, G.plum, G.plum, G.wine]),
    cut: cut.rays(238, 112, 24, 0.03, [54, 104, 180, 260]), sun: [230, 116],
  });
  // Red cords; the knee.
  a.s('M88 74C64 70 50 40 26 44L4 24C44 16 66 44 92 52Z', G.ruby, { cut: cut.bands(Math.PI / 2, 38) }).s('M46 116C30 116 20 96 0 98L0 74C28 74 40 90 56 94Z', G.ruby);
  a.s('M178 300C214 282 248 288 264 304C286 316 290 344 300 360L282 356L286 392L262 360L252 388L240 344L196 326Z', G.ruby, { cut: cut.rays(180, 310, 36) });
  a.s('M150 296L206 288L222 340L206 400L140 400Z', G.slate, { cut: cut.bands(0.2, 32) }).s(circ(204, 336, 30), G.gold, { cut: cut.rays(204, 336, 7) }).s(circ(204, 336, 15), G.umber);
  // The far arm and the white blade in the blast.
  a.s('M140 148L186 136L214 122L222 144L190 168L146 186Z', G.umber, { cut: cut.bands(1.1, 26) });
  a.s('M222 128L300 40L300 66L236 140Z', G.white, { cut: cut.bands(-0.8, 60) });
  // Body.
  a.s('M52 150L148 150L172 196L132 262L40 250Z', G.umber, { cut: cut.bands(-0.35, 28) }).s('M106 176L166 170L164 188L108 196Z', G.gold);
  a.s('M0 230L62 214L84 268L0 304Z', G.slate, { cut: cut.bands(1.25, 24) }).s('M0 288L82 256L88 272L0 310Z', G.gold);
  // The torrent.
  a.s('M246 104L226 176L172 262L120 400L0 400L0 322L112 226L196 144Z', molten, { cut: cut.rays(252, 92, 40, 0.0, [170, 260]) });
  a.s(star(240, 112, 10, 46, 20, 0.1), G.white);
  a.s('M172 150L198 116L218 146L188 186L170 178Z', G.umber, { cut: cut.bands(0.95, 22) }).s('M190 124L206 110L226 142L210 156Z', G.gold);
  a.s('M210 104C220 96 234 98 238 108C246 114 246 126 240 132C238 142 226 146 218 140C208 138 204 128 206 120C202 114 204 108 210 104Z', G.flame);
  // The near arm and its fist, in the stream.
  a.s('M34 158L84 176L110 218L78 244L38 214Z', G.slate, { cut: cut.bands(0.6, 26) });
  a.s('M74 200L104 190L140 232L108 262L78 240Z', G.ruby, { cut: cut.bands(0.75, 30) }).s('M96 246L134 214L148 228L112 264Z', G.gold);
  a.s('M112 250C118 232 140 222 156 226C168 224 178 232 178 242C188 246 190 258 184 264C188 274 182 284 174 286C170 298 156 302 148 296C138 300 126 294 124 284C112 278 108 264 112 250Z', G.flame);
  // The shoulder.
  a.s('M100 92C62 78 22 98 12 146L66 188L108 140Z', G.umber, { cut: cut.rays(110, 150, 18, 0.01) }).s('M10 136L70 176L66 196L6 158Z', G.gold).s(circ(66, 126, 17), G.gold).s(circ(66, 126, 8), G.orange);
  // The head: neck guard, face, helmet, three horns.
  a.s('M96 88L76 106L92 154L124 172L128 126Z', G.slate, { cut: cut.bands(-0.55, 27) }).s('M90 140L124 158L122 176L88 158Z', G.gold);
  a.s('M112 104L190 100L196 122L188 134L190 150C188 170 174 184 156 188C134 184 118 164 114 140Z', G.ruby);
  a.s('M160 108L190 100L196 122L188 134L190 150C188 162 182 172 174 178L176 154L160 148L164 132Z', G.flame);
  a.s('M100 100C94 58 118 38 148 38C178 40 194 62 192 98C162 86 130 88 100 100Z', G.ink, { cut: cut.rays(146, 104, 12, 0.04) });
  a.s('M94 98C126 80 166 78 200 96L198 114C166 98 128 100 98 117Z', G.steel, { cut: cut.bands(Math.PI / 2, 62) });
  a.s('M108 74C92 58 86 32 94 4C100 32 114 48 130 58Z', G.gold, { cut: cut.bands(0.2, 34) });
  a.s('M156 94C136 78 134 44 150 14C150 44 158 62 170 72C182 62 192 46 192 22C208 52 200 84 176 96Z', G.gold, { cut: cut.rays(168, 40, 9, 0.02) });
  // Eyes on the work, teeth together.
  a.p('M120 120C134 114 150 120 160 132M172 132C178 122 188 118 194 120', 6);
  a.f('M126 131C136 125 150 130 156 137C146 142 132 141 126 131ZM172 138C176 131 186 128 191 131C188 139 180 143 172 138Z', 1, '#ffe89f').f(circ(146, 136, 4) + circ(181, 135, 3.6), 1);
  a.p('M166 136C170 144 178 148 178 153C174 158 166 157 162 155', 3);
  a.f('M136 178C137 162 149 156 163 156C177 156 186 162 187 174C178 178 170 175 162 175C152 175 144 179 136 178Z', 1, '#fff3d2').p('M136 178C137 162 149 156 163 156C177 156 186 162 187 174C178 178 170 175 162 175C152 175 144 179 136 178ZM138 169C152 164 172 164 187 168M149 159L148 176M162 157V175M175 159L176 176', 2.4);
  a.p('M132 146C132 154 136 158 136 164M124 142C124 154 128 162 132 170', 2.4, 0.7);
  return a.p('M178 242L152 246M185 264L156 266M174 286L152 284M112 252C122 250 134 256 138 266M236 112L220 116M240 126L222 128', 3);
};
