// The Floating Man: a tank with its gun pointed straight up, and over the muzzle a man who paid never to touch the ground
// again. She rides the barrel of the next gun along, which fell. Later (`gun-embers`) both have burnt, his harness hangs
// empty, and what is left of the game they played there is the three letters cut in the barrel.

import * as T from 'three';
import { box, cord, egg, loft, plate, ring, rod, type Pt } from '../materials.ts';
import { P } from '../palette.ts';
import type { SpotSet } from '../spot.ts';
import { bags, bank, flames, halo, push, sheet, words, type Clock, type Group, type Sheet } from '../front-parts.ts';

const SKIN = 0xb9b3a6;

/** One of the Bought, on his back in the air: a long coat hanging off him, his arms let go, very long fingers. */
function floater(p: Group): void {
  const coat = 0x8f9bb4, lay = new T.Group(); lay.rotation.z = Math.PI/2; p.add(lay);
  // From his collar to his knees, along the air.
  loft(lay, coat, [[-96, 34, 24, -10], [-60, 44, 33, -6], [-10, 38, 30], [40, 43, 32], [70, 39, 27], [88, 20, 18]], .9, .05, 6, 10);
  for (let i = 0; i<9; i++) { const a = -92+i*21, l = 50+r2(i)*62; plate(p, i%2 ? coat : 0x6d7892, [[a-13, 6], [a+13, 6], [a+17, -l*.5], [a+8, -l], [a-3, -l*.82], [a-14, -l*.94], [a-16, -l*.4]], (i%3)*17-20, 3, 0); }
  ring(p, P.rubber, -92, 0, 0, 21, 8).rotation.y = Math.PI/2;
  // His head back, his mouth a little open, his hat staying on by itself.
  egg(p, SKIN, -124, 8, 0, 27, 24, 21, .2); egg(p, P.deep, -132, 26, 13, 4, 2.6, 3); egg(p, P.deep, -118, 29, 13, 4, 2.4, 3); plate(p, SKIN, [[-128, 28], [-122, 44], [-116, 30]], 2, 7, 0); box(p, P.lip, -110, 27, 12, 6, 3, 6);
  loft(lay, P.tomb, [[126, 29, 25], [134, 31, 27], [138, 21, 19], [168, 17, 16], [172, 10, 10]], 1, 0, 0, 10);
  // Arms straight down, hands open: she has only to reach up.
  for (const [a, z, l] of [[-62, 26, 118], [-46, -24, 102]] as const) {
    cord(p, coat, [[a, 2, z], [a-8, -44, z+8], [a+4, -l+14, z+4]], 11, false); rod(p, P.linen, [a+3, -l+18, z+4], [a+4, -l+6, z+4], 12);
    egg(p, SKIN, a+4, -l-4, z+4, 8, 13, 6); for (let i = 0; i<4; i++) cord(p, SKIN, [[a-3+i*5, -l-10, z+5], [a-7+i*8, -l-34-i%2*7, z+8], [a-6+i*8.4, -l-62-i%2*10, z+5]], 2.3, false);
  }
  // Knees over nothing, shoes that have never been anywhere.
  for (const z of [16, -14]) { cord(p, 0x2f3747, [[88, 2, z], [150, 14, z], [178, -44, z]], 13, false); box(p, P.silk, 184, -58, z, 44, 15, 19, 9, -.7); }
  // What he is held up by, or held down by: a strap round him and a line to the gun.
  ring(p, P.ochre, 14, 0, 0, 43, 6).rotation.y = Math.PI/2; ring(p, P.nickel, 14, -44, 0, 9, 3);
}
const r2 = (i: number): number => Math.abs(Math.sin(i*12.9898)*43758.5)%1;

