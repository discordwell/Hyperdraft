import * as T from 'three';
import type { PartKey } from '../../content/keys.ts';
import { C, glow, type PartShot } from './partkit.ts';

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
  gods_wheels: { from: [-20, 10], build(k) {
    k.wheel(C.black, .62, { at: [-.5, -.1, .1] }, glow(C.violet)); k.wheel(C.black, .62, { at: [.56, .2, -.4] }, glow(C.violet));
    k.ring(glow(0xd9b3ff), .64, .045, { at: [-.5, -.1, .32] }); k.ring(glow(0xd9b3ff), .64, .045, { at: [.56, .2, -.18] });
  } },
  cracked_deck: { lean: 24, build(k) {
    k.deck(C.grip, 2.8, .92); k.wire(glow(0xe6b8ff), [[-1.1, .12, .3], [-.7, -.1, .1], [-.4, .16, .08], [0, -.14, .08], [.36, .12, .08], [.72, -.1, .1], [1.12, .06, .3]], .05);
    k.wire(glow(0xe6b8ff), [[-.4, .16, .08], [-.24, .42, .1]], .036); k.wire(glow(0xe6b8ff), [[.36, .12, .08], [.5, .42, .1]], .036);
  } },
  // A leather cup with a riveted steel cap, two straps to hold it, and wire off the field wound round.
  wire_pads: { from: [-26, 6], build(k) {
    for (const y of [-.5, .46]) { k.box(C.mud, 2.5, .3, .1, { at: [0, y, -.16], turn: [0, 0, y*8] }); k.box(C.brass, .34, .42, .12, { at: [1.02, y+.06, -.1] }); k.box(C.black, .16, .24, .14, { at: [1.02, y+.06, -.08] }); }
    k.ball(C.orange, .96, { size: [.92, 1.2, .5] }); k.ball(C.cream, .66, { size: [.98, 1.2, .56], at: [0, .02, .24] }); k.box(C.dark, .1, 1.3, .1, { at: [0, .02, .58] });
    for (const [x, y] of [[-.5, .5], [.5, .5], [-.54, -.46], [.54, -.46]] as const) k.ball(C.brass, .1, { at: [x, y, .4] });
    for (const [y, t] of [[-.3, .2], [.2, -.24], [.62, .16]] as const) {
      k.wire(C.dark, [[-1.0, y-t, .06], [-.6, y-t*.5, .5], [0, y, .74], [.6, y+t*.5, .5], [1.0, y+t, .06]], .042);
      for (const x of [-.72, -.24, .26, .74]) { const b = k.sub({ at: [x, y+t*x*.8, .76-x*x*.6], turn: [0, x*50, 20] }); for (const a of [38, -38]) b.rod(C.steel, [-Math.cos(a/57.3)*.2, -Math.sin(a/57.3)*.2, 0], [Math.cos(a/57.3)*.2, Math.sin(a/57.3)*.2, 0], .03, .012, 6); }
    }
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
    k.wheel(C.blue, .84, {}, C.black); k.cut(glow(0xfff2b0), Array.from({ length: 34 }, (_, i) => { const t = i/33, a = (t < .5 ? 60+t*2*240 : 300-(t-.5)*2*240)*Math.PI/180, r = t < .5 ? .42 : .34, off = t < .5 ? 0 : .16; return [Math.cos(a)*r+off, Math.sin(a)*r] as const; }), .04, { at: [0, 0, .44] });
    k.star(glow(C.white), .11, 5, { at: [.42, .36, .4] }); k.star(glow(C.white), .08, 5, { at: [.5, -.3, .4] });
  } },
  // A bronze race knocked round a marble too big for it: a green glass eye where the balls should run.
  marble_bearings: { from: [-26, 14], build(k) {
    k.ring(C.brass, .94, .2, { at: [0, 0, -.02] }); k.ring(C.dark, .94, .17, { at: [0, 0, -.2] });
    for (let i = 0; i < 10; i++) k.ball(C.steel, .09, { at: [Math.cos(i*Math.PI/5)*.96, Math.sin(i*Math.PI/5)*.96, .17] });
    k.ball(0x5fc7a6, .72, { at: [0, 0, .14] }); k.ball(glow(0xeafff6), .1, { at: [-.3, .34, .7], size: [1.3, .7, .3], turn: [0, 0, 34] });
    for (const [a, r] of [[0, .3], [120, .3], [240, .3]] as const) k.put(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({ length: 12 }, (_, i) => { const t = i/11, q = (a+t*150)*Math.PI/180, d = .06+t*(.62), z = Math.sqrt(Math.max(0, .73*.73-d*d)); return new T.Vector3(Math.cos(q)*d, Math.sin(q)*d, z+.14); })), 40, .055*(r+.6), 8), C.cream);
  } },
  patchwork_deck: { lean: 28, build(k) {
    const colours = [C.red, C.blue, C.green, C.pink, C.orange];
    colours.forEach((c, i) => k.deck(c, 2.9, .98, {}, C.ply, [-1+i*.4, -1+(i+1)*.4]));
    for (let i = 1; i < 5; i++) for (const y of [-.32, -.1, .12, .34]) k.box(C.cream, .2, .04, .03, { at: [(-1+i*.4)*1.45, y, i === 1 || i === 4 ? .1 : .08] });
  } },
  trench_wheels: { from: [-34, 10], build(k) {
    k.wheel(C.mud, .74, {}, C.steel); for (let i = 0; i < 12; i++) k.box(C.dark, .2, .16, .74, { at: [Math.cos(i*Math.PI/6)*.78, Math.sin(i*Math.PI/6)*.78, 0], turn: [0, 0, i*30] });
  } },
  flat_bar: { from: [-30, 16], build(k) {
    k.box(C.steel, 2.7, .2, .2, { at: [0, .3, 0] }); for (const x of [-.92, .92]) { k.box(C.dark, .15, .8, .15, { at: [x, -.18, 0] }); k.box(C.dark, .24, .1, .84, { at: [x, -.6, 0] }); }
  } },
  razor_tail: { lean: 32, build(k) {
    k.deck(C.grip, 2.9, .94, {}, C.ply, [-1, .28]);
    k.cut(C.steel, [[.4, -.5], [1.16, -.5], [1.5, -.36], [1.5, .36], [1.16, .5], [.4, .5]], .05, { at: [0, 0, .04] }, [[[.62, -.07], [1.2, -.07], [1.2, .07], [.62, .07]]]);
    k.box(C.white, .07, .84, .07, { at: [1.5, 0, .04] });
  } },
  // An iron box in riveted straps, its lid sprung a hand's breadth on the coin in it.
  strongbox: { from: [-28, 16], build(k) {
    k.box(C.slate, 1.7, .94, 1.1, { at: [0, -.32, 0] }); k.box(glow(0xffc65a), 1.5, .22, .9, { at: [0, .16, 0] });
    const lid = k.sub({ at: [0, .22, -.52], turn: [-20, 0, 0] }); lid.box(C.slate, 1.74, .3, 1.14, { at: [0, .17, .54] });
    for (const x of [-.56, .56]) { k.box(C.brass, .2, .98, 1.16, { at: [x, -.32, 0] }); lid.box(C.brass, .2, .34, 1.2, { at: [x, .17, .54] }); for (const y of [-.62, -.3, -.02]) k.ball(C.steel, .055, { at: [x, y, .6] }); }
    for (const [x, y, z, t] of [[-.3, .2, .3, -70], [.02, .24, .36, -58], [.32, .2, .3, -76], [.14, .22, .02, -80], [-.18, .24, 0, -66]] as const) k.coin(.2, { at: [x, y, z], turn: [t, x*30, 0] });
    k.rod(C.dark, [0, -.3, .54], [0, -.3, .64], .27); k.rod(C.brass, [0, -.3, .62], [0, -.3, .7], .2); k.rod(C.black, [0, -.3, .69], [0, -.3, .73], .07); for (const t of [20, 80, 140]) k.box(C.steel, .62, .06, .05, { at: [0, -.3, .7], turn: [0, 0, t] });
    k.coin(.24, { at: [.92, -.72, .66], turn: [-64, 0, 0] }); k.coin(.22, { at: [-.98, -.76, .5], turn: [-78, 20, 0] });
  } },
  wood_chipper: { from: [-24, 14], build(k) {
    k.box(C.orange, 1, .72, .8, { at: [0, -.24, 0] }); k.put(cone(.62, .34, .56), C.orange, { at: [.1, .4, 0], turn: [0, 45, 0] }); k.box(C.black, .8, .02, .8, { at: [.1, .69, 0], turn: [0, 45, 0], size: [.86, 1, .86] });
    k.deck(C.pink, 1.5, .46, { at: [.24, .98, 0], turn: [0, 24, 74] }, C.ply, [-.4, 1]); k.wheel(C.black, .24, { at: [-.3, -.66, .42] }); k.wheel(C.black, .24, { at: [.32, -.66, .42] });
    k.rod(C.dark, [-.46, -.1, 0], [-.98, .2, 0], .17, .13); for (const [x, y, t] of [[-1.16, .36, 20], [-1.34, .16, 60], [-1.4, .48, -30], [-1.2, .62, 10]] as const) k.box(C.ply, .2, .07, .1, { at: [x, y, 0], turn: [0, 0, t] });
  } },
  provosts_whistle: { from: [-18, 8], lean: 14, build(k) {
    k.rod(C.brass, [0, 0, -.3], [0, 0, .3], .56, .56, 44); k.box(C.brass, 1.12, .34, .6, { at: [.66, .39, 0] }); k.box(C.black, .2, .2, .62, { at: [.34, .5, 0], turn: [0, 0, 34] }); k.ball(C.red, .17, { at: [.02, .06, .34] }); k.rod(C.black, [0, 0, .29], [0, 0, .31], .34, .34, 40);
    k.ring(C.steel, .16, .045, { at: [-.6, .24, 0] }); k.wire(C.red, [[-.66, .36, 0], [-.86, .84, .06], [-.3, 1.1, .1], [.2, .92, .04], [.62, 1.12, 0]], .055);
  } },
  shopping_cart: { from: [-24, 14], build(k) {
    const w = .4, top = .54, low = -.2, wire = .034;
    for (const z of [-w, w]) { for (let i = 0; i <= 5; i++) { const t = i/5; k.rod(C.steel, [-.74+t*1.5, top, z], [-.5+t*1.1, low, z*.8], wire); } for (const t of [0, .5, 1]) k.rod(C.steel, [-.74+.24*t, top+(low-top)*t, z*(1-.2*t)], [.76-.16*t, top+(low-top)*t, z*(1-.2*t)], wire*1.2); }
    for (const x of [-.74, .76]) for (let i = 0; i <= 3; i++) { const z = -w+i*w*2/3; k.rod(C.steel, [x, top, z], [x < 0 ? -.5 : .6, low, z*.8], wire); }
    k.rod(C.red, [-.98, .78, -w], [-.98, .78, w], .075); for (const z of [-w, w]) { k.rod(C.steel, [-.98, .78, z], [-.74, top, z], .05); k.rod(C.steel, [-.5, low, z*.8], [-.62, -.52, z*.8], .05); k.rod(C.steel, [-.62, -.52, z*.8], [.66, -.52, z*.8], .05); for (const x of [-.52, .58]) k.wheel(C.black, .16, { at: [x, -.7, z*.8] }); }
    for (const [x, c, t] of [[-.3, C.pink, 8], [.02, C.blue, -4], [.34, C.green, 12]] as const) k.box(c, .3, .62, .05, { at: [x, .44, .02], turn: [0, 20, t] });
  } },
  bail_money: { from: [-14, 10], build(k) {
    for (let i = 0; i < 3; i++) k.box(i === 1 ? C.mint : C.green, 1.5, .1, .78, { at: [0, -.52+i*.12, 0], turn: [0, i*5-5, 0] }); k.box(C.cream, .34, .4, .82, { at: [0, -.42, 0] }); k.words('75', C.black, .3, .26, { at: [0, -.42, .42] });
    k.ring(C.steel, .34, .085, { at: [-.56, .3, .1] }); k.ring(C.steel, .34, .085, { at: [.62, .42, .1], turn: [0, 0, 70] }, 255); for (const [x, y, t] of [[-.12, .3, 0], [.03, .33, 60], [.18, .37, 0]] as const) k.ring(C.dark, .1, .035, { at: [x, y, .1], turn: [t, 0, 0] });
  } },
  stencil: { from: [-16, 8], build(k) {
    const s = k.sub({ at: [-.16, .02, 0], turn: [0, 0, 6] });
    s.cut(C.ply, [[-.72, -.86], [.72, -.86], [.72, .86], [-.72, .86]], .04, {}, [bolt(.72)]); s.box(glow(0xff2f7e), 1.3, 1.6, .01, { at: [0, 0, -.05] });
    k.rod(C.red, [.74, -.82, .4], [.74, .1, .4], .27); k.rod(C.steel, [.74, .1, .4], [.74, .2, .4], .27, .12); k.rod(C.cream, [.74, .2, .4], [.74, .36, .4], .09); k.box(C.cream, .02, .4, .3, { at: [.74, -.34, .67] });
  } },
  locals_only: { from: [-14, 6], lean: -4, build(k) {
    k.box(C.wood, .2, 2.3, .16, { at: [0, -.5, -.1] }); for (const [y, t] of [[.42, 3], [-.16, -3]] as const) k.box(C.ply, 2.2, .52, .12, { at: [0, y, .05], turn: [0, 0, t] });
    k.words('LOCALS', C.black, 2, .46, { at: [0, .42, .125], turn: [0, 0, 3] }); k.words('ONLY', C.black, 1.5, .46, { at: [0, -.16, .125], turn: [0, 0, -3] });
  } },
  long_ride_home: { build(k) {
    k.cut(glow(C.orange), Array.from({ length: 40 }, (_, i) => { const a = i/39*Math.PI; return [Math.cos(a)*.86, Math.sin(a)*.86] as const; }), .05, { at: [0, .05, -.1] });
    for (const y of [.2, .42]) k.box(0x6a3585, 1.9, .05, .02, { at: [0, y, -.03] });
    k.cut(C.black, [[-.14, .05], [.14, .05], [1.05, -1.1], [-1.05, -1.1]], .08); for (const [y, h, w] of [[-.08, .14, .05], [-.36, .22, .08], [-.78, .34, .13]] as const) k.box(C.yellow, w, h, .06, { at: [0, y, .04] });
    k.box(C.green, 1.5, .1, .06, { at: [-1.0, .03, -.02] }); k.box(C.green, 1.5, .1, .06, { at: [1.0, .03, -.02] });
  } },
  cargo_shorts: { from: [-10, 6], build(k) {
    const khaki = 0xb8a565, seam = 0x7d6d3a;
    k.cut(khaki, [[-.84, .8], [.84, .8], [1.12, -.84], [.2, -.94], [0, -.02], [-.2, -.94], [-1.12, -.84]], .3); k.box(seam, 1.74, .2, .36, { at: [0, .74, 0] }); k.box(C.brass, .24, .2, .06, { at: [0, .74, .2] });
    for (const s of [-1, 1]) { k.box(khaki, .62, .56, .16, { at: [s*.64, -.4, .22], turn: [0, 0, s*7] }); k.box(seam, .66, .18, .2, { at: [s*.62, -.16, .22], turn: [0, 0, s*7] }); k.ball(C.cream, .05, { at: [s*.62, -.2, .34] }); }
    k.box(C.cream, .3, .42, .03, { at: [.66, .12, .2], turn: [0, 0, 14] }); k.box(C.pink, .3, .42, .03, { at: [.5, .1, .16], turn: [0, 0, -4] });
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
  cleaver: { from: [-14, 8], lean: 36, build(k) {
    k.cut(C.steel, [[-.96, -.42], [.62, -.46], [.7, .4], [-.96, .46]], .09, {}, [[[-.82, .22], [-.68, .22], [-.68, .34], [-.82, .34]]]); k.box(C.white, 1.56, .07, .11, { at: [-.17, -.42, 0], turn: [0, 0, -1.5] });
    k.rod(C.red, [.7, .1, 0], [1.72, .16, 0], .15, .18); for (const x of [.96, 1.3, 1.58]) k.ball(C.brass, .055, { at: [x, .13, .17] }); k.box(C.dark, .14, .34, .16, { at: [.72, .1, 0] });
  } },
  // A board stood up like a saint, and behind its nose the halo: tape cut in a ring, gilt rays wired on.
  grip_tape_halo: { from: [-14, 4], build(k) {
    k.deck(0xd98a9f, 2.8, .92, { at: [0, -.36, .1], turn: [0, 0, 90] }, C.ply); k.cut(C.grip, [[-.26, 0], [.26, 0], [.26, -.62], [.3, -.98], [.16, -1.12], [-.26, -1.06]], .02, { at: [0, 0, .17] });
    k.rod(C.wood, [0, .44, .16], [0, .44, .21], .24, .24, 32); for (const [x, y, t] of [[0, .44, 0], [0, .44, 90]] as const) k.box(C.dark, .34, .07, .05, { at: [x, y, .23], turn: [0, 0, t] });
    for (const x of [-.13, .13]) for (const y of [-1.02, -.82]) k.ball(C.steel, .05, { at: [x, y, .2] });
    k.rod(C.brass, [0, .5, -.34], [0, .5, -.26], .92, .92, 48); k.ring(glow(0xffd98a), .9, .045, { at: [0, .5, -.2] }); k.ring(C.black, .7, .09, { at: [0, .5, -.24], size: [1, 1, .4] });
    for (let i = 0; i < 16; i++) { const a = (i*22.5+11.25)*Math.PI/180, far = i%2 === 0 ? 1.46 : 1.22; if (Math.sin(a) < -.75) continue; k.cut(C.brass, [[-.1, .92], [.1, .92], [0, far]], .06, { at: [0, .5, -.27], turn: [0, 0, a*180/Math.PI-90] }); }
  } },
  thin_soles: { from: [-18, 10], lean: -14, build(k) {
    const sole = (s: number) => [[-.36, -1.2], [.3, -1.2], [.4, -.6], [.26, -.1], [.46, .5], [.34, 1.1], [0, 1.3], [-.36, 1.1], [-.5, .5], [-.34, -.1], [-.46, -.6]].map(([x, y]) => [x!*s, y!] as const);
    for (const s of [-1, 1]) { const f = k.sub({ at: [s*.6, 0, s*.16], turn: [0, 0, -s*10] }); f.cut(0xe9b872, sole(s), .05); f.cut(C.skin, Array.from({ length: 22 }, (_, i) => { const a = i/22*Math.PI*2; return [Math.cos(a)*.17-.02*s, Math.sin(a)*.21+.62] as const; }), .03, { at: [0, 0, .05] }); f.ring(C.mud, .19, .03, { at: [-.02*s, .62, .07], size: [1, 1.22, 1] }); for (const y of [-.9, -.7, -.5]) f.box(C.mud, .46, .06, .04, { at: [-.05*s, y, .04] }); }
  } },
  // The tape ridden off down to the ply, and one end of it let go and curling.
  bald_grip_tape: { lean: 20, from: [6, 8], build(k) {
    k.deck(C.grip, 3, 1.1);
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
  pit_pass: { from: [-14, 6], lean: -8, build(k) {
    k.wire(C.pink, [[-.42, .74, 0], [-.7, 1.3, -.1], [0, 1.62, -.16], [.7, 1.3, -.1], [.42, .74, 0]], .06); k.box(C.steel, .34, .2, .1, { at: [0, .74, 0] });
    k.box(C.yellow, 1.5, 1.9, .07, { at: [0, -.34, 0] }); k.box(C.black, 1.5, .5, .08, { at: [0, .24, .005] }); k.words('PIT', C.yellow, 1.3, .46, { at: [0, .25, .05] }); k.words('PASS', C.black, 1.36, .52, { at: [0, -.24, .05] });
    for (let i = 0; i < 9; i++) k.box(C.black, i%3 === 0 ? .1 : .05, .36, .02, { at: [-.5+i*.125, -.86, .045] });
  } },
  swellbow: { from: [-8, 6], lean: 10, build(k) {
    k.rod(C.skin, [-1.2, .86, 0], [.34, -.3, 0], .27, .22); k.rod(C.skin, [.34, -.3, 0], [.86, 1.02, 0], .25, .19); k.ball(C.skin, .24, { at: [.92, 1.14, 0] }); for (const x of [.76, .92, 1.08]) k.rod(C.skin, [x, 1.2, .06], [x+.03, 1.44, .08], .075);
    k.ball(0xe0405a, .54, { at: [.36, -.52, .06] }); k.ball(0xf27a8c, .2, { at: [.2, -.36, .44] }); k.box(C.cream, .62, .2, .08, { at: [.4, -.62, .58], turn: [0, 0, 28] }); k.box(C.cream, .62, .2, .08, { at: [.4, -.62, .6], turn: [0, 0, -40] });
    for (const [x, y, t] of [[-.36, -.9, 40], [.36, -1.26, 90], [1.06, -.9, -40]] as const) k.box(C.yellow, .3, .08, .06, { at: [x, y, .1], turn: [0, 0, t] });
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
    k.box(C.dark, 2.1, .36, .36, { at: [0, 0, 0] }); for (const s of [-1, 1]) { k.wheel(C.slate, .8, { at: [s*.92, 0, 0], turn: [0, s*66, 0] }, C.brass); }
    k.words('10', C.cream, .4, .3, { at: [.12, .02, .24] }, C.dark);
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
  sawdust: { from: [-10, 8], build(k) {
    k.cut(C.steel, Array.from({ length: 40 }, (_, i) => { const a = i*Math.PI/20, r = i%2 === 0 ? 1.02 : .84; return [Math.cos(a+(i%2)*.12)*r, Math.sin(a+(i%2)*.12)*r] as const; }), .06, { at: [.1, .3, 0] }); k.rod(C.red, [.1, .3, .02], [.1, .3, .1], .4); k.rod(C.black, [.1, .3, .08], [.1, .3, .16], .13);
    k.box(C.wood, 2.5, .44, .5, { at: [0, -.62, .12] }); k.box(C.ply, 2.52, .1, .52, { at: [0, -.42, .12] });
    k.put(cone(.02, .62, .56), C.yellow, { at: [-.66, -.66, .6] }); for (const [x, y] of [[-.98, -.16], [-.72, .02], [-.44, -.2], [-1.2, .1], [-1.02, .36]] as const) k.ball(C.yellow, .085, { at: [x, y, .5] });
  } },
  loose_trucks: { from: [-14, 4], lean: -20, build(k) {
    k.truck(C.steel, { at: [0, -.34, 0] }, C.orange); k.rod(C.brass, [-.12, .3, 0], [.2, 1.02, 0], .1); k.rod(C.dark, [.16, .92, 0], [.26, 1.14, 0], .24, .24, 6);
    for (const [s, a] of [[-1, 130], [1, -10]] as const) for (const r of [.5, .7]) k.ring(C.white, r, .05, { at: [s*.98, -.34, .3], turn: [0, 0, a] }, 60);
  } },
  twin_tail: { from: [0, 8], build(k) {
    k.wire(C.ply, [[-1.5, .52, 0], [-1.2, .1, 0], [-.8, -.12, 0], [0, -.14, 0], [.8, -.12, 0], [1.2, .1, 0], [1.5, .52, 0]], .1); for (const s of [-1, 1]) { k.wheel(C.white, .3, { at: [s*.62, -.56, .1] }, C.red); k.cut(C.red, [[s*1.62, .66], [s*1.2, .02], [s*.84, -.2], [s*.86, .02], [s*1.12, .22], [s*1.42, .72]], .34); }
    for (const s of [-1, 1]) k.cut(C.yellow, [[s*.96, .5], [s*.52, .84], [s*.52, .6], [s*.1, .6], [s*.1, .4], [s*.52, .4], [s*.52, .16]].map(([x, y]) => [x!, y!+.18] as const), .08);
  } },
  pro_model: { lean: 78, build(k) {
    k.deck(C.red, 3, 1.04); k.box(C.yellow, .22, 1, .02, { at: [-.86, 0, .1] }); k.box(C.yellow, .22, 1, .02, { at: [.86, 0, .1] });
    k.star(C.white, .5, 5, { at: [.14, 0, .1], turn: [0, 0, -78] }); k.words('PRO', C.white, .84, .36, { at: [-.54, 0, .16], turn: [0, 0, 102] });
  } },
  crossed_ledger: { from: [-16, 16], lean: -8, build(k) {
    k.box(C.mud, 1.7, 2.1, .1, { at: [0, 0, -.16] }); k.box(C.cream, 1.56, 1.98, .24); k.box(C.mud, .2, 2.1, .4, { at: [-.84, 0, -.02] });
    for (const y of [.7, .42, .14, -.14, -.42, -.7]) k.box(C.stone, 1.16, .06, .02, { at: [.08, y, .13] }); for (const t of [42, -42]) k.box(C.red, 1.9, .2, .06, { at: [.06, 0, .18], turn: [0, 0, t] });
  } },
  // Her sort of board from underneath: the paint slid off the middle of it, its trucks ground bright.
  worn_in_deck: { lean: 34, from: [8, -10], build(k) {
    k.deck(C.sky, 3, .96, { turn: [0, 0, 0] }, C.wood);
    k.cut(C.wood, [[-.58, -.42], [.5, -.42], [.6, -.2], [.44, .06], [.62, .4], [-.4, .43], [-.62, .16], [-.46, -.12]], .02, { at: [0, 0, .075] });
    for (const [x, y, w] of [[-.08, .24, .8], [.08, .06, .9], [-.06, -.12, .84], [.08, -.28, .6]] as const) k.box(C.ply, w, .05, .03, { at: [x, y, .1] });
    k.cut(C.cream, [[-1.42, -.12], [-1.2, -.3], [-1.08, .02], [-1.24, .24], [-1.4, .14]], .02, { at: [0, 0, .3], turn: [0, 34, 0] });
    for (const x of [-.86, .86]) { k.box(C.dark, .42, .5, .14, { at: [x, 0, .14] }); k.cut(C.steel, [[-.12, -.34], [.12, -.34], [.2, 0], [.12, .34], [-.12, .34], [-.2, 0]], .2, { at: [x, 0, .34] }); k.rod(C.steel, [x, -.62, .42], [x, .62, .42], .06);
      for (const y of [-.52, .52]) { k.rod(C.cream, [x, y-.13, .42], [x, y+.13, .42], .25); k.rod(C.brass, [x, y-.15, .42], [x, y+.15, .42], .1); } }
  } },
  two_tone_deck: { lean: -34, build(k) {
    k.deck(C.orange, 2.9, 1.04, {}, C.ply, [-1, 0]); k.deck(C.mint, 2.9, 1.04, {}, C.ply, [0, 1]); k.box(C.white, .09, 1.02, .05, { at: [0, 0, .06] });
    k.rod(C.mint, [-.66, 0, .04], [-.66, 0, .1], .24); k.rod(C.orange, [.66, 0, .04], [.66, 0, .1], .24);
  } },
  notched_deck: { from: [0, 10], lean: 10, build(k) {
    const notch = (x: number) => [[x+.16, .52], [x, -.02], [x-.16, .52]] as const;
    k.cut(C.violet, [[-1.5, 0], [-1.36, -.34], [-1.04, -.5], [1.04, -.5], [1.36, -.34], [1.5, 0], [1.36, .34], [1.04, .52], ...notch(.76), ...notch(.26), ...notch(-.24), ...notch(-.74), [-1.04, .52], [-1.36, .34]], .14);
    k.cut(C.ply, [[-1.36, -.4], [-1.04, -.56], [1.04, -.56], [1.36, -.4], [1.04, -.46], [-1.04, -.46]], .18); for (const x of [-.8, .8]) k.wheel(C.yellow, .27, { at: [x, -.72, 0] }, C.dark);
    k.words('+1', C.white, .62, .4, { at: [.86, -.2, .12] });
  } },
  hat_on_the_ground: { from: [0, 26], build(k) {
    k.rod(C.black, [0, -.96, 0], [0, .1, 0], .7, .84, 40); k.rod(C.red, [0, -.2, 0], [0, .02, 0], .83, .85, 40); k.ring(C.black, 1.08, .16, { at: [0, .14, 0], turn: [90, 0, 0], size: [1, 1, .6] }); k.rod(C.violet, [0, .1, 0], [0, .15, 0], .82, .82, 40);
    for (const [x, y, z, t] of [[-.34, .26, .2, -30], [.3, .3, .3, 24], [0, .44, -.1, 0], [.12, 1.06, .1, 40]] as const) k.coin(.3, { at: [x, y, z], turn: [-24, t, 0] });
  } },
  unbending_plate: { from: [-26, 10], build(k) {
    k.box(C.steel, 1.7, 1.9, .26); k.box(C.dark, 1.3, .34, .06, { at: [0, .1, .15] }); for (const x of [-.66, .66]) for (const y of [-.76, .76]) k.ball(C.brass, .13, { at: [x, y, .15] });
    k.rod(C.red, [-1.5, 1, 1.1], [-.4, .24, .3], .07); k.cut(C.red, [[0, .2], [.12, .04], [.42, .02], [.12, -.06], [.1, -.32], [-.04, -.08], [-.3, -.1], [-.1, .06]], .08, { at: [-.2, .14, .26] });
  } },
  bolt_cutters: { lean: -38, build(k) {
    for (const s of [-1, 1]) { k.wire(C.red, [[-1.6, s*.62, 0], [-.9, s*.44, 0], [-.1, s*.12, 0]], .11); k.rod(C.black, [-1.7, s*.66, 0], [-1.2, s*.53, 0], .16); k.cut(C.steel, [[-.2, s*.02], [.2, s*.34], [.72, s*.44], [1.2, s*.3], [.8, s*.2], [.4, s*.04]], .2); }
    k.rod(C.brass, [0, .1, -.16], [0, .1, .18], .12); k.rod(C.brass, [0, -.1, -.16], [0, -.1, .18], .12); k.ring(C.dark, .3, .09, { at: [1.34, 0, 0], size: [1, .74, 1], turn: [0, 0, 24] }, 310);
  } },
  all_nighter: { from: [-10, 14], build(k) {
    k.rod(C.white, [0, -.96, 0], [0, .36, 0], .62, .68, 40); k.rod(C.mud, [0, .34, 0], [0, .38, 0], .6, .6, 40); k.ring(C.white, .38, .1, { at: [.76, -.3, 0] }); k.words('4:00', C.red, .98, .42, { at: [-.04, -.3, .69] });
    for (const x of [-.3, 0, .3]) k.wire(C.cream, [[x, .56, 0], [x+.12, .78, 0], [x-.1, 1, 0], [x+.06, 1.24, 0]], .06);
  } },
  // The undercity's three: a tin of Brother Many's, Lost Property itself, and what the Inspector would not lend anybody.
  can_of_worms: { from: [-10, 16], build(k) {
    k.rod(C.steel, [0, -1.2, 0], [0, .1, 0], .74, .74, 44); for (const y of [-1.18, .08]) k.ring(C.steel, .74, .06, { at: [0, y, 0], turn: [90, 0, 0] }); k.rod(C.red, [0, -1, 0], [0, -.12, 0], .755, .755, 44); k.words('WORMS', C.cream, 1.16, .44, { at: [0, -.56, .77] });
    k.rod(C.steel, [-.98, .2, -.3], [-1.06, .92, -.5], .7, .7, 40);
    const worm = (pts: readonly (readonly [number, number, number])[], r: number) => { k.wire(C.pink, pts, r); const [x, y, z] = pts.at(-1)!; k.ball(C.pink, r*1.15, { at: [x, y, z] }); for (const s of [-1, 1]) { k.ball(C.white, r*.5, { at: [x+s*r*.6, y+r*.5, z+r*.9] }); k.ball(C.black, r*.24, { at: [x+s*r*.6, y+r*.5, z+r*1.32] }); } };
    worm([[0, -.2, 0], [.04, .5, .1], [-.24, .86, .16], [0, 1.3, .2]], .17); worm([[.3, -.2, .1], [.46, .4, .2], [.92, .56, .3], [1.12, .12, .4], [1.2, -.3, .44]], .15); worm([[-.3, -.2, .2], [-.4, .36, .4], [-.66, .3, .66], [-.76, -.2, .8]], .14); worm([[.2, -.1, -.2], [.5, .7, -.1], [.8, 1, 0], [.72, 1.36, .1]], .12);
  } },
  finders_keepers: { from: [-22, 10], build(k) {
    const teal = 0x2f9aa0; k.box(teal, 2, .9, 1.1, { at: [0, -.24, 0] }); k.sub({ at: [0, .36, -.5], turn: [-34, 0, 0] }).box(teal, 2, .5, 1.1, { at: [0, .24, .5] }); k.box(C.black, 1.8, .3, .9, { at: [0, .24, .02] });
    for (const x of [-.74, .74]) k.box(C.brass, .2, .94, 1.14, { at: [x, -.24, 0] });
    for (let i = 0; i < 8; i++) { const x = -.84+i*.24; k.ball(C.white, .12, { at: [x, .26, .54] }); k.ball(C.white, .11, { at: [x, .66, .5] }); }
    k.cut(C.pink, [[-.26, 0], [.26, 0], [.24, -.6], [0, -.78], [-.24, -.6]], .1, { at: [.1, .2, .68], turn: [-8, 0, 0] }); k.box(C.cream, .5, .7, .04, { at: [.08, -.3, .8], turn: [-8, 0, 14] }); k.words('2', C.red, .3, .36, { at: [.08, -.28, .84], turn: [-8, 0, 14] });
    for (const [x, z] of [[-.8, .4], [.8, .4], [-.5, -.4], [.5, -.4]] as const) { k.rod(C.skin, [x, -.68, z], [x*1.16, -1.16, z], .14); k.ball(C.skin, .2, { at: [x*1.2, -1.18, z+.12], size: [1, .6, 1.5] }); }
  } },
  stamp_of_approval: { from: [-16, 14], build(k) {
    k.sub({ at: [-.06, .3, .1], turn: [0, 0, -14] }).rod(C.wood, [0, 0, 0], [0, .8, 0], .16, .22); const s = k.sub({ at: [-.06, .3, .1], turn: [0, 0, -14] }); s.ball(C.wood, .36, { at: [0, .92, 0] }); s.box(C.wood, 1.3, .3, .8, { at: [0, -.06, 0] }); s.box(C.red, 1.24, .16, .76, { at: [0, -.28, 0] });
    k.box(C.cream, 2.4, .08, 1.5, { at: [.1, -1, .1] }); k.words('FREE', C.red, 1.5, .8, { at: [.5, -.95, .36], turn: [-90, 0, 8] }); k.ring(C.red, .1, .001, { at: [.5, -.94, .3] });
  } },
};

/** A hopper: a square mouth narrowing down. */
function cone(top: number, low: number, tall: number) { return new T.CylinderGeometry(top, low, tall, 4); }
/** A lightning bolt's outline, `h` half its height. */
function bolt(h: number): readonly (readonly [number, number])[] { return ([[.12, 1], [-.5, -.08], [-.06, -.08], [-.2, -1], [.5, .2], [.06, .2], [.4, 1]] as const).map(([x, y]) => [x*h*.8, y*h] as const); }
