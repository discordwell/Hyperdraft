// Bad News: the lord's post room. Nobody he owns gets letters, so everything ever sent to one of them is here: put up in
// its hole in the wall, and lately only shovelled in under the slot. She rides the sorting bench.

import * as T from 'three';
import { box, egg, loft, plate, rod, type Paint } from '../materials.ts';
import { across, flat, footAt, letters, plain, shine, written } from '../museum.ts';
import { PHONE_WIDE } from '../../spots.ts';
import { P } from '../palette.ts';
import type { SpotSet } from '../spot.ts';

const WOOD = 0x4a4038, DARK = 0x231f1e, PAPER = [0xb3ab95, 0x9c937e, 0xc2bba6, 0x8f8a80, 0xa89878] as const;
/** The same in the light under the skylight: what lies in the heap. */
const HEAP = [0x9f9884, 0x7f7866, 0xb4ac96, 0x6c685e, 0x92856a].map(plain);

/** A letter lying flat to us, its flap and its stamp to be seen or not. */
function letter(p: T.Object3D, x: number, y: number, z: number, w: number, tilt: number, dye: Paint, face: boolean): void {
  const g = new T.Group(); p.add(g); g.position.set(x, y, z); g.rotation.z = tilt;
  box(g, dye, 0, 0, 0, w, w*.62, 2.4);
  if (face) { box(g, P.scar, w*.34, w*.17, 2, w*.17, w*.19, 1); box(g, P.shadow, -w*.12, -w*.04, 2, w*.42, 1.6, 1); box(g, P.shadow, -w*.16, -w*.13, 2, w*.34, 1.6, 1); }
  else for (const s of [-1, 1]) box(g, P.hide, s*w*.24, w*.12, 2, w*.56, 1.7, 1, 0, s*.52);
}

