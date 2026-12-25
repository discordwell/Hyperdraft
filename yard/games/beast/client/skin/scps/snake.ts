import * as THREE from 'three';
import type { Build, Piece, Point } from '../kit.ts';
import { sides } from '../kit.ts';
import { ease, heave, trip } from '../foe-pose.ts';
import { block, plate } from '../man.ts';
import { Spring, clock as steps } from '../fodder/coats.ts';
import { Clock } from '../fodder/nap.ts';
import { dice, faces, rod } from '../fodder/timber.ts';
import { Line, V, Welded, hose, measure, paintMap, rubbed, steelMap, stuff, turned, woodMap, worn } from './scrapyard.ts';

// SCP-8647 (2026-12-24, after its page: https://scp-wiki.wikidot.com/scp-8647, and the painter's picture of it): a snake made of doors,
// each hung on the next, three abreast on the side one sees: steel cell doors, office doors with frosted glass, red fire doors, lift
// gates. Its head is a double door that opens as a mouth on nothing, bolts for teeth. It crawls on the spot, takes a door in at its
// head and drops one at its tail. A frightened snake of doors is one bang. What is locked it lays its head against, and the lock
// falls out.
const { sin, cos, abs, max, min, floor, PI, tan } = Math;

const PAINT = 0xffffff, CELL = stuff('paint', 0x8d9597, .3, 30), CELL_ = stuff('paint', 0x6d777b, .3, 26), FIRE = stuff('paint', 0xc22c22, .16, 30), BLUE = stuff('paint', 0x4e6f80, .25, 30), CREAM = stuff('paint', 0xb9ae90, .1, 30), OAK = stuff('oak', PAINT, 0, 21, .04), TEAK = stuff('oak', 0xb98a6a, 0, 21, .03);
const STEEL = stuff('steel', 0xc6ccd0, .55, 14), DARKER = stuff('steel', 0x70767a, .45, 12), BRASS = stuff('steel', 0xd8a23c, .6, 10, .06), BLACK = stuff('cast', 0x050609, -.8, 1, 0), GLASS = stuff('cast', 0xa9bfc2, .25, 1, .13), CRACK = stuff('cast', 0xf4fbff, 0, 1, .7), LAMP = stuff('cast', 0xffc98a, 0, 1, 1.5);

/** How wide and how high a door is where it is thickest round, and how far off the middle it hangs there. */
const WIDE = 12, HIGH = 17.2, ROUND = 11.8;
/** Its sides, five to a turn: the one to us, one over it and one under it, and two behind, which are seen only where it turns and are plain. */
const FIFTH = 2 * PI / 5;
const ROUNDS = 13;
/** How thick it is at a share of its way from its neck to its tail. */
const THICK = [9.4, 10.8, 11.5, 11.8, 11.8, 11.8, 11.8, 11.8, 11.8, 10.8, 8.8, 6.6, 4.4, 2.2] as const;
const thick = (u: number): number => { const s = min(ROUNDS - 1e-6, max(0, u * ROUNDS)), i = floor(s), k = s - i, e = k * k * (3 - 2 * k); return THICK[i]! + (THICK[i + 1]! - THICK[i]!) * e; };
/** Its rows of doors: 28 of five, and the two in its head, are the 142 of its page. */
const MANY = 28;
/** Which share of the way each row begins at: narrower doors where it is thinner. */
const ROWS: readonly number[] = (() => { const FINE = 560, sum = [0]; for (let i = 0; i < FINE; i++) sum.push(sum[i]! + 1 / thick((i + .5) / FINE)); const all = sum[FINE]!; let i = 0; return Array.from({ length: MANY + 1 }, (_, k) => { while (i < FINE && sum[i]! < all * k / MANY) i++; return i / FINE; }); })();
const row = (n: number): number => { const s = min(MANY - 1e-6, max(0, n)), i = floor(s); return ROWS[i]! + (ROWS[i + 1]! - ROWS[i]!) * (s - i); };

