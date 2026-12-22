import { Cartoon, G, circ, cut, fall, feather, poly } from '../draw';

const BLACK = '#262a48';
/** Last One Standing: a samurai in white and gold before the towers at dusk, torn banner at his back, his blade alight. */
export default () => {
  const a = new Cartoon(300, 400, {
    c: fall(0, 400, [G.ink, G.cobalt, G.violet, G.rose, G.orange, G.violet, G.ink, G.ink]), cut: cut.bands(-0.12, 40, 7, 34), sun: [230, 170], v: 0.2,
  });
  // The towers.
  const tower = (x: number, y: number) => a.s(poly([x - 26, y + 34], [x + 26, y + 34], [x + 30, y + 150], [x - 30, y + 150]), G.ink)
    .s(`M${x} ${y}C${x + 6} ${y + 22} ${x + 18} ${y + 28} ${x + 40} ${y + 26}L${x + 24} ${y + 46}L${x - 24} ${y + 46}L${x - 40} ${y + 26}C${x - 18} ${y + 28} ${x - 6} ${y + 22} ${x} ${y}Z`, G.plum)
    .s(poly([x - 26, y + 66], [x + 26, y + 66], [x + 50, y + 92], [x - 50, y + 92]), G.plum);
  tower(232, 80);
  // Banner.
  a.s('M20 20L32 20L32 300L20 300Z', BLACK).s('M32 34L84 28C74 60 82 96 66 140L32 124Z', G.cream, { cut: cut.bands(0.1, 44) });
  a.s('M176 42C204 40 212 16 244 18C270 22 282 36 290 54C268 40 250 46 256 78C240 58 214 54 178 60Z', G.cream, { cut: cut.bands(1.3, 44) });
  // The red cloak behind him, legs.
  a.s('M172 176C216 200 262 240 290 330L280 362C258 316 220 290 176 280Z', G.ruby, { cut: cut.rays(150, 180, 34) });
  a.s('M116 268C160 256 200 276 216 316L200 400L120 400Z', BLACK, { cut: cut.rays(130, 400, 20) }).s('M26 300L80 280L88 400L0 400Z', BLACK, { cut: cut.bands(1.2, 30) });
  a.s('M160 330C174 304 214 302 226 330C234 352 222 376 204 384C184 384 164 362 160 330Z', G.gold).s('M174 334C184 318 206 316 214 334C218 350 212 362 202 370C190 368 176 354 174 334Z', G.white, { cut: cut.bands(Math.PI / 2 + 0.15, 170) });
  // Skirts of plate, body.
  a.s('M72 252L130 262L126 344L70 372L50 356Z', G.gold).s('M82 264L118 272L114 334L74 354L64 346Z', G.white, { cut: cut.bands(-0.2, 28) });
  a.s('M20 262L70 240L74 288L26 344Z', G.gold).s('M30 270L62 256L64 284L32 322Z', G.white, { cut: cut.bands(-0.8, 24) });
  a.s('M88 148L186 146L186 210L160 262L92 262Z', G.white, { cut: cut.rays(140, 130, 22, 0.02) }).s('M92 196L138 220L188 186L186 204L138 238L92 214Z', G.gold);
  a.s('M136 160L150 160L150 190L142 200L136 190Z', G.gold);
  // The burning blade, sweeping up to the right.
  a.s('M124 230C186 222 252 172 292 66C306 176 240 274 126 288Z', G.gold, { cut: cut.rays(100, 40, 30, 0.01) });
  a.s('M130 244C186 234 240 194 278 128C268 204 212 256 130 272Z', G.cream, { cut: cut.rays(100, 40, 22, 0.02) });
  // The near arm.
  a.s('M52 196L98 196L102 250L64 252Z', G.white, { cut: cut.bands(-0.1, 28) }).s('M54 222L100 218L102 232L56 236Z', G.gold);
  a.s('M112 118C76 104 44 124 34 170L88 206L118 164Z', G.gold).s('M106 128C78 120 56 136 48 166L84 188L108 156Z', G.white, { cut: cut.bands(-0.5, 24) });
  a.s('M64 244C78 234 98 236 104 246C112 254 112 270 106 278C98 288 78 290 68 284C54 284 40 286 36 278C36 270 48 268 58 266C56 256 58 250 64 244Z', BLACK);
  a.s('M112 222C126 224 134 242 132 260C132 276 124 290 114 292C104 290 108 276 110 260C112 244 106 232 112 222Z', G.amber);
  // The head: white flaps, black mask, gold jaw, three horns.
  a.s('M112 92L88 108L98 142L124 150Z', G.gold).s('M108 104L98 112L106 134L118 138Z', G.white).s('M182 92L200 104L196 140L176 150Z', G.gold);
  a.s('M112 92L184 92L188 126L168 160L146 168L122 154L108 126Z', BLACK);
  a.s('M108 112L136 126L134 150L146 168L122 156L108 134Z', G.white).s('M188 112L162 126L164 150L148 168L172 156L188 134Z', G.white);
  a.s('M136 146L162 146L156 166L148 172L140 166Z', G.gold);
  a.s('M108 92C104 58 122 40 146 40C172 40 190 58 186 92C160 82 134 82 108 92Z', BLACK, { cut: cut.rays(146, 96, 9, 0.02) });
  a.s('M128 90C96 80 84 40 106 2C106 38 116 58 142 68Z', G.gold, { cut: cut.bands(0.25, 34) }).s('M166 90C192 86 210 58 202 26C192 50 178 62 154 68Z', G.gold, { cut: cut.bands(-0.4, 34) });
  a.s('M147 26C152 50 166 64 164 84L147 104L130 84C130 64 144 50 147 26Z', G.amber, { cut: cut.bands(Math.PI / 2, 147) }).s('M104 90C126 80 140 88 147 100C154 88 170 80 192 90L190 104C172 98 158 104 147 116C136 104 122 98 106 104Z', G.gold, { cut: cut.bands(Math.PI / 2, 147) });
  a.f('M116 108L138 118L134 124L118 116ZM180 108L158 118L162 124L178 116Z', 1, '#ffd257');
  for (const [x, y, r] of [[12, 190, 0.5], [6, 244, 1.1], [246, 304, -0.3], [236, 370, 0.4], [6, 90, -0.5]]) a.s(feather(x, y, 28, 15, r), G.rose);
  a.p('M106 252L88 250M108 264L88 264M104 278L88 278', 2.6, 0.9, '#8ea6bb').f(circ(147, 156, 2.6), 0.8);
  return a.f(poly([216, 132], [225, 132], [225, 142], [216, 142]) + poly([238, 132], [247, 132], [247, 142], [238, 142]), 0.95, '#ffd257');
};