const set: SpotSet = {
  ground: 'street',
  skyline: { at: [330, -26], without: ['future:tracked-battery', 'future:searchlight', 'future:drop-ship'] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, burnt = k.id === 'gun-embers', clock: Clock = { value: 0 }, top = y(hero.y), walk = y(floor);
    const iron = burnt ? P.tomb : P.iron, steel = burnt ? P.shadow : P.steel, worn = burnt ? P.rubbed : P.edge;

    // ---- the fallen barrel: she rides along it to the muzzle ----
    const R = 31, mid = top-R;
    rod(deck, steel, [x(-.06), mid, 0], [x(.37), mid, 0], R, R); cord(deck, worn, [[x(-.06), top-2, 9], [x(.352), top-2, 9]], 3.4, false);
    for (const [a, b, w] of [[-.06, .052, 5], [.232, .285, 4]] as const) { rod(deck, iron, [x(a), mid-w, 0], [x(b), mid-w, 0], R+w); for (const u of [a+.004, b-.004]) rod(deck, P.rubbed, [x(u)-3, mid-w, 0], [x(u)+3, mid-w, 0], R+w+1.5); }
    // The muzzle brake, its slots, and the bore.
    rod(deck, iron, [x(.352), mid-5, 0], [x(.402), mid-5, 0], R+6); for (const u of [.364, .378, .391]) box(deck, P.deep, x(u), mid-5, 33, 13, 42, 7); rod(deck, P.rubbed, [x(.4), mid-5, 0], [x(.404), mid-5, 0], R+8);
    // Sleepers under it, crossed and spiked.
    for (const u of [.03, .2, .335]) for (const s of [-1, 1]) box(deck, burnt ? P.tomb : P.bark, x(u)+s*8, (mid+walk)/2-46, -26, 26, mid-walk+92, 22, 0, s*.34);
    // Down off it: sandbags, and a hatch cover laid on them.
    const pile = k.pin(.409, floor, 2.96) as Group; bags(pile, -100, 44, -42, 0, 3, r, 70);
    box(deck, steel, x(.418), (mid+walk)/2-12, -14, 92, 11, 40, 0, -.62); box(deck, worn, x(.418), (mid+walk)/2-6, 0, 88, 3, 12, 0, -.62);
    k.ground(-.06, .43, floor+.068, P.shadow, P.scrap, 60);

    // ---- the ground they stand on: a track shed off the tank, its links flat in the mud ----
    k.ground(.425, 1.06, floor, P.shadow, burnt ? P.tomb : P.rubbed);
    for (let u = .434; u<1.05; u += .0233) { box(deck, burnt ? P.tomb : P.scrap, x(u), walk-12, 4, 40, 19, 12, 9); box(deck, P.rubbed, x(u), walk-7, 11, 14, 5, 4); rod(deck, P.iron, [x(u)+22, walk-13, 0], [x(u)+22, walk-13, 10], 5); }
    for (const p of k.perches) {
      // A turret's lid, upside down.
      const h = y(p.y)-walk; box(deck, iron, x(p.x), walk+h/2-3, -16, 330, h-6, 26); box(deck, steel, x(p.x), y(p.y)-4, -13, 372, 8, 30); for (let i = -4; i <= 4; i++) box(deck, P.rubbed, x(p.x)+i*40, walk+h*.55, -2, 9, 9, 4);
    }

    // ---- the tank, sunk to its return rollers, and its gun straight up ----
    // Sunk deep, so that there is air between the muzzle and the man.
    const tank = k.pin(.392, burnt ? .75 : .8, 1.6) as Group;
    plate(tank, iron, [[-296, -30], [-318, 26], [-270, 84], [250, 92], [306, 40], [290, -30]], -170, 330, 7);
    plate(tank, steel, [[-270, 82], [-226, 128], [216, 134], [268, 92]], -130, 250, 5);
    for (let i = 0; i<21; i++) { const a = -302+i*30.5, up = i<2 ? 36+i*24 : i>18 ? 84-(i-18)*20 : 88; box(tank, P.scrap, a, up, 150, 25, 13, 46, 0, i<2 ? .7 : i>18 ? -.7 : .01); }
    for (let i = 0; i<6; i++) { rod(tank, P.shadow, [-226+i*90, 8, 160], [-226+i*90, 8, 178], 42, 42); rod(tank, P.rubbed, [-226+i*90, 8, 178], [-226+i*90, 8, 182], 26, 22); egg(tank, P.nickel, -226+i*90, 8, 183, 7); }
    plate(tank, iron, [[-140, 128], [-116, 214], [-52, 240], [62, 240], [120, 206], [148, 132]], -96, 200, 8);
    for (const [a, b] of [[-98, 186], [98, 178]] as const) { box(tank, steel, a, b, 108, 44, 60, 14); for (const s of [-1, 1]) egg(tank, P.nickel, a+s*14, b+20, 116, 4); }
    if (!burnt) words(tank, P.linen, '9', 4, 184, 107, 58, r, .16);
    rod(tank, iron, [-78, 238, 26], [-78, 252, 26], 36); if (burnt) { box(tank, iron, -110, 290, 20, 10, 74, 66, 0, .4); }
    // The shield round its foot, flat, for whoever stood behind it.
    box(tank, steel, 14, 296, 84, 164, 126, 10, 6, burnt ? -.03 : .02); for (const s of [-1, 1]) for (const b of [-51, 51]) egg(tank, P.nickel, 14+s*71, 296+b, 90, 5); box(tank, iron, 14, 296, 50, 60, 120, 60);
    // The gun: sleeve, barrel, and the brake at the top of it.
    const gun = k.part(tank, 14, 236, 20) as Group, B = burnt ? 46 : 34, tall = burnt ? 420 : 196;
    loft(gun, P.shadow, [[-14, 76, 70], [18, 72, 66], [44, 56, 54]], .8, 0, 0, 10);
    rod(gun, burnt ? P.shadow : steel, [0, 20, 0], [0, tall, 0], B, B*.86, 12); const sleeve = burnt ? 128 : 88; rod(gun, iron, [0, 40, 0], [0, sleeve, 0], B+10, B+9); for (const a of [44, sleeve-6, tall*.62]) rod(gun, P.rubbed, [0, a, 0], [0, a+7, 0], B+13-(a>200 ? 9 : 0));
    if (!burnt) { rod(gun, iron, [0, tall-54, 0], [0, tall, 0], 45); for (const a of [-42, -26]) box(gun, P.deep, 0, tall+a, 40, 54, 8, 12); rod(gun, P.rubbed, [0, tall-2, 0], [0, tall+3, 0], 46); }
    else {
      // It went off once more with something in it: the muzzle has opened like a flower.
      for (let i = 0; i<7; i++) { const a = i*Math.PI*2/7+.3, g = new T.Group(); g.position.set(Math.cos(a)*30, tall-6, Math.sin(a)*30); g.rotation.set(Math.sin(a)*.9, 0, -Math.cos(a)*(.8+r()*.4)); gun.add(g); plate(g, i%2 ? P.tomb : P.scrap, [[-20, -6], [20, -6], [15, 58], [-2, 92+r()*22], [-14, 52]], -4, 8, 0); }
    }
    // The letters. Each takes its turn to burn.
    const letters = burnt ? [...'OWE'].map((letter, i) => {
      const at = 352-i*96, cold = k.part(gun, 0, at, 46), hot = k.part(gun, 0, at, 49) as Group; words(cold, P.wax, letter, 0, 0, 0, 66, () => .5, .2); words(hot, P.wick, letter, 0, 0, 2, 66, () => .5, .2); cold.scale.x = hot.scale.x = 1.5;
      const glow = halo(hot, 84, [0, 0, 4], '.9,.3,.06', clock, .5), lick = flames(hot, 52, 104, [0, 22, 14], clock, .7, i); hot.visible = false;
      return { hot, glow, lick, at };
    }) : [];

    // ---- him ----
    const HIGH = { x: .385, y: .228 }, him = k.pin(HIGH.x, HIGH.y, 1.9) as Group, body = k.part(him) as Group, line = k.part(him);
    const cordTo = (dx: number, dy: number): Pt[] => [[14, -44, 0], [40+dx*.3, -90+dy*.3, 10], [-16+dx*.7, -120+dy*.7, 14], [dx, dy, 0]];
    if (!burnt) { floater(body); cord(line, P.ochre, cordTo(20, -170), 3); }
    else {
      // His harness, let out of: it hangs from what is left of the muzzle.
      const strap = k.part(tank, 66, 236+tall-30, 60); cord(strap, P.ochre, [[-40, 30, 0], [10, 10, 6], [38, -40, 6], [34, -128, 0]], 4, false); const hoop = ring(strap, P.ochre, 32, -170, 0, 40, 6); hoop.rotation.y = .5; hoop.scale.y = 1.2; ring(strap, P.nickel, 34, -126, 0, 9, 3); for (const s of [-1, 1]) cord(strap, P.ochre, [[32+s*16, -204, 6], [32+s*28, -244, 6], [32+s*14, -276-s*10, 4]], 4, false);
      // And one shoe.
      box(tank, P.silk, 226, 146, 90, 44, 16, 19, 9, .1); him.visible = false;
    }

    // ---- a field of the same guns, all of them at the same patch of sky ----
    const field = k.back(-3.4), near = k.back(-.9);
    for (let i = 0; i<13; i++) { const a = -1080+i*182+r()*60, h = 100+r()*60, t = (r()-.5)*.1; box(field, P.shadow, a, -128, 0, 120, 60, 60); box(field, P.shadow, a+8, -88, 0, 60, 30, 40); rod(field, P.shadow, [a+8, -80, 0], [a+8-Math.sin(t)*h, -80+h, 0], 9, 7); rod(field, P.shadow, [a+8-Math.sin(t)*(h-16), -96+h, 0], [a+8-Math.sin(t)*h, -80+h, 0], 13); }
    for (const [a, h] of [[330, 170], [720, 150], [1070, 210]] as const) { plate(near, P.deep, [[a-130, -240], [a-140, -196], [a-110, -168], [a+110, -164], [a+140, -196], [a+130, -240]], -60, 110, 0); box(near, P.deep, a+6, -146, 0, 110, 44, 90); rod(near, P.deep, [a+10, -130, 0], [a+16, -130+h, 0], 15, 12); rod(near, P.deep, [a+15, -152+h, 0], [a+16, -130+h, 0], 19); }

    // ---- the edges: a shell standing on end at one, a stack of them at the other ----
    const shell = (p: Group, a: number, b: number, z: number, s: number): void => { loft(p, burnt ? P.tomb : P.bronze, [[b, s, s], [b+s*4.4, s, s]], 1, 0, 0, 10).position.set(a, 0, z); loft(p, burnt ? P.shadow : P.iron, [[b+s*4.4, s*.96, s*.96], [b+s*5.4, s*.8, s*.8], [b+s*6.6, s*.42, s*.42], [b+s*7.2, 0, 0]], 1, 0, 0, 10).position.set(a, 0, z); ring(p, P.rubbed, a, b+s*.3, z, s*1.02, s*.1, true); ring(p, P.rubbed, a, b+s*4.4, z, s*1.01, s*.08, true); };
    const racks = k.pin(.985, .75, 2.4) as Group; shell(racks, -58, -20, 0, 48); shell(racks, 46, -20, -40, 48); if (!burnt) shell(racks, 128, -20, 20, 48);

    // ---- the hour ----
    const heat: Sheet[] = [];
    if (burnt) {
      heat.push(flames(k.pin(.392, .5, 1.75), 150, 190, [-128, 74, 70], clock, .7, 2)); heat.push(flames(k.pin(.392, .74, 1.95), 560, 110, [0, 30, 160], clock, 3, 5)); heat.push(halo(k.pin(.392, .6, 2.1), 380, [0, 0, 0], '.9,.3,.08', clock, .5));
      for (let u = .02; u<.42; u += .019) if (r()<.6) egg(deck, r()<.4 ? P.wick : 0xe0541d, x(u), walk-58+r()*10, 12, 9+r()*8, 3+r()*2, 5); for (let u = .44; u<1.04; u += .017) if (r()<.4) egg(deck, r()<.3 ? P.wick : 0xc7461a, x(u), walk-24-r()*4, 12, 6+r()*7, 2.4, 4);
    } else { sheet(k.back(-6), 3000, 420, [0, 40, 0], clock, false, 'c=vec3(.30,.42,.62)*(1.+.3*puff(st*vec2(5.,1.2)+time*.004)); a=.5*smoothstep(0.,.3,st.y)*(1.-smoothstep(.3,1.,st.y));').renderOrder = 0; }
    bank(k.back(.2), 2700, 170, [0, -196, 0], clock, burnt ? '.3,.17,.13' : '.27,.38,.56', burnt ? .4 : .55);

    let near_ = 0, phone = false;
    const float = (time: number): void => {
      // On a phone her line covers the top left, so he hangs under it and the gun stands lower for him.
      const n = near_, e = n*n*(3-2*n); k.move(him, { x: HIGH.x-.085*e, y: HIGH.y+(phone ? .1 : 0)+(phone ? .05 : .13)*e });
      body.rotation.z = (time === 0 ? .06 : .06+.05*Math.sin(time*.7)); body.position.y = time === 0 ? 0 : 9*Math.sin(time*.9); line.visible = n<.2; line.position.y = body.position.y*.6;
    };
    float(0);
    // Nobody hangs there any more (docs/yard/only-skating/cast.md): the rope goes up out of the picture by itself.
    him.visible = false;
    return {
      play: burnt ? { letters: (t) => letters.forEach(({ hot, glow, lick }, i) => { const s = Math.min(1, Math.max(0, t*3-i)); hot.visible = s>0; push(glow, s); push(lick, s*.62); }) }
        : { floater: (t) => { near_ = t; float(clock.value); } },
      idle(time) { clock.value = time; if (!burnt) float(time); },
      fit(wide) { phone = wide>3.4; if (!burnt) { gun.scale.y = phone ? .6 : 1; float(clock.value); } },
    };
  },
};
export default set;
