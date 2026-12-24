// The parade ground: a statue of the Unbending for each year of the war, the same one twelve times, and a plinth for this
// year's, with the rollers laid up to it. It is early and everything is white. Somebody has been round with a bucket.

import * as T from 'three';
import { box, cord, egg, loft, mesh, plate, ring, rod, type Pt } from '../materials.ts';
import { P } from '../palette.ts';
import { letters } from '../citykit.ts';
import type { Kit, SpotSet } from '../spot.ts';

type Group = ReturnType<Kit['pin']>;
const STONE = 0x6b7885, RIME = 0xc6d6e2;

/** One of the twelve on its plinth, looking over everybody's head: a door of planks on two legs with a bell for a head, as they are who fight, the two bells of its hammer down between its feet and both hands on the end of the shaft. */
function unbending(p: Group, year: number): void {
  box(p, P.slate, 0, 44, 0, 138, 88, 120); box(p, STONE, 0, 92, 0, 156, 12, 136); box(p, STONE, 0, 8, 0, 158, 18, 138); box(p, RIME, 0, 98.6, 4, 150, 2.4, 124); box(p, P.deep, 0, 46, 61, 70, 30, 3);
  letters(p, P.frost, String(year), 0, 46, 63, 15, 3);
  const g = new T.Group(); g.position.y = 98; p.add(g);
  for (const s of [-1, 1]) { box(g, STONE, s*31, 10, 9, 38, 20, 60); loft(g, STONE, [[16, 19, 19, s*30], [50, 20, 20, s*30], [52, 24, 24, s*30], [60, 24, 24, s*30], [62, 20, 20, s*30], [108, 22, 22, s*30]]); }
  // The door he is, a plank a little before the next, its two hinges, and the rime on its upper edge.
  for (let i = 0; i<6; i++) box(g, STONE, -55+i*22, 168, i%2 ? 0 : 2.5, 19, 134, 66); box(g, P.deep, 0, 168, -1, 128, 130, 60);
  for (const s of [-1, 1]) for (const h of [132, 204]) box(g, P.slate, s*44, h, 37, 9, 26, 5);
  box(g, RIME, 0, 236, 3, 126, 2.6, 58);
  loft(g, STONE, [[235, 47, 45], [243, 39, 37], [262, 33, 31], [280, 26, 25], [290, 11, 11]]); loft(g, RIME, [[277, 27.5, 26.5], [287, 18, 17], [292.5, 6, 6]]); ring(g, STONE, 0, 300, 0, 8, 2.8); box(g, P.deep, 0, 257, 33, 32, 7, 7);
  for (const s of [-1, 1]) { rod(g, STONE, [s*76, 222, 4], [s*82, 160, 24], 18, 16, 8); egg(g, RIME, s*76, 226, 4, 19, 9, 19); egg(g, STONE, s*82, 156, 26, 17, 16, 16); rod(g, STONE, [s*82, 156, 28], [s*15, 141+s*5, 62], 15, 17, 8); egg(g, STONE, s*6, 143+s*8, 64, 14, 11, 13); }
  rod(g, STONE, [0, 162, 64], [0, 24, 64], 6.5, 6.5, 8); box(g, P.slate, 0, 28, 64, 22, 26, 26);
  for (const s of [-1, 1]) { const bell = new T.Group(); bell.position.set(s*10, 28, 64); bell.rotation.z = -s*Math.PI/2; g.add(bell); loft(bell, STONE, [[0, 13, 13], [15, 15, 15], [28, 20, 20], [38, 28, 28]]); }
  box(g, RIME, 0, 41.5, 64, 26, 3, 24);
}

