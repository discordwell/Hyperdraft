// The Field Kitchen: three stock pots as big as houses, in a row, so that what boils over is not wasted. She rides the lid
// of the nearest. Land on them and the second goes over into the third, and there is a brown wave, and the last one leaves.

import * as T from 'three';
import { box, cord, egg, loft, plate, ring, rod } from '../materials.ts';
import { P } from '../palette.ts';
import type { SpotSet } from '../spot.ts';
import { bank, flames, halo, leaned, plume, push, sheet, words, type Clock, type Group } from '../front-parts.ts';

const STEW = 0x6e4322, STEW_LIT = 0x8d5a2e, ENAMEL = 0x8397a3;

/** A stock pot from the ground up: straight sides, chipped enamel, two loops to carry it by, a number for whoever washes up. */
function pot(p: Group, w: number, h: number, no: string, r: () => number): void {
  loft(p, ENAMEL, [[0, w*.94, w*.94], [14, w, w], [h-16, w, w], [h, w*.98, w*.98]], 1, 0, 0, 30); loft(p, P.shadow, [[h-14, w*1.02, w*1.02], [h, w*1.05, w*1.05], [h+10, w*1.02, w*1.02], [h+11, w*.94, w*.94]], 1, 0, 0, 30); ring(p, P.shadow, 0, 10, 0, w*1.005, 9, true); ring(p, P.steel, 0, h*.5, 0, w, 4, true);
  for (const s of [-1, 1]) cord(p, P.iron, [[s*w*.98, h*.86, 20], [s*(w+44), h*.84, 24], [s*(w+48), h*.68, 24], [s*w*.98, h*.65, 20]], 13);
  // Chips down to the iron, and what has boiled over.
  for (let i = 0; i<16; i++) { const a = (r()-.5)*2.5, q = 5+r()*16; egg(p, P.tomb, Math.sin(a)*w*.99, 20+r()*h*.9, Math.cos(a)*w*.99, q, q*(.5+r()), 4).rotation.y = a; }
  for (let i = 0; i<6; i++) { const a = -1.1+i*.44+r()*.2, l = h*(.12+r()*.42); cord(p, STEW, [[Math.sin(a)*w*1.05, h, Math.cos(a)*w*1.05], [Math.sin(a)*w*1.02, h-l*.5, Math.cos(a)*w*1.02], [Math.sin(a)*w*1.01, h-l, Math.cos(a)*w*1.01]], 5+r()*7, false); }
  words(p, P.dusk, no, 0, h*.36, w+2, h*.24, r, .2);
}
function cover(p: Group, w: number, y: number): void {
  loft(p, P.steel, [[y, w*1.04, w*1.04], [y+9, w*1.03, w*1.03], [y+34, w*.6, w*.6], [y+42, w*.16, w*.16], [y+43, 0, 0]], 1, 0, 0, 30); ring(p, P.edge, 0, y+4, 0, w*1.05, 5, true); cord(p, P.iron, [[-26, y+38, 0], [-22, y+72, 0], [22, y+72, 0], [26, y+38, 0]], 9, false);
}

