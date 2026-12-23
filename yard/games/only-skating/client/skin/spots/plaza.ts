// The Plaza: a hundred white ledges that nobody has ever put a wheel to, laid out in rows, and in the middle of them a hill
// of the ones there was no room for. She rides the nearest. `plaza-roped`: the same at closing time. The scratch she left
// has been given a frame, and a rope.

import * as T from 'three';
import { box, cord, egg, plate, rod } from '../materials.ts';
import { across, card, flat, footAt, letters, mixed, plain, ropes, shine, written } from '../museum.ts';
import { P } from '../palette.ts';
import type { SpotSet } from '../spot.ts';

const set: SpotSet = {
  ground: 'street',
  skyline: { at: [0, 6], without: ['future:plinth-fields'] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, late = k.id === 'plaza-roped', top = y(hero.y), walk = y(floor), clock = { value: 0 }, street = k.back(0);
    const side = P.aged, lit = P.wick, air = late ? 0x4a4058 : 0x7c95a6;
    /** The stone's top and its face to us, `off` of the way into the haze: whiter than anything else in the war. */
    const white = (off: number) => plain(mixed(late ? 0xa396ac : 0xe9f1f2, air, off)), shade = (off: number) => plain(mixed(late ? 0x5d5468 : 0x9aa9b3, air, off));
    /** A ledge as they are all cut: a block a hand off the ground on its own shadow. */
    const ledge = (p: T.Object3D, cx: number, foot: number, z: number, w: number, h: number, d: number, off = 0) => {
      box(p, P.deep, cx, foot+h*.07, z, w*.94, h*.16, d*.9); box(p, side, cx, foot+h*.56, z, w, h*.84, d);
      box(p, shade(off), cx, foot+h*.52, z+d/2, w-1, h*.76, 2); box(p, white(off), cx, foot+h*.95, z+.5, w+3, h*.12, d+3);
    };

    // ---- the pavement, and the ledge she is on ----
    k.ground(-.06, 1.06, floor, P.stone, P.pewter);
    for (let u = -.05; u<1.04; u += .105) box(deck, P.deep, x(u), walk-90, -7, 3, 170, 8);
    const end = .318, w = x(end)-x(-.06), m = (x(end)+x(-.06))/2, h = top-walk;
    box(deck, P.deep, m, walk+9, -34, w-46, 18, 52); box(deck, side, m, walk+18+(h-18)/2, -31, w, h-18, 62); box(deck, shade(0), m, walk+18+(h-30)/2, 0, w-3, h-36, 3); box(deck, white(0), m, top-8, -30, w+8, 16, 70);
    box(deck, P.slate, m, top-19, 1, w, 6, 3); for (let i = 0; i<9; i++) box(deck, P.frost, x(-.03+i*.036+r()*.02), walk+30+r()*64, 2, 26+r()*60, 1.4, 1.4, 0, .5+r()*.3);
    for (const u of [.098, .248]) box(deck, P.slate, x(u), walk+h/2+3, 1.5, 2.4, h-26, 2);
    const last = k.part(deck); box(last, lit, m, top-6, 7, w+4, 7, 3);

    // ---- the rest of the hundred ----
    const rows = [[1.1, .72, 150, 46], [-.8, .55, 138, 44], [-3.4, .47, 118, 38], [-6.6, .4, 96, 31], [-10.4, .33, 74, 25]] as const;
    rows.forEach(([z, , w1, h1], i) => {
      const g = k.back(z), foot = 500-1000*footAt(floor, z), gap = w1*1.62;
      for (let c = -1300+(i%2)*gap/2; c<1300; c += gap) if (i || c>-60) ledge(g, c, foot, 0, w1, h1*(.94+r()*.1), 60, .24+i*.17);
    });
    // The hill: tier on tier of them, and what they are kept clean with left on the way up.
    const z = .95, hill = k.pin(.412, footAt(floor, z), z), tiers = [[452, 74, 4], [360, 72, 3], [268, 70, 3], [180, 68, 2], [88, 66, 1]] as const, glows: T.Group[] = [];
    let at = 0;
    tiers.forEach(([tw, th, n], i) => {
      const one = tw/n, depth = 250-i*46;
      for (let j = 0; j<n; j++) ledge(hill, -tw/2+one*(j+.5), at, (r()-.5)*6, one-7, th, depth, .1+.03*((i+j)%3));
      const g = k.part(hill), front = depth/2+4;
      for (let j = 0; j<n; j++) box(g, lit, -tw/2+one*(j+.5), at+th*.93, front, one-6, th*.13, 4);
      glows.push(g); at += th;
    });
    glows.unshift(last);
    const warm = shine(hill, 760, 560, [0, 190, 140], [1, .72, .34], 's=.55*pow(max(0.,1.-length(q)),1.6);', clock);
    // A ladder up it, a bucket at the top, and the cloth over the edge.
    const steps = new T.Group(); hill.add(steps); steps.position.set(168, 0, 150); steps.rotation.z = .22;
    for (const s of [-1, 1]) rod(steps, P.wood, [s*19, 0, 0], [s*15, 318, 0], 4);
    for (let i = 1; i<9; i++) box(steps, P.wood, 0, i*36, 0, 36, 5, 5);
    rod(hill, P.nickel, [16, at, 26], [16, at+34, 26], 15, 19); cord(hill, P.scrap, [[-3, at+32, 26], [16, at+56, 26], [35, at+32, 26]], 1.8, false); rod(hill, P.wood, [22, at+6, 26], [58, at+112, 20], 3); egg(hill, P.linen, 19, at+36, 26, 15, 9, 12);
    plate(hill, P.linen, [[-44, at+2], [-8, at+2], [-6, at-40], [-15, at-52], [-24, at-41], [-36, at-55], [-45, at-38]], 34, 3, 0);

    // ---- a board on its legs, where somebody has just been over it with a mop ----
    const wet = k.pin(.482, footAt(floor, 2.4), 2.4);
    if (!late) { for (const s of [-1, 1]) { const b = plate(wet, P.sulphur, [[-30, 0], [-22, 96], [22, 96], [30, 0]], 0, 3, 0); b.rotation.x = -s*.2; b.position.z = s*20; } written(wet, 46, 74, [0, 52, 14], (c) => { letters(c, 'WET', 23, 22, 28, 38, '#1b1c1f'); letters(c, 'STONE', 23, 50, 28, 38, '#1b1c1f'); }).rotation.x = -.2; }

    // ---- shadows, short and hard at noon, long at closing ----
    for (const [u, l] of [[.02, .3], [.55, .1], [.8, .1]] as const) flat(street, P.asphalt, floor, late ? [[u, 2.05], [u+l, 2.05], [u+l+.2, 2.7], [u+.2, 2.7]] : [[u, 1.95], [u+l, 1.95], [u+l, 2.1], [u, 2.1]], 1.6);
    for (const p of k.perches) { const c = x(p.x), up = y(p.y)-walk; box(deck, P.deep, c, walk+6, -16, 400, 12, 24); box(deck, side, c, walk+10+(up-10)/2, -14, 430, up-10, 26); box(deck, shade(.3), c, walk+10+(up-22)/2, 0, 426, up-24, 2); box(deck, white(.2), c, y(p.y)-6, -12, 440, 12, 30); }

    // ---- her scratch, and what has been done about it ----
    const posts = late ? k.part(k.pin(.7, floor, 2.96)) : null;
    if (posts) {
      const f = k.pin(.262, .5-(walk+h*.5)/1000, 3.22);
      for (const [a, b] of [[0, 43], [0, -43]] as const) box(f, P.brass, a, b, 3, 142, 13, 10);
      for (const s of [-1, 1]) { box(f, P.brass, s*65, 0, 3, 13, 92, 10); box(f, P.bronze, s*65, 0, 9, 4, 74, 4); }
      for (let i = 0; i<7; i++) box(f, i%2 ? P.deep : P.asphalt, -8+r()*14, -12+i*5, 2, 60+r()*38, 1.5+r()*3, 2, 0, .16+r()*.05);
      written(f, 74, 26, [118, -18, 8], card(74, 26, 'UNTITLED'));
      const feet = [[.196, 16], [.332, 16]] as const;
      ropes(k.pin(.262, floor, 3.24), feet.map(([u, g]) => [(u-.262)*2300, 0, g]), 92, P.lip, 22);
      ropes(posts, [[-150, 0, 50], [150, 0, 50], [132, 8, -90], [-132, 8, -90]], 158, plain(0xa83246), 40, true);
    }
    const hush = k.back(-11.5);
    // The far wall of the place, and the one door in it.
    box(hush, late ? P.dusk : P.slate, 0, 44, 0, 2700, 70, 10); box(hush, P.pewter, 0, 80, 4, 2700, 6, 14);
    for (let i = -8; i<=8; i++) box(hush, P.stone, i*160, 48, 8, 16, 78, 14);

    const show = (t: number) => { glows.forEach((g, i) => { g.visible = t*6>i+.001; }); warm.visible = t>.01; warm.material.uniforms['push']!.value = t; };
    show(0);
    const rise = (t: number) => { if (posts) { const e = 1-(1-t)**3; posts.visible = t>0; posts.position.y = -200*(1-e); } };
    rise(0);
    return {
      play: late ? { rope(t, where) { if (where) k.move(posts!.parent as T.Group, where); rise(t); } } : { ledges: show },
      idle(time) { clock.value = time; },
    };
  },
};
export default set;
