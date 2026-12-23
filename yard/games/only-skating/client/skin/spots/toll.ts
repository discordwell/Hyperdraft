// The licence office, dragged out to where the fighting is: nobody shoots anybody here without one. Over the paper hangs the
// stamp, as tall as a house, because some licences are for a whole army. She rides the counter. Later (`toll-more`) the
// forms have grown a second storey, and the stamp has come down under them.

import * as T from 'three';
import { box, cord, egg, loft, plate, ring, rod, type Pt } from '../materials.ts';
import { P } from '../palette.ts';
import type { Move, SpotSet } from '../spot.ts';
import { bank, halo, leaned, words, type Clock, type Group } from '../front-parts.ts';

const INK = 0x9c2f2b;

/** The stamp with its rubber at the group's zero: a turned handle on a block, and what it says cut backwards in the rubber. */
function stamp(p: Group): void {
  box(p, INK, 0, 9, 0, 352, 18, 236); box(p, P.tomb, 0, 27, 0, 372, 18, 252);
  // What it says to one side of the block, and the other bare.
  box(p, 0x6e4a2c, 0, 102, 0, 384, 136, 262, 10); box(p, P.brass, -92, 102, 134, 180, 50, 5); for (const s of [-1, 1]) egg(p, P.nickel, -92+s*82, 102, 138, 5);
  words(p, P.deep, 'GRANTED', -92, 102, 139, 25);
  loft(p, 0x7d5533, [[120, 116, 96], [140, 96, 80], [156, 52, 48], [208, 38, 36], [262, 50, 46], [318, 76, 70], [356, 78, 72], [386, 56, 52], [400, 18, 18]], 1, 0, 0, 10).position.y = 46;
  for (const [y, w] of [[180, 106], [258, 42], [352, 74]] as const) ring(p, P.brass, 0, y, 0, w, 6, true);
  ring(p, P.iron, 0, 460, 0, 19, 6);
}

/** A stack of forms, tied where somebody still had string. Nothing in it is square. */
function forms(p: Group, high: number, w: number, r: () => number): void {
  let y = 0, at = 0;
  while (y<high) {
    const h = 13+r()*24, tilt = (r()-.5)*.07; at = at*.9+(r()-.5)*16;
    const b = box(p, [P.linen, P.aged, P.vellum, P.fleece, P.ash][Math.floor(r()*5)]!, at, y+h/2, (r()-.5)*14, w*(.86+r()*.2), h-3, w*.8, 0, tilt); b.rotation.y = (r()-.5)*.34;
    if (r()<.24) { box(p, INK, at+(r()-.5)*w*.5, y+h/2, w*.44, 7, h+2, 6, 0, tilt); }
    y += h;
  }
}

