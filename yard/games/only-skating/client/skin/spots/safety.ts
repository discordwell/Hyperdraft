// A bed as big as a room, made up at the bottom of a drain, with somebody in it, or something, right down under the quilt.
// There is a rule for each way anybody ever got hurt in one, and every rule is pinned up over the pillow. She rides the
// foot board. One more rule is lit each time she does.

import * as T from 'three';
import { box, cord, egg, loft, mesh, plate, ring, rod, type Paint } from '../materials.ts';
import { P } from '../palette.ts';
import { drawing, glow, letters, pasted, type Sheet } from '../citykit.ts';
import type { SpotSet } from '../spot.ts';

const RULES = ['NO JUMPING', 'LIE STILL', 'NO WHEELS', 'HANDS OUT', 'LIGHTS OUT', 'NO DREAMS', 'SLEEP NOW', 'NO WATER'];
/** Eight of the rules on one drawing, four across: a heading somebody meant, and the small print. */
function rules(c: CanvasRenderingContext2D, r: () => number): void {
  RULES.forEach((words, i) => {
    const a = i%4*128, b = Math.floor(i/4)*104, w = words.split(' ');
    c.save(); c.translate(a, b); c.fillStyle = ['#d9d0b0', '#cbbf98', '#e0d9c0', '#c4b48e'][i%4]!; c.fillRect(2, 2, 124, 100); c.fillStyle = '#a02a26'; c.fillRect(2, 2, 124, 13); c.fillStyle = '#1c191a'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = 'bold 27px "Arial Narrow", Arial, sans-serif'; w.forEach((t, j) => c.fillText(t, 64, 35+j*26, 116)); for (let j = 0; j<3; j++) c.fillRect(14, 76+j*8, 60+r()*40, 3); c.restore();
  });
}
/** A pillow: fat in the middle, pulled out at its corners. */
function pillow(a: number, b: number, c: number): T.BufferGeometry {
  const g = new T.SphereGeometry(1, 14, 8), p = g.getAttribute('position') as T.BufferAttribute;
  for (let i = 0; i<p.count; i++) { const x = p.getX(i), y = p.getY(i), s = 1+.42*Math.abs(x*y)*2; p.setXYZ(i, Math.sign(x)*Math.abs(x)**.7*a*s, Math.sign(y)*Math.abs(y)**.8*b*s, p.getZ(i)*c); }
  g.computeVertexNormals(); return g;
}
/** How many of them get lit before she has ridden enough. */
const LIT = 10;

