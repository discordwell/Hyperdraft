// The Bailiffs: a room they have been in already. Everything it had is gone, and the wall paper is still clean where each
// thing hung. She rides the radiator, which would not come off its pipe. If they go with nothing this time,
// something comes back.

import * as T from 'three';
import { box, cord, egg, loft, plate, ring, rod, type XY } from '../materials.ts';
import { across, flat, footAt, frameOf, plain, round, shine } from '../museum.ts';
import { P } from '../palette.ts';
import type { SpotSet } from '../spot.ts';

/** The paper as years of lamp smoke have left it, and as it still is where something hung. */
const FADED = 0x6f6549, SPRIG = 0x5a533c, FRESH = 0xe2cf98, KEPT = 0xb79a5c, DIM = 0x9c9068;

const set: SpotSet = {
  ground: 'none',
  skyline: { at: [0, 60], without: ['future:plinth-fields', 'future:rib-conduits'] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, top = y(hero.y), walk = y(floor), clock = { value: 0 }, street = k.back(0);

    // ---- boards, and on them where the carpet lay and what was dragged out over it ----
    k.ground(-.06, 1.06, floor, P.stain, P.bark);
    for (let u = -.05; u<1.05; u += .047) box(deck, P.deep, x(u), walk-46, -7, 3, 70, 8);
    box(deck, P.deep, 0, walk-82, -6, 2500, 5, 6);
    for (let i = 0; i<7; i++) flat(street, i%2 ? P.bark : P.hide, floor, [[-.2, 1.86+i*.36], [1.2, 1.86+i*.36], [1.3, 2.2+i*.36], [-.3, 2.2+i*.36]], 1.6);
    flat(street, P.wood, floor, [[.53, 2.2], [.92, 2.2], [.86, 3.3], [.55, 3.3]], .9); flat(street, P.maple, floor, [[.545, 2.27], [.9, 2.27], [.845, 3.2], [.563, 3.2]], .6);
    for (let i = 0; i<4; i++) flat(street, P.deep, floor, [[.46+i*.018, 2.05+i*.1], [.463+i*.018, 2.05+i*.1], [.93, 3.2+i*.12], [.927, 3.2+i*.12]], .3);
    for (const p of k.perches) { const h = y(p.y)-walk, c = x(p.x); box(deck, P.bark, c, walk+h/2-2, -16, 420, h-4, 30); box(deck, P.hide, c, y(p.y)-4, -14, 432, 8, 34); for (const s of [-1, 0, 1]) { box(deck, P.deep, c+s*140, walk+h*.46, 0, 118, h*.56, 2); box(deck, P.scrap, c+s*140, walk+h*.46, 1, 26, 6, 3); } }

    // ---- the wall ----
    const z = -.5, wall = k.back(z), foot = 500-1000*footAt(floor, z), rise = 442;
    box(wall, FADED, 0, (foot+rise)/2, -10, 2900, rise-foot, 10);
    for (let i = -31; i<32; i++) box(wall, SPRIG, i*46, (foot+rise)/2, -4.5, 5, rise-foot, 1);
    for (let i = -31; i<31; i++) for (let j = 0; j<5; j++) if ((i+j)%2 === 0) plate(wall, SPRIG, [[0, -13], [8, 0], [0, 13], [-8, 0]].map(([a, b]): XY => [i*46+23+a!, foot+110+j*112+b!]), -4.5, 1, 0);
    box(wall, P.bark, 0, foot+30, 4, 2900, 60, 18); box(wall, P.hide, 0, foot+62, 6, 2900, 7, 24); box(wall, P.hide, 0, rise-34, 4, 2900, 9, 14); box(wall, P.bark, 0, rise+22, 4, 2900, 60, 46); box(wall, P.shadow, 0, rise+90, 10, 2900, 90, 60);
    // Paper coming away where it is damp.
    for (const [u, h, w] of [[.255, 150, 60], [.71, 96, 44], [.965, 170, 60]] as const) { const c = across(u); plate(wall, P.ash, [[c-w/2, rise-40], [c+w/2, rise-40], [c+w*.3, rise-40-h], [c-w*.2, rise-40-h*.82]], -3, 1, 0); plate(wall, P.linen, [[c-w*.2, rise-40-h*.82], [c+w*.3, rise-40-h], [c+w*.46, rise-40-h*1.24], [c-w*.02, rise-40-h*1.2]], 6, 2, 0); }

    // ---- where things were: the pale shapes, a nail over each ----
    const gone = (pts: readonly XY[], nail: XY | null, dye = DIM) => { plate(wall, dye, [...pts], -3.6, 1, 0); if (nail) { rod(wall, P.nickel, [nail[0], nail[1], -4], [nail[0], nail[1]+2, 12], 3.4); cord(wall, P.deep, [[nail[0]-11, nail[1]-4, 1], [nail[0], nail[1]+1, 4], [nail[0]+9, nail[1]-26, 1]], 1.2, false); } };
    const rect = (c: number, b: number, w: number, h: number): XY[] => [[c-w/2, b-h/2], [c+w/2, b-h/2], [c+w/2, b+h/2], [c-w/2, b+h/2]];
    const big = across(.414), at = 178, W = 300, H = 236;
    gone(rect(big, at, W, H), [big, at+H/2+44], FRESH); for (let i = 0; i<3; i++) for (let j = 0; j<2; j++) plate(wall, KEPT, [[0, -13], [8, 0], [0, 13], [-8, 0]].map(([a, b]): XY => [big-92+i*92+a!, at-56+j*112+b!]), -2.4, 1, 0);
    gone(round(across(.552), 196, 58, 14, 1, 0, .8), [across(.552), 276]); gone(rect(across(.655), 200, 92, 116), [across(.655), 292]); gone(rect(across(.655), 66, 92, 70), null); gone(round(across(.752), 176, 66, 12), [across(.752), 262]);
    gone(rect(across(.036), 214, 128, 156), [across(.036), 316], FRESH); gone(rect(across(.262), 236, 84, 62), [across(.262), 284], FRESH);
    // A tall clock, by the outline of it, and the piano, by the outline of that.
    const cl = across(.805); gone([[cl-34, foot+66], [cl-34, 110], [cl-44, 118], [cl-44, 214], [cl-20, 244], [cl, 254], [cl+20, 244], [cl+44, 214], [cl+44, 118], [cl+34, 110], [cl+34, foot+66]], null);
    const pf = across(.55); gone([[pf-110, foot+66], [pf-110, 10], [pf-96, 26], [pf+150, 26], [pf+150, foot+66]], null);

    // ---- what is left: a bulb on the wire the chandelier hung by, and the radiator ----
    const bulb = k.part(k.pin(.414, -.01, 2.25)); rod(bulb, P.deep, [0, 0, 0], [0, -132, 0], 2.2); rod(bulb, P.brass, [0, -132, 0], [0, -152, 0], 8, 6); egg(bulb, plain(0xffe9ae), 0, -170, 0, 14, 18, 14); plate(bulb, P.ash, round(0, 4, 96, 14, .86), -30, 8, 2);
    for (let i = 0; i<4; i++) cord(bulb, P.scrap, [[-40+i*26, 0, 0], [-52+i*34, -40-r()*30, 4], [-46+i*30, -66-r()*30, 2]], 1.6, false);
    const halo = shine(k.back(1), 1500, 1100, [big, 298, 0], [1, .82, .46], 's=.5*pow(max(0.,1.-length(q)),2.2)+.5*exp(-60.*dot(q*vec2(1.36,1.),q*vec2(1.36,1.)));', clock);

    const end = .372, n = 21, step = (x(end)-x(-.045))/n;
    for (let i = 0; i<n; i++) {
      const c = x(-.045)+step*(i+.5); for (const s of [-1, 1]) loft(deck, P.iron, [[walk+22, 13, 10, c+s*9, -10], [walk+34, 9, 8, c+s*9, -10], [top-26, 9, 8, c+s*9, -10], [top-13, 14, 11, c+s*9, -10]], .9, 0, 0, 6);
      box(deck, P.nickel, c, top-7, -11, step-3, 14, 26); box(deck, P.iron, c, walk+19, -11, step-3, 15, 26); box(deck, P.deep, c, (top+walk)/2+4, -2, 3, top-walk-58, 4);
      if (i%7 === 1) box(deck, P.bronze, c, walk+7, -12, 20, 14, 28);
    }
    box(deck, P.edge, (x(-.045)+x(end))/2, top-1.8, 2, x(end)-x(-.045), 3.6, 4); rod(deck, P.brass, [x(-.05), top-9, -10], [x(end)+4, top-9, -10], 3);
    rod(deck, P.iron, [x(end), walk+24, -10], [x(end)+58, walk+24, -10], 8); rod(deck, P.iron, [x(end)+58, walk+30, -10], [x(end)+58, walk-2, -10], 8); rod(deck, P.brass, [x(end)+26, walk+16, -10], [x(end)+26, walk+52, -10], 11, 8); ring(deck, P.scar, x(end)+26, walk+58, -8, 17, 4, true); 
    // The spanner is still on it.
    rod(deck, P.steel, [x(end)+52, walk+31, 4], [x(end)+104, walk+72, 6], 5); plate(deck, P.steel, round(x(end)+56, walk+34, 14, 6), 0, 6, 0);

    // ---- the door it all went out by ----
    const door = k.pin(.985, floor, 1.9); for (const s of [-1, 1]) box(door, P.bark, s*104-20, 236, 6, 26, 490, 40); box(door, P.bark, -20, 486, 6, 250, 30, 44); box(door, plain(0x0b0a0c), -20, 236, -8, 190, 480, 4);
    const leaf = new T.Group(); door.add(leaf); leaf.position.set(-118, 0, 16); leaf.rotation.y = 2.5; box(leaf, P.hide, 92, 234, 0, 184, 466, 12); for (const h of [120, 340]) for (const s of [-1, 1]) box(leaf, P.stain, 92, h, s*7, 128, 170, 2); egg(leaf, P.brass, 168, 220, -12, 9);

    // ---- what comes back: the picture to its own shape, and a chair ----
    const pic = k.part(wall, big, at, 8), chair = k.part(k.pin(1.02, floor-.004, 2.55));
    box(pic, 0x39424a, 0, 0, 0, W-40, H-40, 3); plate(pic, 0x6a7a62, [[-(W-40)/2, -(H-40)/2], [-(W-40)/2, -30], [-60, 6], [-10, -26], [50, 14], [(W-40)/2, -20], [(W-40)/2, -(H-40)/2]], 2, 1, 0); plate(pic, 0xc9b88a, round(62, 48, 18, 12), 2, 1, 0); plate(pic, 0x252c30, [[-88, -62], [-80, -20], [-62, -20], [-70, 16], [-52, 26], [-34, 10], [-44, -22], [-26, -24], [-16, -62]], 3, 1, 0);
    frameOf(pic, 0, 0, 2, W-44, H-44, 20, P.brass, P.bronze); cord(pic, P.deep, [[-W*.3, H/2-4, 0], [0, H/2+40, 2], [W*.3, H/2-4, 0]], 1.6, false);
    for (const [a, b] of [[-34, -26], [34, -26], [-30, 26], [30, 26]] as const) rod(chair, P.bark, [a, 0, b], [a*.92, 86, b*.9], 5, 6); box(chair, P.lip, 0, 92, 0, 84, 14, 66); for (const s of [-1, 1]) rod(chair, P.bark, [s*32, 92, -28], [s*36, 212, -40], 5.4); loft(chair, P.lip, [[120, 30, 7, 0, -34], [164, 34, 8, 0, -38], [198, 28, 6, 0, -40]], .8, 0, 0, 8); plate(chair, P.bark, [[-40, 206], [-24, 220], [0, 226], [24, 220], [40, 206]], -44, 8, 1);
    const back = (t: number) => {
      const a = Math.min(1, t/.6), b = Math.min(1, Math.max(0, (t-.35)/.65)), e = 1-(1-a)**3, q = b*b*(3-2*b);
      chair.visible = t>0; chair.position.x = 150-430*e; chair.rotation.z = .16*Math.sin(a*22)*(1-a); chair.position.y = 5*Math.abs(Math.sin(a*22))*(1-a);
      pic.visible = b>0; pic.position.set(big, at-190*(1-q), 8+90*(1-q)); pic.rotation.z = -.3*(1-q)+.05*Math.sin(b*16)*(1-b);
    };
    back(0);
    return { play: { shapes: back }, idle(time) { clock.value = time; bulb.rotation.z = time === 0 ? 0 : .03*Math.sin(time*.9); halo.material.uniforms['push']!.value = time>0 && time%9<.09 ? .72 : 1; } };
  },
};
export default set;
