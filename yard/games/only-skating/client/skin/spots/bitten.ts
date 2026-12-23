// The Teeming eat concrete. A stair that went up to somewhere is what is left: seven steps of a flight with its top bitten
// off, its steel sticking out like bones, and the landing she rides gnawed along its front. They come up out of
// three holes in the floor. Later (`bitten-more`) the flight is gone but for six steps, and somebody has bought those.

import { box, cord, egg, loft, plate, ring, rod, type Pt, type XY } from '../materials.ts';
import { P } from '../palette.ts';
import type { Move, SpotSet } from '../spot.ts';
import { bank, bitten, halo, type Clock, type Group } from '../front-parts.ts';

/** Reinforcing steel out of a broken face. */
function bones(p: Group, from: readonly Pt[], along: XY, r: () => number, long = 60): void {
  for (const [a, b, c] of from) {
    const l = long*(.6+r()*.8), bend = (r()-.5)*.9;
    cord(p, r()<.5 ? P.scrap : P.bronze, [[a-along[0]*20, b-along[1]*20, c], [a+along[0]*l*.5, b+along[1]*l*.5, c], [a+along[0]*l-along[1]*l*bend*.6, b+along[1]*l+along[0]*l*bend*.6, c+4]], 4, false);
  }
}

const set: SpotSet = {
  ground: 'street',
  skyline: { at: [-190, -36], without: ['future:tracked-battery', 'future:searchlight', 'future:drop-ship'] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, more = k.id === 'bitten-more', clock: Clock = { value: 0 }, top = y(hero.y), walk = y(floor);

    // ---- the landing: thick concrete, bitten along its front, and the four steps down from it ----
    const steps = 5, edge = .27, tread = (.43-edge)/steps, rise = (top-walk)/steps;
    box(deck, P.stone, (x(-.06)+x(edge))/2, top-30, -14, x(edge)-x(-.06), 60, 28); box(deck, P.pewter, (x(-.06)+x(edge))/2, top-3.5, -10, x(edge)-x(-.06), 7, 26);
    for (let i = 1; i<steps; i++) {
      const u = edge+(i-.5)*tread, h = top-i*rise;
      box(deck, P.stone, x(u), (h+walk-70)/2, -16, x(tread)-x(0)+1, h-walk+70, 28); box(deck, P.pewter, x(u)+2, h-3, -12, x(tread)-x(0)+3, 6, 26);
    }
    // Under it, the hollow they have made: two arches of teeth, and what still holds it up.
    const under = k.pin(.165, hero.y, 3.17), bite = (cx: number, w: number): XY[] => bitten(cx, -208, w, Math.PI, 0, 8, .1);
    plate(under, P.war, [[-560, -4], [310, -4], [310, -230], [214, -230], ...bite(88, 122).reverse(), [-40, -230], ...bite(-176, 128).reverse(), [-310, -230], [-560, -230]], -24, 22, 0);
    for (const [cx, w] of [[88, 122], [-176, 128]] as const) bones(under as Group, [[cx-w*.6, -208+w*.62, -10], [cx-w*.1, -204+w*.86, -10], [cx+w*.5, -208+w*.72, -10]], [.1, -1], r, 46);
    box(deck, P.deep, x(.14), walk-10, -70, 760, 200, 10);
    k.ground(-.06, .43, floor+.062, P.shadow, P.scrap, 60);

    // ---- the floor over the holes ----
    k.ground(.42, 1.06, floor, P.shadow, P.pewter);
    for (let u = .436; u<1.05; u += .052) { box(deck, P.deep, x(u), walk-22, 1, 4, 44, 3); box(deck, P.stone, x(u)+50, walk-21, 0, 84+r()*12, 30, 6); }
    for (const p of k.perches) {
      // A slab somebody has not finished: its ends are teeth.
      const h = y(p.y)-walk;
      box(deck, P.stone, x(p.x), walk+h/2-2, -16, 330, h-4, 26); box(deck, P.pewter, x(p.x), y(p.y)-4, -14, 372, 8, 28);
      for (const s of [-1, 1]) for (let i = 0; i<3; i++) box(deck, P.stone, x(p.x)+s*(172+i*5-(i === 1 ? 12 : 0)), walk+h*(.2+i*.28), -16, 24, h*.24, 24);
    }

    // ---- the flight that went on up from her landing: seven steps of it, bitten through at the top and tried in the middle ----
    const run = 76, up = 52, thick = 178, S = .6;
    if (!more) {
      const flight = k.pin(.268, hero.y+.012, 1.5), saw = (from: number, to: number): XY[] => { const pts: XY[] = []; for (let i = from; i<to; i++) pts.push([i*run, (i+1)*up], [(i+1)*run, (i+1)*up]); return pts; };
      const n = 7, end: XY = [n*run+84, n*up-34], small: XY = [3.6*run, 3.6*up+34], W = 148, w = 78;
      const last = bitten(end[0], end[1], W, S+Math.PI-1.16, S+Math.PI+1.2, 6, .24), tried = bitten(small[0], small[1], w, S+Math.PI-.02, S+2*Math.PI-.1, 5, .26);
      plate(flight, P.war, [[-40, up], ...saw(0, 2), [2*run, 3*up], ...tried, [5*run, 5.4*up], ...saw(5, n-1), ...last, [-thick*.1, -thick*1.1], [-120, -thick*1.1]], -60, 180, 4);
      for (const arc of [last, tried]) cord(flight, P.linen, arc.map(([a, b]): Pt => [a, b, 124]), 5, false);
      for (const i of [0, 1, 5]) box(flight, P.pewter, i*run+run/2, (i+1)*up-4, 128, run, 8, 12);
      bones(flight, [0, 1, 2, 3, 4].map((i): Pt => { const a = S+Math.PI-.8+i*.42; return [end[0]+Math.cos(a)*W*1.12, end[1]+Math.sin(a)*W*1.12, 100-i*28]; }), [1, .1], r, 92);
      bones(flight, [0, 1, 2].map((i): Pt => { const a = S+Math.PI+.7+i*.6; return [small[0]+Math.cos(a)*w*1.12, small[1]+Math.sin(a)*w*1.12, 90-i*50]; }), [-.1, 1], r, 56);
      for (const pts of [[[small[0]+30, small[1]-w-16], [small[0]+58, small[1]-w-60], [small[0]+40, small[1]-w-96]], [[end[0]-W-20, end[1]-30], [end[0]-W-74, end[1]-40], [end[0]-W-96, end[1]-84]]] as XY[][]) cord(flight, P.deep, pts.map(([a, b]): Pt => [a, b, 126]), 4, false);
      // The handrail goes where the steps go, and stops where they stop.
      for (const i of [0, 1, 2, 5]) rod(flight, P.iron, [i*run+run/2, (i+1)*up, 110], [i*run+run/2, (i+1)*up+118, 110], 5);
      cord(flight, P.scrap, [[-60, up+66, 110], [run/2, up+118, 110], [2.5*run, 3*up+118, 110], [3.3*run, 3.5*up+126, 114], [3.7*run, 3.4*up+110, 122], [3.8*run, 3*up+70, 130]], 8, false);
      cord(flight, P.scrap, [[4.9*run, 5.4*up+112, 110], [5.5*run, 6*up+118, 110], [6.3*run, 6.7*up+124, 112], [6.9*run, 6.9*up+96, 118]], 8, false);
      // What it dropped.
      for (let i = 0; i<16; i++) { const c = 18+r()*38; box(k.pin(.33+r()*.13, floor-.016, 1.6), i%3 ? P.stone : P.war, 0, c*.3, 0, c, c*.7, c, 0, r()); }
    }

    // ---- the floor above, what there is of it ----
    const over = k.pin(-.01, .2, 1.3), gone = bitten(330, 40, 118, Math.PI*.62, Math.PI*1.46, 5, .24);
    plate(over, P.war, [[-240, 130], [200, 130], ...gone, [230, -40], [60, -64], [-240, -64]], -120, 230, 4); cord(over, P.linen, gone.map(([a, b]): Pt => [a, b, 112]), 5, false);
    bones(over, [[226, 90, 60], [212, 44, 90], [222, 0, 20]], [1, -.2], r, 84);
    box(over, P.stone, -20, -330, -40, 96, 560, 130); box(over, P.shadow, -20, -90, 30, 128, 40, 40);

    // ---- six steps with a rope round them, each on its own: what goes when they eat is one whole step ----
    const kept = Array.from({ length: 6 }, (_, i) => {
      const g = k.part(k.pin(.402, .678, 1.6), 172-i*62, 0, 0); g.visible = more;
      if (!more) return g;
      const h = (i+1)*47;
      box(g, P.war, 0, h/2, 0, 61, h, 250); box(g, P.edge, 0, h-4, 6, 63, 9, 252);
      if (i%2 === 0) for (const [a, b] of [[-14, .3], [12, .62]] as const) if (h*b>30) plate(g, P.deep, bitten(a, h*b, 15, 0, Math.PI*2, 6, .2), 125, 3, 0);
      if (i === 5) bones(g as Group, [[-30, h*.8, 60], [-30, h*.5, -10], [-30, h*.35, 90]], [-1, .1], r, 60);
      return g;
    });
    if (more) {
      const show = k.pin(.402, .678, 1.6), posts: readonly XY[] = [[-214, 190], [246, 190], [262, -140], [-226, -140]];
      for (const [a, c] of posts) { loft(show, P.brass, [[-6, 34, 34], [2, 32, 32], [8, 7, 7], [172, 7, 7], [178, 13, 13], [190, 8, 8], [196, 0, 0]], 1, 0, 0, 10).position.set(a, 0, c); }
      posts.slice(0, 3).forEach(([a, c], i) => { const [b, d] = posts[(i+1)%4]!; cord(show, P.lip, [[a, 166, c], [a+(b-a)*.25, 122, c+(d-c)*.25], [(a+b)/2, 104, (c+d)/2], [a+(b-a)*.75, 122, c+(d-c)*.75], [b, 166, d]], 6); });
      box(show, P.shadow, 10, -60, 10, 560, 100, 440); box(show, P.rubbed, 10, -7, 10, 580, 14, 460); box(show, P.rubbed, 10, -52, 234, 540, 4, 6); box(show, P.vellum, 150, -32, 238, 92, 26, 4);
      for (let i = 0; i<4; i++) box(show, P.tomb, 150, -24-i*5, 241, 66-i*9, 2, 2);
      // The lamp over it, on an arm from the only wall they left him.
      rod(show, P.iron, [-292, -60, -190], [-292, 520, -190], 11); rod(show, P.iron, [-296, 510, -190], [34, 530, 60], 8); loft(show, P.tomb, [[470, 54, 54], [506, 30, 30], [524, 10, 10]], 1, 0, 0, 10).position.set(40, 0, 60);
      egg(show, P.wick, 40, 470, 60, 26, 12, 26); halo(show, 330, [30, 330, 80], '.52,.5,.25', clock, .5);
    }

    // ---- what stood round it: a lamp post with its head off and its side out, a wall gone to lace ----
    const post = k.pin(.977, .75, 2.45), eaten = bitten(20, 300, 78, Math.PI*.64, Math.PI*1.36, 5, .2);
    plate(post, P.tomb, [[-46, -20], [-40, 220], ...eaten.map(([a, b]): XY => [-a-8, b]).reverse(), [-34, 470], [-60, 520], [30, 640], [66, 560], [40, 380], [52, -20]], -40, 70, 4);
    bones(post, [[-20, 520, 0], [10, 560, 10], [40, 540, -8]], [-.3, 1], r, 90);
    const lace = k.back(.2), holes: readonly (readonly [number, number, number])[] = [[150, 60, 44], [262, 20, 36], [400, 72, 52], [560, 26, 40], [720, 64, 46], [890, 24, 40]];
    let at = 60;
    for (const [a, b, w] of holes) {
      plate(lace, P.shadow, [[at, -250], [at, 40+r()*70], [a-w*.7, 66+r()*40], ...bitten(a, b, w, Math.PI*.78, Math.PI*2.22, 7, .16), [a+w*.9, 50+r()*50], [a+w+26, -250]], -30, 50, 0);
      at = a+w+18;
    }

    // ---- the three holes they come out of; one she lands on goes in ----
    const mouths = (more ? [.7, .888] : [.522, .706, .889]).map((u) => {
      const at = { x: u, y: floor-.008 }, pin = k.pin(at.x, at.y, 2.6);
      const dark = k.part(pin), lips = Array.from({ length: 6 }, (_, i) => {
        const a = Math.PI*(.02+i*.192), g = k.part(pin, Math.cos(a)*172, Math.sin(a)*20, -40*Math.sin(a)), h = 74+72*Math.sin(a)+r()*44;
        plate(g, i%2 ? P.stone : P.war, [[-46, -12], [-40, h*.7], [-12, h], [22, h*.82], [40, h*.4], [48, -12]], -14, 26, 2); g.rotation.z = -(2.5-i)*.27;
        return { g, lean: -(2.5-i)*.27, x: g.position.x, y: g.position.y };
      });
      loft(dark, P.deep, [[-14, 176, 34], [40, 164, 30], [84, 120, 24]], 1, .05, 0, 10); egg(dark, P.fissure, 0, 54, 24, 128, 50, 14);
      const rubble = k.part(pin); for (let i = 0; i<9; i++) { const w = 34+r()*38; box(rubble, i%2 ? P.stone : P.scrap, -150+i*37, w*.2, 8+r()*16, w, w*.6, 30, 0, r()*2); }
      rubble.visible = false;
      return { at, pin, dark, lips, rubble };
    });
    const cave = (i: number, t: number): void => {
      const m = mouths[i]!, s = Math.min(1, t*1.6), drop = s*s;
      m.lips.forEach(({ g, lean, x: a, y: b }, j) => { g.position.set(a*(1-.55*drop), b-38*drop, 0); g.rotation.z = lean*(1-drop)+(j%2 ? 1.2 : -1.1)*drop; });
      m.dark.scale.y = Math.max(.02, 1-drop); m.rubble.visible = t>.35; m.rubble.position.y = -26*(1-Math.min(1, t*1.2));
    };
    const holesPlay: Move = (t, where) => {
      // One she has named goes in where he stands; else they go one after another, from the left.
      if (where !== undefined) { cave(mouths.reduce((best, m, i) => (Math.abs(m.at.x-where.x)<Math.abs(mouths[best]!.at.x-where.x) ? i : best), 0), t); return; }
      mouths.forEach((_, i) => cave(i, Math.min(1, Math.max(0, t*mouths.length-i))));
    };
    holesPlay(0);

    bank(k.back(.5), 2700, 170, [0, -200, 0], clock, '.24,.31,.2', .5);
    ring(deck, P.scrap, x(.05), top-36, 2, 9, 2);
    return {
      play: more ? {
        steps: (t) => kept.forEach((g, i) => { const s = Math.min(1, Math.max(0, t*6-i)); g.visible = s<1; g.scale.set(1, Math.max(.02, 1-s*s), 1); g.rotation.z = -.12*Math.sin(s*Math.PI); }),
      } : { holes: holesPlay },
      idle(time) { clock.value = time; },
    };
  },
};
export default set;