const set: SpotSet = {
  ground: 'none',
  build(k) {
    const { x, y, deck, hero, floor, r } = k, top = y(hero.y), walk = y(floor), drop = top-walk;

    // ---- the bed, in the drain's own space: hundredths of a unit from the middle of the picture, going away from us ----
    const room = k.pin(.5, .5, 0), bed = k.part(room); bed.scale.setScalar(2);
    const L = -430, R = -34, HEAD = -165, FOOT = 262, W = R-L, mid = (L+R)/2;
    box(bed, P.bark, mid, 34, HEAD-14, W, 350, 14); plate(bed, P.bark, [[L, 205], [L, 214], [L+W*.16, 250], [L+W*.34, 268], [mid, 274], [R-W*.34, 268], [R-W*.16, 250], [R, 214], [R, 205]], HEAD-22, 16, 0);
    cord(bed, P.scrap, [[L-4, 214, HEAD-2], [L+W*.16, 252, HEAD-2], [L+W*.34, 271, HEAD-2], [mid, 277, HEAD-2], [R-W*.34, 271, HEAD-2], [R-W*.16, 252, HEAD-2], [R+4, 214, HEAD-2]], 7);
    for (const [a, z] of [[L, HEAD], [R, HEAD]] as const) { loft(bed, P.hide, [[-160, 17, 17], [196, 13, 13], [204, 20, 20], [214, 20, 20], [226, 9, 9]]); bed.children[bed.children.length-1]!.position.set(a, 0, z); egg(bed, P.scrap, a, 244, z, 21, 23, 21); }
    box(bed, P.hide, R+6, -58, (HEAD+FOOT)/2, 12, 44, FOOT-HEAD); box(bed, P.deep, mid, -66, (HEAD+FOOT)/2, W-8, 40, FOOT-HEAD); // the side of it, and the straw
    for (const [a, w, t] of [[mid-88, 150, .05], [mid+86, 146, -.06]] as const) { const g = new T.Group(); g.position.set(a, 16, HEAD+34); g.rotation.set(-.5, 0, t); bed.add(g); mesh(g, P.wax, pillow(w*.56, 47, 25)); }
    // The quilt, a square of every coat anybody ever left behind, over whoever it is: feet, belly, and no head.
    const quilt = k.part(bed), N = 11, M = 9, dyes: Paint[] = [0x5f7a4e, 0x9c4f42, 0x3f6486, 0xb09a58, 0x7a4c74, 0x4b7a6c, 0xa8703c, 0xa39c8c];
    const high = (a: number, t: number): number => { const s = (a-.5)*2+.12, body = Math.exp(-((s/.4)**2)), up = 74*Math.exp(-(((t-.2)/.09)**2))*(.75+.25*Math.cos(s*9))+104*Math.exp(-(((t-.6)/.2)**2))+34*Math.exp(-(((t-.86)/.1)**2)); return -36+body*up+7*Math.sin(a*17+t*5)*Math.sin(t*13)-46*Math.max(0, a-.93)/.07; };
    for (let i = 0; i<N; i++) for (let j = 0; j<M; j++) {
      const pos: number[] = [], idx = [0, 1, 3, 1, 4, 3, 1, 2, 4, 2, 5, 4, 3, 4, 6, 4, 7, 6, 4, 5, 7, 5, 8, 7];
      for (let q = 0; q<3; q++) for (let p = 0; p<3; p++) { const a = (i+p/2)/N, t = (j+q/2)/M; pos.push(L+W*a*1.02, high(a, t)+(p === 1 && q === 1 ? 5 : 0), FOOT-8-(FOOT-HEAD-56)*t); }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); mesh(quilt, dyes[(i*3+j*5+Math.floor(r()*2))%8]!, geo);
    }
    // The rules.
    const sheets: Sheet[] = [], first: number[] = [];
    for (let i = 0; i<84; i++) { const col = i%12, row = Math.floor(i/12), s = .92+r()*.3; sheets.push({ at: [L+22+(W-44)*(col+.5)/12+(r()-.5)*7, 40+row*30+(r()-.5)*8, HEAD-5+(i*7%5)*.8], w: 37*s, h: 30*s, lean: (r()-.5)*.24, part: [(i*5+row)%4/4, Math.floor((i*3+row)/2)%2/2, .25, .5], light: .3+r()*.12 }); }
    for (const [a, b, w] of [[L-6, 60, 38], [L+2, 128, 34], [R+2, 92, 36], [R-6, 160, 32]] as const) sheets.push({ at: [a, b, HEAD+20], w, h: w*.8, lean: (r()-.5)*.4, part: [r()<.5 ? .25 : .5, .5, .25, .5], light: .42 });
    const wall = pasted(bed, drawing([512, 208], rules), sheets, [.86, .74, .56], .8), lit = wall.geometry.getAttribute('lit') as T.BufferAttribute;
    for (let i = 0; i<LIT; i++) first.push([53, 30, 68, 19, 41, 62, 9, 80, 45, 27][i]!);
    // The night light on the post by the pillow.
    const lamp = new T.Group(); lamp.position.set(R-6, 62, HEAD+42); bed.add(lamp); mesh(lamp, new T.MeshBasicMaterial({ color: 0xffc66a }), new T.SphereGeometry(12, 8, 6)); ring(lamp, P.iron, 0, 0, 0, 14, 1.8); rod(lamp, P.iron, [0, 13, 0], [0, 30, -14], 2); glow(lamp, 330, 300, [0, 0, 8], '1.,.62,.26', 's=.55*pow(max(0.,1.-length(q)),2.2);');

    // ---- under her: the foot board, its turned legs, and the corner where it came down ----
    const from = -.05, bend = .262, end = .432;
    box(deck, P.scrap, (x(from)+x(bend))/2, top-8, -12, x(bend)-x(from), 16, 36); box(deck, P.gum, (x(from)+x(bend))/2, top-1.2, 0, x(bend)-x(from)-6, 2.4, 12); box(deck, P.hide, (x(from)+x(bend))/2, top-22, -14, x(bend)-x(from), 12, 24); box(deck, P.hide, (x(from)+x(bend))/2, walk+18, -14, x(bend)-x(from), 16, 26);
    for (let u = from+.012; u<bend-.01; u += .0262) { const a = x(u); rod(deck, P.bark, [a, walk+24, -14], [a, walk+52, -14], 8, 13, 7); rod(deck, P.bark, [a, walk+52, -14], [a, top-26, -14], 13, 7, 7); }
    for (const u of [.012, .25]) { box(deck, P.hide, x(u), (walk+top)/2-10, -8, 34, drop-8, 34); egg(deck, P.scrap, x(u), walk+10, 0, 24, 14, 20); }
    { const n = 5, line = (t: number) => walk+3+(drop-3)*(1-t)*(1-.24*t); for (let i = 0; i<n; i++) { const p = i/n, q = (i+1)/n, a = x(bend+(end-bend)*p), b = x(bend+(end-bend)*q), w = Math.hypot(b-a, line(q)-line(p)), t = Math.atan2(line(q)-line(p), b-a); box(deck, P.scrap, (a+b)/2, (line(p)+line(q))/2-8, -12, w+2, 16, 34, 0, t); box(deck, P.gum, (a+b)/2, (line(p)+line(q))/2-1.4, 0, w+2, 2.4, 11, 0, t); } }
    box(deck, P.bark, x(.318), walk+12, -22, 120, 24, 26, 0, -.12); // what that corner stands on
    // The blanket over it, one slipper, and what is kept under a bed.
    const slip = k.pin(.402, floor-.003, 2.62); loft(slip, P.scar, [[0, 58, 24], [16, 60, 26], [28, 44, 24, -14], [40, 20, 16, -32], [44, 6, 6, -36]], .9); loft(slip, P.deep, [[24, 26, 17, 26], [30, 25, 16, 26]]); egg(slip, P.linen, -34, 45, 6, 13, 12, 12);
    const pot = k.pin(.088, floor-.002, 2.9); loft(pot, P.aged, [[0, 24, 22], [6, 34, 30], [30, 42, 36], [52, 34, 30], [58, 42, 36], [62, 40, 34]]); loft(pot, P.deep, [[60, 34, 28], [62.6, 34, 28]]); cord(pot, P.aged, [[40, 46, 0], [60, 40, 0], [56, 22, 0], [40, 20, 0]], 4.6);
    k.ground(-.06, 1.06, floor, P.shadow, P.moss);
    for (let u = -.04; u<1.05; u += .064) box(deck, r()<.4 ? P.stone : P.deep, x(u+.03), walk-27, 5, x(.061)-x(0), 30, 2);
    // Two of its blocks for the one who has to stand on something.
    for (const p of k.perches) { const h = y(p.y)-walk, c = x(p.x); for (const s of [-1, 1]) { box(deck, s<0 ? P.scar : P.blue, c+s*78, walk+h/2, -12, 152, h, 20); box(deck, P.linen, c+s*78, walk+h/2, -1.6, 128, h-14, 2); letters(deck, P.deep, s<0 ? 'N' : 'O', c+s*78, walk+h/2, .4, h-24, 7); } }
    return {
      play: { rules: (t) => { const n = Math.round(t*LIT); first.forEach((i, j) => { for (let q = 0; q<4; q++) lit.setX(i*4+q, j<n ? 1.5 : sheets[i]!.light!); }); lit.needsUpdate = true; } },
      idle(time) { quilt.scale.y = time === 0 ? 1 : 1+.035*Math.sin(time*.9); quilt.position.y = (quilt.scale.y-1)*36; },
    };
  },
};
export default set;
