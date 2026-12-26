// The corn market, where a man's share is weighed out in grain: his boots go in the one pan. The scales are as high as a
// house and have not been level since the draft. She comes down the sack chute from the loft.

import { box, cord, egg, loft, mesh, plate, ring, rod, type Pt } from '../materials.ts';
import { P } from '../palette.ts';
import { pierced, spoked } from '../citykit.ts';
import { turned } from '../front-parts.ts';
import type { Kit, SpotSet } from '../spot.ts';
import * as T from 'three';

type Group = ReturnType<Kit['pin']>;

/** What a sack is woven of. */
const HEMP = 0x6e6147;
/** A sack of grain stood up, `w` wide and `h` high: square at the foot, sewn shut flat across the top, an ear at each corner. */
function sack(p: Group, a: number, b: number, z: number, w: number, h: number, dye: number, lean = 0): void {
  const g = new T.Group(); g.position.set(a, b, z); g.rotation.z = lean; p.add(g);
  loft(g, dye, [[0, w*.42, w*.28], [h*.1, w*.49, w*.36], [h*.45, w*.5, w*.37], [h*.8, w*.45, w*.24], [h, w*.42, w*.05]], .55);
  for (const s of [-1, 1]) rod(g, dye, [s*w*.35, h*.93, 0], [s*w*.45, h*1.09, 0], w*.085, w*.055);
  rod(g, P.linen, [-w*.4, h*.985, w*.05], [w*.4, h*.985, w*.05], w*.018);
}
/** One tied at the neck, to hang by it. */
function tied(p: Group, a: number, b: number, z: number, w: number, h: number, dye: number): void {
  const g = new T.Group(); g.position.set(a, b, z); p.add(g);
  loft(g, dye, [[0, w*.42, w*.3], [h*.12, w*.52, w*.38], [h*.5, w*.44, w*.34], [h*.82, w*.24, w*.2], [h*.94, w*.11, w*.1], [h*1.16, w*.27, w*.12]], .8);
  ring(g, P.linen, 0, h*.94, 0, w*.11, w*.035, true);
}
/** An army boot, its heel at the group's zero. */
function boot(p: Group, a: number, b: number, z: number, s: number, turn: number, dye: number): void {
  const g = new T.Group(); g.position.set(a, b, z); g.rotation.set(0, turn, 0); g.rotation.z = Math.sin(turn*7)*.9; g.scale.setScalar(s); p.add(g);
  loft(g, dye, [[2, 11, 10], [14, 11, 10], [46, 13, 12]]); egg(g, dye, -17, 9, 0, 19, 10, 10); box(g, P.tyre, -13, 0, 0, 46, 6, 21); box(g, P.deep, 0, 47, 0, 20, 2, 18);
}