const set: SpotSet = {
  ground: 'street',
  skyline: { at: [180, -44], without: ['future:tracked-battery', 'future:searchlight', 'future:drop-ship'] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, clock: Clock = { value: 0 }, top = y(hero.y), walk = y(floor);

    // ---- the nearest pot: its lid, and as much of it as shows ----
    const l = -.045, e = .345;
    box(deck, P.steel, x((l+e)/2), top-8, -26, x(e)-x(l), 16, 60, 7); box(deck, P.edge, x((l+e)/2), top-2, 2, x(e)-x(l)-8, 4, 8);
    box(deck, P.shadow, x((l+e)/2), top-24, -24, x(e)-x(l)-26, 18, 56, 6);
    const near = k.pin((l+e)/2, .5, 2.5) as Group, W = 488, rim = -118; loft(near, ENAMEL, [[-640, W, W*.5], [rim, W, W*.5]], .8, 0, 0, 34); ring(near, P.steel, 0, -300, 0, 1, 1).visible = false;
    for (let i = 0; i<14; i++) { const a = (r()-.5)*2.2, q = 8+r()*18; egg(near, P.tomb, Math.sin(a)*W*.98, -160-r()*220, Math.cos(a)*W*.5+4, q, q*(.4+r()*.8), 5); }
    for (const [a, h, w] of [[-.86, 90, 12], [-.5, 44, 8], [-.36, 130, 13], [.14, 60, 9], [.44, 110, 14], [.7, 50, 8], [.98, 150, 12]] as const) { const c = Math.sin(a)*W, z = Math.cos(a)*W*.5+6; cord(near, STEW, [[c, rim, z], [c, rim-h*.5, z+3], [c, rim-h, z+2]], w, false); egg(near, STEW, c, rim-h, z+2, w*1.4, w*2, w); }
    words(near, P.dusk, '1', 300, -230, W*.5-30, 96, r, .2);
    // Its handle, flat beside her: not something to hit.
    const loop = k.pin(.268, hero.y, 2.86) as Group; cord(loop, P.iron, [[-46, -6, 0], [-42, 34, 0], [42, 34, 0], [46, -6, 0]], 9, false);
    // Off it: a duckboard on two crates.
    const a = [x(e-.004), top-4] as const, b = [x(.44), walk] as const, turn = Math.atan2(b[1]-a[1], b[0]-a[0]), long = Math.hypot(b[0]-a[0], b[1]-a[1]);
    box(deck, P.bark, (a[0]+b[0])/2, (a[1]+b[1])/2-8, -22, long+6, 14, 50, 0, turn); for (let i = 0; i<6; i++) { const t = (i+.5)/6; box(deck, P.hide, a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t-2, -18, 12, 8, 52, 0, turn); }
    box(deck, P.scrap, x(.386), (walk-140)/2+(top-60)/2-26, -30, 76, 120, 36);

    // ---- the other two, further off ----
    const second = k.pin(.378, .745, 1.0) as Group, two = k.part(second, 0, 0, 0) as Group, body2 = k.part(two, -152, 0, 0) as Group; two.position.x = 152;
    pot(body2, 150, 430, '2', r); const lid2 = k.part(body2) as Group; cover(lid2, 150, 440);
    const third = k.pin(.497, .728, -.2) as Group, three = k.part(third) as Group; const body3 = k.part(three, 0, 0, 0) as Group; pot(body3, 146, 405, '3', r); const lid3 = k.part(body3) as Group; cover(lid3, 146, 415);
    // What they stand on: grates over fires that never go out.
    for (const [g, w] of [[second, 230], [third, 220]] as const) { for (let i = -4; i <= 4; i++) box(g, P.shadow, i*w*.26, -18, 60, 26, 34, 240); box(g, P.iron, 0, -4, 170, w*2.3, 12, 16); halo(g, w*1.3, [0, -8, 190], '1.,.4,.1', clock, .5); }
    const lick = flames(second, 400, 70, [0, 10, 200], clock, 3, 4); push(lick, .8);

    // ---- over them: a gantry with two lamps on it, and ladles by their hooks ----
    const over = k.pin(.31, .5, .2) as Group; box(over, P.shadow, 170, 418, 0, 1240, 22, 30); for (const c of [-420, 330]) { box(over, P.shadow, c, 60, -20, 26, 740, 26); for (const s of [-1, 1]) { const g = new T.Group(); g.position.set(c+s*48, 372, -10); g.rotation.z = s*.8; over.add(g); box(g, P.shadow, 0, 0, 0, 14, 130, 14); } }
    for (const c of [-330, -250]) { rod(over, P.nickel, [c, 404, 14], [c, 250, 14], 6); loft(over, P.nickel, [[232, 0, 0], [238, 26, 26], [256, 36, 36], [258, 32, 32]], 1, 0, 0, 12).position.set(c-26, 0, 14); ring(over, P.iron, c, 408, 14, 12, 4); }
    const lamps = [[-90, 372], [330, 384]] as const; for (const [c, h] of lamps) { rod(over, P.deep, [c, 418, 10], [c, h, 10], 3); loft(over, P.fern, [[h-36, 54, 54], [h-30, 52, 52], [h, 15, 15], [h+8, 12, 12]], 1, 0, 0, 14).position.set(c, 0, 10); egg(over, P.wick, c, h-36, 14, 17, 13, 17); halo(over, 150, [c, h-44, 30], '1.,.62,.24', clock, .7); }

    // ---- where they eat ----
    k.ground(.43, 1.06, floor, P.shadow, P.scrap); for (let u = .445; u<1.05; u += .031) { box(deck, P.tomb, x(u), walk-10, 4, 54, 16, 12, 5, (r()-.5)*.05); if (r()<.16) { egg(deck, STEW_LIT, x(u)+20, walk-17, 12, 26, 4, 5); cord(deck, STEW, [[x(u)+24, walk-18, 12], [x(u)+25, walk-46, 12]], 4, false); } }
    for (const p of k.perches) { const h = y(p.y)-walk; box(deck, P.bark, x(p.x), y(p.y)-7, -16, 384, 14, 36); box(deck, P.rubbed, x(p.x), y(p.y)-2, 3, 384, 4, 4); for (const s of [-1, 1]) for (const t of [-1, 1]) { const g = new T.Group(); g.position.set(x(p.x)+s*128, walk+h/2-7, -14); g.rotation.z = t*.6; deck.add(g); box(g, P.tomb, 0, 0, 0, 15, h*1.05, 14); } }
    const mess = k.back(-1.5); for (const c of [250, 640, 1040]) { box(mess, P.shadow, c, -136, 0, 310, 14, 60); box(mess, P.shadow, c, -182, 50, 290, 9, 26); for (const s of [-1, 1]) box(mess, P.shadow, c+s*120, -190, 0, 14, 110, 50); for (let i = 0; i<3; i++) loft(mess, P.iron, [[-128, 14, 14], [-116, 27, 27], [-104, 32, 32]], 1, 0, 0, 10).position.set(c-90+i*88, 0, 14); }
    // The board. It has been wiped, but not lately.
    const menu = k.pin(.962, .49, 2.0) as Group; for (const s of [-1, 1]) box(menu, P.bark, s*76, -60, -14, 14, 480, 14, 0, s*.05); const slate = leaned(menu, 0, 60, 0, .3, -.03); box(slate, P.bark, 0, 0, -6, 190, 244, 8); box(slate, P.deep, 0, 0, 0, 170, 224, 6); words(slate, P.wax, 'STEW', 0, 76, 5, 38, r); words(slate, P.wax, 'OR', 0, 28, 5, 24, r); words(slate, P.wax, 'STEW', 0, -20, 5, 38, r); box(slate, P.wax, 0, -52, 5, 130, 4, 2); words(slate, P.chalk, 'NO CREDIT', 0, -80, 5, 19, r);

    // ---- the hour: steam, and what is under it ----
    const s1 = plume(k.pin(.05, .4, .6), 420, 560, [0, 0, 0], clock, '.24,.27,.29', '.66,.66,.6', .5, .16, 1), s2 = plume(second, 380, 520, [0, 640, -60], clock, '.24,.26,.28', '.72,.66,.55', .7, .2, 2), s3 = plume(third, 380, 480, [0, 620, -40], clock, '.2,.23,.26', '.5,.5,.48', .6, .24, 3);
    bank(k.back(-.6), 2800, 200, [0, -170, 0], clock, '.24,.28,.29', .55);
    // The wave: along the ground behind them, never over anybody.
    const wave = k.part(k.pin(.46, .752, .9)) as Group, crest = k.part(wave) as Group; for (let i = 0; i<9; i++) { const c = i*150, h = 92-i*3+r()*30; loft(wave, i%2 ? STEW : STEW_LIT, [[-40, 130, 90], [0, 122, 80], [h*.6, 92, 54], [h*.92, 48, 30], [h, 0, 0]], 1, .1, 0, 14).position.set(c, 0, (i%3)*14); if (i%2) { egg(wave, 0x9c4b24, c+20, h*.8, 60, 26, 13, 14, .4); egg(wave, P.linen, c-50, h*.7, 62, 17, 13, 10); } }
    loft(crest, STEW_LIT, [[-40, 120, 90], [40, 112, 80], [110, 82, 54], [160, 44, 30], [176, 0, 0]], 1, .14, 0, 14).position.set(1330, 0, 0); for (const [c, h, q] of [[1400, 176, 15], [1440, 130, 10], [1380, 220, 9]] as const) egg(crest, STEW_LIT, c, h, 30, q); wave.visible = false;
    const splash = sheet(k.pin(.5, .5, 1.6), 900, 620, [0, 0, 0], clock, false, 'float n=puff(st*2.4-vec2(push*.5,push*.3)), d=length(q*vec2(1.,1.15)); a=.85*sin(min(1.,push)*3.1416)*(1.-smoothstep(.25,.95,d+n*.5)); c=mix(vec3(.24,.14,.07),vec3(.72,.5,.32),.5+n);'); push(splash, 0);

    const ease = (t: number): number => t*t*(3-2*t), part = (t: number, a: number, b: number): number => Math.min(1, Math.max(0, (t-a)/(b-a)));
    return {
      play: { pots(t) {
        const tip = part(t, .02, .3), hit = part(t, .24, .5), roll = part(t, .46, 1), flood = part(t, .26, .85);
        // The second leans, goes, and lies there with its mouth to them.
        two.rotation.z = -1.5*tip*tip; two.position.y = -8*tip; lid2.position.set(0, 300*part(t, .16, .4), 0); lid2.rotation.z = -2*part(t, .16, .5); lid2.visible = t<.5;
        // The third takes it in the side, goes over, and rolls off down the trench by itself.
        three.rotation.z = -1.57*ease(hit)-roll*roll*5; three.position.set(140*hit+1900*roll*roll, 70*hit+150*Math.sin(Math.min(1, hit+roll)*1.57)-90*roll, 0); body3.position.y = -202*ease(hit); lid3.position.y = 260*part(t, .4, .62); lid3.visible = t<.62; three.visible = t<1;
        wave.visible = flood>0; wave.scale.set(Math.max(.01, ease(flood)), Math.max(.01, Math.sin(Math.min(1, flood*1.6)*1.57)*(1-.62*part(t, .7, 1))), 1); crest.visible = t<.9;
        push(splash, part(t, .22, .72)); push(lick, .8*(1-tip)); push(s2, 1-tip); push(s3, 1-hit); push(s1, 1);
      } },
      idle(time) { clock.value = time; },
    };
  },
};
export default set;
