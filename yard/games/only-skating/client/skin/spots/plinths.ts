// The museum: what skaters used, lifted out of every street in the city and stood on plinths with a rope round it, and one
// plinth roped before the thing for it has come: what she keeps in her hand goes on it, under glass. She rides three that
// wait in a row for a label. `plinths-far`: the same hall with the lights off, and one lamp a long way down it.

import * as T from 'three';
import { glass, vault } from '../deeps.ts';
import { box, cord, loft, plate, rod } from '../materials.ts';
import { CONE, across, card, footAt, hanger, plain, plinth, ropes, shine, written } from '../museum.ts';
import { P } from '../palette.ts';
import type { SpotSet } from '../spot.ts';

/** When he is off with the bag, of its whole move: as he has had it for so long (beats.tsx `GOES_WITH_IT`, 1250 of 1600 ms), and when he is out of the picture: a little before the end, for there the fight's page goes and the bag stood still in its corner. */
const OFF = 1250/1600, OUT = .95;

/** What the streets had to skate on, each about a hundred high, its foot at the group's zero. */
const RELICS: readonly ((g: T.Group) => void)[] = [
  // A hydrant.
  (g) => { loft(g, P.scar, [[0, 27, 27], [9, 27, 27], [10, 18, 18], [66, 17, 17], [70, 23, 23], [76, 22, 22], [92, 10, 10], [98, 3, 3]], 1, 0, 0, 8); for (const s of [-1, 1]) rod(g, P.scar, [0, 50, 0], [s*29, 50, 0], 9, 10); rod(g, P.brass, [0, 50, 10], [0, 50, 28], 10); },
  // A park bench.
  (g) => { for (const s of [-1, 1]) { box(g, P.iron, s*52, 20, 0, 8, 40, 36); box(g, P.iron, s*52, 62, -16, 7, 50, 7, 0, 0); } for (let i = 0; i<3; i++) { box(g, P.wood, 0, 41, 14-i*14, 132, 6, 11); box(g, P.wood, 0, 56+i*14, -13-i*2, 132, 10, 5); } },
  // A table with its seats.
  (g) => { box(g, P.maple, 0, 74, 0, 150, 7, 46); for (const z of [-34, 34]) box(g, P.maple, 0, 40, z, 150, 6, 20); for (const s of [-1, 1]) for (const d of [-1, 1]) rod(g, P.hide, [s*48, 0, d*38], [s*48, 74, d*8], 5); for (const s of [-1, 1]) box(g, P.hide, s*48, 38, 0, 7, 6, 86); },
  // A length of road barrier.
  (g) => { plate(g, P.pewter, [[-30, 0], [-30, 12], [-15, 32], [-9, 84], [9, 84], [15, 32], [30, 12], [30, 0]], -72, 144, 0).rotation.y = Math.PI/2-.5; box(g, P.sulphur, 6, 60, 22, 62, 9, 3, 0, 0).rotation.y = -.5; },
  // A street bin.
  (g) => { loft(g, P.iron, [[0, 24, 24], [8, 27, 27], [82, 30, 30], [84, 34, 34], [91, 34, 34]], 1, 0, 0, 9); loft(g, P.moss, [[91, 31, 31], [108, 20, 20], [114, 4, 4]], 1, 0, 0, 9); for (const h of [28, 56]) box(g, P.deep, 0, h, 24, 38, 7, 14); },
  // Three steps and the rail down them.
  (g) => { for (let i = 0; i<3; i++) box(g, P.stone, -36+i*34, (3-i)*9, 0, 34, (3-i)*18, 70); cord(g, P.edge, [[-66, 92, 28], [-34, 92, 28], [44, 38, 28], [58, 38, 28]], 4, false); for (const [x, y] of [[-40, 92], [40, 40]] as const) rod(g, P.nickel, [x, 0, 28], [x, y, 28], 3.4); },
];

/** The most of her cards that stand there: a hand of them. */
const HAND = 10;
/** Of the case's move: when her cards stand on the plinth, and how long the glass then takes to come down. And how many seconds it takes to lift again. */
const STANDS = .3, LANDS = .5, LIFTS = .5;
/**
 * What she keeps goes on show: her cards, side by side on the plinth `g` stands on, and the case down over them, brass and four
 * panes. `to` has the case so far down, `holds` how many cards are in it, in tenths. It lifts by itself, once it is asked back up.
 */
