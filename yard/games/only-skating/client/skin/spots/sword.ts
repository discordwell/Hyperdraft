// The Oathless: the statue their order swore on, brought here in pieces. The hand is as big as a bus, and it has let go of
// the sword. She rides the flat of the blade. The feet still stand on their stone, with what was promised cut into it.

import * as T from 'three';
import { box, cord, egg, loft, plate, rod, type Pt, type XY } from '../materials.ts';
import { across, flat, footAt, letters, plain, shine, written } from '../museum.ts';
import { P } from '../palette.ts';
import type { Kit, SpotSet } from '../spot.ts';

const STONE = 0x6d7780, PALE = 0x8a949c;

/** A finger of three joints from its root, each turned a little further; `left`: how many of them it has left. Gives back what folds it, 0 as it was let go and 1 shut on the palm. */
function finger(k: Kit, p: T.Object3D, at: Pt, long: number, thick: number, lean: number, curl: number, left: number): (t: number) => void {
  let g = k.part(p, ...at); g.rotation.z = lean;
  const joints: { readonly g: T.Group; readonly from: number }[] = [{ g, from: 0 }];
  for (let i = 0; i<left; i++) {
    const l = long*[.44, .32, .26][i]!, w = thick*(1-i*.1), last = i === left-1;
    loft(g, i%2 ? PALE : STONE, last && left<3 ? [[-4, w*.94, w*.8], [l*.5, w, w*.84], [l*.62, w*.86, w*.7], [l*.7, w*.4, w*.4]] : [[-6, w*.92, w*.78], [l*.3, w*.96, w*.82], [l*.86, w*.88, w*.76], ...(last ? [[l*1.04, w*.66, w*.56], [l*1.14, w*.22, w*.2]] as [number, number, number][] : [[l, w*.9, w*.78]] as [number, number, number][])], .82, 0, 0, 10);
    box(g, P.shadow, 0, l*.02, w*.72, w*1.5, 4, 5); if (i<2) box(g, P.shadow, 0, l*.6, w*.78, w*1.1, 2.6, 3);
    if (last && left<3) for (let j = 0; j<2; j++) rod(g, P.scrap, [(j-.5)*w*.7, l*.6, 0], [(j-.5)*w*.9, l*.6+34+j*16, 6], 2.6);
    if (last) break;
    const next = k.part(g, 0, l, 0); next.rotation.set(curl, 0, lean*.12); g = next; joints.push({ g, from: curl });
  }
  return (t) => joints.forEach((j, i) => { j.g.rotation.x = j.from+(SHUT[i]!-j.from)*t; });
}
/** How far each joint of a finger turns as it shuts. */
const SHUT = [1.25, 1.7, 1.35] as const;

