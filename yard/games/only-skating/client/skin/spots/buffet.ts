// The Private View: supper is laid for whoever was asked, and at the end of the table stands the thing they were asked to
// see, still under its cloth. Nobody has lifted it. She rides down the table between the glasses.

import * as T from 'three';
import { box, cord, egg, loft, mesh, plate, rod, type Pt, type XY } from '../materials.ts';
import { across, card, drape, flat, folding, footAt, frameOf, guest, plain, round, ropes, shine, shroud, toned, written } from '../museum.ts';
import { P } from '../palette.ts';
import { follows, type SpotSet } from '../spot.ts';

const PANEL = 0x4a2c26, BEAD = 0x8a6a38, SHEET = 0xa8a698;

const set: SpotSet = {
  ground: 'none',
  skyline: { at: [0, 60], without: ['future:plinth-fields', 'future:rib-conduits'] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, top = y(hero.y), walk = y(floor), clock = { value: 0 }, street = k.back(0), end = .334;

    // ---- a carpet, and what has been dropped on it ----
    k.ground(-.06, 1.06, floor, PANEL, BEAD);
    for (let i = 0; i<22; i++) plate(deck, i%2 ? P.scar : BEAD, [[0, -22], [30, 0], [0, 22], [-30, 0]].map(([a, b]): XY => [-1210+i*116+a!, walk-54+b!]), -5, 3, 0);
    box(deck, BEAD, 0, walk-22, -5, 2500, 4, 8); box(deck, BEAD, 0, walk-86, -5, 2500, 4, 8);
    flat(street, 0x5e2630, floor, [[-.3, 1.84], [1.3, 1.84], [1.5, 4.7], [-.5, 4.7]], 2); for (let i = 0; i<4; i++) flat(street, i%2 ? P.scar : BEAD, floor, [[-.3, 2.1+i*.5], [1.3, 2.1+i*.5], [1.3, 2.13+i*.5], [-.3, 2.13+i*.5]], 1);
    for (const p of k.perches) { const h = y(p.y)-walk, c = x(p.x); box(deck, PANEL, c, walk+h/2-3, -16, 420, h-6, 28); box(deck, BEAD, c, y(p.y)-4, -14, 436, 8, 32); for (const s of [-1, 0, 1]) { box(deck, BEAD, c+s*138, walk+h*.44, -1, 112, 3, 2); box(deck, BEAD, c+s*138, walk+h*.76, -1, 112, 3, 2); } }

    // ---- the room: panels, and glasses as tall as the wall gone dark with age ----
    const z = -.8, wall = k.back(z), foot = 500-1000*footAt(floor, z), rise = 420;
    box(wall, PANEL, 0, (foot+rise)/2, -10, 2900, rise-foot, 10); box(wall, P.shadow, 0, foot+16, 4, 2900, 32, 16); box(wall, BEAD, 0, foot+92, 2, 2900, 6, 10); box(wall, BEAD, 0, rise, 4, 2900, 12, 22); box(wall, 0x2c1c1c, 0, rise+60, 0, 2900, 110, 40);
    for (let i = -5; i<=5; i++) {
      const c = i*262+70; plate(wall, 0x25323a, [[c-78, foot+116], [c-78, 250], [c-58, 304], [c, 330], [c+58, 304], [c+78, 250], [c+78, foot+116]], -5, 2, 0);
      cord(wall, BEAD, [[c-82, foot+112, 0], [c-82, 250, 0], [c-61, 308, 0], [c, 336, 0], [c+61, 308, 0], [c+82, 250, 0], [c+82, foot+112, 0]], 4, false);
      for (const h of [40, 180]) box(wall, BEAD, c, h, -1, 158, 2.6, 2); plate(wall, P.dusk, [[c-60, 60], [c-20, 230], [c-4, 230], [c-44, 60]], -2.6, 1, 0);
      box(wall, BEAD, c+131, 130, 0, 5, 210, 3); box(wall, BEAD, c+131, foot+58, 0, 180, 3, 2);
    }

    // ---- the other table, and those who came early and would not be moved ----
    const far = k.back(.45), low = 500-1000*footAt(floor, .45);
    ([[.503, 3, 0], [.668, 1, 1], [.726, 5, 0], [.952, 2, 1]] as const).forEach(([u, hat, mask], i) => { const c = across(u); box(far, P.shadow, c, low+92, -14, 74, 150, 8); guest(far, c, low+88, 0, .92, { hat, mask, look: -1, coat: [P.purple, P.shadow, P.horn][i%3]!, lean: (r()-.5)*.2 }); });
    drape(far, SHEET, across(.77), low+86, 40, 1360, 84, 26, 6, 3); box(far, SHEET, across(.77), low+88, 22, 1364, 6, 60);
    for (let i = 0; i<13; i++) { const c = across(.48)+i*100+r()*30; if (i%3) loft(far, P.pewter, [[0, 9, 9], [2, 2, 2], [22, 2, 2], [28, 10, 10], [44, 9, 9]].map(([a, b, d]): [number, number, number, number, number] => [low+91+a!, b!, d!, c, 26]), 1, 0, 0, 6); else loft(far, P.nickel, [[0, 34, 26], [16, 30, 24], [28, 14, 12], [33, 3, 3]].map(([a, b, d]): [number, number, number, number, number] => [low+91+a!, b!, d!, c, 22]), 1, 0, 0, 8); }

    // ---- the table: its cloth to the floor, and the runner down it that she is on ----
    const w = x(end)-x(-.06), m = (x(end)+x(-.06))/2;
    box(deck, plain(0xd8d0ba), m, top-3, -20, w, 6, 46); box(deck, plain(0xb6ab92), m, top-9, 3, w, 8, 4);
    toned(deck, folding(w-4, top-walk-14, 21, 8, 3), 0x5a5142, 0xc4b99e, m, top-10, 0); box(deck, P.deep, m, walk+30, -26, w-30, 66, 10);
    // Its hem, sewn by somebody with time; wine down it in one place.
    for (let i = 0; i<14; i++) drape(deck, P.linen, x(-.05)+28+i*54, top-10, 9, 52, 30, 1, 3, 8, i); plate(deck, 0x6d2430, [[-14, 0], [16, 0], [12, -34], [18, -66], [7, -92], [0, -60], [-8, -74], [-10, -30]].map(([a, b]): XY => [x(.262)+a!, top-10+b!]), 11, 2, 0);
    cord(deck, P.bark, [[x(end)-16, top-14, -20], [x(end)-10, (top+walk)/2, -20], [x(end)-18, walk, -20]], 7, false);

    // ---- what is on it, either side of the way she goes ----
    const laid = k.back(2.62), on = 500-1000*(hero.y+.005);
    const glass = (u: number, s: number) => loft(laid, P.silver, [[0, 11, 11], [3, 3, 3], [34, 2.4, 2.4], [42, 12, 12], [60, 16, 16], [82, 13, 13]].map(([a, b, d]): [number, number, number, number, number] => [on+a!*s, b!*s, d!*s, across(u), 0]), 1, 0, 0, 7);
    for (const [u, s] of [[-.002, 1], [.022, 1.1], [.088, 1], [.106, 1.12], [.222, 1.08], [.242, 1], [.312, 1.1], [.326, .96]] as const) { glass(u, s); mesh(laid, 0x5b1f2b, new T.CylinderGeometry(12*s, 10*s, 16*s, 7, 1), across(u), on+54*s, 0); }
    for (const [u, s] of [[.052, 1], [.278, 1.1]] as const) { const c = across(u); loft(laid, P.silver, [[0, 62, 40], [5, 62, 40], [8, 52, 34], [34, 47, 32], [56, 28, 20], [64, 6, 6]].map(([a, b, d]): [number, number, number, number, number] => [on+a!*s, b!*s, d!*s, c, -30]), 1, 0, 0, 10); egg(laid, P.brass, c, on+72*s, -30, 8, 9, 8); }
    const lights = k.pin(.2, hero.y+.004, 2.5);
    for (const [u, h] of [[-.3, 0], [.0, 0]] as const) { const g = new T.Group(); lights.add(g); g.position.set(u*1180+20, h, 0); loft(g, P.brass, [[0, 30, 30], [6, 24, 24], [14, 7, 7], [120, 5, 5], [130, 10, 10]], 1, 0, 0, 8); for (const s of [-1, 0, 1]) { cord(g, P.brass, [[0, 116, 0], [s*30, 106, 0], [s*46, 128, 0], [s*46, 146, 0]], 3.4, false); rod(g, P.wax, [s*46, 146, 0], [s*46, 184+s*9, 0], 5.6); egg(g, plain(0xffd98a), s*46, 196+s*9, 0, 5, 11, 5); } }

    // ---- the thing: as high as the room, roped off, and not finished yet ----
    const zz = 1.25, it = k.pin(.428, footAt(floor, zz), zz), under = new T.Group(); it.add(under);
    for (const [a, b] of [[-150, 40], [-60, 70], [90, 66], [168, 36]] as const) { rod(under, P.iron, [a, 24, b-12], [a, 24, b+12], 22, 22); rod(under, P.scrap, [a, 24, b+10], [a, 24, b+15], 9); rod(under, P.iron, [a, 24, b], [a, 74, b], 7); } box(under, P.bark, 6, 58, 20, 400, 16, 110);
    // Under the cloth: a looking-glass, and in it the room, the table and whoever is at it.
    const pane: XY[] = [[-128, 92], [-128, 330], [-96, 392], [-34, 420], [34, 420], [96, 392], [128, 330], [128, 92]];
    plate(it, BEAD, pane.map(([a, b]): XY => [a*1.14, 256+(b-256)*1.1]), 8, 16, 5); plate(it, plain(0x8fa7ae), pane, 31, 3, 0); plate(it, plain(0x5b727c), [[-124, 96], [-124, 236], [-30, 200], [60, 214], [124, 190], [124, 96]], 35, 1, 0);
    plate(it, plain(0xd6e6e8), [[-96, 210], [-20, 396], [6, 402], [-66, 200]], 36, 1, 0); plate(it, plain(0xd6e6e8), [[-46, 196], [28, 398], [38, 396], [-34, 192]], 36, 1, 0);
    for (const s of [-1, 1]) { rod(it, BEAD, [s*150, 74, 14], [s*150, 262, 14], 9, 7); egg(it, P.brass, s*150, 272, 14, 13, 15, 13); }
    const cloth = k.part(it);
    toned(cloth, shroud([[-226, 30], [-214, 92], [-186, 168], [-104, 208], [-70, 330], [-34, 412], [-8, 424], [16, 400], [44, 338], [92, 356], [146, 446], [164, 452], [174, 380], [184, 262], [192, 168], [222, 90], [234, 30]], 30, 19, 15), 0x413b33, 0xb3a98f);
    cord(cloth, P.hide, [[-206, 128, 20], [-120, 112, 98], [0, 106, 128], [120, 110, 102], [210, 124, 20]], 5, false); egg(cloth, P.hide, 40, 107, 132, 14, 11, 9); for (const s of [-1, 1]) cord(cloth, P.hide, [[40, 107, 136], [40+s*18, 72, 138], [40+s*12, 40, 138]], 3.6, false);
    ropes(it, [[-232, -4, 150], [-78, -8, 176], [84, -8, 176], [236, -4, 150]] as Pt[], 104, P.lip, 28);
    written(it, 118, 50, [6, 58, 186], card(118, 50, 'NOT YET', '#cfc6ac'));

    // ---- the chandelier, and what it does to the room ----
    const hung = k.part(k.pin(.725, -.01, .9)); rod(hung, P.brass, [0, 60, 0], [0, -26, 0], 5);
    for (const [R, h, n] of [[168, -74, 12], [92, -38, 7]] as const) {
      const hoop = mesh(hung, P.brass, new T.TorusGeometry(R, 5, 3, 20), 0, h, 0); hoop.rotation.x = Math.PI/2;
      for (let i = 0; i<n; i++) { const a = i*2*Math.PI/n, cx = R*Math.sin(a), cz = R*Math.cos(a); rod(hung, P.wax, [cx, h, cz], [cx, h+22, cz], 5); egg(hung, plain(cz>-20 ? 0xffd07c : 0xb98a48), cx, h+32, cz, 4.4, 9, 4.4); if (i%2 === 0) cord(hung, P.brass, [[cx, h, cz], [cx*.4, h+34, cz*.4], [0, h+70, 0]], 2.2, false); if (cz>-40) for (let j = 0; j<2; j++) plate(hung, P.silver, round(cx, h-14-j*13, 5, 4, 1, 0, .6), cz, 2, 0); }
    }
    shine(k.back(-.1), 1500, 760, [across(.725), 300, 0], [1, .62, .3], 's=.3*pow(max(0.,1.-length(q*vec2(1.,1.)-vec2(0.,.3))),1.6);', clock);
    const halo = shine(k.back(.9), 1300, 900, [across(.36), 90, 0], [1, .66, .34], 's=.24*pow(max(0.,1.-length(q)),1.5);', clock);
    const side = k.pin(1.004, floor, 2.3); drape(side, 0x5e2630, -30, 700, 0, 170, 700, 4, 14, 6); cord(side, BEAD, [[-112, 270, 24], [-30, 244, 34], [50, 266, 24]], 8, false); frameOf(wall, across(.036), 160, 6, 90, 120, 12, BEAD, P.bronze);

    /** How far the cloth is off: it comes down while the line in her hand would clear the room, and goes up again. */
    let off = 0;
    const slips = follows(2.2, (t) => { off = t; });
    return { play: { cloth: slips.to }, idle(time) { clock.value = time; slips.idle(time); hung.rotation.z = time === 0 ? 0 : .008*Math.sin(time*.7); cloth.scale.set((1+(time === 0 ? 0 : .004*Math.sin(time*1.1)))*(1+.1*off), (1+(time === 0 ? 0 : .006*Math.sin(time*1.1)))*(off<.9 ? 1-.42*off : Math.max(.12, .622-(off-.9)*5)), 1+.12*off); cloth.rotation.z = -.05*Math.sin(off*Math.PI); halo.material.uniforms['push']!.value = time === 0 ? 1 : .95+.05*Math.sin(time*7.3)*Math.sin(time*3.1); } };
  },
};
export default set;
