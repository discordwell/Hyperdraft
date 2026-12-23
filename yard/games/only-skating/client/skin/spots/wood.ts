// The Huntsman's wood: one tree, and hung in it by their trucks the boards of everybody he has caught. All have been bitten.
// She rides the trunk he felled next to it. What is coming down is ash, and it has settled like snow.

import * as T from 'three';
import { box, cord, egg, loft, plate, ring, rod, type Pt } from '../materials.ts';
import { round } from '../museum.ts';
import { P } from '../palette.ts';
import type { SpotSet } from '../spot.ts';
import { bank, halo, leaned, words, type Clock, type Group } from '../front-parts.ts';

const BARK = 0x3a3432, PALE = 0xb3b2ac, DRIFT = 0x8b8b88;

const set: SpotSet = {
  ground: 'none',
  skyline: { at: [-120, -30], without: ['future:tracked-battery', 'future:searchlight', 'future:drop-ship'] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, clock: Clock = { value: 0 }, top = y(hero.y), walk = y(floor);

    // ---- the ground, white as far as it goes; the wood it used to be, in rows ----
    const land = k.back(-.4); for (let i = 0; i<7; i++) { const g = new T.Group(); g.position.set(-1500+i*520+r()*160, -262, -60-i%3*260); land.add(g); loft(g, i%2 ? DRIFT : PALE, [[-60, 520, 200], [0, 420, 170], [34+r()*20, 220, 90], [52+r()*20, 0, 0]], 1, .03, 0, 18); } box(land, PALE, 0, -270, -900, 5000, 20, 2400);
    for (const [z, n, dye] of [[-9, 26, 0x6f7276], [-5, 17, 0x55585c], [-2.4, 9, 0x42454a]] as const) {
      const row = k.back(z), b = z === -9 ? -100 : z === -5 ? -140 : -190;
      for (let i = 0; i<n; i++) { const c = -1500+i*(3000/n)+(r()-.5)*90, h = (z === -2.4 ? 230 : 190)+r()*170, w = z === -2.4 ? 13 : 8, s = (r()-.5)*40; if (z === -2.4 && c>120 && c<760) continue; cord(row, dye, [[c, b-20, 0], [c+s*.4, b+h*.5, 0], [c+s, b+h, 0]], w*.8); rod(row, dye, [c, b-30, 0], [c+s*.2, b+h*.3, 0], w*1.2, w*.8); if (r()<.6) cord(row, dye, [[c+s*.4, b+h*.52, 0], [c+s*.4+(r()<.5 ? -1 : 1)*(30+r()*40), b+h*.72, 0]], w*.34, false); if (r()<.5) plate(row, dye, [[c+s-w, b+h-4], [c+s+w, b+h-4], [c+s+w*.4, b+h+26], [c+s-w*.6, b+h+12]], -3, 6, 0); }
    }

    // ---- the felled trunk: worn along its top by whoever tried before ----
    const R = 38, mid = top-R; rod(deck, BARK, [x(-.06), mid, 0], [x(.335), mid, 0], R, R, 14); box(deck, P.hide, x(.137), top-2, 3, x(.335)-x(-.06), 4, 26); cord(deck, P.linen, [[x(-.06), top-3, 14], [x(.33), top-3, 14]], 3, false);
    for (let i = 0; i<26; i++) { const u = -.05+r()*.37, a = r()*46; cord(deck, i%3 ? 0x241f1f : 0x514842, [[x(u), mid+20-a, 30], [x(u+.02+r()*.03), mid+18-a+r()*5, 31]], 3.4, false); }
    // The cut end: its rings, and the axe.
    rod(deck, P.wood, [x(.334), mid, 0], [x(.339), mid, 0], R-3, R-6, 14); for (const [u, h, l] of [[.052, 22, 60], [.247, 20, 44]] as const) { rod(deck, BARK, [x(u), mid-20, 14], [x(u)-l*.5, mid-h-l, 36], 11, 6, 8); }
    for (const u of [.012, .09, .17, .3]) egg(deck, PALE, x(u), mid-R-20, 6, 92, 26, 34);
    const axe = k.pin(.348, floor-.006, 2.98) as Group; const haft = new T.Group(); haft.rotation.z = -.5; axe.add(haft); rod(haft, P.wood, [0, 10, 0], [0, 178, 0], 6, 7); plate(haft, P.steel, [[-8, 26], [10, 30], [44, 40], [50, -8], [10, 2], [-8, 2]], -5, 10, 2);
    // Off it: drift, and a plank with ash on it.
    const a = [x(.33), top-3] as const, b = [x(.436), walk] as const, turn = Math.atan2(b[1]-a[1], b[0]-a[0]), long = Math.hypot(b[0]-a[0], b[1]-a[1]); box(deck, P.bark, (a[0]+b[0])/2, (a[1]+b[1])/2-8, -22, long+6, 14, 54, 0, turn); box(deck, P.linen, (a[0]+b[0])/2, (a[1]+b[1])/2-2, 2, long-10, 4, 8, 0, turn);
    k.ground(-.06, .43, floor+.07, P.shadow, DRIFT, 60); for (let i = 0; i<9; i++) egg(deck, i%2 ? PALE : DRIFT, x(-.03+i*.054), walk-72+r()*8, -16+i%3*6, 100+r()*50, 20+r()*14, 30);

    // ---- where he stands ----
    k.ground(.425, 1.06, floor, P.shadow, PALE); for (let u = .43; u<1.05; u += .036) { const h = 8+r()*20; egg(deck, i2(u) ? PALE : DRIFT, x(u), walk-8-h*.5, 6, 46+r()*30, h, 9); }
    for (const p of k.perches) { const h = y(p.y)-walk; rod(deck, BARK, [x(p.x)-184, y(p.y)-h/2-1, -14], [x(p.x)+184, y(p.y)-h/2-1, -14], h/2-1, h/2-1, 12); box(deck, P.hide, x(p.x), y(p.y)-3, -12, 366, 6, 30); rod(deck, P.wood, [x(p.x)-187, y(p.y)-h/2, -14], [x(p.x)-184, y(p.y)-h/2, -14], h/2-6); }

    // ---- the tree ----
    const tree = k.pin(.402, .75, 1.1) as Group; loft(tree, BARK, [[-30, 118, 90], [20, 74, 62], [120, 50, 46], [300, 44, 40], [430, 52, 44], [500, 38, 34]], 1, .13, 0, 16);
    for (const [c, z] of [[-150, 40], [-90, 90], [120, 80], [170, 20]] as const) cord(tree, BARK, [[c*.3, 46, z*.6], [c*.7, 12, z], [c*1.2, -26, z*1.1]], 17);
    type Limb = readonly [readonly Pt[], number]; const limbs: readonly Limb[] = [
      [[[-10, 400, 0], [-120, 500, 30], [-290, 540, 40], [-470, 520, 30], [-600, 560, 20]], 22], [[[10, 440, 0], [110, 560, 10], [230, 600, 20], [330, 580, 20]], 21], [[[0, 470, 0], [-20, 620, 0], [-70, 760, 0]], 22],
      [[[-200, 530, 34], [-250, 620, 20], [-240, 720, 10]], 12], [[[-440, 522, 32], [-500, 470, 30], [-560, 460, 30]], 9], [[[20, 330, 20], [120, 396, 50], [190, 400, 60]], 13], [[[200, 596, 18], [250, 680, 10], [330, 740, 0]], 11], [[[-30, 300, 10], [-120, 350, 40], [-180, 420, 40]], 10],
    ];
    for (const [pts, w] of limbs) { for (let i = 1; i<pts.length; i++) { const q = 1-(i-1)/pts.length*.8; rod(tree, BARK, pts[i-1]!, pts[i]!, w*q, w*(q-.2), 8); egg(tree, BARK, ...pts[i]!, w*(q-.19)); } const e = pts.at(-1)!, f = pts.at(-2)!; for (const t of [-.5, .4]) cord(tree, BARK, [e, [e[0]+(e[0]-f[0])*.3-t*30, e[1]+(e[1]-f[1])*.3+t*44+16, e[2]]], w*.16, false); }
    for (const [pts] of limbs.slice(0, 2)) for (let i = 1; i<pts.length; i++) { const m = pts[i]!, l = pts[i-1]!; egg(tree, PALE, (m[0]+l[0])/2, (m[1]+l[1])/2+17, m[2], Math.abs(m[0]-l[0])*.42, 6, 13, Math.atan2(m[1]-l[1], m[0]-l[0])); }

    // The boards. By the back truck, nose down, each one short of a piece.
    const board = (c: number, h: number, l: number, z: number, dye: number, bite: number, spin: number): T.Object3D => {
      const g = k.part(tree, c, h, z) as Group; cord(g, P.linen, [[0, 0, 0], [0, -l, 0]], 2.6, false); const d = new T.Group(); d.position.y = -l-104; d.rotation.y = spin; g.add(d);
      // One outline, and out of its side a mouthful.
      const w = 28, H = 112, q = bite; const edge: [number, number][] = [[-w, -H+26], [-w*.7, -H+8], [0, -H], [w*.7, -H+8], [w, -H+26]]; for (let i = 0; i <= 8; i++) { const t = i/8*Math.PI, u = q-38+76*i/8; edge.push([w-Math.sin(t)*34-(i%2)*6, u]); } edge.push([w, H-26], [w*.7, H-8], [0, H], [-w*.7, H-8], [-w, H-26]);
      plate(d, dye, edge, -3, 6, 1); plate(d, P.deep, edge.map(([a, b]) => [a*.92, b*.97] as [number, number]), -5, 2, 0); for (const s of [-1, 1]) { if (Math.abs(q-s*66)<34) continue; box(d, P.nickel, 0, s*66, 9, 34, 9, 12); for (const o of [-1, 1]) rod(d, P.wax, [o*20-5, s*66, 16], [o*20+5, s*66, 16], 9.5); }
      return g;
    };
    const hung = [board(-300, 538, 44, 44, 0x9c3f35, 30, -.3), board(-420, 524, 120, 38, 0x3f7f86, -24, .35), board(-196, 520, 150, 44, 0xa9a08c, -40, .5), board(-112, 494, 20, 42, 0x6a5a8c, 24, -.2), board(212, 598, 60, 28, 0x4c7a4a, -30, -.35), board(306, 584, 130, 26, 0xa35b2c, 34, .3), board(126, 560, 170, 30, 0x4b6791, 20, .1)];
    // His notice, and what is on the stake by it.
    const sign = leaned(k.part(tree, 6, 196, 60) as Group, 0, 0, 0, .3, .06); box(sign, P.bark, 0, 0, 0, 176, 84, 8, 2); words(sign, P.wax, 'IN SEASON', 0, 16, 6, 24, r); words(sign, P.wax, 'YOU', 0, -20, 6, 26, r); for (const c of [-76, 76]) egg(sign, P.nickel, c, 32, 6, 5);

    // Over it the block for the next one: planed, and nothing on it.
    const block = k.part(tree, 2, 324, 58) as Group; block.rotation.z = -.05; plate(block, P.hide, round(0, 0, 82, 22, .96), -10, 8, 2); plate(block, P.wood, round(0, 0, 73, 22), -2, 3, 1);

    // ---- his lantern on the short limb, and the edges: a trap, set; more stumps ----
    const lamp = k.part(tree, 186, 398, 60) as Group; cord(lamp, P.iron, [[0, 0, 0], [0, -34, 0]], 3, false); ring(lamp, P.iron, 0, -46, 0, 13, 3); loft(lamp, P.iron, [[-74, 23, 23], [-58, 7, 7]], 1, 0, 0, 10); loft(lamp, P.wick, [[-116, 15, 15], [-76, 17, 17]], 1, 0, 0, 10); loft(lamp, P.iron, [[-126, 22, 22], [-114, 20, 20]], 1, 0, 0, 10); for (const c of [-1, 1]) rod(lamp, P.iron, [c*19, -116, 8], [c*19, -72, 8], 2.4); const glow = halo(lamp, 170, [0, -96, 20], '1.,.6,.22', clock, .8);
    const trap = k.pin(.958, floor-.004, 2.9) as Group; for (const s of [-1, 1]) { const g = new T.Group(); g.rotation.x = s*.5-.1; trap.add(g); const n = 9; for (let i = 0; i<n; i++) { const t = i/(n-1)*Math.PI; plate(g, P.steel, [[Math.cos(t)*88-8, Math.sin(t)*64-4], [Math.cos(t)*88+8, Math.sin(t)*64-4], [Math.cos(t)*88, Math.sin(t)*64+22]], -3, 6, 0); } cord(g, P.iron, Array.from({ length: 9 }, (_, i): Pt => { const t = i/8*Math.PI; return [Math.cos(t)*88, Math.sin(t)*64, 0]; }), 6); } box(trap, P.iron, 0, 4, 0, 210, 9, 34); egg(trap, P.wax, 0, 14, 10, 20, 10, 12);
    const far = k.back(-1); for (const [c, h] of [[640, 60], [930, 90], [-1080, 70]] as const) { rod(far, 0x4c494a, [c, -250, 0], [c, -250+h, 0], 40, 34, 10); rod(far, PALE, [c, -250+h, 0], [c, -244+h, 0], 35, 30, 10); }
    bank(k.back(-1.6), 3000, 200, [0, -150, 0], clock, '.62,.62,.62', .5);

    return { play: {}, idle(time) { clock.value = time; if (time === 0) return; hung.forEach((g, i) => { g.rotation.z = .05*Math.sin(time*(.8+i*.07)+i*1.7); g.rotation.y = .22*Math.sin(time*.4+i*2.3); }); lamp.rotation.z = .06*Math.sin(time*1.1); glow.scale.setScalar(1+.05*Math.sin(time*9)*Math.sin(time*3.7)); } };
  },
};
const i2 = (u: number): boolean => Math.floor(u*97)%2 === 0;
export default set;
