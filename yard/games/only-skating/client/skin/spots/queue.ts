// Next in Line: where one asks the lord for something back. The machine gives a number seven figures long, and those who
// took one before her are still sat here. The brass bar they queued along winds down into the bowl of the hall; she rides it.

import * as T from 'three';
import { box, cord, egg, loft, plate, rod, type Pt, type XY } from '../materials.ts';
import { across, card, flat, footAt, letters, plain, shine, written } from '../museum.ts';
import { P } from '../palette.ts';
import { follows, type SpotSet } from '../spot.ts';

/** How many it calls: all who stand in line in the fight (mechanics/line/spots3.ts `LINE_UP`). */
const CALLS = 4;
const CREAM = 0x7f8570, GREEN = 0x2c4a42, ENAMEL = 0xa3302c;

/** Somebody who has been waiting: what is left of him, sat up straight in his coat, his ticket in his hand. */
function waiting(p: T.Object3D, x: number, y: number, z: number, s: number, coat: number, hat: number, lean: number): void {
  const g = new T.Group(); p.add(g); g.position.set(x, y, z); g.scale.setScalar(s); g.rotation.z = lean;
  loft(g, coat, [[0, 27, 20], [40, 24, 15], [58, 21, 12], [66, 6, 6]], .8, 0, 0, 7); box(g, coat, 0, -2, 22, 50, 15, 40); for (const i of [-1, 1]) { box(g, P.bone, i*13, -32, 40, 6, 52, 6); box(g, P.boot, i*14, -60, 48, 17, 9, 30); }
  egg(g, P.bone, 0, 84, 0, 14, 16, 14); box(g, P.bone, 0, 70, 5, 13, 9, 9); for (const i of [-1, 1]) box(g, P.deep, i*5.5, 84, 13, 7, 7, 3); box(g, P.deep, 0, 72, 10, 11, 1.8, 2);
  if (hat === 1) { box(g, P.deep, 0, 97, 0, 42, 4, 34); box(g, P.deep, 0, 110, 0, 25, 24, 22); }
  if (hat === 2) { loft(g, P.moss, [[92, 17, 17], [104, 15, 15], [110, 4, 4]], 1, 0, 0, 7); box(g, P.moss, 6, 93, 12, 28, 3, 16); }
  box(g, P.linen, 20, 18, 34, 15, 20, 2, 0, .2);
}