function under(g: T.Group, clock: { value: number }) {
  const w = 126, h = 152, d = 72, PAPER = plain(0xf1e7d3), INKS = [plain(0xe8467c), plain(0x2f8f8a), plain(0xe0a02c), plain(0x5a53b8)];
  const cards = Array.from({ length: HAND }, (_, i) => { const c = new T.Group(); g.add(c); box(c, PAPER, 0, 46, 0, 62, 90, 3); box(c, INKS[i%4]!, 0, 54, 2, 50, 56, 2); box(c, P.deep, 0, 13, 2, 38, 6, 2); return c; });
  const glass = new T.Group(); g.add(glass);
  for (const s of [-1, 1]) for (const e of [-1, 1]) box(glass, e>0 ? P.edge : P.steel, s*w, h/2, e*d, 5, h, 5);
  for (const [b, t] of [[0, 9], [h, 12]] as const) { for (const e of [-1, 1]) box(glass, P.brass, 0, b+t/2, e*d, w*2+12, t, 8); for (const s of [-1, 1]) box(glass, P.brass, s*w, b+t/2, 0, 8, t, d*2); }
  box(glass, P.bronze, 0, h+17, 0, w*2-20, 12, d*1.7); rod(glass, P.iron, [0, h+22, 0], [0, h+620, 0], 4);
  shine(glass, w*2, h, [0, h/2, d+3], [.95, .9, .72], 's=.2*(.35+.65*st.y)*(1.-.5*q.x*q.x)+.2*smoothstep(.03,0.,abs(q.x*.4+st.y-.86+.1*q.x))+.11*smoothstep(.05,0.,abs(q.x*.4+st.y-.7));', clock);
  let n = 0, down = 0, off: number | null = null;
  const show = (t: number): void => {
    down = t;
    const up = Math.min(1, t/STANDS), fall = Math.min(1, Math.max(0, (t-STANDS)/LANDS)), e = fall<1 ? fall**2 : 1-.03*Math.sin(Math.min(1, (t-STANDS-LANDS)/(1-STANDS-LANDS))*Math.PI);
    glass.visible = t>STANDS; glass.position.y = 520*(1-e);
    const apart = Math.min(66, 180/Math.max(1, n-1));
    cards.forEach((c, i) => { c.visible = t>0 && i<n; c.position.set((i-(n-1)/2)*apart, 34*(1-up)**2, (i-n/2)*4); c.rotation.set(-.1, 0, (i-(n-1)/2)*-.02); c.scale.setScalar(.2+.8*up); });
  };
  show(0);
  return {
    to(t: number): void { if (t === 0 && down>0 && clock.value>0) off ??= clock.value; else { off = null; show(t); } },
    holds(tenths: number): void { if (tenths === 0) return; n = Math.round(tenths*HAND); if (off === null) show(down); },
    idle(time: number): void { if (off === null) return; const left = 1-(time-off)/LIFTS; if (left<=0) off = null; show(Math.max(0, left)); },
  };
}

