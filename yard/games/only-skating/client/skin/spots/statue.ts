// A square with a dry fountain in it, under a hard moon. The rider on it lost his head to whoever holds the square now, and
// it lies in the basin with the leaves; from where she comes, the moon stands where it was. She rides the fountain's lip.

import * as T from 'three';
import { box, buildAt, cord, egg, loft, mesh, plate, ring, rod, type Pt } from '../materials.ts';
import { P } from '../palette.ts';
import { drape, glow } from '../citykit.ts';
import type { Kit, SpotSet } from '../spot.ts';

type Group = ReturnType<Kit['pin']>;

/** Stone that has stood out in the rain a hundred years. */
const PALE = 0x5f6a72, DARK = 0x474f58, MOONLIT = 0x93a1ab;

/** The horse and what is left of the rider, the horse's near forefoot lifted, facing left; hooves at 0. */
function rider(p: Group): void {
  buildAt('stage', () => {
    // The barrel, chest and quarters: one loft along its length.
    const barrel = new T.Group(); p.add(barrel); barrel.rotation.z = Math.PI/2; barrel.position.y = 196;
    loft(barrel, PALE, [[-124, 20, 20, 4], [-112, 48, 38, 2], [-76, 60, 48, 2], [-20, 54, 46, -2], [40, 56, 46, -2], [84, 58, 42, 8], [112, 40, 32, 22], [124, 16, 14, 28]], 1, 0, 0, 16);
    // Neck, head, mane, all bent down on the rein.
    cord(p, PALE, [[-92, 214, 0], [-126, 262, 0], [-140, 304, 0], [-160, 326, 0]], 30); loft(p, PALE, [[196, 36, 34, -100], [236, 34, 29, -112], [282, 28, 24, -132], [322, 22, 20, -148]]);
    const head = new T.Group(); p.add(head); head.position.set(-150, 326, 0); head.rotation.z = -.5; loft(head, PALE, [[-86, 11, 12], [-74, 16, 15], [-40, 18, 16], [-4, 26, 19], [14, 20, 17], [22, 8, 10]]); for (const s of [-1, 1]) plate(head, PALE, [[-8, 14], [2, 44], [8, 14]], s*10-3, 5, 1);
    cord(p, DARK, [[-84, 262, 4], [-104, 298, 4], [-120, 328, 4], [-142, 350, 4]], 13); cord(p, DARK, [[-190, 262, 18], [-120, 268, 34], [-44, 288, 30]], 3.4, false);
    // Legs: three down and one up.
    for (const [a, z, lift] of [[-84, 24, true], [-74, -24, false], [84, 24, false], [98, -24, false]] as const) {
      const back = a>0, knee: Pt = lift ? [a-44, 118, z] : [a+(back ? 8 : -4), 92, z], hoof: Pt = lift ? [a-30, 62, z] : [a+(back ? -8 : 0), 12, z];
      rod(p, PALE, [a, 186, z], knee, back ? 27 : 20, 12, 9); rod(p, PALE, knee, hoof, 11, 8.4, 8); egg(p, PALE, ...knee, 13, 13, 13); rod(p, DARK, hoof, [hoof[0]-3, hoof[1]-13, hoof[2]], 10, 16, 8);
    }
    cord(p, DARK, [[118, 222, 0], [146, 196, 0], [152, 130, 0], [140, 74, 0]], 14); cord(p, DARK, [[122, 218, 4], [156, 180, 4], [164, 116, 4], [156, 90, 4]], 9);
    // The saddle cloth, his leg, his coat of plates, one arm on the rein and one up, with a sword that ends too soon.
    drape(p, DARK, { rx: 62, rz: 54, top: 250, foot: 150, folds: 5, deep: .1, flare: 1.08, rag: 5, rows: 3 });
    rod(p, PALE, [0, 262, 44], [-44, 214, 60], 24, 18); rod(p, PALE, [-44, 214, 60], [-30, 132, 60], 17, 12); loft(p, DARK, [[118, 12, 24], [130, 14, 26]]); p.children[p.children.length-1]!.position.set(-34, 0, 60);
    loft(p, PALE, [[246, 44, 40], [276, 36, 32], [330, 50, 38], [372, 58, 36], [392, 36, 28], [404, 24, 22], [414, 22, 21, 2]], .92); for (let i = 0; i<4; i++) ring(p, DARK, 0, 262+i*17, 0, 41-i*1.6, 3, true);
    for (const z of [-46, 46]) egg(p, DARK, 2, 372, z, 27, 22, 22);
    cord(p, PALE, [[-2, 366, 52], [-34, 320, 62], [-66, 292, 40]], 14); cord(p, PALE, [[4, 372, -50], [38, 418, -58], [52, 478, -48]], 14); egg(p, PALE, 53, 492, -48, 15);
    rod(p, DARK, [36, 496, -48], [76, 500, -48], 5); plate(p, DARK, [[46, 500], [62, 500], [65, 566], [58, 580], [54, 566], [48, 584]], -51, 6, 1);
    // The stump of his neck, broken off slantwise.
    egg(p, P.steps, 2, 416, 0, 21, 7, 20, -.3);
    // His cloak down over the quarters.
    const cloak = new T.Group(); p.add(cloak); cloak.position.set(34, 0, 0); cloak.rotation.y = .7; drape(cloak, DARK, { rx: 50, rz: 46, top: 386, foot: 190, folds: 6, deep: .16, flare: 1.7, rag: 10, lean: 36, round: 1.5, seed: 3 });
  });
}
/** His head, as big as a barrel, looking at whoever comes down: a nose somebody has chipped, a beard in ropes, a band round the hair. */
function headOf(p: Group): void {
  buildAt('stage', () => {
    egg(p, MOONLIT, 0, 4, 0, 40, 46, 42); loft(p, MOONLIT, [[-62, 20, 22, 0, 6], [-40, 31, 32, 0, 4], [-8, 37, 38]]);
    plate(p, MOONLIT, [[-6, 16], [-12, -14], [10, -14], [5, 16]], 36, 14, 3); // the nose
    for (const s of [-1, 1]) { egg(p, P.deep, s*17, 5, 38, 11, 7, 5); box(p, MOONLIT, s*17, 16, 38, 27, 7, 12, 0, s*-.16); egg(p, MOONLIT, s*41, -2, 0, 6, 13, 9); }
    box(p, P.deep, 0, -28, 37, 22, 5, 6); for (const s of [-1, 1]) cord(p, DARK, [[0, -20, 41], [s*12, -22, 39], [s*22, -34, 31]], 3.4);
    loft(p, DARK, [[-92, 7, 8, 0, 16], [-76, 20, 18, 0, 12], [-54, 32, 28, 0, 6], [-34, 37, 30, 0, 0]], .9, .16);
    ring(p, DARK, 0, 28, 0, 38, 5, true); for (let i = 0; i<11; i++) { const a = -1.9+i*.38; egg(p, DARK, Math.sin(a)*35, 36+i%2*6, Math.cos(a)*32, 13, 11, 11); } egg(p, DARK, 0, 40, -6, 35, 18, 32);
  });
}