const set: SpotSet = {
  ground: 'none',
  skyline: { at: [0, 34], without: ['future:plinth-fields'] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, top = y(hero.y), walk = y(floor), clock = { value: 0 }, street = k.back(0);

    // ---- lino, worn to the boards where they shuffled ----
    k.ground(-.06, 1.06, floor, GREEN, P.ash);
    for (let i = 0; i<30; i++) box(deck, i%2 ? P.shadow : P.moss, -1240+i*84, walk-52, -6, 80, 60, 5);
    for (let i = 0; i<6; i++) for (let j = 0; j<14; j++) if ((i+j)%2) flat(street, P.moss, floor, [[-.2+j*.1, 1.86+i*.4], [-.1+j*.1, 1.86+i*.4], [-.1+j*.1, 2.26+i*.4], [-.2+j*.1, 2.26+i*.4]], 1);
    flat(street, P.shadow, floor, [[-.4, 1.84], [1.4, 1.84], [1.6, 4.9], [-.6, 4.9]], 3);
    flat(street, P.scrap, floor, [[.36, 2.35], [1.1, 2.3], [1.1, 2.62], [.4, 2.7]], .6);
    for (const p of k.perches) { const h = y(p.y)-walk, c = x(p.x); box(deck, GREEN, c, walk+h/2-3, -16, 420, h-6, 28); box(deck, P.ash, c, y(p.y)-4, -14, 436, 8, 32); for (let i = 0; i<8; i++) box(deck, P.sulphur, c-190+i*54, y(p.y)-15, 0, 26, 8, 3, 0, 0); }

    // ---- the wall: gloss paint in two colours, the way such a room has it ----
    const z = -.8, wall = k.back(z), foot = 500-1000*footAt(floor, z), rise = 262, line = 22;
    box(wall, CREAM, 0, (rise+line)/2, -10, 2800, rise-line, 10); box(wall, GREEN, 0, (line+foot)/2, -8, 2800, line-foot, 12); box(wall, P.shadow, 0, line, 0, 2800, 7, 8);
    box(wall, P.shadow, 0, rise+6, 2, 2800, 22, 30); box(wall, P.shadow, 0, foot+10, 2, 2800, 22, 10);
    for (let i = 0; i<13; i++) box(wall, P.scrap, -1200+i*200+r()*40, line+30+r()*150, -4, 3, 60+r()*90, 2, 0, (r()-.5)*.3);
    for (const [a, b, w, h] of [[across(.68), 160, 92, 120], [across(.74), 150, 70, 90], [across(.968), 150, 84, 110]] as const) { box(wall, P.linen, a, b, 0, w, h, 2, 0, (r()-.5)*.05); for (let i = 0; i<5; i++) box(wall, P.shadow, a, b+h*.3-i*h*.15, 2, w*.7, 2.4, 1); }

    // ---- those before her ----
    const seats = k.back(.5), low = 500-1000*footAt(floor, .5);
    for (const [a, b] of [[.502, .708], [.752, 1.02]] as const) { const c = across((a+b)/2), w = across(b)-across(a); box(seats, P.iron, c, low+54, 0, w, 7, 40); for (const e of [-1, 0, 1]) box(seats, P.iron, c+e*w*.46, low+26, 0, 8, 54, 30); box(seats, P.bark, c, low+58, 0, w, 6, 46); for (let i = 0; i<Math.round(w/64); i++) box(seats, P.bark, c-w/2+32+i*64, low+92, -24, 54, 46, 5); }
    ([[.522, P.shadow, 1, .04], [.644, P.purple, 0, -.1], [.68, P.hide, 2, .16], [.77, P.moss, 1, -.05], [.81, P.shadow, 0, .3], [.957, P.purple, 2, -.06]] as const).forEach(([u, coat, hat, lean], i) => waiting(seats, across(u), low+62, 6, .86+(i%3)*.05, coat, hat, lean));
    for (const [a, b, c] of [[.68, 150, 8], [.81, 140, -6]] as const) for (let i = 0; i<4; i++) cord(seats, P.pewter, [[across(a)+c, low+b-i*12, 14], [across(a)+c+34+i*9, low+58+i*12, 0]], .8, false);

    // ---- the machine: red enamel, as big as a bus stop, its tongue out ----
    const m = k.pin(.402, floor-.01, 1.9), box1 = new T.Group(); m.add(box1); box1.rotation.y = -.2;
    box(box1, P.iron, 0, 8, 0, 190, 18, 120); rod(box1, P.iron, [0, 10, 0], [0, 190, 0], 26, 20); rod(box1, P.brass, [0, 176, 0], [0, 190, 0], 32, 32);
    const body: XY[] = [[-120, 186], [-136, 230], [-134, 330], [-104, 396], [-44, 424], [34, 420], [92, 384], [122, 322], [126, 262], [168, 244], [176, 214], [150, 190]];
    const head = new T.Group(); head.position.y = 74; box1.add(head);
    plate(head, ENAMEL, body, -58, 112, 8); plate(head, P.brass, body.map(([a, b]): XY => [a*.9+4, (b-300)*.86+302]), 62, 3, 2); plate(head, ENAMEL, body.map(([a, b]): XY => [a*.84+4, (b-300)*.78+302]), 66, 3, 1);
    written(head, 190, 150, [-12, 318, 76], (c) => { letters(c, 'TAKE', 95, 40, 62, 170, '#e2d3ae'); letters(c, 'A NUMBER', 95, 104, 62, 176, '#e2d3ae'); });
    // The box under it that holds the roll.
    plate(box1, ENAMEL, [[-122, 24], [-122, 268], [100, 268], [100, 24]], -54, 108, 7); for (const [a, b, c, d] of [[-11, 36, 204, 4], [-11, 256, 204, 4], [-112, 146, 4, 224], [90, 146, 4, 224]] as const) box(box1, P.brass, a, b, 61, c, d, 2);
    box(head, P.deep, 128, 222, 62, 70, 15, 8);
    // The paper out of it, all the way to the floor and over it.
    const paper: Pt[] = [[130, 294, 74], [142, 254, 96], [136, 150, 104], [152, 50, 108], [130, 6, 116], [84, 0, 128], [60, 14, 130], [96, 22, 134], [180, 2, 132], [228, 6, 128]];
    paper.slice(1).forEach((b, i) => { const a = paper[i]!, dx = b[0]-a[0], dy = b[1]-a[1]; const s = box(box1, i%2 ? P.vellum : P.linen, (a[0]+b[0])/2, (a[1]+b[1])/2, (a[2]+b[2])/2, i>3 ? Math.hypot(dx, dy)+4 : 42, i>3 ? 3 : Math.abs(dy)+3, i>3 ? 30 : 2, 0, i>3 ? Math.atan2(dy, dx) : -dx/Math.max(20, Math.abs(dy))*.6); s.name = ''; });

    // ---- the number they are at ----
    const board = k.pin(.33, .125, 2.0);
    box(board, P.iron, 0, 0, -12, 430, 116, 30); box(board, P.shadow, 0, 0, 2, 412, 98, 8); for (const s of [-1, 1]) rod(board, P.iron, [s*150, 56, -10], [s*150, 240, -10], 4);
    for (let i = 0; i<7; i++) box(board, P.deep, -174+i*58, 0, 7, 51, 82, 5);
    // One plate for each of the four it calls, and the one it stood at before them.
    const digits = (n: string) => (c: CanvasRenderingContext2D) => { for (let i = 0; i<7; i++) letters(c, n[i]!, 29+i*58, 46, 88, 46, '#dfe6d2'); };
    const plates = Array.from({ length: CALLS+1 }, (_, i) => { const p = k.part(board, 0, 0, 12); written(p, 406, 86, [0, 0, 0], digits(String(4018226+i))); return p; });
    box(board, P.deep, 0, 0, 16, 412, 3, 2);

    // ---- the bar of the queue: brass, along the top of it and down in one bend to the bottom ----
    const bend = .236, foot1 = .44, way = (t: number): Pt => [x(bend+(foot1-bend)*t), walk+20+(top-walk-20)*(1-t)**2*(1+2*t), 0], bar: (readonly [number, number])[] = [[x(-.06), top], [x(bend), top], ...Array.from({ length: 9 }, (_, i) => { const p = way((i+1)/9); return [p[0], p[1]] as const; })];
    k.bar(bar, 9, P.brass, P.edge); egg(deck, P.brass, x(foot1), walk+12, 0, 15, 15, 15);
    for (let u = -.03; u<bend; u += .066) { rod(deck, P.bronze, [x(u), walk, -10], [x(u), top-10, -4], 6.5, 5); loft(deck, P.brass, [[walk, 24, 12, x(u), -10], [walk+6, 22, 11, x(u), -10], [walk+13, 8, 6, x(u), -10]], 1, 0, 0, 8); rod(deck, P.bronze, [x(u)-66, top-64, -6], [x(u)+66, top-64, -6], 4); }
    for (const t of [.3, .62]) { const p = way(t); rod(deck, P.bronze, [p[0], walk, -10], [p[0], p[1]-8, -4], 6, 5); }
    // The turns of it behind, each lower than the last: how they were wound down into the bowl.
    ([[2.45, .03, .36, .652], [1.4, .0, .318, .636], [.5, -.02, .3, .622]] as const).forEach(([zz, a, b, v]) => {
      const g = k.back(zz), f = 500-1000*footAt(floor, zz), t = 500-1000*v+64;
      cord(g, P.brass, [[across(a), t, 0], [across(b)-40, t, 0], [across(b)-10, t-12, 0], [across(b), t-40, 0], [across(b), f, 0]], 5.5, false);
      for (let c = across(a)+20; c<across(b)-40; c += 118) { rod(g, P.bronze, [c, f, 0], [c, t, 0], 4.5); box(g, P.bronze, c, f+4, 0, 34, 7, 26); }
    });

    // ---- strip lights, one of them going ----
    const ceiling = k.back(1.2); [.05, .33, .69, .93].forEach((u, i) => { const g = new T.Group(); ceiling.add(g); g.position.set(across(u), 452, 0); box(g, P.iron, 0, 12, 0, 330, 14, 40); box(g, plain(i === 2 ? 0x7f9a8c : 0xd6f0dc), 0, 1, 4, 310, 8, 18); for (const s of [-1, 1]) rod(g, P.deep, [s*120, 18, 0], [s*120, 120, 0], 2); });
    const hum = shine(k.back(1), 2500, 560, [0, 250, 0], [.62, .86, .68], 's=.17*st.y*(.7+.6*smoothstep(.36,0.,abs(st.x-.402)));', clock);
    // The window where one is served, its blind down.
    const booth = k.pin(.982, floor, 2.3); box(booth, GREEN, -10, 330, 0, 190, 700, 60); box(booth, P.bark, -14, 250, 34, 160, 190, 12); for (let i = 0; i<9; i++) box(booth, P.scrap, -14, 178+i*18, 42, 138, 15, 4); box(booth, P.bark, -20, 146, 60, 190, 14, 70);
    written(booth, 116, 46, [-22, 252, 50], card(116, 46, 'BACK SOON'));

    // It flaps over to the next, half a second a number.
    const flap = follows(2/CALLS, (t) => { const n = t*CALLS, i = Math.floor(n+1e-6), over = Math.max(0, n-i), up = over<.5 ? i : i+1; plates.forEach((p, j) => { p.visible = j===up; p.scale.y = Math.max(.001, Math.abs(1-over*2)); }); });
    return { play: { number: flap.to }, idle(time) { clock.value = time; flap.idle(time); hum.material.uniforms['push']!.value = time>0 && time%7<.12 ? .7 : 1; } };
  },
};
export default set;
