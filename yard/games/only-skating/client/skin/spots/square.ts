// The Provost's square. He could not hang the skater, so he hanged the board: it turns on its rope over the trap with a
// deserter's placard on it. She rides the top beam of a row of stocks. By day, a flat grey noon, the relief stands on the
// bridge behind and looks down. After curfew every shutter is closed, and somebody has put a nightcap on the street lamp.

import { box, cord, egg, loft, plate, ring, rod, type Pt } from '../materials.ts';
import { P } from '../palette.ts';
import { deckboard, glow, letters, pierced, round, tinHat } from '../citykit.ts';
import type { Kit, Move, SpotSet } from '../spot.ts';
import * as T from 'three';

type Group = ReturnType<Kit['pin']>;

/** A house front on the square: its windows as [across, up], shuttered; the shutters on their own so that a light can come on between them. */
function front(p: Group, a: number, w: number, h: number, dye: number, r: () => number, roof: number): readonly (readonly [number, number])[] {
  const panes: [number, number][] = [], n = Math.max(2, Math.round(w/84)), rows = Math.max(2, Math.round(h/128));
  box(p, dye, a, h/2-60, 0, w-5, h+120, 60); box(p, P.deep, a+w/2, h/2, 6, 5, h, 60);
  box(p, P.stone, a, h+4, 8, w+12, 12, 74); box(p, P.stone, a, h*.36, 34, w-6, 7, 8);
  if (roof === 0) plate(p, P.deep, [[a-w/2-8, h+8], [a, h+8+w*.52], [a+w/2+8, h+8]], -30, 56, 0);
  else { plate(p, P.deep, [[a-w/2-6, h+8], [a-w*.3, h+74], [a+w*.3, h+74], [a+w/2+6, h+8]], -30, 56, 0); box(p, dye, a+w*.24, h+82, 0, 24, 74, 26); }
  for (let j = 0; j<rows; j++) for (let i = 0; i<n; i++) {
    const cx = a+(i-(n-1)/2)*(w-16)/n, cy = 66+j*(h-60)/rows;
    box(p, P.deep, cx, cy, 31, 30, 62, 3); box(p, P.stone, cx, cy-36, 34, 44, 7, 14);
    for (const s of [-1, 1]) { const lean = r()<.12 ? s*.12 : 0; box(p, j%2 ? P.moss : P.vein, cx+s*9.4, cy, 36, 13.4, 60, 3, 0, lean); for (let q = -2; q <= 2; q++) box(p, P.deep, cx+s*9.4, cy+q*11, 38, 10, 2, 1, 0, lean); }
    panes.push([cx, cy]);
  }
  return panes;
}