const set: SpotSet = {
  ground: 'street',
  skyline: { at: [-190, -30], without: ['future:void-ship'] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, top = y(hero.y), walk = y(floor), U = .388;

    // ---- the moon ----
    const moon = k.pin(U+.001, .168, -9); mesh(moon, new T.MeshBasicMaterial({ color: 0xbfd0dc }), new T.CircleGeometry(66, 40)); for (const [a, b, d] of [[-20, 18, 17], [22, -8, 12], [-6, -30, 14], [30, 26, 7]] as const) mesh(moon, new T.MeshBasicMaterial({ color: 0xa9bcca }), new T.CircleGeometry(d, 16), a, b, 1);
    glow(moon, 900, 900, [0, 0, -2], '.44,.6,.8', 's=.5*pow(max(0.,1.-length(q)),2.4);');

    // ---- bare trees round the square, and the walls behind them ----
    const wall = k.back(-1.2);
    for (let i = 0, a = -1240; a<1240; i++) { const w = 150+r()*130, h = (Math.abs(a+60)<360 ? 150 : 230)+r()*90; a += w; box(wall, i%2 ? P.shadow : P.dusk, a-w/2, -170+h/2, -30, w-3, h, 50); for (let j = 0; j<2; j++) for (const q of [-.22, .22]) box(wall, P.deep, a-w/2+w*q, -100+j*88, -3, 22, 46, 3); box(wall, P.stone, a-w/2, -166+h, -26, w+8, 8, 60); }
    const tree = (p: Group, a: number, b: number, z: number, h: number) => {
      const grow = (from: Pt, dir: number, long: number, thick: number, n: number): void => {
        const to: Pt = [from[0]+Math.sin(dir)*long, from[1]+Math.cos(dir)*long, from[2]+(r()-.5)*long*.3]; rod(p, P.deep, from, to, thick, thick*.66, 5);
        if (n === 0) return; for (const s of n>2 ? [-1, 1, .2] : [-1, 1]) grow(to, dir+s*(.34+r()*.3), long*(.62+r()*.2), thick*.62, n-1);
      };
      grow([a, b, z], (r()-.5)*.1, h*.36, h*.034, 4);
    };
    const wood = k.back(.6); for (const [a, h] of [[-820, 560], [270, 440], [610, 600], [905, 500]] as const) tree(wood, a, -248, 0, h);

    // ---- the fountain: its far lip, its dry bed, and the rider in the middle ----
    const basin = k.pin(.235, hero.y+.012, 2.1), A = 660, B = 420, Z = -430, N = 30;
    for (let i = 0; i <= N; i++) {
      const a = Math.PI*(1.04+.92*i/N), b = Math.PI*(1.04+.92*(i+1)/N), p: Pt = [Math.cos(a)*A, 0, Z+Math.sin(a)*B], q: Pt = [Math.cos(b)*A, 0, Z+Math.sin(b)*B], w = Math.hypot(q[0]-p[0], q[2]-p[2]), turn = -Math.atan2(q[2]-p[2], q[0]-p[0]);
      const g = new T.Group(); g.position.set((p[0]+q[0])/2, 0, (p[2]+q[2])/2); g.rotation.y = turn; basin.add(g); box(g, i%4 ? P.steps : P.frost, 0, 0, 0, w+2, 26, 62); box(g, P.slate, 0, -60, 10, w+4, 110, 30);
    }
    mesh(basin, P.slate, new T.CircleGeometry(1, 36).rotateX(-Math.PI/2).scale(A, 1, B), 0, -76, Z);
    const stand = k.pin(U, .655, 1.25); box(stand, P.slate, 0, 12, 0, 330, 74, 190, 9); box(stand, P.steps, 0, 52, 0, 356, 16, 214); box(stand, P.steps, 0, -22, 0, 370, 18, 226);
    for (const s of [-1, 1]) { egg(stand, DARK, s*118, 8, 98, 20, 22, 14); rod(stand, P.iron, [s*118, 2, 106], [s*118, -2, 134], 6); box(stand, P.moss, s*118, -30, 98, 22, 60, 4); } // the spouts, and the green under them
    const fell = k.part(stand, 0, 58, 0); fell.rotation.y = -.16; rider(fell);
    const lying = k.pin(.316, .578, 2.5), skull = k.part(lying); skull.rotation.set(-.04, -.4, .44); skull.scale.setScalar(1.16); headOf(skull); box(lying, P.slate, 0, -108, 0, 230, 40, 60);
    // Leaves, and one tin of something.
    for (let i = 0; i<26; i++) box(lying, [P.hide, P.scar, P.stain, P.scrap][i%4]!, -120+r()*420, -84+r()*7, 20+r()*60, 14+r()*8, 3, 10, 0, r()-.5);
    rod(lying, P.nickel, [112, -40, 60], [140, -38, 66], 9);

    // ---- under her: the lip, a moulding as wide as a road, and where the shell took it out, a slope of it down to the square ----
    const bend = .262, end = .432, drop = top-walk;
    for (let u = -.05, i = 0; u<bend-.002; i++) { const w = Math.min(.052, bend-u), c = x(u+w/2), l = x(u+w)-x(u)-2; box(deck, i%3 ? P.steps : P.frost, c, top-11, -10, l, 22, 46); box(deck, P.slate, c, top-27, -13, l, 12, 38); u += .052; }
    box(deck, P.edge, (x(-.05)+x(bend))/2, top-1.4, 8, x(bend)-x(-.05), 2.8, 11); box(deck, P.deep, x(.13), top-2.2, 13.4, x(.2)-x(0), 4.4, 1);
    k.ground(-.06, bend-.006, .5-(top-33)/1000, P.slate, P.stone);
    for (let i = 0; i<7; i++) { const c = x(-.02+i*.043); plate(deck, P.stone, [[c-40, top-140], [c-40, top-62], [c-20, top-47], [c+20, top-47], [c+40, top-62], [c+40, top-140], [c+33, top-140], [c+33, top-66], [c+17, top-54], [c-17, top-54], [c-33, top-66], [c-33, top-140]], 2, 3, 0); egg(deck, P.stone, c, top-92, 2, 13, 16, 5); }
    { const N = 7; for (let i = 0; i<N; i++) { const a = bend+(end-bend)*i/N, b = bend+(end-bend)*(i+1)/N, f = (t: number) => walk+3+(drop-3)*(1-t)*(1-t*.28), ha = f(i/N), hb = f((i+1)/N), w = Math.hypot(x(b)-x(a), hb-ha), t = Math.atan2(hb-ha, x(b)-x(a)); box(deck, i%2 ? P.steps : P.slate, (x(a)+x(b))/2, (ha+hb)/2-15, -14, w+3, 30, 40, 0, t); box(deck, P.edge, (x(a)+x(b))/2, (ha+hb)/2-1.6, 4, w+2, 3, 10, 0, t); if (ha-walk>30) box(deck, P.slate, (x(a)+x(b))/2, (ha+walk)/2-20, -22, x(b)-x(a)+2, ha-walk-10, 26); } }
    for (let i = 0; i<8; i++) box(deck, i%2 ? P.slate : P.steps, x(.36+r()*.075), walk+3+r()*6, 2+r()*4, 12+r()*18, 8+r()*12, 10, 0, r());
    k.ground(bend-.012, 1.06, floor, P.shadow, P.pewter);
    for (let u = end; u<1.05; u += .027) box(deck, r()<.35 ? P.slate : P.deep, x(u), walk-21, 5, x(.024)-x(0), 20, 2);
    for (const p of k.perches) { const h = y(p.y)-walk, c = x(p.x); box(deck, P.slate, c, walk+h/2-2, -12, 384, h-2, 16); box(deck, P.steps, c, y(p.y)-6, -8, 402, 12, 20); }
    // A bench, and somebody's paper on it.
    const bench = k.pin(.985, floor-.004, 2.5); for (const s of [-1, 1]) { box(bench, P.iron, s*76, 26, 0, 9, 52, 50); box(bench, P.iron, s*76, 74, -22, 9, 60, 7); } for (let i = 0; i<3; i++) { box(bench, P.hide, 0, 54, -14+i*17, 190, 5, 14); box(bench, P.hide, 0, 72+i*17, -24, 190, 13, 4); }

    // What was standing under it when it went over.
    const under = k.pin(.63, floor-.002, 3.05), glove = k.part(under); rod(glove, P.aged, [0, -4, 0], [6, 30, 0], 13, 11); egg(glove, P.vellum, 8, 40, 0, 13, 15, 8); for (let i = 0; i<4; i++) cord(glove, P.vellum, [[-1+i*6, 48, 0], [-4+i*8, 66, 2], [-5+i*9, 78-Math.abs(i-1.5)*4, 6]], 3.6, false); cord(glove, P.vellum, [[-4, 40, 4], [-16, 48, 6]], 3.8, false); glove.visible = false;
    return {
      play: { statue: (t, where) => {
        // A pause; a creak; and then all of it at once.
        const q = Math.max(0, (t-.22)/.6), a = q>=1 ? 1 : q**3, hop = q>1 ? Math.max(0, .03*Math.sin((t-.82)*40)*(1-t)) : 0;
        fell.rotation.z = -(t>0 && t<.22 ? .012*Math.sin(t*90) : 0)-1.52*a+hop; fell.position.set(110*a, 58-44*a, 60*a);
        glove.visible = t>=.82; if (where) k.move(under, { x: where.x, y: floor-.002 });
      } },
    };
  },
};
export default set;
