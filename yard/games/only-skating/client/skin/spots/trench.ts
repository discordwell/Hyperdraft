// The Long Trench: one trench running away to a point, roofed here and there with whatever there was, and daylight at the
// far end of it. She rides the sandbags along its lip; the signposts are for streets the men came from. Later
// (`trench-tolls`) two Privateers have each put a toll booth on their side of it, with a pole across.

import * as T from 'three';
import { box, cord, egg, loft, plate, ring, rod, type Pt } from '../materials.ts';
import { round } from '../museum.ts';
import { P } from '../palette.ts';
import type { SpotSet } from '../spot.ts';
import { bags, halo, push, sheet, wire, words, type Clock, type Group } from '../front-parts.ts';

const set: SpotSet = {
  ground: 'none',
  skyline: { at: [-250, 18], without: ['future:tracked-battery'] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, tolls = k.id === 'trench-tolls', clock: Clock = { value: 0 }, top = y(hero.y), walk = y(floor), foot = .43;

    // ---- the lip she rides: sandbags, and the planks laid over them that have gone smooth ----
    box(deck, P.hide, (x(-.06)+x(.3))/2, top-8, -24, x(.3)-x(-.06), 16, 60); box(deck, P.rubbed, (x(-.06)+x(.3))/2, top-2, -4, x(.3)-x(-.06), 4, 22);
    for (const u of [.035, .118, .205, .278]) { box(deck, P.deep, x(u), top-8, 6, 3, 17, 4); box(deck, P.nickel, x(u)-9, top-6, 6, 5, 5, 4); }
    const slope: Pt[] = [[x(.3), top, 0], [x(.345), top-26, 0], [x(.39), walk+44, 0], [x(foot+.006), walk+2, 0]];
    for (let i = 1; i<slope.length; i++) { const [a, b] = [slope[i-1]!, slope[i]!], l = Math.hypot(b[0]-a[0], b[1]-a[1]), t = Math.atan2(b[1]-a[1], b[0]-a[0]); box(deck, P.hide, (a[0]+b[0])/2, (a[1]+b[1])/2-8, -24, l+8, 15, 60, 0, t); box(deck, P.rubbed, (a[0]+b[0])/2, (a[1]+b[1])/2-2, -4, l+4, 4, 22, 0, t); }
    box(deck, P.clay, (x(-.06)+x(foot))/2, walk-60, -60, x(foot)-x(-.06), 2*(top-walk)+30, 20);
    const sacks = k.pin(.165, hero.y, 3.12) as Group;
    for (let j = 0; j<4; j++) bags(sacks, -620, 345+j*96, -62-j*36, 0, 1, r, 84);
    k.ground(-.06, foot, floor+.066, P.shadow, P.scrap, 70);

    // ---- the duckboards at the bottom of it, where they stand ----
    k.ground(foot-.004, 1.06, floor, P.shadow, P.rubbed);
    for (let u = foot+.008; u<1.05; u += .0262) { box(deck, r()<.35 ? P.hide : P.bark, x(u), walk-8, 4, 44, 14, 14, 0, (r()-.5)*.02); if (r()<.6) egg(deck, P.nickel, x(u)-12, walk-8, 12, 2); }
    for (const p of k.perches) {
      // The fire step: a shelf of earth with a plank along it.
      const h = y(p.y)-walk; box(deck, P.clay, x(p.x), walk+h/2-6, -18, 400, h-12, 24); box(deck, P.hide, x(p.x), y(p.y)-6, -14, 416, 12, 26);
      for (let i = -3; i <= 3; i++) box(deck, P.bark, x(p.x)+i*62, walk+h*.44, -4, 10, h*.86, 5);
    }

    // ---- the trench, running away: everything in it goes to one point, a little left of the middle ----
    const land = k.back(3.02), hole = new T.Group(); land.add(hole);
    // Its walls lean with the way it goes: what is further off is further left and nearer the eye's height.
    const SLIDE = -.205, RISE = .012, reach = 9000;
    hole.matrixAutoUpdate = false; hole.matrix.set(1, 0, -SLIDE, 0, 0, 1, -RISE, 0, 0, 0, 1, 0, 0, 0, 0, 1);
    const L = -176, R = 1240, F = y(floor)-6, NEAR = -40;
    const wall = (dye: number, at: number, from: number, to: number, a: number, b: number, thick: number) => box(hole, dye, at, (from+to)/2, -(a+b)/2, thick, to-from, b-a);
    box(hole, P.shadow, (L+R)/2, F-14, NEAR-reach/2, R-L, 20, reach);
    wall(P.clay, R+30, F-20, 318, 40, reach, 60); wall(P.clay, L-30, F-20, -112, 40, reach, 60);
    // The bank on her side, seen from just over it, and the wire along it.
    box(hole, P.mud, L-1500, -126, NEAR-reach/2, 3000, 24, reach);
    // Boards along the walls, posts, and the sandbags along the top; each bay a little further on.
    let z = 40;
    for (let i = 0; i<15; i++) {
      const bay = 150*1.27**i*.62+90, a = z, b = Math.min(reach, z+bay); z = b;
      for (let j = 0; j<5; j++) { const h0 = F+6+j*106; if (r()<.93) wall(j%2 ? P.hide : i%3 ? P.bark : P.boot, R-6-r()*8, h0, h0+96, a+4, b-6, 12); }
      wall(P.hide, L+6, F+6, F+54, a+4, b-6, 10); wall(P.boot, L+6, F+62, F+112, a+4, b-6, 10);
      rod(hole, P.bark, [R-24, F-10, -b], [R-30+r()*12, 330+r()*46, -b], 17); rod(hole, P.bark, [L+20, F-10, -b], [L+16, -70+r()*30, -b], 13);
      if (i<8) for (let q = a+30; q<b; q += 118) { const bag = egg(hole, r()<.4 ? P.hide : P.scrap, R-4, 330+r()*8, -q, 54, 30, 64); bag.rotation.y = r()*.4; if (r()<.6) egg(hole, P.boot, R+10, 372, -q-30, 50, 28, 60); }
      box(hole, i%2 ? P.scrap : P.hide, (L+R)/2, F-2, -(a+b)/2, R-L-60, 6, Math.min(90, (b-a)*.7));
      // A roof over it, of doors and tin and rails.
      if (i>3 && i%2 === 0) { const h = 236+r()*46; box(hole, P.shadow, (L+R)/2-20, h, -(a+b)/2, R-L+130, 26, (b-a)*1.05); for (let q = 0; q<3; q++) rod(hole, P.iron, [L-40, h-26, -a-(b-a)*q/2], [R+40, h-22, -a-(b-a)*q/2], 14); }
    }
    // What hangs on the wall behind them: a stove pipe, tin mugs, a coat with nobody in it.
    rod(hole, P.iron, [R-60, 60, -420], [R-60, 420, -420], 24); rod(hole, P.iron, [R-60, 60, -420], [R-190, 30, -470], 24);
    plate(hole, P.fern, [[-40, 0], [40, 0], [66, -150], [48, -160], [58, -250], [-52, -256], [-50, -160], [-70, -146]], 0, 10, 0).position.set(R-60, 150, -900);

    // ---- the daylight at the far end: twice as big after the first ride, then she is out in it ----
    const end = k.part(k.pin(.407, .497, -12.2));
    const day = sheet(end, 250, 250, [0, 0, 0], clock, true, `
      float open=.2+.1*push, wide=.55+.45*push;
      vec2 u=(st-vec2(.5,.47))*vec2(1./wide,1.); float d=max(abs(u.x)*1.1,abs(u.y)); float door=1.-smoothstep(open*.62,open,d+.05*puff(st*3.));
      float ray=exp(-length(u)*(5.2-1.2*push))*(.8+.35*puff(normalize(u+.001)*1.3));
      c=mix(vec3(.72,.83,.95),vec3(1.,.95,.78),door); a=door*1.1+ray*(.62+.4*push);`);
    const spill = sheet(land, 1500, 240, [-120, F+60, -900], clock, true, `float d=length(vec2(q.x*.9+.34,(st.y-.5)*1.5)); c=vec3(.5,.6,.7); a=.16*push*pow(max(0.,1.-d),2.);`);

    if (!tolls) {
      // ---- the signpost, for streets it has not got ----
      const post = k.part(k.pin(.345, .69, 2.5)); post.rotation.z = -.03;
      rod(post, P.bark, [0, -60, 0], [0, 500, 0], 12, 10); loft(post, P.scrap, [[494, 18, 18], [508, 20, 20], [522, 6, 6]], 1, 0, 0, 8);
      ([['HIGH STREET', 1, 442, .05, 292], ['THE BATHS', -1, 384, -.07, 252], ['STATION', 1, 326, -.04, 206], ['MY HOUSE', -1, 266, .1, 222]] as const).forEach(([text, s, h, tilt, w], i) => {
        const g = new T.Group(); g.position.set(s*(w/2-34), h, 14+i*3); g.rotation.set(-.34, s*.12, tilt); post.add(g);
        plate(g, [P.linen, P.vellum, P.aged, P.linen][i]!, s>0 ? [[-w/2, -23], [-w/2, 23], [w/2-20, 23], [w/2+8, 0], [w/2-20, -23]] : [[w/2, -23], [w/2, 23], [-w/2+20, 23], [-w/2-8, 0], [-w/2+20, -23]], -4, 7, 0);
        words(g, P.deep, text, s*-8, 0, 5, 26, r, .16);
        for (const q of [-1, 1]) egg(g, P.nickel, s*(-w/2+34)+q*9, q*10, 5, 3.4);
      });
      // Under them the round white one with the bar across, as it stands where a town ends: from here on nothing holds.
      const off = new T.Group(); off.position.set(2, 156, 18); post.add(off); plate(off, P.deep, round(0, 0, 84, 22), -6, 5, 0); plate(off, P.linen, round(0, 0, 80, 22), -1, 4, 0); box(off, P.tomb, 0, 0, 3, 154, 20, 2, 0, .76); for (const s of [-1, 1]) box(off, P.iron, 0, s*30, -10, 34, 8, 8);
      // A helmet on it, for whoever that was; and a sentry's periscope over the bank.
      loft(post, P.fern, [[506, 46, 40], [514, 40, 34], [534, 32, 28], [548, 12, 10]], 1, 0, 0, 10).rotation.z = .12;
    }

    // ---- the wire on her side ----
    wire(k.back(1.2), [[-1240, -92, 0], [-1040, -96, -20], [-840, -92, -40], [-650, -98, -30], [-470, -94, -60], [-300, -94, -120]], 112, r);

    // ---- a booth on each side with its pole down, and the lamp each keeps on ----
    const poles: { g: T.Group; s: number }[] = [];
    if (tolls) for (const s of [1, -1]) {
      const g = k.pin(s>0 ? .318 : .487, s>0 ? .642 : .732, 2.72) as Group, h = 300;
      box(g, P.shadow, 0, h/2, -70, 150, h, 120); for (let i = 0; i<5; i++) box(g, i%2 ? P.lip : P.linen, -60+i*30, h*.29, -8, 28, h*.56, 6);
      box(g, P.deep, 0, h*.72, -8, 118, 86, 5); box(g, P.hide, 0, h*.555, 6, 150, 10, 34);
      plate(g, P.tomb, [[-104, h-6], [-84, h+38], [0, h+62], [84, h+38], [104, h-6]], -140, 156, 3); rod(g, P.iron, [34*s, h+40, -80], [34*s, h+128, -80], 9);
      const glow = sheet(g, 116, 84, [0, h*.72, -4], clock, false, 'c=vec3(.95,.55,.2)*(.32+.75*exp(-length((st-vec2(.5,.8))*vec2(1.2,1.))*2.4)); a=1.;'); glow.renderOrder = 0;
      for (const q of [-34, 0, 34]) box(g, P.shadow, q, h*.72, -1, 5, 86, 4);
      const board = new T.Group(); board.position.set(0, h*.93, 26); board.rotation.x = -.34; g.add(board); box(board, P.vellum, 0, 0, 0, 150, 40, 5); words(board, P.deep, s>0 ? 'TOLL' : 'TOLL TOO', 0, 0, 4, 25, r, .17);
      // The pole on its pivot, a paint tin for a weight.
      box(g, P.iron, s*98, 76, 10, 28, 152, 30);
      const arm = k.part(g, s*98, 148, 34), stick = new T.Group(); stick.rotation.x = -.5; arm.add(stick);
      for (let i = -1; i<7; i++) box(stick, i%2 ? 0xb04436 : P.wax, s*(i*37+18), 0, 0, 38, 22, 18); loft(arm, P.scrap, [[-30, 24, 24], [24, 26, 26]], 1, 0, 0, 10).position.x = -s*44; egg(arm, P.vigil, s*268, 0, 0, 8);
      halo(g, 190, [0, h*.7, 30], '1.,.55,.18', clock, .3);
      poles.push({ g: arm, s });
    }
    const bright = (n: number): void => { push(day, n); push(spill, .4+n); };
    bright(0);
    ring(deck, P.nickel, x(.24), top-40, 3, 8, 2); cord(deck, P.hide, [[x(.02), top-30, 4], [x(.05), top-44, 5], [x(.08), top-30, 4]], 3);
    return {
      play: tolls ? { poles: (t) => poles.forEach(({ g, s }) => { const e = 1-(1-t)**3; g.rotation.z = s*1.36*e+(t>0 && t<1 ? .04*Math.sin(t*30)*(1-t) : 0); }) }
        : { daylight: (t) => { bright(t*2); end.scale.set(1+t*1.5, 1+t*1.5, 1); } },
      idle(time) { clock.value = time; },
    };
  },
};
export default set;
