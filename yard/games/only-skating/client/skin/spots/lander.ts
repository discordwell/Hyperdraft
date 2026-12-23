// The scouts' landing ship: it brought them and did not stop. It lies with its nose in the mud and its tail in the rain,
// its side door open and lit, and she rides the ramp down out of it to where they have formed up.

import { box, cord, egg, loft, plate, ring, rod, type Pt, type XY } from '../materials.ts';
import { P } from '../palette.ts';
import type { SpotSet } from '../spot.ts';
import { bank, flat, plume, push, sheet, wire, words, type Clock } from '../front-parts.ts';

const set: SpotSet = {
  ground: 'street',
  skyline: { at: [150, -30], without: ['future:tracked-battery', 'future:searchlight'] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, clock: Clock = { value: 0 }, top = y(hero.y), walk = y(floor), foot = .434;

    // ---- the ramp: out of the door level, then down to the mud, its cleats worn through to the steel ----
    const from = .268, long = x(foot)-x(from), fall = top-walk, turn = Math.atan2(-fall, long), run = Math.hypot(long, fall);
    box(deck, P.iron, (x(-.05)+x(from))/2, top-13, -26, x(from)-x(-.05), 26, 60);
    box(deck, P.pewter, (x(-.05)+x(from))/2, top-2.5, -10, x(from)-x(-.05), 5, 30);
    box(deck, P.iron, (x(from)+x(foot))/2, (top+walk)/2-13, -26, run+8, 24, 60, 0, turn);
    box(deck, P.pewter, (x(from)+x(foot))/2, (top+walk)/2-2.5, -8, run+4, 5, 28, 0, turn);
    for (let i = 0; i<34; i++) {
      const u = -.02+i*.0133, h = u<from ? top : top-fall*(u-from)/(foot-from), t = u<from ? 0 : turn;
      box(deck, i%5 === 2 ? P.deep : P.rubbed, x(u), h-14, 4, 9, 20, 6, 0, t);
    }
    // Its rams, and what it is propped on where one of them gave.
    for (const u of [.255, .305]) { rod(deck, P.nickel, [x(u-.05), walk-60, -30], [x(u), top-30-(u>from ? 22 : 0), -30], 7); rod(deck, P.iron, [x(u-.07), walk-96, -30], [x(u-.03), top-76, -30], 13); }
    for (let i = 0; i<4; i++) box(deck, i%2 ? P.bark : P.hide, x(.055), walk-46+i*31, -40, 110-i*8, 28, 90, 0, (r()-.5)*.07);
    k.ground(-.06, foot, floor+.052, P.shadow, P.scrap, 40);

    // ---- the ground they formed up on: duckboards let into the mud ----
    k.ground(foot-.01, 1.06, floor, P.shadow, P.scrap);
    for (let u = foot; u<1.04; u += .0215) box(deck, r()<.4 ? P.hide : P.bark, x(u), walk-8, 5, 36, 13, 12, 0, (r()-.5)*.03);
    for (const p of k.perches) for (const i of [-1, 0, 1]) {
      const h = y(p.y)-walk;
      box(deck, i ? P.fern : P.drab, x(p.x)+i*134, walk+h/2-3, -14, 130, h-6, 20); box(deck, P.ash, x(p.x)+i*134, y(p.y)-4, -12, 132, 8, 20);
      box(deck, P.deep, x(p.x)+i*134, walk+h*.5, -2, 104, 5, 4); for (const s of [-1, 1]) box(deck, P.nickel, x(p.x)+i*134+s*40, walk+h*.55, 0, 10, 17, 4);
    }

    // ---- the ship ----
    const ship = k.part(k.pin(.165, .405, 1.5)); ship.rotation.z = -.42; ship.scale.setScalar(.95);
    const hull: XY[] = [[-650, 70], [-610, 152], [-240, 186], [330, 172], [520, 128], [660, 34], [716, -62], [660, -126], [470, -172], [-330, -178], [-560, -70]];
    plate(ship, P.steel, hull, -150, 290, 9);
    // Plates riveted over plates, a line along the waterline, soot from the last of the way down.
    plate(ship, P.iron, [[-640, 66], [-600, 148], [-330, 170], [-300, 20], [-556, -62]], 140, 10, 0);
    plate(ship, P.nickel, [[180, 168], [330, 172], [520, 128], [600, 74], [380, 40], [190, 52]], 140, 8, 0);
    plate(ship, P.iron, [[190, 44], [380, 32], [610, 66], [716, -62], [660, -126], [470, -172], [180, -172]], 142, 9, 0);
    for (let i = 0; i<13; i++) box(ship, i%4 === 1 ? P.scrap : P.shadow, -290+i*78, i<2 || i>4 ? -4 : 154, 151, 7, i<2 || i>4 ? 330 : 40, 9);
    for (let i = 0; i<30; i++) egg(ship, P.nickel, -600+i*43, (i<8 ? 118+i*4 : 152)-(i>24 ? (i-24)*18 : 0), 156, 4.4);
    box(ship, P.sulphur, 420, -36, 153, 300, 16, 5); words(ship, P.vellum, '7TH', 330, 100, 153, 74, r);
    // The glass it came down behind, starred, and a lamp still on in there; the portholes down its side.
    plate(ship, P.deep, [[372, 156], [408, 214], [470, 238], [540, 214], [610, 140], [648, 60], [520, 110]], -96, 190, 6);
    cord(ship, P.nickel, [[372, 158, 100], [408, 217, 100], [470, 241, 100], [540, 217, 100], [612, 142, 100], [650, 60, 100]], 7, false);
    for (const [a, b, c, d] of [[440, 150, 446, 230], [530, 118, 520, 220], [596, 84, 590, 164]] as const) rod(ship, P.nickel, [a, b, 100], [c, d, 100], 6);
    egg(ship, P.wick, 488, 148, 100, 15, 9, 6); for (const [a, b] of [[34, 20], [-30, 22], [8, -34], [26, -18]] as const) rod(ship, P.edge, [566, 158, 101], [566+a, 158+b, 101], 1.8);
    for (let i = 0; i<4; i++) { ring(ship, P.rubbed, 214+i*62, 6, 155, 21, 6); egg(ship, i === 2 ? P.deep : P.ochre, 214+i*62, 6, 152, 18, 18, 5); }
    // One engine on its back, its mouth to the sky.
    const engine = k.part(ship, 268, 262, -20); engine.rotation.z = .08;
    loft(engine, P.iron, [[-190, 66, 66], [-150, 88, 88], [60, 82, 82], [150, 62, 62], [176, 34, 34]], 1).rotation.z = -Math.PI/2;
    for (const a of [-182, -120, 20]) { const hoop = ring(engine, P.rubbed, a, 0, 0, a<-150 ? 74 : 88, 8); hoop.rotation.y = Math.PI/2; }
    rod(engine, P.deep, [-194, 0, 0], [-186, 0, 0], 58); for (let i = 0; i<3; i++) box(engine, P.shadow, -60+i*50, -6, 84, 10, 90, 8);
    plate(engine, P.shadow, [[-90, -60], [90, -60], [60, -140], [-120, -140]], -30, 60, 0);
    // Tail: a fin with a bite of flak out of it, and two engines, one of them still smoking.
    plate(ship, P.iron, [[-610, 150], [-742, 420], [-700, 452], [-640, 446], [-604, 372], [-560, 392], [-520, 318], [-476, 326], [-300, 178]], -14, 26, 2);
    plate(ship, P.scar, [[-722, 384], [-742, 420], [-700, 452], [-640, 446], [-622, 408]], 14, 4, 0);
    for (const z of [-196, 196]) {
      rod(ship, P.steel, [-470, 60, z], [-130, 70, z], 84, 64); rod(ship, P.iron, [-560, 58, z], [-470, 60, z], 66, 86);
      for (const a of [-452, -330, -190]) rod(ship, P.scrap, [a, 60, z], [a+16, 60, z], 90-(a+452)*.07);
      rod(ship, P.deep, [-566, 58, z], [-556, 58, z], 56);
    }
    box(ship, P.iron, -300, 118, 0, 160, 34, 380);
    // The door: a lit hold behind her, its ribs, the benches they sat on, the straps still swinging.
    const hold = sheet(ship, 268, 318, [16, -26, 156], clock, false, `
      float lamp=exp(-length((st-vec2(.44,.93))*vec2(1.2,.95))*2.1), floorGlow=smoothstep(.3,0.,st.y)*.3;
      c=vec3(.034,.04,.052)+vec3(.93,.5,.21)*(lamp*.95+floorGlow*.35)*(.86+.3*puff(st*2.2)); a=1.;`);
    hold.renderOrder = 0;
    for (const s of [-1, 1]) box(ship, P.shadow, 16+s*146, -22, 166, 30, 344, 30);
    box(ship, P.shadow, 16, 146, 166, 320, 28, 30); box(ship, P.wick, 2, 121, 168, 64, 7, 12);
    for (const a of [-70, 26, 104]) box(ship, P.deep, 16+a, -20, 160, 9, 310, 5);
    const straps = k.part(ship, 0, 128, 170);
    for (const [a, l] of [[-88, 78], [-46, 60], [92, 84], [124, 58]] as const) { cord(straps, P.hide, [[a, 0, 0], [a+3, -l, 0]], 3, false); ring(straps, P.scrap, a+3, -l-13, 0, 13, 3); }
    // What is left of the near wing.
    plate(ship, P.steel, [[250, 0], [420, -8], [392, -96], [350, -70], [322, -118], [286, -84], [262, -104]], 150, 190, 3);
    for (let i = 0; i<4; i++) cord(ship, P.scrap, [[290+i*34, -70, 200+i*20], [300+i*40, -136-r()*40, 210], [282+i*46, -176-r()*50, 220]], 4, false);

    // ---- where it went in: the mud it pushed up before it, and the long way it slid ----
    const heap = k.pin(.452, .735, 1.75);
    for (let i = 0; i<26; i++) {
      const a = r(), side = -210+a*400, h = 118*Math.sin(Math.PI*Math.min(1, a*1.1))*(.5+r()*.6);
      egg(heap, i%3 ? P.mud : P.clay, side, h*.35, -80+r()*150, 60+r()*40, 34+h*.6, 60, (a-.4)*-.9);
    }
    for (let i = 0; i<16; i++) { const a = r()*r(); egg(heap, i%2 ? P.clay : P.mud, 40+a*230, 90+(1-a)*90*r()+20, r()*60, 10+r()*17, 9+r()*12, 12, r()*3); }
    const slide = k.back(-.6);
    for (const [v, s] of [[-128, 1], [-206, -1]] as const) for (let i = 0; i<17; i++) {
      const at = -20+i*78; egg(slide, i%2 ? P.mud : P.shadow, at, v+i*2.4*s+r()*12, s*-40, 62, 15+r()*20, 26, (r()-.5)*.3);
    }
    wire(slide, [[330, -100, -60], [470, -98, -70], [600, -92, -60], [760, -90, -60], [900, -84, -40], [1060, -84, -30]], 74, r);

    // ---- its other wing, stood on end in the mud at the edge of things ----
    const wing = k.part(k.pin(.985, .75, 2.6)); wing.rotation.set(0, -.5, .13);
    plate(wing, P.tomb, [[-150, -20], [-118, 420], [-64, 560], [-22, 532], [6, 588], [48, 500], [120, 360], [150, -20]], -16, 32, 3);
    for (let i = 0; i<5; i++) box(wing, P.shadow, 0, 60+i*92, 18, 250-i*28, 6, 5); box(wing, P.deep, 30, 250, 19, 60, 90, 4);
    ring(wing, P.vellum, -40, 330, 20, 44, 6); box(wing, P.vellum, -40, 330, 20, 8, 84, 4);

    // ---- the furrow he makes, from the ramp's foot on ----
    const furrow = k.part(k.pin(foot+.012, .707, .15));
    const groove: XY[] = [], edges = 15;
    for (let i = 0; i<=edges; i++) groove.push([i*48, -52-r()*22]);
    for (let i = edges; i>=0; i--) groove.push([i*48, 58+r()*22]);
    flat(furrow, P.deep, groove, 3, 0, 3);
    for (let i = 0; i<30; i++) for (const s of [-1, 1]) egg(furrow, r()<.5 ? P.clay : P.mud, i*24+r()*14, 6, s*(74+r()*16), 22+r()*14, 12+r()*18, 17, (r()-.5)*.6);
    for (let i = 0; i<4; i++) flat(furrow, P.bruise, [[60+i*170, -12+i*7], [150+i*170, -20+i*7], [190+i*170, 6+i*4], [90+i*170, 14]], 5, 0, 1);

    const smoke = plume(k.pin(.236, .235, 1.45), 380, 460, [-116, 190, -120], clock, '.075,.085,.1', '.27,.3,.33', .8, -.75);
    bank(k.back(.3), 2700, 190, [0, -190, 0], clock, '.3,.34,.36', .42);
    const wet: Pt[] = []; for (let i = 0; i<5; i++) wet.push([x(-.02+i*.06), top-26, 2]);
    for (const [a, b] of wet) cord(deck, P.ash, [[a, b, 3], [a+2, b-20-r()*30, 3]], 1.4, false);
    return {
      play: { furrow: (t) => { furrow.visible = t>0; furrow.scale.set(Math.max(.02, t), 1, 1); } },
      idle(time) {
        clock.value = time;
        straps.rotation.z = .44+(time === 0 ? 0 : .06*Math.sin(time*1.4)); push(smoke, 1); push(hold, time%7.3>7.1 ? .6 : 1);
      },
    };
  },
};
export default set;
