// The longest stair in the city, straight up out of the picture between its houses. The pilgrims climb it, so somebody
// has laid two planks down it for prams; she comes down them. It is met at three hours: in the rain before day with a
// pram left at the foot; at first light, the bell at its head and a handbell on every landing; and at dusk, when the
// Wrights have leaned their worn wheels against it and the pram stands at the top.

import { box, cord, egg, loft, mesh, plate, ring, rod, type Pt, type XY } from '../materials.ts';
import { P } from '../palette.ts';
import { candles, flight, glow, spoked, tinHat } from '../citykit.ts';
import type { Kit, Move, SpotSet } from '../spot.ts';
import * as T from 'three';

type Group = ReturnType<Kit['pin']>;

/** A tall thin house from the street: storeys that lean out over each other, a stepped gable, and hardly a window lit. */
function house(p: Group, w: number, h: number, dye: number, r: () => number, lit = .1): void {
  const storeys = Math.round(h/105);
  for (let i = 0; i<storeys; i++) {
    const at = i*h/storeys, wide = w*(1+i*.035), tall = h/storeys;
    box(p, dye, (r()-.5)*6, at+tall/2, i*5, wide, tall-6, 120, 0, (r()-.5)*.012);
    box(p, P.shadow, 0, at+tall-4, i*5+4, wide+14, 9, 126);
    const n = Math.max(2, Math.round(w/62));
    for (let j = 0; j<n; j++) {
      const x = (j-(n-1)/2)*(wide-30)/n, on = r()<lit;
      box(p, P.deep, x, at+tall*.5, i*5+61, 26, tall*.52, 2); box(p, P.iron, x, at+tall*.23, i*5+64, 34, 4, 9);
      if (on) { box(p, P.wick, x-6, at+tall*.52, i*5+63, 7, tall*.38, 1); box(p, P.wick, x+5, at+tall*.6, i*5+63, 7, tall*.2, 1); }
      else if (r()<.3) box(p, P.hide, x+3, at+tall*.52, i*5+64, 30, 7, 3, 0, r()*.5-.2);
    }
  }
  for (let i = 0; i<4; i++) box(p, i%2 ? dye : P.shadow, 0, h+i*22+8, storeys*5, w*(.82-i*.22), 24, 110);
  box(p, dye, w*.3, h+40, 0, 26, 120, 40); rod(p, P.scrap, [w*.3, h+96, 0], [w*.3, h+120, 0], 9);
}

/** A pram that has been somebody's for three generations: its own zero is where its wheels stand. */
function pram(p: Group): void {
  const tub: XY[] = [[-86, 66], [-92, 118], [92, 118], [84, 74], [54, 50], [-46, 48]];
  plate(p, P.boot, tub, -46, 92, 3); plate(p, P.scrap, [[-95, 114], [-95, 122], [96, 122], [96, 114]], -49, 98, 1);
  cord(p, P.brass, [[-80, 72, 50], [-44, 56, 50], [52, 58, 50], [80, 80, 50]], 1.8, false);
  // The hood, up, with a rib gone.
  for (let i = 0; i<4; i++) {
    const a = .12+i*.42, b = a+.44, at = (t: number, k: number): XY => [40+Math.cos(t)*78*k, 120+Math.sin(t)*92*k];
    plate(p, i%2 ? P.hide : P.boot, [[40, 120], at(a, 1), at((a+b)/2, 1.02), at(b, 1)], -48, 96, 2);
    if (i !== 2) cord(p, P.pewter, [[40, 120, 50], [...at(b, 1.01), 50] as Pt], 2.2, false);
  }
  cord(p, P.iron, [[-88, 110, 42], [-126, 150, 42], [-142, 156, 42]], 3.4, false); cord(p, P.iron, [[-88, 110, -42], [-126, 150, -42], [-142, 156, -42]], 3.4, false);
  rod(p, P.bark, [-142, 156, -50], [-142, 156, 50], 6);
  egg(p, P.linen, -30, 122, 0, 44, 14, 36); egg(p, P.aged, 28, 124, 4, 24, 13, 24);
  for (const [x, rad] of [[-62, 34], [64, 40]] as const) for (const z of [-50, 54]) {
    const g = new T.Group(); g.position.set(x, rad, z); p.add(g); spoked(g, rad, 8, P.iron, P.rubber, z>0 && x>0 ? [2, 3] : [], .08);
  }
  cord(p, P.iron, [[-62, 34, 48], [-20, 58, 48], [30, 58, 48], [64, 40, 48]], 3.4);
}

