import type { Kit, PartShot } from './partkit.ts';
import { C, glow } from './partkit.ts';

/**
 * What can lie in a Stash (hide.ts), each thing cut out to stand on the hole's floor (stash.tsx): what it does is what
 * it is. Drawn by `render/parts.ts` in the parts' own paint.
 */

/** A board stood on its tail, its top towards you, seen from underneath: a white bird of a blot on worn paint. */
function twin(k: Kit, x: number, z: number, lean: number): void {
  const b = k.sub({ at: [x, 0, z], turn: [0, 0, 90+lean] });
  b.deck(C.red, 3, .92, {}, C.wood); b.cut(C.wood, [[-.5, -.4], [.4, -.4], [.5, -.1], [.36, .16], [.5, .4], [-.34, .4], [-.5, .12]], .02, { at: [0, 0, .08] });
  b.star(C.cream, .3, 5, { at: [0, 0, .1], turn: [0, 0, -90], size: [1, 1, .4] });
  for (const u of [-.88, .88]) { b.box(C.dark, .4, .46, .14, { at: [u, 0, .14] }); b.rod(C.steel, [u, -.58, .38], [u, .58, .38], .06); b.box(C.steel, .2, .5, .2, { at: [u, 0, .32] }); for (const y of [-.5, .5]) { b.rod(C.cream, [u, y-.12, .38], [u, y+.12, .38], .23); b.rod(C.dark, [u, y-.14, .38], [u, y+.14, .38], .09); } }
}

/** Tools: an iron box with its trays pulled open, a spanner as long as an arm and a skate key stood in it. */
const TOOLS: PartShot = { from: [-20, 14], build(k) {
  k.box(C.red, 2.5, .72, 1.1, { at: [0, -.72, 0] }); for (const x of [-1.16, 1.16]) for (const y of [-.96, -.5]) k.ball(C.steel, .06, { at: [x, y, .56] }); k.box(C.dark, 2.56, .1, 1.16, { at: [0, -1.06, 0] });
  k.box(C.steel, .42, .24, .1, { at: [0, -.6, .57] }); k.box(C.black, 2.3, .06, .9, { at: [0, -.34, 0] });
  for (const [y, z] of [[-.1, .66], [.12, .94]] as const) { k.box(C.red, 2.4, .2, .42, { at: [0, y, z] }); k.box(C.black, 2.2, .04, .3, { at: [0, y+.1, z] }); for (const x of [-1.22, 1.22]) k.box(C.steel, .05, .62, .08, { at: [x, y-.14, z-.24], turn: [40, 0, 0] }); }
  for (const x of [-.8, -.5, -.16]) { k.ring(C.brass, .13, .05, { at: [x, .28, .94], turn: [70, 0, 0] }); } k.wheel(C.cream, .2, { at: [.5, .32, .94] }); k.wheel(C.cream, .2, { at: [.88, .3, .92] });
  const s = k.sub({ at: [.46, .5, -.14], turn: [0, 0, -17] });
  s.box(C.steel, .3, 2, .14, { at: [0, .1, 0] }); s.box(C.dark, .12, 1.3, .16, { at: [0, 0, 0] });
  s.cut(C.steel, [[-.5, 1.02], [.5, 1.02], [.62, 1.36], [.5, 1.86], [.24, 1.86], [.24, 1.42], [-.2, 1.42], [-.2, 1.78], [-.46, 1.7], [-.6, 1.36]], .22);
  const t = k.sub({ at: [-.62, .42, -.16], turn: [0, 0, 20] }); t.rod(C.dark, [0, -.8, 0], [0, .9, 0], .1); t.rod(C.dark, [-.5, .9, 0], [.5, .9, 0], .12); for (const x of [-.5, .5]) t.rod(C.steel, [x, .9, 0], [x*1.24, .9, 0], .17, .17, 6);
  k.rod(C.wood, [-.1, -.3, -.2], [-.16, .98, -.3], .085); k.box(C.dark, .56, .24, .26, { at: [-.16, 1.04, -.3], turn: [0, 0, 4] });
} };