const set: SpotSet = {
  ground: 'street',
  skyline: { at: [60, -20] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, top = y(hero.y), walk = y(floor), U = .366;

    // ---- the scales: a post three men round, a beam of iron, two pans on chains ----
    const post = k.pin(U, .7, 1.5);
    box(post, P.stone, 0, 0, 0, 250, 56, 190); box(post, P.pewter, 0, 30, 0, 230, 9, 176); box(post, P.stone, 0, -34, 10, 310, 40, 230);
    loft(post, P.bark, [[30, 46, 46], [120, 34, 34], [520, 27, 27]], .7); for (const h of [66, 210, 390]) loft(post, P.iron, [[h-8, 42-h*.026, 42-h*.026], [h+8, 42-h*.026, 42-h*.026]], .7);
    plate(post, P.brass, [[-52, 506], [0, 420], [52, 506], [40, 508], [0, 444], [-40, 508]], 40, 5, 0); // the scale of it, an arc with one honest mark
    // The dial of it, under the arc, with nothing written on it: it says what the man with the key says.
    const dial = new T.Group(); dial.position.set(0, 366, 40); dial.rotation.x = Math.PI/2; post.add(dial); turned(dial, P.iron, [[78, -14], [78, 6], [70, 6], [70, 2], [0, 2]], 30); turned(dial, P.brass, [[80, -4], [82, 4], [80, 8], [76, 8]], 30);
    const beam = k.part(post, 0, 528, 34), ARM = 262;
    plate(beam, P.iron, [[-ARM-14, -8], [-ARM-14, 10], [-90, 24], [0, 40], [90, 24], [ARM+14, 10], [ARM+14, -8], [90, -10], [0, -20], [-90, -10]], -12, 24, 2);
    plate(beam, P.rubbed, [[-ARM, -1], [-90, 12], [0, 24], [90, 12], [ARM, -1], [90, 4], [0, 4], [-90, 4]], 14, 3, 0);
    rod(beam, P.brass, [0, 0, 10], [0, 0, 24], 17); plate(beam, P.brass, [[-5, 0], [5, 0], [1, -78], [-1, -78]], 18, 2, 0); for (const s of [-1, 1]) { rod(beam, P.brass, [s*ARM, 0, 8], [s*ARM, 0, 24], 10); }
    const pan = (s: number): Group => {
      const g = k.part(post, s*ARM, 528, 40), D = 268;
      for (const a of [-1, 0, 1]) cord(g, P.iron, [[0, 0, 0], [a*98, -D, a === 0 ? 74 : 22]], 3, false);
      for (let i = 1; i<7; i++) for (const a of [-1, 1]) ring(g, P.pewter, a*98*i/7, -D*i/7, 22*i/7, 5, 1.7);
      loft(g, P.rubbed, [[-D-44, 20, 16], [-D-36, 66, 50], [-D-14, 98, 74], [-D, 106, 80]], 1); ring(g, P.bronze, 0, -D, 0, 106, 4, true); mesh(g, P.deep, new T.CircleGeometry(98, 18).rotateX(-Math.PI/2), 0, -D-9, 0); g.children[g.children.length-1]!.scale.z = .75;
      ring(g, P.iron, 0, 4, 0, 11, 3.4);
      return g;
    };
    const left = pan(-1), right = pan(1);
    for (let i = 0; i<21; i++) { const lay = i<9 ? 0 : i<16 ? 1 : 2, a = (r()-.5)*(150-lay*44); boot(left, a, -272+lay*24+r()*5, (r()-.5)*70, .92+r()*.2, r()*6.3, [P.hide, P.scrap, P.boot, P.bark, P.drab][i%5]!); }
    // His own things, not yet in the other pan: a pack, a hat, a wheel.
    const his = k.part(right, 0, -274, 10);
    box(his, P.drab, -22, 28, 0, 66, 58, 40, 9, .1); box(his, P.hide, -22, 40, 22, 68, 8, 4, 0, .1); rod(his, P.khaki, [-56, 66, 0], [14, 72, 0], 13);
    const w = new T.Group(); w.position.set(48, 32, 12); w.rotation.y = .5; his.add(w); spoked(w, 34, 7, P.bark, P.scrap);
    loft(his, P.fern, [[60, 26, 24], [66, 17, 16], [82, 11, 10], [86, 2, 2]]); his.children[his.children.length-1]!.position.x = -20;
    his.visible = false;

    // ---- the granary she comes out of, and the one across ----
    const loftHouse = k.pin(.055, .73, 2.2);
    pierced(loftHouse, P.hide, [[-190, -40], [-190, 720], [176, 720], [176, -40]], [[[-60, 190], [-60, 470], [96, 470], [96, 190]]], -60, 50);
    for (let i = 0; i<13; i++) box(loftHouse, i%3 ? P.tomb : P.stain, -176+i*29, 610, -6, 25, 230, 5, 0, (r()-.5)*.02);
    for (const [a, b, w, h] of [[18, 482, 196, 22], [18, 180, 196, 16], [-72, 330, 18, 300], [108, 330, 18, 300]] as const) box(loftHouse, P.bark, a, b, -4, w, h, 26);
    box(loftHouse, P.deep, 18, 330, -160, 200, 300, 4); sack(loftHouse, -10, 192, -60, 84, 96, HEMP); sack(loftHouse, 62, 192, -90, 78, 90, P.khaki); sack(loftHouse, 24, 284, -80, 80, 80, HEMP, .2);
    box(loftHouse, P.bark, 120, 560, 60, 270, 26, 26); rod(loftHouse, P.iron, [236, 548, 60], [236, 500, 60], 3); ring(loftHouse, P.iron, 236, 552, 60, 19, 5); cord(loftHouse, P.linen, [[236, 572, 66], [252, 552, 66], [252, 390, 66]], 3.2, false);
    const hoist = k.part(loftHouse, 252, 392, 66); cord(hoist, P.iron, [[0, 0, 0], [12, -14, 0], [4, -28, 0], [-8, -20, 0]], 3.6, false); tied(hoist, 0, -112, 0, 70, 88, HEMP);
    const far = k.back(.3);
    for (const [a, w, h, dye] of [[420, 320, 400, P.shadow], [740, 260, 300, P.boot], [1050, 330, 440, P.shadow]] as const) {
      box(far, dye, a, -240+h/2, -30, w, h, 60); plate(far, P.deep, [[a-w/2-14, -240+h], [a-w*.3, -240+h+66], [a, -240+h+94], [a+w*.3, -240+h+66], [a+w/2+14, -240+h]], -60, 70, 0);
      for (let i = 0; i<3; i++) { box(far, P.deep, a, -180+i*120, 2, 62, 74, 4); box(far, P.hide, a+(i%2 ? 20 : -22), -180+i*120, 6, 30, 76, 4, 0, (r()-.5)*.1); box(far, P.stain, a, -222+i*120, 6, 82, 9, 20); }
      box(far, P.stain, a, -240+h+40, 30, 16, 16, 120);
    }

    // ---- what waits to be weighed, low and dark behind them ----
    const heap = k.back(2.3);
    for (let i = 0; i<20; i++) { const lay = i<11 ? 0 : 1, a = 150+(i-(lay ? 11 : 0))*96+(lay ? 44 : 0)+r()*14; if (lay && i%4 === 1) continue; sack(heap, a, -238+lay*78, -lay*10, 88, 82, [HEMP, P.hide, HEMP, P.stain][i%4]!, (r()-.5)*.16); }
    const cart = k.pin(.955, floor-.14, 2.4); cart.rotation.z = .06; spoked(cart, 138, 12, P.hide, P.scrap, [7], .08); box(cart, P.bark, -60, 40, -30, 330, 24, 20); for (let i = 0; i<4; i++) box(cart, P.stain, -190+i*74, 92, -34, 14, 120, 10); box(cart, P.stain, -80, 132, -34, 300, 12, 8);

    // ---- under her: the chute, two boards and a floor of them worn to glass by sacks ----
    const bend = .258, end = .432, drop = top-walk, line = (u: number): number => { const t = Math.min(1, Math.max(0, (u-bend)/(end-bend))); return walk+4+(drop-4)*(1-t*t*(3-2*t)*.35-t*.65); };
    const us = [-.05, .1, bend-.012, bend+.01, .29, .32, .35, .38, .405, end];
    for (let i = 1; i<us.length; i++) {
      const a = us[i-1]!, b = us[i]!, dx = x(b)-x(a), dy = line(b)-line(a), w = Math.hypot(dx, dy)+3, t = Math.atan2(dy, dx), cx = (x(a)+x(b))/2, cy = (line(a)+line(b))/2;
      box(deck, i%2 ? P.bark : P.stain, cx, cy-17, -5, w, 34, 9, 0, t); box(deck, P.gum, cx, cy-2, -4, w, 4, 11, 0, t); box(deck, P.hide, cx, cy-12, -28, w, 6, 40, 0, t);
      for (const s of [-1, 1]) egg(deck, P.nickel, cx+s*dx*.4, cy+s*dy*.4-16, 1, 2.6);
    }
    for (const [u, off] of [[.016, 0], [.09, 1], [.24, 0], [.335, 1]] as const) {
      const h = line(u)-34;
      box(deck, P.bark, x(u), (h+walk)/2-12, -18, 17, h-walk+24, 17); if (u<.3) rod(deck, P.hide, [x(u), walk+8, -14], [x(u+.07), h-4, -14], 6); void off;
    }
    // Grain that never got as far as a sack.
    for (let i = 0; i<9; i++) { const u = end+.004+r()*.05; egg(deck, P.gum, x(u), walk+1, -4+r()*4, 6+r()*13, 2+r()*4, 6); }
    k.ground(-.06, 1.06, floor, P.shadow, P.steps);
    for (let u = .02; u<1.05; u += .046) box(deck, P.deep, x(u), walk-28, 5, 3, 40, 2);
    // The low platform carts are weighed on.
    for (const p of k.perches) { const h = y(p.y)-walk, c = x(p.x); box(deck, P.bark, c, walk+h/2-3, -12, 404, h-6, 16); for (let i = 0; i<9; i++) box(deck, i%2 ? P.stain : P.hide, c-180+i*45, y(p.y)-5, -8, 43, 10, 20); for (const s of [-1, 1]) box(deck, P.iron, c+s*196, walk+h/2, -2, 12, h, 6); }

    // Down with a bump on the other side, and it hums before it is still.
    const level = (a: number) => { beam.rotation.z = a; left.position.set(-ARM*Math.cos(a), 528-ARM*Math.sin(a), 40); right.position.set(ARM*Math.cos(a), 528+ARM*Math.sin(a), 40); };
    const FULL = .17; let still = true;
    level(FULL);
    return {
      play: { scales: (t) => {
        his.visible = t>0; still = t<=0; his.position.y = -274+170*Math.max(0, 1-t/.22)**2;
        const q = Math.max(0, (t-.2)/.8), fall = Math.min(1, q/.4)**2, hum = q>.4 && q<1 ? .05*Math.sin((q-.4)*34)*(1-q) : 0;
        level(FULL-2*FULL*fall+hum);
      } },
      idle(time) {
        if (still) level(FULL+(time === 0 ? 0 : .006*Math.sin(time*1.1)));
        hoist.rotation.z = time === 0 ? .02 : .03*Math.sin(time*.9);
      },
    };
  },
};
export default set;
