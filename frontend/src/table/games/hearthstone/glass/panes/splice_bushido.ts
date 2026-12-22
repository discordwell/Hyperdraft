import { Cartoon, G, TAU, circ, cut, glow, turn } from '../draw';

/** Ring of Blades: a gold-horned samurai spinning in mid-leap, and the wheel of blades his one stroke has become; lightning beside him. */
export default () => {
  const whirl = (x: number, y: number) => Math.floor(((Math.atan2(y - 200, x - 150) / TAU + 1 + Math.hypot(x - 150, y - 200) / 420) % 1) * 18);
  const a = new Cartoon(300, 400, { c: glow(150, 200, 260, [G.azure, G.cobalt, G.cobalt, G.ink, G.ink]), cut: whirl, sun: [150, 190] });
  // The wheel: six blades, taller than it is wide.
  const wheel = (d: string, i: number) => { let n = 0; return turn(d, 0.36 + (i * TAU) / 6, 150, 200).replace(/-?\d+\.\d+/g, (v) => (n++ % 2 ? String(200 + (Number(v) - 200) * 1.2) : v)); };
  for (let i = 0; i < 6; i++) {
    a.s(wheel('M66 96C104 36 180 26 236 66C184 56 134 72 98 118Z', i), G.white).s(wheel('M98 118C134 72 184 56 236 66C188 74 148 94 120 130Z', i), G.sky);
  }
  a.s('M62 0L94 0L70 56L92 52L40 132L58 130L2 232L26 142L8 146L44 72L28 76Z', G.straw);
  const at = (d: string) => turn(d, 0, 150, 200, 0.88, 4, 0);
  a.s(at('M194 128C220 92 262 84 292 96C282 118 292 140 286 168C264 206 236 196 208 172Z'), G.violet, { cut: cut.rays(190, 150, 17, 0.02) });
  const lames = (ang: number, w: number, o = 0) => { const c = Math.cos(ang), s = Math.sin(ang); return (x: number, y: number) => { const t = (x * s + y * c + o) / w, k = Math.floor(t); return 40 + k * 2 + (t - k > 0.6 ? 1 : 0); }; };
  const gilt = (_x: number, _y: number, k: number) => (k % 2 ? G.gold : G.teal);
  a.s(at('M190 262L238 256L262 300L288 348L252 362L206 310Z'), G.deep, { cut: cut.bands(-0.5, 34) }).s(at('M196 256L246 250L262 306L222 322Z'), gilt, { cut: lames(-0.3, 30, 8) });
  a.s(at('M136 250C96 252 60 280 62 312C68 338 98 344 120 330L178 304L190 262Z'), G.deep, { cut: cut.rays(188, 236, 18, 0.01) }).s(at('M122 322L158 304L174 334L168 378L144 372L138 344Z'), G.teal, { cut: cut.bands(-0.3, 26) }).s(at('M66 284L128 244L156 262L104 312Z'), gilt, { cut: lames(-0.55, 29, 4) });
  a.s(at('M128 150L92 118L74 138L108 196Z'), G.deep, { cut: cut.bands(-0.9, 24) }).s(at('M94 100C110 104 116 118 108 130L92 144C78 142 68 130 72 116Z'), G.teal);
  a.s(at('M106 94C150 26 220 8 290 40C222 40 166 66 124 112Z'), G.white, { cut: cut.rays(180, 180, 26) }).s(at('M90 82C104 74 134 106 130 122C116 128 86 98 90 82Z'), G.gold);
  a.s(at('M112 170C102 208 112 244 128 266L224 264C238 230 230 196 210 172L146 190Z'), G.deep).s(at('M118 176L146 200L176 266L128 266C112 244 106 210 118 176Z'), G.teal).s(at(circ(172, 222, 18)), G.emerald);
  a.s(at('M190 162C228 148 264 172 268 214L224 236C212 214 202 198 188 188Z'), gilt, { cut: lames(0.75, 27, 0) });
  a.s(at('M264 208C282 236 262 264 232 272L204 282L192 252L228 230Z'), G.deep, { cut: cut.bands(1.1, 22) }).s(at('M232 226L252 262L238 270L218 236Z'), G.gold);
  a.s(at('M154 256C168 244 194 246 206 262L204 292C192 302 172 302 160 294C150 282 148 266 154 256Z'), G.teal);
  a.s(at('M170 74C166 46 196 32 224 46C240 54 252 46 250 30C272 50 262 80 238 86C246 92 256 92 264 86C252 114 210 110 184 92Z'), G.wine, { cut: cut.rays(168, 92, 26, 0.02) });
  a.s(at('M116 106C116 78 134 64 158 64C186 66 204 88 202 118C200 146 194 166 178 182L146 194L122 170C114 150 114 126 116 106Z'), G.teal, { cut: cut.rays(146, 200, 21, 0.01) });
  a.s(at('M126 140L146 160L186 138C188 158 182 170 176 180L146 192L126 170Z'), G.ink);
  a.s(at('M106 54C94 104 110 146 144 166C186 152 212 112 206 60C196 100 176 126 146 138C126 124 112 92 106 54Z'), G.gold, { cut: cut.bands(Math.PI / 2, 26, 0) }).s(at('M146 128L158 144L144 166L132 146Z'), G.ruby);
  a.f(at('M122 152L143 167L128 168ZM150 169L176 152L170 168Z'), 1, '#eaffff').p(at('M126 176L144 182L174 172'), 4.5, 1, '#ffd257').p(at('M144 170L145 178'), 2.4, 0.9, '#9fd6e0');
  return a.p(at('M164 266L166 296M176 262L178 298M190 262L190 296'), 2.8).p(at('M190 44C206 46 222 58 240 66M186 66C204 72 226 78 244 74'), 2.4, 0.5);
};
