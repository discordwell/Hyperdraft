// The Larder: four shelves up into the dark, and on them what the Greedyguts put by. Tinned men's boots, mostly. She rides
// the second shelf. Each has something of his own that he would miss: hams, a cash tin, knives, jars.

import * as T from 'three';
import { box, cord, egg, loft, plate, ring, rod, type XY } from '../materials.ts';
import { P } from '../palette.ts';
import type { SpotSet } from '../spot.ts';
import { bank, halo, leaned, push, words, type Clock, type Group } from '../front-parts.ts';

const BOOT: XY[] = [[-15, 30], [4, 30], [5, 2], [24, -6], [31, -18], [30, -27], [-16, -27]];

/** A tin, and on its label what is in it. */
function tin(p: T.Object3D, x: number, y: number, z: number, s: number, dye: number, turn = 0): void {
  const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(s); g.rotation.y = turn; p.add(g);
  loft(g, P.nickel, [[0, 43, 43], [4, 45, 45], [8, 42, 42], [100, 42, 42], [104, 45, 45], [108, 43, 43], [109, 38, 38]], 1, 0, 0, 18);
  loft(g, dye, [[16, 43.4, 43.4], [92, 43.4, 43.4]], 1, 0, 0, 18); plate(g, P.wax, [[-26, 24], [26, 24], [26, 84], [-26, 84]], 40, 4, 0);
  const boot = new T.Group(); boot.position.set(-3, 53, 45); boot.scale.setScalar(.82); g.add(boot); plate(boot, P.deep, BOOT, 0, 3, 1); box(boot, P.rubbed, 7, -29, 2, 48, 5, 3); for (let i = 0; i<3; i++) box(boot, P.wax, -1, 20-i*10, 3, 9, 2, 2);
}
/** A ham by its bone. */
function ham(p: T.Object3D, x: number, y: number, z: number, s: number): void {
  const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(s); p.add(g);
  cord(g, P.linen, [[0, 34, 0], [4, 14, 2], [0, 0, 0]], 2.4, false); loft(g, P.wax, [[4, 7, 7], [-20, 5, 5], [-28, 9, 9]], 1, 0, 0, 8);
  loft(g, 0x8a4a3e, [[-26, 10, 10], [-48, 24, 22], [-88, 42, 36], [-120, 40, 34], [-140, 22, 20], [-146, 0, 0]], 1, .03, 0, 14); for (const a of [-60, -92, -116]) ring(g, P.linen, 0, a, 0, a === -60 ? 31 : 43, 2.4, true);
}
/** A jar with something in it that has fingers. */
function jar(p: T.Object3D, x: number, y: number, z: number, s: number, dye: number): void {
  const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(s); p.add(g);
  loft(g, dye, [[0, 34, 34], [6, 38, 38], [82, 38, 38], [94, 29, 29], [102, 29, 29]], 1, 0, 0, 16); loft(g, P.linen, [[100, 34, 34], [112, 33, 33], [116, 26, 26]], 1, .1, 0, 14); ring(g, P.bark, 0, 100, 0, 32, 3, true);
  for (let i = 0; i<4; i++) cord(g, P.wax, [[-13+i*8, 18, 36], [-17+i*10, 40, 39], [-15+i*9, 56+(i%2)*9, 38]], 3.6, false); egg(g, P.wax, -2, 18, 34, 17, 12, 6);
}

