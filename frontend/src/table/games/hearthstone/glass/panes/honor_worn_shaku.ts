import { Cartoon, G, circ, cut, glow, tongue, turn, type Fill } from '../draw';

const BLACK = '#30334f', COPPER = '#d0702f';
/** Rows of black plates edged with copper, hanging round a body whose middle is at `x`. */
const plates = (x: number, lean = 0) => (px: number, py: number) => {
  const d = px - x, t = py + (d * d) / 180 + d * lean, n = Math.floor(t / 42);
  return n * 2 + (t - n * 42 > 28 ? 1 : 0);
};
const plated: Fill = (_x, _y, k) => (k % 2 ? BLACK : COPPER);

/** Tetsu the Smith: a samurai in black and copper, red with rage, his lacquered club ringing in one hand, the other a claw. */
export default () => {
  const a = new Cartoon(300, 620, {
    c: glow(150, 220, 460, [G.straw, G.gold, G.orange, G.flame, G.ruby, G.wine, G.plum]),
    cut: cut.rays(170, 220, 20, 0.02, [130, 200, 280, 360]), sun: [170, 200],
  });
  a.s(tongue(20, 620, 70, 220, 12), G.orange).s(tongue(278, 620, 60, 150, -10), G.orange).s(tongue(52, 620, 44, 110, -6), G.gold);
  // The sound going out from the club.
  a.s(circ(84, 118, 70), G.cobalt, { cut: cut.rays(84, 118, 12, 0.03) }).s(circ(84, 118, 50), G.sky, { cut: cut.rays(84, 118, 9) }).s(circ(84, 118, 30), G.white);
  // The torn cloak, blown to the right.
  a.s('M196 250C244 300 268 380 296 440L276 442L290 520L256 486L262 570L220 520L150 540L150 300Z', G.wine, { cut: cut.rays(170, 180, 40, 0.01) });
  // Legs, set wide: one knee forward, one leg braced.
  a.s('M108 420L160 436C158 476 142 508 122 530L56 520C54 484 76 444 108 420Z', G.plum, { cut: cut.rays(140, 360, 30) });
  a.s('M152 436L212 418C240 446 256 480 258 512L200 534C176 510 158 476 152 436Z', G.plum, { cut: cut.rays(150, 360, 30) });
  a.s('M58 520L118 530L100 602L50 598Z', BLACK, { cut: cut.bands(1.35, 19) }).s('M200 532L256 510L282 592L236 604Z', BLACK, { cut: cut.bands(1.9, 19) });
  a.s('M50 504L126 516L122 536L48 524Z', COPPER).s('M192 524L260 498L266 516L198 542Z', COPPER);
  a.s('M48 592L102 596L104 616L10 616C12 602 28 594 48 592Z', G.slate).s('M234 598L282 586C292 592 296 604 296 616L232 616Z', G.slate);
  // Hanging plates, cuirass, rope.
  a.s('M128 350L182 350L186 470L122 470Z', plated, { cut: plates(154) });
  a.s('M106 348L134 352L126 474L62 452Z', plated, { cut: plates(150, -0.3) }).s('M178 352L208 344L246 446L186 474Z', plated, { cut: plates(160, 0.3) });
  a.s('M120 244L216 244C214 282 208 318 204 350L108 350C108 318 112 282 120 244Z', plated, { cut: plates(164) });
  a.s('M104 340C140 350 176 350 210 338L212 358C176 370 138 370 104 362Z', G.bark, { cut: cut.bands(1.1, 24) });
  a.s('M146 356L166 356L150 424L122 440Z', G.bark, { cut: cut.bands(0.2, 32) }).s('M134 336L164 340L168 368L140 372L126 356Z', G.clay);
  // The arm with the club.
  a.s('M108 268L72 306L44 290L46 236L88 232Z', G.slate, { cut: cut.bands(0.15, 24) });
  a.s('M136 238C106 224 80 240 66 276L116 308L146 272Z', BLACK, { cut: cut.bands(-0.55, 25) }).s('M66 264L122 298L114 316L58 282Z', COPPER);
  const lean = (d: string) => turn(d, 0.13, 70, 212);
  a.s(lean('M54 90L86 90L86 178L54 178Z'), G.ruby, { cut: cut.bands(0.13, 32) }).s(lean('M50 168L90 168L88 186L52 186Z'), G.gold);
  a.s(lean('M58 186L82 186L82 264L58 264Z'), G.blood).s(lean('M54 252L86 252L84 268L56 268Z'), G.gold);
  a.s(circ(62, 278, 11), G.emerald).s('M54 288L70 288L84 340L38 340Z', G.ruby, { cut: cut.rays(62, 270, 40) });
  a.s('M54 194C60 184 88 184 94 192C100 194 102 204 96 208C102 214 100 222 95 224C100 230 96 240 88 240C82 248 56 248 50 238C42 226 44 204 54 194Z', G.steel);
  // The claw.
  a.s('M206 240C234 232 258 250 270 292L228 314L196 274Z', BLACK, { cut: cut.bands(0.5, 25) }).s('M272 272L226 298L230 318L276 290Z', COPPER);
  a.s('M232 296L272 276L266 246L234 246Z', G.slate);
  a.s('M234 266C228 256 216 254 206 246C196 236 194 222 200 214C208 216 210 230 222 234C226 224 222 210 214 196C208 184 212 172 222 164C224 178 230 190 238 204C240 188 236 176 232 162C230 150 238 142 250 140C246 154 254 172 256 200C260 188 262 180 260 168C260 158 268 152 280 154C274 166 280 184 274 212C280 206 282 200 282 192C284 186 292 184 298 188C294 200 294 218 280 236C274 246 270 256 268 266Z', G.slate);
  // The head, tilted.
  const t = (d: string) => turn(d, 0.12, 150, 200, 1.04, 20, 4);
  a.s(t('M112 150L82 164L70 206L98 232L128 200Z'), plated, { cut: cut.bands(-0.75, 22) }).s(t('M188 150L212 162L222 204L200 230L172 200Z'), plated, { cut: cut.bands(0.95, 22) });
  a.s(t('M112 208L190 208L202 246L156 266L100 250Z'), G.smoke, { cut: cut.rays(150, 170, 16) });
  a.s(t('M113 138L189 138C192 162 190 184 184 200C176 222 166 234 152 238C136 232 124 220 118 200C112 184 111 162 113 138Z'), G.ruby);
  a.s(t('M117 196C128 200 134 188 151 188C168 188 176 200 185 196C182 222 168 242 152 248C134 240 122 222 117 196Z'), G.umber, { cut: cut.rays(151, 150, 14, 0.02) });
  a.s(t('M130 214C134 200 144 192 153 192C162 192 170 200 174 214C174 228 164 236 152 236C140 236 130 228 130 214Z'), G.blood);
  a.s(t('M109 128L72 112L68 146L112 158Z'), COPPER).s(t('M191 128L228 114L232 146L188 158Z'), COPPER);
  a.s(t('M108 138C104 98 124 76 150 76C176 76 196 98 192 138Z'), G.slate, { cut: cut.rays(150, 160, 18) });
  a.s(t('M100 134C130 122 170 122 200 134L202 152C170 140 130 140 98 152Z'), G.steel);
  a.s(t('M150 140C112 136 98 106 96 86C94 74 88 66 80 60C106 58 122 72 124 90C126 108 134 118 150 120C166 118 176 106 178 86C178 66 192 50 214 48C204 58 202 70 202 86C200 110 186 136 150 140Z'), G.gold, { cut: cut.bands(1.4, 70) });
  a.s(t(circ(150, 130, 10)), G.cream);
  a.p(t('M110 160C122 150 138 156 147 169M156 169C164 156 178 152 190 158'), 6);
  a.f(t('M114 171C124 161 138 164 145 173C137 180 122 180 114 171ZM158 173C165 164 178 162 187 170C180 180 166 180 158 173Z'), 1, '#fff3d2');
  a.f(t('M133 213C137 202 146 196 153 196C160 196 168 202 171 213L165 214C162 208 158 205 152 205C146 205 142 208 139 214Z'), 1, '#fff3d2').f(t('M138 230L166 230L161 222L144 222Z'), 1, '#fff3d2').p(t('M146 197L147 206M153 196L153 205M160 197L159 206M147 222V230M157 222V230'), 1.8);
  a.p(t('M147 170C146 178 143 184 141 188C145 193 149 191 152 193C155 191 160 193 163 187C160 182 158 176 157 170'), 2.8);
  a.p(t('M136 186C128 190 124 194 122 202M167 186C175 190 179 194 181 202M118 180C122 186 126 188 130 188M186 179C182 185 178 187 174 188'), 2.4, 0.75);
  return a.p('M96 208L78 206M95 224L78 222M88 240L74 237M94 192L78 192', 2.8).p('M224 198L232 194M238 176L248 172M262 178L272 174M282 206L290 204M230 246C234 238 240 234 248 232M250 256C252 246 258 238 266 234', 2.4, 0.8);
};
