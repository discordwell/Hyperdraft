import { Cartoon, G, circ, cut, poly } from '../draw';

const STONE = ['#f4ead6', '#e6dccb', '#fbf4e4', '#d9d3cd'], SHADE = ['#b9b8c6', '#a7a9bd', '#c9c6cf'];
const pick = (list: string[]) => (_x: number, _y: number, k: number) => list[(k * 7) % list.length];

/** Temple Guardian: a winged beast of white marble before the temple door, arms folded, not letting you by. */
export default () => {
  const fan = cut.rays(150, 128, 20, 0.025, [128, 168]);
  const a = new Cartoon(300, 400, { c: (x, y, k) => (Math.hypot(x - 150, y - 128) < 128 ? (k % 2 ? G.cobalt : '#2b3f9e') : Math.hypot(x - 150, y - 128) < 168 ? G.amber : G.ink), cut: fan, sun: [150, 80] });
  a.s('M0 338L300 338L300 400L0 400Z', (_x, _y, k) => (k % 3 ? G.clay : G.straw), { cut: cut.quarry(48, 34) });
  a.m('M110 326C86 334 76 354 80 380L142 380L142 322Z', STONE[1], { cut: cut.bands(0.2, 30) }).m('M78 384C76 370 86 364 95 370C102 364 113 364 118 371C126 365 138 368 140 384Z', G.gold, { cut: cut.bands(Math.PI / 2, 22) });
  a.s('M88 196C82 260 90 320 106 350L194 350C210 320 218 260 212 196Z', pick(SHADE), { cut: cut.quarry(34, 38) });
  a.s('M112 350L112 296C114 268 134 250 150 232C166 250 186 268 188 296L188 350Z', G.gold).s('M121 350L121 297C123 276 138 262 150 248C162 262 177 276 179 297L179 350Z', G.azure, { cut: cut.rays(150, 316, 14) });
  a.s(poly([150, 282], [172, 330], [128, 330]), G.straw).s(poly([150, 300], [160, 322], [140, 322]), G.cobalt);
  a.m('M92 38C48 58 10 124 4 206C2 244 6 274 16 294L34 270C36 310 48 344 60 362L76 322C86 342 100 358 116 366C120 300 100 246 95 192C92 140 104 90 92 38Z', pick(STONE), { cut: cut.rays(104, 0, 44, 0.004) });
  a.m('M92 38C78 44 66 56 56 70C72 72 78 100 80 140C82 210 92 296 116 366C120 300 100 246 95 192C92 140 104 90 92 38Z', G.straw, { cut: cut.bands(0, 74) });
  a.s('M226 176C240 202 230 244 200 250C168 246 134 224 108 200L120 176C160 184 200 178 226 176Z', pick(SHADE), { cut: cut.rays(180, 120, 15, 0.02) });
  a.s('M80 168C62 196 68 238 98 246C136 246 180 220 212 188C204 170 182 164 162 168C132 178 102 170 80 168Z', pick(STONE), { cut: cut.rays(120, 320, 18, 0.01) }).s('M170 172C184 160 206 162 216 176C220 192 208 202 194 206Z', STONE[2]).p('M190 168L184 192M203 170L196 198', 2.4, 0.7);
  // Head: horns, brows of rock over burning blue eyes, a third eye in gold, a beak.
  a.m('M110 70L106 22L136 50Z', STONE[0]).s('M140 48L150 8L160 48Z', STONE[2]).m('M102 122L58 90L104 80Z', STONE[1]).m('M100 128L70 142L106 158Z', STONE[3]);
  a.s('M100 100C98 60 124 42 150 40C176 42 202 60 200 100L202 134C192 158 170 172 150 174C130 172 108 158 98 134Z', pick(STONE), { cut: cut.rays(150, 112, 9, 0.028) });
  a.m('M106 108L144 126C142 146 116 148 108 132Z', '#3f7dff').m('M96 98L112 78L150 116L144 132L104 112Z', STONE[0]);
  a.s('M150 48L176 82L150 118L124 82Z', G.gold).s(circ(150, 82, 14, 18), '#3f7dff').s('M150 116L168 142L150 172L132 142Z', G.straw);
  a.fm(circ(128, 130, 4.5, 6.5), 0.95).fm(circ(125, 127, 1.8), 1, G.white).f(circ(150, 84, 5, 8), 0.95).f(circ(147, 78, 2.4), 1, G.white);
  return a.pm('M100 108L144 130', 4).p('M138 146L150 151L162 146', 2.4).pm('M118 60L126 70L122 80M40 150L48 176L42 200M30 226L40 246', 2, 0.45);
};