type Lies = readonly Point[];
/** Where its back runs, from its neck to its tail: head low at the left over the bars, one great bow, and round underneath to the front. */
const RESTS: Lies = [[-49, 43, 13], [-31, 64, 11], [-8, 82, 5], [20, 87, -3], [42, 73, -9], [30, 54, -12], [4, 46, -9], [-17, 31, 1], [-3, 13.4, 11], [28, 12.6, 11], [54, 18, -2], [52, 35, -16], [64, 45, -23], [80, 55, -28]];
const REARS: Lies = [[-32, 66, 16], [-15, 76, 12], [4, 87, 5], [25, 87, -4], [41, 72, -9], [28, 53, -12], [3, 45, -9], [-17, 30, 1], [-3, 13.4, 11], [28, 12.6, 11], [54, 18, -2], [52, 35, -16], [64, 47, -23], [79, 59, -28]];
const SWELLS: Lies = [[-34, 84, 16], [-15, 93, 11], [7, 93, 5], [29, 85, -4], [36, 68, -10], [21, 53, -12], [-3, 44, -9], [-20, 29, 1], [-4, 13.4, 11], [28, 12.6, 11], [55, 19, -2], [55, 38, -16], [68, 51, -23], [83, 64, -28]];
const SLAMS: Lies = [[-86, 39, 14], [-63, 47, 13], [-37, 57, 9], [-9, 65, 2], [17, 64, -6], [21, 51, -11], [2, 42, -9], [-17, 29, 1], [-3, 13.4, 11], [28, 12.6, 11], [54, 18, -2], [52, 33, -16], [63, 41, -23], [78, 47, -28]];
const BANGS: Lies = [[-78, 56, 15], [-57, 68, 13], [-32, 78, 9], [-5, 81, 1], [20, 73, -7], [20, 56, -12], [0, 45, -9], [-19, 30, 1], [-3, 13.4, 11], [28, 12.6, 11], [55, 18, -2], [54, 36, -16], [67, 49, -23], [83, 60, -28]];
const OPENS: Lies = [[-72, 34, 13], [-52, 47, 12], [-28, 60, 8], [-2, 69, 1], [21, 65, -7], [23, 51, -11], [3, 43, -9], [-17, 29, 1], [-3, 13.4, 11], [28, 12.6, 11], [54, 18, -2], [52, 33, -16], [63, 41, -23], [78, 47, -28]];
const TRIES: Lies = [[-41, 37, 25], [-27, 47, 23], [-9, 51, 16], [9, 45, 3], [13, 33, -12], ...Array.from({ length: 9 }, (_, i): Point => { const a = -1.75 + i * .86, r = 27 + i * 1; return [2 + r * cos(a), 14 - .3 * i, r * sin(a) * .9]; })];
const COILS: Lies = [[-24, 39, 24], [-6, 41, 22], [11, 39, 14], [17, 36, -2], [3, 32, -15], ...Array.from({ length: 9 }, (_, i): Point => { const a = -2.6 + i * .92, r = 22 + 1.7 * i; return [r * cos(a), max(12.4, 28 - 7 * i) - .5 * max(0, i - 5), r * sin(a) * .9]; })];
/** Flat out: its bends go to and fro over the floor. */
const crawls = (i: number, beat: number): Point => [-58 + i * 10.6, 13 - i * .55 + 1.2 * sin(i * 1.3 - beat), 21 * sin(i * 1.18 - beat) * min(1, .35 + i * .2)];

