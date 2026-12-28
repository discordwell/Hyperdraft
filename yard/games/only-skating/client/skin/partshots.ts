import * as T from 'three';
import type { PartKey } from '../../content/keys.ts';
import { type At, C, glow, type PartShot } from './partkit.ts';

/** Each part's picture (partkit.ts), drawn by `render/parts.ts`. No two that are met together share a colour and an outline. */
export const PART_SHOTS: Readonly<Record<PartKey, PartShot>> = {
  bell_metal_bearings: { from: [-24, 14], build(k) {
    k.ring(C.brass, .86, .2); k.ring(C.brass, .36, .13);
    for (let i = 0; i < 8; i++) k.ball(C.steel, .17, { at: [Math.cos(i*Math.PI/4)*.6, Math.sin(i*Math.PI/4)*.6, .02] });
  } },
  folded_deck: { from: [18, 16], lean: 8, build(k) {
    k.deck(C.pink, 2.6, .86, { turn: [0, 0, 52] }, C.ply, [-1, 0]); k.deck(C.sky, 2.6, .86, { turn: [0, 0, -52] }, C.ply, [0, 1]);
    for (const s of [-1, 1]) for (const [x, t] of [[.2, 30], [.34, -20]] as const) k.box(C.ply, .3, .05, .06, { at: [s*x, .12+x*.6, .06], turn: [0, 0, s*t] });
  } },
  slate_tape: { from: [-32, 20], build(k) {
    k.rod(C.slate, [0, 0, -.42], [0, 0, .42], .86, .86, 48); k.rod(C.wood, [0, 0, -.44], [0, 0, .44], .4, .4, 40); k.rod(C.black, [0, 0, .2], [0, 0, .46], .3, .3, 40);
    k.box(C.slate, 1.5, .07, .84, { at: [.75, -.84, 0], turn: [0, 0, -4] });
    for (let i = 0; i < 9; i++) k.ball(C.cream, .026, { at: [.35+(i%5)*.24, -.8-(i%5)*.018, .3-Math.floor(i/5)*.3] });
  } },
  organ_trucks: { from: [14, 8], build(k) {
    k.truck(C.brass, { at: [0, -.5, 0] }, C.cream);
    [.62, .86, 1.12, .86, .62].forEach((h, i) => { const x = (i-2)*.28; k.rod(C.steel, [x, .02, 0], [x, .02+h, 0], .115); k.rod(C.black, [x, .2, .1], [x, .3, .12], .05); });
  } },
  gods_wheels: { from: [-22, 12], build(k) {
    for (const [x, y, z] of [[-.52, -.14, .2], [.58, .24, -.5]] as const) {
      const w = k.sub({ at: [x, y, z] }); w.wheel(C.black, .72, {}, C.black); w.ring(0x9a66e0, .62, .07, { at: [0, 0, .32] });
      w.ball(0x9a66e0, .34, { at: [0, 0, .3], size: [1, 1, .5] }); w.ball(glow(0xb06cff), .24, { at: [0, 0, .4], size: [1, 1, .4] }); w.ball(C.black, .2, { at: [0, 0, .46], size: [.3, 1, .4] });
      for (let i = 0; i < 6; i++) { const t = w.sub({ turn: [0, 0, i*60+30] }); t.rod(C.cream, [0, .78, .1], [0, .66, .4], .1, .08, 10); t.rod(C.cream, [0, .66, .4], [0, .3, .42], .08, .008, 10); }
    }
  } },
  // Split from nose to tail, and what she owes shows through the split.
  cracked_deck: { lean: 24, from: [14, -8], build(k) {
    const crack = [[-1.36, .1, .26], [-1.0, -.06, .12], [-.8, .2, .09], [-.24, -.14, .08], [-.1, .2, .08], [.16, .04, .08], [.4, -.26, .08], [.96, .06, .1], [1.36, -.12, .26]] as const;
    k.deck(C.slate, 2.9, .98, {}, C.ply);
    for (let i = 0; i+1 < crack.length; i++) { k.rod(C.black, crack[i]!, crack[i+1]!, .1, .1, 8); const [a, b] = [crack[i]!, crack[i+1]!], thick = (j: number): number => .012+.026*Math.sin(Math.PI*j/(crack.length-1)); k.rod(glow(0xb478ff), [a[0], a[1], a[2]+.09], [b[0], b[1], b[2]+.09], thick(i), thick(i+1), 8); }
    for (const [i, x, y] of [[2, -.6, .45], [3, -.4, -.46], [5, .3, .45], [6, .24, -.47]] as const) k.rod(C.black, crack[i]!, [x, y, .08], .06, .012, 8);
  } },
  // One pad off somebody's knee, wire off the field wound round it and cut.
  wire_pads: { from: [-20, -4], lean: -8, build(k) {
    k.box(C.orange, 1.26, 1.78, .3); for (const h of [-.66, .66]) { k.box(C.black, 1.9, .22, .16, { at: [0, h, -.12] }); k.box(C.steel, .2, .32, .1, { at: [.78, h, 0] }); }
    k.ball(C.cream, .66, { size: [.84, 1.12, .56], at: [0, 0, .14] }); for (const h of [-.26, 0, .26]) k.box(C.dark, .5, .06, .05, { at: [0, h, .48] });
    const coil = Array.from({ length: 40 }, (_, i): At => { const t = i/39*Math.PI*2*2.6+.4; return [Math.sin(t)*.84, -.8+i/39*1.56+.07*Math.sin(t*2.3), .1+Math.cos(t)*.56]; });
    k.wire(0xaab2bb, coil, .046); k.wire(C.dark, coil.map(([x, y, z]): At => [x*1.02, y-.05, z*1.02]), .03);
    for (let i = 1; i < 39; i += 2) { const [x, y, z] = coil[i]!; if (z < .12) continue; const at = k.sub({ at: [x, y, z+.03], turn: [0, x*60, 20*(i%3)] }); for (const a of [42, -42]) at.rod(0xaab2bb, [-Math.cos(a/57.3)*.17, -Math.sin(a/57.3)*.17, 0], [Math.cos(a/57.3)*.17, Math.sin(a/57.3)*.17, 0], .036, .01, 6); }
  } },
  shrine_nose: { from: [20, 14], build(k) {
    k.deck(C.wood, 2.4, .9, { at: [0, -.7, 0], turn: [-70, 0, 0] }, C.ply, [-.1, 1]);
    k.box(C.cream, .56, .5, .4, { at: [.42, -.2, 0] }); k.box(C.black, .2, .32, .42, { at: [.42, -.28, .02] }); k.cut(C.red, [[-.52, 0], [0, .46], [.52, 0]], .56, { at: [.42, .06, 0] }); k.ball(glow(C.yellow), .08, { at: [.42, -.2, .24] });
  } },
  brass_kicktail: { lean: -30, from: [-16, 18], build(k) {
    k.deck(C.grip, 2.8, .9, {}, C.ply, [-.35, .4]); k.deck(C.brass, 2.8, .92, {}, C.brass, [.4, 1]); for (const y of [-.2, .2]) k.ball(C.dark, .06, { at: [.68, y, .08] });
  } },
  toe_caps: { from: [-28, 12], build(k) {
    for (const z of [.36, -.42]) { const s = k.sub({ at: [z*.3, z*-.1, z] }); s.box(C.cream, 1.9, .16, .56, { at: [0, -.42, 0] }); s.cut(C.red, [[-.92, -.34], [-.92, .62], [-.34, .62], [-.18, .1], [.4, -.02], [.4, -.34]], .44); s.ball(C.steel, .44, { at: [.5, -.26, 0], size: [1.1, .84, .66] }); for (const [x, y] of [[-.22, .3], [-.12, .1], [.06, .02]] as const) s.box(C.cream, .22, .06, .5, { at: [x, y, 0], turn: [0, 0, 40] }); }
  } },
  night_wheels: { from: [-22, 8], build(k) {
    k.wheel(C.blue, .9, {}, C.black); k.rod(C.black, [0, 0, .4], [0, 0, .46], .68, .68, 48);
    k.cut(C.bright, Array.from({ length: 34 }, (_, i) => { const t = i/33, a = (t < .5 ? 60+t*2*240 : 300-(t-.5)*2*240)*Math.PI/180, r = t < .5 ? .5 : .4, off = t < .5 ? 0 : .19; return [Math.cos(a)*r+off, Math.sin(a)*r] as const; }), .08, { at: [-.04, 0, .5] }, [], .035);
    for (const [x, y, r] of [[.4, .3, .13], [.5, -.12, .09], [.32, -.4, .08]] as const) k.star(C.honed, r, 5, { at: [x, y, .5] });
  } },
  // Its cover off: marbles where the balls should run, too big for it.
  marble_bearings: { from: [-24, 12], build(k) {
    const teal = 0x4fa79c;
    k.ring(teal, .98, .17); k.ring(C.bright, 1.0, .05, { at: [0, 0, .17] }); k.ring(teal, .26, .11); k.ring(C.bright, .24, .03, { at: [0, 0, .11] }); k.rod(C.black, [0, 0, -.1], [0, 0, 0], .84, .84, 48);
    for (let i = 0; i < 7; i++) {
      const a = (i*360/7+14)*Math.PI/180, b = k.sub({ at: [Math.cos(a)*.6, Math.sin(a)*.6, .1], turn: [i*47, i*71, i*113] });
      b.ball(C.cream, .255);
      for (const [c, y, w, s] of [[C.slate, .06, .013, 1], [teal, -.02, .02, 2.1], [C.slate, -.1, .008, 3.3]] as const) b.wire(c, Array.from({ length: 14 }, (_, j): At => { const u = (i*50+j*22)*Math.PI/180, v = y*3+.5*Math.sin(u*1.7+s)+.24*Math.sin(u*4.1+i); return [.254*Math.cos(u)*Math.cos(v), .254*Math.sin(v), .254*Math.sin(u)*Math.cos(v)]; }), w);
    }
  } },
  patchwork_deck: { lean: 28, build(k) {
    const colours = [C.red, C.blue, C.green, C.pink, C.orange];
    colours.forEach((c, i) => k.deck(c, 2.9, .98, {}, C.ply, [-1+i*.4, -1+(i+1)*.4]));
    for (let i = 1; i < 5; i++) for (const y of [-.32, -.1, .12, .34]) k.box(C.cream, .2, .04, .03, { at: [(-1+i*.4)*1.45, y, i === 1 || i === 4 ? .1 : .08] });
  } },
  trench_wheels: { from: [-34, 10], build(k) {
    k.wheel(C.mud, .74, {}, C.steel); for (let i = 0; i < 12; i++) k.box(C.dark, .2, .16, .74, { at: [Math.cos(i*Math.PI/6)*.78, Math.sin(i*Math.PI/6)*.78, 0], turn: [0, 0, i*30] });
  } },
  flat_bar: { from: [-28, 18], build(k) {
    k.box(C.bright, 2.7, .26, .3, { at: [0, .32, 0] }); k.box(C.honed, 2.66, .03, .24, { at: [0, .46, 0] });
    for (const x of [-.94, .94]) { k.box(C.orange, .2, .86, .2, { at: [x, -.18, 0] }); k.box(C.orange, .3, .14, 1.06, { at: [x, -.64, 0] }); for (const z of [-.42, .42]) k.ball(C.steel, .07, { at: [x, -.55, z] }); }
  } },
  // A blade out of a safety razor, bolted on where a tail would drag.
  razor_tail: { lean: -40, from: [20, -14], build(k) {
    k.deck(0xa8b03e, 2.5, .8, { at: [-.36, 0, 0] }, C.wood, [-1, .5]);
    k.cut(C.bright, [[.3, -.62], [.42, -.74], [.62, -.74], [.7, -.66], [1.3, -.66], [1.38, -.74], [1.58, -.74], [1.7, -.62], [1.7, .62], [1.58, .74], [1.38, .74], [1.3, .66], [.7, .66], [.62, .74], [.42, .74], [.3, .62]], .05, { at: [0, 0, .1] },
      [[[.78, -.5], [.86, -.6], [1.14, -.6], [1.22, -.5], [1.22, -.36], [1.07, -.26], [1.07, -.14], [1.2, -.14], [1.2, .14], [1.07, .14], [1.07, .26], [1.22, .36], [1.22, .5], [1.14, .6], [.86, .6], [.78, .5], [.78, .36], [.93, .26], [.93, .14], [.8, .14], [.8, -.14], [.93, -.14], [.93, -.26], [.78, -.36]]]);
    for (const x of [.3, 1.7]) k.box(C.honed, .07, 1.2, .1, { at: [x, 0, .1] }); for (const y of [-.3, .3]) k.ball(C.brass, .09, { at: [.52, y, .16] });
  } },
  // An iron box in riveted straps, its lid thrown back on its hinge, coin to the brim.
  strongbox: { from: [-26, 24], build(k) {
    k.box(C.slate, 1.7, .94, 1.1, { at: [0, -.32, 0] }); k.box(C.black, 1.5, .1, .9, { at: [0, .12, 0] });
    const lid = k.sub({ at: [0, .13, -.55], turn: [-62, 0, 0] }); lid.box(C.slate, 1.74, .26, 1.14, { at: [0, .13, .57] }); lid.box(C.black, 1.46, .04, .86, { at: [0, .005, .57] });
    for (const x of [-.56, .56]) { k.box(C.brass, .2, .98, 1.16, { at: [x, -.32, 0] }); lid.box(C.brass, .2, .3, 1.2, { at: [x, .13, .57] }); k.rod(C.steel, [x-.16, .15, -.58], [x+.16, .15, -.58], .08); for (const y of [-.62, -.3, -.02]) k.ball(C.steel, .055, { at: [x, y, .6] }); }
    for (let i = 0; i < 26; i++) { const x = -.6+(i%7)*.2, z = -.34+Math.floor(i/7)*.24; k.coin(.21, { at: [x+(i%2)*.05, .2+.13*Math.cos(x*1.7)*(1-z*z)+(i*7%5)*.02, z], turn: [-52+((i*37)%50)-22, ((i*53)%70)-35, 0] }); }
    k.rod(C.dark, [0, -.34, .54], [0, -.34, .64], .27); k.rod(C.brass, [0, -.34, .62], [0, -.34, .7], .2); k.rod(C.black, [0, -.34, .69], [0, -.34, .73], .07); for (const t of [20, 80, 140]) k.box(C.steel, .62, .06, .05, { at: [0, -.34, .7], turn: [0, 0, t] });
    k.coin(.24, { at: [.86, -.74, .8], turn: [-62, 0, 0] }); k.coin(.22, { at: [-.9, -.76, .74], turn: [-74, 20, 0] });
  } },
  wood_chipper: { from: [-24, 14], build(k) {
    k.box(C.orange, 1, .72, .8, { at: [0, -.24, 0] }); k.put(cone(.62, .34, .56), C.orange, { at: [.1, .4, 0], turn: [0, 45, 0] }); k.box(C.black, .8, .02, .8, { at: [.1, .69, 0], turn: [0, 45, 0], size: [.86, 1, .86] });
    k.deck(C.pink, 1.5, .46, { at: [.24, .98, 0], turn: [0, 24, 74] }, C.ply, [-.4, 1]); k.wheel(C.black, .24, { at: [-.3, -.66, .42] }); k.wheel(C.black, .24, { at: [.32, -.66, .42] });
    k.rod(C.dark, [-.46, -.1, 0], [-.98, .2, 0], .17, .13); for (const [x, y, t] of [[-1.16, .36, 20], [-1.34, .16, 60], [-1.4, .48, -30], [-1.2, .62, 10]] as const) k.box(C.ply, .2, .07, .1, { at: [x, y, 0], turn: [0, 0, t] });
  } },
  // One worn wheel on its bolt, cream and bare, flat where it was slid on, with what was printed on it rubbed to a line.
  no_brakes: { from: [-32, 12], lean: -6, build(k) {
    k.rod(C.steel, [0, 0, -1.05], [0, 0, .72], .11, .11, 20); k.rod(C.dark, [0, 0, -1.0], [0, 0, -.5], .26, .2, 28);
    k.wheel(C.cream, 1.0, {}, C.dark); k.ring(C.stone, .74, .04, { at: [0, 0, .33] });
    k.box(C.stone, .92, .07, .5, { at: [.5, -.84, 0], turn: [0, 0, 31] });
    k.ring(C.bright, .4, .06, { at: [0, 0, .37] }); for (let i = 0; i < 7; i++) k.ball(C.bright, .075, { at: [Math.cos(i*Math.PI*2/7)*.27, Math.sin(i*Math.PI*2/7)*.27, .38] });
    k.rod(C.honed, [0, 0, .42], [0, 0, .62], .19, .19, 6);
  } },
  provosts_whistle: { from: [-18, 8], lean: 14, build(k) {
    k.rod(C.brass, [0, 0, -.3], [0, 0, .3], .56, .56, 44); k.box(C.brass, 1.12, .34, .6, { at: [.66, .39, 0] }); k.box(C.black, .2, .2, .62, { at: [.34, .5, 0], turn: [0, 0, 34] }); k.ball(C.red, .17, { at: [.02, .06, .34] }); k.rod(C.black, [0, 0, .29], [0, 0, .31], .34, .34, 40);
    k.ring(C.steel, .16, .045, { at: [-.6, .24, 0] }); k.wire(C.red, [[-.66, .36, 0], [-.86, .84, .06], [-.3, 1.1, .1], [.2, .92, .04], [.62, 1.12, 0]], .055);
  } },
  shopping_cart: { from: [-24, 14], build(k) {
    const w = .42, top = .56, low = -.2, wire = .044;
    for (const z of [-w, w]) { for (let i = 0; i <= 4; i++) { const t = i/4; k.rod(C.bright, [-.74+t*1.5, top, z], [-.5+t*1.1, low, z*.8], wire); } for (const t of [0, .5, 1]) k.rod(C.bright, [-.74+.24*t, top+(low-top)*t, z*(1-.2*t)], [.76-.16*t, top+(low-top)*t, z*(1-.2*t)], wire*(t === 0 ? 1.7 : 1.1)); }
    for (const x of [-.74, .76]) for (let i = 0; i <= 3; i++) { const z = -w+i*w*2/3; k.rod(C.bright, [x, top, z], [x < 0 ? -.5 : .6, low, z*.8], wire); }
    k.rod(C.red, [-1.0, .8, -w], [-1.0, .8, w], .1); for (const z of [-w, w]) { k.rod(C.bright, [-1.0, .8, z], [-.74, top, z], .06); k.rod(C.steel, [-.5, low, z*.8], [-.62, -.52, z*.8], .06); k.rod(C.steel, [-.62, -.52, z*.8], [.66, -.52, z*.8], .06); for (const x of [-.52, .58]) k.wheel(C.black, .18, { at: [x, -.7, z*.8] }); }
    for (const [x, c, t] of [[-.36, C.cream, 10], [.02, C.pink, -6], [.36, C.cream, 14]] as const) k.box(c, .42, .74, .05, { at: [x, .54, .02], turn: [0, 24, t] });
  } },
  bail_money: { from: [-14, 10], build(k) {
    for (let i = 0; i < 3; i++) k.box(i === 1 ? C.mint : C.green, 1.5, .1, .78, { at: [0, -.52+i*.12, 0], turn: [0, i*5-5, 0] }); k.box(C.cream, .34, .4, .82, { at: [0, -.42, 0] });
    k.ring(C.bright, .36, .095, { at: [-.56, .3, .1] }); k.ring(C.bright, .36, .095, { at: [.62, .42, .1], turn: [0, 0, 70] }, 255); for (const [x, y, t] of [[-.12, .3, 0], [.03, .33, 60], [.18, .37, 0]] as const) k.ring(C.steel, .1, .035, { at: [x, y, .1], turn: [t, 0, 0] });
  } },
  // A tin sheet with a bolt cut out of it, held to a board and sprayed, and the can.
  stencil: { from: [16, -8], lean: 4, build(k) {
    k.box(C.wood, 1.7, 2, .08, { at: [-.24, 0, -.1] }); const s = k.sub({ at: [-.16, .02, 0], turn: [0, 0, 6] });
    s.cut(C.pink, bolt(.76), .02, { at: [0, 0, -.05] }); s.ball(C.pink, .5, { at: [0, 0, -.06], size: [1, 1.5, .04] }); s.cut(C.steel, [[-.72, -.86], [.72, -.86], [.72, .86], [-.72, .86]], .03, {}, [bolt(.72)]);
    for (const [x, y, z] of [[-.1, .3, .3], [.12, -.2, .24]] as const) s.ball(C.pink, z, { at: [x, y, .018], size: [1.3, .9, .03] });
    k.rod(C.red, [.82, -.86, .4], [.82, .1, .4], .3); k.rod(C.bright, [.82, .1, .4], [.82, .24, .4], .3, .14); k.rod(C.cream, [.82, .24, .4], [.82, .42, .4], .1); k.rod(C.cream, [.82, -.6, .4], [.82, -.2, .4], .306);
  } },
  locals_only: { from: [-14, 6], lean: -4, build(k) {
    k.box(C.wood, .2, 2.3, .16, { at: [0, -.5, -.1] }); for (const [y, t] of [[.42, 3], [-.16, -3]] as const) k.box(C.ply, 2.2, .52, .12, { at: [0, y, .05], turn: [0, 0, t] });
    k.words('LOCALS', C.black, 2, .46, { at: [0, .42, .125], turn: [0, 0, 3] }); k.words('ONLY', C.black, 1.5, .46, { at: [0, -.16, .125], turn: [0, 0, -3] });
  } },
  // A lamp off a cart strapped to a board's nose: for getting back after dark.
  long_ride_home: { from: [-26, 8], lean: 6, build(k) {
    k.deck(C.blue, 3, .9, { at: [.2, -.5, -.2], turn: [-64, 0, 22] }, C.ply); 
    const l = k.sub({ at: [-.36, .36, .3], turn: [0, 14, 0] });
    l.rod(C.steel, [0, 0, -.6], [0, 0, .06], .3, .78, 40); l.ring(C.bright, .78, .09, { at: [0, 0, .08] }); l.ball(0xe89a3c, .7, { at: [0, 0, .06], size: [1, 1, .3] }); for (const r of [.54, .36]) l.ring(0xb86a24, r, .03, { at: [0, 0, .2-r*.1], size: [1, 1, .5] }); l.ball(glow(0xffb850), .28, { at: [0, 0, .2], size: [1, 1, .4] }); l.ball(glow(0xffe2a0), .13, { at: [0, 0, .29], size: [1, 1, .3] });
    for (const x of [-.4, .4]) l.wire(C.steel, [[x, -.72, .1], [x*.9, 0, .4], [x, .72, .1]], .045);
    l.rod(C.dark, [0, -.7, -.2], [.02, -1.2, -.24], .13); k.box(C.mud, .3, .1, 1.1, { at: [-.34, -.76, -.1], turn: [-64, 0, 22] });
  } },
  // Pockets a hand deep, and a hand of cards in each.
  cargo_shorts: { from: [22, -14], build(k) {
    const khaki = 0xc4b47c, seam = 0x5f5230;
    k.cut(khaki, [[-.84, .8], [.84, .8], [1.16, -.84], [.2, -.94], [0, -.02], [-.2, -.94], [-1.16, -.84]], .3); k.box(seam, 1.74, .22, .36, { at: [0, .74, 0] }); k.box(C.brass, .3, .26, .08, { at: [0, .74, .2] }); k.box(seam, .05, .7, .33, { at: [0, .3, 0] });
    for (const s of [-1, 1]) {
      for (const [x, y, t, c] of [[-.2, .1, 12, C.cream], [.02, .16, -2, C.red], [.22, .08, -16, C.cream]] as const) k.box(c, .32, .5, .04, { at: [s*.62+x, y, .22+x*.1], turn: [0, 0, t] });
      k.box(khaki, .7, .56, .18, { at: [s*.66, -.36, .24], turn: [0, 0, s*7] }); k.box(seam, .74, .2, .24, { at: [s*.64, -.16, .24], turn: [0, 0, s*7] }); k.ball(C.brass, .06, { at: [s*.64, -.2, .38] });
    }
  } },
  blood_tape: { from: [-34, 24], build(k) {
    k.ring(C.red, .66, .3, { size: [1, 1, 1.4] }); k.ring(0xb01c1c, .68, .305, { at: [0, 0, -.05], size: [1, 1, .7] }); k.rod(C.cream, [0, 0, -.36], [0, 0, .36], .4, .4, 40); k.rod(C.black, [0, 0, -.38], [0, 0, .38], .31, .31, 40);
    k.box(C.red, .07, 1.1, .66, { at: [.94, -.5, 0], turn: [0, 0, 5] }); for (const [z, y] of [[-.22, -1.16], [.02, -1.3], [.24, -1.12]] as const) { k.rod(C.red, [.98, -.9, z], [.99, y, z], .05, .07); k.ball(C.red, .09, { at: [.99, y, z] }); }
  } },
  // A skeleton key filed out of bar, and the tin tag of the bin it opens on a loop of wire.
  dumpster_key: { from: [-20, 8], lean: 34, build(k) {
    k.ring(C.brass, .46, .17, { at: [-.98, 0, 0] }); k.rod(C.brass, [-.5, 0, 0], [1.24, 0, 0], .15); for (const x of [-.42, -.2]) k.ring(C.steel, .15, .06, { at: [x, 0, 0], turn: [0, 90, 0] });
    for (const [x, h, w] of [[.6, .56, .19], [.88, .36, .16], [1.14, .66, .2]] as const) k.box(C.brass, w, h, .18, { at: [x, -h/2-.04, 0] });
    k.wire(C.steel, [[-1.12, -.3, .1], [-1.0, -.62, .24], [-.8, -.42, .16], [-.98, -.2, -.12]], .035);
    const t = k.sub({ at: [-.72, -.98, .16], turn: [0, 0, -34] });
    t.cut(0x62a05a, [[-.46, -.56], [.46, -.56], [.46, .3], [.22, .56], [-.22, .56], [-.46, .3]], .07, {}, [Array.from({ length: 16 }, (_, i) => [Math.cos(i*Math.PI/8)*.1, .36+Math.sin(i*Math.PI/8)*.1] as const)]);
    t.box(C.cream, .62, .11, .04, { at: [0, .02, .06] }); t.box(C.cream, .62, .11, .04, { at: [0, -.2, .06] }); t.box(C.cream, .36, .11, .04, { at: [-.13, -.4, .06] });
  } },
  sponsors_sticker: { lean: -10, build(k) {
    k.star(C.cream, 1.24, 14, { at: [0, 0, -.06] }, .84); k.star(C.blue, 1.1, 14, {}, .84); k.words('$', C.yellow, 1.3, 1.3, { at: [0, .04, .08] });
    k.cut(C.white, [[.36, -1.02], [1.02, -.36], [.36, -.36]], .05, { at: [-.02, .02, .14] });
  } },
  knee_pads: { from: [-16, 6], build(k) {
    for (const [x, y, z, t] of [[-.5, .16, -.3, 10], [.46, -.12, .3, -8]] as const) { const p = k.sub({ at: [x, y, z], turn: [0, 0, t] }); p.box(C.violet, .96, 1.36, .3, { size: 1 }); p.ball(C.white, .5, { size: [.86, 1.1, .56], at: [0, 0, .12] }); for (const h of [-.52, .52]) p.box(C.black, 1.16, .16, .24, { at: [0, h, -.06] }); for (const h of [-.2, 0, .2]) p.box(C.dark, .42, .05, .05, { at: [0, h, .4] }); }
  } },
  double_set: { from: [-38, 20], build(k) {
    const step = (i: number, x: number, y: number, w = .3) => k.box(i % 2 === 0 ? C.cream : C.stone, w, .22, .9, { at: [x, y, 0] });
    for (let i = 0; i < 4; i++) step(i, -1.2+i*.26, .72-i*.2, .34); k.box(C.cream, .84, .22, .9, { at: [.18, -.06, 0] }); for (let i = 0; i < 4; i++) step(i+1, .72+i*.26, -.26-i*.2, .34);
    k.rod(C.steel, [-1.3, 1.24, .5], [-.3, .5, .5], .05); k.rod(C.steel, [-.3, .5, .5], [.5, .5, .5], .05); k.rod(C.steel, [.5, .5, .5], [1.5, -.3, .5], .05); for (const [x, y, d] of [[-1.2, 1.18, .6], [.5, .5, .56], [1.44, -.24, .56]] as const) k.rod(C.steel, [x, y, .5], [x, y-d, .5], .045);
  } },
  bolts: { from: [-18, 10], build(k) {
    for (const [t, z, c] of [[38, -.2, C.steel], [-38, .22, C.gold]] as const) { const b = k.sub({ at: [0, 0, z], turn: [0, 0, t] }); b.rod(c, [0, -1.1, 0], [0, .8, 0], .15); for (let i = 0; i < 9; i++) b.ring(c, .15, .035, { at: [0, -1.02+i*.11, 0], turn: [84, 0, 0] }); b.rod(c, [0, .78, 0], [0, 1.02, 0], .2, .42); b.box(C.black, .5, .06, .1, { at: [0, 1.02, 0] }); b.rod(c, [0, -.72, 0], [0, -.46, 0], .32, .32, 6); }
  } },
  training_wheels: { from: [-24, 12], build(k) {
    k.box(C.pink, 1.3, .12, 1.7, { at: [0, .34, 0] }); k.box(C.grip, 1.26, .03, 1.66, { at: [0, .42, 0] }); k.truck(C.steel, { at: [0, -.1, .55], size: .62 }, C.yellow); k.truck(C.steel, { at: [0, -.1, -.6], size: .62 }, C.yellow);
    for (const s of [-1, 1]) { k.wire(C.red, [[s*.4, .2, .7], [s*.95, .24, .74], [s*1.18, -.1, .76], [s*1.2, -.42, .76]], .06); k.wheel(C.red, .27, { at: [s*1.24, -.44, .76], turn: [0, s*78, 0] }, C.white); }
  } },
  // Meat's own, honed so often that the edge is the brightest thing on it.
  cleaver: { from: [24, -16], lean: 36, build(k) {
    k.cut(C.bright, [[-1.02, -.5], [.62, -.54], [.7, .42], [-1.02, .54]], .09, {}, [Array.from({ length: 14 }, (_, i) => [-.78+Math.cos(i*Math.PI/7)*.1, .3+Math.sin(i*Math.PI/7)*.1] as const)]); k.box(C.honed, 1.62, .14, .13, { at: [-.2, -.5, 0], turn: [0, 0, -1.5] }); k.box(C.steel, 1.6, .1, .14, { at: [-.18, .46, 0], turn: [0, 0, -4] });
    k.rod(C.red, [.7, .1, 0], [1.76, .16, 0], .19, .22); for (const x of [.96, 1.3, 1.6]) k.ball(C.brass, .07, { at: [x, .13, .2] }); k.box(C.brass, .14, .44, .24, { at: [.74, .1, 0] });
  } },
  // A board from underneath stood up like a saint, and behind its nose the halo: tape cut in a ring, gilt rays wired on.
  grip_tape_halo: { from: [-12, 2], build(k) {
    k.under(0xc87f93, { at: [0, -.34, .1], turn: [0, 0, 90] }, 2.7, .84, C.cream);
    k.rod(C.brass, [0, .52, -.4], [0, .52, -.32], .98, .98, 48); k.ring(C.black, .74, .12, { at: [0, .52, -.26], size: [1, 1, .4] }); k.ring(C.brass, .97, .06, { at: [0, .52, -.28] });
    for (let i = 0; i < 16; i++) { const a = (i*22.5+11.25)*Math.PI/180, far = i%2 === 0 ? 1.56 : 1.3; if (Math.sin(a) < -.75) continue; k.cut(C.brass, [[-.11, .98], [.11, .98], [0, far]], .06, { at: [0, .52, -.33], turn: [0, 0, a*180/Math.PI-90] }); }
  } },
  // Worn right through at the ball of the foot.
  thin_soles: { from: [22, -14], lean: -14, build(k) {
    const sole = (s: number, g: number) => [[-.36, -1.2], [.3, -1.2], [.4, -.6], [.26, -.1], [.46, .5], [.34, 1.1], [0, 1.3], [-.36, 1.1], [-.5, .5], [-.34, -.1], [-.46, -.6]].map(([x, y]) => [x!*s*g, y!*g] as const);
    const hole = (s: number, r: number) => Array.from({ length: 18 }, (_, i) => { const a = -i/18*Math.PI*2; return [Math.cos(a)*r*(1+.12*Math.sin(3*a))-.03*s, Math.sin(a)*r*1.25+.6] as const; });
    for (const s of [-1, 1]) { const f = k.sub({ at: [s*.6, 0, s*.16], turn: [0, 0, -s*10] }); f.cut(C.cream, sole(s, 1), .05, {}, [hole(s, .2)]); f.cut(0xd58f48, sole(s, .9), .05, { at: [0, .01, .05] }, [hole(s, .24)]); f.cut(C.cream, hole(s, .3), .02, { at: [0, 0, .06] }, [hole(s, .22)]); for (const y of [-.9, -.72, -.54]) f.box(C.mud, .46, .07, .05, { at: [-.05*s, y, .1] }); }
  } },
  // The tape ridden off down to the ply, and one end of it let go and curling.
  bald_grip_tape: { lean: 20, from: [6, 8], build(k) {
    k.deck(0x4a525e, 3, 1.16);
    k.cut(C.ply, [[-.66, -.3], [-.44, -.4], [-.2, -.3], [.02, -.42], [.3, -.32], [.6, -.4], [.82, -.14], [.7, .06], [.84, .26], [.5, .38], [.24, .26], [0, .4], [-.3, .3], [-.56, .38], [-.78, .1]], .02, { at: [0, 0, .075] }, [[[-.36, .02], [-.2, -.06], [-.12, .08], [-.28, .14]]]);
    k.cut(C.orange, [[-.42, -.2], [-.1, -.24], [.36, -.2], [.56, -.04], [.4, .16], [.06, .14], [-.02, .02], [-.3, -.04]], .02, { at: [0, 0, .095] });
    for (const [x, y, w] of [[.1, -.1, .5], [.24, .04, .4], [.06, -.18, .3]] as const) k.box(C.mud, w, .03, .03, { at: [x, y, .115] });
    for (const x of [-.98, .98]) for (const [a, b] of [[-.1, -.1], [-.1, .1], [.1, -.1], [.1, .1]] as const) k.ball(C.steel, .042, { at: [x+a, b, .1] });
    const roll = k.sub({ at: [1.12, .22, .3], turn: [0, 0, -62] }); roll.rod(C.grip, [-.44, 0, 0], [.44, 0, 0], .17); roll.rod(C.cream, [-.45, 0, 0], [.45, 0, 0], .1); roll.box(C.cream, .84, .34, .03, { at: [0, -.2, -.08], turn: [-24, 0, 0] });
  } },
  best_trick_medal: { from: [-10, 6], build(k) {
    for (const s of [-1, 1]) k.cut(s < 0 ? C.blue : C.cream, [[s*.1, .1], [s*.5, 1.4], [s*.92, 1.3], [s*.38, .02]], .05, { at: [0, 0, s*.05] });
    k.rod(C.gold, [0, -.44, -.08], [0, -.44, .08], .74, .74, 48); k.ring(C.brass, .66, .07, { at: [0, -.44, .09] }); k.star(C.cream, .44, 5, { at: [0, -.44, .12] }); k.ring(C.brass, .15, .045, { at: [0, .34, .02] });
  } },
  pit_pass: { from: [22, -14], lean: -8, build(k) {
    k.wire(C.pink, [[-.42, .74, 0], [-.7, 1.3, -.1], [0, 1.62, -.16], [.7, 1.3, -.1], [.42, .74, 0]], .08); k.box(C.bright, .4, .24, .12, { at: [0, .74, 0] });
    k.box(C.yellow, 1.5, 1.9, .09, { at: [0, -.34, 0] }); k.box(C.black, 1.5, .62, .1, { at: [0, .2, .005] }); k.words('PIT', C.yellow, 1.3, .56, { at: [0, .21, .065] });
    k.box(C.cream, 1.24, .74, .1, { at: [0, -.62, .005] }); k.ball(C.dark, .17, { at: [-.34, -.52, .06], size: [1, 1.1, .1] }); k.box(C.dark, .46, .2, .02, { at: [-.34, -.82, .06] }); for (const [y, w] of [[-.46, .52], [-.62, .44], [-.78, .5]] as const) k.box(C.dark, w, .06, .02, { at: [.27, y, .06] });
  } },
  swellbow: { from: [-8, 6], lean: 10, build(k) {
    k.rod(C.skin, [-1.2, .86, 0], [.3, -.3, 0], .27, .24); k.rod(C.skin, [.3, -.3, 0], [.86, 1.02, 0], .26, .19); k.ball(C.skin, .24, { at: [.92, 1.14, 0] }); for (const x of [.76, .92, 1.08]) k.rod(C.skin, [x, 1.2, .06], [x+.03, 1.44, .08], .075);
    k.rod(C.cloth, [-1.36, .98, 0], [-.6, .4, 0], .34, .33); k.ring(C.dark, .32, .05, { at: [-.6, .4, 0], turn: [0, 57, 90] });
    k.ball(0xc23c50, .5, { at: [.36, -.46, .06], size: [1.06, .94, 1] }); k.ball(0xd97a80, .17, { at: [.16, -.3, .44], size: [1.3, .8, .4] }); k.box(C.cream, .74, .22, .08, { at: [.42, -.54, .54], turn: [0, 0, 32] }); k.box(C.cream, .74, .22, .08, { at: [.42, -.54, .57], turn: [0, 0, -42] });
  } },
  no_skating_sign: { build(k) {
    k.rod(C.white, [0, 0, -.05], [0, 0, .05], 1.1, 1.1, 56); k.deck(C.black, 1.5, .4, { at: [0, .06, .1] }, C.dark); for (const x of [-.4, .4]) k.wheel(C.black, .13, { at: [x, -.24, .1] });
    k.ring(C.red, 1.06, .15, { at: [0, 0, .12] }); k.box(C.red, 2.06, .23, .1, { at: [0, 0, .3], turn: [0, 0, -45] });
  } },
  velvet_rope: { from: [-12, 10], build(k) {
    for (const s of [-1, 1]) { k.rod(C.brass, [s*1.02, -1.1, 0], [s*1.02, .74, 0], .1); k.rod(C.brass, [s*1.02, -1.22, 0], [s*1.02, -1.06, 0], .4, .32, 40); k.ball(C.gold, .22, { at: [s*1.02, .9, 0] }); k.ring(C.gold, .16, .05, { at: [s*1.02, .56, 0], turn: [90, 0, 0] }); }
    k.wire(C.red, [[-.96, .5, .06], [-.7, .02, .14], [-.3, -.34, .2], [0, -.42, .22], [.3, -.34, .2], [.7, .02, .14], [.96, .5, .06]], .17);
  } },
  heavy_wheels: { from: [-24, 10], build(k) {
    k.box(C.steel, 2.1, .3, .3, { at: [0, 0, 0] }); for (const s of [-1, 1]) { const w = k.sub({ at: [s*.92, 0, 0], turn: [0, s*66, 0] }); w.wheel(C.slate, .84, {}, C.brass); w.ring(C.bright, .8, .05, { at: [0, 0, .32] }); for (let i = 0; i < 6; i++) w.ball(C.bright, .075, { at: [Math.cos(i*Math.PI/3)*.56, Math.sin(i*Math.PI/3)*.56, .4] }); }
  } },
  // Crate boards, a sheet of tread plate bent over them and a sandbag to hold it: somebody's way up.
  kicker: { from: [-34, 15], build(k) {
    const at = (x: number): number => -.62+1.36*(Math.max(0, x+1.4)/2.5)**1.7, rows = [-1.4, -.9, -.4, .1, .6, 1.1];
    for (const z of [-.56, .56]) for (let i = 0; i < 4; i++) { const y = -.74+i*.3; const from = rows.find(x => at(x) > y+.12) ?? 1.1; if (from < 1) k.box(i%2 ? C.wood : C.ply, 1.1-from, .27, .1, { at: [(1.1+from)/2, y+.1, z] }); }
    for (const x of [.2, 1.02]) for (const z of [-.6, .6]) k.box(C.mud, .15, at(x)+.8, .1, { at: [x, (at(x)-.8)/2, z*1.04] });
    k.box(C.slate, .1, 1.3, 1.1, { at: [1.08, -.14, 0] });
    for (let i = 0; i < 25; i++) { const a = -1.46+i*.108, b = a+.108, y0 = at(a), y1 = at(b), t = Math.atan2(y1-y0, .108); k.box(i > 21 ? (i%2 ? C.yellow : C.black) : C.steel, .122, .08, 1.34, { at: [(a+b)/2, (y0+y1)/2+.08, 0], turn: [0, 0, t*180/Math.PI] }); }
    for (const z of [-.6, .6]) for (const x of [-1.2, -.5, .3]) k.ball(C.brass, .05, { at: [x, at(x)+.14, z] });
    for (const [x, y, z, t] of [[1.34, -.62, .3, 8], [1.4, -.62, -.34, -10], [1.36, -.3, .02, 4]] as const) k.ball(C.cloth, .4, { at: [x, y, z], size: [.86, .48, .86], turn: [0, t, t] });
  } },
  // A plank half sawn, the blade standing in the cut and what came out of it.
  sawdust: { from: [-16, 14], build(k) {
    k.cut(C.bright, Array.from({ length: 40 }, (_, i) => { const a = i*Math.PI/20, r = i%2 === 0 ? 1.04 : .84; return [Math.cos(a+(i%2)*.12)*r, Math.sin(a+(i%2)*.12)*r] as const; }), .06, { at: [.14, .28, 0] }); k.rod(C.red, [.14, .28, .02], [.14, .28, .1], .42); k.rod(C.black, [.14, .28, .08], [.14, .28, .16], .13);
    k.box(C.wood, 2.5, .4, .56, { at: [0, -.6, .1] }); k.box(C.ply, 2.52, .1, .58, { at: [0, -.42, .1] });
    for (let i = 0; i < 90; i++) { const a = i*2.4, d = Math.sqrt((i+.5)/90), r = .1+((i*31)%7)*.012; k.ball(i%3 ? C.ply : C.orange, r, { at: [-.62+Math.cos(a)*d*.74, -.8+.52*(1-d)**1.1, .62+Math.sin(a)*d*.44], size: [1, .62, 1] }); }
  } },
  // The hanger off its plate on a pin nobody did up, and the nut gone.
  loose_trucks: { from: [18, -10], lean: -16, build(k) {
    k.box(C.bright, 1.3, .16, .8, { at: [-.1, .92, 0], turn: [0, 0, 6] }); for (const x of [-.56, .34]) for (const z of [-.24, .24]) k.ball(C.dark, .08, { at: [x, 1.02+x*.1, z] }); k.box(C.steel, .5, .34, .44, { at: [-.1, .7, 0], turn: [0, 0, 6] });
    k.rod(C.brass, [-.08, .72, 0], [.08, -.52, 0], .1); k.rod(C.red, [-.03, .46, 0], [-.01, .26, 0], .24, .27); k.rod(C.red, [.02, .02, 0], [.04, -.12, 0], .27, .22);
    k.truck(C.bright, { at: [.1, -.36, 0], turn: [0, 0, -24], size: .98 }, C.orange);
    const nut = k.sub({ at: [-.5, -1.12, .2], turn: [24, 20, 12] }); nut.rod(C.brass, [0, 0, -.1], [0, 0, .1], .22, .22, 6); nut.rod(C.black, [0, 0, -.11], [0, 0, .11], .1);
  } },
  // Two tails and no nose: it goes either way.
  twin_tail: { from: [-22, 16], build(k) {
    const w = .86, line = (x: number): number => .56*Math.max(0, (Math.abs(x)-.72)/.8)**1.5;
    for (let i = 0; i < 38; i++) { const a = -1.52+i*.08, b = a+.08, y0 = line(a), y1 = line(b), t = Math.atan2(y1-y0, .08), far = Math.abs((a+b)/2), short = far > 1.18 ? Math.sqrt(Math.max(.04, 1-((far-1.18)/.36)**2)) : 1;
      k.box(far > .8 ? C.red : C.grip, .1, .05, w*short, { at: [(a+b)/2, (y0+y1)/2+.06, 0], turn: [0, 0, t*180/Math.PI] }); k.box(C.ply, .1, .08, w*short+.02, { at: [(a+b)/2, (y0+y1)/2, 0], turn: [0, 0, t*180/Math.PI] }); }
    for (const s of [-1, 1]) { k.box(C.steel, .3, .16, .4, { at: [s*.6, -.14, 0] }); k.rod(C.bright, [s*.6, -.28, -.52], [s*.6, -.28, .52], .06); for (const z of [-.42, .42]) k.wheel(C.cream, .24, { at: [s*.6, -.3, z] }, C.red); for (const x of [.94, 1.1]) k.box(C.cream, .05, .03, w*.92, { at: [s*x, line(x)+.1, 0], turn: [0, 0, s*40] }); }
  } },
  pro_model: { lean: 78, build(k) {
    k.deck(C.red, 3, 1.04); k.box(C.yellow, .22, 1, .02, { at: [-.86, 0, .1] }); k.box(C.yellow, .22, 1, .02, { at: [.86, 0, .1] });
    k.star(C.white, .5, 5, { at: [.14, 0, .1], turn: [0, 0, -78] }); k.words('PRO', C.white, .84, .36, { at: [-.54, 0, .16], turn: [0, 0, 102] });
  } },
  // The names of those who are owed, struck out.
  crossed_ledger: { from: [24, -14], lean: -8, build(k) {
    k.box(C.mud, 1.76, 2.16, .1, { at: [0, 0, -.16] }); k.box(C.cream, 1.56, 1.98, .24); k.box(C.red, .24, 2.16, .42, { at: [-.86, 0, -.02] }); for (const y of [-.8, .8]) k.box(C.brass, .28, .14, .46, { at: [-.86, y, -.02] });
    for (const y of [.74, .46, .18, -.1, -.38, -.66]) k.box(C.dark, .62+.3*Math.abs(Math.sin(y*9)), .08, .02, { at: [-.06, y, .13] }); for (const t of [44, -44]) k.box(C.red, 1.94, .24, .05, { at: [.08, 0, .16], turn: [0, 0, t] });
  } },
  // Her sort of board from underneath: the paint slid off the middle of it down to the ply.
  worn_in_deck: { lean: 34, from: [10, -12], build(k) {
    k.under(C.sky, {}, 3, .96, C.cream);
    k.cut(C.ply, [[-.52, -.42], [.44, -.42], [.54, -.2], [.4, .06], [.56, .4], [-.36, .43], [-.56, .16], [-.42, -.12]], .02, { at: [0, 0, .06] });
    for (const [x, y, w] of [[-.08, .24, .7], [.06, .06, .8], [-.06, -.12, .74], [.06, -.28, .5]] as const) k.box(C.wood, w, .05, .03, { at: [x, y, .08] });
  } },
  two_tone_deck: { lean: -34, build(k) {
    k.deck(C.orange, 2.9, 1.04, {}, C.ply, [-1, 0]); k.deck(C.mint, 2.9, 1.04, {}, C.ply, [0, 1]); k.box(C.white, .09, 1.02, .05, { at: [0, 0, .06] });
    k.rod(C.mint, [-.66, 0, .04], [-.66, 0, .1], .24); k.rod(C.orange, [.66, 0, .04], [.66, 0, .1], .24);
  } },
  // A notch for everyone it has put down, cut to the pale wood.
  notched_deck: { from: [14, -10], lean: 12, build(k) {
    const at = [-.98, -.5, -.02, .46, .94], notch = (x: number, w: number, y: number) => [[x+w, .56], [x, y], [x-w, .56]] as const, rows = [...at].reverse();
    const line = (w: number, y: number, g: number) => [[-1.56-g, 0], [-1.4-g, -.38-g], [-1.04, -.56-g], [1.04, -.56-g], [1.4+g, -.38-g], [1.56+g, 0], [1.4+g, .38], [1.2, .56], ...rows.flatMap(x => notch(x, w, y)), [-1.2, .56], [-1.4-g, .38]] as const;
    k.cut(C.cream, line(.13, .0, .03), .1, { at: [0, 0, -.03] }); k.cut(0x9a72dc, line(.18, -.1, 0), .08, { at: [0, 0, .05] });
    for (const x of [-.9, .9]) { k.box(C.steel, .4, .24, .3, { at: [x, -.44, .16] }); k.rod(C.bright, [x, -.62, -.2], [x, -.62, .42], .07); k.wheel(C.yellow, .3, { at: [x, -.66, .3] }, C.dark); }
  } },
  hat_on_the_ground: { from: [0, 26], build(k) {
    k.rod(C.black, [0, -.96, 0], [0, .1, 0], .7, .84, 40); k.rod(C.red, [0, -.2, 0], [0, .02, 0], .83, .85, 40); k.ring(C.black, 1.08, .16, { at: [0, .14, 0], turn: [90, 0, 0], size: [1, 1, .6] }); k.rod(C.violet, [0, .1, 0], [0, .15, 0], .82, .82, 40);
    for (const [x, y, z, t] of [[-.34, .26, .2, -30], [.3, .3, .3, 24], [0, .44, -.1, 0], [.12, 1.06, .1, 40]] as const) k.coin(.3, { at: [x, y, z], turn: [-24, t, 0] });
  } },
  // The front of an Unbending, planks and hinges, and what broke on it.
  unbending_plate: { from: [24, -8], build(k) {
    for (const [i, top] of [.98, 1.06, 1.02, .94].entries()) { const x = -.78+i*.52; k.box(C.green, .48, top+1.08, .22, { at: [x, (top-1.08)/2, -.02*(i%2)], turn: [0, 0, (i-1.5)*.9] }); }
    for (const y of [.56, -.62]) {
      k.box(C.brass, 1.96, .2, .1, { at: [.02, y, .14] }); k.rod(C.brass, [-1.1, y-.24, .1], [-1.1, y+.24, .1], .13);
      for (const x of [-.78, -.26, .26, .78]) k.ball(C.bright, .075, { at: [x, y, .21] });
    }
    k.rod(C.red, [-1.5, .9, 1.0], [-.5, .28, .36], .085); k.cut(C.dark, [[0, .26], [.12, .06], [.42, .04], [.12, -.08], [.1, -.36], [-.05, -.1], [-.32, -.12], [-.1, .06]], .06, { at: [-.36, .16, .24], turn: [0, 0, 20] }); k.rod(C.red, [-.74, -.9, .5], [-.1, -1.24, .6], .08);
  } },
  bolt_cutters: { lean: -38, from: [16, -12], build(k) {
    for (const s of [-1, 1]) { k.wire(C.red, [[-1.6, s*.66, 0], [-.9, s*.48, 0], [-.1, s*.14, 0]], .15); k.rod(C.cream, [-1.74, s*.7, 0], [-1.2, s*.57, 0], .2); k.cut(C.bright, [[-.2, s*.02], [.2, s*.4], [.72, s*.52], [1.24, s*.34], [.86, s*.18], [.4, s*.04]], .24); k.rod(C.honed, [.44, s*.06, .1], [1.2, s*.32, .1], .05); }
    k.rod(C.brass, [0, .12, -.16], [0, .12, .2], .15); k.rod(C.brass, [0, -.12, -.16], [0, -.12, .2], .15); k.ring(C.steel, .34, .11, { at: [1.3, 0, 0], size: [1, .74, 1], turn: [0, 0, 24] }, 300);
  } },
  // Black coffee, a screwdriver in it, and a candle that has nearly had its night.
  all_nighter: { from: [-12, 18], build(k) {
    k.rod(C.cream, [-.1, -.96, 0], [-.1, .4, 0], .64, .7, 40); k.ring(C.blue, .7, .06, { at: [-.1, .42, 0], turn: [90, 0, 0] }); k.rod(C.black, [-.1, .34, 0], [-.1, .38, 0], .64, .64, 40); k.ring(C.cream, .4, .11, { at: [-.84, -.28, .1], turn: [0, -20, 0] });
    for (const [x, y, r] of [[-.4, -.7, .14], [.18, -.06, .1]] as const) k.ball(C.dark, r, { at: [x, y, .58], size: [1.3, .8, .3] });
    k.rod(C.bright, [.1, 0, -.1], [.3, .92, -.2], .06); k.rod(C.red, [.3, .9, -.2], [.46, 1.6, -.28], .15, .18);
    k.rod(C.steel, [.92, -.98, .44], [.92, -.9, .44], .46, .5, 32); k.rod(C.cream, [.92, -.92, .44], [.92, -.4, .44], .24, .2); k.ball(C.cream, .13, { at: [1.1, -.6, .56], size: [.7, 1.6, .7] }); k.ball(C.cream, .24, { at: [.86, -.88, .56], size: [1.2, .4, 1] });
    k.rod(C.black, [.92, -.42, .44], [.92, -.3, .44], .02); k.ball(glow(0xffb04a), .13, { at: [.92, -.1, .44], size: [.8, 1.7, .8] }); k.ball(glow(0xfff2c4), .07, { at: [.92, -.14, .56], size: [.8, 1.6, .6] });
  } },
  // The undercity's three: a tin of Brother Many's, Lost Property itself, and what the Inspector would not lend anybody.
  can_of_worms: { from: [-10, 16], build(k) {
    k.rod(C.bright, [0, -1.2, 0], [0, .1, 0], .74, .74, 44); for (const y of [-1.18, .08]) k.ring(C.bright, .74, .06, { at: [0, y, 0], turn: [90, 0, 0] }); k.rod(C.black, [0, .08, 0], [0, .13, 0], .7, .7, 44); k.rod(C.red, [0, -1, 0], [0, -.12, 0], .755, .755, 44); k.words('WORMS', C.cream, 1.16, .44, { at: [0, -.56, .77] });
    k.sub({ at: [-.72, .16, -.3], turn: [0, 0, 64] }).rod(C.bright, [.6, -.03, 0], [.6, .03, 0], .68, .68, 40);
    // Banded like the hand that wants out of Brother Many: pale rings on raw flesh, blunt at the head.
    const worm = (pts: readonly At[], r: number) => {
      const line = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), false, 'catmullrom', .5), n = Math.round(line.getLength()/(r*.55));
      for (let i = 0; i <= n; i++) { const t = i/n, at = line.getPointAt(t), to = line.getTangentAt(t), thin = t > .82 ? 1-.75*((t-.82)/.18)**2 : 1; k.ball(i%3 === 0 ? 0xd9b49c : 0xb5606a, r*thin*(i%3 === 0 ? 1.06 : 1), { at: [at.x, at.y, at.z], size: [1, .62, 1] }).quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), to); }
    };
    worm([[0, -.2, 0], [.04, .5, .1], [-.24, .9, .16], [.06, 1.44, .2]], .18); worm([[.3, -.2, .1], [.46, .44, .2], [.96, .54, .3], [1.14, .06, .4], [1.2, -.5, .44]], .17); worm([[-.3, -.2, .2], [-.4, .36, .4], [-.7, .28, .66], [-.8, -.44, .8]], .16); worm([[.2, -.1, -.2], [.5, .7, -.1], [.84, 1, 0], [.7, 1.5, .1]], .14);
  } },
  finders_keepers: { from: [-22, 10], build(k) {
    const teal = 0x2f9aa0; k.box(teal, 2, .9, 1.1, { at: [0, -.24, 0] }); k.sub({ at: [0, .36, -.5], turn: [-34, 0, 0] }).box(teal, 2, .5, 1.1, { at: [0, .24, .5] }); k.box(C.black, 1.8, .3, .9, { at: [0, .24, .02] });
    for (const x of [-.74, .74]) k.box(C.brass, .2, .94, 1.14, { at: [x, -.24, 0] });
    for (let i = 0; i < 8; i++) { const x = -.84+i*.24; k.ball(C.white, .12, { at: [x, .26, .54] }); k.ball(C.white, .11, { at: [x, .66, .5] }); }
    k.cut(C.pink, [[-.26, 0], [.26, 0], [.24, -.6], [0, -.78], [-.24, -.6]], .1, { at: [.1, .2, .68], turn: [-8, 0, 0] }); k.box(C.cream, .5, .7, .04, { at: [.08, -.3, .8], turn: [-8, 0, 14] }); k.ring(C.red, .14, .035, { at: [.08, -.24, .84], turn: [-8, 0, 14] });
    for (const [x, z] of [[-.8, .4], [.8, .4], [-.5, -.4], [.5, -.4]] as const) { k.rod(C.skin, [x, -.68, z], [x*1.16, -1.16, z], .14); k.ball(C.skin, .2, { at: [x*1.2, -1.18, z+.12], size: [1, .6, 1.5] }); }
  } },
  stamp_of_approval: { from: [-16, 14], build(k) {
    k.sub({ at: [-.06, .3, .1], turn: [0, 0, -14] }).rod(C.wood, [0, 0, 0], [0, .8, 0], .16, .22); const s = k.sub({ at: [-.06, .3, .1], turn: [0, 0, -14] }); s.ball(C.wood, .36, { at: [0, .92, 0] }); s.box(C.wood, 1.3, .3, .8, { at: [0, -.06, 0] }); s.box(C.red, 1.24, .16, .76, { at: [0, -.28, 0] });
    k.box(C.cream, 2.4, .08, 1.5, { at: [.1, -1, .1] }); k.words('FREE', C.red, 1.5, .8, { at: [.5, -.95, .36], turn: [-90, 0, 8] }); k.ring(C.red, .1, .001, { at: [.5, -.94, .3] });
  } },
  // Off a judges' table: number cards on rings, and a bolt through the rings, so that none of them turns back.
  jammed_scoreboard: { from: [-20, 10], lean: -4, build(k) {
    k.box(C.dark, 2.5, .16, 1.0, { at: [0, -1.12, 0] }); for (const s of [-1, 1]) k.rod(C.steel, [s*1.16, -1.1, -.3], [s*1.16, .74, -.16], .07); k.box(C.steel, 2.4, 1.66, .07, { at: [0, -.24, -.2] });
    for (const [x, n, t] of [[-.57, '1', 0], [.57, '4', 3]] as const) {
      k.box(C.cream, 1.0, 1.44, .05, { at: [x+.03, -.3, -.08] }); const c = k.sub({ at: [x, -.26, .02], turn: [-3, 0, t] }); c.box(C.black, 1.02, 1.46, .07); c.words(n, C.white, .92, 1.24, { at: [0, -.04, .045] }); c.box(C.dark, 1.02, .03, .02, { at: [0, 0, .05] });
      for (const s of [-.3, .3]) k.ring(C.bright, .2, .04, { at: [x+s, .54, -.04], turn: [0, 90, 0] });
    }
    const bolt = k.sub({ at: [.04, .64, .02], turn: [0, 0, 5] }); bolt.rod(C.orange, [-1.36, 0, 0], [1.34, 0, 0], .095); for (let i = 0; i < 9; i++) bolt.ring(C.mud, .095, .022, { at: [.72+i*.075, 0, 0], turn: [0, 90, 0] }); bolt.rod(C.orange, [-1.56, 0, 0], [-1.34, 0, 0], .24, .24, 6); bolt.rod(C.orange, [1.0, 0, 0], [1.18, 0, 0], .22, .22, 6);
  } },
  // The back of a board, and what it drags along by the feet.
  tow_rope: { from: [-24, 7], build(k) {
    const rope = 0xf09a2e, hide = 0x4b3f45, gum = 0xd8b98a;
    k.box(C.red, 1.3, .13, .9, { at: [-.7, .98, 0] }); k.box(C.red, .62, .13, .9, { at: [.16, 1.1, 0], turn: [0, 0, 26] }); k.box(C.steel, .4, .2, .46, { at: [-.6, .82, 0] }); k.rod(C.steel, [-.6, .6, -.58], [-.6, .6, .58], .07); for (const z of [-.46, .46]) k.wheel(C.cream, .36, { at: [-.6, .6, z] }, C.orange);
    for (const [z, up, lean] of [[-.44, .05, -14], [.42, 0, 8]] as const) {
      const b = k.sub({ at: [-.18, -.72+up, z], turn: [0, 0, lean] });
      b.rod(hide, [0, 0, 0], [.7, .02, 0], .34, .37); b.ball(hide, .35, { at: [0, 0, 0] }); b.rod(hide, [-.02, 0, 0], [-.04, .84, 0], .34, .3); b.ball(hide, .33, { at: [-.04, .9, 0] });
      b.box(gum, .12, 1.62, .62, { at: [-.36, .4, 0] }); b.box(gum, .2, .4, .62, { at: [-.46, -.16, 0] }); for (const y of [.34, .54, .74]) b.box(C.cream, .07, .07, .44, { at: [.28, y, 0] });
      b.rod(C.cloth, [.66, .02, 0], [1.42, .06, 0], .43, .5); b.ring(C.cream, .42, .05, { at: [.68, .02, 0], turn: [0, 90, 0] });
    }
    for (const x of [.1, .28, .46]) k.wire(rope, [[x, -.24, 0], [x+.02, -.32, .66], [x, -.7, .9], [x-.02, -1.12, .6], [x, -1.16, 0], [x, -1.12, -.6], [x, -.7, -.9], [x, -.3, -.66]], .1, true);
    k.wire(rope, [[.28, -.3, .8], [.34, .1, .92], [-.02, .42, .84], [-.4, .5, .6], [-.6, .6, .2]], .11); k.ball(rope, .2, { at: [.28, -.34, .84] }); k.ring(rope, .15, .1, { at: [-.6, .6, .2], turn: [0, 20, 0] });
  } },
  // Two old skate magazines round nobody's shins, and what has been at them.
  magazine_shin_guards: { from: [-16, 10], build(k) {
    for (const [x, turn, tilt, cover, band, title] of [[-.6, -16, 6, C.yellow, C.red, 'OLLIE'], [.62, 12, -4, 0x5fb7c9, C.pink, 'CURB']] as const) {
      const g = k.sub({ at: [x, 0, 0], turn: [0, turn, tilt] }), half = (r: number, tall: number, of = 200) => new T.CylinderGeometry(r*1.08, r*.8, tall, 48, 1, true, -of*Math.PI/360, of*Math.PI/180);
      for (const r of [.56, .52, .48]) g.put(half(r, 2.3+(.56-r)*1.4), C.cream); g.put(half(.6, 2.26), cover);
      g.box(band, .86, .4, .07, { at: [0, .86, .63] }); g.words(title, C.white, .78, .36, { at: [0, .86, .69] });
      // A board on the cover, from below.
      g.under(band, { at: [0, -.2, .57], turn: [-4, 0, 52], size: .34 }, 2.9, .92, C.cream, C.black);
      // Silver tape, twice round.
      for (const [y, r, lean] of [[.44, .655, 6], [-.8, .56, -5]] as const) { g.put(new T.CylinderGeometry(r, r*.94, .26, 48, 1, true), C.bright, { at: [0, y, 0], turn: [0, 0, lean] }); g.box(C.steel, .2, .29, .05, { at: [-.34, y-.03, r-.12], turn: [0, -34, lean] }); }
    }
    // Bitten through at the edge, down to the pages.
    for (const [x, y, r] of [[1.06, .06, .15], [1.02, -.14, .17], [1.02, -.36, .14]] as const) k.ball(C.cream, r, { at: [x, y, .4] });
  } },
  // Far too big, and nobody in it: three have had it before her, by the label in its collar.
  hand_me_downs: { from: [-8, 6], build(k) {
    const denim = 0x4a6aa8, inside = 0x2c3d63;
    k.wire(C.steel, [[0, 1.12, -.04], [0, 1.34, -.04], [.14, 1.46, -.04], [.24, 1.34, -.04]], .04);
    k.cut(inside, [[-.72, .86], [-.3, 1.04], [.3, 1.04], [.72, .86], [.86, -1.2], [-.86, -1.2]], .06, { at: [0, 0, -.24] });
    for (const s of [-1, 1]) {
      const at = (pts: readonly (readonly [number, number])[]) => pts.map(([x, y]) => [x*s, y] as const);
      k.rod(denim, [s*.74, .7, -.06], [s*1.12, -.2, .02], .29, .25); k.rod(denim, [s*1.12, -.2, .02], [s*1.2, -1.02, .1], .25, .23); k.ball(denim, .25, { at: [s*1.12, -.2, .02] }); k.rod(C.cream, [s*1.2, -1.02, .1], [s*1.215, -1.2, .12], .25, .25);
      k.cut(denim, at([[.3, 1.04], [.78, .86], [.94, -1.2], [.34, -1.2], [.2, .3]]), .12, { at: [0, 0, .06], turn: [0, s*-10, 0] }); k.box(denim, .66, .16, .16, { at: [s*.62, -1.16, .12] });
      k.cut(C.cream, at([[.22, 1.1], [.36, 1.1], [.62, .72], [.32, .56], [.18, .82]]), .06, { at: [0, 0, .2] });
      k.box(denim, .38, .4, .06, { at: [s*.58, .22, .22] }); k.box(C.orange, .4, .04, .03, { at: [s*.58, .3, .25] }); for (const y of [.06, -.3, -.66, -1.0]) k.ball(C.brass, .05, { at: [s*.32, y, .18] });
    }
    k.box(C.orange, .3, .3, .05, { at: [-1.13, -.28, .27], turn: [0, 0, 14] }); k.box(C.red, .34, .3, .04, { at: [.62, -.72, .2], turn: [0, 0, -9] });
    k.box(C.white, .54, .42, .04, { at: [0, .74, -.16] }); for (const y of [.86, .75, .64]) { k.box(C.dark, .36, .05, .02, { at: [0, y, -.13] }); k.box(C.red, .46, .025, .02, { at: [0, y, -.115], turn: [0, 0, 5] }); }
  } },
};

/** A hopper: a square mouth narrowing down. */
function cone(top: number, low: number, tall: number) { return new T.CylinderGeometry(top, low, tall, 4); }
/** A lightning bolt's outline, `h` half its height. */
function bolt(h: number): readonly (readonly [number, number])[] { return ([[.12, 1], [-.5, -.08], [-.06, -.08], [-.2, -1], [.5, .2], [.06, .2], [.4, 1]] as const).map(([x, y]) => [x*h*.8, y*h] as const); }
