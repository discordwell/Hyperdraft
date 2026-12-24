// The Crater: a collector bought it and it is being delivered. The whole of it hangs on four chains, earth and drains and
// all, over the hole it came out of, with the works lamp shining up. She rides its rim while the Attendants go on polishing.
// In the Prizefighter's runs his ring is where they were.

import * as T from 'three';
import { box, cord, egg, loft, plate, ring, rod, type Pt } from '../materials.ts';
import { chain } from '../monuments.ts';
import { P } from '../palette.ts';
import type { Kit, SpotSet } from '../spot.ts';
import { halo, leaned, push, sheet, turned, words, type Clock, type Group } from '../front-parts.ts';

/**
 * The Prizefighter's ring, on the ground the crater came out of: four of its spare chains strung between the crane's leg
 * and a post for his ropes, one lamp over it with everybody's smoke in the light, and the men who have money on it packed
 * behind the chains in the dark. Gives back their rows, which bob.
 */
function ringed(k: Kit, clock: Clock): T.Group[] {
  const { r } = k, from = .478, to = 1.03;
  const over = k.pin(.745, -.02, 1.2) as Group;
  rod(over, P.iron, [0, 60, 0], [0, -30, 0], 5); loft(over, P.shadow, [[-86, 128, 128], [-78, 126, 126], [-46, 62, 62], [-30, 20, 20], [-20, 14, 14]], 1, 0, 0, 20); loft(over, P.wick, [[-84, 116, 116], [-82, 116, 116]], 1, 0, 0, 20);
  sheet(k.pin(.745, .4, .5), 1240, 860, [0, 0, 0], clock, true, `
    float down=1.-st.y, wide=.16+down*.62, in_=1.-smoothstep(wide*.72,wide,abs(q.x)), haze=.7+.5*puff(vec2(q.x*1.1,st.y*.9-time*.025));
    c=vec3(1.,.8,.48); a=in_*haze*(.34*(1.-down*.62)+.16*exp(-down*9.));`).renderOrder = 1;
  halo(over, 230, [0, -84, 60], '1.,.84,.5', clock, .8);
  // The men: caps and helmets and shoulders, row over row, and here and there a lamp or a hand with a slip in it.
  const rows = [0, 1, 2].map((row) => {
    const at = k.back(-1.4+row*.5), men = k.part(at);
    for (let i = 0; i<22; i++) {
      const u = -60+i*66+(row%2)*33+r()*18, h = 78-row*52+r()*22, dye = row === 2 ? P.deep : P.shadow;
      egg(men, dye, u, h-66, 0, 38, 44, 24); egg(men, dye, u, h, 0, 17, 21, 17);
      if (r()<.6) { loft(men, dye, [[h+2, 27, 27], [h+6, 25, 25], [h+16, 19, 19], [h+24, 6, 6]], 1, 0, 0, 10).position.x = u; } else { loft(men, dye, [[h+7, 20, 20], [h+19, 22, 22], [h+22, 18, 18]], 1, 0, 0, 10).position.x = u; }
      if (r()<.2) { rod(men, dye, [u+20, h-40, 4], [u+36, h+34, 6], 7, 5); box(men, P.linen, u+38, h+48, 8, 17, 23, 2, 0, (r()-.5)*.6); }
    }
    return men;
  });
  // The far post, a cap on it, his stool and his bucket, and the bell a man rings for him.
  const post = k.pin(.985, .728, 1.3) as Group;
  loft(post, P.iron, [[-10, 22, 22], [0, 22, 22], [6, 13, 13], [330, 12, 12], [336, 20, 20], [352, 16, 16], [360, 4, 4]], .8, 0, 0, 10); box(post, 0x6d2a30, 0, 190, 4, 44, 250, 40, 9);
  const stool = k.pin(.925, .74, 1.7) as Group;
  loft(stool, P.bark, [[62, 46, 34], [74, 48, 36], [78, 44, 32]], 1, 0, 0, 14); for (const [a, b] of [[-32, 14], [32, 14], [0, -20]] as const) rod(stool, P.hide, [a*.7, 64, b*.7], [a*1.25, 0, b*1.25], 5);
  loft(stool, P.pewter, [[0, 24, 24], [44, 32, 32], [46, 34, 34], [42, 29, 29]], 1, 0, 0, 14).position.set(74, 0, 30); box(stool, P.linen, 58, 44, 44, 30, 44, 4, 0, .12);
  // His ropes: links as long as a hand, three runs of them, slack in the middle.
  const ropes = k.back(1.05), a = (from-.5)*2180, b = (to-.5)*2180;
  for (const [h, sag] of [[-34, 30], [-108, 22], [-178, 14]] as const) {
    const n = Math.round((b-a)/25), y = (i: number): number => h-sag*(1-(2*i/n-1)**2);
    for (let i = 0; i<n; i++) { const link = ring(ropes, i%5 ? P.iron : P.rubbed, a+(b-a)*(i+.5)/n, (y(i)+y(i+1))/2, 0, 10.5, 3.6); link.scale.x = 1.5; link.rotation.set(i%2 ? .2 : 1.2, 0, Math.atan2(y(i+1)-y(i), (b-a)/n)); }
  }
  return rows;
}