const set: SpotSet = {
  ground: 'street',
  skyline: { at: [-30, 4], without: ['future:plinth-fields'] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, top = y(hero.y), walk = y(floor), clock = { value: 0 }, street = k.back(0);

    // ---- the flags it was set down on, and some of them went ----
    k.ground(-.06, 1.06, floor, P.stone, P.pewter);
    for (let u = -.03; u<1.05; u += .096) box(deck, P.deep, x(u), walk-64, -7, 3.4, 112, 8);
    for (const [u, d, a, l] of [[.36, 2, .2, 1], [.44, 2.4, -.5, 1.3], [.5, 2.2, .9, .8], [.33, 2.7, 1.4, 1]] as const) for (let i = 0; i<3; i++) { const t = a+i*.5, q = .05*l*(1-i*.2); flat(street, P.deep, floor, [[u, d], [u+q*Math.cos(t), d+q*7*Math.sin(t)], [u+q*Math.cos(t)*.96+.002, d+q*7*Math.sin(t)+.03]], .8); }

    // ---- the sword, flat on what it broke, its point towards them ----
    const guard = .03, hilt = x(guard), end = .328, tip = x(.418), h = 58, w = x(end)-hilt, m = (x(end)+hilt)/2, bright = plain(0xb9d2de), sheen = plain(0x55707f);
    box(deck, P.steel, m, top-6, -20, w, 12, 46); plate(deck, P.steel, [[hilt, top-2], [x(end), top-2], [tip, top-h*.62], [x(end)-30, top-h], [hilt, top-h]], -24, 20, 2);
    box(deck, bright, m, top-2.4, 4, w, 4.8, 3); plate(deck, bright, [[x(end), top], [tip+3, top-h*.62], [tip-10, top-h*.62], [x(end)-3, top-6]], 1, 3, 0);
    // Two bevels, the upper one lit, and the groove between them with the same crack in it that his own has.
    plate(deck, plain(0x8ba3b0), [[hilt, top-5], [x(end)-4, top-5], [tip-8, top-h*.6], [x(end)-20, top-22], [hilt, top-22]], 0, 2, 0); plate(deck, plain(0x46586a), [[hilt, top-36], [x(end)-30, top-36], [tip-8, top-h*.62], [x(end)-32, top-h+2], [hilt, top-h+2]], 0, 2, 0);
    plate(deck, plain(0x1d2530), [[hilt, top-22], [x(end)-20, top-22], [x(end)+34, top-h*.52], [x(end)-30, top-36], [hilt, top-36]], 0, 2, 0); box(deck, sheen, m-10, top-h+2, 1, w-30, 4, 3);
    const crack = Array.from({ length: 12 }, (_, i): Pt => [hilt+36+i*(w-60)/11, top-29+(i%2 ? 5 : -5), 4]); cord(deck, plain(0x5a3c94), crack, 3.2, false); cord(deck, plain(0xb497e6), crack.map(([a, b, c]): Pt => [a, b, c+2]), 1.2, false);
    // Notches in the edge of it, and one place they welded.
    for (let i = 0; i<7; i++) plate(deck, P.deep, [[-9, -1], [9, -1], [2, 12]].map(([a, b]): XY => [hilt+70+i*84+r()*34+a!, top-h+b!]), 2, 3, 0);
    for (let i = 0; i<8; i++) egg(deck, P.scrap, x(.262)+(i%2)*6, top-8-i*6, 3, 6, 5, 4);
    // The guard, broad as a gate, and the grip going off out of the picture.
    plate(deck, P.bronze, [[hilt-13, top+116], [hilt+11, top+122], [hilt+15, top+58], [hilt+18, top-h-52], [hilt+13, walk-2], [hilt-13, walk-2], [hilt-17, top-h-50], [hilt-14, top+56]], -30, 42, 3);
    for (const v of [top+118, walk+16]) egg(deck, P.brass, hilt, v, -4, 21, 19, 16); plate(deck, P.brass, [[hilt-7, top+30], [hilt+7, top+30], [hilt+7, top-h-30], [hilt-7, top-h-30]], 13, 4, 1);
    rod(deck, P.hide, [hilt-16, top-h/2, -10], [x(-.08), top-h/2, -10], 25, 23); for (let i = 0; i<8; i++) rod(deck, P.bark, [hilt-30-i*22, top-h/2, -10], [hilt-37-i*22, top-h/2, -10], 28, 28);
    // Rubble under it, wedged where it would have rocked.
    for (const [u, w, a] of [[.092, 170, .03], [.205, 140, -.05], [.292, 170, .04]] as const) {
      const up = top-h-6-walk; box(deck, STONE, x(u), walk+up*.34, -20, w, up*.7, 34, 0, a); box(deck, P.stone, x(u)+w*.12, walk+up*.82, -22, w*.7, up*.4, 30, 0, -a*2);
      for (let i = 0; i<3; i++) box(deck, i%2 ? STONE : P.shadow, x(u)+(r()-.5)*w*1.4, walk+10+r()*10, -2, 26+r()*30, 18+r()*20, 12, 0, r()*2);
    }

    // ---- the hand ----
    const z = 1.05, big = k.pin(.424, footAt(floor, z), z), hand = k.part(big); hand.rotation.set(.04, -.16, .05); hand.scale.setScalar(.93);
    loft(hand, STONE, [[-10, 104, 78], [50, 92, 68], [92, 84, 60], [130, 98, 58], [180, 122, 56], [250, 134, 52], [292, 130, 46], [306, 112, 34]], .78, 0, 0, 14);
    plate(hand, PALE, [[-86, 134], [-104, 196], [-108, 262], [-88, 286], [-10, 280], [84, 288], [106, 258], [104, 190], [74, 132], [0, 116]], 42, 10, 6);
    for (const line of [[[-92, 236, 60], [-40, 222, 62], [22, 236, 62], [92, 262, 60]], [[-88, 200, 60], [-34, 196, 62], [30, 178, 62], [64, 142, 60]], [[-34, 252, 60], [-46, 190, 62], [-34, 138, 60]]] as Pt[][]) cord(hand, P.shadow, line, 3.4, false);
    // Each finger let go in its own time; one tip never came with the rest.
    const fold = [finger(k, hand, [94, 280, 2], 132, 26, -.2, .2, 3), finger(k, hand, [34, 294, 6], 172, 31, -.05, .12, 2), finger(k, hand, [-32, 296, 6], 182, 32, .05, .1, 3), finger(k, hand, [-96, 286, 4], 158, 29, .16, .16, 3)];
    const thumb = k.part(hand, -108, 150, 22);
    loft(thumb, STONE, [[0, 38, 32, 0], [58, 34, 28, -26], [104, 28, 24, -56], [150, 26, 22, -78], [172, 10, 9, -84]].map(([a, b, c, d]): [number, number, number, number, number] => [a!, b!, c!, d!, 0]), .85, 0, 0, 10);
    // Last, across the other four.
    fold.push((t) => { thumb.rotation.set(.5*t, 0, -1.25*t); thumb.position.z = 22+52*t; });
    // The cuff of its glove, and the rope they moved it with.
    for (const [a, b] of [[4, 116], [26, 110]] as const) loft(hand, a ? P.shadow : STONE, [[a, b, b*.76], [a+18, b*.97, b*.74]], .78, 0, 0, 14);
    cord(hand, P.linen, [[-112, 118, 34], [-60, 104, 66], [10, 100, 70], [78, 112, 58], [104, 124, 30]], 6, false); cord(hand, P.linen, [[78, 112, 58], [96, 60, 74], [88, -6, 90], [140, -14, 110]], 5, false);
    for (let i = 0; i<9; i++) box(big, i%2 ? STONE : P.stone, -210+i*52+r()*20, 12+r()*14, 80+r()*30, 44+r()*46, 30+r()*30, 40, 0, r()*3);
    // Where the oath went out of it.
    const rent: Pt[] = [[18, 118, 66], [4, 160, 66], [22, 192, 67], [8, 226, 66], [26, 262, 64]]; cord(hand, plain(0x7a4fc0), rent, 4.2, false); cord(hand, plain(0xd9c2ff), rent.map(([a, b, c]): Pt => [a, b, c+3]), 1.6, false);

    // ---- the feet, still on their stone at the edge of the picture; and another of its sort behind, face down ----
    const base = k.pin(.985, floor, 2.05); for (const [w, a, t] of [[330, 0, 34], [280, 34, 126], [310, 160, 22]] as const) box(base, a === 34 ? P.stone : P.pewter, 0, a+t/2, 0, w, t, 170);
    for (const s of [-1, 1]) { const g = new T.Group(); base.add(g); g.position.set(s*62, 182, 10); g.rotation.y = -s*.3; loft(g, STONE, [[0, 46, 74, 0, 20], [26, 44, 66, 0, 14], [46, 36, 38, 0, -8], [120, 34, 34, 0, -14], [210+s*40, 40, 38, 0, -14], [222+s*60, 26, 22, 4, -10]], .8, 0, 0, 10); for (let i = 0; i<3; i++) rod(g, P.scrap, [-14+i*14, 190+s*30, -10], [-18+i*18, 262+s*36+i*12, -4], 3); }
    written(base, 250, 90, [0, 98, 88], (c) => { c.globalAlpha = .82; letters(c, 'NEVER', 125, 24, 46, 230, '#1c2126'); letters(c, 'LET GO', 125, 68, 46, 230, '#1c2126'); });
    const far = k.back(-3.4), low = 500-1000*footAt(floor, -3.4); for (const [u, s] of [[.56, 1], [.75, .84], [.12, .9]] as const) { const c = across(u); loft(far, P.stone, [[0, 70, 40, c], [60, 66, 40, c-8], [96, 40, 34, c-30], [120, 14, 12, c-50]].map(([a, b, d, e]): [number, number, number, number, number] => [low+a!*s, b!*s, d!, e!, 0]), .8, .04, 0, 9); box(far, P.stone, c+92*s, low+22*s, 0, 130*s, 44*s, 50, 0, .1); }
    for (const p of k.perches) { const h = y(p.y)-walk, c = x(p.x); box(deck, STONE, c, walk+h/2-5, -20, 430, h-10, 30); box(deck, P.pewter, c, y(p.y)-6, -16, 446, 12, 38); for (let i = 0; i<4; i++) plate(deck, P.shadow, [[-12, 0], [10, 0], [3, -30-r()*20]].map(([a, b]): XY => [c-170+i*112+a!, y(p.y)-12+b!]), -3, 2, 0); }

    // ---- the cold, from behind it: a light left on for whoever is mending the roof ----
    const glow = shine(k.back(-1.2), 1500, 1040, [across(.45), 150, 0], [.5, .82, 1], 's=.62*pow(max(0.,1.-length(q*vec2(1.,.95))),1.7)*(.82+.7*(texture2D(smog,st*.5+vec2(time*.003,0.)).g-.5));', clock);
    for (const [a, b] of [[-.3, .24], [.06, .2], [.4, .16]] as const) { const m = shine(k.back(.2), 190, 900, [across(.43)+a*520, 120, 0], [.5, .8, 1], `s=${b}*(1.-smoothstep(.1,1.,abs(q.x)))*st.y*smoothstep(1.,.8,st.y);`, clock); m.rotation.z = a*.9; }
    return {
      play: {
        // A finger for each trick, from the little one to the thumb.
        hand: (t) => fold.forEach((f, i) => f(Math.min(1, Math.max(0, t*fold.length-i)))),
        // The whole of it comes down on the blade between them, and goes back up.
        fist: (t) => { const s = t<.34 ? -.12*Math.sin(t/.34*Math.PI/2) : t<.5 ? -.12+1.02*((t-.34)/.16)**2 : t<.62 ? .9 : .9*(1-((t-.62)/.38)**2*(3-2*(t-.62)/.38)); hand.rotation.z = .05+(t<=0 || t>=1 ? 0 : s); hand.position.y = t<=0 || t>=1 ? 0 : 40*Math.sin(Math.min(1, t/.5)*Math.PI); },
      },
      idle(time) { clock.value = time; glow.material.uniforms['push']!.value = 1; },
    };
  },
};
export default set;
