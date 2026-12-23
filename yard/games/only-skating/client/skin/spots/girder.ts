// The Girder: one beam across a pit, because the pit took the road. It has two ends and a kink. What the road went into is
// awake, has a mouth, and has had the time to line it.

import * as T from 'three';
import { box, cord, egg, loft, plate, ring, rod } from '../materials.ts';
import { P } from '../palette.ts';
import type { SpotSet } from '../spot.ts';
import { below, halo, push, sheet, type Clock, type Group } from '../front-parts.ts';

const set: SpotSet = {
  ground: 'none',
  skyline: { at: [120, 40], without: ['future:tracked-battery', 'future:searchlight', 'future:drop-ship'] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, clock: Clock = { value: 0 }, top = y(hero.y), walk = y(floor);

    // ---- the pit, from the horizon down ----
    below(k.back(-9).parent!, clock, 'float n=puff(q*vec2(3.,5.)+vec2(time*.012,-time*.03)); c=mix(vec3(.012,.016,.022),vec3(.06,.085,.075),smoothstep(.35,.9,n))*(1.-.6*st.y); a=1.;');

    // ---- the beam: down, a kink where something leant on it, and along ----
    const beam = (p: T.Object3D, a: readonly [number, number], b: readonly [number, number], h: number): void => {
      const dx = b[0]-a[0], dy = b[1]-a[1], g = new T.Group(), l = Math.hypot(dx, dy); g.position.set((a[0]+b[0])/2, (a[1]+b[1])/2, 0); g.rotation.z = Math.atan2(dy, dx); p.add(g);
      box(g, P.iron, 0, -7, -20, l, 14, 56, 2); box(g, P.edge, 0, -2, 7, l, 4, 4); box(g, P.hide, 0, -h/2, -24, l, h-20, 12); box(g, P.scrap, 0, -h+7, -20, l, 14, 56, 2); box(g, P.rubbed, 0, -h+12, 9, l, 3, 3);
      for (let c = -l/2+26; c<l/2-10; c += 58) { box(g, P.scrap, c, -h/2, -12, 9, h-24, 22); for (const q of [-24, -h+22]) egg(g, P.rubbed, c+22, q-4, -14, 5, 5, 4); }
    };
    const knee = [x(.357), top] as const, foot = [x(.432), walk] as const;
    beam(deck, [x(-.06), top], knee, 78); beam(deck, foot, [x(1.06), walk], 78);
    beam(deck, [knee[0]-2, top], [foot[0]+2, walk], 70);
    // Where it bent: plates bolted over it by somebody who wanted to get home.
    for (const [c, h, t] of [[knee[0], top, -.42], [foot[0], walk, -.42]] as const) { const g = new T.Group(); g.position.set(c, h-42, -4); g.rotation.z = t; deck.add(g); box(g, P.steel, 0, -6, 0, 88, 46, 12, 3); for (const a of [-32, 0, 32]) for (const b of [-20, 8]) egg(g, P.nickel, a, b, 8, 5); }
    // Paint, from when it held up a bridge; rope from when it did not.
    for (const u of [.02, .1, .18, .26]) { const g = new T.Group(); g.position.set(x(u), top-40, -16); deck.add(g); plate(g, P.sulphur, [[-26, -18], [-4, -18], [22, 18], [0, 18]], 0, 2, 0); }
    for (const [u, h] of [[.302, top], [.476, walk], [.6, walk], [.96, walk]] as const) { for (let i = 0; i<4; i++) box(deck, P.linen, x(u)+i*9, h-39, 3, 7, 82, 10, 3, .05); cord(deck, P.linen, [[x(u)+12, h-78, 4], [x(u)+8, h-130, 2], [x(u)+20+r()*20, h-190-r()*60, 0]], 4); }
    for (const p of k.perches) { const h = y(p.y)-walk; box(deck, P.iron, x(p.x), y(p.y)-6, -16, 372, 12, 40, 2); box(deck, P.edge, x(p.x), y(p.y)-2, 5, 372, 4, 4); box(deck, P.hide, x(p.x), walk+h/2, -20, 350, h, 10); for (let i = -3; i<4; i++) box(deck, P.scrap, x(p.x)+i*54, walk+h/2, -8, 8, h-12, 20); }

    // ---- who is in the pit ----
    const face = k.pin(.382, .455, -.6) as Group, dark = 0x11151a;
    loft(face, dark, [[-560, 560, 260], [-300, 520, 260], [-60, 450, 230], [120, 330, 190], [230, 170, 110], [262, 0, 0]], .9, .06, 0, 30);
    for (let i = 0; i<24; i++) { const a = -1.3+i*.113, q = 330+r()*60; cord(face, 0x1b2128, [[Math.sin(a)*q*1.1, 40+Math.cos(a)*150, 120], [Math.sin(a)*(q+60)*1.15, 70+Math.cos(a)*(190+r()*60), 90], [Math.sin(a)*(q+70)*1.3, 20+Math.cos(a)*(200+r()*90), 60]], 5, true); }
    const eyes = [[-158, 58, 78], [150, 82, 66]].map(([c, h, s]) => {
      const g = k.part(face, c, h, 250) as Group; egg(g, 0x07090b, 0, 0, -10, s!*1.32, s!*1.1, 30); egg(g, 0xd8d49a, 0, 0, 6, s!, s!*.82, 34); const look = k.part(g, 0, 0, 0) as Group; ring(look, P.stain, 0, 0, 38, s!*.36, s!*.12); egg(look, 0x050505, 0, 0, 34, s!*.17, s!*.56, 10); egg(look, P.wax, -s!*.2, s!*.26, 42, s!*.07, s!*.09, 3);
      for (let i = 0; i<5; i++) cord(g, 0x9c5a4a, [[-s!*.94+i*3, (i-2)*s!*.2, 26], [-s!*.6, (i-2)*s!*.17+r()*6, 38]], 1.6, false);
      const lid = k.part(g, 0, 0, 0) as Group; loft(lid, dark, [[-s!*.92, s!*1.1, 44], [0, s!*1.2, 50], [s!*.96, s!*.7, 40]], 1, .04, 0, 14); halo(g, s!*2.3, [0, 0, -30], '.55,.6,.2', clock, .34); return { look, lid, s: s! };
    });
    // Its teeth, up through what is left of the road; some of them it has got from elsewhere.
    const jaw = k.pin(.33, .8, .9) as Group; for (let i = 0; i<17; i++) { const c = -560+i*62+r()*16, h = 120+r()*92-Math.abs(i-8)*3, w = 24+r()*12; loft(jaw, i%5 === 2 ? P.sulphur : i%7 === 3 ? P.ash : P.bone, [[-90, w*1.1, 20], [h*.4, w, 18], [h*.8, w*.5, 10], [h, 0, 0]], 1, .05, 0, 9).position.set(c, 0, (i%2)*50-20); }
    for (const [c, t] of [[-330, .3], [250, -.24], [420, .4]] as const) { const g = new T.Group(); g.position.set(c, 60, 60); g.rotation.z = t; jaw.add(g); rod(g, P.nickel, [0, -90, 0], [0, 130, 0], 6); plate(g, c === 250 ? P.lip : P.blue, [[-36, 100], [0, 64], [36, 100], [36, 142], [0, 178], [-36, 142]], 5, 4, 0); box(g, P.wax, 0, 121, 11, 44, 12, 2); }
    // And everybody else down there.
    const crowd = Array.from({ length: 5 }, (_, i) => {
      const g = k.part(k.back(-2.4+i*.55)) as Group; for (let j = 0; j<8; j++) { const c = -1150+j*300+i*61+r()*90, h = (c>60 ? -196 : -262)-r()*150-i*12, s = 4.5+r()*5.5, lean = (r()-.5)*.5; if (c>-520 && c<60 && h>-300) continue; for (const q of [-1, 1]) { egg(g, i%2 ? 0xb8b56a : 0xc9c8a0, c+q*s*1.9, h+q*lean*s, 0, s, s*.74, 4); egg(g, 0x050505, c+q*s*1.9+1, h+q*lean*s, 4, s*.24, s*.6, 2); } } return g;
    });
    const glow = halo(k.pin(.375, .7, .4), 760, [0, 0, 0], '.34,.4,.13', clock, .32), breath = sheet(k.pin(.37, .66, 1.2), 1300, 360, [0, 0, 0], clock, false, 'float n=puff(st*vec2(3.,1.4)-vec2(time*.05,time*.09)); c=vec3(.16,.2,.16)*(1.+n); a=.36*n*smoothstep(0.,.3,st.y)*(1.-smoothstep(.4,1.,st.y))*(1.-smoothstep(.6,1.,abs(q.x)));');
    // The two ends of the road, as far as they got: tarmac hanging by its iron.
    const edge = k.pin(1.0, .5, 1.2) as Group; plate(edge, P.shadow, [[-70, -20], [-30, 34], [40, 52], [260, 60], [260, -260], [60, -220], [0, -120]], -120, 160, 0); for (let i = 0; i<5; i++) cord(edge, P.hide, [[-40+i*14, -10-i*24, 40], [-96+i*12, -30-i*30, 44], [-110+i*18, -80-i*30, 40]], 4); for (const c of [60, 170]) box(edge, P.chalk, c, 50, 44, 60, 5, 4, 0, .08);
    const post = k.pin(.985, .3, 1.3) as Group; rod(post, P.nickel, [20, -240, 0], [6, 60, 0], 7); plate(post, P.sulphur, [[6, 130], [76, 60], [6, -10], [-64, 60]], 6, 5, 1); box(post, P.deep, 6, 78, 13, 12, 52, 3); egg(post, P.deep, 6, 32, 13, 7);

    let next = 2.2, shut = -1;
    return { play: {}, idle(time) {
      clock.value = time; push(glow, 1); push(breath, 1); if (time === 0) { next = 2.2; shut = -1; }
      if (time>next) { shut = next; next = time+3.4+(Math.sin(time*7.3)+1)*2.4; }
      const since = time-shut, down = shut<0 ? 0 : since<.14 ? since/.14 : since<.3 ? 1 : Math.max(0, 1-(since-.3)/.2), gaze = time === 0 ? -.6 : Math.sin(time*.31)*.8+Math.sin(time*.83)*.2;
      eyes.forEach(({ look, lid, s }, i) => { look.position.x = gaze*s*.34; look.position.y = -s*.06; lid.position.set(0, s*(1.62-1.5*down)*(i ? .96 : 1), 12); lid.scale.y = 1; });
      crowd.forEach((g, i) => { g.visible = time === 0 || Math.sin(time*(.7+i*.13)+i*2.1)<.94; });
    } };
  },
};
export default set;
