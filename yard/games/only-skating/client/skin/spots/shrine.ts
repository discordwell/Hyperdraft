// The Wrights' hall. They hold every wheel holy and hang up each one that wore out: the great one in the round window at the
// end, black against the sky, and the small ones along the beams on ropes, like bells. She rides the altar rail. Late in
// the evening the great one is down on the work table with half its spokes out, and the window is empty.

import * as T from 'three';
import { box, cord, egg, mesh, plate, ring, rod, type Pt } from '../materials.ts';
import { P } from '../palette.ts';
import { glow, lancet, pierced, round, spoked } from '../citykit.ts';
import { turned } from '../front-parts.ts';
import type { Kit, Move, SpotSet } from '../spot.ts';

type Group = ReturnType<Kit['pin']>;

/** A lamp of oil in a glass, on a chain from above. */
function lamp(p: Group): void {
  for (const s of [-1, 1]) rod(p, P.iron, [s*13, 8, 0], [0, 60, 0], 1.6); rod(p, P.iron, [0, 60, 0], [0, 420, 0], 1.6);
  rod(p, P.bronze, [0, -8, 0], [0, 10, 0], 15, 19); egg(p, P.bronze, 0, -14, 0, 11, 9, 11); egg(p, P.wick, 0, 17, 0, 7, 12, 7);
}

/** The nave of a great wheel, capped in iron as broad as a pot's lid. */
function nave(p: T.Object3D, r: number): void {
  const cap = new T.Group(); cap.rotation.x = Math.PI/2; cap.position.z = 44; p.add(cap); turned(cap, P.iron, [[r, -30], [r, 4], [r-6, 9], [0, 9]], 30);
  for (let i = 0; i<7; i++) { const a = i/7*Math.PI*2; egg(p, P.rubbed, Math.cos(a)*r*.45, Math.sin(a)*r*.45, 54, 4.6); }
}