/** Its hang in the head of the stair, and the bell of it. */
function smallBell(p: Group, h: number, dye: number): void {
  const w = h*.46;
  loft(p, dye, [[-h, w, w], [-h*.9, w*.84, w*.84], [-h*.55, w*.6, w*.6], [-h*.15, w*.48, w*.48], [0, w*.12, w*.12]]);
  ring(p, P.rubbed, 0, -h*.95, 0, w*1.01, h*.02, true); egg(p, P.iron, 0, -h*1.03, 0, h*.08);
}

const set: SpotSet = {
  ground: 'street',
  skyline: { at: [150, -26] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, top = y(hero.y), walk = y(floor), dawn = k.id === 'stair-dawn', dusk = k.id === 'stair-dusk', U = .4;

    // ---- the stair: six flights of ten and their landings, each a pin of its own so that it goes up straight at every width ----
    const STEP = .14, N = 10, wide = 3.5, foot = { z: .7, y: -.99 };
    const heads: { at: [number, number]; z: number }[] = [];
    for (let f = 0, z = foot.z, h = foot.y; f<6; f++) {
      const d = 5-z, u = 1000/d, g = k.pin(U, .5-h/d, z), s = STEP*u, w = wide*u, long = N*s;
      flight(g, N, w, s, s, f%2 ? P.slate : P.steps, P.frost, r, .2);
      // The cheeks: a low wall each side, a post at every flight's foot with a saint's lamp on it.
      for (const side of [-1, 1]) {
        const c = side*(w/2+.13*u);
        const wall = box(g, P.stone, c, long/2+.12*u, -long/2, .2*u, .42*u, long*1.46); wall.rotation.x = Math.PI/4;
        box(g, P.shadow, c, .2*u, .1*u, .34*u, 1.1*u, .34*u); box(g, P.slate, c, .78*u, .1*u, .42*u, .08*u, .42*u);
        if (!dawn) { rod(g, P.iron, [c, .8*u, .1*u], [c, 1.16*u, .1*u], .025*u); box(g, P.deep, c, 1.26*u, .1*u, .13*u, .2*u, .13*u); egg(g, P.wick, c, 1.26*u, .18*u, .042*u, .066*u, .03*u); plate(g, P.deep, [[c-.1*u, 1.36*u], [c+.1*u, 1.36*u], [c, 1.5*u]], .04*u, .12*u, 0); }
      }
      // The planks, one laid on from the next, a batten nailed over every other step to hold the wheels.
      for (const side of [-1, 1]) {
        const plank = box(g, side<0 ? P.scrap : P.stain, side*.21*u, long/2+.1*u, -long/2+.02*u, .13*u, .03*u, long*1.5+.34*u);
        plank.rotation.set(Math.PI/4, 0, side*.012);
        box(g, P.stain, side*.21*u, long+.03*u, -long-.16*u, .13*u, .03*u, .5*u);
        for (let i = 0; i<N; i += 2) box(g, i%4 ? P.rubbed : P.bark, side*.21*u, (i+1.06)*s+.05*u, -i*s+.02*u, .17*u, .028*u, .03*u, 0, (r()-.5)*.16);
      }
      heads.push({ at: [U, .5-h/d], z });
      h += STEP*N; z -= STEP*N+.3;
      // The landing at the head of the flight.
      box(g, P.stone, 0, long-20, -long-.14*u, w*1.12, 40, .34*u);
    }

    // ---- the houses it goes up between ----
    house(k.pin(.055, .735, 1.2), 330, 660, P.shadow, r, .12);
    house(k.pin(.205, .72, .1), 210, 560, P.blue, r, .1);
    house(k.pin(.245, .6, -2), 150, 560, P.shadow, r, .2);
    house(k.pin(.565, .72, .1), 190, 500, P.shadow, r, .06);
    house(k.pin(.655, .71, -.6), 180, 360, P.blue, r, .08);
    house(k.pin(.528, .6, -2.2), 120, 530, P.shadow, r, .2);

    // ---- under her: the planks' last length, over the side steps of the landing down to the street ----
    const bend = .262, end = .432, drop = top-walk, line = (u: number): number => u<bend ? top : top-drop*Math.min(1, (u-bend)/(end-bend));
    const a: Pt = [x(-.05), top, 0], b: Pt = [x(bend), top, 0], c: Pt = [x(end), walk+4, 0];
    for (const [p, q, dye] of [[a, b, P.wood], [b, c, P.maple]] as const) {
      const w = Math.hypot(q[0]-p[0], q[1]-p[1]), t = Math.atan2(q[1]-p[1], q[0]-p[0]);
      box(deck, dye, (p[0]+q[0])/2, (p[1]+q[1])/2-6, -24, w+4, 12, 46, 0, t); box(deck, P.bark, (p[0]+q[0])/2, (p[1]+q[1])/2-13, -24, w+4, 4, 48, 0, t);
    }
    for (let u = .02; u<end-.02; u += .052) { box(deck, P.hide, x(u), line(u)-7, 1, 13, 16, 3, 0, u<bend ? 0 : -.42); egg(deck, P.nickel, x(u), line(u)-5, 3, 2.4); }
    cord(deck, P.khaki, [[x(bend)-22, top-2, 3], [x(bend)-14, top-22, 5], [x(bend)+8, top-26, 5], [x(bend)+16, top-10, 3]], 3.4);
    k.ground(-.06, bend-.012, .5-(top-16)/1000, P.slate, P.pewter);
    for (let i = 0; i<4; i++) {
      const from = bend-.012+i*(end-bend)/4, h = top-16-(i+1)*(drop-12)/4.4;
      box(deck, P.slate, (x(from)+x(end+.006))/2, h-260, -14, x(end+.006)-x(from), 520, 16); box(deck, P.pewter, (x(from)+x(end+.006))/2, h-4, -7, x(end+.006)-x(from), 8, 16);
    }
    // Niches in the landing's side, a stub of candle in each that anybody paid for.
    for (const [i, u] of [.03, .1, .24].entries()) {
      plate(deck, P.deep, [[x(u)-34, top-150], [x(u)-34, top-72], [x(u)-18, top-48], [x(u), top-38], [x(u)+18, top-48], [x(u)+34, top-72], [x(u)+34, top-150]], -2, 2, 0);
      if (i !== 1) candles(deck, deck, [[x(u)-12, top-150, 4, 34], [x(u)+8, top-150, 4, 22]], 4.4);
    }

    // ---- the street the soldiers stand in ----
    k.ground(end-.012, 1.06, floor, P.shadow, P.pewter);
    for (let u = end+.02; u<1.05; u += .042) box(deck, P.deep, x(u), walk-26, 5, 3, 34, 2);
    for (const p of k.perches) { box(deck, P.slate, x(p.x), (y(p.y)+walk)/2-2, -12, 400, y(p.y)-walk-2, 16); box(deck, P.pewter, x(p.x), y(p.y)-4, -8, 416, 8, 18); }

    // ---- what each hour has of its own ----
    const play: Record<string, Move> = {}, still: (() => void)[] = [];
    let idle: ((time: number) => void) | undefined;
    if (dawn) {
      // The bell at its head, on a beam between two posts; its rope comes down the whole of the stair.
      const at = heads[2]!, frame = k.pin(U, at.at[1], at.z);
      for (const s of [-1, 1]) { box(frame, P.bark, s*128, 84, 0, 24, 220, 26); rod(frame, P.bark, [s*122, 120, 0], [s*66, 176, 0], 8); box(frame, P.iron, s*128, 150, 14, 32, 10, 6); }
      box(frame, P.bark, 0, 192, 0, 330, 28, 32); plate(frame, P.shadow, [[-184, 204], [0, 268], [184, 204]], -40, 80, 2);
      const bell = k.part(frame, 0, 184, 20); bell.scale.setScalar(1.5); smallBell(bell, 164, P.rubbed);
      const rope = k.part(k.pin(U, at.at[1]+.004, 1.5));
      cord(rope, P.linen, [[0, 0, 0], [15, -60, 0], [21, -150, 0], [15, -260, 0], [5, -340, 0], [0, -372, 0]], 2.6);
      egg(rope, P.scar, 0, -350, 0, 6, 26, 6);
      // A handbell for each landing, on an iron crook.
      const hands = heads.slice(0, 5).flatMap((l, i) => [-1, 1].map((s) => {
        const u = 1000/(5-l.z), g = k.pin(U, l.at[1], l.z), cx = s*(wide*u/2+.13*u), hang = k.part(g, cx-s*.2*u, 1.44*u, .16*u);
        cord(g, P.iron, [[cx, .8*u, .1*u], [cx, 1.5*u, .12*u], [cx-s*.1*u, 1.6*u, .14*u], [cx-s*.2*u, 1.5*u, .16*u]], .022*u, false);
        smallBell(hang, .34*u, P.brass);
        return { hang, late: .16+(4-i)*.1 };
      }));
      play['bell'] = (t) => {
        // The rope goes tight, the great one swings, and the small ones answer from the top down.
        const tight = Math.min(1, t*8), on = Math.max(0, t-.12)/.88;
        rope.scale.x = 1-.94*tight; bell.rotation.z = t<=0 || t>=1 ? 0 : .5*Math.sin(on*22)*(1-on)*tight;
        for (const { hang, late } of hands) { const q = (t-late)/(1-late); hang.rotation.z = q<=0 || q>=1 ? 0 : .6*Math.sin(q*30)*(1-q); }
      };
    } else if (dusk) {
      // Worn wheels leaned in a row along the foot of it, each with a rag of the cart it came off.
      [[.255, 128, -.1], [.33, 92, .06], [.455, 140, .1], [.53, 98, -.05], [.66, 122, .04], [.735, 78, .1], [.83, 112, -.06], [.95, 134, .05]].forEach(([u, rad, lean], i) => {
        const g = k.pin(u!, floor-.004, 2.42), w = k.part(g, 0, rad!, 0); w.rotation.set(-.22, 0, lean!);
        spoked(w, rad!, 8+i%3*2, i%2 ? P.bark : P.hide, P.scrap, i%3 === 0 ? [2] : i%3 === 1 ? [5, 6] : [], .085);
        if (i%3 === 0) plate(w, P.linen, [[-8, rad!*.2], [18, rad!*.24], [22, -rad!*.5], [8, -rad!*.38], [-4, -rad!*.56]], 14, 2, 0);
      });
      // The pram, at the top this time. Kicked, it comes all the way down on its own.
      const pin = k.pin(U, .262, 2.6), body = k.part(pin), charge = k.part(body, 0, 86, 60);
      pram(body); mesh(charge, P.wick, new T.TorusGeometry(20, 4, 5, 18)); for (let i = 0; i<6; i++) rod(charge, P.wick, [0, 0, 0], [18*Math.cos(i*1.047), 18*Math.sin(i*1.047), 0], 2);
      play['pram'] = (t) => {
        const s = t*t*(3-2*t)*.4+t*.6, hop = t<=0 || t>=1 ? 0 : Math.abs(Math.sin(s*24))*(.012+.03*s), size = .5+.5*s;
        k.move(pin, { x: U+.004-.012*Math.sin(s*9), y: .262+(floor-.02-.262)*s-hop });
        body.scale.setScalar(size); body.rotation.z = t<=0 || t>=1 ? 0 : .16*Math.sin(s*31); charge.visible = t<=0;
      };
      still.push(() => play['pram']!(0));
    } else {
      // Left on the second step, till she comes down on somebody at the foot of it: then it goes down the last of them on its own.
      const at = k.pin(.388, .655, 2.45), p = k.part(at); p.scale.setScalar(.92); pram(p);
      play['pram'] = (t) => {
        const s = t*t*(3-2*t), hop = t<=0 || t>=1 ? 0 : Math.abs(Math.sin(s*Math.PI*2))*.022*(1-s*.5);
        k.move(at, { x: .388+.03*s, y: .655+(floor-.012-.655)*s-hop }); p.rotation.set(0, .34+.3*s, .03*(1-s)+(t<=0 || t>=1 ? 0 : .14*Math.sin(s*19)*(1-s)));
      };
      still.push(() => play['pram']!(0));
      // Two hats that went on without the men under them.
      const hats = [[.05, .3], [.09, -.5]].map(([off, turn], i) => {
        const pin = k.pin(U, .43, 2.75), hat = k.part(pin); tinHat(hat, 118, i ? P.khaki : P.lightGreen); hat.visible = false;
        return { pin, hat, off: off!, turn: turn!, late: i*.12, rest: .462+i*.05 };
      });
      play['helmets'] = (t) => hats.forEach(({ pin, hat, off, turn, late, rest }) => {
        const q = Math.min(1, Math.max(0, (t-late)/(.88))), hops = 6, hop = q>=1 ? 0 : Math.abs(Math.sin(q*Math.PI*hops))*(.03+.07*q)*(1-q*.6);
        hat.visible = t>late; hat.scale.setScalar(.34+.66*q);
        k.move(pin, { x: U+off*.4+(rest-U-off*.4)*q*q, y: .4+(floor-.04-.4)*q-hop });
        hat.rotation.set(q>=1 ? Math.PI : q*Math.PI*7, 0, q>=1 ? turn*.5 : q*9*Math.sign(turn));
      });
    }
    for (const at of still) at();
    if (!dawn) {
      const lamp = glow(k.pin(U, .5, 1.6), 900, 700, [0, 30, 0], '.62,.4,.2', 's=.2*pow(max(0.,1.-length(q)),1.6);');
      idle = (time) => { lamp.on = time === 0 ? 1 : .93+.07*Math.sin(time*5.1)*Math.sin(time*1.7); };
    }
    return { play, ...(idle ? { idle } : {}) };
  },
};
export default set;