const set: SpotSet = {
  ground: 'none',
  skyline: { at: [0, 40], without: ['future:plinth-fields', 'future:rib-conduits'] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, top = y(hero.y), walk = y(floor), end = .374, clock = { value: 0 }, street = k.back(0);
    const paper = () => PAPER[Math.floor(r()*PAPER.length)]!;

    // ---- the floor, boards with post trodden into them ----
    k.ground(-.06, 1.06, floor, DARK, P.hide);
    for (let u = -.04; u<1.05; u += .062) box(deck, P.deep, x(u), walk-60, -7, 3, 96, 8);
    for (let i = 0; i<8; i++) flat(street, i%2 ? WOOD : P.bark, floor, [[-.1, 1.86+i*.28], [1.1, 1.86+i*.28], [1.3, 2.13+i*.28], [-.3, 2.13+i*.28]], 1.5);
    for (let i = 0; i<26; i++) { const u = .46+r()*.56, d = 2+r()*1.5, a = .012+r()*.008; flat(street, paper(), floor, [[u, d], [u+a, d+r()*.04], [u+a*.8, d+.11], [u-a*.2, d+.09]], .9); }
    for (const p of k.perches) { const h = y(p.y)-walk, c = x(p.x); for (const s of [-1, 1]) { box(deck, P.hide, c+s*108, walk+h/2-3, -16, 206, h-6, 30); box(deck, P.scrap, c+s*108, walk+h*.5, 0, 190, 5, 3); } box(deck, P.bark, c, y(p.y)-4, -14, 440, 8, 34); }

    // ---- the wall: a hole for everybody he ever owned, and what was sent to each ----
    const z = -.7, wall = k.back(z), foot = 500-1000*footAt(floor, z), rise = 404, n = 30, rows = 9, h = (rise-foot-26)/rows, w = 2560/n, left = -1290;
    box(wall, DARK, 0, (foot+rise)/2, -26, 2700, rise-foot, 8);
    for (let j = 0; j<=rows; j++) box(wall, WOOD, 0, foot+26+j*h, -4, 2700, 9, 44);
    for (let i = 0; i<=n; i++) box(wall, WOOD, left+i*w, (foot+rise)/2, -4, 8, rise-foot, 40);
    for (let i = 0; i<n; i++) for (let j = 0; j<rows; j++) {
      const a = left+(i+.5)*w, b = foot+26+j*h+5, quiet = a>120, m = 1+Math.floor(r()*(quiet ? 1.7 : 2.8));
      if (r()<.16) continue;
      for (let q = 0; q<m; q++) { const t = 26+r()*22; box(wall, quiet ? P.ash : paper(), a+(r()-.5)*30, b+t*.5, 2+q*5, 46+r()*18, t, 3, 0, (r()-.5)*.5); }
    }
    box(wall, P.hide, 0, rise+18, 4, 2700, 40, 54); box(wall, P.brass, 0, rise-4, 22, 2700, 4, 14); box(wall, P.shadow, 0, rise+70, -10, 2700, 70, 30);
    // The ladder on its rail, stopped where the last man gave up.
    const ladder = k.back(.2); for (const s of [-1, 1]) rod(ladder, P.hide, [across(.735)+s*26-34, -210, 30], [across(.735)+s*26+26, 392, -10], 5); for (let i = 0; i<14; i++) box(ladder, P.hide, across(.735)-30+i*4.3, -186+i*42, 28-i*2.8, 50, 6, 6);

    // ---- the slot it all comes in by: a brass mouth as wide as a door, and the heap under it ----
    const slot = k.pin(.398, .265, 1.55);
    plate(slot, P.bark, [[-214, -150], [-214, 130], [-170, 168], [170, 168], [214, 130], [214, -150]], -44, 34, 4);
    plate(slot, P.brass, [[-190, -84], [-190, 84], [-160, 112], [160, 112], [190, 84], [190, -84], [160, -110], [-160, -110]], -8, 12, 4);
    box(slot, plain(0x08080b), 0, 4, 8, 296, 92, 4); const flap = k.part(slot, 0, 54, 14); flap.rotation.x = -.86; box(flap, P.bronze, 0, -46, 0, 300, 92, 7); box(flap, P.brass, 0, -88, 5, 110, 9, 8);
    for (const a of [-170, 170]) for (const b of [-78, 78]) egg(slot, P.nickel, a, b, 8, 9);
    written(slot, 330, 44, [0, 85, 14], (c) => letters(c, 'NOT KNOWN HERE', 165, 24, 46, 320, '#2b2213'));
    const heap = k.pin(.398, floor-.012, 2.2), high = 296;
    loft(heap, P.hide, [[-14, 262, 90], [70, 190, 70], [160, 110, 48], [250, 56, 30], [high, 26, 16]], 1, .06, 0, 10);
    for (let i = 0; i<82; i++) { const v = r()**1.25, s = (1-v)**1.12*252+20, a = (r()*2-1)*s; letter(heap, a, v*(high-10)-4, 26+(1-Math.abs(a)/s)*70*(1-v*.6)+r()*8, 48+r()*26, (r()-.5)*1.5-a*.0016, HEAP[i%5]!, i%4 === 0); }
    for (let i = 0; i<9; i++) letter(slot, -110+i*28, -30-r()*66, 26+r()*16, 46, (r()-.5)*1.8, HEAP[i%5]!, i%3 === 0);
    // One too big for the slot, stuck in it for good, sealed.
    const stuck = new T.Group(); stuck.position.set(6, -34, 94); stuck.rotation.set(-.12, 0, .04); slot.add(stuck); box(stuck, plain(0xb3a681), 0, 0, 0, 232, 146, 5, 1); for (const s of [-1, 1]) box(stuck, plain(0x8f8464), s*56, 34, 3, 134, 2.6, 1, 0, s*.57); plate(stuck, plain(0x7c2c34), [[-13, -9], [-15, 5], [-4, 14], [9, 12], [15, 1], [8, -12]], 3, 2, 0);
    // Two sacks nobody has opened.
    for (const [a, s, t] of [[-196, 1, .12], [206, .9, -.16]] as const) { const g = new T.Group(); heap.add(g); g.position.set(a, -8, 88); g.scale.setScalar(s); g.rotation.z = t; loft(g, P.khaki, [[0, 40, 30], [14, 54, 38], [78, 50, 36], [120, 24, 18], [132, 13, 11], [150, 26, 18]], .9, .05, 0, 9); loft(g, P.scrap, [[126, 15, 13], [136, 15, 13]], 1, 0, 0, 7); box(g, P.linen, 0, 66, 40, 40, 24, 2, 0, .1); }

    // ---- the sorting bench ----
    const wide = x(end)-x(-.06), mid = (x(end)+x(-.06))/2;
    box(deck, P.bark, mid, top-9, -24, wide, 18, 60); box(deck, P.wood, mid, top-2, 4, wide, 4, 5); box(deck, P.stain, mid, top-27, -10, wide-16, 18, 26);
    for (const u of [-.01, .108, .226, .356]) box(deck, P.bark, x(u), (top+walk)/2-14, -14, 22, top-walk-28, 28);
    box(deck, P.hide, mid, walk+26, -24, wide-30, 9, 40);
    for (let i = 0; i<10; i++) { const c = x(-.03)+i*78; box(deck, P.stain, c, top-31, 4, 66, 22, 3); box(deck, P.brass, c, top-31, 7, 22, 8, 3); }
    for (const [u, dye] of [[.048, P.khaki], [.17, P.linen], [.29, P.khaki]] as const) { loft(deck, dye, [[walk+30, 60, 18, x(u), -26], [walk+48, 70, 22, x(u), -26], [walk+82, 52, 18, x(u), -26], [walk+92, 20, 10, x(u), -26]], .9, .05, 0, 8); }
    // On the back of it, against the wall: a scale, a spike with what was returned, a lamp.
    const shelf = k.pin(.31, hero.y+.006, 2.72); box(shelf, P.iron, 0, 8, 0, 66, 16, 40); rod(shelf, P.brass, [0, 16, 0], [0, 66, 0], 4); plate(shelf, P.brass, [[-42, 66], [42, 58], [42, 63], [-42, 71]], -3, 6, 0); for (const s of [-1, 1]) loft(shelf, P.brass, [[34+s*-3, 5, 5, s*40], [40+s*-3, 19, 14, s*40]], 1, 0, 0, 8);
    const spike = k.pin(.056, hero.y+.006, 2.72); rod(spike, P.iron, [0, 0, 0], [0, 108, 0], 2.4, 1); for (let i = 0; i<9; i++) box(spike, PAPER[i%5]!, (r()-.5)*7, 9+i*9, 0, 52, 2.6, 30, 0, (r()-.5)*.2);

    // ---- the skylight over it, grey, and never washed ----
    const pane = k.back(2.1);
    for (const [u, q, s] of [[.42, 640, .3], [.08, 420, .16]] as const) { const m = shine(pane, q, 980, [across(u), 90, 0], [.66, .76, .8], `s=${s}*(1.-smoothstep(.25,1.,abs(q.x)))*smoothstep(.05,.75,st.y)*(.75+1.1*(texture2D(smog,st*vec2(.5,.13)+vec2(0.,time*.002)).r-.5));`, clock); m.rotation.z = -.2; }

    // ---- the one letter that is for somebody ----
    const held = k.pin(.5, .26, 2.9), post = k.part(held); letter(post, 0, 0, 0, 84, 0, plain(0xe9dfc4), true);
    post.visible = false;
    return {
      play: {
        letter(t, where = { x: .87, y: floor }) {
          // Out of its hole, across over their heads from side to side, and down into his hand.
          const e = t*t*(3-2*t), side = Math.sin(t*12)*(1-t);
          post.visible = t>0 && t<1; k.move(held, { x: .47+(where.x-.02-.47)*e+.02*side, y: .2+(where.y-.27-.2)*e**2.4 });
          post.rotation.set(.7*Math.sin(t*15)*(1-t), .5*side, .7*side);
        },
      },
      // Out from under her line on a phone.
      fit(wide) { k.move(slot, { x: .398, y: wide > PHONE_WIDE ? .345 : .265 }); },
      idle(time) { clock.value = time; flap.rotation.x = -.86+(time === 0 ? 0 : .02*Math.sin(time*2.1)); },
    };
  },
};
export default set;
