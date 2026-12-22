import { Cartoon, G, circ, cut, flip, glow, turn } from '../draw';

const WHITE = '#e9dfc4', SHADE = '#b9a981', INK = '#1c2347', DEAD = '#8fa3a8', LIGHT = '#8ff0ee';
const at = (d: string, a: number, x: number, y: number, s = 1) => turn(d, a, 0, 0, s, x, y);
// a soldier of light, piece by piece: what he trails, trunk, shoulder, helm, face, crest
const TRAIL = 'M-17 -8L17 -8C26 8 22 24 32 42C18 38 10 46 3 62C-4 46 -14 40 -28 48C-20 30 -26 10 -17 -8Z';
const TRUNK = 'M-15 -62L15 -62L22 -32L17 -6L-17 -6L-22 -32Z';
const SHOULDER = 'M-12 -64C-28 -66 -38 -54 -40 -26L-20 -30Z';
const HELM = 'M0 -104C-16 -104 -20 -92 -18 -84L-29 -62L-10 -64L10 -64L29 -62L18 -84C20 -92 16 -104 0 -104Z';
const FACE = 'M-11 -84L11 -84L9 -68L0 -58L-9 -68Z';
const MOON = 'M-12 -90C-26 -96 -33 -110 -28 -128C-23 -112 -13 -104 0 -103C13 -104 23 -112 28 -128C33 -110 26 -96 12 -90C6 -95 -6 -95 -12 -90Z';