const set: SpotSet = {
  ground: 'none',
  skyline: { at: [0, 400], without: ['future:tracked-battery', 'future:searchlight', 'future:drop-ship'] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, clock: Clock = { value: 0 }, walk = y(floor), top = y(hero.y);

    // ---- the store: a wall with its tiles, a long way back, and rails of meat running to the one bulb ----
    const wall = k.back(-11);
    box(wall, P.dusk, 0, 0, -60, 4200, 2200, 40); for (let b = -8; b<9; b++) box(wall, P.shadow, 0, b*62, -38, 4200, 3, 3); for (let a = -20; a<21; a++) box(wall, P.shadow, a*98, 0, -38, 3, 1000, 3);
    // A floor of slabs, sluiced, the joins running away.
    const slab = k.back(-.5); box(slab, P.dusk, 0, -262, -900, 4600, 12, 2600); for (let a = -9; a<10; a++) { const g = new T.Group(); g.position.set(a*240+40, -255, -900); slab.add(g); box(g, P.shadow, 0, 0, 0, 7, 2, 2600); } for (let b = 0; b<8; b++) box(slab, P.shadow, 0, -255, 200-b*250, 4600, 2, 9);
    // Sides of something, each on its hook, further and further off.
    for (const [z, n, s, dye] of [[-7.5, 15, .5, P.vein], [-4.4, 11, .72, P.vein], [-2, 7, 1, P.purple]] as const) {
      const row = k.back(z), high = 300-(-z)*14; rod(row, P.shadow, [-1500, high, 0], [1500, high, 0], 8);
      for (let i = 0; i<n; i++) { const a = -140+(i-n*.28)*(1720/n)+(r()-.5)*40, g = new T.Group(); if (a>150 && a<330) continue; g.position.set(a, high, 0); g.scale.setScalar(s*1.5); g.rotation.set(0, r()*2, (r()-.5)*.08); row.add(g);
        cord(g, P.iron, [[0, 6, 0], [10, -14, 0], [0, -30, 0]], 4, false); loft(g, dye, [[-24, 10, 8], [-44, 24, 15], [-100, 36, 20], [-170, 40, 24], [-220, 30, 20], [-256, 15, 12], [-262, 0, 0]], 1, .09, 0, 12); for (let j = 0; j<5; j++) cord(g, P.bruise, [[-26, -90-j*22, 14], [0, -96-j*22, 22], [26, -88-j*22, 14]], 2.6, false); }
    }
    const bulb = k.pin(.732, .4, -9) as Group; cord(bulb, P.deep, [[0, 700, 0], [0, 18, 0]], 3, false); egg(bulb, P.flare, 0, 0, 0, 9, 12, 9); const glow = halo(bulb, 330, [0, 0, 10], '.42,.62,.86', clock, .62); halo(bulb, 60, [0, 0, 14], '.9,1.,1.', clock, .9);

    // ---- the shelving: uprights of dug-up rail, planks of floorboard ----
    const high = [floor+.012, hero.y, .262, .075], right = [.42, .372, .43, .4];
    for (const u of [.012, .262]) for (const z of [-46, 14]) if (z<0 || u<.1) box(deck, P.iron, x(u), 160, z-26, 24, 1300, 20);
    for (const u of [.012, .262]) for (const v of high.slice(2)) box(deck, P.scrap, x(u), y(v)-24, -44, 40, 12, 70);
    // Hers. It holds whatever comes off it.
    box(deck, P.bark, x(.156), top-13, -26, x(.372)-x(-.06), 26, 60, 5); box(deck, P.rubbed, x(.156), top-3, 2, x(.372)-x(-.06), 6, 10); for (let u = -.04; u<.37; u += .052) box(deck, P.tomb, x(u), top-14, 5, 3, 22, 2);
    // Its price, so to speak: labels on the edge.
    for (const [u, t] of [[.045, 'BOOTS'], [.3, 'MORE BOOTS']] as const) { const g = k.pin(u, hero.y+.017, 3.24) as Group; box(g, P.vellum, 0, 0, 0, t.length*13+18, 25, 3, 0, (r()-.5)*.05); words(g, P.deep, t, 0, 0, 3, 14, r); }
    // Off it: a pair of steps for reaching the top one, which does not.
    for (let i = 0; i<3; i++) { const u = .386+i*.019, v = hero.y+(floor-hero.y)*(i+.6)/3.3; box(deck, P.bark, x(u), y(v)-7, -20, 60, 13, 44); box(deck, P.rubbed, x(u), y(v)-2, 3, 60, 4, 4); } for (const s of [-34, -8]) { const g = new T.Group(); g.position.set(x(.405), (top+walk)/2-16, s); g.rotation.z = -.95; deck.add(g); box(g, P.tomb, 0, 0, 0, 190, 13, 8); }

    // Three that come down, plank and all; and what is on the back of hers.
    const racks = [3, 2, 0, 1].map((n) => {
      const at = k.part(root(), 0, 0, 0) as Group; return { n, at };
    });
    function root(): Group { return k.pin(.012, .5, 2.6) as Group; }
    // The store's own scale: a thousandth of the picture's height at the shelves' depth, from their left end.
    const wide = (u: number): number => (u-.012)*2526, up = (v: number): number => (.5-v)*1000;
    for (const { n, at } of racks) {
      const plank = up(high[n]!), end = wide(right[n]!); at.position.y = plank;
      if (n !== 1) { box(at, P.bark, end/2-60, -13, -20, end+120, 26, 130, 5); box(at, P.rubbed, end/2-60, -4, 46, end+120, 7, 8); }
      if (n === 3) {
        // The top: jars, and tins nobody has counted.
        for (let i = 0; i<3; i++) jar(at, 610+i*96+(r()-.5)*16, 0, 0, 1.02, [P.fern, P.stain, P.green][i]!); for (let i = 0; i<4; i++) tin(at, 40+i*104, 0, -6, 1, [P.blue, P.lip, P.fern, P.blue][i]!, (r()-.5)*.5); 
      } else if (n === 2) {
        // Hams along its edge, so that he passes them; tins over them.
        for (let i = 0; i<4; i++) ham(at, 690+i*92, -20, 24, .86+r()*.2); for (const [a, d] of [[60, P.lip], [160, P.blue], [470, P.fern], [572, P.lip], [676, P.blue], [782, P.fern], [886, P.lip]] as const) tin(at, a, 0, -8, 1, d, (r()-.5)*.5); tin(at, 624, 109, -14, 1, P.blue, .2); tin(at, 834, 109, -14, .98, P.lip, -.3);
      } else if (n === 0) {
        // The cash tin, padlocked, with what would not go in.
        for (let i = 0; i<3; i++) tin(at, 70+i*110, 0, -4, .9, [P.blue, P.fern, P.lip][i]!, r()*.5); box(at, P.darkGreen, 560, 42, 6, 190, 84, 90, 8); box(at, P.green, 560, 90, 6, 196, 20, 96, 8); box(at, P.brass, 560, 60, 55, 30, 34, 10, 4); ring(at, P.nickel, 560, 84, 56, 12, 4); for (let i = 0; i<9; i++) egg(at, P.brass, 676+r()*90, 4+r()*3, 10+r()*40, 13, 3, 13); for (let i = 0; i<4; i++) loft(at, P.brass, [[i*6, 13, 13], [i*6+5, 13, 13]], 1, 0, 0, 10).position.set(700, 0, 30);
      } else {
        // The Cook's knives, stuck in the back of her shelf where he left them.
        for (const [a, h, t] of [[640, 150, .06], [700, 190, -.05], [764, 164, .1], [826, 128, -.12]] as const) { const g = new T.Group(); g.position.set(a, 0, -30); g.rotation.z = t; at.add(g); plate(g, P.steel, [[-17, 6], [15, 6], [19, h*.6], [-13, h*.62], [-19, h*.3]], 0, 5, 1); rod(g, P.hide, [2, h*.6, 2], [2, h, 2], 10, 11); for (const q of [.72, .88]) egg(g, P.brass, 2, h*q, 13, 3.4); }
        tin(at, -30, 0, -36, 1, P.lip, .3);
      }
    }

    // And a chest of them at the end of hers, that nobody has got the lid off yet. It goes with her shelf.
    const chest = k.part(k.pin(.336, hero.y, 2.6)) as Group; box(chest, 0x8a6a44, 0, 77, -8, 168, 154, 92, 5); for (const b of [51, 103]) box(chest, P.bark, 0, b, 38.5, 164, 3, 1.5); for (const b of [4, 150]) box(chest, P.wood, 0, b, 30, 174, 10, 24, 2); for (const a of [-76, 76]) for (const b of [25, 77, 129]) egg(chest, P.nickel, a, b, 39, 3.2);

    // ---- where they stand: a loading step, wet; crates of it for the one behind ----
    k.ground(.425, 1.06, floor, P.shadow, P.steel); for (let u = .44; u<1.05; u += .047) { box(deck, P.deep, x(u), walk-26, 5, 3, 34, 3); if (r()<.5) loft(deck, P.frost, [[walk-10, 9, 4], [walk-24-r()*26, 3, 2], [walk-54, 0, 0]], 1, 0, 0, 6).position.set(x(u)+30, 0, 4); }
    for (const p of k.perches) { const h = y(p.y)-walk; for (const s of [-1, 1]) { box(deck, P.bark, x(p.x)+s*92, walk+h/2, -16, 176, h, 26); for (const c of [-1, 0, 1]) box(deck, P.tomb, x(p.x)+s*92, walk+h/2+c*h*.31, -1, 178, 3, 3); } box(deck, P.rubbed, x(p.x), y(p.y)-3, -12, 366, 6, 30); }
    // The door they came in by, at the end: thick as a wall, a wheel to shut it.
    const door = k.pin(1.0, .75, 1.6) as Group; box(door, P.steel, 60, 380, -30, 260, 860, 60, 14); box(door, P.iron, 40, 380, 10, 206, 800, 40, 12); for (const b of [120, 640]) box(door, P.scrap, -30, b, 36, 130, 34, 18, 6); ring(door, P.rubbed, -6, 390, 52, 58, 9); for (const a of [0, 1.05, 2.1]) rod(door, P.rubbed, [-6-Math.cos(a)*56, 390-Math.sin(a)*56, 52], [-6+Math.cos(a)*56, 390+Math.sin(a)*56, 52], 6);
    const note = leaned(k.pin(.965, .3, 1.95) as Group, 0, 0, 0, .28, -.05); box(note, P.vellum, 0, 0, 0, 118, 92, 3); words(note, P.lip, 'ASK', 0, 22, 4, 30, r); words(note, P.lip, 'COOK', 0, -18, 4, 30, r);
    // Cold lying on the floor.
    bank(k.back(.3), 2800, 170, [0, -190, 0], clock, '.34,.46,.6', .5); const breath = bank(k.back(-3), 3000, 210, [0, -150, 0], clock, '.24,.36,.52', .55);

    const drop = (i: number, s: number): void => {
      const { n, at } = racks[i]!, plank = up(high[n]!), tip = Math.min(1, s*3), fall = Math.max(0, (s-.24)/.76);
      at.rotation.z = -.34*tip*tip-(n === 1 ? .9*fall : .5*fall); at.position.set(n === 1 ? 120*fall : 60*fall, plank-1500*fall*fall, 0); at.visible = s<1;
      if (n === 1) { chest.rotation.z = -1.3*fall; chest.position.set(150*fall, -1500*fall*fall, 0); chest.visible = s<1; }
    };
    return { play: { shelves: (t) => racks.forEach((_, i) => drop(i, Math.min(1, Math.max(0, t*4-i)))) },
      idle(time) { clock.value = time; push(glow, time === 0 ? 1 : (Math.sin(time*31)>.97 || Math.sin(time*1.3)>.995 ? .55 : 1)); push(breath, 1); } };
  },
};
export default set;