const set: SpotSet = {
  ground: 'street',
  skyline: { at: [60, -12], without: ['future:void-ship'] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, top = y(hero.y), walk = y(floor), drop = top-walk;

    // ---- the twelve, one a year ----
    const ranks: Group[] = []; for (let i = 0; i<12; i++) { const g = k.pin(.318+i*.0745, .708, -.2-i*.05); unbending(g, 501+i); ranks.push(g); }
    { const g = new T.Group(); g.position.set(0, 98+284, 0); g.rotation.z = -.16; ranks[1]!.add(g); loft(g, P.nickel, [[-34, 34, 34], [30, 25, 25]]); ring(g, P.iron, 0, -33, 0, 34, 2.4, true); cord(g, P.iron, [[-33, -30, 4], [-24, -66, 26], [10, -74, 32], [32, -32, 6]], 2); } // the bucket
    { const g = new T.Group(); g.position.set(-50, 98+237, 8); ranks[5]!.add(g); loft(g, P.slate, [[0, 5, 5], [7, 14, 10], [19, 13, 9, -3], [28, 6, 6, -8], [35, 7, 7, -10], [41, 2, 3, -11]]); plate(g, P.slate, [[8, 12], [32, 4], [30, 10], [12, 20]], -4, 8, 0); plate(g, P.brass, [[-16, 34], [-23, 31], [-16, 31]], -1, 2, 0); } // a pigeon
    // Rime on the ground between them, and the drill lines painted across it.
    const field = k.pin(.7, .708, -.4); box(field, P.frost, 0, -2, 120, 2300, 3, 60);

    // ---- under her: this year's plinth, its cornice, its plate with nothing on it, and the planks up its far side ----
    const a = .034, bend = .262, end = .434, wide = x(bend)-x(a), mid = (x(a)+x(bend))/2;
    box(deck, P.slate, mid, top-11, -14, wide, 22, 60); box(deck, P.frost, mid, top-1.3, 7, wide-4, 2.6, 18); box(deck, P.stone, mid, top-27, -18, wide-24, 11, 56);
    for (let i = 0; i<4; i++) box(deck, i%2 ? P.slate : P.stone, x(a)+18+(wide-36)*(i+.5)/4, (top-33+walk+24)/2, -22, (wide-36)/4-2, top-33-walk-24, 50);
    box(deck, P.stone, mid, walk+17, -16, wide-10, 15, 58); box(deck, P.slate, mid, walk+5, -12, wide+8, 12, 62); box(deck, P.frost, mid, walk+25, 12, wide-14, 2, 6);
    box(deck, P.rubbed, mid-20, (top+walk)/2-4, 5, 190, 42, 4); box(deck, P.deep, mid-20, (top+walk)/2-4, 7.4, 176, 31, 2); for (const s of [-1, 1]) for (const q of [-1, 1]) egg(deck, P.brass, mid-20+s*89, (top+walk)/2-4+q*15, 9, 3, 3, 2); // no name on it yet
    { const n = 7, line = (t: number) => walk+3+(drop-3)*(1-t); for (const z of [-26, 0]) { const p: Pt = [x(bend-.004), line(0), z], q: Pt = [x(end), line(1), z], w = Math.hypot(q[0]-p[0], q[1]-p[1]), t = Math.atan2(q[1]-p[1], q[0]-p[0]); box(deck, z ? P.bark : P.scrap, (p[0]+q[0])/2, (p[1]+q[1])/2-5, z, w, 10, 23, 0, t); box(deck, P.linen, (p[0]+q[0])/2, (p[1]+q[1])/2-.6, z+6, w, 1.8, 9, 0, t); }
      for (let i = 1; i<n; i++) { const t = i/n, h = line(t)-10; rod(deck, P.hide, [x(bend+(end-bend)*t), h-9, -46], [x(bend+(end-bend)*t), h-9, 17], 9, 9, 8); mesh(deck, P.gum, new T.CircleGeometry(7, 9), x(bend+(end-bend)*t), h-9, 17.6); if (h-walk>26) box(deck, P.bark, x(bend+(end-bend)*t), (h-18+walk)/2, -14, 26, h-18-walk, 40); } }
    // Its cover, thrown back over the near corner, and the ropes for the hoist; what the mason left when it got dark.
    plate(deck, P.scrap, [[x(a)-26, walk+2], [x(a)-14, top-4], [x(a)+4, top+9], [x(a)+44, top+11], [x(a)+76, top+4], [x(a)+92, top-26], [x(a)+70, top-52], [x(a)+76, top-86], [x(a)+44, walk+20], [x(a)+40, walk]], 17, 6, 2);
    for (let i = 0; i<4; i++) cord(deck, P.stain, [[x(a)+6+i*20, top+5, 25], [x(a)-2+i*22, top-44, 27], [x(a)+4+i*14, walk+10+i*8, 26]], 2.6);
    const kit = k.pin(.304, floor-.004, 2.55); for (const s of [0, 1, 2]) { rod(kit, P.gum, [30+s*17, 6, 0], [38+s*17, 34, 0], 4.5, 4); rod(kit, P.iron, [27+s*17, 6, 0], [22+s*17, -12, 0], 3, 2); } box(kit, P.hide, 44, 0, -8, 90, 12, 20);
    k.ground(-.06, 1.06, floor, P.slate, P.frost);
    for (let u = -.05; u<1.05; u += .052) box(deck, r()<.4 ? P.stone : P.shadow, x(u+.025), walk-25, 5, x(.05)-x(0), 27, 2);
    for (const p of k.perches) { const h = y(p.y)-walk, c = x(p.x); box(deck, P.stone, c, walk+h/2-3, -12, 392, h-4, 16); box(deck, P.slate, c, y(p.y)-6, -8, 412, 12, 20); box(deck, P.frost, c, y(p.y)-1, 3, 408, 2, 4); }
    // Last year's wreath, at the edge of it.
    const wreath = k.pin(.972, floor-.004, 2.55); for (let i = 0; i<16; i++) { const q = i/16*Math.PI*2; egg(wreath, i%3 ? P.moss : P.fern, 40*Math.cos(q), 46+40*Math.sin(q), 0, 15, 9, 9, q+.9); } rod(wreath, P.bark, [-20, 60, -10], [-30, 0, -40], 3); rod(wreath, P.bark, [20, 60, -10], [30, 0, -40], 3); plate(wreath, P.scar, [[-12, 8], [12, 8], [22, -10], [8, -4], [0, -12], [-8, -4], [-22, -10]], 8, 2, 0);
    return {};
  },
};
export default set;
