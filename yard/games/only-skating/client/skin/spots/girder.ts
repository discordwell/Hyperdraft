// The Girder: one beam across a pit, because the pit took the road. It has two ends and a kink. What the road went into is
// awake, has a mouth, and has had the time to line it.

import * as T from 'three';
import { box, cord, egg, loft, plate, rod } from '../materials.ts';
import { P } from '../palette.ts';
import { GOES_ON, type SpotSet } from '../spot.ts';
import { bank, below, halo, push, sheet, type Clock, type Group } from '../front-parts.ts';

const set: SpotSet = {
  ground: 'none',
  skyline: { at: [120, 40], without: ['future:tracked-battery', 'future:searchlight', 'future:drop-ship'] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, clock: Clock = { value: 0 }, top = y(hero.y), walk = y(floor);

    // ---- the pit, from the horizon down ----
    below(k.back(-9).parent!, clock, 'float n=puff(vec2(st.x*7.,st.y*5.)+vec2(time*.012,-time*.03)); c=mix(vec3(.012,.016,.022),vec3(.06,.085,.075),smoothstep(.35,.9,n))*(1.-.6*st.y); a=1.;');

    // ---- the beam: down, a kink where something leant on it, and along ----
    const beam = (p: T.Object3D, a: readonly [number, number], b: readonly [number, number], h: number): void => {
      const dx = b[0]-a[0], dy = b[1]-a[1], g = new T.Group(), l = Math.hypot(dx, dy); g.position.set((a[0]+b[0])/2, (a[1]+b[1])/2, 0); g.rotation.z = Math.atan2(dy, dx); p.add(g);
      box(g, P.iron, 0, -7, -8, l, 14, 40, 2); box(g, P.edge, 0, -2, 11, l, 4, 4); box(g, P.hide, 0, -h/2, -24, l, h-20, 12); box(g, P.scrap, 0, -h+7, -20, l, 14, 56, 2); box(g, P.rubbed, 0, -h+12, 9, l, 3, 3);
      for (let c = -l/2+26; c<l/2-10; c += 58) { box(g, P.scrap, c, -h/2, -12, 9, h-24, 22); for (const q of [-24, -h+22]) egg(g, P.rubbed, c+22, q-4, -14, 5, 5, 4); }
    };
    const knee = [x(.357), top] as const, foot = [x(.432), walk] as const;
    beam(deck, [x(-.06), top], knee, 78); beam(deck, foot, [x(GOES_ON.to), walk], 78);
    beam(deck, [knee[0]-2, top], [foot[0]+2, walk], 70);
    // Where it bent: plates bolted over it by somebody who wanted to get home.
    for (const [c, h, t] of [[knee[0], top, -.42], [foot[0], walk, -.42]] as const) { const g = new T.Group(); g.position.set(c, h-42, -4); g.rotation.z = t; deck.add(g); box(g, P.steel, 0, -6, 0, 88, 46, 12, 3); for (const a of [-32, 0, 32]) for (const b of [-20, 8]) egg(g, P.nickel, a, b, 8, 5); }
    // Paint, from when it held up a bridge; rope from when it did not.
    for (const u of [.02, .1, .18, .26]) { const g = new T.Group(); g.position.set(x(u), top-40, -16); deck.add(g); plate(g, P.sulphur, [[-26, -18], [-4, -18], [22, 18], [0, 18]], 0, 2, 0); }
    for (const [u, h] of [[.302, top], [.476, walk], [.6, walk], [.96, walk]] as const) { for (let i = 0; i<4; i++) box(deck, P.linen, x(u)+i*9, h-39, 3, 7, 82, 10, 3, .05); cord(deck, P.linen, [[x(u)+12, h-78, 4], [x(u)+8, h-130, 2], [x(u)+20+r()*20, h-190-r()*60, 0]], 4); }
    for (const p of k.perches) { const h = y(p.y)-walk; box(deck, P.iron, x(p.x), y(p.y)-6, -16, 372, 12, 40, 2); box(deck, P.edge, x(p.x), y(p.y)-2, 5, 372, 4, 4); box(deck, P.hide, x(p.x), walk+h/2, -20, 350, h, 10); for (let i = -3; i<4; i++) box(deck, P.scrap, x(p.x)+i*54, walk+h/2, -8, 8, h-12, 20); }

    // ---- who is in the pit ----
    const face = k.pin(.398, .44, -.6) as Group, dark = 0x090c0f;
    loft(face, dark, [[-560, 600, 260], [-300, 560, 260], [-60, 480, 230], [120, 360, 190], [230, 200, 110], [262, 0, 0]], .9, .03, 0, 60);
    for (let i = 0; i<30; i++) { const a = -1.35+i*.093, q = 350+r()*60; cord(face, 0x151a20, [[Math.sin(a)*q*1.1, 40+Math.cos(a)*150, 120], [Math.sin(a)*(q+60)*1.15, 70+Math.cos(a)*(190+r()*60), 90], [Math.sin(a)*(q+70)*1.3, 20+Math.cos(a)*(200+r()*90), 60]], 5, true); }
    const eyes = [[-142, 66, 236], [134, 84, 212]].map(([c, h, w]) => {
      halo(face, w!*.95, [c!, h!, 250], '.5,.56,.16', clock, .42);
      const e = sheet(face, w!, w!*.74, [c!, h!, 270], clock, false, `
        vec2 e=q*vec2(1.12,1.0), g=e-vec2(-.36+.5*sin(time*.31)+.12*sin(time*1.3),-.04);
        float open=1.-push, up=open*(.74-.72*e.x*e.x)-(1.-open)*.2, lo=-open*(.6-.56*e.x*e.x)-(1.-open)*.2, n=puff(e*1.4+3.), d=length(g), turn=atan(g.y,g.x);
        float white=smoothstep(0.,.05,up-e.y)*smoothstep(0.,.05,e.y-lo), iris=1.-smoothstep(.47,.5,d), slit=1.-smoothstep(0.,.03,abs(g.x)-.105*(1.-g.y*g.y*5.2));
        c=vec3(.52,.5,.33)*(.7+.5*n)-vec3(.0,.16,.14)*smoothstep(.56,.62,puff(vec2(e.y*3.,abs(e.x)*.6)+7.))*smoothstep(.45,.9,abs(e.x));
        c=mix(c,mix(vec3(.92,.86,.2),vec3(.3,.26,.03),smoothstep(.12,.48,d))*(.8+.34*sin(turn*23.+n*5.)),iris); c=mix(c,vec3(.01),slit*iris);
        c*=.3+.7*smoothstep(0.,.42,up-e.y); c+=vec3(.9,1.,.8)*(1.-smoothstep(.04,.07,length(e-vec2(-.2,.24))))*open; a=white;`);
      return e;
    });
    // Its teeth, up through what is left of the road; some of them it has got from elsewhere.
    const jaw = k.pin(.35, .8, .9) as Group; for (let i = 0; i<19; i++) { const c = -590+i*66+r()*16, h = 66+r()*46, w = 21+r()*9; loft(jaw, i%5 === 2 ? P.sulphur : i%7 === 3 ? P.ash : P.bone, [[-90, w*1.1, 20], [h*.1, w*.96, 18], [h*.55, w*.62, 12], [h*.86, w*.26, 6], [h, 0, 0]], 1, .05, 0, 9).position.set(c, 0, (i%2)*50-20); }
    for (const [c, t] of [[-330, .3], [250, -.24], [420, .4]] as const) { const g = new T.Group(); g.position.set(c, 60, 60); g.rotation.z = t; jaw.add(g); rod(g, P.nickel, [0, -90, 0], [0, 130, 0], 6); plate(g, c === 250 ? P.lip : P.blue, [[-36, 100], [0, 64], [36, 100], [36, 142], [0, 178], [-36, 142]], 5, 4, 0); box(g, P.wax, 0, 121, 11, 44, 12, 2); }
    // And everybody else down there.
    const crowd = Array.from({ length: 5 }, (_, i) => {
      const g = k.part(k.back(-2.4+i*.55)) as Group; for (let j = 0; j<8; j++) { const c = -1150+j*300+i*61+r()*90, h = (c>60 ? -196 : -262)-r()*150-i*12, s = 8+r()*6, lean = (r()-.5)*.5; if (c>-520 && c<60 && h>-300) continue; for (const q of [-1, 1]) { egg(g, i%2 ? 0x8f8c4c : 0x9a9a78, c+q*s*1.9, h+q*lean*s, 0, s, s*.74, 4); egg(g, 0x050505, c+q*s*1.9+1, h+q*lean*s, 4, s*.24, s*.6, 2); } } return g;
    });
    // The far edge of the pit is lost in what comes up out of it.
    bank(k.back(-6), 6400, 420, [0, 40, 0], clock, '.055,.075,.085', 1.6);
    const glow = halo(k.pin(.375, .7, .4), 760, [0, 0, 0], '.34,.4,.13', clock, .32), breath = sheet(k.pin(.37, .66, 1.2), 1300, 360, [0, 0, 0], clock, false, 'float n=puff(st*vec2(3.,1.4)-vec2(time*.05,time*.09)); c=vec3(.16,.2,.16)*(1.+n); a=.36*n*smoothstep(0.,.3,st.y)*(1.-smoothstep(.4,1.,st.y))*(1.-smoothstep(.6,1.,abs(q.x)));');
    // The other side, where the road goes on: a bend of it with its lamp still lit, a telephone box, and whoever lives there not at home.
    const over = k.pin(.79, .5, -1.3) as Group, R = 0x8f342b, lit = new T.MeshBasicMaterial({ color: 0xd49a45 });
    plate(over, P.shadow, [[-372, -30], [-330, -26], [900, -18], [900, -330], [380, -250], [120, -178], [-60, -190], [-170, -120], [-262, -112], [-318, -66]], -160, 170, 0); plate(over, P.steel, [[-366, -32], [900, -20], [900, -28], [-358, -41]], 11, 3, 0);
    for (let i = 0; i<9; i++) { const a = -350+i*44+r()*16, l = 60+r()*90; cord(over, P.hide, [[a, -50-i*9, 6], [a-10, -80-i*12, 14], [a+8, -90-i*12-l, 10]], 3.4); }
    for (const a of [-250, -90, 90, 270, 450]) box(over, P.chalk, a, -24, 14, 70, 4, 4);
    const lean = new T.Group(); over.add(lean); lean.position.set(-236, -30, 0); lean.rotation.z = .13; loft(lean, P.iron, [[0, 15, 15], [34, 12, 12], [40, 8, 8], [300, 6, 6]], 1, 0, 0, 8); cord(lean, P.iron, [[0, 296, 0], [-10, 330, 0], [-46, 344, 0], [-82, 332, 0]], 5.4); loft(lean, P.iron, [[300, 34, 24, -86, 0], [318, 22, 16, -86, 0], [334, 8, 8, -86, 0]], 1, 0, 0, 9); box(lean, lit, -86, 298, 0, 54, 6, 38);
    halo(over, 330, [-366, 252, 40], '1.,.7,.3', clock, .5); sheet(over, 300, 300, [-366, 116, 30], clock, true, 'float w=.16+.74*(1.-st.y); c=vec3(1.,.72,.34); a=.3*(1.-smoothstep(w*.5,w,abs(q.x)))*st.y*smoothstep(0.,.2,st.y);');
    const box_ = new T.Group(); over.add(box_); box_.position.set(-40, -26, -10); box_.rotation.set(0, .5, -.05); box(box_, R, 0, 8, 0, 96, 16, 96); box(box_, lit, 0, 108, 0, 74, 180, 74); box(box_, R, 0, 208, 0, 94, 26, 94); loft(box_, R, [[220, 44, 44], [232, 38, 38], [240, 20, 20]], .5, 0, 0, 8); box(box_, P.wax, 0, 209, 48, 66, 11, 2);
    for (const a of [-1, 1]) for (const b of [-1, 1]) box(box_, R, a*41, 106, b*41, 13, 190, 13); for (let i = 1; i<5; i++) for (const [w, d] of [[84, 4], [4, 84]] as const) for (const q of [-1, 1]) box(box_, R, w === 4 ? q*40 : 0, 16+i*37, w === 4 ? 0 : q*40, w, 5, d); for (const a of [-14, 14]) box(box_, R, a, 106, 40, 4, 184, 4); box(box_, P.deep, 6, 118, 10, 34, 54, 20); cord(box_, P.deep, [[18, 100, 34], [26, 54, 40], [14, 40, 42], [20, 66, 42]], 2.4);
    halo(over, 250, [-40, 90, 70], '1.,.62,.24', clock, .34);
    // Two houses with one window lit between them, and the wires that went across.
    for (const [a, w, h] of [[210, 210, 330], [430, 240, 410], [660, 260, 300]] as const) { box(over, P.dusk, a, h/2-26, -130, w, h, 60); plate(over, P.dusk, [[a-w*.56, h-28], [a+w*.56, h-28], [a+w*.2, h+70], [a-w*.2, h+70]], -160, 90, 0); box(over, P.dusk, a+w*.3, h+70, -120, 34, 90, 34); for (const q of [-.24, .24]) for (const v of [.36, .74]) { const on = a === 430 && q<0 && v>.5; box(over, on ? lit : P.deep, a+w*q, h*v-26, -98, 46, 62, 4); box(over, P.shadow, a+w*q, h*v-26, -95, 4, 62, 4); box(over, P.shadow, a+w*q, h*v-26, -95, 46, 4, 4); } }
    for (const h of [0, 26]) cord(over, P.deep, [[330, 330+h, -60], [60, 262+h, -40], [-260, 288+h, -10], [-620, 380+h, 20]], 2.6);
    // The two ends of the road, as far as they got: tarmac hanging by its iron.
    const edge = k.pin(1.0, .5, 1.2) as Group; plate(edge, P.shadow, [[-70, -20], [-30, 34], [40, 52], [260, 60], [260, -260], [60, -220], [0, -120]], -120, 160, 0); for (let i = 0; i<5; i++) cord(edge, P.hide, [[-40+i*14, -10-i*24, 40], [-96+i*12, -30-i*30, 44], [-110+i*18, -80-i*30, 40]], 4); for (const c of [60, 170]) box(edge, P.chalk, c, 50, 44, 60, 5, 4, 0, .08);
    const post = k.pin(.985, .3, 1.3) as Group; rod(post, P.nickel, [20, -240, 0], [6, 60, 0], 7); plate(post, P.sulphur, [[6, 130], [76, 60], [6, -10], [-64, 60]], 6, 5, 1); box(post, P.deep, 6, 78, 13, 12, 52, 3); egg(post, P.deep, 6, 32, 13, 7);

    // Half asleep, till there is noise up there: a trick opens them a little further, and at the last of them they stare.
    let next = 2.2, shut = -1, heard = 0;
    return { play: { eyes(t) { heard = t; } }, idle(time) {
      clock.value = time; push(glow, 1); push(breath, 1); if (time === 0) { next = 2.2; shut = -1; }
      if (time>next) { shut = next; next = time+3.4+(Math.sin(time*7.3)+1)*2.4; }
      const since = time-shut, down = shut<0 ? 0 : since<.14 ? since/.14 : since<.3 ? 1 : Math.max(0, 1-(since-.3)/.2);
      eyes.forEach((e) => push(e, Math.max(down, .5*(1-heard))));
      crowd.forEach((g, i) => { g.visible = time === 0 || Math.sin(time*(.7+i*.13)+i*2.1)<.94; });
    } };
  },
};
export default set;
