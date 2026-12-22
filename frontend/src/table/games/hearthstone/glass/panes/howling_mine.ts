import { Cartoon, G, circ, cut, poly, ramp } from '../draw';

/** Jaws: an iron maw in violet and gold hidden among thorns, gaping, drawing everything in on rings of sound. */
export default () => {
  const at = [130, 184] as const, ring = cut.rings(at[0], at[1], [82, 104, 128, 154, 184, 222]), rays = cut.rays(at[0], at[1], 9, 0.04), far = (x: number, y: number) => ramp([G.teal, G.teal, G.deep, G.ink, G.ink], Math.hypot(x - at[0], y - at[1]) / 330);
  const a = new Cartoon(300, 400, { c: (x, y, k) => (Math.floor(k / 16) % 2 && Math.floor(k / 16) < 6 ? G.pale : far(x, y)), cut: (x, y) => ring(x, y) * 16 + rays(x, y), sun: [90, 180] });
  for (const [x, y, w, t] of [[56, 72, 22, 26], [20, 150, 18, 26], [28, 244, 20, 24], [104, 38, 18, 18]]) a.s(poly([x - w, y - 4], [x + 4, y - t], [x + w, y + 4], [x - 4, y + t]), G.white).s(poly([x - w * 0.5, y - 2], [x + 2, y - t * 0.5], [x + w * 0.5, y + 2], [x - 2, y + t * 0.5]), G.sky);
  a.s('M-4 296C30 312 60 340 90 404L40 404C30 376 16 352 -4 340Z', G.plum, { cut: cut.bands(-0.6, 34) }).s('M20 308L34 262L48 326ZM66 352L100 326L82 382Z', G.plum);
  a.s('M206 108L198 0L240 0L244 100Z', G.slate, { cut: cut.bands(0.05, 26) }).s('M262 120L268 30L304 24L304 120Z', G.slate, { cut: cut.bands(-0.1, 28) });
  a.s('M196 292L262 262L304 300L304 340L226 404L140 404Z', G.slate, { cut: cut.bands(-0.75, 28) }).s('M206 296L262 266L276 284L222 318Z', G.gold);
  a.s('M118 100L128 40L166 78L202 34L212 84L268 56L252 104L304 112L268 146L304 176L272 206L304 250L264 262L262 304L220 292L190 318L168 276Z', G.violet, { cut: cut.rays(150, 184, 26, 0.02) });
  a.s(circ(240, 236, 36), G.gold).s(circ(240, 236, 24), G.plum).s(circ(240, 236, 11), G.rose);
  a.s(circ(140, 184, 76, 84), G.cobalt).s(circ(148, 186, 60, 68), G.ink).s(circ(158, 188, 42, 50), '#120d22');
  a.s('M130 236C146 226 172 230 188 216C184 244 164 256 140 256Z', G.wine);
  a.s('M76 170L86 112L112 78L156 62L148 90C192 92 226 124 230 172C230 212 216 244 192 262L178 246C198 226 206 200 202 170C196 138 172 120 144 120L112 124L92 138Z', G.gold, { cut: cut.rays(146, 186, 15, 0.01), v: 0.08 });
  a.s('M84 232L108 250C134 260 168 254 190 236L208 252L188 276C164 288 140 290 122 286L98 322L96 280L64 262Z', G.gold, { cut: cut.rays(146, 170, 15, 0.03), v: 0.08 });
  a.s('M94 134L114 122L106 170Z', G.cream).s('M122 122L144 118L140 176Z', G.cream).s('M154 120L174 126L168 172Z', G.cream).s('M182 136L196 152L180 178Z', G.cream);
  a.s('M96 244L114 254L100 206Z', G.cream).s('M124 256L146 258L136 208Z', G.cream).s('M156 256L176 248L164 212Z', G.cream);
  a.s('M172 76C194 76 216 90 226 112C204 118 180 106 172 76Z', G.white).f('M198 84C206 88 208 100 206 111L198 109C194 100 194 92 198 84Z', 0.95).p('M162 70C186 66 216 80 232 108', 6.5);
  return a.p('M98 100L104 116M120 86L124 104M216 150L228 146M214 200L228 206M118 272L122 284M150 270L152 284M178 260L186 270', 3, 0.6);
};
