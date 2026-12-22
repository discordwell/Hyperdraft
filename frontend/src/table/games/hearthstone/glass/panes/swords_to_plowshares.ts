import { Cartoon, G, circ, cut, ramp, turn } from '../draw';

const STEEL = '#dfe6ef', SHADE = '#93a4c4', SKIN = '#eab98a', INK = '#1c2560', LIGHT = '#fff0a0';
const at = (d: string, a: number, x: number, y: number, s = 1) => turn(d, a, 0, 0, s, x, y);

/** Lay Down Arms: a knight lowers his eyes, and in his hands the sword runs out into a ploughshare of light. */
export default () => {
  // the air turns about the plough
  const swirl = (x: number, y: number) => {
    const r = Math.hypot(x - 196, y - 176), t = (Math.atan2(y - 176, x - 196) / (Math.PI * 2) + 1 + r / 420) % 1, k = Math.floor(r / 42);
    return k * 16 + (Math.floor(t * 7 + (k % 2) * 0.5) % 7);
  };
  const a = new Cartoon(300, 400, { c: (x, y) => ramp(['#8fe0c0', G.teal, G.azure, G.cobalt, '#1a3aa4', G.ink], Math.hypot(x - 196, y - 176) / 270), cut: swirl, sun: [220, 240], v: 0.24 });
  // cape
  a.s('M112 70C70 48 34 62 0 40L0 230C30 214 40 250 30 300L78 330L140 180Z', '#2c2f96', { cut: cut.rays(130, 80, 30, 0.02), v: 0.3 });
  // tabard and legs
  a.s('M64 292L184 286L196 400L40 400Z', INK, { cut: cut.rays(120, 190, 34), v: 0.26 }).s('M100 296L150 294L160 372L134 400L108 372Z', G.gold).s('M110 302L141 301L149 368L132 386L117 368Z', G.azure, { cut: cut.rays(129, 230, 22, 0.02) });
  // breastplate
  a.s('M74 176L186 168C198 210 186 252 180 292L74 298C62 260 62 214 74 176Z', SHADE, { cut: cut.bands(0.1, 44) }).s('M88 186L132 214L176 180C182 204 172 216 158 226L148 270L132 288L114 270L106 230C92 220 84 206 88 186Z', G.amber, { cut: cut.rays(132, 160, 16, 0.02) }).s('M74 280L182 274L182 298L74 304Z', G.umber, { cut: cut.bands(Math.PI / 2, 28) });
  // the far shoulder and the hand laid on the blade
  a.s('M160 156C190 144 214 164 214 196L206 222L170 212Z', G.gold).s('M168 164C188 156 204 172 204 194L200 208L174 200Z', STEEL).s('M178 214L208 222L202 256L168 246Z', STEEL, { cut: cut.bands(0.3, 22) });
  // the swoop of light
  a.s('M112 52C184 -8 286 18 288 110C290 188 232 230 176 270L196 292C262 262 252 262 268 262C246 246 234 250 220 252C270 214 300 172 299 104C296 -4 180 -30 104 34Z', G.gold, { cut: cut.rays(196, 140, 8, 0.06), v: 0.1 }).s('M138 34C198 4 268 32 270 108C270 172 224 214 160 262L176 270C232 230 290 188 288 110C286 18 198 -8 138 34Z', LIGHT, { cut: cut.rays(196, 140, 8, 0.02), v: 0.05 });
  // the share
  a.s('M150 270C196 292 230 280 244 240C250 262 264 282 296 330C254 332 206 344 168 380C194 344 188 318 148 300Z', G.gold).s('M150 276C200 300 230 292 242 262C250 280 264 300 284 324C240 316 196 306 148 292Z', G.white);
  // the sword that is becoming it
  const A = 0.16, X = 84, Y = 272;
  a.s(at('M-76 -8L0 -8L0 8L-76 8Z', A, X, Y), INK, { cut: cut.bands(-1.3, 20) }).s(at(circ(-78, 0, 12), A, X, Y), STEEL).s(at('M0 -14L82 -13L82 15L0 14Z', A, X, Y), STEEL, { cut: cut.bands(-1.4, 40) }).s(at('M-8 -46C10 -44 20 -20 12 0C20 20 10 44 -8 46C2 30 0 14 -8 0C0 -14 2 -30 -8 -46Z', A, X, Y), G.amber, { cut: cut.bands(0.1, 32) });
  // the near arm and the hand on the hilt
  a.s('M28 196L66 206L62 252L24 244Z', STEEL, { cut: cut.bands(0.2, 26) }).s('M22 236L64 246L60 262L20 254Z', G.gold).s('M24 262C30 250 40 248 46 252C54 248 62 254 62 262C68 272 62 288 52 290C40 294 26 288 24 276Z', SHADE);
  a.s('M96 144C62 128 24 146 16 186L20 212L76 222L108 186Z', G.gold).s('M88 152C62 142 36 156 28 184L30 200L70 208L94 178Z', STEEL, { cut: cut.rays(70, 240, 26) }).s(circ(76, 184, 13), G.amber);
  // neck, hair
  a.s('M100 148L158 144L170 176L132 200L92 178Z', INK).s('M94 172L132 190L168 168L174 184L132 214L90 188Z', G.gold, { cut: cut.rays(132, 140, 13, 0.01) }).s('M104 88C86 100 78 126 60 132C74 146 68 158 80 172C100 172 118 158 126 140Z', G.orange, { cut: cut.rays(130, 80, 30, 0.01) });
  // the face, bowed to the right
  a.s('M112 92L168 96L172 112L180 128C181 134 176 136 173 138L173 150C170 162 162 168 154 168C138 166 124 156 118 142Z', SKIN).s('M106 96L132 98L140 122L134 152L120 144C110 130 106 114 106 96Z', STEEL).s('M106 96L118 97L124 122L120 144C110 130 106 114 106 96Z', G.amber);
  // the winged helm
  a.s('M98 104C92 64 116 40 144 42C170 44 184 66 182 98L160 92Z', STEEL, { cut: cut.rays(140, 110, 13, 0.02) }).s('M94 104C104 84 130 78 154 84C170 88 182 94 190 108L180 116C158 102 126 100 98 118Z', G.gold, { cut: cut.rays(140, 190, 24, 0.01) }).s('M104 90C76 82 62 56 66 20C82 48 104 56 136 60L130 82Z', G.amber, { cut: cut.bands(0.5, 20) }).s('M160 44C172 38 184 30 192 14C198 40 194 68 184 90L170 76Z', G.gold);
  // lowered eyes
  a.f('M140 104C156 104 172 108 182 118L178 126C166 118 152 114 142 116Z', 0.4).p('M144 120L160 124', 4.4).p('M170 125L177 128', 3.6).p('M146 129C150 134 158 135 163 131', 3.4).p('M150 134L149 138M157 135L158 139', 2, 0.7).p('M165 124C168 132 175 138 172 142C168 144 164 143 162 141', 2.4).p('M154 153C160 150 166 150 171 152', 3).p('M140 150C144 156 148 160 154 162', 2, 0.5);
  a.p('M30 262L42 258M30 270L46 264M32 280L52 274', 2.4, 0.8).p('M132 222L132 262M116 232C122 240 126 250 126 262M148 232C142 240 138 250 138 262', 2.2, 0.4);
  for (const [x, y, t] of [[232, 100, 0.8], [204, 212, -0.3]]) a.s(at('M-9 0L0 -5L10 0L0 5Z', t, x, y), G.straw);
  return a;
};