const set: SpotSet = {
  ground: 'street',
  skyline: { at: [-120, -52], without: ['future:tracked-battery', 'future:drop-ship', 'future:searchlight'] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, clock: Clock = { value: 0 }, top = y(hero.y), walk = y(floor);

    // ---- the crater: a bowl of earth with everything that was in it ----
    const earth = k.pin(.178, hero.y, 3.02) as Group;
    loft(earth, 0x7a5638, [[-352, 46, 30, 30], [-318, 120, 54, 20], [-256, 226, 78, 6], [-170, 340, 96, -8], [-84, 432, 108, 0], [-26, 470, 112, 0], [-6, 476, 112, 0], [-3, 440, 100, 0]], 1, .035, 22, 10);
    loft(earth, P.shadow, [[-196, 316, 99], [-150, 372, 106], [-120, 402, 109], [-104, 414, 108]], 1, .04, 8, 10);
    loft(earth, P.scrap, [[-60, 452, 114], [-38, 470, 117], [-24, 474, 116]], 1, .03, 4, 10);
    // Its mouth, tipped a little our way: the far lip stands up behind her, and one looks down into the round of it, bench
    // under bench to the water at the bottom.
    const mouth = new T.Group(); mouth.position.set(0, 100, -64); mouth.rotation.x = .92; earth.add(mouth);
    const dish = new T.Group(); dish.scale.z = .275; mouth.add(dish);
    turned(dish, 0x7a5638, [[330, -250], [424, -170], [466, -80], [482, -8], [474, 6], [460, 2]], 30);
    ([[460, 2, 0x8a6442], [404, -34, 0x5d4630], [330, -72, 0x7a5638], [244, -108, 0x4c3a2a], [150, -138, 0x382c22]] as const).forEach(([q, h, dye], i, all) => {
      const [q2, h2] = all[i+1] ?? [40, -152]; turned(dish, dye, [[q, h], [q2+22, h2+16], [q2, h2]], 30);
      if (i > 0) cord(mouth, i%2 ? 0xa9845a : 0x8a6442, Array.from({ length: 25 }, (_, a): Pt => { const t = a/24*Math.PI*2; return [q*Math.cos(t), h+4, q*.275*Math.sin(t)]; }), 3.4, false);
    });
    egg(mouth, 0x6f8f98, 6, -132, 2, 138, 5, 37); egg(mouth, 0xa8c4c6, -34, -127, -8, 48, 3, 9);
    // What the road ran on, and one of its lamps, still in the far side of it.
    for (const a of [-26, 26]) rod(mouth, P.rubbed, [230+a, -10, -96], [150+a*.8, -108, -34], 6); for (let i = 0; i<4; i++) box(mouth, P.bark, 214-i*18, -24-i*22, -88+i*13, 90, 8, 12);
    // The storm drain of the same road, cut off short, with its iron flap still shut.
    const drain = k.pin(.292, .465, 2.99); rod(drain, P.stone, [14, -4, -150], [0, 0, -8], 96, 96); rod(drain, P.pewter, [0, 0, -10], [0, 0, 4], 98, 98);
    const flap = new T.Group(); flap.rotation.x = Math.PI/2; drain.add(flap); turned(flap, P.iron, [[86, 0], [86, 9], [80, 12], [0, 12]], 30);
    for (const s of [-1, 1]) { box(drain, P.shadow, s*34, 84, 14, 20, 34, 12, 3); rod(drain, P.rubbed, [s*34-14, 98, 18], [s*34+14, 98, 18], 6); }
    const post = new T.Group(); post.position.set(-232, 128, -120); post.rotation.z = .34; earth.add(post); rod(post, P.iron, [0, -40, 0], [0, 150, 0], 7, 5); rod(post, P.iron, [0, 148, 0], [40, 166, 0], 4); loft(post, P.shadow, [[146, 20, 20], [160, 8, 8]], 1, 0, 0, 8).position.x = 44;
    for (let i = 0; i<34; i++) { const t = i/34*Math.PI*2, s = Math.sin(t); if (s>.55 && Math.cos(t)>-.75 && Math.cos(t)<.62) continue; egg(mouth, i%3 ? 0x7a5638 : 0x5d4630, 474*Math.cos(t), 4+r()*8, 131*s, 28+r()*20, 17+r()*13, 20, 0); }
    // Its rim before us: thrown up in lumps, pressed flat where she goes.
    for (let i = 0; i<30; i++) { const a = -470+i*32; if (Math.abs(a)>380 || a>-330 && a<270) continue; egg(earth, i%2 ? 0x7a5638 : 0x5d4630, a, -4+r()*12, r()*30-10, 30+r()*16, 17+r()*12, 30, (r()-.5)*.6); }
    // Roots, a drain cut through with what was in it still coming out, rails, boots, a door.
    for (let i = 0; i<13; i++) { const a = -300+i*48+r()*20, b = -150-190*(1-(a/360)**2)*(.4+r()*.6); cord(earth, P.bark, [[a, b, 74], [a+(r()-.5)*36, b-36-r()*26, 82], [a+(r()-.5)*60, b-80-r()*70, 76]], 3.4+r()*2); }
    rod(earth, P.iron, [96, -128, 70], [188, -150, 132], 34, 34); ring(earth, P.rubbed, 190, -150, 134, 34, 7).rotation.set(.2, 1.1, 0); rod(earth, P.fissure, [186, -150, 130], [192, -151, 135], 29);
    for (const [a, b, c, d] of [[-250, -92, -372, -132], [-214, -108, -352, -168]] as const) rod(earth, P.rubbed, [a, b, 80], [c, d, 128], 8);
    for (let i = 0; i<3; i++) box(earth, P.bark, -276-i*32, -112-i*15, 100+i*8, 16, 86, 10, 0, .5);
    for (const [a, b, t] of [[-84, -238, .5], [-52, -252, .9], [262, -98, -1.9]] as const) { const boot = new T.Group(); boot.position.set(a, b, 92); boot.rotation.z = t; earth.add(boot); box(boot, P.boot, 0, 14, 0, 22, 46, 20, 9); box(boot, P.boot, 13, -12, 0, 46, 16, 22, 9); box(boot, P.tomb, 13, -21, 0, 48, 5, 23); }
    loft(earth, P.fern, [[-196, 36, 30], [-186, 34, 28], [-166, 22, 19], [-160, 4, 4]], 1, 0, 0, 10).position.set(-160, 26, 82);
    plate(earth, P.lip, [[-28, 0], [-24, 104], [20, 100], [26, 4]], 0, 8, 0).position.set(20, -196, 100); egg(earth, P.brass, 34, -148, 111, 4);

    // Where she rides it is boards, laid for the barrows.
    box(deck, P.hide, (x(.062)+x(.292))/2, top-9, -26, x(.292)-x(.062), 18, 58); box(deck, P.rubbed, (x(.062)+x(.292))/2, top-2, -5, x(.292)-x(.062), 4, 24);
    for (const u of [.09, .132, .2, .25]) { box(deck, P.deep, x(u), top-9, 4, 3, 19, 3); egg(deck, P.nickel, x(u)-8, top-8, 5, 2.4); }
    // And one more from the rim to the ground, for getting off.
    const from: Pt = [x(.29), top-2, 0], to: Pt = [x(.436), walk, 0], long = Math.hypot(to[0]-from[0], to[1]-from[1]), turn = Math.atan2(to[1]-from[1], to[0]-from[0]);
    box(deck, P.hide, (from[0]+to[0])/2, (from[1]+to[1])/2-8, -24, long+10, 14, 56, 0, turn); box(deck, P.rubbed, (from[0]+to[0])/2, (from[1]+to[1])/2-2, -4, long+6, 4, 22, 0, turn);
    for (let i = 1; i<9; i++) box(deck, P.bark, from[0]+(to[0]-from[0])*i/9, from[1]+(to[1]-from[1])*i/9+1, 5, 9, 9, 6, 0, turn);

    // ---- four chains to one hook, and the hook on a beam that goes off over their heads ----
    const rig = k.pin(.178, .02, 2.6), links: T.Group[] = [];
    for (const [a, b, z] of [[-430, -530, 40], [430, -530, 40], [-286, -418, -100], [286, -418, -100]] as const) {
      const at = new T.Group(); rig.add(at); at.position.set(a, b, z); const up = Math.hypot(a*.86, b+60); at.rotation.z = Math.atan2(a*.86, -(b+60));
      const run = k.part(at); chain(run, 0, 0, 0, Math.ceil(up/28)+1, 13.4); links.push(run);
      const eye = ring(rig, P.iron, a, b-8, z, 22, 8); eye.rotation.y = .5; box(rig, P.iron, a, b-34, z, 42, 26, 20);
    }
    loft(rig, P.iron, [[-86, 44, 26], [-62, 62, 34], [-10, 62, 34], [14, 40, 26]], .8, 0, 0, 10); for (const s of [-1, 1]) rod(rig, P.rubbed, [s*26, -36, 36], [s*26, -36, 44], 18);
    const beam = k.pin(.25, -.012, 2.2); box(beam, P.iron, 60, 14, 0, 1500, 22, 70); box(beam, P.shadow, 60, -12, 0, 1500, 44, 16); box(beam, P.iron, 60, -36, 0, 1500, 10, 70); for (let i = 0; i<16; i++) box(beam, P.rubbed, -640+i*92, -12, 10, 8, 42, 14);

    // ---- the crane's leg between her and them: lattice, a winding drum, and the weight that comes down as it goes up ----
    const leg = k.pin(.452, .745, 2.05) as Group, H = 790;
    for (const s of [-1, 1]) for (const z of [-34, 34]) box(leg, P.iron, s*42, H/2, z, 12, H, 12);
    for (let i = 0; i<9; i++) { const a = 30+i*84; rod(leg, P.steel, [-42, a, 36], [42, a+84, 36], 4); rod(leg, P.shadow, [42, a, -34], [-42, a+84, -34], 4); box(leg, P.iron, 0, a, 36, 90, 7, 7); }
    box(leg, P.shadow, 0, 0, 0, 190, 34, 130); for (const s of [-1, 1]) box(leg, P.sulphur, s*64, 22, 60, 34, 12, 8);
    const drum = k.part(leg, -4, 88, 76); drum.rotation.x = 0; const roll = loft(drum, P.scrap, [[-46, 40, 40], [-40, 40, 40], [-38, 27, 27], [38, 27, 27], [40, 40, 40], [46, 40, 40]], 1, 0, 0, 10); roll.rotation.z = Math.PI/2; rod(drum, P.iron, [54, 0, 0], [54, 46, 0], 5); rod(drum, P.bark, [54, 46, 0], [86, 46, 0], 6); for (let i = 0; i<4; i++) box(drum, P.rubbed, 47, 0, 0, 4, 76, 7).rotation.x = i*Math.PI/4;
    const weight = k.part(leg, 98, 470, 40) as Group; box(weight, P.stone, 0, 0, 0, 92, 128, 76, 10); box(weight, P.iron, 0, 40, 0, 98, 10, 82); box(weight, P.iron, 0, -40, 0, 98, 10, 82); words(weight, P.linen, '40T', 0, 0, 42, 34, r, .18); rod(weight, P.iron, [0, 64, 0], [0, 460, 0], 5);

    // ---- the hole it came out of, and the works lamp down there ----
    const pit = k.pin(.18, .93, 2.2); for (let i = 0; i<15; i++) { const a = Math.PI*i/14; egg(pit, i%2 ? P.clay : P.shadow, Math.cos(a)*560, 40+Math.sin(a)*46, -Math.sin(a)*90, 74, 34+r()*22, 40, (r()-.5)*.4); }
    const up = sheet(k.pin(.18, .56, 1.9), 1500, 1040, [0, 0, 0], clock, true, `
      float from=1.+.16*push; vec2 u=vec2(q.x*1.44,st.y); float haze=.72+.55*puff(vec2(u.x*1.2,u.y*.9-time*.02));
      float one=1.-smoothstep(.0,.05+u.y*.2,abs(u.x+.1+u.y*.52)), two=1.-smoothstep(.0,.05+u.y*.24,abs(u.x-.16-u.y*.36));
      c=vec3(.7,.86,.86); a=(one*.8+two*.95)*haze*(1.-u.y*.82)*from+.8*from*exp(-length(vec2(u.x*1.5,u.y*2.6))*2.5);`);
    up.renderOrder = 1;

    // ---- the ground the Attendants have swept, with a runner on it ----
    k.ground(.43, 1.06, floor, P.shadow, P.pewter);
    box(deck, 0x6d2a30, (x(.47)+x(1.06))/2, walk-9, 3, x(1.06)-x(.47), 13, 8); for (let u = .48; u<1.05; u += .047) box(deck, P.brass, x(u), walk-9, 8, 5, 14, 3);
    for (const p of k.perches) {
      // A plinth, waiting for something else of his.
      const h = y(p.y)-walk; box(deck, P.stone, x(p.x), walk+h/2-3, -16, 344, h-6, 26); box(deck, P.pewter, x(p.x), y(p.y)-4, -13, 366, 8, 30); box(deck, P.stone, x(p.x), walk+6, -13, 366, 12, 30); box(deck, P.brass, x(p.x), walk+h*.5, -1, 60, 14, 3);
    }
    const men = k.id === 'crater-ring' ? ringed(k, clock) : [];
    // Stanchions with a rope, and two crates for the parts that came off, both labelled.
    const show = k.back(.9);
    if (k.id !== 'crater-ring') for (let i = 0; i<6; i++) { const a = 60+i*200; loft(show, P.rubbed, [[-196, 24, 24], [-190, 22, 22], [-186, 5, 5], [-84, 5, 5], [-80, 10, 10], [-70, 5, 5]], 1, 0, 0, 8).position.set(a, 0, 0); if (i<5) cord(show, 0x6d2a30, [[a, -90, 0], [a+66, -124, 0], [a+134, -124, 0], [a+200, -90, 0]], 6); }
    if (k.id !== 'crater-ring') for (const [u, w, h, z, t, text] of [[.735, 300, 190, .2, 0, 'MUD'], [.975, 260, 330, 1.9, -.05, 'SKY']] as const) {
      const g = k.pin(u, .72, z) as Group; const c = new T.Group(); c.rotation.set(0, u>.9 ? .3 : -.12, t); g.add(c);
      box(c, P.shadow, 0, h/2-20, 0, w-16, h-10, 180); for (let i = 0; i<5; i++) box(c, P.bark, 0, -10+i*(h-20)/4, 94, w, h/6.4, 9, 0, (r()-.5)*.015);
      for (const s of [-1, 1]) box(c, P.hide, s*(w/2-14), h/2-20, 101, 26, h, 8); rod(c, P.hide, [-w/2+20, -10, 104], [w/2-20, h-40, 104], 9);
      const l = leaned(c as unknown as Group, 0, h*.5, 112, .3); box(l, P.linen, 0, 0, 0, 116, 60, 3); words(l, P.deep, text, -14, 0, 3, 36, r, .18); plate(l, P.deep, [[34, 4], [50, 4], [50, 22], [40, 14]], 2, 2, 0);
    }

    // ---- the mud that comes off it as it goes ----
    const crumbs = Array.from({ length: 12 }, () => { const g = k.part(earth, -330+r()*640, -190-r()*110, 90+r()*30), s = 9+r()*17; egg(g, r()<.5 ? P.clay : P.shadow, 0, 0, 0, s*1.3, s, s, r()*3); return { g, y: g.position.y, late: r()*.55 }; });
    const drip = k.part(earth, 190, -186, 134); for (let i = 0; i<5; i++) egg(drip, P.edge, r()*6, -i*52-r()*20, 0, 2.6, 9+r()*7, 2.6);
    let far = 0;
    const pose = (): void => { links.forEach((g) => { g.position.y = -(far*4)%1*28*2.02; }); drum.rotation.x = far*15; weight.position.y = 470-far*300; push(up, 1+far*.8); };
    pose();
    return {
      play: { chains: (t) => { far = t; pose(); crumbs.forEach(({ g, y: at, late }) => { const s = Math.max(0, (t*3)%1*1.5-late), on = t>0 && t<1 && s>0; g.visible = on || t === 0; g.position.y = at-(on ? 900*s*s : 0); }); } },
      idle(time) { clock.value = time; men.forEach((g, i) => { g.position.y = 5*Math.abs(Math.sin(time*(1.7+.23*i)+i*1.9)); }); drip.position.y = -186-(time === 0 ? 0 : (time*90)%52); },
    };
  },
};
export default set;
