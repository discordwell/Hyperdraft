import { Cartoon, G, circ, cut, glow, tongue, type Fill } from '../draw';

const BLACK = '#2c2f4e';
const laced: Fill = (_x, _y, k) => (k % 2 ? G.ruby : G.gold);
/** Rows of red lacquer edged with gold, sagging toward the middle. */
const rows = (x: number, bow: number, lean = 0) => (px: number, py: number) => {
  const d = px - x, t = py + (d * d) / bow + d * lean + 400, n = Math.floor(t / 44);
  return n * 2 + (t - n * 44 > 29 ? 1 : 0);
};
/** Plate Up: the armour itself, red and gold, horned helm and bronze war-face, squared up in front of a blue blaze. */
export default () => {
  const a = new Cartoon(300, 400, {
    c: glow(150, 170, 250, [G.white, G.pale, G.sky, G.azure, G.cobalt, G.ink]), cut: cut.rays(150, 170, 20, 0.025, [120, 172]), sun: [150, 150],
  });
  a.m(tongue(30, 400, 62, 170, -14), G.flame).m(tongue(76, 400, 46, 90, -10), G.orange);
  a.s('M226 250L256 60L290 6L286 74L250 256Z', G.ice, { cut: cut.bands(-0.1, 60) }).s('M268 40L290 6L286 74L250 256L240 252Z', G.steel, { cut: cut.bands(-0.1, 60) });
  a.s('M98 236L202 236L214 312L190 372L150 392L110 372L86 312Z', laced, { cut: rows(150, 170) });
  a.m('M112 206C74 196 36 214 22 262L30 322L88 306L118 250Z', laced, { cut: rows(110, 400, 0.36) });
  a.s('M106 214L194 214L176 244L150 256L124 244Z', G.gold, { cut: cut.bands(Math.PI / 2, 150) });
  a.m('M104 126L66 146L58 206L98 226L122 190Z', G.ruby, { cut: cut.bands(-0.55, 27) });
  // The face: brow of bronze, and under the eyes the iron war-mask with its nose and its open mouth.
  a.s('M104 122L196 122C202 160 196 194 176 220L150 232L124 220C104 194 98 160 104 122Z', G.clay);
  a.s('M104 170C120 180 136 176 143 154L157 154C164 176 180 180 196 170C194 194 186 212 174 226L150 240L126 226C114 212 106 194 104 170Z', G.amber, { cut: cut.bands(Math.PI / 2, 150) });
  a.s('M124 206C126 194 138 190 150 190C162 190 174 194 176 206C176 218 166 226 150 226C134 226 124 218 124 206Z', G.blood);
  a.s('M100 126C92 74 118 50 150 50C182 50 208 74 200 126C168 108 132 108 100 126Z', BLACK, { cut: cut.rays(150, 130, 14) });
  a.s('M94 118C130 96 170 96 206 118L204 138C170 118 130 118 96 138Z', G.gold, { cut: cut.bands(Math.PI / 2, 150) });
  a.m('M150 118C84 116 48 66 70 12C82 54 108 78 150 82Z', G.gold, { cut: cut.rays(150, 20, 22, 0.01) });
  a.s('M150 74L168 98L150 126L132 98Z', G.flame).s(circ(150, 100, 8), G.straw);
  a.pm('M107 138C121 136 136 146 146 161', 8).fm('M111 154C121 151 133 156 140 166C130 170 117 166 111 154Z', 1, '#fff3d2').fm(circ(129, 162, 4), 1).pm('M110 153C121 149 134 155 141 166', 3);
  a.f('M129 204C132 196 142 194 150 194C158 194 168 196 171 204L166 208C158 203 142 203 134 208Z', 1, '#fff3d2').f('M134 220C144 214 156 214 166 220C158 224 142 224 134 220Z', 1, '#fff3d2').p('M139 195V204M150 194V203M161 195V204', 2);
  a.pm('M112 178C118 186 120 194 118 204', 3, 0.7);
  return a.p('M140 180C143 185 157 185 160 180', 3.4);
};