/** Two boards alike to the last scrape, tied together. */
const TWINS: PartShot = { from: [-16, 7], build(k) {
  twin(k, -.62, -.1, -7); twin(k, .62, .16, 9);
  k.wire(C.cream, [[-1.16, -.1, .1], [-.5, -.18, .72], [.2, -.1, .5], [1.2, -.16, .4], [1.3, -.12, -.1]], .05); k.wire(C.cream, [[-1.18, .02, .1], [-.5, -.06, .74], [.2, .02, .54], [1.2, -.04, .42], [1.3, 0, -.1]], .05);
  k.ball(C.cream, .12, { at: [.02, -.06, .66] }); k.wire(C.cream, [[.02, -.06, .68], [-.12, -.4, .74], [-.06, -.62, .7]], .04); k.wire(C.cream, [[.02, -.06, .68], [.2, -.36, .74], [.12, -.72, .7]], .04);
} };

/** A ration tin with its lid off, heaped with coin. */
const COIN: PartShot = { from: [-18, 20], build(k) {
  k.rod(C.steel, [0, -1.1, 0], [0, .34, 0], 1, 1, 56); for (const y of [-1.06, -.5, -.36, .3]) k.ring(C.steel, 1.01, .05, { at: [0, y, 0], turn: [90, 0, 0] });
  k.rod(C.green, [0, -.96, 0], [0, -.6, 0], 1.02, 1.02, 56); k.rod(C.green, [0, -.26, 0], [0, .16, 0], 1.02, 1.02, 56); k.rod(C.black, [0, .3, 0], [0, .345, 0], .94, .94, 48); k.ball(C.gold, .9, { at: [0, .3, 0], size: [1, .5, 1] });
  for (let i = 0; i < 40; i++) { const a = i*2.4, d = .8*Math.sqrt((i+.4)/40), h = .42+.44*(1-d*d)+(i%3)*.03; k.coin(.3, { at: [Math.cos(a)*d, h, Math.sin(a)*d], turn: [-68+((i*37)%40)-10, ((i*53)%60)-30, (i*29)%50] }); }
  for (const [x, z, t] of [[1.1, .74, -84], [1.42, .44, -80], [-1.22, .7, -86], [.72, 1.12, -80]] as const) k.coin(.3, { at: [x, -1.06, z], turn: [t, x*8, 0] });
  const lid = k.sub({ at: [-1.12, -.62, .5], turn: [8, -24, 18] }); lid.rod(C.steel, [0, 0, -.05], [0, 0, .05], .62, .62, 40); lid.ring(C.dark, .5, .03, { at: [0, 0, .05] }); lid.ring(C.dark, .3, .03, { at: [0, 0, .05] });
} };

/** An oil drum with a fire in it, and the end of a board going in. */
const BURN: PartShot = { from: [-16, 12], build(k) {
  k.rod(C.dark, [0, -1.3, 0], [0, .4, 0], .86, .86, 48); for (const y of [-1.26, -.72, -.18, .36]) k.ring(C.dark, .88, .05, { at: [0, y, 0], turn: [90, 0, 0] }); k.rod(C.red, [0, -.66, 0], [0, -.24, 0], .875, .875, 48);
  for (const [x, y] of [[-.4, -.96], [.02, -1], [.42, -.94], [-.2, .08], [.28, .1]] as const) k.box(glow(0xffa23c), .2, .13, .3, { at: [x, y, .74] });
  k.rod(glow(0xff9a2e), [0, .36, 0], [0, .42, 0], .8, .8, 40);
  k.deck(C.sky, 1.9, .6, { at: [.4, .92, -.12], turn: [0, 24, 62] }, C.wood, [-.6, 1]);
  for (const [x, h, c, z] of [[-.46, .9, 0xff7a24, 0], [-.12, 1.4, 0xff8f2c, -.1], [.26, 1, 0xff7a24, .1], [-.3, .7, 0xffd36a, .3], [.04, .92, 0xffe08a, .34], [.5, .6, 0xffa23c, .24]] as const) k.cut(glow(c), [[-.24, 0], [.24, 0], [.2, h*.36], [.06, h*.62], [.1, h], [-.1, h*.72], [-.22, h*.36]], .05, { at: [x, .36, z] });
} };

/** By the picture's name in the art run. */
export const HIDE_SHOTS: Readonly<Record<'thing.hide_upgrade' | 'thing.hide_copy' | 'thing.hide_gold' | 'thing.hide_remove', PartShot>> = { 'thing.hide_upgrade': TOOLS, 'thing.hide_copy': TWINS, 'thing.hide_gold': COIN, 'thing.hide_remove': BURN };
