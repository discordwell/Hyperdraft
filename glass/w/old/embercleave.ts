import { Cartoon, G, cut, glow, ramp } from '../draw';

/** Ember Blade: a cleaver as long as a man, white hot at the edge, held up across the whole pane by a horned knight in the dark. */
export default () => {
  const a = new Cartoon(300, 400, {
    c: glow(110, 150, 330, [G.rose, G.violet, G.violet, G.cobalt, G.plum, G.ink]), cut: cut.rays(300, 400, 40, 0.004, [150, 250, 350, 430]), sun: [70, 110], v: 0.2,
  });
  // Lightning.
  a.s('M300 176L262 194L276 206L250 226L282 222L270 208L300 196Z', G.sky).s('M0 250L40 236L34 254L72 246L30 276L36 262L0 270Z', G.sky).s('M0 330L48 306L44 326L92 312L40 350L46 334L0 350Z', G.sky);
  // Legs.
  a.s('M128 300L214 300L160 400L48 400Z', G.slate, { cut: cut.bands(-0.55, 34) }).s('M206 306L250 306L292 400L196 400Z', G.ink, { cut: cut.bands(0.4, 40) });
  // Body and shoulders.
  a.s('M170 150L262 146L268 220L236 300L180 296Z', G.slate, { cut: cut.rays(214, 120, 22, 0.01) }).s('M188 168L216 190L250 166L248 188L216 214L192 192Z', G.steel);
  a.s('M178 142C150 128 124 138 116 164L160 200L190 176Z', G.steel, { cut: cut.bands(-0.6, 26) });
  a.s('M246 146C276 136 296 158 298 190L266 206L244 178Z', G.steel, { cut: cut.bands(0.7, 26) });
  a.s('M262 198L294 190C304 222 300 250 290 266L262 262C270 240 268 216 262 198Z', G.slate, { cut: cut.bands(0.1, 24) }).s('M260 254L294 260L274 306L246 294Z', G.steel, { cut: cut.bands(0.5, 26) });
  // The helm, horned, one eye alight.
  a.s('M178 90L168 120L186 146L200 120Z', G.slate).s('M254 90L272 116L262 146L244 122Z', G.slate);
  a.s('M178 84C176 46 196 32 218 32C242 32 260 50 256 88L248 128L222 158L200 134L184 108Z', G.steel, { cut: cut.rays(218, 120, 9, 0.03) });
  a.s('M180 88L216 104L256 84L252 108L222 120L222 156L212 150L210 122L186 108Z', G.ink);
  a.s('M188 72C164 62 158 32 176 4C176 30 188 46 206 52Z', G.slate, { cut: cut.bands(0.1, 30) }).s('M248 72C270 66 282 44 278 22C268 40 252 48 236 52Z', G.slate);
  a.f('M190 98L212 108L208 114L192 106ZM244 97L226 107L229 113L242 106Z', 1, '#ff9ad0');
  // Grip and two hands.
  a.s('M192 280L212 262L282 338L264 358Z', G.umber, { cut: cut.bands(-0.75, 20) });
  a.s('M258 304C270 296 288 302 292 316C298 330 292 346 280 352C266 358 250 352 246 340C240 326 246 312 258 304Z', G.steel);
  a.s('M230 264C244 256 262 264 266 278C272 292 266 308 254 314C240 320 224 314 218 302C212 288 218 272 230 264Z', G.pale);
  // The blade: hot edge, red bevel, burning flat, black spine.
  a.s('M26 60L78 16L128 74L222 236L180 288L166 280L36 158Z', (_x, y) => ramp([G.white, G.gold, G.gold, G.amber], (y - 20) / 260), { cut: cut.bands(-0.86, 62) });
  a.s('M54 72L92 44L128 74L222 236L186 274L58 148Z', '#d3145a', { cut: cut.bands(-0.86, 74) });
  a.s('M78 82L104 62L216 232L196 256L82 134Z', (_x, y) => ramp([G.orange, G.flame, G.flame, G.ruby], (y - 60) / 190), { cut: cut.bands(-0.86, 40) });
  a.s('M78 16L128 74L226 238L212 246L106 76L62 32Z', G.ink, { cut: cut.bands(-0.86, 70) });
  // The guard.
  a.s('M232 216C250 236 240 288 194 312C174 320 158 306 160 288C196 286 220 256 218 226Z', G.gold, { cut: cut.rays(170, 230, 14, 0.02) });
  return a.p('M246 278L264 280M242 290L266 294M238 302L258 306M268 318L290 318M264 330L292 332M260 342L284 344', 2.8);
};
