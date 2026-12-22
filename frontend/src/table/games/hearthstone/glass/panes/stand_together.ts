import { Cartoon, G, circ, cut, glow, tongue, turn, type Fill } from '../draw';

const BLACK = '#2c2f4e';
const laced: Fill = (_x, _y, k) => (k % 2 ? G.ruby : G.gold);
/** Rows of red lacquer edged with gold, sagging about `x`. */
const rows = (x: number, bow: number, lean = 0) => (px: number, py: number) => {
  const d = px - x, t = py + (d * d) / bow + d * lean + 400, n = Math.floor(t / 44);
  return n * 2 + (t - n * 44 > 29 ? 1 : 0);
};
/** Plate Up: red armour coming on at a run, head down under the golden crescent, sword up, a blue blaze behind and fire below. */
export default () => {
  const a = new Cartoon(300, 400, {
    c: glow(150, 160, 260, [G.white, G.pale, G.sky, G.azure, G.cobalt, G.ink]), cut: cut.rays(150, 160, 20, 0.025, [120, 176]), sun: [150, 150],
  });
  // Fire underfoot.
  a.s('M0 236C34 262 34 306 66 330C104 356 170 340 206 352C244 350 262 322 256 292C290 322 296 372 262 400L0 400Z', G.flame, { cut: cut.rays(120, 200, 30, 0.01) });
  a.s(tongue(60, 400, 60, 74, 16), G.gold).s(tongue(222, 400, 50, 56, -12), G.gold);
  // The body, leaning into it, and the shoulder that comes first.
  a.s('M104 218L214 208L224 290L196 356L142 372L104 332L92 270Z', laced, { cut: rows(156, 190, -0.12) });
  a.s('M196 196C242 184 286 214 296 270L284 318L222 300L200 250Z', laced, { cut: rows(232, 300, -0.34) });
  // The other shoulder, the arm drawn back, its fist.
  a.s('M40 236L84 244L70 296L34 288Z', BLACK, { cut: cut.bands(0.1, 25) });
  a.s('M122 184C82 172 40 190 18 240L26 268L104 268L128 222Z', laced, { cut: rows(96, 260, 0.5) });
  a.s('M32 280C46 272 68 278 74 290C80 304 76 322 64 328C48 334 30 330 24 318C18 304 22 288 32 280Z', G.clay);
  // The head: guard, face, helmet, crescent; all bent forward to the right.
  const t = (d: string) => turn(d, 0.15, 150, 130, 0.94, 14, 6);
  a.s(t('M104 122L66 146L62 206L104 228L126 186Z'), G.ruby, { cut: cut.bands(-0.35, 27) }).s(t('M196 122L224 142L222 186L190 206Z'), G.ruby, { cut: cut.bands(0.7, 25) });
  a.s(t('M102 120L198 120L204 146L195 158L197 182C192 208 174 226 154 228C130 222 110 198 104 164Z'), G.clay);
  a.s(t('M156 124L198 120L204 146L195 158L197 182C192 208 174 226 154 228L150 206L158 190L152 176L164 160Z'), G.amber);
  a.s(t('M122 194C126 180 142 172 160 172C178 172 190 180 192 192C190 210 176 220 158 220C140 220 126 210 122 194Z'), G.blood);
  a.s(t('M98 126C90 74 116 50 150 50C184 50 208 74 202 126C168 108 132 108 98 126Z'), BLACK, { cut: cut.rays(154, 130, 14) });
  a.s(t('M92 118C130 96 170 96 208 118L206 138C170 118 130 118 94 138Z'), G.steel, { cut: cut.bands(Math.PI / 2 + 0.15, 168) });
  a.s(t('M152 118C84 116 46 66 70 12C82 54 108 78 152 82C194 78 220 54 230 12C254 66 218 116 152 118Z'), G.gold, { cut: cut.rays(170, 30, 13, 0.01) });
  a.s(t('M152 74L170 98L152 126L134 98Z'), G.flame).s(t(circ(152, 100, 8)), G.straw);
  // The sword, and the fist that brings it.
  a.s('M176 300L262 96L292 40L290 92L202 312Z', G.white, { cut: cut.bands(-0.4, 62) }).s('M262 96L292 40L290 92L202 312L190 306Z', G.steel, { cut: cut.bands(-0.4, 62) });
  a.s('M160 296C176 288 206 298 220 314C220 324 212 330 204 328C192 316 174 310 160 310Z', G.gold).s('M164 336L186 344L172 384L152 376Z', G.umber, { cut: cut.bands(-0.4, 20) });
  a.s('M158 312C170 304 192 310 200 322C208 334 202 352 192 358C178 364 160 360 152 350C144 338 146 320 158 312Z', G.steel);
  // Bronze, and roaring.
  a.p(t('M108 142C124 138 142 146 154 160M168 160C174 148 188 142 200 146'), 7);
  a.f(t('M114 158C126 152 142 156 150 165C138 171 122 169 114 158ZM170 166C176 156 188 153 196 157C192 167 180 171 170 166Z'), 1, '#fff3d2').f(t(circ(138, 162, 4) + circ(182, 161, 3.8)), 1);
  a.p(t('M160 160C164 168 172 170 172 176C168 178 160 178 156 175'), 3);
  a.f(t('M125 193C130 182 144 176 160 176C176 176 186 182 189 191L182 194C176 188 168 186 158 186C146 186 138 190 131 197Z'), 1, '#fff3d2').f(t('M136 211C146 204 170 204 180 210C172 217 146 217 136 211Z'), 1, '#fff3d2');
  a.p(t('M142 180L144 189M154 177V186M166 177V186M177 180L175 188'), 2).p(t('M114 176C116 188 120 194 118 204M122 172C116 178 114 186 114 192'), 2.6, 0.7);
  return a.p('M34 296L58 292M34 310L60 306M176 324L196 330M172 336L194 342M170 348L188 354', 2.8);
};