const set: SpotSet = {
  ground: 'street',
  skyline: { far: (far, id) => (id === 'plinths' ? glass : vault)(far) },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, far = k.id === 'plinths-far', top = y(hero.y), walk = y(floor), clock = { value: 0 };
    const shaft = far ? P.stone : P.aged, cap = far ? P.pewter : P.alabaster;

    // ---- the hall's floor, and three plinths side by side in it ----
    k.ground(-.06, 1.06, floor, P.stone, P.pewter);
    for (let u = -.03; u<1.04; u += .084) box(deck, P.deep, x(u), walk-60, -7, 3, 104, 8);
    box(deck, P.bronze, 0, walk-26, -8, 2400, 4, 8);
    ([[.021, .118, 0], [.166, .124, 1], [.309, .112, 0]] as const).forEach(([u, w, hers], i) => {
      const c = x(u), wide = w*2000, h = top-walk;
      box(deck, shaft, c, walk+h/2, -30, wide*.88, h, 60); box(deck, cap, c, top-8, -30, wide, 16, 74); box(deck, cap, c, walk+9, -30, wide*.97, 18, 70);
      box(deck, P.deep, c, top-19, -30, wide*.9, 6, 66); box(deck, P.scrap, c, top-1.5, 5, wide*.98, 3.4, 5);
      // What her kind leaves along an edge, and what an Attendant could not get off it.
      for (let j = 0; j<5; j++) box(deck, P.shadow, c+(r()-.5)*wide*.8, top-3-r()*3, 8, 14+r()*46, 2.6, 2);
      if (!hers) box(deck, P.brass, c+(i-1)*12, walk+h*.52, 2, 50, 23, 4);
    });

    for (const p of k.perches) {
      const h = y(p.y)-walk, c = x(p.x);
      box(deck, shaft, c, walk+h/2-1, -16, 400, h-2, 30); box(deck, cap, c, walk+h-7, -14, 440, 14, 34); box(deck, cap, c, walk+7, -12, 430, 14, 34); box(deck, P.deep, c, walk+h-17, -13, 412, 6, 30);
      for (const s of [-1, 1]) box(deck, P.scrap, c+s*150, walk+h*.44, 0, 40, 14, 3);
    }

    // ---- the hall: his plinths in rows to the back of it, every one roped ----
    const rows = [
      { z: .7, w: 176, h: 96, at: [.035, .255, .52, .645, .77, .9, 1.01] }, { z: -2.2, w: 122, h: 74, at: [.1, .2, .3, .462, .555, .648, .741, .834, .927] }, { z: -6, w: 88, h: 56, at: [.06, .14, .22, .3, .37, .47, .54, .61, .68, .75, .82, .89, .96] },
    ];
    let n = 0;
    rows.forEach(({ z, w, h, at }, row) => {
      const g = k.back(z), foot = 500-1000*footAt(floor, z);
      for (const u of at) {
        const c = across(u), up = h*(.86+r()*.3), s = w/176;
        plinth(g, c, foot+up, 0, w, up, row ? P.stone : shaft, row ? P.pewter : cap, !row);
        const it = new T.Group(); g.add(it); it.position.set(c, foot+up, 0); it.scale.setScalar(s*(row === 2 ? 1.1 : 1)); it.rotation.y = (r()-.5)*.5;
        if (row<2) RELICS[(n += 1+(row ? 1 : 0))%RELICS.length]!(it); else box(it, P.slate, 0, 30, 0, 56, 60, 40);
        if (!row) ropes(g, [[c-w*.62, foot-12, 60], [c+w*.62, foot-12, 60]], 62, P.lip, 17);
      }
    });

    // ---- the plinth for what is still on its way: roped, lit, and nothing on it but what she keeps ----
    let bag: T.Group | null = null, off: T.Group | null = null, cased: ReturnType<typeof under> | null = null;
    if (!far) {
      const z = 2.25, big = k.pin(.42, footAt(floor, z), z), h = 176;
      for (const [w, a, t] of [[372, 0, 26], [330, 26, 24]] as const) { box(big, P.aged, 0, a+t/2, 0, w, t, 210-a); box(big, P.alabaster, 0, a+t-2, 1, w+4, 5, 212-a); }
      plinth(big, 0, h, 0, 282, h-50, P.aged, P.alabaster, false);
      ropes(big, [[-112, h, 74], [112, h, 74], [112, h, -74], [-112, h, -74]], 92, P.lip, 30, true);
      // Its card has come before it, and leans on the step.
      const said = new T.Group(); said.position.set(118, 50, 112); said.rotation.set(-.16, 0, -.03); big.add(said); box(said, P.brass, 0, 0, -3, 134, 52, 4); written(said, 128, 46, [0, 0, 0], card(128, 46, 'ON ITS WAY', '#a08650', '#241d12'));
      hanger(big, 0, 520, 0, 92, 200, P.shadow);
      shine(big, 440, 372, [0, h+176, 20], [1, .95, .8], CONE(.12, .72, .34), clock);
      cased = under(k.part(big, 0, h, 0), clock);
    } else {
      // A long way down the hall, under the one lamp: her bag.
      const z = -7, spot = k.pin(.418, footAt(floor, z), z);
      // The bag hangs near, on the point of the picture where its plinth stands: at the plinth's own depth the hall's floor hides it as it comes to him.
      off = k.pin(.418, footAt(floor, z), 3.5);
      plinth(spot, 0, 58, 40, 250, 58, plain(0x23262f), plain(0x5d5a56), false); hanger(spot, 0, 340, 0, 66, 260, P.shadow);
      shine(spot, 420, 340, [0, 172, 30], [1, .86, .58], CONE(.1, .6, .62), clock); shine(spot, 420, 60, [0, 6, 34], [1, .8, .5], 's=.42*max(0.,1.-dot(q,q));', clock);
      // Both stand in front of their light, so that they keep their own colour so far down the hall.
      const HIDE = plain(0x3a2218), FLAP = plain(0x692f20); bag = k.part(off, 0, 58, 64); bag.scale.setScalar(1.75);
      plate(bag, plain(0x9c5030), [[-52, 0], [-60, 14], [-57, 52], [-42, 66], [42, 66], [57, 52], [60, 14], [52, 0]], -26, 34, 2);
      plate(bag, FLAP, [[-59, 34], [-57, 54], [-42, 69], [42, 69], [57, 54], [59, 34], [42, 25], [-42, 25]], 10, 4, 1); cord(bag, HIDE, [[-24, 66, 2], [-22, 92, 2], [0, 103, 2], [22, 92, 2], [24, 66, 2]], 4.4, false);
      for (const s of [-1, 1]) { box(bag, HIDE, s*27, 38, 17, 9, 58, 3); box(bag, plain(0xe0b458), s*27, 19, 20, 15, 12, 3); box(bag, HIDE, s*27, 19, 22, 7, 5, 2); }
      cord(bag, HIDE, [[-57, 50, 6], [-76, 14, 8], [-74, -30, 10], [-54, -44, 12], [-38, -14, 12]], 3.8, false);
      // What nobody has a label for hangs over the rest in slings, out of the damp.
      for (const [u, v, what, turn] of [[.292, .235, 1, .34], [.53, .27, 0, -.3], [.655, .235, 3, .5], [.785, .262, 5, -.36], [.93, .24, 4, .2]] as const) {
        const g = k.pin(u, v, -.3); g.scale.multiplyScalar(1.45); g.rotation.set(.05, turn, (what%2 ? 1 : -1)*.05); RELICS[what]!(g);
        for (const s of [-1, 1]) cord(g, P.linen, [[s*34, -5, 14], [s*46, 40, 16], [s*26, 128, 4], [0, 178, 0]], 2.6, false);
        box(g, P.linen, 0, -6, 14, 74, 4, 9); rod(g, P.iron, [0, 176, 0], [0, 420, 0], 2.4); box(g, P.iron, 0, 180, 0, 13, 18, 9);
      }
    }

    // ---- morning, down through the glass of the dome ----
    if (!far) for (const [u, w, s] of [[.2, 620, .16], [.64, 420, .1]] as const) {
      const m = shine(k.back(1.4), w, 900, [across(u), 120, 0], [.75, .88, 1], `s=${s}*(1.-smoothstep(.3,1.,abs(q.x)))*smoothstep(0.,.45,st.y)*(.8+.9*(texture2D(smog,st*vec2(.5,.16)).r-.5));`, clock);
      m.rotation.z = -.34;
    }

    return {
      play: far ? {
        // The last of them (`where`) has it down off its plinth and into his hand, stands there with it, and is off with it, back the way he came.
        // Filmed 2026-12-23: it set off after him and slower, and stood at the page's edge alone as the fight was over.
        bag(t, where) {
          const g = bag!, to = where ?? { x: .85, y: .66 }, got = Math.min(1, t/.5), e = got*got*(3-2*got), goes = Math.min(1, Math.max(0, (t-OFF)/(OUT-OFF))), z = -7, from = { x: .418, y: footAt(floor, z) };
          k.move(off!, { x: from.x+(to.x-.065-from.x)*e+(1.1-to.x)*goes**3, y: from.y+(to.y-.06-from.y)*e-.06*Math.sin(Math.PI*got) });
          g.scale.setScalar(1.75-.85*e); g.position.y = 58*(1-e); g.rotation.z = .22*Math.sin(t*30)*(goes>0 ? 1 : 1-got); g.visible = goes<1;
        },
      } : { case: cased!.to, kept: cased!.holds },
      idle(time) { clock.value = time; cased?.idle(time); },
    };
  },
};
export default set;
