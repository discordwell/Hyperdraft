import * as T from 'three';
import type { PartKey } from '../../content/keys.ts';
import { C, glow, type PartShot } from './partkit.ts';

/** Each part's picture (partkit.ts), drawn by `render/parts.ts`. No two that are met together share a ground and an outline. */
export const PART_SHOTS: Readonly<Record<PartKey, PartShot>> = {
  bell_metal_bearings: { ground: 0x7a2f8f, from: [-24, 14], build(k) {
    k.ring(C.brass, .86, .2); k.ring(C.brass, .36, .13);
    for (let i = 0; i < 8; i++) k.ball(C.steel, .17, { at: [Math.cos(i*Math.PI/4)*.6, Math.sin(i*Math.PI/4)*.6, .02] });
  } },
  folded_deck: { ground: 0x1f8f8a, from: [18, 16], lean: 8, build(k) {
    k.deck(C.pink, 2.6, .86, { turn: [0, 0, 52] }, C.ply, [-1, 0]); k.deck(C.sky, 2.6, .86, { turn: [0, 0, -52] }, C.ply, [0, 1]);
    for (const s of [-1, 1]) for (const [x, t] of [[.2, 30], [.34, -20]] as const) k.box(C.ply, .3, .05, .06, { at: [s*x, .12+x*.6, .06], turn: [0, 0, s*t] });
  } },
  slate_tape: { ground: 0xf2a33a, from: [-32, 20], build(k) {
    k.rod(C.slate, [0, 0, -.42], [0, 0, .42], .86, .86, 48); k.rod(C.wood, [0, 0, -.44], [0, 0, .44], .4, .4, 40); k.rod(C.black, [0, 0, .2], [0, 0, .46], .3, .3, 40);
    k.box(C.slate, 1.5, .07, .84, { at: [.75, -.84, 0], turn: [0, 0, -4] });
    for (let i = 0; i < 9; i++) k.ball(C.cream, .026, { at: [.35+(i%5)*.24, -.8-(i%5)*.018, .3-Math.floor(i/5)*.3] });
  } },
  organ_trucks: { ground: 0xb8361f, from: [14, 8], build(k) {
    k.truck(C.brass, { at: [0, -.5, 0] }, C.cream);
    [.62, .86, 1.12, .86, .62].forEach((h, i) => { const x = (i-2)*.28; k.rod(C.steel, [x, .02, 0], [x, .02+h, 0], .115); k.rod(C.black, [x, .2, .1], [x, .3, .12], .05); });
  } },
  gods_wheels: { ground: 0x2a1145, from: [-20, 10], build(k) {
    k.wheel(C.black, .62, { at: [-.5, -.1, .1] }, glow(C.violet)); k.wheel(C.black, .62, { at: [.56, .2, -.4] }, glow(C.violet));
    k.ring(glow(0xd9b3ff), .64, .045, { at: [-.5, -.1, .32] }); k.ring(glow(0xd9b3ff), .64, .045, { at: [.56, .2, -.18] });
  } },
  cracked_deck: { ground: 0x3c4aa8, lean: 24, build(k) {
    k.deck(C.grip, 2.8, .92); k.wire(glow(0xe6b8ff), [[-1.1, .12, .3], [-.7, -.1, .1], [-.4, .16, .08], [0, -.14, .08], [.36, .12, .08], [.72, -.1, .1], [1.12, .06, .3]], .05);
    k.wire(glow(0xe6b8ff), [[-.4, .16, .08], [-.24, .42, .1]], .036); k.wire(glow(0xe6b8ff), [[.36, .12, .08], [.5, .42, .1]], .036);
  } },
  wire_pads: { ground: 0x6d7d3a, from: [-18, 4], build(k) {
    k.ball(C.dark, .8, { size: [.9, 1.12, .5] }); k.ball(C.steel, .56, { size: [.95, 1.1, .5], at: [0, 0, .2] });
    for (const y of [-.36, 0, .36]) { k.wire(C.steel, [[-.8, y-.04, .2], [-.4, y+.06, .5], [0, y-.04, .56], [.4, y+.06, .5], [.8, y-.04, .2]], .032); for (const x of [-.4, 0, .4]) for (const t of [40, -40]) k.box(C.steel, .22, .03, .03, { at: [x, y, .56], turn: [0, 0, t] }); }
  } },
  shrine_nose: { ground: 0xd9483b, from: [20, 14], build(k) {
    k.deck(C.wood, 2.4, .9, { at: [0, -.7, 0], turn: [-70, 0, 0] }, C.ply, [-.1, 1]);
    k.box(C.cream, .56, .5, .4, { at: [.42, -.2, 0] }); k.box(C.black, .2, .32, .42, { at: [.42, -.28, .02] }); k.cut(C.red, [[-.52, 0], [0, .46], [.52, 0]], .56, { at: [.42, .06, 0] }); k.ball(glow(C.yellow), .08, { at: [.42, -.2, .24] });
  } },
  brass_kicktail: { ground: 0x20588f, lean: -30, from: [-16, 18], build(k) {
    k.deck(C.grip, 2.8, .9, {}, C.ply, [-.35, .4]); k.deck(C.brass, 2.8, .92, {}, C.brass, [.4, 1]); for (const y of [-.2, .2]) k.ball(C.dark, .06, { at: [.68, y, .08] });
  } },
  toe_caps: { ground: 0x8c9099, from: [-28, 12], build(k) {
    for (const z of [.36, -.42]) { const s = k.sub({ at: [z*.3, z*-.1, z] }); s.box(C.cream, 1.9, .16, .56, { at: [0, -.42, 0] }); s.cut(C.red, [[-.92, -.34], [-.92, .62], [-.34, .62], [-.18, .1], [.4, -.02], [.4, -.34]], .44); s.ball(C.steel, .44, { at: [.5, -.26, 0], size: [1.1, .84, .66] }); for (const [x, y] of [[-.22, .3], [-.12, .1], [.06, .02]] as const) s.box(C.cream, .22, .06, .5, { at: [x, y, 0], turn: [0, 0, 40] }); }
  } },
  night_wheels: { ground: 0x14306b, from: [-22, 8], build(k) {
    k.wheel(C.blue, .84, {}, C.black); k.cut(glow(0xfff2b0), Array.from({ length: 34 }, (_, i) => { const t = i/33, a = (t < .5 ? 60+t*2*240 : 300-(t-.5)*2*240)*Math.PI/180, r = t < .5 ? .42 : .34, off = t < .5 ? 0 : .16; return [Math.cos(a)*r+off, Math.sin(a)*r] as const; }), .04, { at: [0, 0, .44] });
    k.star(glow(C.white), .11, 5, { at: [.42, .36, .4] }); k.star(glow(C.white), .08, 5, { at: [.5, -.3, .4] });
  } },
  marble_bearings: { ground: 0x5fb7a8, from: [-20, 14], build(k) {
    k.ball(C.white, .72, { at: [0, 0, .12] }); for (const [r, t] of [[.725, 20], [.725, -44], [.725, 70]] as const) k.ring(C.slate, r, .022, { at: [0, 0, .12], turn: [t, t*1.4, 0] }, 170);
    k.ring(C.steel, .96, .17);
  } },
  patchwork_deck: { ground: 0xf4d35e, lean: 28, build(k) {
    const colours = [C.red, C.blue, C.green, C.pink, C.orange];
    colours.forEach((c, i) => k.deck(c, 2.9, .98, {}, C.ply, [-1+i*.4, -1+(i+1)*.4]));
    for (let i = 1; i < 5; i++) for (const y of [-.32, -.1, .12, .34]) k.box(C.cream, .2, .04, .03, { at: [(-1+i*.4)*1.45, y, i === 1 || i === 4 ? .1 : .08] });
  } },
  trench_wheels: { ground: 0x4a3a2a, from: [-34, 10], build(k) {
    k.wheel(C.mud, .74, {}, C.steel); for (let i = 0; i < 12; i++) k.box(C.dark, .2, .16, .74, { at: [Math.cos(i*Math.PI/6)*.78, Math.sin(i*Math.PI/6)*.78, 0], turn: [0, 0, i*30] });
  } },
  flat_bar: { ground: 0xf0642d, from: [-30, 16], build(k) {
    k.box(C.steel, 2.7, .2, .2, { at: [0, .3, 0] }); for (const x of [-.92, .92]) { k.box(C.dark, .15, .8, .15, { at: [x, -.18, 0] }); k.box(C.dark, .24, .1, .84, { at: [x, -.6, 0] }); }
  } },
  razor_tail: { ground: 0xc81e3c, lean: 32, build(k) {
    k.deck(C.grip, 2.9, .94, {}, C.ply, [-1, .28]);
    k.cut(C.steel, [[.4, -.5], [1.16, -.5], [1.5, -.36], [1.5, .36], [1.16, .5], [.4, .5]], .05, { at: [0, 0, .04] }, [[[.62, -.07], [1.2, -.07], [1.2, .07], [.62, .07]]]);
    k.box(C.white, .07, .84, .07, { at: [1.5, 0, .04] });
  } },
  strongbox: { ground: 0x1d6b45, from: [-26, 18], build(k) {
    k.box(C.dark, 1.6, 1.2, 1, {}); k.box(C.slate, 1.34, .94, .06, { at: [0, 0, .51] }); for (const x of [-.62, .62]) for (const y of [-.42, .42]) k.ball(C.steel, .07, { at: [x, y, .54] });
    k.rod(C.brass, [0, .04, .5], [0, .04, .62], .3); k.rod(C.black, [0, .04, .6], [0, .04, .65], .1); for (const t of [0, 60, 120]) k.box(C.brass, .82, .07, .06, { at: [0, .04, .6], turn: [0, 0, t] });
    k.coin(.27, { at: [-.5, .74, .1], turn: [-70, 0, 0] }); k.coin(.27, { at: [.16, .7, .16], turn: [-80, 0, 0] }); k.coin(.27, { at: [.5, .78, .3], turn: [-50, 20, 0] });
  } },
  wood_chipper: { ground: 0x48a7e0, from: [-24, 14], build(k) {
    k.box(C.orange, 1, .72, .8, { at: [0, -.24, 0] }); k.put(cone(.62, .34, .56), C.orange, { at: [.1, .4, 0], turn: [0, 45, 0] }); k.box(C.black, .8, .02, .8, { at: [.1, .69, 0], turn: [0, 45, 0], size: [.86, 1, .86] });
    k.deck(C.pink, 1.5, .46, { at: [.24, .98, 0], turn: [0, 24, 74] }, C.ply, [-.4, 1]); k.wheel(C.black, .24, { at: [-.3, -.66, .42] }); k.wheel(C.black, .24, { at: [.32, -.66, .42] });
    k.rod(C.dark, [-.46, -.1, 0], [-.98, .2, 0], .17, .13); for (const [x, y, t] of [[-1.16, .36, 20], [-1.34, .16, 60], [-1.4, .48, -30], [-1.2, .62, 10]] as const) k.box(C.ply, .2, .07, .1, { at: [x, y, 0], turn: [0, 0, t] });
  } },
  provosts_whistle: { ground: 0x3b3f8f, from: [-18, 8], lean: 14, build(k) {
    k.rod(C.brass, [0, 0, -.3], [0, 0, .3], .56, .56, 44); k.box(C.brass, 1.12, .34, .6, { at: [.66, .39, 0] }); k.box(C.black, .2, .2, .62, { at: [.34, .5, 0], turn: [0, 0, 34] }); k.ball(C.red, .17, { at: [.02, .06, .34] }); k.rod(C.black, [0, 0, .29], [0, 0, .31], .34, .34, 40);
    k.ring(C.steel, .16, .045, { at: [-.6, .24, 0] }); k.wire(C.red, [[-.66, .36, 0], [-.86, .84, .06], [-.3, 1.1, .1], [.2, .92, .04], [.62, 1.12, 0]], .055);
  } },
  shopping_cart: { ground: 0xffc21f, from: [-24, 14], build(k) {
    const w = .4, top = .54, low = -.2, wire = .034;
    for (const z of [-w, w]) { for (let i = 0; i <= 5; i++) { const t = i/5; k.rod(C.steel, [-.74+t*1.5, top, z], [-.5+t*1.1, low, z*.8], wire); } for (const t of [0, .5, 1]) k.rod(C.steel, [-.74+.24*t, top+(low-top)*t, z*(1-.2*t)], [.76-.16*t, top+(low-top)*t, z*(1-.2*t)], wire*1.2); }
    for (const x of [-.74, .76]) for (let i = 0; i <= 3; i++) { const z = -w+i*w*2/3; k.rod(C.steel, [x, top, z], [x < 0 ? -.5 : .6, low, z*.8], wire); }
    k.rod(C.red, [-.98, .78, -w], [-.98, .78, w], .075); for (const z of [-w, w]) { k.rod(C.steel, [-.98, .78, z], [-.74, top, z], .05); k.rod(C.steel, [-.5, low, z*.8], [-.62, -.52, z*.8], .05); k.rod(C.steel, [-.62, -.52, z*.8], [.66, -.52, z*.8], .05); for (const x of [-.52, .58]) k.wheel(C.black, .16, { at: [x, -.7, z*.8] }); }
    for (const [x, c, t] of [[-.3, C.pink, 8], [.02, C.blue, -4], [.34, C.green, 12]] as const) k.box(c, .3, .62, .05, { at: [x, .44, .02], turn: [0, 20, t] });
  } },
  bail_money: { ground: 0xf28ab2, from: [-14, 10], build(k) {
    for (let i = 0; i < 3; i++) k.box(i === 1 ? C.mint : C.green, 1.5, .1, .78, { at: [0, -.52+i*.12, 0], turn: [0, i*5-5, 0] }); k.box(C.cream, .34, .4, .82, { at: [0, -.42, 0] }); k.words('75', C.black, .3, .26, { at: [0, -.42, .42] });
    k.ring(C.steel, .34, .085, { at: [-.56, .3, .1] }); k.ring(C.steel, .34, .085, { at: [.62, .42, .1], turn: [0, 0, 70] }, 255); for (const [x, y, t] of [[-.12, .3, 0], [.03, .33, 60], [.18, .37, 0]] as const) k.ring(C.dark, .1, .035, { at: [x, y, .1], turn: [t, 0, 0] });
  } },
  stencil: { ground: 0x16a3a0, from: [-16, 8], build(k) {
    const s = k.sub({ at: [-.16, .02, 0], turn: [0, 0, 6] });
    s.cut(C.ply, [[-.72, -.86], [.72, -.86], [.72, .86], [-.72, .86]], .04, {}, [bolt(.72)]); s.box(glow(0xff2f7e), 1.3, 1.6, .01, { at: [0, 0, -.05] });
    k.rod(C.red, [.74, -.82, .4], [.74, .1, .4], .27); k.rod(C.steel, [.74, .1, .4], [.74, .2, .4], .27, .12); k.rod(C.cream, [.74, .2, .4], [.74, .36, .4], .09); k.box(C.cream, .02, .4, .3, { at: [.74, -.34, .67] });
  } },
  locals_only: { ground: 0x7cc04b, from: [-14, 6], lean: -4, build(k) {
    k.box(C.wood, .2, 2.3, .16, { at: [0, -.5, -.1] }); for (const [y, t] of [[.42, 3], [-.16, -3]] as const) k.box(C.ply, 2.2, .52, .12, { at: [0, y, .05], turn: [0, 0, t] });
    k.words('LOCALS', C.black, 2, .46, { at: [0, .42, .125], turn: [0, 0, 3] }); k.words('ONLY', C.black, 1.5, .46, { at: [0, -.16, .125], turn: [0, 0, -3] });
  } },
  long_ride_home: { ground: 0x6a3585, build(k) {
    k.cut(glow(C.orange), Array.from({ length: 40 }, (_, i) => { const a = i/39*Math.PI; return [Math.cos(a)*.86, Math.sin(a)*.86] as const; }), .05, { at: [0, .05, -.1] });
    for (const y of [.2, .42]) k.box(0x6a3585, 1.9, .05, .02, { at: [0, y, -.03] });
    k.cut(C.black, [[-.14, .05], [.14, .05], [1.05, -1.1], [-1.05, -1.1]], .08); for (const [y, h, w] of [[-.08, .14, .05], [-.36, .22, .08], [-.78, .34, .13]] as const) k.box(C.yellow, w, h, .06, { at: [0, y, .04] });
    k.box(C.green, 1.5, .1, .06, { at: [-1.0, .03, -.02] }); k.box(C.green, 1.5, .1, .06, { at: [1.0, .03, -.02] });
  } },
  cargo_shorts: { ground: 0x2c6e9e, from: [-10, 6], build(k) {
    const khaki = 0xb8a565, seam = 0x7d6d3a;
    k.cut(khaki, [[-.84, .8], [.84, .8], [1.12, -.84], [.2, -.94], [0, -.02], [-.2, -.94], [-1.12, -.84]], .3); k.box(seam, 1.74, .2, .36, { at: [0, .74, 0] }); k.box(C.brass, .24, .2, .06, { at: [0, .74, .2] });
    for (const s of [-1, 1]) { k.box(khaki, .62, .56, .16, { at: [s*.64, -.4, .22], turn: [0, 0, s*7] }); k.box(seam, .66, .18, .2, { at: [s*.62, -.16, .22], turn: [0, 0, s*7] }); k.ball(C.cream, .05, { at: [s*.62, -.2, .34] }); }
    k.box(C.cream, .3, .42, .03, { at: [.66, .12, .2], turn: [0, 0, 14] }); k.box(C.pink, .3, .42, .03, { at: [.5, .1, .16], turn: [0, 0, -4] });
  } },
  blood_tape: { ground: 0xf3d9c4, from: [-34, 24], build(k) {
    k.ring(C.red, .66, .3, { size: [1, 1, 1.4] }); k.ring(0xb01c1c, .68, .305, { at: [0, 0, -.05], size: [1, 1, .7] }); k.rod(C.cream, [0, 0, -.36], [0, 0, .36], .4, .4, 40); k.rod(C.black, [0, 0, -.38], [0, 0, .38], .31, .31, 40);
    k.box(C.red, .07, 1.1, .66, { at: [.94, -.5, 0], turn: [0, 0, 5] }); for (const [z, y] of [[-.22, -1.16], [.02, -1.3], [.24, -1.12]] as const) { k.rod(C.red, [.98, -.9, z], [.99, y, z], .05, .07); k.ball(C.red, .09, { at: [.99, y, z] }); }
  } },
  dumpster_key: { ground: 0x9277d6, from: [-12, 10], lean: 40, build(k) {
    k.ring(C.steel, .44, .13, { at: [-.86, 0, 0] }); k.box(C.steel, 1.6, .2, .16, { at: [.3, 0, 0] }); for (const [x, h] of [[.62, .3], [.84, .42], [1.04, .26]] as const) k.box(C.steel, .13, h, .15, { at: [x, -h/2, 0] });
    const t = k.sub({ at: [-1.1, -.72, .12], turn: [0, 0, -34] }); t.cut(C.green, [[-.36, -.5], [.36, -.5], [.36, .3], [.16, .5], [-.16, .5], [-.36, .3]], .06); t.words('BIN', C.cream, .6, .32, { at: [0, -.12, .06] }); t.ring(C.brass, .16, .03, { at: [0, .56, 0], turn: [0, 60, 0] });
  } },
  sponsors_sticker: { ground: 0xff7152, lean: -10, build(k) {
    k.star(C.cream, 1.24, 14, { at: [0, 0, -.06] }, .84); k.star(C.blue, 1.1, 14, {}, .84); k.words('$', C.yellow, 1.3, 1.3, { at: [0, .04, .08] });
    k.cut(C.white, [[.36, -1.02], [1.02, -.36], [.36, -.36]], .05, { at: [-.02, .02, .14] });
  } },
  knee_pads: { ground: 0xf7e27a, from: [-16, 6], build(k) {
    for (const [x, y, z, t] of [[-.5, .16, -.3, 10], [.46, -.12, .3, -8]] as const) { const p = k.sub({ at: [x, y, z], turn: [0, 0, t] }); p.box(C.violet, .96, 1.36, .3, { size: 1 }); p.ball(C.white, .5, { size: [.86, 1.1, .56], at: [0, 0, .12] }); for (const h of [-.52, .52]) p.box(C.black, 1.16, .16, .24, { at: [0, h, -.06] }); for (const h of [-.2, 0, .2]) p.box(C.dark, .42, .05, .05, { at: [0, h, .4] }); }
  } },
  double_set: { ground: 0xe4588c, from: [-38, 20], build(k) {
    const step = (i: number, x: number, y: number, w = .3) => k.box(i % 2 === 0 ? C.cream : C.stone, w, .22, .9, { at: [x, y, 0] });
    for (let i = 0; i < 4; i++) step(i, -1.2+i*.26, .72-i*.2, .34); k.box(C.cream, .84, .22, .9, { at: [.18, -.06, 0] }); for (let i = 0; i < 4; i++) step(i+1, .72+i*.26, -.26-i*.2, .34);
    k.rod(C.steel, [-1.3, 1.24, .5], [-.3, .5, .5], .05); k.rod(C.steel, [-.3, .5, .5], [.5, .5, .5], .05); k.rod(C.steel, [.5, .5, .5], [1.5, -.3, .5], .05); for (const [x, y, d] of [[-1.2, 1.18, .6], [.5, .5, .56], [1.44, -.24, .56]] as const) k.rod(C.steel, [x, y, .5], [x, y-d, .5], .045);
  } },
  bolts: { ground: 0x2f8f6b, from: [-18, 10], build(k) {
    for (const [t, z, c] of [[38, -.2, C.steel], [-38, .22, C.gold]] as const) { const b = k.sub({ at: [0, 0, z], turn: [0, 0, t] }); b.rod(c, [0, -1.1, 0], [0, .8, 0], .15); for (let i = 0; i < 9; i++) b.ring(c, .15, .035, { at: [0, -1.02+i*.11, 0], turn: [84, 0, 0] }); b.rod(c, [0, .78, 0], [0, 1.02, 0], .2, .42); b.box(C.black, .5, .06, .1, { at: [0, 1.02, 0] }); b.rod(c, [0, -.72, 0], [0, -.46, 0], .32, .32, 6); }
  } },
  training_wheels: { ground: 0x9fd6f2, from: [-24, 12], build(k) {
    k.box(C.pink, 1.3, .12, 1.7, { at: [0, .34, 0] }); k.box(C.grip, 1.26, .03, 1.66, { at: [0, .42, 0] }); k.truck(C.steel, { at: [0, -.1, .55], size: .62 }, C.yellow); k.truck(C.steel, { at: [0, -.1, -.6], size: .62 }, C.yellow);
    for (const s of [-1, 1]) { k.wire(C.red, [[s*.4, .2, .7], [s*.95, .24, .74], [s*1.18, -.1, .76], [s*1.2, -.42, .76]], .06); k.wheel(C.red, .27, { at: [s*1.24, -.44, .76], turn: [0, s*78, 0] }, C.white); }
  } },
  cleaver: { ground: 0x7d8f2a, from: [-14, 8], lean: 36, build(k) {
    k.cut(C.steel, [[-.96, -.42], [.62, -.46], [.7, .4], [-.96, .46]], .09, {}, [[[-.82, .22], [-.68, .22], [-.68, .34], [-.82, .34]]]); k.box(C.white, 1.56, .07, .11, { at: [-.17, -.42, 0], turn: [0, 0, -1.5] });
    k.rod(C.red, [.7, .1, 0], [1.72, .16, 0], .15, .18); for (const x of [.96, 1.3, 1.58]) k.ball(C.brass, .055, { at: [x, .13, .17] }); k.box(C.dark, .14, .34, .16, { at: [.72, .1, 0] });
  } },
  grip_tape_halo: { ground: 0x2f6fd0, from: [0, 34], build(k) {
    k.deck(C.grip, 2.3, .78, { at: [0, -.5, 0], turn: [-50, 0, 18] }, C.pink); k.ring(glow(0xffe37a), .86, .085, { at: [0, .56, 0], turn: [78, 0, 0] }); k.ring(glow(0xfff6cf), .86, .035, { at: [0, .6, 0], turn: [78, 0, 0] });
    for (const [x, y] of [[-1.1, .2], [1.12, .28], [0, 1.02]] as const) k.star(glow(C.white), .16, 4, { at: [x, y, .2] }, .32);
  } },
  thin_soles: { ground: 0x55b98a, from: [-18, 10], lean: -14, build(k) {
    const sole = (s: number) => [[-.36, -1.2], [.3, -1.2], [.4, -.6], [.26, -.1], [.46, .5], [.34, 1.1], [0, 1.3], [-.36, 1.1], [-.5, .5], [-.34, -.1], [-.46, -.6]].map(([x, y]) => [x!*s, y!] as const);
    for (const s of [-1, 1]) { const f = k.sub({ at: [s*.6, 0, s*.16], turn: [0, 0, -s*10] }); f.cut(0xe9b872, sole(s), .05); f.cut(C.skin, Array.from({ length: 22 }, (_, i) => { const a = i/22*Math.PI*2; return [Math.cos(a)*.17-.02*s, Math.sin(a)*.21+.62] as const; }), .03, { at: [0, 0, .05] }); f.ring(C.mud, .19, .03, { at: [-.02*s, .62, .07], size: [1, 1.22, 1] }); for (const y of [-.9, -.7, -.5]) f.box(C.mud, .46, .06, .04, { at: [-.05*s, y, .04] }); }
  } },
  bald_grip_tape: { ground: 0xd98a3a, lean: 18, from: [10, 10], build(k) {
    k.deck(C.grip, 2.9, 1.06); k.cut(C.ply, [[-.5, -.26], [-.2, -.4], [.24, -.3], [.62, -.36], [.7, .04], [.42, .34], [.04, .22], [-.3, .36], [-.62, .12]], .02, { at: [0, 0, .07] }); k.cut(C.wood, [[-1.02, -.2], [-.8, -.24], [-.78, .1], [-1, .16]], .02, { at: [0, 0, .12] });
    for (const [x, y] of [[-.12, -.06], [.1, .02], [.32, -.06]] as const) k.box(C.wood, .16, .03, .02, { at: [x, y, .1] });
  } },
  best_trick_medal: { ground: 0xa3263b, from: [-10, 6], build(k) {
    for (const s of [-1, 1]) k.cut(s < 0 ? C.blue : C.cream, [[s*.1, .1], [s*.5, 1.4], [s*.92, 1.3], [s*.38, .02]], .05, { at: [0, 0, s*.05] });
    k.rod(C.gold, [0, -.44, -.08], [0, -.44, .08], .74, .74, 48); k.ring(C.brass, .66, .07, { at: [0, -.44, .09] }); k.star(C.cream, .44, 5, { at: [0, -.44, .12] }); k.ring(C.brass, .15, .045, { at: [0, .34, .02] });
  } },
  pit_pass: { ground: 0x2b8c92, from: [-14, 6], lean: -8, build(k) {
    k.wire(C.pink, [[-.42, .74, 0], [-.7, 1.3, -.1], [0, 1.62, -.16], [.7, 1.3, -.1], [.42, .74, 0]], .06); k.box(C.steel, .34, .2, .1, { at: [0, .74, 0] });
    k.box(C.yellow, 1.5, 1.9, .07, { at: [0, -.34, 0] }); k.box(C.black, 1.5, .5, .08, { at: [0, .24, .005] }); k.words('PIT', C.yellow, 1.3, .46, { at: [0, .25, .05] }); k.words('PASS', C.black, 1.36, .52, { at: [0, -.24, .05] });
    for (let i = 0; i < 9; i++) k.box(C.black, i%3 === 0 ? .1 : .05, .36, .02, { at: [-.5+i*.125, -.86, .045] });
  } },
  swellbow: { ground: 0xbfe06a, from: [-8, 6], lean: 10, build(k) {
    k.rod(C.skin, [-1.2, .86, 0], [.34, -.3, 0], .27, .22); k.rod(C.skin, [.34, -.3, 0], [.86, 1.02, 0], .25, .19); k.ball(C.skin, .24, { at: [.92, 1.14, 0] }); for (const x of [.76, .92, 1.08]) k.rod(C.skin, [x, 1.2, .06], [x+.03, 1.44, .08], .075);
    k.ball(0xe0405a, .54, { at: [.36, -.52, .06] }); k.ball(0xf27a8c, .2, { at: [.2, -.36, .44] }); k.box(C.cream, .62, .2, .08, { at: [.4, -.62, .58], turn: [0, 0, 28] }); k.box(C.cream, .62, .2, .08, { at: [.4, -.62, .6], turn: [0, 0, -40] });
    for (const [x, y, t] of [[-.36, -.9, 40], [.36, -1.26, 90], [1.06, -.9, -40]] as const) k.box(C.yellow, .3, .08, .06, { at: [x, y, .1], turn: [0, 0, t] });
  } },
  no_skating_sign: { ground: 0xf6c9a8, build(k) {
    k.rod(C.white, [0, 0, -.05], [0, 0, .05], 1.1, 1.1, 56); k.deck(C.black, 1.5, .4, { at: [0, .06, .1] }, C.dark); for (const x of [-.4, .4]) k.wheel(C.black, .13, { at: [x, -.24, .1] });
    k.ring(C.red, 1.06, .15, { at: [0, 0, .12] }); k.box(C.red, 2.06, .23, .1, { at: [0, 0, .3], turn: [0, 0, -45] });
  } },
  velvet_rope: { ground: 0x3f7d5c, from: [-12, 10], build(k) {
    for (const s of [-1, 1]) { k.rod(C.brass, [s*1.02, -1.1, 0], [s*1.02, .74, 0], .1); k.rod(C.brass, [s*1.02, -1.22, 0], [s*1.02, -1.06, 0], .4, .32, 40); k.ball(C.gold, .22, { at: [s*1.02, .9, 0] }); k.ring(C.gold, .16, .05, { at: [s*1.02, .56, 0], turn: [90, 0, 0] }); }
    k.wire(C.red, [[-.96, .5, .06], [-.7, .02, .14], [-.3, -.34, .2], [0, -.42, .22], [.3, -.34, .2], [.7, .02, .14], [.96, .5, .06]], .17);
  } },
  heavy_wheels: { ground: 0x9c5fc0, from: [-24, 10], build(k) {
    k.box(C.dark, 2.1, .36, .36, { at: [0, 0, 0] }); for (const s of [-1, 1]) { k.wheel(C.slate, .8, { at: [s*.92, 0, 0], turn: [0, s*66, 0] }, C.brass); }
    k.words('10', C.cream, .4, .3, { at: [.12, .02, .24] }, C.dark);
  } },
  kicker: { ground: 0xe8b21e, from: [-30, 14], build(k) {
    const side = [[-1.3, -.6], [1, -.6], [1, .62], [.6, .3], [.1, -.06], [-.5, -.36]] as const; k.cut(C.ply, side, 1.1); k.cut(C.wood, [[-1.3, -.56], [-.5, -.32], [.1, -.02], [.6, .34], [1, .66], [1, .76], [.56, .42], [.06, .06], [-.52, -.24], [-1.32, -.5]], 1.2);
    for (const x of [.2, .6]) k.box(C.mud, .08, .5, 1.14, { at: [x, -.36, 0] }); k.cut(glow(C.white), [[-.16, .8], [.5, 1.28], [.4, 1.42], [1.1, 1.5], [.76, .88], [.66, 1.04], [0, .58]], .06, { at: [.36, 0, .4] });
  } },
  sawdust: { ground: 0x4b6a9b, from: [-10, 8], build(k) {
    k.cut(C.steel, Array.from({ length: 40 }, (_, i) => { const a = i*Math.PI/20, r = i%2 === 0 ? 1.02 : .84; return [Math.cos(a+(i%2)*.12)*r, Math.sin(a+(i%2)*.12)*r] as const; }), .06, { at: [.1, .3, 0] }); k.rod(C.red, [.1, .3, .02], [.1, .3, .1], .4); k.rod(C.black, [.1, .3, .08], [.1, .3, .16], .13);
    k.box(C.wood, 2.5, .44, .5, { at: [0, -.62, .12] }); k.box(C.ply, 2.52, .1, .52, { at: [0, -.42, .12] });
    k.put(cone(.02, .62, .56), C.yellow, { at: [-.66, -.66, .6] }); for (const [x, y] of [[-.98, -.16], [-.72, .02], [-.44, -.2], [-1.2, .1], [-1.02, .36]] as const) k.ball(C.yellow, .085, { at: [x, y, .5] });
  } },
  loose_trucks: { ground: 0x3f8f4f, from: [-14, 4], lean: -20, build(k) {
    k.truck(C.steel, { at: [0, -.34, 0] }, C.orange); k.rod(C.brass, [-.12, .3, 0], [.2, 1.02, 0], .1); k.rod(C.dark, [.16, .92, 0], [.26, 1.14, 0], .24, .24, 6);
    for (const [s, a] of [[-1, 130], [1, -10]] as const) for (const r of [.5, .7]) k.ring(C.white, r, .05, { at: [s*.98, -.34, .3], turn: [0, 0, a] }, 60);
  } },
  twin_tail: { ground: 0x6fb3e8, from: [0, 8], build(k) {
    k.wire(C.ply, [[-1.5, .52, 0], [-1.2, .1, 0], [-.8, -.12, 0], [0, -.14, 0], [.8, -.12, 0], [1.2, .1, 0], [1.5, .52, 0]], .1); for (const s of [-1, 1]) { k.wheel(C.white, .3, { at: [s*.62, -.56, .1] }, C.red); k.cut(C.red, [[s*1.62, .66], [s*1.2, .02], [s*.84, -.2], [s*.86, .02], [s*1.12, .22], [s*1.42, .72]], .34); }
    for (const s of [-1, 1]) k.cut(C.yellow, [[s*.96, .5], [s*.52, .84], [s*.52, .6], [s*.1, .6], [s*.1, .4], [s*.52, .4], [s*.52, .16]].map(([x, y]) => [x!, y!+.18] as const), .08);
  } },
  pro_model: { ground: 0xf2ead2, lean: 78, build(k) {
    k.deck(C.red, 3, 1.04); k.box(C.yellow, .22, 1, .02, { at: [-.86, 0, .1] }); k.box(C.yellow, .22, 1, .02, { at: [.86, 0, .1] });
    k.star(C.white, .5, 5, { at: [.14, 0, .1], turn: [0, 0, -78] }); k.words('PRO', C.white, .84, .36, { at: [-.54, 0, .16], turn: [0, 0, 102] });
  } },
  crossed_ledger: { ground: 0x6e2b34, from: [-16, 16], lean: -8, build(k) {
    k.box(C.mud, 1.7, 2.1, .1, { at: [0, 0, -.16] }); k.box(C.cream, 1.56, 1.98, .24); k.box(C.mud, .2, 2.1, .4, { at: [-.84, 0, -.02] });
    for (const y of [.7, .42, .14, -.14, -.42, -.7]) k.box(C.stone, 1.16, .06, .02, { at: [.08, y, .13] }); for (const t of [42, -42]) k.box(C.red, 1.9, .2, .06, { at: [.06, 0, .18], turn: [0, 0, t] });
  } },
  worn_in_deck: { ground: 0xd7b98a, lean: 32, build(k) {
    k.deck(C.sky, 2.9, .98); k.cut(C.wood, [[-.5, -.42], [.42, -.4], [.5, -.2], [.36, .1], [.54, .36], [-.36, .42], [-.52, .14], [-.38, -.14]], .02, { at: [0, 0, .08] });
    for (const [x, y, w] of [[-.1, .2, .7], [.06, .04, .8], [-.06, -.14, .74], [.1, -.28, .5]] as const) k.box(C.mud, w, .04, .03, { at: [x, y, .11] });
    k.star(C.pink, .22, 5, { at: [-.92, .04, .16] }); k.rod(C.yellow, [.9, 0, .1], [.9, 0, .18], .2); k.box(C.cream, .5, .14, .04, { at: [-.42, -.3, .14], turn: [0, 0, 24] });
  } },
  two_tone_deck: { ground: 0x34363f, lean: -34, build(k) {
    k.deck(C.orange, 2.9, 1.04, {}, C.ply, [-1, 0]); k.deck(C.mint, 2.9, 1.04, {}, C.ply, [0, 1]); k.box(C.white, .09, 1.02, .05, { at: [0, 0, .06] });
    k.rod(C.mint, [-.66, 0, .04], [-.66, 0, .1], .24); k.rod(C.orange, [.66, 0, .04], [.66, 0, .1], .24);
  } },
  notched_deck: { ground: 0x9bd0b8, from: [0, 10], lean: 10, build(k) {
    const notch = (x: number) => [[x+.16, .52], [x, -.02], [x-.16, .52]] as const;
    k.cut(C.violet, [[-1.5, 0], [-1.36, -.34], [-1.04, -.5], [1.04, -.5], [1.36, -.34], [1.5, 0], [1.36, .34], [1.04, .52], ...notch(.76), ...notch(.26), ...notch(-.24), ...notch(-.74), [-1.04, .52], [-1.36, .34]], .14);
    k.cut(C.ply, [[-1.36, -.4], [-1.04, -.56], [1.04, -.56], [1.36, -.4], [1.04, -.46], [-1.04, -.46]], .18); for (const x of [-.8, .8]) k.wheel(C.yellow, .27, { at: [x, -.72, 0] }, C.dark);
    k.words('+1', C.white, .62, .4, { at: [.86, -.2, .12] });
  } },
  hat_on_the_ground: { ground: 0x5d7183, from: [0, 26], build(k) {
    k.rod(C.black, [0, -.96, 0], [0, .1, 0], .7, .84, 40); k.rod(C.red, [0, -.2, 0], [0, .02, 0], .83, .85, 40); k.ring(C.black, 1.08, .16, { at: [0, .14, 0], turn: [90, 0, 0], size: [1, 1, .6] }); k.rod(C.violet, [0, .1, 0], [0, .15, 0], .82, .82, 40);
    for (const [x, y, z, t] of [[-.34, .26, .2, -30], [.3, .3, .3, 24], [0, .44, -.1, 0], [.12, 1.06, .1, 40]] as const) k.coin(.3, { at: [x, y, z], turn: [-24, t, 0] });
  } },
  unbending_plate: { ground: 0xe9a3c4, from: [-26, 10], build(k) {
    k.box(C.steel, 1.7, 1.9, .26); k.box(C.dark, 1.3, .34, .06, { at: [0, .1, .15] }); for (const x of [-.66, .66]) for (const y of [-.76, .76]) k.ball(C.brass, .13, { at: [x, y, .15] });
    k.rod(C.red, [-1.5, 1, 1.1], [-.4, .24, .3], .07); k.cut(C.red, [[0, .2], [.12, .04], [.42, .02], [.12, -.06], [.1, -.32], [-.04, -.08], [-.3, -.1], [-.1, .06]], .08, { at: [-.2, .14, .26] });
  } },
  bolt_cutters: { ground: 0xc6cf4e, lean: -38, build(k) {
    for (const s of [-1, 1]) { k.wire(C.red, [[-1.6, s*.62, 0], [-.9, s*.44, 0], [-.1, s*.12, 0]], .11); k.rod(C.black, [-1.7, s*.66, 0], [-1.2, s*.53, 0], .16); k.cut(C.steel, [[-.2, s*.02], [.2, s*.34], [.72, s*.44], [1.2, s*.3], [.8, s*.2], [.4, s*.04]], .2); }
    k.rod(C.brass, [0, .1, -.16], [0, .1, .18], .12); k.rod(C.brass, [0, -.1, -.16], [0, -.1, .18], .12); k.ring(C.dark, .3, .09, { at: [1.34, 0, 0], size: [1, .74, 1], turn: [0, 0, 24] }, 310);
  } },
  all_nighter: { ground: 0x27506e, from: [-10, 14], build(k) {
    k.rod(C.white, [0, -.96, 0], [0, .36, 0], .62, .68, 40); k.rod(C.mud, [0, .34, 0], [0, .38, 0], .6, .6, 40); k.ring(C.white, .38, .1, { at: [.76, -.3, 0] }); k.words('4:00', C.red, .98, .42, { at: [-.04, -.3, .69] });
    for (const x of [-.3, 0, .3]) k.wire(C.cream, [[x, .56, 0], [x+.12, .78, 0], [x-.1, 1, 0], [x+.06, 1.24, 0]], .06);
  } },
  // The undercity's three: a tin of Brother Many's, Lost Property itself, and what the Inspector would not lend anybody.
  can_of_worms: { ground: 0x86b04a, from: [-10, 16], build(k) {
    k.rod(C.steel, [0, -1.2, 0], [0, .1, 0], .74, .74, 44); for (const y of [-1.18, .08]) k.ring(C.steel, .74, .06, { at: [0, y, 0], turn: [90, 0, 0] }); k.rod(C.red, [0, -1, 0], [0, -.12, 0], .755, .755, 44); k.words('WORMS', C.cream, 1.16, .44, { at: [0, -.56, .77] });
    k.rod(C.steel, [-.98, .2, -.3], [-1.06, .92, -.5], .7, .7, 40);
    const worm = (pts: readonly (readonly [number, number, number])[], r: number) => { k.wire(C.pink, pts, r); const [x, y, z] = pts.at(-1)!; k.ball(C.pink, r*1.15, { at: [x, y, z] }); for (const s of [-1, 1]) { k.ball(C.white, r*.5, { at: [x+s*r*.6, y+r*.5, z+r*.9] }); k.ball(C.black, r*.24, { at: [x+s*r*.6, y+r*.5, z+r*1.32] }); } };
    worm([[0, -.2, 0], [.04, .5, .1], [-.24, .86, .16], [0, 1.3, .2]], .17); worm([[.3, -.2, .1], [.46, .4, .2], [.92, .56, .3], [1.12, .12, .4], [1.2, -.3, .44]], .15); worm([[-.3, -.2, .2], [-.4, .36, .4], [-.66, .3, .66], [-.76, -.2, .8]], .14); worm([[.2, -.1, -.2], [.5, .7, -.1], [.8, 1, 0], [.72, 1.36, .1]], .12);
  } },
  finders_keepers: { ground: 0xe0683c, from: [-22, 10], build(k) {
    const teal = 0x2f9aa0; k.box(teal, 2, .9, 1.1, { at: [0, -.24, 0] }); k.sub({ at: [0, .36, -.5], turn: [-34, 0, 0] }).box(teal, 2, .5, 1.1, { at: [0, .24, .5] }); k.box(C.black, 1.8, .3, .9, { at: [0, .24, .02] });
    for (const x of [-.74, .74]) k.box(C.brass, .2, .94, 1.14, { at: [x, -.24, 0] });
    for (let i = 0; i < 8; i++) { const x = -.84+i*.24; k.ball(C.white, .12, { at: [x, .26, .54] }); k.ball(C.white, .11, { at: [x, .66, .5] }); }
    k.cut(C.pink, [[-.26, 0], [.26, 0], [.24, -.6], [0, -.78], [-.24, -.6]], .1, { at: [.1, .2, .68], turn: [-8, 0, 0] }); k.box(C.cream, .5, .7, .04, { at: [.08, -.3, .8], turn: [-8, 0, 14] }); k.words('2', C.red, .3, .36, { at: [.08, -.28, .84], turn: [-8, 0, 14] });
    for (const [x, z] of [[-.8, .4], [.8, .4], [-.5, -.4], [.5, -.4]] as const) { k.rod(C.skin, [x, -.68, z], [x*1.16, -1.16, z], .14); k.ball(C.skin, .2, { at: [x*1.2, -1.18, z+.12], size: [1, .6, 1.5] }); }
  } },
  stamp_of_approval: { ground: 0x8f6fd0, from: [-16, 14], build(k) {
    k.sub({ at: [-.06, .3, .1], turn: [0, 0, -14] }).rod(C.wood, [0, 0, 0], [0, .8, 0], .16, .22); const s = k.sub({ at: [-.06, .3, .1], turn: [0, 0, -14] }); s.ball(C.wood, .36, { at: [0, .92, 0] }); s.box(C.wood, 1.3, .3, .8, { at: [0, -.06, 0] }); s.box(C.red, 1.24, .16, .76, { at: [0, -.28, 0] });
    k.box(C.cream, 2.4, .08, 1.5, { at: [.1, -1, .1] }); k.words('FREE', C.red, 1.5, .8, { at: [.5, -.95, .36], turn: [-90, 0, 8] }); k.ring(C.red, .1, .001, { at: [.5, -.94, .3] });
  } },
};

/** A hopper: a square mouth narrowing down. */
function cone(top: number, low: number, tall: number) { return new T.CylinderGeometry(top, low, tall, 4); }
/** A lightning bolt's outline, `h` half its height. */
function bolt(h: number): readonly (readonly [number, number])[] { return ([[.12, 1], [-.5, -.08], [-.06, -.08], [-.2, -1], [.5, .2], [.06, .2], [.4, 1]] as const).map(([x, y]) => [x*h*.8, y*h] as const); }
