// The Ditch: the best storm drain in the city, sawn out of the ground whole, with its earth still under it, and stood in the
// lord's dome beneath one lamp. Nobody thought to ask where its water was. She rides the lip.

import * as T from 'three';
import { hall } from '../deeps.ts';
import { box, cord, egg, loft, mesh, plate, rod, type Pt, type XY } from '../materials.ts';
import { CONE, across, card, flat, footAt, hanger, plain, ropes, round, shine, written } from '../museum.ts';
import { P } from '../palette.ts';
import { DECK, follows, type SpotSet } from '../spot.ts';

/** What comes down a drain. */
const BROWN = 0x7a5c3c, FOAM = 0xd2c6aa;
/** It at its height, seen by the lamp: its own colour is as dark as the wall behind it there. */
const WAVE = 0x5d5036;
/** The same standing: darker than the concrete round it, with the lamp on its edge and its ripples. */
const MURK = 0x2b2e25, DEEP = 0x211f18, LIT = 0xb3a988, RIPPLE = 0x77765f;

const set: SpotSet = {
  ground: 'none',
  skyline: { far: hall },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, top = y(hero.y), walk = y(floor), clock = { value: 0 }, street = k.back(0);

    // ---- the cut face of it: concrete, the gravel under that, the earth under that ----
    k.ground(-.06, 1.06, floor, P.stain, P.chalk);
    box(deck, P.stone, 0, walk-24, -4, 2480, 36, 12); box(deck, P.bark, 0, walk-62, -4, 2480, 40, 10);
    for (let i = 0; i<64; i++) egg(deck, i%3 ? P.scrap : P.ash, -1240+i*39+r()*22, walk-62+(r()-.5)*26, 3, 7+r()*9, 5+r()*6, 5);
    for (let i = 0; i<9; i++) cord(deck, P.hide, [[-1100+i*270, walk-84, 4], [-1080+i*270+r()*40, walk-112, 6], [-1120+i*270+r()*60, walk-150, 5]], 2.6, false);

    // ---- the near bank: a lip, and slabs down from it to the bottom ----
    const brow = .262, toe = .442, slope: XY[] = Array.from({ length: 9 }, (_, i) => { const t = i/8; return [x(brow+(toe-brow)*t), walk+2+(top-walk-2)*(1-t)**1.32]; });
    plate(deck, P.stone, [[x(-.06), walk], [x(-.06), top-24], [x(brow)-6, top-24], ...slope.map(([a, b]): XY => [a, b-9]).slice(1), [x(toe), walk]], -22, 14, 0);
    for (let i = 0; i<8; i++) { const [a, b] = [slope[i]!, slope[i+1]!], wide = Math.hypot(b[0]-a[0], b[1]-a[1]); box(deck, i%2 ? P.pewter : P.chalk, (a[0]+b[0])/2, (a[1]+b[1])/2-7, -40, wide-1.5, 13, 84, 0, Math.atan2(b[1]-a[1], b[0]-a[0])); }
    box(deck, P.chalk, (x(-.06)+x(brow))/2, top-12, -38, x(brow)-x(-.06), 24, 84); box(deck, P.steel, (x(-.06)+x(brow))/2, top-3, 3, x(brow)-x(-.06), 6, 6);
    for (let u = -.02; u<brow; u += .082) { box(deck, P.deep, x(u), top-13, 4.6, 3, 22, 2); box(deck, P.deep, x(u)+30, top-70, -7, 2.6, 84, 2); }
    for (let i = 0; i<5; i++) cord(deck, P.iron, [[x(.012+i*.054), top-26, -6], [x(.012+i*.054)+(r()-.5)*16, top-60-r()*40, -6]], 2.4, false);
    written(deck, 128, 54, [x(.232), top-82, 6], card(128, 54, 'DITCH', '#a08650', '#241d12'));

    // ---- the far bank, its stains, and what grew in its joints ----
    const bank = k.back(.9), foot = 500-1000*footAt(floor, .9), crest = 28;
    const wall = plate(bank, P.stone, [[-1400, foot-20], [1400, foot-20], [1400, crest], [-1400, crest]], -4, 4, 0); wall.rotation.x = -.12;
    box(bank, P.pewter, 0, crest+4, -14, 2800, 14, 70); box(bank, P.deep, 0, crest-6, 6, 2800, 5, 6);
    for (let i = 0; i<17; i++) box(bank, P.deep, -20+i*82, (foot+crest)/2, 9, 2.6, crest-foot+20, 3, 0, 0);
    for (let i = 0; i<13; i++) { const h = 40+r()*76; plate(bank, i%3 ? P.shadow : P.hide, [[-7-r()*9, crest-2], [9+r()*12, crest-2], [4, crest-h], [-3, crest-h*.94]], 11, 1.6, 0).position.x = 20+i*98+r()*40; }
    for (let i = 0; i<9; i++) for (let j = 0; j<4; j++) { const a = 62+i*82*1.9; cord(bank, P.moss, [[a+j*5, foot+4, 14], [a+j*9-12+r()*6, foot+26+r()*26, 18]], 2, false); }
    // The bottom of it, wet down the middle, and what somebody sprayed on the wall when it was still outside.
    flat(street, P.stone, floor, [[-.1, 1.84], [1.1, 1.84], [1.4, 4.6], [-.4, 4.6]], 1.5); flat(street, P.dusk, floor, [[.36, 2.3], [1.1, 2.3], [1.2, 2.75], [.38, 2.75]], 1); flat(street, P.steel, floor, [[.4, 2.42], [1.1, 2.4], [1.12, 2.5], [.44, 2.54]], .8);
    for (let i = 0; i<6; i++) flat(street, P.deep, floor, [[.42+i*.13, 1.86], [.423+i*.13, 1.86], [.425+i*.11, 4], [.422+i*.11, 4]], .6);
    written(bank, 460, 130, [across(.905), -46, 16], (c) => {
      c.lineJoin = 'round'; c.globalAlpha = .5;
      for (const [w, ink] of [[26, '#20222c'], [15, '#5c7f86'], [5, '#93b0a8']] as const) { c.lineWidth = w; c.strokeStyle = ink; c.beginPath(); c.moveTo(40, 96); c.bezierCurveTo(20, 20, 120, 10, 96, 66); c.bezierCurveTo(84, 100, 150, 104, 160, 40); c.bezierCurveTo(170, 120, 220, 120, 226, 36); c.lineTo(236, 98); c.bezierCurveTo(250, 20, 330, 20, 300, 74); c.bezierCurveTo(330, 110, 380, 90, 420, 30); c.stroke(); }
    });
    written(bank, 230, 110, [across(.655), -50, 16], (c) => { c.globalAlpha = .42; c.lineWidth = 7; c.strokeStyle = '#8d4a52'; c.beginPath(); c.moveTo(20, 80); c.lineTo(60, 22); c.lineTo(80, 84); c.lineTo(118, 20); c.bezierCurveTo(140, 110, 190, 90, 210, 26); c.stroke(); });
    // The gauge, painted up the wall, and the mark of the highest it ever came.
    for (let i = 0; i<8; i++) box(bank, i%2 ? P.chalk : P.scar, across(.722), foot+16+i*19, 14, 24, 19, 3);
    box(bank, P.hide, 380, crest-34, 12, 2000, 3, 2);
    ropes(bank, [.5, .59, .68, .77, .86, .95, 1.04].map((u): Pt => [across(u), crest+10, 4]), 62, P.lip, 18);

    // ---- where it came out from under the city: the pipe in its headwall, its grating pushed open from inside ----
    const mouth = k.pin(.402, .455, 1.5), R = 168;
    plate(mouth, P.stone, [[-262, -205], [-232, 176], [-206, 214], [206, 214], [232, 176], [262, -205]], -70, 40, 5);
    box(mouth, P.pewter, 0, 218, -40, 440, 20, 90); for (const [a, b, t] of [[-150, 196, 0], [80, 200, .02]] as const) box(mouth, P.deep, a, b-60, -28, 3, 130, 3, 0, t);
    mesh(mouth, plain(0x07080c), new T.CircleGeometry(R, 22), 0, 0, -20);
    mesh(mouth, P.pewter, new T.CylinderGeometry(R+15, R+15, 60, 22, 1, true), 0, 0, 0).rotation.x = Math.PI/2;
    plate(mouth, P.chalk, [...round(0, 0, R+26, 22), round(0, 0, R+26, 22)[0]!, ...[...round(0, 0, R, 22), round(0, 0, R, 22)[0]!].reverse()], 24, 10, 0);
    for (const [q, dye] of [[.86, P.shadow], [.7, P.deep]] as const) mesh(mouth, dye, new T.TorusGeometry(R*q, 3, 3, 22), 0, -4, -14);
    const gate = new T.Group(); mouth.add(gate); gate.position.set(-R-6, 0, 36); gate.rotation.y = -1.02;
    for (let i = 0; i<7; i++) { const c = 26+i*48, q = Math.sqrt(Math.max(0, R*R-(c-R)**2)); rod(gate, P.scar, [c, -q, 0], [c+(i === 3 ? 22 : 0), q, i === 3 ? 26 : 0], 6); }
    for (const h of [-78, 76]) box(gate, P.scar, R, h, 0, 300, 13, 9);
    // The tongue of rust under it.
    plate(mouth, P.hide, [[-112, -132], [-60, -164], [0, -172], [66, -162], [108, -136], [92, -212], [40, -236], [-20, -228], [-84, -216]], 26, 3, 0); plate(mouth, P.deep, [[-44, -166], [30, -168], [24, -232], [-26, -230]], 30, 2, 0);

    // ---- the lamp over it ----
    const over = k.pin(.402, .07, 1.9); hanger(over, 0, 0, 0, 150, 200, P.shadow); shine(over, 900, 640, [0, -318, 60], [1, .9, .66], CONE(.09, .92, .17), clock);
    for (const u of [.012, .994]) { const p = k.pin(u, floor, 2.4); box(p, P.shadow, 0, 330, 0, 62, 700, 60); for (const h of [90, 330, 560]) { box(p, P.iron, 0, h, 4, 78, 22, 70); } rod(p, P.scrap, [34, -20, 36], [34, 690, 36], 7); }
    for (const p of k.perches) { const c = x(p.x), h = y(p.y)-walk; box(deck, P.stone, c, walk+h/2-3, -18, 430, h-6, 30); box(deck, P.chalk, c, y(p.y)-7, -16, 446, 14, 36); for (const s of [-1, 0, 1]) box(deck, P.deep, c+s*130, walk+h*.4, -2, 3, h*.8, 3); }

    // ---- the water it was sawn off from ----
    const spout = k.part(k.pin(.402, .5, 1.62)), flood = k.part(k.back(2.6)), froth = k.part(k.back(2.7)), him = k.part(k.pin(.4, floor-.03, 2.66));
    loft(spout, BROWN, [[-196, 190, 60, 20, 90], [-150, 146, 54, 8, 86], [-60, 128, 46, 0, 60], [30, 122, 30, 0, 20], [70, 96, 12, 0, -10]], .9, .05, 0, 10);
    for (let i = 0; i<6; i++) cord(spout, FOAM, [[-100+i*40, 58-i%2*20, 30+i%3*6], [-104+i*42, -40, 104], [-120+i*50, -180, 146]], 3.4, false);
    const crestOf = (dx: number, lift: number): XY[] => [[-1500, -260], ...Array.from({ length: 44 }, (_, i): XY => [-1500+i*70+dx, lift+15*Math.sin(i*.9)+13*Math.sin(i*.41)]), [1500, -260]];
    plate(flood, plain(WAVE), crestOf(0, 0), 0, 6, 0); plate(flood, plain(FOAM), crestOf(0, 15), -4, 3, 0);
    plate(froth, plain(DEEP), crestOf(31, -46), 0, 6, 0); plate(froth, plain(LIT), crestOf(31, -38), -4, 3, 0);
    for (let i = 0; i<14; i++) box(froth, i%2 ? P.bark : P.wood, -900+i*150+r()*60, -30+r()*16, 9, 24+r()*50, 7, 7, 0, (r()-.5)*.6);
    // One of his Attendants, going by with the post he had hold of.
    rod(him, P.brass, [16, -60, 0], [34, 96, 0], 4.4); egg(him, P.brass, 35, 100, 0, 9); rod(him, P.shadow, [-22, 4, 0], [24, 56, 6], 8, 6); egg(him, P.wax, 25, 58, 8, 7);
    egg(him, P.bone, -34, 34, 0, 17, 20, 17); box(him, P.deep, -34, 55, 0, 40, 13, 34); box(him, P.shadow, -34, 47, 8, 46, 5, 40); for (const s of [-1, 1]) box(him, P.deep, -34+s*7, 35, 16, 6, 6, 3); loft(him, P.shadow, [[-60, 34, 20, -38], [8, 30, 18, -36], [18, 12, 10, -34]], 1, 0, 0, 7);

    // What stands in it already, up from the bottom to the gauge's top: the water itself with the light on it, its edge along the far bank, and its cut face at the deck, lapping.
    const pool = k.part(k.back(0)), lap = k.part(k.back(.93)), face = k.part(deck), full = .2;
    flat(pool, plain(MURK), floor, [[.3, 1.84], [1.1, 1.84], [1.4, 4.08], [-.4, 4.08]], 0);
    for (let i = 0; i<26; i++) { const u = .28+r()*.74, d = 2+r()*2, long = .03+r()*.07; flat(pool, plain(RIPPLE), floor, [[u, d], [u+long*.5, d-.012], [u+long, d], [u+long*.5, d+.02]], -1); }
    const laps = (lift: number): XY[] => [[x(brow)-80, -150], ...Array.from({ length: 76 }, (_, i): XY => [x(brow)-80+i*24, lift+5*Math.sin(i*.83)+4*Math.sin(i*.37)]), [x(brow)-80+75*24, -150]];
    plate(lap, plain(RIPPLE), [[-1400, -3], [1400, -3], [1400, 2], [-1400, 2]], 0, 2, 0); plate(face, plain(DEEP), laps(0), -26, 2, 0); plate(face, plain(LIT), laps(4), -30, 2, 0);
    // Its face comes up from under the floor: dry, no crest of it stands over what they stand on.
    const rises = follows(.8, (t) => {
      const h = full*t; pool.visible = lap.visible = face.visible = t>0;
      pool.position.y = h/.005; lap.position.y = 500-1000*footAt(floor, .93)+h/(.001*(5-.93)); face.position.y = walk+h/DECK.unit-16*(1-t);
    });

    const at = { t: 0 };
    const pose = (time: number) => {
      // It comes with a roar, stands over what lay there already as high as a man's head, and is gone, with everything that was in it.
      const t = at.t, up = t<.3 ? (t/.3)**1.6 : t<.72 ? 1 : 1-((t-.72)/.28)**1.4, on = t>0 && t<1;
      spout.visible = flood.visible = froth.visible = on; him.visible = t>.3 && t<.86;
      spout.scale.set(.6+.4*up, .3+.7*up, .4+.6*up);
      const h = foot-70+215*up+(time === 0 ? 0 : 3*Math.sin(time*5));
      flood.position.set(-120*t+40*Math.sin(t*19), h, 0); froth.position.set(260*t, h-16+8*Math.sin(t*31), 0);
      him.position.set(1500*(t-.36), 58*up-20+12*Math.sin(t*40), 0); him.rotation.z = .3*Math.sin(t*26);
    };
    pose(0);
    return { play: { water(t) { at.t = t; pose(clock.value); }, level: rises.to }, idle(time) { clock.value = time; rises.idle(time); if (time>0 && face.visible) { face.position.x = 22*Math.sin(time*.9); pool.position.x = 6*Math.sin(time*.5); } if (at.t>0 && at.t<1) pose(time); } };
  },
};
export default set;