const set: SpotSet = {
  ground: 'street',
  skyline: { at: [-40, 30] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, top = y(hero.y), walk = y(floor), asleep = k.id === 'square-asleep', U = .4;

    // ---- the houses round it ----
    // Wet slate by night; by day all of it is the one grey.
    const DAY: Readonly<Record<number, number>> = { [P.shadow]: 0x67717a, [P.blue]: 0x7b868f, [P.boot]: 0x85807a, [P.stone]: 0x8d969d }, lit = (dye: number): number => asleep ? dye : DAY[dye] ?? dye;
    const back = k.back(-.9), base = -166, HOUSES = [[-1130, 250, 560, P.shadow, 0], [-900, 200, 470, P.blue, 1], [-690, 216, 590, P.shadow, 1], [-472, 214, 430, P.boot, 0], [-270, 186, 540, P.shadow, 1], [-84, 180, 400, P.blue, 0]] as const;
    const row = k.part(back, 0, base, 0), panes: (readonly [number, number])[] = [];
    for (const [a, w, h, dye, roof] of HOUSES) panes.push(...front(row, a, w, h, lit(dye), r, roof));
    const right = k.part(back, 0, base, -120);
    for (const [a, w, h, dye, roof] of [[1130, 230, 520, P.shadow, 1], [918, 190, 330, P.blue, 0]] as const) panes.push(...front(right, a, w, h, lit(dye), r, roof));

    // ---- the bridge over the end of it, and who stands on it ----
    const bridge = k.back(-1.5), arch = (a: number, w: number) => round(a, -70, w, 18).filter(([, q]) => q >= -71);
    pierced(bridge, lit(P.shadow), [[0, -240], [0, 96], [1500, 96], [1500, -240]], [180, 440, 700, 960].map((a) => [[a-104, -239], ...arch(a, 104).reverse(), [a+104, -239]] as [number, number][]), -40, 60);
    box(bridge, lit(P.stone), 750, 94, 26, 1500, 14, 20); box(bridge, lit(P.stone), 750, 40, 24, 1500, 8, 10);
    for (let i = 0; i<30; i++) box(bridge, lit(P.stone), 20+i*50, 66, 24, 10, 44, 12);
    if (!asleep) for (let i = 0; i<11; i++) {
      // Elbows on the wall, hats on: the relief, with nothing to do till two.
      const a = 60+i*78+r()*26, h = 26+r()*10, g = k.part(bridge, a, 88, 6); g.scale.setScalar(1.4);
      loft(g, i%4 ? P.fern : P.boot, [[-10, 17, 11], [14, 19, 12], [32, 12, 9]]); egg(g, P.scar, 0, 42+h*.1, 4, 8, 10, 8);
      const hat = new T.Group(); g.add(hat); hat.position.y = 48; tinHat(hat, 38, i%3 ? P.fern : P.drab);
      cord(g, i%4 ? P.fern : P.boot, [[-17, 22, 6], [-22, 6, 20], [0, 6, 26]], 5, false);
    }

    // ---- the gallows ----
    const gallows = k.pin(U, .68, 1.7), H = 74;
    box(gallows, P.bark, 0, H, 0, 420, 20, 250); for (let i = 0; i<11; i++) box(gallows, i%2 ? P.stain : P.hide, -190+i*38, H+11, 0, 35, 5, 252);
    for (const a of [-190, -64, 64, 190]) box(gallows, P.hide, a, H/2-20, 112, 20, H+20, 20); for (const s of [-1, 1]) rod(gallows, P.hide, [s*186, -10, 116], [s*70, H-14, 116], 7);
    for (let i = 0; i<4; i++) box(gallows, P.stain, -238-i*26, H-14-i*19, 40, 30, 8, 120);
    box(gallows, P.deep, -40, H+14, 40, 96, 2, 110); // the trap, open
    box(gallows, P.stain, -40, H-48, 98, 92, 78, 6, 0, .06);
    box(gallows, P.bark, 128, 330, 0, 34, 530, 34); box(gallows, P.bark, 0, 574, 0, 380, 34, 36, 0, .012); rod(gallows, P.bark, [122, 440, 0], [30, 566, 0], 13);
    for (const [a, b] of [[128, 556], [128, 96], [-30, 572]] as const) { box(gallows, P.iron, a, b, 20, 46, 13, 5); for (const s of [-1, 1]) egg(gallows, P.nickel, a+s*15, b, 24, 3.4); }
    cord(gallows, P.linen, [[-40, 556, 22], [-40, 590, 22], [-52, 594, -22], [40, 560, -24], [116, 300, -22]], 4.4, false);
    const hanged = k.part(gallows, -40, 556, 4);
    rod(hanged, P.linen, [0, 0, 0], [0, -118, 0], 4.6); for (let i = 0; i<6; i++) ring(hanged, P.linen, 0, -98-i*7, 0, 8, 3.6, true);
    cord(hanged, P.linen, [[0, -138, 10], [-22, -156, 14], [-20, -178, 14], [0, -186, 12], [20, -178, 14], [22, -156, 14], [0, -138, 10]], 4.6, false);
    const board = k.part(hanged, 0, -296, 0), flat = k.part(board); flat.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0, 1, 0), new T.Vector3(0, 0, -1), new T.Vector3(-1, 0, 0)));
    deckboard(flat, 292, P.wood); // hung by the nose, its belly and its wheels to the square
    // The placard they put on deserters.
    const card = k.part(board, 0, -34, 22); cord(card, P.khaki, [[-52, 20, 0], [-30, 84, 6], [30, 84, 6], [52, 18, 0]], 2, false);
    box(card, P.linen, 0, 0, 0, 132, 44, 3, 0, -.05); letters(card, P.deep, 'DESERTER', 0, 0, 3, 17, 3.8); card.children.slice(4).forEach((o) => { o.position.y -= o.position.x*.05; });

    // ---- the lamp in its nightcap ----
    const post = k.pin(asleep ? .285 : .272, .7, 2.05), L = asleep ? 1.12 : 1; post.scale.multiplyScalar(L);
    rod(post, P.iron, [0, -20, 0], [0, 356, 0], 9, 6); for (const [h, w] of [[6, 22], [60, 14], [300, 11]] as const) rod(post, P.iron, [0, h-7, 0], [0, h+7, 0], w); rod(post, P.iron, [-34, 306, 0], [34, 306, 0], 4);
    for (const s of [-1, 1]) { cord(post, P.iron, [[s*12, 352, 14], [s*25, 412, 18], [s*20, 416, 0]], 3, false); cord(post, P.iron, [[s*12, 352, -14], [s*25, 412, -18]], 3, false); }
    loft(post, asleep ? P.ochre : P.slate, [[354, 11, 11], [408, 22, 22]], 1); if (asleep) egg(post, P.wick, 0, 372, 14, 6, 11, 6);
    let cap: Group | null = null;
    if (asleep) {
      cap = k.part(post, 0, 404, 0);
      const bands = [[0, 34, 0], [18, 35, 0], [36, 32, 2], [54, 27, 7], [70, 22, 16], [82, 17, 29], [84, 13, 45], [74, 10, 60], [54, 8, 70], [32, 6, 75]] as const;
      for (let i = 1; i<bands.length; i++) { const [a, w, c] = bands[i-1]!, [b, q, d] = bands[i]!; rod(cap, i%2 ? P.scar : P.linen, [c, a, 0], [d, b, 0], w, q, 10); }
      ring(cap, P.linen, 0, 2, 0, 35, 7, true); egg(cap, P.linen, 77, 18, 0, 14, 14, 14);
    } else { loft(post, P.iron, [[408, 27, 27], [424, 20, 20], [442, 4, 4]]); }

    // ---- under her: the stocks, all in a row under one beam ----
    const end = .432, bend = .262, drop = top-walk, N = 5, from = -.05, step = (bend-from)/N;
    const boards = (y0: number, y1: number, holes: boolean) => pierced(deck, P.bark, [[x(from), y0], [x(from), y1], [x(bend), y1], [x(bend), y0]],
      holes ? Array.from({ length: N }, (_, i) => x(from+(i+.5)*step)).flatMap((c) => [round(c, (y0+y1)/2, 15, 14), round(c-46, (y0+y1)/2, 7, 9), round(c+46, (y0+y1)/2, 7, 9)]) : [], -30, 22);
    boards(top-66, top, true); box(deck, P.deep, x((from+bend)/2), top-33, -34, x(bend)-x(from), 60, 2);
    box(deck, P.hide, x((from+bend)/2), top-33, -7, x(bend)-x(from), 2.4, 1); box(deck, P.rubbed, x((from+bend)/2), top-2, -18, x(bend)-x(from), 4, 25);
    for (let i = 0; i <= N; i++) {
      const c = x(Math.min(bend-.004, from+i*step)); box(deck, P.stain, c, (top+walk)/2-6, -8, 22, drop+12, 18); box(deck, P.iron, c, top-33, 2, 30, 12, 3); egg(deck, P.nickel, c, top-33, 5, 3);
      if (i<N) { const h = x(from+(i+.5)*step); rod(deck, P.iron, [h+72, top-30, -4], [h+72, top-38, -4], 6, 6, 8); cord(deck, P.nickel, [[h+68, top-30, -2], [h+69, top-22, -2], [h+75, top-22, -2], [h+76, top-30, -2]], 1.6, false); }
    }
    // One pair of boots still in the low ones.
    box(deck, P.bark, x((from+bend)/2), walk+20, -20, x(bend)-x(from), 28, 20);
    for (const s of [-1, 1]) { const c = x(.208)+s*17; box(deck, P.boot, c, walk+26, 0, 20, 34, 14, 9, s*-.12); box(deck, P.hide, c, walk+26, 8, 17, 30, 5, 0, s*-.12); }
    // The last beam slipped its post and lies down to the stones.
    { const a: Pt = [x(bend-.004), top-2, -16], b: Pt = [x(end), walk+5, -16], w = Math.hypot(b[0]-a[0], b[1]-a[1]), t = Math.atan2(b[1]-a[1], b[0]-a[0]);
      box(deck, P.bark, (a[0]+b[0])/2, (a[1]+b[1])/2-7, -16, w+6, 18, 26, 0, t); box(deck, P.rubbed, (a[0]+b[0])/2, (a[1]+b[1])/2+1.4, -16, w+6, 3.4, 25, 0, t);
      for (const q of [.3, .62]) box(deck, P.stain, a[0]+(b[0]-a[0])*q, (a[1]+(b[1]-a[1])*q+walk)/2-8, -18, 16, (a[1]-walk)*(1-q)+4, 16); }
    k.ground(-.06, 1.06, floor, P.shadow, P.pewter);
    for (let u = .01; u<1.05; u += .034) box(deck, P.deep, x(u), walk-24, 5, 3, 32, 2);
    // Where the Provost stands to read it out: a block with a step.
    for (const p of k.perches) { const h = y(p.y)-walk, c = x(p.x); box(deck, P.slate, c, walk+h/2-2, -12, 372, h-2, 16); box(deck, P.pewter, c, y(p.y)-4, -8, 386, 8, 18); for (const s of [-1, 1]) { ring(deck, P.iron, c+s*146, walk+h*.44, 1, 9, 2.2); egg(deck, P.iron, c+s*146, walk+h*.44+10, 0, 3.4); } }

    // ---- what is left of yesterday's crowd ----
    const litter = k.pin(.95, floor-.006, 2.5);
    box(litter, P.hide, 0, 22, 0, 120, 44, 60, 0, .05); box(litter, P.bark, 14, 58, 0, 90, 32, 54, 0, -.12); loft(litter, P.scrap, [[0, 22, 22], [40, 26, 26], [62, 24, 24]]); litter.children[2]!.position.x = -96;
    for (const s of [-1, 1]) rod(litter, P.bark, [100, -4, s*20], [130, 84, s*8], 4);

    const play: Record<string, Move> = {};
    let hush: ((time: number) => void) | null = null;
    if (asleep) {
      // From where she is, one after another, until the whole square is looking at her.
      const order = panes.slice().sort((a, b) => Math.abs(a[0]+700)-Math.abs(b[0]+700)), groups = 9;
      const lit = Array.from({ length: groups }, (_, i) => {
        const g = k.part(back, 0, base, 0); order.filter((_, j) => Math.floor(j*groups/order.length) === i).forEach(([a, b], j) => { const z = a>800 ? -120 : 0; box(g, P.wick, a, b, z+41, 26, 58, 1); if (j%2) { egg(g, P.deep, a+3, b-8, z+43, 7, 9, 2); box(g, P.deep, a+3, b-24, z+43, 19, 20, 2); } else box(g, P.deep, a, b, z+42, 2.4, 58, 1); });
        g.visible = false; return g;
      });
      const halo = glow(post, 420, 420, [0, 392, 10], '.95,.66,.3', 's=.24*pow(max(0.,1.-length(q)),2.);');
      play['windows'] = (t) => lit.forEach((g, i) => { g.visible = t*groups>i+.02; });
      hush = (time) => { halo.on = time === 0 ? 1 : .9+.1*Math.sin(time*1.4); };
    }
    return { play, idle(time) {
      hanged.rotation.z = time === 0 ? .02 : .035*Math.sin(time*.8); board.rotation.y = time === 0 ? -.34 : -.1+.5*Math.sin(time*.31);
      if (cap) cap.rotation.z = time === 0 ? 0 : .03*Math.sin(time*1.7);
      hush?.(time);
    } };
  },
};
export default set;