const set: SpotSet = {
  ground: 'street',
  skyline: { at: [260, -44], without: ['future:tracked-battery', 'future:searchlight', 'future:drop-ship'] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, more = k.id === 'toll-more', clock: Clock = { value: 0 }, top = y(hero.y), walk = y(floor), end = .31;

    // ---- the counter: panels, a brass foot rail, its top worn by elbows and now by wheels ----
    box(deck, 0x6b4728, (x(-.06)+x(end))/2, top-12, -20, x(end)-x(-.06), 24, 56); box(deck, 0x9a6f45, (x(-.06)+x(end))/2, top-2, -4, x(end)-x(-.06), 4, 26);
    box(deck, P.brass, (x(-.06)+x(end))/2, top-21, 9, x(end)-x(-.06), 5, 4);
    box(deck, 0x46301f, (x(-.06)+x(end-.012))/2, walk-24, -30, x(end-.012)-x(-.06), 2*(top-walk)+50, 30);
    for (let i = 0; i<8; i++) {
      const u = -.016+i*.0435, h = top-walk-16;
      for (const [a, b, w, t] of [[0, h/2, 74, 5], [0, -h/2, 74, 5]] as const) box(deck, 0x5e3f27, x(u)+a, walk+22+b, -12, w, t, 5);
      for (const s of [-1, 1]) box(deck, 0x5e3f27, x(u)+s*36, walk+22, -12, 5, h, 5);
      box(deck, 0x3b2819, x(u), walk+22, -13, 60, h-14, 3);
      if (i%2 === 0) { box(deck, P.brass, x(u)+44, walk-22, 4, 7, 46, 6); }
    }
    cord(deck, P.brass, [[x(-.05), walk-40, 14], [x(end-.02), walk-40, 14]], 5, false);
    box(deck, 0x2f2016, (x(-.06)+x(end))/2, walk-62, -26, x(end)-x(-.06), 30, 44);
    // The way down off it: its drawers, pulled out one under another, full.
    [.6, .36, .14].forEach((t, i) => {
      const u = end+.008+i*.037, h = (top-walk)*t; box(deck, 0x5e3f27, x(u)+18, walk+h/2-10, -20, 84, h+20, 44); box(deck, 0x9a6f45, x(u)+18, walk+h-3, -14, 86, 6, 46);
      if (i<2) { box(deck, 0x7a5433, x(u)+20, walk+h-28, 4, 70, 30, 4); egg(deck, P.brass, x(u)+20, walk+h-28, 8, 5); }
      for (let j = 0; j<3; j++) box(deck, P.vellum, x(u)+2+j*15, walk+h+2-r()*4, -34, 15, 12+r()*10, 2, 0, (r()-.5)*.4);
    });

    // ---- the ground in front of it: mud, and the paper that got away ----
    k.ground(-.06, .4, floor+.07, P.shadow, P.scrap, 60);
    k.ground(.395, 1.06, floor, P.shadow, P.scrap);
    for (let u = .41; u<1.05; u += .036) { const w = 40+r()*28; box(deck, r()<.5 ? P.clay : P.boot, x(u), walk-10, 2, w, 12+r()*6, 8, 0, (r()-.5)*.05); if (r()<.42) box(deck, P.vellum, x(u)+20, walk-15, 9, 22, 15, 1, 0, (r()-.5)*1.2); }
    for (const p of k.perches) {
      // A cabinet on its side, its drawers shut for good.
      const h = y(p.y)-walk; box(deck, P.fern, x(p.x), walk+h/2-3, -16, 400, h-6, 26); box(deck, P.ash, x(p.x), y(p.y)-4, -14, 408, 8, 28);
      for (let i = 0; i<4; i++) { box(deck, P.drab, x(p.x)-150+i*100, walk+h/2-4, -3, 90, h-22, 4); box(deck, P.nickel, x(p.x)-150+i*100, walk+h*.55, 0, 22, 6, 4); }
    }

    // ---- the windows of the office, which came with the counter ----
    const wicket = (u: number, n: string): void => {
      const g = k.pin(u, hero.y, 2.75) as Group, h = 330;
      for (const s of [-1, 1]) box(g, 0x4f351f, s*98, h/2-10, 0, 17, h+20, 20); box(g, 0x5e3f27, 0, h, 0, 232, 26, 26); box(g, 0x4f351f, 0, 96, 0, 190, 12, 16);
      plate(g, 0x5e3f27, [[-116, h+12], [-70, h+34], [0, h+50], [70, h+34], [116, h+12]], -9, 18, 2);
      for (let i = -3; i <= 3; i++) rod(g, P.bronze, [i*24, 100, 0], [i*24, h-10, 0], 3.4);
      for (const b of [160, 236]) rod(g, P.bronze, [-90, b, 0], [90, b, 0], 3);
      const no = leaned(g, 0, h+4, 17); box(no, P.vellum, 0, 0, 0, 50, 34, 4); words(no, P.deep, n, 0, 0, 3, 25, r, .2);
    };
    wicket(.048, '2'); if (!more) wicket(.25, '3');
    // A bell to ring for service, and somebody's pen on its chain.
    const bell = k.pin(.292, hero.y, 3.1) as Group; loft(bell, P.brass, [[2, 17, 17], [12, 15, 15], [20, 7, 7], [22, 0, 0]], 1, 0, 0, 10); egg(bell, P.nickel, 0, 24, 0, 4);

    // ---- the gibbet, and the stamp on it ----
    const arm = k.pin(more ? .452 : .427, .745, 1.5), H = 700;
    if (!more) {
      box(arm, P.bark, 0, H/2, -10, 46, H, 46); box(arm, P.bark, -128, H-28, -10, 420, 44, 44, 0, .02); rod(arm, P.bark, [-8, H-250, 0], [-190, H-44, 0], 17);
      for (const [a, b, t] of [[0, 70, 0], [0, H-26, .02]] as const) { box(arm, P.iron, a, b, 16, 62, 34, 10, 0, t); for (const s of [-1, 1]) egg(arm, P.nickel, a+s*20, b, 23, 5); }
      for (const s of [-1, 1]) rod(arm, P.bark, [s*110, -10, -10], [s*8, 150, -10], 15);
      ring(arm, P.iron, -150, H-60, 20, 26, 8);
      cord(arm, P.hide, [[-124, H-60, 22], [8, 420, 34], [16, 210, 34], [6, 150, 34]], 5, false); for (let i = 0; i<5; i++) ring(arm, P.hide, 6, 128+i*10, 30, 25, 6, true);
    } else {
      // It came down with what it hung from.
      box(arm, P.bark, 26, 120, -120, 46, 260, 46, 0, -.1); plate(arm, P.bark, [[-14, 236], [0, 300], [16, 258], [28, 322], [44, 240]], -142, 44, 0);
      box(arm, P.bark, 96, 26, 60, 420, 42, 44, 0, -.12);
    }
    const under = more ? .393 : .367, hung = k.pin(under, more ? .418 : .45, 1.5), it = k.part(hung) as Group;
    if (!more) { stamp(it); rod(it, P.hide, [0, 476, 0], [0, 900, 0], 5); it.rotation.y = -.42; }
    else { const down = new T.Group(); down.position.set(70, -196, 90); down.rotation.set(.3, -.5, -1.36); it.add(down); stamp(down as unknown as Group); }

    // ---- the paper under it, on a trestle, tipped so that everybody can see it is in order ----
    const desk = k.pin(under, .7, 1.7) as Group, mark = k.part(desk);
    if (!more) {
      for (const s of [-1, 1]) for (const q of [-1, 1]) rod(desk, P.bark, [s*150+q*44, -60, 10], [s*150, 40, -10], 9);
      const top_ = leaned(desk, 0, 62, 0, .82); box(top_, 0x5e3f27, 0, 0, -8, 430, 190, 12); box(top_, P.vellum, -8, 2, 0, 356, 164, 3);
      for (let i = 0; i<6; i++) box(top_, P.tomb, -62-(i%3)*9, 58-i*20, 3, 190-(i%3)*26, i ? 5 : 12, 2);
      const m = leaned(mark as Group, 0, 62, 0, .82); m.position.z = 4; m.position.y += 2;
      const inkOn = new T.Group(); inkOn.position.set(98, -14, 0); inkOn.rotation.z = .16; m.add(inkOn); ring(inkOn, INK, 0, 0, 2, 50, 5); words(inkOn, INK, 'OK', 0, 0, 2, 46, r, .2);
    }
    mark.visible = false;

    // ---- the second storey: forms, in towers, with a reading lamp left on at the top ----
    const towers: { g: T.Group; lean: number }[] = [];
    if (more) {
      const base = k.pin(.372, .735, 2.05);
      for (const [a, h, w, z] of [[-196, 330, 104, 0], [-92, 512, 118, -34], [26, 640, 126, 10], [128, 420, 112, -26], [214, 226, 100, 24]] as const) {
        const g = k.part(base, a, -10, z); forms(g as Group, h, w, r); towers.push({ g, lean: (a+230)/440 });
      }
      const g = towers[2]!.g as Group; rod(g, P.brass, [-20, 640, 0], [-34, 706, 0], 4); rod(g, P.brass, [-34, 706, 0], [6, 726, 20], 4); loft(g, 0x2f5a44, [[694, 34, 26], [716, 24, 18], [728, 5, 5]], 1, 0, 0, 10).position.set(10, 0, 20);
      egg(g, P.wick, 10, 697, 20, 20, 5, 15); halo(g, 170, [10, 664, 60], '1.,.66,.28', clock, .5);
      // Page one of the longest, hung out on it: he starts there again.
      box(g, P.vellum, 0, 398, 76, 158, 186, 3, 1, .02); for (const [w_, h] of [[92, 480], [124, 470]] as const) box(g, P.tomb, 0, h, 79, w_, 4, 1, 0, .02);
      // A ladder up to it, for whoever has to file the next one.
      const l = towers[1]!.g as Group; for (const s of [-1, 1]) rod(l, P.bark, [-86+s*19, 0, 84], [-24+s*19, 540, 62], 5); for (let i = 1; i<13; i++) rod(l, P.bark, [-105+i*4.8, i*41, 82-i*1.6], [-67+i*4.8, i*41, 82-i*1.6], 3.6);
    }
    // Sheets in the air: down in a drift by the time it is done.
    const loose = Array.from({ length: more ? 14 : 0 }, (_, i) => { const g = k.part(k.pin(.38+r()*.1, .2+r()*.3, 2.3)); box(g, P.vellum, 0, 0, 0, 44, 58, 1); g.visible = false; return { g, x: 60+r()*330, y: 260+r()*330, turn: r()*6, i }; });

    // ---- the queue: posts and a rope through the mud, back and forth, and nobody in it ----
    const line = k.back(.9);
    for (let row = 0; row<2; row++) for (let i = 0; i<7; i++) {
      const a = 40+i*176+row*70, b = -168-row*34, c = -row*160; rod(line, P.tomb, [a, b-14, c], [a+(r()-.5)*14, b+82, c], 6, 5); egg(line, P.rubbed, a, b+86, c, 9);
      if (i<6) { const s = 16+r()*14; cord(line, P.lip, [[a, b+76, c], [a+58, b+76-s, c], [a+118, b+76-s, c], [a+176, b+76, c]], 4.4); }
    }
    // ---- cabinets, sunk where they were let go ----
    const files = (u: number, v: number, z: number, high: number, tilt: number, dye: number): void => {
      const g = k.pin(u, v, z) as Group; const c = new T.Group(); c.rotation.set(0, -.36*Math.sign(u-.5), tilt); g.add(c);
      box(c, dye, 0, high/2-20, 0, 128, high, 120); const n = Math.round(high/82);
      for (let i = 0; i<n; i++) { const out = r()<.35 ? 40+r()*40 : 0; box(c, P.drab, 0, 30+i*82-6, 62+out/2, 114, 70, 5+out); box(c, P.nickel, 0, 36+i*82, 67+out, 30, 7, 5); box(c, P.vellum, 0, 52+i*82, 66+out, 34, 15, 2); if (out) for (let j = 0; j<4; j++) box(c, P.vellum, -40+j*26, 66+i*82, 66+j*8, 24, 24+r()*12, 2, 0, (r()-.5)*.5); }
    };
    files(.985, .76, 2.5, 560, .09, P.fern); files(.925, .75, 1.9, 280, -.14, P.tomb); files(-.004, .76, 1.4, 300, .1, P.fern);

    bank(k.back(-.4), 2700, 150, [0, -190, 0], clock, more ? '.3,.25,.24' : '.42,.42,.4', .4);
    const fall: Move = (t) => {
      // Down on it at once, held while it means it, and up again half way: it has done this before.
      const d = t<.24 ? (t/.24)**2 : t<.5 ? 1 : 1-.72*Math.min(1, (t-.5)/.4);
      it.position.y = -154*d; mark.visible = t>=.24;
    };
    return {
      play: more ? {
        forms: (t) => {
          towers.forEach(({ g, lean }, i) => { const s = Math.max(0, t-.12*(4-i)*.5), a = Math.min(1, s*1.5); g.rotation.z = -(.05+lean*.2)*Math.min(1, t*2)*(t<.5 ? 1 : 1)-a*a*a*(.5+lean*.75)*(t>.5 ? (t-.5)*2 : 0); });
          loose.forEach(({ g, x: a, y: b, turn, i }) => { const s = Math.min(1, Math.max(0, (t-.45-i*.012)*2.4)); g.visible = s>0 && t<1; g.position.set(a*s+30*Math.sin(s*7+turn), -b*s*s+60*Math.sin(s*3), 0); g.rotation.set(turn+s*5, s*4, turn); });
        },
      } : { stamp: fall },
      idle(time) { clock.value = time; if (!more) { const s = time === 0 ? 0 : .012*Math.sin(time*.8); it.rotation.z = s; } },
    };
  },
};
export default set;
