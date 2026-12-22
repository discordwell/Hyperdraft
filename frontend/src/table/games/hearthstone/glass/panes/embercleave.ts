import { Cartoon, G, cut, ramp, turn } from '../draw';

const LEAN = -0.56;
/** A shape of the sword, drawn upright about its middle. */
const b = (d: string) => turn(d, LEAN, 0, 0, 1, 122, 158);
/** How far a place lies from the blade (0 inside it), and how far along it. */
const heat = (x: number, y: number): [number, number, number] => {
  const c = Math.cos(LEAN), q = Math.sin(LEAN), across = (x - 122) * c + (y - 158) * q, along = (y - 158) * c - (x - 122) * q;
  return [Math.max(0, Math.hypot(across, Math.max(0, Math.abs(along) - 130)) - 46), across, along];
};
/** Ember Blade: a cleaver as long as a man, white hot at the edge, held up across the whole pane by a horned knight in the dark. */
export default () => {
  const a = new Cartoon(300, 400, {
    c: (_x, _y, k) => ['#e0402a', '#a81c5e', G.violet, G.cobalt, G.plum, G.ink][Math.min(5, (k - 1) >> 6)],
    cut: (x, y) => {
      const [far, across, along] = heat(x, y), ring = far < 26 ? 0 : far < 62 ? 1 : far < 106 ? 2 : far < 152 ? 3 : far < 200 ? 4 : 5;
      return ring * 64 + (across > 0 ? 32 : 0) + Math.floor((along + 420) / (46 + ring * 7) + (ring % 2) * 0.5);
    },
    sun: [70, 100], v: 0.2,
  });
  // Lightning.
  a.s('M300 176L262 194L276 206L250 226L282 222L270 208L300 196Z', G.sky).s('M0 262L36 246L30 266L68 256L26 288L32 274L0 284Z', G.sky).s('M0 338L44 312L40 332L86 318L36 356L42 340L0 358Z', G.sky);
  // Legs.
  a.s('M134 300L214 300L166 400L60 400Z', G.slate, { cut: cut.bands(-0.55, 34) }).s('M206 306L250 306L292 400L196 400Z', G.ink, { cut: cut.bands(0.4, 40) });
  // Body and shoulders.
  a.s('M170 150L262 146L268 220L236 300L180 296Z', G.slate, { cut: cut.rays(214, 120, 22, 0.01) }).s('M192 170L222 190L252 166L250 188L222 214L196 194Z', G.steel);
  a.s('M246 146C276 136 296 158 298 190L266 206L244 178Z', G.steel, { cut: cut.bands(0.7, 26) });
  a.s('M262 198L294 190C304 222 300 250 290 266L262 262C270 240 268 216 262 198Z', G.slate, { cut: cut.bands(0.1, 24) }).s('M260 254L294 260L274 306L246 294Z', G.steel, { cut: cut.bands(0.5, 26) });
  // The helm, horned, its eyes alight.
  a.s('M182 90L172 120L190 146L204 120Z', G.slate).s('M258 90L276 116L266 146L248 122Z', G.slate);
  a.s('M182 84C180 46 200 32 222 32C246 32 264 50 260 88L252 128L226 158L204 134L188 108Z', G.steel, { cut: cut.rays(222, 120, 9, 0.03) });
  a.s('M184 88L220 104L260 84L256 108L226 120L226 156L216 150L214 122L190 108Z', G.ink);
  a.s('M192 72C168 62 162 32 180 4C180 30 192 46 210 52Z', G.slate, { cut: cut.bands(0.1, 30) }).s('M252 72C274 66 286 44 282 22C272 40 256 48 240 52Z', G.slate);
  a.f('M194 98L216 108L212 114L196 106ZM248 97L230 107L233 113L246 106Z', 1, '#ff9ad0');
  // Grip and two hands.
  a.s('M192 280L212 262L282 338L264 358Z', G.umber, { cut: cut.bands(-0.75, 20) });
  a.s('M258 304C270 296 288 302 292 316C298 330 292 346 280 352C266 358 250 352 246 340C240 326 246 312 258 304Z', G.steel);
  a.s('M230 264C244 256 262 264 266 278C272 292 266 308 254 314C240 320 224 314 218 302C212 288 218 272 230 264Z', G.pale);
  // The blade: hot edge and end, red bevel, the fire in it, the black spine.
  a.s(b('M-56 -112L-36 -154L30 -140L50 -92L50 136L-34 136L-56 104Z'), (_x, y) => ramp([G.white, G.straw, G.gold, G.amber], (y - 20) / 270), { cut: cut.bands(LEAN, 74) });
  a.s(b('M-37 -108L-24 -132L50 -112L50 136L-20 136L-37 100Z'), '#d3145a', { cut: cut.bands(LEAN, 92) });
  a.s(b('M-18 -106L30 -106L30 136L-6 136L-18 98Z'), (_x, _y, k) => [G.amber, G.flame, G.orange, G.ruby][k % 4], {
    cut: (x, y) => {
      const u = (x - 122) * Math.cos(LEAN) + (y - 158) * Math.sin(LEAN), v = (y - 158) * Math.cos(LEAN) - (x - 122) * Math.sin(LEAN);
      return Math.floor((v + 400 + 26 * Math.sin((u + 18) / 15)) / 40);
    },
  });
  a.s(b('M-22 -134L30 -122L50 -86L50 -36L40 -24L40 136L22 136L22 -96L-14 -108Z'), G.ink, { cut: cut.bands(LEAN, 78) });
  // The guard.
  a.s('M232 216C252 238 242 290 194 314C174 322 156 308 158 290C196 288 222 256 218 226Z', G.gold, { cut: cut.rays(170, 230, 14, 0.02) });
  return a.p('M246 278L264 280M242 290L266 294M238 302L258 306M268 318L290 318M264 330L292 332M260 342L284 344', 2.8).p(b('M34 -84L42 -72L34 -60L28 -72Z'), 2.6, 0.9, '#8f7bd6');
};