/** Muster: a dead captain lifts a burning blue hand, and three soldiers of light stand up out of it. */
export default () => {
  const a = new Cartoon(300, 400, { c: glow(76, 270, 330, [G.white, LIGHT, G.teal, G.deep, '#123a5c', G.ink, '#1b1b4a']), cut: cut.rays(76, 272, 20, 0.02, [70, 128, 196, 270]), sun: [76, 250], v: 0.2 });
  // his banner
  a.s('M216 0L230 0L246 210L232 210Z', '#3a2b52', { cut: cut.bands(0, 60) }).s('M234 8L300 4L300 190L246 170Z', '#cdbb93', { cut: cut.bands(0.2, 60) });
  for (let i = 0; i < 8; i++) a.s(at('M0 -6C-9 -14 -8 -28 0 -32C8 -28 9 -14 0 -6Z', (i * Math.PI) / 4, 274, 78), INK);
  // skirts
  a.s('M150 300L268 300L300 400L120 400Z', INK, { cut: cut.rays(200, 200, 36) }).s('M160 318L206 322L204 372L136 366Z', G.amber).s('M168 328L196 331L194 362L150 358Z', WHITE).s('M222 330L268 318L296 372L234 384Z', G.amber).s('M232 340L262 332L280 364L240 372Z', WHITE);
  // breastplate
  a.s('M150 204L262 206C272 250 266 290 260 318L160 318C148 280 142 240 150 204Z', WHITE, { cut: cut.rays(206, 20, 32, 0.01) }).s('M206 210L262 206C272 250 266 290 260 318L208 318Z', SHADE, { cut: cut.rays(206, 20, 32, 0.01) }).s('M186 232L206 246L228 230L216 262L222 292L206 278L192 294L196 262Z', G.amber).s('M152 304L268 302L270 326L154 328Z', G.gold, { cut: cut.bands(Math.PI / 2, 32) });
  // the lifted arm and its burning hand
  a.s('M156 212C134 210 116 226 114 250L148 272L172 240Z', G.amber, { cut: cut.bands(0.5, 30) }).s('M126 252L160 268L150 314L118 306Z', INK).s('M156 278L160 316L106 322L100 288Z', WHITE, { cut: cut.bands(1.45, 28) }).s('M112 282L96 285L102 326L118 324Z', G.gold);
  a.s('M100 322C80 336 52 330 44 308L22 286C16 278 24 270 32 276L46 288L34 252C32 242 44 238 49 248L62 282L62 238C62 228 76 228 77 238L80 280L92 246C96 237 108 242 106 252L98 294C104 300 106 312 100 322Z', LIGHT).s('M56 300C64 290 82 292 88 302C86 316 66 320 56 300Z', G.white);
  // the three who answer
  for (const [x, y, s, c, d] of [[27, 184, 1, G.sky, G.pale], [130, 176, 1, G.sky, G.pale], [78, 164, 1.22, LIGHT, G.white]] as const) {
    a.s(at(TRAIL, 0, x, y, s), G.sky).s(at(TRUNK, 0, x, y, s), c, { cut: (_, Y) => (Y > y - 34 * s ? 1 : 0), v: 0.12 }).s(at(SHOULDER, 0, x, y, s), d).s(at(flip(SHOULDER, 0), 0, x, y, s), d);
    a.s(at(HELM, 0, x, y, s), c).s(at(FACE, 0, x, y, s), '#0f4a6c').s(at(MOON, 0, x, y, s), d);
    a.f(at('M-9 -79L-1 -75L-8 -73ZM9 -79L1 -75L8 -73Z', 0, x, y, s), 1, '#e8ffff');
  }
  // sword arm
  a.s('M258 250L296 250L300 300L262 312Z', INK).s('M224 196C248 174 290 186 300 216L300 268C276 250 248 250 226 264Z', G.amber).s('M234 204C254 190 284 198 300 222L300 236C278 222 252 220 234 230Z', WHITE).s('M234 240C256 230 280 234 300 248L300 258C276 244 254 242 234 252Z', WHITE);
  a.s('M300 288L300 340L262 352L252 318Z', WHITE, { cut: cut.bands(1.2, 26) });
  const A = 2.79, X = 226, Y = 336;
  a.s(at('M-60 -9L0 -9L0 9L-60 9Z', A, X, Y), INK).s(at('M0 -13C70 -4 140 -8 216 -34C170 10 80 18 0 13Z', A, X, Y), G.white, { cut: cut.bands(1.2, 70), v: 0.04 }).s(at('M0 0C70 8 150 0 216 -34C170 10 80 18 0 13Z', A, X, Y), LIGHT, { cut: cut.bands(1.2, 60) }).s(at(circ(0, 0, 11, 26), A, X, Y), G.gold);
  a.s('M232 330C232 314 246 308 254 312C264 306 276 312 278 322C284 334 276 350 264 352C248 356 234 348 232 330Z', SHADE);
  // neck guard, face
  a.s('M200 110L240 122L272 192L220 214L186 190Z', G.amber).s('M206 122L236 132L244 150L208 146Z', WHITE).s('M206 158L250 162L258 180L208 182Z', WHITE).s('M160 172L212 160L226 208L190 226L154 206Z', INK).s('M152 200L190 218L228 198L236 212L190 240L146 212Z', G.gold, { cut: cut.rays(190, 160, 12, 0.01) });
  a.s('M152 108C150 120 150 126 152 132L146 146C147 154 152 158 156 166C160 180 168 192 180 194C196 192 208 180 214 162L218 116Z', DEAD).s('M208 112L224 118C228 146 220 176 200 198L190 190C206 172 212 146 208 112Z', G.amber);
  // helm and its horns
  a.s('M146 104C146 70 168 52 194 54C222 56 236 80 232 110L212 118Z', WHITE, { cut: cut.rays(190, 116, 14, 0.02) }).s('M140 116C144 98 158 90 180 90C206 90 224 98 236 114L230 128C206 112 172 110 146 126Z', G.gold, { cut: cut.rays(188, 180, 24, 0.01) });
  a.s('M168 94C134 92 122 66 132 42C140 62 154 72 178 74C202 72 212 62 218 44C230 68 216 94 184 96Z', G.amber, { cut: cut.rays(176, 40, 15, 0.02) }).s('M164 76C160 46 170 22 196 2C190 28 194 52 192 78Z', G.gold, { cut: cut.bands(0, 34) });
  a.f('M148 122C170 112 200 114 216 124L214 144C200 136 190 136 178 142L170 150L160 140L148 144Z', 0.55, '#121a30').f('M150 134L165 138L164 144L152 142Z', 1, '#c8ffff').f('M174 142L202 132L198 143L178 147Z', 1, '#c8ffff').p('M174 141L203 131', 2.4, 0.9, '#23d6e0').p('M150 133L165 137', 2.4, 0.9, '#23d6e0');
  a.p('M168 144C166 154 160 160 162 164C166 167 172 167 176 163', 2.6).p('M160 178C168 172 180 172 188 178', 3.4).p('M198 146C196 158 200 164 194 178M206 142C206 154 206 160 202 170M156 150C160 154 160 160 160 164', 2.4, 0.65).p('M166 186C172 184 178 184 182 186', 2, 0.6);
  return a.p('M238 326L252 322M240 336L256 332M244 346L260 342', 2.6).p('M34 280L44 290M50 252L62 288M70 242L72 282M100 252L92 288', 2, 0.35, '#0c5560');
};
