// The Closed Bridge: the drawbridge stuck half way up the night they closed it, its chains still pulling, fog up to the
// road's edge and a boat's red lamp a long way down in it. She rides the parapet to where it is broken off, and down the
// lamp post that fell across the break.

import * as T from 'three';
import { box, cord, egg, loft, mesh, plate, ring, rod, type Pt } from '../materials.ts';
import { P } from '../palette.ts';
import { chain, glow, letters } from '../citykit.ts';
import type { SpotSet } from '../spot.ts';

const RED = new T.MeshBasicMaterial({ color: 0xff4630 });

const set: SpotSet = {
  ground: 'smoke',
  skyline: { at: [-120, -70], without: ['future:walking-nave', 'future:void-ship'] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, top = y(hero.y), walk = y(floor), drop = top-walk, HINGE = .478;

    // ---- the gate it belongs to: two round towers with slots for the chains, and the wall going off into the fog ----
    const works = k.pin(HINGE, floor-.004, 1.7);
    for (const [a, z] of [[330, -330], [560, -470]] as const) {
      const g = new T.Group(); g.position.set(a, -40, z); works.add(g);
      loft(g, P.shadow, [[-60, 128, 128], [40, 122, 122], [90, 108, 108], [560, 104, 104], [604, 124, 124], [650, 126, 126]]); loft(g, P.deep, [[648, 112, 112], [650, 112, 112]]);
      for (let i = 0; i<9; i++) { const q = -1.7+i*.42; const m = box(g, P.shadow, Math.sin(q)*114, 676, Math.cos(q)*114, 40, 54, 26); m.rotation.y = q; }
      for (const [h, q] of [[200, -.5], [330, .3], [450, -.8]] as const) { const m = box(g, P.deep, Math.sin(q)*107, h, Math.cos(q)*107, 11, 62, 6); m.rotation.y = q; }
      for (let i = 0; i<22; i++) { const q = -1.6+r()*2.6, h = 60+r()*480, m = box(g, i%2 ? P.stone : P.dusk, Math.sin(q)*106, h, Math.cos(q)*106, 34+r()*14, 20, 5); m.rotation.y = q; }
      for (let i = 0; i<4; i++) cord(g, P.moss, [[-60+i*30, 560, 106], [-64+i*32, 470-r()*60, 109], [-60+i*30, 380-r()*120, 108]], 5);
    }
    box(works, P.deep, 445, 150, -470, 200, 420, 60); // the way in between them, shut
    for (let i = 0; i<4; i++) rod(works, P.iron, [380+i*36, 0, -430], [380+i*36, 350, -430], 5); for (let i = 0; i<4; i++) rod(works, P.iron, [360, 60+i*84, -428], [520, 60+i*84, -428], 5);
    const wall = k.back(-1.6); for (let i = 0; i<14; i++) { const a = 330+i*84; box(wall, i%3 ? P.dusk : P.shadow, a, -60, 0, 85, 330+r()*8, 60); if (i%2) box(wall, P.dusk, a, 122, 8, 52, 44, 50); }

    // ---- the leaf, half way: planks across, long timbers under them, iron straps; what was on it when it went up ----
    const turn = new T.Group(); turn.rotation.y = .46; works.add(turn); const leaf = new T.Group(); leaf.rotation.z = Math.PI-.95; turn.add(leaf);
    for (let i = 0; i<14; i++) if (i !== 9) box(leaf, [P.wood, P.scrap, P.khaki][i%3]!, 24+i*43, 0, (r()-.5)*8, 39, 13, 258+r()*12);
    for (const z of [-106, -36, 36, 106]) box(leaf, P.scrap, 306, 19, z, 612, 26, 22);
    for (const a of [70, 250, 430, 596]) { box(leaf, P.iron, a, 34, 0, 20, 7, 268); for (const z of [-106, -36, 36, 106]) egg(leaf, P.nickel, a, 39, z, 5, 4, 5); }
    for (let i = 0; i<8; i++) box(leaf, i%2 ? P.scar : P.aged, 620, 6, -112+i*32, 9, 44, 32);
    for (let i = 0; i<9; i++) { const a = 120+r()*460, z = -120+r()*240; cord(turn, P.moss, [[-a*.58, a*.81-20, z], [-a*.58-4, a*.81-52, z+4], [-a*.58+2, a*.81-76-r()*50, z]], 3); }
    rod(works, P.iron, [0, 2, -130], [0, 2, 130], 19);
    // The two chains to the slots, one of them down to its last good links.
    const tip = (z: number): Pt => { const a = -620*Math.cos(.95), b = 620*Math.sin(.95); return [a*Math.cos(.46)+z*Math.sin(.46), b, -a*Math.sin(.46)+z*Math.cos(.46)]; };
    chain(works, P.iron, tip(112), [262, 560, -222], 21, 10); chain(works, P.iron, tip(-112), [320, 560, -224], 19, 34);
    for (const z of [112, -112]) { const [a, b, c] = tip(z); egg(works, P.nickel, a, b, c, 15); }
    const [ta, tb, tc] = tip(60), bike = k.part(works, ta-6, tb-8, tc+14);
    { const g = new T.Group(); g.rotation.set(0, .3, -1.36); g.position.set(6, -44, 0); bike.add(g); for (const a of [0, 98]) { const w = new T.Group(); w.position.x = a; g.add(w); mesh(w, P.tyre, new T.TorusGeometry(35, 2.6, 4, 20)); for (let i = 0; i<4; i++) rod(w, P.iron, [35*Math.cos(i*.785), 35*Math.sin(i*.785), 0], [-35*Math.cos(i*.785), -35*Math.sin(i*.785), 0], .9, .9, 4); }
      cord(g, P.nickel, [[98, 0, 0], [58, -4, 0], [36, 46, 0], [84, 42, 0], [58, -4, 0]], 2.6, false); cord(g, P.nickel, [[98, 0, 0], [82, 52, 0], [74, 58, 0], [92, 60, 6]], 2.6, false); cord(g, P.nickel, [[0, 0, 0], [36, 46, 0], [32, 58, 0]], 2.6, false); box(g, P.hide, 31, 60, 0, 24, 5, 9); }

    // ---- the lamp a long way down, and the splash when something gets there ----
    const below = k.pin(.404, .612, -2.6); egg(below, RED, 0, 0, 0, 5, 6, 5); glow(below, 250, 250, [0, -8, 4], '1.,.2,.13', 's=.8*pow(max(0.,1.-length(q*vec2(1.,q.y<0.?.7:1.3))),2.6);');
    const wet = glow(k.pin(.31, .66, 2.2), 170, 150, [0, 24, 0], '.55,.66,.78', 'float w=.16+.5*st.y; vec2 p=vec2(q.x*1.6,st.y*.5-on*.4); float n=texture2D(smog,p).g; s=.6*smoothstep(.36,.7,n+.25*(1.-st.y))*(1.-smoothstep(w*.5,w,abs(q.x)))*smoothstep(1.,.5,st.y/max(.05,on));'); wet.on = 0;

    // ---- under her: the parapet, its coping worn by elbows, three courses of it, and the place where it stops ----
    const from = -.05, bend = .262, end = .43;
    const loose = [0, 1, 2, 3, 4, 5].map(() => k.part(deck)), hold = (u: number, row: number) => u<.209 ? deck : loose[Math.min(5, (u>.236 ? 3 : 0)+row)]!;
    for (let u = from, i = 0; u<bend-.004; i++) { const w = u<.2 && u+.052>.2 ? .209-u : u<.209 ? .05 : .027; box(hold(u, 0), i%3 ? P.stone : P.steps, x(u+w/2), top-11, -10, x(w)-x(0)-2, 22, 44); box(hold(u, 0), P.frost, x(u+w/2), top-1.2, 5, x(w)-x(0)-4, 2.4, 14); u += w; }
    for (let row = 0; row<3; row++) for (let u = from+(row%2 ? -.02 : 0), i = 0; u<bend+.004-row*.004; i++) { const w = u<.209 && u+.04>.209 ? .209-u : u<.209 ? .036+r()*.01 : .0262; if (w>.004) box(hold(u, row), [P.slate, P.stone, P.shadow][(i*2+row)%3]!, x(u+w/2), top-22-row*31-15.5, -14-r()*4, x(w)-x(0)-2.4, 29, 40); u += w; }
    k.ground(from, bend+.012, .5-(top-116)/1000, P.shadow, P.stone);
    for (let i = 0; i<5; i++) box(deck, P.deep, x(.01+i*.052), top-103, 1, 13, 15, 3); // drains
    // What it broke into, and the lamp post across it: a rail with a lamp at the far end.
    for (const [u, h, w, t] of [[.276, 62, .03, .1], [.298, 44, .034, -.14], [.33, 26, .036, .2], [.364, 13, .03, -.2], [.39, 6, .022, .3]] as const) box(deck, r()<.5 ? P.slate : P.stone, x(u), walk+h*.42, -16, x(w)-x(0), h, 34, 0, t);
    k.ground(bend, 1.06, floor, P.shadow, P.pewter);
    for (let u = end+.004; u<1.05; u += .031) box(deck, r()<.3 ? P.slate : P.deep, x(u+.015), walk-22, 5, x(.029)-x(0), 22, 2);
    const post = k.part(deck, x(end-.012), walk+7, 6), px = x(bend-.018)-x(end-.012), ph = top-walk-14;
    const run = ([[bend-.018, top], [bend+.004, top-1], [end-.012, walk+16], [end, walk+3]] as const).map(([u, h]): Pt => [x(u)-x(end-.012), h-7.5-walk-7, -6]);
    cord(post, P.iron, run, 7.5, false); cord(post, P.edge, run.map(([a, b, c]): Pt => [a, b+5.4, c+3.3]), 2.3, false);
    rod(post, P.iron, [px, ph, 0], [px-14, ph+2, 0], 11, 13);
    for (const t of [.22, .52, .8]) { const a = px*(1-t), b = (top-walk-16)*(1-t)+9*t; ring(post, P.nickel, a, b-2, 0, 9, 3).rotation.y = Math.PI/2; }
    const head = k.pin(.437, floor-.001, 3.05); loft(head, P.iron, [[0, 17, 15], [6, 19, 17], [40, 12, 11], [50, 5, 5]], .7); head.rotation.z = -1.1; for (let i = 0; i<6; i++) box(head, P.ion, -30+r()*70, 4+r()*18, 14+r()*10, 7, 2, 5, 0, r()*3);
    for (const p of k.perches) { const h = y(p.y)-walk, c = x(p.x); for (let i = 0; i<4; i++) box(deck, i%2 ? P.stone : P.slate, c-147+i*98, walk+h/2-3, -14, 95, h-4, 16); box(deck, P.steps, c, y(p.y)-5, -8, 410, 10, 20); }

    // ---- the road up to it, and the board that says so ----
    const road = k.pin(.27, .676, 2.3); box(road, P.slate, -340, -40, -20, 760, 80, 90); for (let i = 0; i<4; i++) box(road, P.stone, 48+i*9, -16-i*17, -20+r()*20, 30, 18, 60, 0, r()*.3);
    for (const s of [-1, 1]) { rod(road, P.bark, [s*62-9, 0, 26], [s*62, 118, 6], 4.5); rod(road, P.bark, [s*62+9, 0, -12], [s*62, 118, 6], 4.5); }
    for (let i = 0; i<8; i++) plate(road, i%2 ? P.scar : P.linen, [[-92+i*23, 76], [-69+i*23, 76], [-57+i*23, 104], [-80+i*23, 104]], 12, 5, 0);
    box(road, P.linen, -4, 138, 9, 146, 42, 6, 0, -.05); letters(road, P.deep, 'CLOSED', -4, 138, 14, 25, 5.4);
    rod(road, P.iron, [66, 104, 10], [66, 122, 10], 6); egg(road, RED, 66, 134, 12, 9, 12, 9); box(road, P.iron, 66, 148, 12, 22, 5, 18); glow(road, 250, 250, [66, 134, 22], '1.,.2,.13', 's=.6*pow(max(0.,1.-length(q)),2.4);');
    // On the far side, for whoever falls in: a belt, and the end of the rope it had.
    const belt = k.pin(.962, floor-.004, 2.5); rod(belt, P.iron, [0, 0, 0], [0, 214, 0], 7, 5); box(belt, P.bark, 0, 150, 4, 74, 84, 6); for (let i = 0; i<8; i++) mesh(belt, i%2 ? P.scar : P.linen, new T.TorusGeometry(26, 8, 5, 5, Math.PI/4), 0, 150, 12).rotation.z = i*Math.PI/4; cord(belt, P.gum, [[18, 132, 18], [28, 96, 18], [22, 62, 16]], 2.4);

    return {
      play: { parapet: (t) => {
        // The blow; the stones go; nothing, for as long as it is deep; and then, small, the splash.
        loose.forEach((g, i) => { const q = Math.max(0, t-.04-(i%3)*.03-(i>2 ? 0 : .04)), a = q*q; g.position.set(a*(120+i*46), -a*5200+q*60, a*40); g.rotation.z = -q*(1.1+i%3*.6)*.3; g.visible = q<.42; });
        const down = Math.min(1, Math.max(0, (t-.16)/.2)); post.rotation.z = .2*down*down; // nothing holds its top end now
        const s = Math.max(0, (t-.8)/.2); wet.on = s>=1 ? 0 : Math.sin(s*Math.PI);
      } },
      idle(time) { bike.rotation.z = time === 0 ? 0 : .06*Math.sin(time*.9)+.02*Math.sin(time*2.3); },
    };
  },
};
export default set;