export const snake: Build = kit => {
  kit.turn(.06);
  const p = new Welded(kit), it = p.bone(), rings = Array.from({ length: MANY }, () => p.bone([0, 0, 0], it)), doors = rings.map(() => [0, 1, -1, 2, -2].map(turn => ({ turn, bone: p.bone([0, 0, 0], it) }))), latches = doors.map(all => p.bone([-3.3, -1.6, .8], all[0]!.bone));
  const head = p.bone([-41, 45, 13], it), jaws = [p.bone([0, 0, 0], head), p.bone([0, 0, 0], head)], lock = p.bone([0, 0, 0], it), bow = p.bone([-1.7, 2, 0], lock), CRACKED = [4, 8, 15], cracks = CRACKED.map(k => p.bone([0, 4.4, 1.05], doors[k]![0]!.bone)), LIT = 5, lamp = p.bone([0, 0, 0], it);
  /** What each door of a row is: the side to us, and the two at its edges. */
  const KINDS = ['office', 'cell', 'office', 'fire', 'gate', 'cell'] as const, kindOf = (k: number, turn: number): 'office' | 'cell' | 'fire' | 'gate' | 'locker' | 'plain' => (abs(turn) === 2 ? 'plain' : CRACKED.includes(k) && turn === 0 ? 'office' : turn === 0 ? (k % 11 === 9 ? 'locker' : KINDS[k % 6]!) : (['cell', 'plain', 'office', 'locker', 'cell', 'fire', 'plain'] as const)[(k * 3 + (turn > 0 ? 1 : 4)) % 7]!);

  p.skin('snake', { paint: worn(kit, paintMap(0xeceae4, .2)), oak: worn(kit, woodMap(0x8a5128), 'polished'), steel: worn(kit, steelMap) }, put => {
    const roll = dice(23), bar = (w: number, h: number, d: number): THREE.BufferGeometry => new THREE.BoxGeometry(w, h, d);
    put.rigid(p.root, BLACK, measure([0, 0, 0], [0, 100, 0]));
    rings.forEach(ring => { put.rigid(ring, BLACK, new THREE.CylinderGeometry(.78, .78, 1.7, 10, 1, true).rotateZ(PI / 2)); });
    doors.forEach((all, k) => { for (const { turn, bone } of all) {
      const kind = kindOf(k, turn), front = turn === 0, latch = latches[k]!, slab = (s: typeof CELL, light = 1): void => { put.rigid(bone, s, block(WIDE, HIGH, 1.4, .34), [0, 0, 0], (x, y, z, nx, ny, nz) => light * rubbed(.35, .1)(x, y, z, nx, ny, nz) * (.86 + .14 * min(1, (y + HIGH / 2) / 6))); };
      /** A raised edge round a field of it. */
      const rim = (s: typeof CELL, x: number, y: number, w: number, h: number, b: number, z = .95): void => { for (const [bw, bh, bx, by] of [[w + 2 * b, b, 0, h / 2 + b / 2], [w + 2 * b, b, 0, -h / 2 - b / 2], [b, h, -w / 2 - b / 2, 0], [b, h, w / 2 + b / 2, 0]] as const) put.rigid(bone, s, tileOf(bw, bh, .62), [x + bx, y + by, z - .45], rubbed(.3, .2)); };
      if (kind === 'cell') {
        const s = k % 4 === 1 ? CELL : CELL_; slab(s); rim(s, 0, 0, WIDE - 1.9, HIGH - 1.9, .62); put.rigid(bone, BLACK, bar(5.8, 4.8, .2), [.2, 4.6, .72]); rim(s, .2, 4.6, 5.8, 4.8, .7, 1.1); for (let i = 0; i < 4; i++) put.rigid(bone, STEEL, rod(.36, [-1.9 + i * 1.4, 2.2, 1], [-1.9 + i * 1.4, 7, 1], .36, 6));
        if (front) { for (const x of [-4.4, 4.4]) for (const y of [-8.6, -4.2, 0, 8.6]) put.rigid(bone, DARKER, new THREE.SphereGeometry(.42, 6, 4), [x, y, 1.05]); put.rigid(latch, STEEL, hose([[0, 1.8, -.1], [-.1, 1.7, 1.3], [0, .6, 1.8], [0, -1.8, 1.8], [-.1, -2.9, 1.3], [0, -3, -.1]], .42, 7, 14)); for (const y of [1.8, -3]) put.rigid(bone, DARKER, turned([[0, 0], [.95, 0], [.95, .3], [0, .4]], 9).rotateX(PI / 2), [-3.3, y - 1.6, .7]); }
      } else if (kind === 'office') {
        const s = k % 5 === 2 ? TEAK : OAK; slab(s); put.rigid(bone, GLASS, bar(6.4, 7.6, .2), [.2, 4.2, .68], (x, y) => .72 + .24 * sin(x * .8 + y * .35) + .2 * min(1, max(0, (y - 1) / 7))); rim(s, .2, 4.2, 6.4, 7.6, .8, 1.05); rim(s, .2, -5, 6.2, 5, .45, .98); put.rigid(bone, s, tileOf(5.2, 4, .5), [.2, -5, .6]);
        if (front) { put.rigid(bone, STEEL, block(1.3, 4, .4, .1), [-3.9, -1.8, .95], rubbed(.3)); put.rigid(latch, STEEL, hose([[-.6, 0, .1], [-.6, 0, 1.3], [0, 0, 1.6], [3, -.1, 1.6]], .4, 7, 10)); }
      } else if (kind === 'fire') {
        slab(FIRE); rim(FIRE, 0, 0, WIDE - 1.7, HIGH - 1.7, .5); put.rigid(bone, DARKER, block(4.6, 1.3, 1.1, .2), [1.6, 7.4, 1.1], rubbed(.4)); if (front) { put.rigid(bone, STEEL, rod(.24, [-.6, 7.4, 1.5], [-3.6, 8.7, 1.1], .24, 6)); for (const x of [-3.7, 3.7]) put.rigid(bone, DARKER, block(1.3, 2.8, 1.2, .25), [x, -2, 1.1], rubbed(.4)); put.rigid(latch, STEEL, rod(.6, [-.7, -.4, 1.5], [7.3, -.4, 1.5], .6, 9)); }
      } else if (kind === 'gate') {
        put.rigid(bone, BLACK, bar(WIDE - .6, HIGH - .6, .3), [0, 0, -.2]); rim(DARKER, 0, 0, WIDE - 1.7, HIGH - 1.7, .85, .9); const X = [-4.2, -1.4, 1.4, 4.2]; for (const x of X) put.rigid(bone, DARKER, bar(.55, HIGH - 1.6, .4), [x, 0, .5]);
        for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) for (const way of sides) put.rigid(bone, STEEL, bar(.42, 5.2, .28).rotateZ(way * .58), [(X[i]! + X[i + 1]!) / 2, -6.6 + j * 4.4, .78 + way * .1]); if (front) put.rigid(latch, STEEL, block(1.5, 3, 1.1, .3), [-1.2, 0, .8], rubbed(.4));
      } else if (kind === 'locker') {
        slab(front ? BLUE : CELL_); rim(front ? BLUE : CELL_, 0, 0, WIDE - 1.9, HIGH - 1.9, .5); for (const y of [7, 5.7, 4.4, -6]) { put.rigid(bone, BLACK, bar(5.4, .5, .2), [0, y, .72]); put.rigid(bone, front ? BLUE : CELL_, bar(5.8, .3, .7).rotateX(.5), [0, y + .42, .9]); } if (front) { put.rigid(bone, BRASS, turned([[0, 0], [1.1, 0], [1.1, .4], [.5, .6], [0, .6]], 12).rotateX(PI / 2), [0, 0, .7]); put.rigid(latch, STEEL, block(1.2, 3.2, 1, .25), [-.6, 0, .6], rubbed(.4)); }
      } else { const s = [CREAM, BLUE, CELL, CELL_, FIRE][(k * 2 + abs(turn) * 3 + (turn < 0 ? 1 : 0)) % 5]!; slab(s, .9); rim(s, 0, 4.6, 6.4, 6.6, .5); rim(s, 0, -4.6, 6.4, 6.6, .5); }
      if (abs(turn) === 2) continue;
      // Its hinges, by which the next one hangs on it.
      for (const y of [-6, 6]) { put.rigid(bone, STEEL, rod(.62, [WIDE / 2, y - 1.4, .75], [WIDE / 2, y + 1.4, .75], .62, 7)); if (front) put.rigid(bone, STEEL, block(2.2, 2.6, .35, .08), [WIDE / 2 - 1.3, y, .85], rubbed(.3)); }
    } });
    // A pane that has gone, in lines from where it was struck.
    cracks.forEach((bone, k) => { for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI + .3 * roll(), l = 1.8 + 2 * roll(), b = a + .5 * (roll() - .5); put.rigid(bone, CRACK, plate([[-.07, 0], [.07, 0], [.02, l]], .06, 0).rotateZ(a), [0, 0, 0]); put.rigid(bone, CRACK, plate([[-.05, 0], [.05, 0], [.01, l * .8]], .06, 0).rotateZ(b), [-sin(a) * l * .5, cos(a) * l * .5, 0]); if (i % 2 === k % 2) put.rigid(bone, CRACK, bar(1.2, .09, .06).rotateZ(a), [-sin(a) * l * .42, cos(a) * l * .42, 0]); } });
    put.rigid(lamp, LAMP, bar(WIDE * .9, HIGH * .92, .2));

    // Its head: two steel doors cut to a point, each folded over a ridge, and nothing between them but the dark.
    const LONG = 35, NECK = 12.4, side = (x: number): number => 10.4 - 6.2 * x / LONG, top = (x: number): number => NECK - 1.2 * x / LONG - 7.4 * (x / LONG) ** 1.7;
    jaws.forEach((jaw, k) => {
      const up = k === 0 ? 1 : -1, flip = (g: THREE.BufferGeometry): THREE.BufferGeometry => { if (up > 0) return g; const s = g.index === null ? g : g.toNonIndexed(), P = s.getAttribute('position'), N = s.getAttribute('normal'); for (let i = 0; i < P.count; i += 3) { const [a, b] = [i + 1, i + 2], q = [P.getX(a), P.getY(a), P.getZ(a), N.getX(a), N.getY(a), N.getZ(a)] as const; P.setXYZ(a, P.getX(b), P.getY(b), P.getZ(b)); N.setXYZ(a, N.getX(b), N.getY(b), N.getZ(b)); P.setXYZ(b, q[0], q[1], q[2]); N.setXYZ(b, q[3], q[4], q[5]); } for (let i = 0; i < P.count; i++) { P.setY(i, -P.getY(i)); N.setY(i, -N.getY(i)); } return s; };
      const LEAN = .4, TURN = .176, leaf = (g: THREE.BufferGeometry, z: 1 | -1): THREE.BufferGeometry => flip((z > 0 ? g : g.rotateY(PI)).rotateX(z * -LEAN).rotateY(z * -TURN).translate(0, 0, z * 10.2));
      // In its own plane the leaf lies with its neck at the right, its point at the left.
      const cut: [number, number][] = [[-LONG, .25], [0, .25], [0, NECK], [-5, NECK - .1], [-LONG * .55, 10], [-LONG * .86, 6.4], [-LONG, 3.8]], mirrored = cut.map(([x, y]): [number, number] => [-x, y]).reverse();
      for (const z of [1, -1] as const) {
        put.rigid(jaw, CELL, leaf(plate(z > 0 ? cut : mirrored, 1.5, .36), z), [0, 0, 0], rubbed(.4, .1)); if (z < 0) continue;
        // Its edge raised all round, a barred window, rivets, the bolts of its hinges.
        const inner = cut.map(([x, y]): [number, number] => [x * .95 - .8, y * .86 + .75]); for (let i = 0; i < cut.length; i++) { const [a, b] = [inner[i]!, inner[(i + 1) % cut.length]!]; put.rigid(jaw, CELL, leaf(rod(.4, [a[0], a[1], .8], [b[0], b[1], .8], .4, 6), z), [0, 0, 0], () => 1.12); }
        put.rigid(jaw, BLACK, leaf(plate([[-17.6, 5], [-8.4, 5.4], [-8.4, 9.8], [-16.4, 8.6]], .3, 0).translate(0, 0, .75), z)); for (let i = 0; i < 5; i++) put.rigid(jaw, STEEL, leaf(rod(.42, [-16 + i * 1.75, 4.8, 1.05], [-16 + i * 1.75, 9 + i * .22, 1.05], .42, 6), z)); for (const [a, b] of [[[-18, 4.7], [-8, 5]], [[-8, 5], [-8, 10.2]], [[-8, 10.2], [-16.7, 9]], [[-16.7, 9], [-18, 4.7]]] as const) put.rigid(jaw, CELL, leaf(rod(.55, [a[0], a[1], .9], [b[0], b[1], .9], .55, 6), z));
        put.rigid(jaw, STEEL, leaf(hose([[-20.4, 2.6, .6], [-20.4, 2.6, 2.2], [-21.4, 2.7, 2.8], [-26, 2.7, 2.7], [-27, 2.7, 2.1], [-27, 2.7, .5]], .55, 8, 16), z)); for (let i = 0; i < 6; i++) put.rigid(jaw, DARKER, leaf(new THREE.SphereGeometry(.42, 6, 4).translate(-3 - i * 5.4, i === 5 ? 1.5 : 1.5, .85), z));
        for (const y of [3.4, 8.6]) { put.rigid(jaw, STEEL, leaf(rod(.95, [.3, y - 1.8, .8], [.3, y + 1.8, .8], .95, 9), z)); put.rigid(jaw, STEEL, leaf(block(3.6, 3, .5, .1).translate(-1.8, y, .95), z)); }
      }
      // Over the ridge from one leaf to the other, and dark on the side the other half shuts on.
      const at = (x: number, z: 1 | -1, t: number): Point => { const g = leaf(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([(z > 0 ? -1 : 1) * x, t, 0, 0, 0, 0, 0, 0, 0], 3)).setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3)).setIndex([0, 1, 2]), z), q = g.getAttribute('position'), n = up > 0 ? 0 : 0; return [q.getX(n), q.getY(n), q.getZ(n)]; };
      const XS = [0, 5, LONG * .55, LONG * .86, LONG], HS = [NECK, NECK - .1, 10, 6.4, 3.8], over: Point[][] = [], under: Point[][] = [], order = (q: Point[]): Point[] => (up > 0 ? q : [...q].reverse());
      for (let i = 0; i < XS.length - 1; i++) { const [a, b, c, d] = [at(XS[i]!, 1, HS[i]!), at(XS[i + 1]!, 1, HS[i + 1]!), at(XS[i + 1]!, -1, HS[i + 1]!), at(XS[i]!, -1, HS[i]!)]; over.push(order([a, d, c, b])); const [e, f, g, h] = [at(XS[i]!, 1, .4), at(XS[i + 1]!, 1, .4), at(XS[i + 1]!, -1, .4), at(XS[i]!, -1, .4)]; under.push(order([e, f, g, h])); }
      over.push(order([at(LONG, 1, .3), at(LONG, 1, 3.8), at(LONG, -1, 3.8), at(LONG, -1, .3)])); under.push(order([at(0, 1, .3), at(0, -1, .3), at(0, -1, NECK), at(0, 1, NECK)]));
      put.rigid(jaw, CELL_, faces(over), [0, 0, 0], () => .8); put.rigid(jaw, BLACK, faces(under));
      // Bolts for teeth, shot out of the edge.
      for (let i = 0; i < 6; i++) { const x = 5 + (i + (up > 0 ? 0 : .5)) * 4.9; if (x > LONG - 2) continue; for (const z of [1, -1]) { const s = side(x) * .9 * z; put.rigid(jaw, STEEL, rod(.62, [-x, up * .6, s], [-x, up * -2.3, s], .5, 8)); } }
    });
    put.rigid(head, BLACK, new THREE.SphereGeometry(1, 14, 10).scale(7, 9.4, 8.4), [1, 0, 0]); put.rigid(head, DARKER, new THREE.TorusGeometry(10.2, 1.1, 7, 20).rotateY(PI / 2), [1.4, 0, 0]);
    // The padlock that falls out of whatever it has laid its head against.
    put.rigid(lock, BRASS, block(5.6, 5, 2.2, .5), [0, -1, 0], rubbed(.4)); put.rigid(lock, BLACK, turned([[0, 0], [.6, 0], [.6, .2], [0, .2]], 8).rotateX(PI / 2), [0, -1, 1.1]); put.rigid(lock, BLACK, bar(.4, 1.6, .2), [0, -1.8, 1.15]); put.rigid(bow, STEEL, hose([[0, -1, 0], [0, 2.2, 0], [.7, 3.6, 0], [1.7, 4.1, 0], [2.7, 3.6, 0], [3.4, 2.2, 0], [3.4, 1.4, 0]], .55, 8, 18));
  });

  const now: [number, number, number][] = RESTS.map(q => [...q]), line = new Line(RESTS.length), clock = new Clock(), dt = steps(), nod = new Spring(), wags = new Spring();
  const P = Array.from({ length: MANY + 1 }, () => V()), T = P.map(() => V()), S = P.map(() => V()), U = P.map(() => V()), EDGE = tan(FIFTH / 2);
  const A = V(), B = V(), C = V(), X = V(), Y = V(), Z = V(), D = V(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), turnBy = new THREE.Quaternion(), AXIS = V(0, 1, 0);
  // Where the lock was as it came off.
  const FROM = V(); let fell = false, was = 0, since = -9, blows = 0, all = false, flow = 0, before = 0, struckAt = -9, bang = -9, feared = 0;
  kit.face(head as unknown as Piece, 1.05);

  kit.move((time, attack, hit) => {
    const { down, flees, eyes, own, across } = kit.mood, still = time === 0, t = clock.at(time), d = dt(time);
    const penned = max(kit.wears('penned', time), kit.wears('shoves', time)), rears = kit.stands('braced', time) * (1 - .8 * penned), swells = kit.stands('braced_2', time) * (1 - .8 * penned), sleeps = kit.stands('sleeps', time), shoves = kit.stands('shoves', time) * heave(time * 1000), runs = min(1, max(0, flees)), out = min(1, max(0, -flees)), fright = min(1, max(0, eyes - 1) * 2.4), spent = kit.wears('spent_gas', time);
    const lays = own > 0 ? trip(own, 0, .24, .62, .98) : 0, blow = own > 0 ? 0 : max(0, min(1, attack)); if (rears + swells > .1) all = swells > rears;
    if (blow > .06 && before <= .06) struckAt = t; before = blow; if (hit > .05 && was <= .05 && !still) { since = t; blows++; } was = hit; if (fright > .3 && feared <= .3) bang = t; feared = fright;
    const struck = still ? 9 : t - since, calm = (1 - rears) * (1 - swells) * (1 - blow) * (1 - sleeps) * (1 - runs) * (1 - out) * (1 - down) * (1 - lays) * (1 - fright), beat = t * 13;

    // Where its back runs.
    const to = (l: Lies, share: number): void => { if (share > 0) now.forEach((a, i) => { for (const k of [0, 1, 2] as const) a[k] += (l[i]![k] - a[k]) * share; }); };
    to(RESTS, 1); to(REARS, rears); to(SWELLS, swells); to(TRIES, penned * (1 - down)); to(COILS, max(down, sleeps)); to(OPENS, lays); to(all ? BANGS : SLAMS, blow);
    if (runs + out > 0) now.forEach((a, i) => { const c = crawls(i, beat), s = min(1, (runs + out) * 1.15); for (const k of [0, 1, 2] as const) a[k] += (c[k] - a[k]) * s; });
    // A cell he has shut stands behind it: it whips round to that one, its tail as far back as it is long.
    const stays = own > 0 ? max(-52, min(52, -across * 100)) : 0, round = own > 0 && across > 0 ? PI * trip(own, 0, .2, .66, .98) : 0, [rc, rs] = [cos(round), sin(round)], breath = still ? 0 : sin(t * 1.1), last = now.length - 1;
    line.at.forEach((v, i) => {
      const [x, y, z] = now[i]!, u = i / last, loose = (1 - u) ** 1.4, alive = still ? 0 : 1;
      v.set(x, y, z);
      v.y += alive * ((.9 * breath + 1.1 * sin(t * 1.5 - i * .8)) * (.3 + loose) * (calm + .5 * penned) + .22 * sin(t * 63 + i * 2) * swells) + (y > 20 ? -2.4 * fright * (1 - runs) : 0);
      v.x += alive * (1.6 * sin(t * .9 - i * .6) * loose * calm + .5 * sin(t * 71 + i) * swells * loose) + 9 * hit * loose - 4 * shoves * loose; v.y += 4 * hit * sin(i * 1.1 + 1);
      // In the cage it goes at the lock, very gently.
      if (i < 3 && penned > 0) { const w = penned * (1 - down) * (1 - blow), tries = sin(t * 5.6) * trip((t / 2.9) % 1, .25, .35, .6, .7); v.x += w * (1 - i / 3) * (-2.4 * trip((t / 2.9) % 1, .12, .3, .7, .85) + .7 * tries); v.y += w * (1 - i / 3) * tries; }
      if (own > 0) v.set(v.x * rc + v.z * rs + stays * ease(u, .05, .6), v.y, v.z * rc - v.x * rs);
    });
    // A door comes in at its head, and one is gone at its tail.
    flow += d * (still ? 0 : (.22 + .3 * max(0, sin(t * 1.5)) ** 2) * (calm + .6 * (rears + swells) * (1 - blow) + .3 * penned * (1 - down)) + 2.2 * (runs - out));
    const shift = flow - floor(flow), first = floor(flow);
    for (let i = 0; i <= MANY; i++) { const u = row(max(0, i - 1 + shift)); line.on(u, P[i]!); line.way(u, T[i]!); }
    // Which way each row looks: to us, and round every bend without a twist.
    for (let i = 0; i <= MANY; i++) { const s = S[i]!; if (i === 0) s.set(0, 0, 1); else s.copy(S[i - 1]!).addScaledVector(AXIS_Z, .5); s.addScaledVector(T[i]!, -s.dot(T[i]!)); if (s.lengthSq() < 1e-4) s.set(1, 0, 0); s.normalize(); U[i]!.crossVectors(s, T[i]!).normalize(); }

    // The stage has it stop short of him by as much as its neck goes out.
    kit.reaches(all ? -105 : -111);
    const beaten = t - struckAt, shutBang = t - bang;
    for (let i = 0; i < MANY; i++) {
      const k = ((i - first) % MANY + MANY) % MANY, u0 = row(max(0, i - 1 + shift)), u1 = row(i + shift), r0 = thick(u0), r1 = thick(u1), fade = min(1, (i + shift) * 1.4) * min(1, (MANY - i - shift) * 1.2), ring = rings[k]!;
      A.copy(P[i]!); B.copy(P[i + 1]!); X.copy(B).sub(A); const gap = X.length() || .01; X.divideScalar(gap); Z.copy(S[i]!).addScaledVector(X, -S[i]!.dot(X)).normalize(); Y.crossVectors(Z, X); ring.position.copy(A).add(B).multiplyScalar(.5); ring.quaternion.setFromRotationMatrix(m.makeBasis(X, Y, Z)); ring.scale.set(gap * 1.1, (r0 + r1) / 2, (r0 + r1) / 2).multiplyScalar(max(.0001, fade));
      if (i === LIT) { lamp.position.copy(ring.position).addScaledVector(Z, .8 * r0); lamp.quaternion.copy(ring.quaternion); lamp.scale.set(gap / WIDE, r0 / ROUND, 1).multiplyScalar(sleeps > .4 ? 1 : .0001); }
      // How far each stands open: never quite shut at rest; one bang in a fright; thrown open and to again as it strikes.
      const wave = still ? 0 : .06 + .05 * sin(t * 1.7 - i * .7), slam = blow <= 0 || still ? 0 : (all ? 1.5 * trip(beaten - i * .002, 0, .08, .17, .23) : 1.35 * trip((beaten - i * .011) % .3, 0, .06, .1, .16) * (i < MANY * .6 ? 1 : .3)) * min(1, blow * 2);
      const ajar = (wave * (calm + penned + rears) + (.26 + .16 * sin(t * 31 + k * 2.1)) * swells * (still ? 0 : 1) + .16 * runs * abs(sin(beat + k * 1.9))) * (1 - fright * (1 - runs)) * (1 - down) + slam + .7 * hit * abs(sin(k * 1.7)) + (sleeps > 0 && i === LIT ? .8 * sleeps : 0) + (shutBang < .12 && !still ? .5 * (1 - shutBang / .12) : 0) + .25 * shoves * abs(sin(k * 2.3));
      for (const { turn, bone } of doors[k]!) {
        const a = turn * FIFTH, c = cos(a), s = sin(a); C.copy(S[i]!).multiplyScalar(c).addScaledVector(U[i]!, s); D.copy(S[i + 1]!).multiplyScalar(c).addScaledVector(U[i + 1]!, s);
        X.copy(A).addScaledVector(C, r0); Y.copy(B).addScaledVector(D, r1); bone.position.copy(X).add(Y).multiplyScalar(.5); X.subVectors(Y, X); const w = max(X.length(), .34 * gap); if (X.dot(B.clone().sub(A)) < 0) X.copy(B).sub(A); X.normalize(); Z.copy(C).add(D); Z.addScaledVector(X, -Z.dot(X)).normalize(); Y.crossVectors(Z, X); bone.quaternion.setFromRotationMatrix(m.makeBasis(X, Y, Z));
        const sx = w / WIDE * 1.04, sz = (r0 + r1) / 2 / ROUND, open = max(0, ajar) * (turn === 0 || sleeps === 0 ? 1 : 0); bone.scale.set(sx, sz * 2 * EDGE * ROUND / HIGH * 1.03, sz).multiplyScalar(max(.0001, fade));
        // It turns on the edge that is hung on the next one.
        const swing = min(1.75, open) * (bone.position.y < 9 && Z.y < -.2 ? .15 : 1); if (swing > .001) { const half = w / 2 * 1.04; bone.position.addScaledVector(X, half * (1 - cos(swing))).addScaledVector(Z, half * sin(swing)); bone.quaternion.multiply(turnBy.setFromAxisAngle(AXIS, swing)); }
      }
      const latch = latches[k]!, lifts = still ? 0 : max(rears, swells) * max(0, sin(t * 7 - i * .5)) ** 3 + .7 * swells * abs(sin(t * 27 + k)) + .9 * hit + min(1, slam) + .5 * penned * (k % 5 === 0 ? max(0, sin(t * 11)) : 0) * (1 - down); latch.rotation.set(-.55 * lifts, 0, kindOf(k, 0) === 'office' ? .6 * lifts : 0);
    }
    cracks.forEach((bone, i) => { bone.scale.setScalar(blows > i ? (blows === i + 1 && struck < .12 ? .3 + 6 * struck : 1) : .0001); bone.rotation.z = i * 1.3; });

    // Its head, on the end of all that.
    const aims: Point = [-.72, -.66, .22], mixDir = (d_: Point, share: number): void => { for (const k of [0, 1, 2] as const) aims[k] += (d_[k] - aims[k]) * share; };
    mixDir([-1, -.12, .28], rears); mixDir([-1, .2, .34], swells); mixDir([-1, -.42, .3], penned * (1 - down)); mixDir([-1, -.32, .4], max(down, sleeps)); mixDir([-1, -.5, .12], lays); mixDir(all ? [-1, -.38, .16] : [-1, -.24, .14], blow); mixDir([-1, -.03, .2], max(runs, out));
    line.on(0, head.position); X.set(aims[0] * rc + aims[2] * rs, aims[1], aims[2] * rc - aims[0] * rs).normalize(); D.copy(X); X.negate(); Z.set(.1, .12, 1).addScaledVector(X, -Z.set(.1, .12, 1).dot(X)).normalize(); Y.crossVectors(Z, X); head.quaternion.setFromRotationMatrix(m.makeBasis(X, Y, Z));
    const swings = nod.to((still ? 0 : .07 * sin(t * 1.5 - .4) * calm) + .55 * hit - .1 * fright, d, 17, .45), tips = wags.to(still ? 0 : .09 * sin(t * .9) * calm + .16 * penned * (1 - down) * sin(t * 5.6) * trip((t / 2.9) % 1, .25, .35, .6, .7), d, 20, .4); head.quaternion.multiply(q.setFromEuler(EU.set(tips, 0, -swings)));
    const gap = max(0, (.1 + (still ? .05 : .05 * sin(t * 1.5))) * calm + .3 * rears + .52 * swells + (still ? 0 : .03 * sin(t * 60) * swells) + .1 * penned * (1 - down) + .3 * lays * (1 - trip(own, .3, .36, .44, .5)) + .1 * runs + .3 * hit + (blow > 0 ? .62 * blow * (all ? .6 + .4 * sin(beaten * 25) : trip((beaten + .02) % .3, 0, .05, .1, .15)) : 0)) * (1 - fright * (1 - runs)) * (1 - .9 * max(down, sleeps));
    jaws[0]!.rotation.z = -gap; jaws[1]!.rotation.z = gap;

    if (own <= .3) fell = false;
    // The lock it has opened: out it falls; and after that it hangs from its neck.
    const falls = own > .3 ? (own - .3) * 1.1 : 0; if (own > .3) { if (!fell) { fell = true; FROM.copy(line.at[0]!).addScaledVector(D, 28); } A.copy(FROM); lock.position.set(A.x - 6 * falls * Math.sign(FROM.x), max(3, A.y - 6 + 12 * falls - 190 * falls * falls), A.z + 9); lock.rotation.set(0, .3, -1.4 * min(1, falls * 3)); lock.scale.setScalar(own < .97 ? 1.15 : .0001); bow.rotation.y = -1; } else if (spent > .5) { C.copy(P[3]!).addScaledVector(S[3]!, thick(row(2)) + 2.4); lock.position.copy(C); lock.position.y -= 5; lock.rotation.set(0, .2, .12 + (still ? 0 : .2 * sin(t * 2.1)) + .6 * hit); lock.scale.setScalar(.95); bow.rotation.y = -.7; } else lock.scale.setScalar(.0001);
    // It lies on the floor, whatever the kit tips.
    it.rotation.set(-.1 * attack, (still ? 0 : .02 * sin(t * .7)) + 2.9 * ease(out, .1, .9), .15 * hit - .08 * attack);
  });
};
const AXIS_Z = V(0, 0, 1), EU = new THREE.Euler();
/** A strip with its front edges cut, its back open. */
function tileOf(w: number, h: number, thick_: number): THREE.BufferGeometry {
  const e = min(w, h, thick_) * .4, X = w / 2, Y = h / 2, x = X - e, y = Y - e, f: Point[] = [[-x, -y, thick_], [x, -y, thick_], [x, y, thick_], [-x, y, thick_]], b: Point[] = [[-X, -Y, 0], [X, -Y, 0], [X, Y, 0], [-X, Y, 0]];
  return faces([f, ...[0, 1, 2, 3].map(k => [b[k]!, b[(k + 1) % 4]!, f[(k + 1) % 4]!, f[k]!])]);
}
