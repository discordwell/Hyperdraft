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
};

/** A hopper: a square mouth narrowing down. */
function cone(top: number, low: number, tall: number) { return new T.CylinderGeometry(top, low, tall, 4); }
/** A lightning bolt's outline, `h` half its height. */
function bolt(h: number): readonly (readonly [number, number])[] { return ([[.12, 1], [-.5, -.08], [-.06, -.08], [-.2, -1], [.5, .2], [.06, .2], [.4, 1]] as const).map(([x, y]) => [x*h*.8, y*h] as const); }
