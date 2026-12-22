import { Cartoon, G, circ, cut, star } from '../draw';

/** Thunderbolt: a knight takes the lightning out of the sky into his open hand, and it goes off like a star in the face of a shadow. */
export default () => {
  const near = ['#bfeaf8', G.sky, G.azure, '#1b2466', '#12143f', '#26348e', '#12143f', '#26348e'];
  const a = new Cartoon(300, 400, { c: (_x, _y, k) => near[Math.min(7, k >> 6)], cut: cut.rays(222, 206, 12, 0.03, [44, 78, 112, 142, 176, 212, 250]), sun: [222, 206] });
  // the shadow it is thrown at
  a.s('M258 62C274 56 288 68 286 86L282 98L300 104L300 196L284 172L276 190L268 160L250 166L254 142L236 134L250 118L240 106L262 100C252 88 250 70 258 62Z', '#17102e');
  // cloak
  a.s('M84 176C60 140 30 120 0 112L0 330C24 312 40 290 56 250Z', G.cobalt, { cut: cut.rays(100, 170, 34) });
  // legs
  a.s('M96 278L156 268C186 274 212 290 216 312C228 338 240 366 262 392L262 400L204 400C200 372 190 350 180 330L120 326Z', '#5a72b0', { cut: cut.bands(0.7, 38) }).s('M176 288L214 292L222 326L196 342L174 322Z', G.steel);
  a.s('M92 280L132 300C128 332 104 364 88 400L20 400C40 356 62 312 92 280Z', '#33458a', { cut: cut.bands(-0.5, 40) });
  // body
  a.s('M78 214L164 206L166 248L148 284L94 284L76 250Z', '#5a72b0', { cut: cut.rays(122, 300, 14, 0.03) }).s('M92 214L124 244L158 208L160 228L126 262L88 234Z', G.pale).s('M88 270L152 268L160 292L128 316L92 300Z', G.steel, { cut: cut.bands(1.57, 22) });
  // the sword arm and the sword
  a.s('M44 196L76 208L60 252L40 276L16 262L26 226Z', G.steel, { cut: cut.bands(0.5, 26) });
  a.s('M52 282L78 270C102 304 132 344 156 392C116 368 78 330 52 282Z', G.white).s('M52 282L65 276C88 312 122 354 156 392C116 368 78 330 52 282Z', G.sky).s('M34 292L84 256L90 266L42 302Z', G.gold).s('M24 262L48 256L58 272L46 288L28 282Z', G.steel);
  // the arm held out
  a.s('M146 208L190 208L194 232L142 244Z', '#5a72b0', { cut: cut.bands(1.4, 26) }).s('M184 202L210 196L214 226L188 238Z', G.steel);
  // shoulder, collar, helmet
  a.s('M32 184C44 150 78 144 96 166L106 214L72 226Z', '#6f94dc', { cut: cut.rays(98, 226, 20) }).s('M86 190L116 206L152 202L170 182L166 216L124 232L84 218Z', G.pale, { cut: cut.bands(1.5, 28) });
  a.s('M88 158C84 124 102 92 130 70C146 88 158 108 164 134L160 172L142 202L112 202L92 184Z', '#6f94dc', { cut: cut.rays(120, 200, 12, 0.03) }).s('M110 154L166 160L160 180L142 202L116 198Z', '#120e28').s('M104 128C122 116 146 118 168 132L176 164L136 160L104 146Z', G.ice, { cut: cut.bands(1.45, 26) }).s('M92 158L112 146L120 200L100 194Z', G.steel);
  // the star in his hand
  a.s(circ(226, 206, 50), G.pale, { cut: cut.rays(226, 206, 12) }).s(star(226, 206, 8, 84, 27, -1.4), G.white, { cut: cut.rays(226, 206, 8, 0.03) });
  a.s('M204 200L216 182L220 186L216 200L232 178L237 182L228 202L246 188L250 194L234 210L250 210L249 217L230 222L212 230Z', '#33458a');
  // the bolt
  a.s('M2 0L78 0L120 32L104 42L190 58L170 72L240 196L142 94L160 82L62 62L84 46Z', G.cream, { cut: cut.rays(60, 330, 14, 0.02), v: 0.05 });
  return a.p('M126 172L138 175M150 176L158 174', 5, 1, '#e8fbff').p('M112 148L172 158', 3, 0.6).p('M30 264L50 262M32 272L54 270', 2, 0.6);
};
