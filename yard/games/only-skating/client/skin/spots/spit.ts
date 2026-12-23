// Gravy: a pot on a fire, for one. The ladle in it is a rowing boat on a telegraph pole, because that was the right size.
// She rides the roasting spit over the coals. The lid lifts a little with each card, the count of them chalked on the pot.

import * as T from 'three';
import { box, cord, egg, loft, plate, ring, rod, type Pt } from '../materials.ts';
import { P } from '../palette.ts';
import type { SpotSet } from '../spot.ts';
import { flames, halo, plume, push, sheet, wire, type Clock, type Group } from '../front-parts.ts';

const COAL = 0xe2531c, GRAVY = 0x6b3d1c;

const set: SpotSet = {
  ground: 'street',
  skyline: { at: [-330, -40], without: ['future:tracked-battery', 'future:searchlight', 'future:drop-ship'] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, clock: Clock = { value: 0 }, top = y(hero.y), walk = y(floor), end = .33;

    // ---- the spit: an axle, worn bright, on forks cut from rails; its handle at the end of it ----
    k.bar([[x(-.06), top], [x(end), top]], 11, P.iron, P.edge);
    for (const u of [.028, .3]) {
      box(deck, P.scrap, x(u), (top+walk)/2-60, -20, 22, top-walk+80, 24); for (const s of [-1, 1]) rod(deck, P.scrap, [x(u), top-44, -12], [x(u)+s*26, top+12, -12], 8);
      box(deck, P.iron, x(u), walk-70, -20, 74, 14, 40);
    }
    for (const u of [.064, .27]) for (const s of [-1, 1]) rod(deck, P.rubbed, [x(u)+s*7, top-11, 0], [x(u)+s*7+3, top-11, 0], 16);
    // Off it: the plank they carry the joints down.
    const a: Pt = [x(end-.004), top-3, 0], b: Pt = [x(.436), walk, 0], long = Math.hypot(b[0]-a[0], b[1]-a[1]), turn = Math.atan2(b[1]-a[1], b[0]-a[0]);
    box(deck, P.bark, (a[0]+b[0])/2, (a[1]+b[1])/2-9, -24, long+8, 16, 58, 0, turn); box(deck, P.hide, (a[0]+b[0])/2, (a[1]+b[1])/2-2, -4, long+4, 4, 22, 0, turn);

    // ---- what is on it: a haunch of something, tied, at the slow end ----
    const joint = k.pin(.016, hero.y-.004, 3.05) as Group, meat = new T.Group(); meat.rotation.z = Math.PI/2; joint.add(meat);
    loft(meat, 0x7a4427, [[-150, 26, 26], [-128, 54, 50], [-70, 78, 70], [-6, 84, 76], [58, 66, 62], [104, 34, 32], [124, 20, 20]], 1, .03, 0, 10); loft(meat, P.linen, [[118, 13, 13], [178, 11, 11], [186, 21, 19], [204, 19, 17], [210, 5, 5]], 1, 0, 0, 8);
    for (const at of [-104, -52, 2, 56]) { const hoop = ring(joint, P.linen, -at, 0, 0, at === -104 ? 68 : at === 56 ? 69 : 83, 4); hoop.rotation.y = Math.PI/2; }

    // ---- the coals ----
    k.ground(-.06, .43, floor+.075, P.shadow, P.tomb, 60);
    for (let u = -.03; u<.35; u += .0105) { const hot = r(); egg(deck, hot<.3 ? P.wick : hot<.7 ? COAL : P.tomb, x(u), walk-56+r()*20, 6+r()*14, 17+r()*13, 9+r()*7, 12); }
    const bed = halo(k.pin(.16, .755, 3.0), 420, [0, 0, 0], '1.,.38,.08', clock, .62), low = flames(k.pin(.16, .69, 2.7), 900, 130, [0, 0, 0], clock, 5.5, 1);

    // ---- the ground round it: greasy boards ----
    k.ground(.425, 1.06, floor, P.shadow, P.hide);
    for (let u = .436; u<1.05; u += .041) { box(deck, r()<.4 ? P.tomb : P.bark, x(u), walk-10, 4, 76, 17, 12, 0, (r()-.5)*.014); egg(deck, P.nickel, x(u)-30, walk-9, 11, 2.4); if (r()<.25) { rod(deck, P.linen, [x(u), walk-24, 12], [x(u)+34, walk-28, 14], 3.4); egg(deck, P.linen, x(u)+36, walk-26, 14, 6); } }
    for (const p of k.perches) {
      // A chopping block, a door until lately.
      const h = y(p.y)-walk; box(deck, P.bark, x(p.x), walk+h/2-4, -16, 330, h-8, 26); box(deck, P.hide, x(p.x), y(p.y)-6, -13, 384, 12, 30); for (let i = -3; i <= 3; i++) box(deck, P.tomb, x(p.x)+i*48, walk+h/2-6, -2, 4, h-14, 4);
    }

    // ---- the fire, sleepers on end, and the pot over it ----
    const hearth = k.pin(.398, .75, 1.3) as Group;
    for (let i = 0; i<9; i++) { const s = i-4; box(hearth, i%3 ? P.tomb : P.bark, s*40, 40, 40-Math.abs(s)*10, 34, 190, 32, 0, -s*.13); }
    for (let i = 0; i<14; i++) egg(hearth, r()<.5 ? COAL : P.wick, -190+i*29, 4+r()*18, 80+r()*30, 20+r()*12, 13, 14);
    const under = flames(k.pin(.398, .655, 1.75), 470, 250, [0, 0, 0], clock, 2.6, 3); halo(k.pin(.398, .63, 1.9), 520, [0, 0, 0], '1.,.4,.1', clock, .6);
    const pot = k.pin(.398, .455, 1.3) as Group, W = 206;
    loft(pot, P.tomb, [[-196, 70, 70], [-180, 126, 126], [-130, 184, 184], [-60, W, W], [10, W*.98, W*.98], [80, W*.86, W*.86], [120, W*.78, W*.78]], 1, 0, 0, 26);
    loft(pot, P.shadow, [[112, W*.79, W*.79], [122, W*.92, W*.92], [140, W*.92, W*.92], [146, W*.8, W*.8]], 1, 0, 0, 10); ring(pot, P.rubbed, 0, -58, 0, W+3, 6, true); ring(pot, P.rubbed, 0, 72, 0, W*.88, 5, true);
    for (const s of [-1, 1]) { cord(pot, P.iron, [[s*W*.86, 96, 40], [s*(W+34), 84, 40], [s*(W+38), 20, 40], [s*W*.99, 6, 40]], 12); }
    // Dribbles that have burnt on, and patches where it has been mended with road signs.
    for (const [c, l, w] of [[-.93, 70, 9], [-.7, 24, 6], [-.62, 118, 11], [.18, 40, 7], [.52, 150, 10], [.6, 60, 14], [.9, 96, 8]] as const) { const z = Math.sqrt(1-c*c); cord(pot, GRAVY, [[c*W*.8, 116, z*W*.8], [c*W*.93, 116-l*.5, z*W*.94], [c*W*.99, 116-l, z*W+3]], w, false); egg(pot, GRAVY, c*W*.99, 114-l, z*W+3, w*1.5, w*1.9, w); }
    // The count: one stroke for each card, the eighth across them.
    const count = Array.from({ length: 8 }, (_, i) => { const g = k.part(pot), late = i>3 ? 26 : 0; if (i === 3 || i === 7) { const m = i === 3 ? -58 : 50; rod(g, P.wax, [m-46, -46, W+8], [m+38, 14, W+7], 4.4); } else rod(g, P.wax, [-92+(i>3 ? i-1 : i)*27+late, -48+(i%2)*4, W+5], [-88+(i>3 ? i-1 : i)*27+late, 18+(i%3)*3, W+3], 4.4); g.visible = false; return g; });
    // The lid, dented where the last one landed.
    const lid = k.part(pot, 0, 146, 0); loft(lid, P.iron, [[0, W*.93, W*.93], [12, W*.92, W*.92], [40, W*.6, W*.6], [58, W*.22, W*.22], [62, 0, 0]], 1, 0, 0, 10); ring(lid, P.rubbed, 0, 6, 0, W*.94, 7, true); cord(lid, P.scrap, [[-34, 54, 0], [-30, 96, 0], [30, 96, 0], [34, 54, 0]], 9, false);
    // Three rails for a tripod, chained at the top, and a hook.
    for (const [c, z] of [[-330, 90], [330, 90], [30, -300]] as const) rod(pot, P.iron, [c, -310, z], [c*.05, 452, z*.05], 13);
    for (let i = 0; i<4; i++) ring(pot, P.scrap, 0, 410+i*11, 0, 27-i*3, 7, true).rotation.z = (r()-.5)*.3;
    for (const s of [-1, 1]) cord(pot, P.scrap, [[0, 404, 0], [s*(W+30), 90, 40]], 5, false);

    // ---- the ladle: a rowing boat, bolted by its stern to a telegraph pole; it hangs where a ladle hangs ----
    const ladle = k.part(k.pin(.297, .07, 1.75), 0, 0, 0) as Group;
    rod(ladle, P.bark, [10, 60, -10], [0, -226, -10], 12, 13); for (const c of [-26, 12]) box(ladle, P.iron, 4, c, -8, 34, 9, 34); for (const s of [-1, 1]) box(ladle, P.bark, s*30+6, 26, -8, 46, 9, 9);
    const boat = new T.Group(); boat.position.set(-22, -272, 0); boat.rotation.set(-.62, .2, .05); ladle.add(boat);
    loft(boat, 0x54697a, [[-44, 78, 18], [-30, 112, 40], [0, 134, 56], [32, 148, 62]], .8, 0, 0, 10); loft(boat, P.deep, [[26, 137, 53], [33.5, 139, 54]], .8, 0, 0, 10);
    cord(boat, P.linen, [[-148, 34, 0], [-104, 34, 47], [0, 34, 63], [104, 34, 47], [148, 34, 0], [104, 34, -47], [0, 34, -63], [-104, 34, -47], [-148, 34, 0]], 5, false);
    for (const c of [-62, 34]) box(boat, P.wood, c, 32, 0, 24, 6, 112); for (const s of [-1, 1]) ring(boat, P.nickel, 0, 48, s*62, 9, 3);
    for (const c of [-70, -20, 40]) cord(ladle, GRAVY, [[c-20, -306, 40], [c-18, -338-r()*30, 42]], 5, false);

    // ---- what is round it: a table, bowls you could sleep in, spoons like spades, three other fires a long way off ----
    const table = k.back(-.2);
    box(table, P.bark, 520, -152, 0, 820, 20, 150); for (const c of [160, 420, 700, 900]) box(table, P.tomb, c, -212, 40, 24, 110, 24);
    for (const [c, s] of [[210, 1], [400, .8], [640, 1.1], [850, .9]] as const) { loft(table, P.shadow, [[-140, 34*s, 34*s], [-126, 58*s, 58*s], [-100, 74*s, 74*s], [-96, 70*s, 70*s]], 1, 0, 0, 10).position.x = c; rod(table, P.scrap, [c+20, -108, 0], [c+64*s, -30, -10], 5); egg(table, P.scrap, c+70*s, -20, -10, 13, 20, 5, -.5); }
    const camp = k.back(-7); for (const c of [-900, 210, 640, 1010]) { flames(camp, 60, 84, [c, -56, 0], clock, .7, c); halo(camp, 130, [c, -66, 0], '1.,.4,.1', clock, .4); }
    wire(k.back(-2.2), [[-1100, -132, 0], [-880, -130, 0], [-660, -134, 0], [-440, -130, 0]], 90, r);
    // A rack of what he cuts with, at the edge.
    const rack = k.pin(.982, .75, 2.5) as Group; for (const s of [-1, 1]) box(rack, P.bark, s*120, 270, 0, 26, 620, 26); box(rack, P.bark, 0, 540, 0, 330, 26, 30); box(rack, P.bark, 0, 250, -6, 260, 16, 16);
    for (const [c, l] of [[-78, 150], [-14, 210], [62, 170]] as const) { rod(rack, P.nickel, [c, 526, 6], [c, 500, 6], 3); rod(rack, P.hide, [c, 498, 6], [c, 440, 6], 9); plate(rack, P.tomb, [[c-12, 442], [c+14, 442], [c+34, 442-l*.5], [c+30, 442-l], [c-10, 442-l*.94]], 2, 7, 1); }

    // ---- when it goes over ----
    const wave = k.part(pot, 0, 130, 0), tongues = Array.from({ length: 9 }, (_, i) => { const g = k.part(wave), c = -1+i*.25, z = Math.sqrt(Math.max(0, 1-c*c)); loft(g, GRAVY, [[0, 40, 24], [-60, 36, 20], [-120, 26, 15], [-150, 30, 18], [-172, 14, 10]], 1, .06, 0, 8); g.position.set(c*W*.9, 14, z*W*.86); g.rotation.z = c*.3; return g; });
    const head = k.part(wave); loft(head, GRAVY, [[0, W*.9, W*.9], [26, W*.88, W*.88], [48, W*.52, W*.52], [66, W*.16, W*.16]], 1, .05, 0, 10); wave.visible = false;
    const steam = plume(k.pin(.398, .12, 1.5), 460, 420, [0, 0, -40], clock, '.2,.13,.1', '.62,.45,.34', .62, .25), puffed = sheet(k.pin(.398, .3, 2.2), 900, 520, [0, 0, 0], clock, false, 'float n=puff(st*2.2-vec2(0.,push*.4)), d=length(q*vec2(1.,1.1)); a=.8*sin(min(1.,push)*3.1416)*(1.-smoothstep(.3,.95,d+n*.5)); c=mix(vec3(.3,.2,.14),vec3(.8,.62,.46),.5+n);');
    push(puffed, 0);
    const pose = (t: number): void => {
      // Up a finger's width for each card; at the eighth it goes.
      const lift = Math.min(1, t*2), go = Math.max(0, (t-.5)*2), back = Math.max(0, (go-.62)/.38);
      const high = go<=0 ? 0 : go<.62 ? 520*Math.sin(go/.62*Math.PI*.5) : 520*(1-back*back);
      lid.position.y = 146+lift*30*(go>0 ? 1-back : 1)+high; lid.rotation.z = lift*.09*(go>0 ? 1-back : 1)+go*(1-back)*.9;
      count.forEach((g, i) => { g.visible = go<=0 && t*16>i+.5; });
      wave.visible = go>.03 && go<1; head.scale.setScalar(Math.max(.02, Math.min(1, go*4)*(1-Math.max(0, go-.7)*3.2))); tongues.forEach((g, i) => { g.scale.set(1, Math.max(.02, Math.min(1.7, go*(3+i%3))), 1); g.position.y = 14-Math.max(0, go-.6)*380; });
      push(puffed, go); push(under, 1+go*.5*(1-back)); push(steam, .55+lift*.6);
    };
    pose(0);
    return { play: { lid: pose }, idle(time) { clock.value = time; push(bed, time === 0 ? 1 : .92+.08*Math.sin(time*6.1)*Math.sin(time*2.3)); push(low, .8); ladle.rotation.z = time === 0 ? 0 : .025*Math.sin(time*.8); } };
  },
};
export default set;