const set: SpotSet = {
  ground: 'none',
  skyline: { at: [-130, 40], without: ['future:walking-nave', 'future:void-ship'] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, top = y(hero.y), walk = y(floor), late = k.id === 'shrine-late', U = .395, V = .33;

    // ---- the end wall and its round window, and the arches down the side ----
    const wall = k.back(-1.6), away = 1000*(U-.5)*2.18, hub = 500-1000*V;
    pierced(wall, P.shadow, [[-1300, -420], [-1300, 620], [1300, 620], [1300, -420]], [round(away, hub, 262, 36), ...[250, 470, 690, 900].map((a) => lancet(a, -150, 46, 380))], -40, 40);
    for (const [rad, dye] of [[268, P.stone], [292, P.slate]] as const) mesh(wall, dye, new T.TorusGeometry(rad, 11, 5, 40), away, hub, 8);
    for (let i = 0; i<22; i++) { const a = i/22*Math.PI*2; box(wall, P.stone, away+Math.cos(a)*281, hub+Math.sin(a)*281, 10, 14, 30, 12, 0, a-Math.PI/2); }
    for (const a of [250, 470, 690, 900]) { cord(wall, P.stone, [...lancet(a, -150, 52, 388)].map(([p, q]): Pt => [p, q, 4]), 6, false); box(wall, P.slate, a, -156, 12, 124, 12, 34); for (const h of [-60, 40, 130]) box(wall, P.deep, a, h, -10, 90, 5, 6); box(wall, P.deep, a, 20, -10, 5, 340, 6); }
    for (const a of [-1000, -780, 140, 360, 580, 795, 1010]) { box(wall, P.stone, a, 60, 14, 38, 960, 40); box(wall, P.slate, a, -160, 20, 58, 30, 50); box(wall, P.slate, a, 210, 20, 54, 16, 48); }
    // Boards of the floor, running to the end wall.
    const boards = k.back(1);
    for (let i = -24; i<24; i++) { const b = box(boards, i%3 ? P.hide : P.stain, i*62, -252, -330, 58, 8, 900); b.rotation.x = .02; }

    // ---- the roof: tie beams as black as the pots, and what hangs on them ----
    const roof = k.back(1.9);
    box(roof, P.tomb, 0, 470, 0, 3000, 62, 60); box(roof, P.deep, 0, 432, 10, 3000, 16, 50);
    for (const a of [-900, -470, 300, 640, 980]) { box(roof, P.tomb, a, 380, -10, 34, 200, 40); for (const s of [-1, 1]) rod(roof, P.tomb, [a, 330, 0], [a+s*92, 446, 0], 12); }
    const SMALL = [[.03, .2, 62, 8], [.232, .17, 54, 7], [.268, .33, 42, 6], [.512, .19, 48, 7], [.655, .2, 60, 9], [.735, .13, 40, 6], [.8, .24, 52, 8], [.955, .16, 66, 10]] as const;
    const wheels = SMALL.map(([u, v, rad, n], i) => {
      const hung = k.pin(u, v, 2.35), w = k.part(hung);
      rod(hung, i%2 ? P.linen : P.khaki, [0, rad*.9, 0], [0, 520, 0], 2.6); cord(hung, i%2 ? P.linen : P.khaki, [[-6, rad*1.06, 4], [0, rad*.74, 9], [6, rad*1.06, 4]], 3);
      spoked(w, rad, n, [P.bark, P.hide, P.clay][i%3]!, P.scrap, i%4 === 1 ? [3] : i%4 === 2 ? [1, 2] : [], .1);
      w.rotation.set(0, (r()-.5)*.5, r()*2);
      return { w, u, v, rad, at: w.rotation.z };
    });

    // ---- the great wheel ----
    const play: Record<string, Move> = {}, R = 268;
    let sway: ((time: number) => void) | undefined;
    if (!late) {
      const hang = k.pin(U, V, .2), great = k.part(hang);
      spoked(great, R, 14, P.tomb, P.rubbed, [], .085); mesh(great, P.tomb, new T.TorusGeometry(R*.52, 9, 4, 36));
      nave(great, 80);
      for (let i = 0; i<14; i++) { const a = (i+.5)/14*Math.PI*2+.13; egg(great, P.bronze, Math.cos(a)*R*.88, Math.sin(a)*R*.88, 24, 7); }
      for (const s of [-1, 1]) cord(hang, P.iron, [[s*R*.62, R*.7, 10], [s*R*.5, 500, 0]], 7, false);
      // Rags of the carts that came home without a driver.
      for (const [a, l] of [[3.6, 90], [4.4, 120], [5.3, 76]] as const) { const cx = Math.cos(a)*R*.95, cy = Math.sin(a)*R*.95; plate(hang, a>5 ? P.scar : P.linen, [[cx-13, cy], [cx+13, cy], [cx+17, cy-l*.8], [cx+4, cy-l*.7], [cx-8, cy-l]], 16, 2, 0); }
      sway = (time) => { great.rotation.z = time === 0 ? 0 : time*.018; };
    } else {
      // Down on the table, leaned on its trestle for the light, its spokes in a bundle on the floor.
      const table = k.pin(U+.012, .662, 1.7), great = k.part(table, 0, 196, -30);
      great.rotation.set(-.32, 0, .3); const wheel = k.part(great);
      spoked(wheel, 214, 14, P.bark, P.scrap, [1, 2, 4, 5, 6, 9, 12], .095); nave(wheel, 72);
      box(table, P.bark, 0, -14, 0, 520, 22, 190); box(table, P.hide, 0, -30, 60, 500, 12, 20);
      for (const s of [-1, 1]) { rod(table, P.bark, [s*200, -20, 50], [s*232, -150, 70], 12); rod(table, P.bark, [s*200, -20, 50], [s*160, -150, 60], 12); }
      for (let i = 0; i<7; i++) rod(table, i%2 ? P.wood : P.bark, [-236+i*3, -2+i%3*10, 74-i*5], [-86+r()*22, 2+i%3*10, 80-i*6], 6, 4.4, 6);
      box(table, P.iron, 146, 8, 76, 74, 18, 20, 0, .1); rod(table, P.wood, [156, 14, 80], [214, 34, 92], 5); // a mallet
      cord(table, P.brass, [[96, 0, 88], [110, 26, 88], [128, 0, 88]], 3, false); // his dividers
      // The card he blesses, between two of the spokes that are left.
      const card = k.part(wheel, -52, 108, 16), edge = k.part(card); box(card, P.wax, 0, 0, 0, 46, 64, 2, 0, .3); box(card, P.slate, 0, 5, 2, 36, 34, 1, 0, .3); box(edge, P.wick, 0, 0, -2, 54, 72, 1, 0, .3);
      card.visible = false; edge.visible = false;
      play['wheel'] = (t) => { const s = Math.min(1, t/.85); wheel.rotation.z = t>=1 ? 0 : (1-Math.cos(s*Math.PI))*Math.PI; card.visible = t>0; edge.visible = t>=.85; };
    }

    // ---- along the walls: spokes to be, a pot of tar, a wheel nobody has got to ----
    const low = k.back(2.35);
    for (let i = 0; i<13; i++) box(low, i%2 ? P.hide : P.tomb, 250+i*21+(i>6 ? 330 : 0), -150+r()*20, r()*10, 12, 150+r()*40, 12, 0, (r()-.5)*.1);
    for (const [a, h] of [[430, 62], [980, 74], [190, 50]] as const) { rod(low, P.tomb, [a, -240, 20], [a, -240+h, 20], h*.62, h*.56, 10); ring(low, P.iron, a, -240+h*.7, 20, h*.6, 3, true); }
    const lean = k.pin(.945, floor-.12, 2.7); lean.rotation.set(-.2, 0, .1); spoked(lean, 122, 10, P.hide, P.scrap, [4], .1);

    // ---- the altar rail: turned posts, a brass sill worn by elbows, and wheels ----
    const end = .425, bend = .27, drop = top-walk, h = (u: number): number => u<bend ? top : top-(drop-2)*Math.pow((u-bend)/(end-bend), 1.15);
    const pts: Pt[] = [-.05, .1, bend-.012, bend+.012, .3, .33, .36, .39, end].map((u): Pt => [x(u), h(u), 0]);
    for (let i = 1; i<pts.length; i++) {
      const [a, b] = [pts[i-1]!, pts[i]!], w = Math.hypot(b[0]-a[0], b[1]-a[1]), t = Math.atan2(b[1]-a[1], b[0]-a[0]);
      box(deck, P.bark, (a[0]+b[0])/2, (a[1]+b[1])/2-11, -14, w+3, 22, 34, 0, t); box(deck, P.brass, (a[0]+b[0])/2, (a[1]+b[1])/2-2, -13, w+3, 4, 36, 0, t); box(deck, P.hide, (a[0]+b[0])/2, (a[1]+b[1])/2-25, -14, w+3, 7, 26, 0, t);
    }
    for (let u = .008; u<.36; u += .024) {
      const c = x(u), t = h(u)-28, l = t-walk+2;
      if (l<26) continue;
      rod(deck, P.hide, [c, t-l, -16], [c, t, -16], 4, 4, 6); egg(deck, P.bark, c, t-l*.62, -16, 7.6, l*.2, 9); egg(deck, P.bark, c, t-l*.24, -16, 6, l*.11, 8); box(deck, P.hide, c, t-l+5, -16, 17, 10, 21);
    }
    k.ground(-.06, 1.06, floor, P.shadow, P.stain);
    for (let u = .01; u<1.05; u += .031) box(deck, P.deep, x(u), walk-14, 4, 3, 22, 2);
    for (const p of k.perches) { box(deck, P.hide, x(p.x), (y(p.y)+walk)/2-2, -12, 400, y(p.y)-walk-2, 16); box(deck, P.stain, x(p.x), y(p.y)-4, -8, 414, 8, 18); }

    // ---- the lamps ----
    const lit = [[.31, .11], [.47, .075], [.6, .06], [.885, .08]].map(([u, v]) => { const g = k.part(k.pin(u!, v!, 2.3)); lamp(g); return g; });
    const warm = glow(k.pin(U, .5, 2.05), 1500, 620, [0, 0, 0], '1.,.54,.22', 's=.17*pow(max(0.,1.-length(q)),1.5);');

    // ---- the small ones turning, one after another along the rail, and coin out of them ----
    if (!late) {
      const coins = wheels.map(({ u, v, rad }, i) => { const g = k.pin(u, v, 2.4); for (let j = 0; j<4; j++) rod(g, P.brass, [(j-1.5)*17, -rad-j*31%58, 6], [(j-1.5)*17+4, -rad-j*31%58, 12], 8, 8, 8); g.visible = false; return { g, u, v, i }; });
      play['wheels'] = (t) => wheels.forEach((w, i) => {
        const q = Math.min(1, Math.max(0, (t-i*.09)/(1-i*.09-.05))), c = coins[i]!, fall = Math.min(1, q*2.2);
        w.w.rotation.z = w.at+(q<=0 ? 0 : (1-(1-q)**3)*Math.PI*4);
        c.g.visible = q>0 && fall<1; k.move(c.g, { x: c.u, y: c.v+(floor-.06-c.v)*fall*fall });
      });
    }
    return { play, idle(time) {
      sway?.(time);
      lit.forEach((g, i) => { g.rotation.z = time === 0 ? 0 : .02*Math.sin(time*.8+i*2); });
      warm.on = time === 0 ? 1 : 1+.05*Math.sin(time*6.1)*Math.sin(time*2.3);
    } };
  },
};
export default set;
