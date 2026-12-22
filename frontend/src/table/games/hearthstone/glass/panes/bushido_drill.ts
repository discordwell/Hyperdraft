import { Cartoon, G, TAU, circ, cut, glow, poly, tongue, turn } from '../draw';

const IRON = '#4a5c8a', DARK = '#26304f', BRASS = '#d79a3c', THORN = '#23a883', SKIN = '#f3c9a4';

/** Stone Breaker: a samurai in black iron whose right arm is a great drill, boring into the ground. */
export default () => {
  const swirl = (x: number, y: number) => {
    const t = Math.atan2(y - 120, x - 110) / TAU + 1, s = Math.floor(Math.hypot(x - 110, y - 120) / 50 + t);
    return s * 16 + Math.floor((t * 9 + s * 0.4) % 9);
  };
  const a = new Cartoon(300, 400, { c: glow(70, 76, 330, [G.white, '#9be8dc', '#36b3ac', G.teal, G.deep, G.ink]), cut: swirl, sun: [80, 80] });
  a.s('M0 176C6 96 50 38 118 18L122 30C66 52 28 104 20 172L34 160L22 196C26 236 44 262 70 276L62 288C28 274 2 232 0 176Z', THORN, { cut: cut.bands(0, 62) });
  a.s('M300 196C300 250 292 300 262 348L250 340C272 304 280 268 282 232L262 246L282 204L286 186Z', THORN, { cut: cut.bands(0, 50) });
  a.s('M86 232L132 262L100 304L70 334L62 400L16 400L28 330C36 290 56 254 86 232Z', DARK, { cut: cut.bands(0.35, 30) });
  a.s('M172 214L236 222C268 238 280 274 266 308L228 318C210 290 188 270 172 256Z', DARK, { cut: cut.bands(0.9, 34) });
  a.s('M244 128C262 98 280 84 300 86L300 130C284 126 268 140 262 162Z', G.ruby).s('M112 170C74 146 40 148 6 136C16 176 54 200 100 206Z', G.ruby, { cut: cut.rays(130, 180, 34) });
  a.s('M138 130L222 140L242 168L224 218L154 224L116 180Z', (_x, _y, k) => (k % 2 ? DARK : IRON), { cut: cut.bands(-0.1, 20) });
  a.s('M228 146C258 150 278 172 276 198L242 212L218 184Z', IRON, { cut: cut.rays(210, 164, 14) });
  // The dust it throws up, then the drill: rings on one axis, each a step narrower than the last.
  a.s(tongue(196, 400, 46, 74, -30), G.orange).s(tongue(276, 400, 44, 84, 22), G.orange).s(tongue(222, 400, 34, 48, -16), G.gold).s(tongue(256, 400, 34, 56, 14), G.gold);
  const at = (t: number, w: number, side: number): [number, number] => {
    const x = 122 + 112 * t, y = 196 + 160 * t;
    return [+(x + side * w * 0.834).toFixed(1), +(y - side * w * 0.552).toFixed(1)];
  };
  for (let i = 7; i >= 0; i--) {
    const t = i / 8, u = (i + 1) / 8 + (i < 7 ? 0.03 : 0.08), w = 58 * (1 - t) ** 0.85 + 3, n = Math.max(1, w * 0.84), tip = at(u, 0, 0);
    const [p, q] = [at(t, w, -1), at(t, w, 1)], [r, s] = [at(u, n, 1), at(u, n, -1)];
    if (i < 7) a.s(`M${p.join(' ')}L${q.join(' ')}L${r.join(' ')}C${at(u + 0.07, n * 0.6, 1).join(' ')} ${at(u + 0.07, n * 0.6, -1).join(' ')} ${s.join(' ')}Z`, i % 2 ? BRASS : G.steel);
    else a.s(poly(p, q, tip), G.white);
  }
  a.s(turn(circ(122, 196, 20, 62), 0.986, 122, 196), G.slate);
  a.s('M84 142L140 134L152 186C140 212 112 220 92 214Z', DARK, { cut: cut.bands(-0.1, 20) }).s('M70 150C66 108 100 82 144 88L164 132L138 148Z', (_x, _y, k) => (k % 2 ? BRASS : IRON), { cut: cut.rings(170, 180, [50, 62, 84, 96]) });
  a.s('M146 88L120 136L160 158L174 104Z', IRON, { cut: cut.bands(-0.4, 20) }).s('M242 94L270 138L240 158L230 108Z', IRON, { cut: cut.bands(0.4, 20) });
  a.s('M160 100C184 90 218 92 240 108C242 134 230 162 206 176C182 166 164 140 160 100Z', SKIN);
  a.s('M144 90C142 50 168 32 198 34C230 36 248 60 246 96C214 78 176 76 144 90Z', DARK, { cut: cut.rays(196, 110, 13) }).s('M136 94C172 72 220 74 254 100L250 118C216 94 174 92 142 112Z', IRON, { cut: cut.rays(196, 180, 20) });
  a.s('M192 78C158 70 138 42 130 10L158 16C160 38 174 54 200 62Z', G.gold).s('M202 62C228 56 242 42 248 20L274 32C268 62 242 82 204 80Z', G.gold).s(circ(197, 70, 13), G.amber);
  a.p('M170 112C180 112 190 116 198 126M208 126C216 119 226 117 237 121', 6).p('M176 122C184 121 192 125 196 130C189 132 181 130 176 122ZM211 130C217 125 225 124 232 126C227 132 217 134 211 130Z', 2).f(circ(188, 127, 3) + circ(220, 129, 3), 0.95);
  return a.p('M204 128L210 146L201 149', 2.4).p('M190 158C198 154 208 155 218 158', 3, 0.85, '#7c1f1c').p('M186 154C194 149 200 150 204 151C210 150 214 152 220 155', 2.2).p('M202 164L212 164', 2, 0.6).p('M172 136C174 148 180 156 188 164', 2, 0.5);
};
