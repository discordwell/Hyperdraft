import * as THREE from 'three';
import type { Build } from '../kit.ts';
import { Clay, type V3 } from './clay.ts';
import { Creature, lensOf, type Flesh, type Shape, type Look, type Paint, lit, mixed, step } from './hide.ts';
import { Gait, toward } from './gait.ts';
import { ringing, rings as ringsOn } from './rings.ts';
import { ease, trip } from '../foe-pose.ts';

// SCP-939 (2026-12-24, after its painting): a hunter as big as a horse, bare skin over ribs, no eyes, and two ears as long as its neck and its
// head. All it does it does with those: it stands frozen in the middle of a step, a forepaw up, and only they go after what was loud,
// one and then the other; the pale rings of a sound run into them, one for each bite it will bite; it has heard him, both ears
// on him; it is down in front with its jaw open before it leaps; it leaps; in a fright it is up on its hind legs with both paws
// on its ears, as asked for ("in number 6 of SCP-939 it holds its ears shut with both paws", 2026-12-24); and in a cage it lies with its ears out
// over the top.
const { sin, cos, PI, min, max, abs, sqrt, exp } = Math;

/** Its bones, the near ones before the far. */
const B = { pelvis: 0, loin: 1, back: 2, chest: 3, neck: 4, nape: 5, head: 6, jaw: 7, tail: 8, scapula: 13, arm: 14, fore: 15, hand: 16, toes: 17, thigh: 18, shin: 19, foot: 20, claws: 21, ear: 31, eartip: 32 } as const;
const FAR = 9;
const other = (bone: number): number => (bone >= 31 ? (bone > 32 ? bone - 2 : bone + 2) : bone >= 22 ? bone - FAR : bone >= 13 ? bone + FAR : bone);

/** Where each bone begins as it stands in clay: straight on all four, its head to the left. */
const at: V3[] = [[38, 69, 0], [24, 71, 0], [9, 68, 0], [-6, 66, 0], [-17, 63, 0], [-31, 60.5, 0], [-46, 60.5, 0], [-55, 54, 0], [47, 68, 0], [55, 58, 0], [61, 46, 0], [68, 33, 0], [76, 22, 0],
  [-3, 79, 5], [-12, 59, 8.5], [8, 42.5, 11], [-7, 17.5, 11], [-14, 4, 11.4], [38, 68, 7.5], [33, 45, 11], [51, 28, 10], [45, 4.4, 10.5]];
const REST: readonly V3[] = [...at, ...at.slice(13).map(([x, y, z]): V3 => [x, y, -z]), [-50, 68.4, 7.4], [-50, 96, 7.4], [-50, 68.4, -7.4], [-50, 96, -7.4]];

/** The tints of the clay. */
const T = { hide: 0, paw: 1, red: 2 } as const;

function body(): Clay {
  const c = new Clay();
  // Its chest, deep and narrow, the belly drawn up behind it, and the hips.
  c.lump(B.chest, [-11, 62.4, 0], [2, 60, 0], 15.2, 18, { wide: [.61, .555], soft: 6 });
  c.lump(B.back, [2, 60, 0], [17, 62.6, 0], 18, 15, { wide: [.555, .6], soft: 6 });
  c.lump(B.loin, [17, 63.4, 0], [31, 69.6, 0], 13.8, 7, { wide: [.6, .78], soft: 5 });
  c.lump(B.pelvis, [28, 70, 0], [46, 68, 0], 7.4, 6.8, { wide: [.96, 1.06], soft: 5 });
  c.lump(B.pelvis, [25, 74.4, 0], [42, 74, 0], 2.6, 3, { wide: [2, 2.2], soft: 4 });
  // The spine under the skin, a knob for each bone of it.
  for (let i = 0; i < 14; i++) { const t = i / 13, x = -9 + 54 * t, y = 79.6 - 3 * sin(PI * min(1, t * 1.6)) - 2.6 * step(t, .3, .6) + 1.8 * step(t, .6, .82) - 3 * step(t, .88, 1); c.lump(x < 0 ? B.chest : x < 14 ? B.back : x < 28 ? B.loin : B.pelvis, [x - .6, y - 1.5, 0], [x + 1.4, y - 1.7, 0], 1.9, 1.5, { wide: 1.15, soft: 1.8 }); }
  c.lump(B.chest, [-8, 77, 0], [6, 74.6, 0], 2, 1.7, { wide: 1.8, soft: 3 }); c.lump(B.loin, [6, 74.6, 0], [32, 75, 0], 1.7, 1.8, { wide: 1.9, soft: 3 });
  for (const s of [1, -1]) {
    const o = (bone: number): number => (s > 0 ? bone : other(bone)), z = (v: number): number => s * v;
    // The edge of the ribs, and the hollow of the flank behind it.
    c.cord(B.back, [[4, 44, z(3.4), 1.4], [15, 48.6, z(5.8), 1.5], [24, 55.6, z(7), 1.3]], { soft: 3 });
    // The shoulder blade under the skin, its ridge, and the muscles round the shoulder.
    c.lump(o(B.scapula), [-.6, 75.4, z(6)], [-11, 60, z(8.6)], 7.4, 6, { wide: [.44, .6], soft: 3.4 });
    c.cord(o(B.scapula), [[1.4, 79.6, z(4), 2.2], [-5, 72, z(8.8), 1.9], [-12.4, 60.6, z(10.8), 3.4]], { soft: 3 });
    c.lump(o(B.scapula), [3, 75, z(6.4)], [-4, 62, z(10)], 1.8, 3, { soft: 2 });
    c.lump(B.chest, [-16, 58, z(4.6)], [-10, 48.6, z(4)], 5, 4, { soft: 3.6 });
    c.lump(o(B.arm), [-12, 59.6, z(9.4)], [5, 45, z(11.4)], 5.6, 2.8, { wide: .82, soft: 2.4 });
    c.lump(o(B.arm), [-2.6, 67, z(8.6)], [7.6, 45, z(10.6)], 5, 2.6, { wide: .74, soft: 2.2 });
    c.lump(o(B.arm), [-11, 55, z(9.4)], [4, 42, z(10.4)], 3.4, 1.9, { soft: 1.8 });
    // The point of its elbow, a forearm all bone and tendon.
    c.lump(o(B.fore), [10.4, 44.4, z(10.8)], [7.8, 41, z(11)], 2.2, 2.8, { soft: 1.8 });
    c.lump(o(B.fore), [6.6, 41, z(11.6)], [0, 30, z(11.4)], 3.4, 2, { wide: .84, soft: 1.8 });
    c.lump(o(B.fore), [8.6, 40.6, z(10)], [1.6, 29, z(10.2)], 2.6, 1.6, { soft: 1.6 });
    c.lump(o(B.fore), [0, 30, z(11)], [-6.4, 18.6, z(11)], 2, 1.7, { wide: 1.15, soft: 1.6 });
    c.lump(o(B.fore), [1.6, 29, z(9.8)], [-4.6, 19, z(9.6)], .9, .8, { soft: .9 });
    c.lump(o(B.fore), [-1, 31, z(12.8)], [-6.8, 19, z(12.4)], .9, .7, { soft: .9 });
    foot(c, o(B.hand), o(B.toes), [-7, 17.5, z(11)], [-14, 4.2, z(11.4)], z(1), 2.5, .42);
    // The hip bone, the thigh flat and hard in three cords, a hollow at its knee, the tendon free of the shin.
    c.cord(B.pelvis, [[29.6, 76, z(2.6), 1.6], [32.6, 77.6, z(5.8), 2.2], [37, 74.4, z(7.4), 1.8], [47, 71.6, z(5.6), 1.7]], { soft: 1.8 });
    c.lump(o(B.thigh), [38.6, 67, z(7)], [34.6, 48, z(10.6)], 7, 3.4, { wide: .5, soft: 3.4 });
    c.lump(o(B.thigh), [32.6, 70, z(7.4)], [31.8, 47.6, z(11.2)], 4.4, 2.5, { wide: .74, soft: 1.8 });
    c.lump(o(B.thigh), [39.4, 71, z(8)], [37.4, 47, z(11.6)], 4.6, 2.2, { wide: .74, soft: 1.8 });
    c.lump(o(B.thigh), [46, 67, z(6.6)], [43, 46, z(10.2)], 4, 1.9, { wide: .74, soft: 1.8 });
    c.lump(o(B.shin), [31.4, 46.6, z(11.2)], [33, 43.2, z(11.2)], 2.7, 2.6, { soft: 1.8 });
    c.lump(o(B.shin), [33.6, 44, z(11.2)], [43.6, 35, z(10.7)], 2.9, 1.9, { wide: .9, soft: 1.8 });
    c.lump(o(B.shin), [38.6, 46.6, z(10.4)], [46.6, 35, z(10)], 3.2, 1.2, { wide: .8, soft: 1.6 });
    c.lump(o(B.shin), [43.6, 35, z(10.6)], [50, 28.8, z(10.2)], 1.9, 1.8, { soft: 1.4 });
    c.lump(o(B.shin), [46.6, 35, z(9.8)], [53.8, 29, z(9.8)], 1, 1.4, { soft: .8 });
    foot(c, o(B.foot), o(B.claws), [51, 28, z(10)], [45, 4.6, z(10.5)], z(1), 2.4, .42);
    // Its neck: two cords from behind the ears to the breast, and the windpipe between them.
    c.cord(B.neck, [[-10, 72, z(4), 4.6], [-20, 67.4, z(4.8), 3.6], [-31, 65, z(4.4), 3.2]], { soft: 2.6 });
    c.lump(B.nape, [-31, 65, z(4.4)], [-46, 64.6, z(4.8)], 3.2, 3.2, { soft: 2.6 });
    c.lump(B.neck, [-15, 51, z(2.6)], [-31, 57.4, z(6)], 2.6, 2, { soft: 1.6 });
    c.lump(B.nape, [-31, 57.4, z(6)], [-46, 61, z(7)], 2, 2.2, { soft: 1.6 });
    c.lump(B.chest, [-18, 60, z(9.4)], [-22, 55, z(9)], 2.4, 2, { soft: 3, cut: true });
    c.lump(B.loin, [30, 62, z(9.6)], [28, 59, z(9.4)], 2.8, 1.6, { soft: 4, cut: true });
  }
  c.lump(B.neck, [-13, 60.5, 0], [-30, 60.4, 0], 9.4, 6.4, { wide: [.72, .84], soft: 4 });
  c.lump(B.nape, [-30, 60.4, 0], [-45, 60.6, 0], 6.4, 6.2, { wide: [.84, .98], soft: 4 });
  c.lump(B.neck, [-16, 50, 0], [-31, 53.8, 0], 2.6, 2.2, { soft: 1.8 });
  c.lump(B.nape, [-31, 53.8, 0], [-47, 54.4, 0], 2.2, 2.2, { soft: 1.8 });
  // The tail, a whip.
  const tail = [[45, 69, 3], [55, 58, 2.3], [61, 46, 1.9], [68, 33, 1.5], [76, 22, 1.1], [87, 14, .5]] as const;
  tail.slice(1).forEach(([x, y, r], i) => { const [a, b, q] = tail[i]!; c.lump(B.tail + i, [a, b, 0], [x, y, 0], q, r, { soft: 1.6 }); });
  skull(c);
  return c;
}

/** How long each toe is. */
const LONG = [8.4, 10.8, 10.6, 8.6] as const;
/** The cords of its muscles under the skin: they run out from a joint like the ribs of a fan, `many` to a full turn round it. */
const fan = (x: number, y: number, cx: number, cy: number, many: number): number => { const u = Math.atan2(y - cy, x - cx) * many / (2 * PI) + .22 * sin(.31 * x + .23 * y), d = abs(u - Math.round(u)) * 2; return sqrt(1 - .93 * d * d) - .62; };
/** Those of its shoulders and its forearms, its haunches and its shins, each from the joint they hang on. */
function cords(x: number, y: number, w: number): number {
  let r = 0;
  if (x < 12 && x > -18 && y > 42) r += .5 * fan(x, y, 0, 84, 58) * step(w, 8, 10) * step(y, 43, 50) * (1 - step(y, 70, 77));
  if (x < 12 && x > -14 && y <= 42 && y > 14) r += .42 * fan(x, y, 13, 54, 74) * step(w, 6, 9) * step(y, 16, 22) * (1 - step(y, 35, 41));
  if (x > 24 && y > 44) r += .55 * fan(x, y, 39, 84, 60) * step(w, 6.5, 9) * step(y, 45, 52) * (1 - step(y, 68, 75));
  if (x > 28 && y <= 46 && y > 22) r += .42 * fan(x, y, 24, 56, 80) * step(w, 6, 9) * step(y, 26, 31) * (1 - step(y, 38, 45));
  if (y < 17 && y > 5) r += .3 * fan(x, y, x > 20 ? 52 : -6, 34, 90) * step(y, 5.5, 8) * (1 - step(y, 13, 17));
  return r;
}
/** Its ribs under the skin, from the spine back and down and forward again to the breastbone, and the folds of its neck. */
function ribs(x: number, y: number, z: number): number {
  const w = abs(z);
  if (x < -20) return x > -52 ? folds(x, y, w) : 0;
  const cord = cords(x, y, w);
  if (x < -8 || x > 34 || y < 41 || y > 78) return cord;
  const low = 42.6 + 13 * step(x, 2, 30), t = (75.5 - y) / (75.5 - low), bow = 7.4 * sin(PI * min(1, max(0, t)) * .82) - 1.4 * t, u = (x - bow) / 3.35, d = abs(u - Math.round(u)) * 2;
  const here = step(t, .04, .2) * (1 - step(t, .86, 1.02)) * step(u, -.9, -.2) * (1 - step(u, 7.3, 8.1)) * (1 - step(w, 10.8, 12));
  return cord + here * (2 * sqrt(1 - .95 * d * d) - 1.05);
}
/** Skin that hangs in folds round its throat, from behind its ears down and forward to its jaw. */
function folds(x: number, y: number, w: number): number {
  const here = step(x, -52, -46) * (1 - step(x, -33, -24)) * (1 - step(y, 63, 69)) * step(w, .5, 3);
  if (here === 0) return 0;
  const u = (y + .34 * x + 1.5 * sin(.21 * x + .3 * w) + .5 * sin(.63 * x + 2)) / 2.7, d = u - Math.floor(u);
  return here * .42 * (d < .72 ? sin(PI * d / 1.44) - .45 : cos(PI * (d - .72) / .56) - .45);
}

/** A foot from its heel to its ball and out to four toes on the floor, `spread` between them, in radians. */
function foot(c: Clay, heel: number, toes: number, from: V3, ball: V3, side: number, thick: number, spread: number): void {
  c.lump(heel, [from[0] + .8, from[1], from[2]], [from[0] - .4, from[1] - .8, from[2]], thick * 1.12, thick, { soft: 1.8 });
  c.lump(heel, from, [ball[0], ball[1] + .8, ball[2]], thick * .82, thick * .74, { wide: [1.05, 1.5], soft: 2 });
  for (let k = 0; k < 4; k++) {
    const turn = (k - 1.5) * spread + .16, out = side * sin(turn), on = -cos(turn), long = LONG[k]!, z0 = ball[2] + side * (k - 1.3) * 1.95;
    c.lump(heel, [from[0] + (ball[0] - from[0]) * .3, from[1] + (ball[1] - from[1]) * .3, from[2] + side * (k - 1.5) * .9], [ball[0], ball[1] + .9, z0], .8, 1.1, { soft: 1.1 });
    const knuckle: V3 = [ball[0] + on * long * .46, ball[1] + 1.5, z0 + out * long * .42], tip: V3 = [ball[0] + on * long, 1.7, z0 + out * long];
    c.lump(toes, [ball[0], ball[1] + .3, z0], knuckle, 2.2, 1.8, { soft: 1.2, tint: T.paw });
    c.lump(toes, knuckle, knuckle, 2.3, 2.3, { soft: .9, tint: T.paw });
    c.lump(toes, knuckle, tip, 1.6, 1.8, { soft: .8, tint: T.paw });
  }
}
/** Where the claws of such a foot go: root, point and which way they bend. */
const clawsOf = (ball: V3, side: number, spread: number): readonly (readonly [V3, V3])[] => [0, 1, 2, 3].map((k) => {
  const turn = (k - 1.5) * spread + .16, out = side * sin(turn), on = -cos(turn), long = LONG[k]!, z0 = ball[2] + side * (k - 1.3) * 1.95;
  return [[ball[0] + on * (long + .3), 2.2, z0 + out * (long + .3)], [ball[0] + on * (long + 6.6), .2, z0 + out * (long + 6.6)]];
});

/** The upper half of its head, and the jaw. */
function skull(c: Clay): void {
  c.lump(B.head, [-45, 61.8, 0], [-57, 61, 0], 7.8, 6.6, { wide: [1, .98], soft: 5 });
  c.lump(B.head, [-57, 59.6, 0], [-75, 56.9, 0], 5.4, 3.1, { wide: [1.12, 1.25], soft: 4 });
  c.lump(B.head, [-75, 56.9, 0], [-81.4, 56.2, 0], 3.1, 2.5, { wide: [1.25, 1.2], soft: 3 });
  c.lump(B.head, [-56, 65.6, 0], [-80, 58.6, 0], 1.3, 1, { soft: 2.4 });
  for (const s of [1, -1]) {
    c.lump(B.head, [-53, 66, s * 4.6], [-67, 61.8, s * 3.3], 1.8, 1, { soft: 2.4 });
    c.lump(B.head, [-49, 57.6, s * 5.8], [-57, 55, s * 5.6], 4, 2.6, { soft: 3 });
    c.lump(B.head, [-60, 54.9, s * 6], [-79.6, 54.5, s * 2.7], 1, .8, { soft: 1.3 });
    c.lump(B.head, [-81.8, 58, s * 1.4], [-80, 58.4, s * 1.5], 1.2, 1.1, { soft: 1 });
    // The roots of its ears, which go with them, and the folds they pull in its cheek and its neck.
    const o = (bone: number): number => (s > 0 ? bone : other(bone));
    c.lump(o(B.ear), [-49.6, 65, s * 6], [-48.6, 74, s * 7.6], 4.8, 2.6, { wide: [1.05, 1.3], soft: 3.6 });
    c.cord(B.head, [[-51.6, 70, s * 8.6, 1.5], [-51.8, 63.6, s * 8.8, 1.7], [-48.4, 58, s * 8, 1.3]], { soft: 2 });
    c.cord(B.nape, [[-46.4, 70, s * 8.2, 1.6], [-43.6, 65, s * 8, 1.8], [-42.4, 58.6, s * 7, 1.2]], { soft: 2 });
    c.lump(B.nape, [-46, 70, s * 5.6], [-36, 66.4, s * 4.4], 3.6, 2.4, { soft: 3.6 });
    // The skin in the corner of its mouth and under its jaw, half on the one and half on the other.
    c.lump(B.jaw, [-54.4, 53, s * 4.4], [-60.4, 51.6, s * 5], 2.9, 2, { soft: 2.4 });
    // Where other heads have eyes there is a hollow with skin over it.
    c.lump(B.head, [-62.5, 60.9, s * 7], [-65.5, 60.1, s * 6.4], 1.6, 1.2, { soft: 2.4, cut: true });
    c.lump(B.head, [-83.4, 58.2, s * 2], [-81.8, 58, s * 2.6], .55, .5, { soft: .8, cut: true });
  }
  c.lump(B.jaw, [-52, 51.6, 0], [-60, 50.4, 0], 3, 2.4, { wide: 1.4, soft: 3 });
  c.lump(B.head, [-96, 45.6, 0], [-70, 46.4, 0], 8, 8, { wide: 3, soft: 1.2, cut: true });
}
function mandible(): Clay {
  const c = new Clay();
  c.lump(B.jaw, [-56, 52.4, 0], [-60, 51, 0], 2.6, 2.9, { wide: [1.9, 2.05], soft: 2 });
  c.lump(B.jaw, [-60, 51, 0], [-74, 49, 0], 2.9, 2.1, { wide: [2.05, 2], soft: 2 });
  c.lump(B.jaw, [-74, 49, 0], [-79.8, 48.6, 0], 2.1, 1.9, { wide: [2, 1.6], soft: 2 });
  for (const s of [1, -1]) c.lump(B.jaw, [-59.6, 52.4, s * 5.6], [-79, 50, s * 2.6], .85, .75, { soft: 1 });
  c.lump(B.jaw, [-88, 57.4, 0], [-61, 59.4, 0], 7, 7, { wide: 1.1, soft: 1, cut: true });
  c.lump(B.jaw, [-60, 51.6, 0], [-76, 49.7, 0], 1.5, .9, { wide: 1.9, soft: .8, tint: T.red });
  return c;
}

const HIDE = lit(0x5a2a28), PALE = lit(0x8d4a43), PAW = lit(0x402223), FOLD = lit(0x1c0a0c), GUM = lit(0x9c4a48), HORN = lit(0x3f2f2c), HORNTIP = lit(0xcdb59a), TOOTH = lit(0xefe2c4);
const put = (out: Look, [r, g, b]: readonly [number, number, number], k = 1): void => { out.r = r * k; out.g = g * k; out.b = b * k; };
/** Its bare skin: redder in its folds, paler where a bone is right under it, dark at its paws. */
const skinned: Paint = (p, out) => {
  let c = mixed(HIDE, PALE, .55 * step(p.open, .72, 1) * step(p.ny, -.2, .8));
  c = mixed(c, PAW, p.tint[T.paw]! * .9 + .55 * step(p.y, 30, 6));
  c = mixed(FOLD, c, step(p.open, -.1, .75));
  put(out, c, .30 + .78 * step(p.open, .05, .95));
  out.metal = -.05; out.rim = 1.15 * p.open * p.open - 1; out.deep = .42; out.wet = (.86 + .3 * step(p.ny, 0, .8)) * p.open; out.thin = .03 * p.open;
};
/** Inside its mouth. */
const mouthed = (below: boolean): Paint => (p, out) => {
  const in_ = (below ? step(p.ny, .1, .5) : step(-p.ny, .1, .5)) * step(-p.x, 53, 58) * (1 - step(abs(p.z), 7, 8));
  skinned(p, out);
  if (in_ > 0) { const c = mixed(GUM, FOLD, step(p.x, -72, -58)); out.r += (c[0] - out.r) * in_; out.g += (c[1] - out.g) * in_; out.b += (c[2] - out.b) * in_; out.wet += (.45 - out.wet) * in_; out.rim -= .6 * in_; out.deep *= 1 - .7 * in_; }
};
const toothed = (y: number, way: number): Paint => (p, out) => { put(out, mixed(mixed(GUM, TOOTH, .55), TOOTH, step(way * (y - p.y), .2, 1.3))); out.wet = .6; out.glow = .06; };
const clawed = (y: number): Paint => (p, out) => { put(out, mixed(HORN, HORNTIP, step(y - p.y, .6, 2.1))); out.wet = .5; };

const make = (flesh: Flesh): void => {
  const clay = body(), far = 1000;
  flesh.clay(clay.skin(1.15, { from: [-44.8, -far, -far], reach: 15, relief: ribs, half: true }), skinned, other);
  flesh.clay(clay.skin(.72, { to: [-43.4, far, far], reach: 15, relief: ribs, half: true }), mouthed(false), other);
  flesh.clay(mandible().skin(.72, { reach: 7, half: true }), mouthed(true), other);
  for (const s of [1, -1]) {
    ear(flesh, s, REST[s > 0 ? B.ear : other(B.ear)]!);
    for (let i = 0; i < 17; i++) {
      const t = i / 16, x = -80.8 + 20.4 * t, w = 2.5 + 3.3 * t ** .7, long = [1.9, 3, 1.6, 2.2, 2.9, 1.5, 2.1, 2.5, 1.4, 1.9, 1.3, 2, 1.2, 1.6, 1.1, 1.3, 1][i]!;
      flesh.thorn(B.head, [x, 54.6, s * w], [x + .7, 54.2 - long, s * (w + .15)], .56, toothed(54.2, 1), { round: 5, rows: 3 });
      flesh.thorn(B.jaw, [x + .8, 50 + 2.2 * t, s * (w - .3)], [x + 1.2, 50.4 + 2.2 * t + .82 * long, s * (w - .1)], .5, toothed(50.4 + 2.2 * t, -1), { round: 5, rows: 3 });
    }
    const o = (bone: number): number => (s > 0 ? bone : other(bone));
    for (const [ball, spread, bone] of [[[-14, 4.2, s * 11.4], .42, B.toes], [[45, 4.6, s * 10.5], .42, B.claws]] as const) for (const [root, point] of clawsOf(ball, s, spread)) flesh.thorn(o(bone), root, point, 1.4, clawed(2.8), { bend: [0, 1.2, 0], round: 7, rows: 5 });
  }
};

// ---- its ears ------------------------------------------------------------------------------------------------------------------

/** How long an ear is, as long as its neck and its head together, and how many ribs hold its skin: they fan out from its root. */
const EAR = 84, RIBS = 8;
/** Half as wide as it is at each place along it, and how deep it goes back there: a stem below, a cup over it, widest above its middle, its mouth cut slantwise. */
const earWide = (t: number): number => (t > .62 ? 23.5 * sqrt(max(0, 1 - ((t - .62) / .38) ** 2.3)) : 4 + 19.5 * step(t, -.04, .66));
const earDeep = (t: number): number => (t > .46 ? 21 * sqrt(max(0, 1 - ((t - .46) / .54) ** 1.9)) : 6 + 15 * step(t, 0, .46));
const earRound = (t: number): number => PI * (.93 - .22 * step(t, 0, .3) - .26 * step(t, .3, .95));
/** Where a place of an ear is: `t` from its root to its tip, `s` from its far edge round behind to its near one, -1 to 1, `out` off its skin. It opens to -x and stands on its root. */
function earAt(t: number, s: number, out: number): V3 {
  const w = earWide(t), d = earDeep(t), R = earRound(t), a = s * R, cosR = cos(R), x = d * (cos(a) - cosR) / (1 - cosR), z = w * sin(a) / (R > PI / 2 ? 1 : sin(R));
  const nx = cos(a) * w, nz = sin(a) * d, l = Math.hypot(nx, nz) || 1;
  // Its edge swings to its front in the middle and back again, and its lips come together over its stem. The back of the cup stands higher than its lips.
  return [x - 3 - 6 * sin(PI * t) + 9 * t * t + nx / l * out, EAR * t + 5 * (1 - s * s) * step(t, .3, 1), z + nz / l * out];
}
/** How far a place is from the nearest rib, in its own measure, across the skin. */
const fromRib = (t: number, s: number): number => { const u = (s * (1 + .10 * t * (1 - abs(s))) * .5 + .5) * RIBS, d = abs(u - Math.round(u)); return d / RIBS * 2.5 * max(5, earWide(t)); };
/** How high a rib stands under the skin there, 0 to 1: a thin cord from the root to the edge, thinner as it goes. */
const batten = (t: number, s: number): number => (1 - step(fromRib(t, s), .35, 1.35 - .5 * t)) * step(t, .03, .16) * (1 - step(abs(s), .95, 1));
/** Its veins, dark and fine: they branch off the ribs to the edge. */
const vein = (t: number, s: number): number => { const v = abs(sin(t * 34 + 9 * abs(((s * .5 + .5) * RIBS) % 1 - .5) + 1.7 * sin(s * 7))), b = abs(sin(s * 41 + 5 * sin(t * 9))); return max((1 - step(v, .05, .26)) * .8, (1 - step(b, .04, .2)) * step(t, .45, .8) * .6); };
const EAR_ROWS = 40, EAR_ACROSS = 64;
/** One side of the skin of an ear (its inside looks to -x), and the bead along its edge. */
function earSkin(inside: boolean): THREE.BufferGeometry {
  const rows = EAR_ROWS, across = EAR_ACROSS, points: number[] = [], index: number[] = [];
  for (let i = 0; i <= rows; i++) for (let k = 0; k <= across; k++) {
    const t = 1 - (1 - i / rows) ** 1.4, s = k / across * 2 - 1, rib = batten(t, s), thick = .16 + .9 * (1 - t) ** 3;
    points.push(...earAt(t, s, inside ? -thick * .5 - .42 * rib : thick * .5 + .6 * rib));
  }
  for (let i = 0; i < rows; i++) for (let k = 0; k < across; k++) { const a = i * (across + 1) + k, b = a + 1, c = a + across + 1, d = c + 1; if (inside) index.push(a, b, c, b, d, c); else index.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry();
  g.setIndex(index); g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); g.computeVertexNormals();
  return g;
}
function earRim(): THREE.BufferGeometry {
  const line = [...Array.from({ length: 25 }, (_, i) => earAt(1 - (1 - i / 24) ** 1.8, -1, 0)), ...Array.from({ length: 24 }, (_, i) => earAt(1 - ((i + 1) / 24) ** 1.8, 1, 0))].map((p) => new THREE.Vector3(...p));
  return rimmed(line);
}
/** The bead along an edge, that comes out of nothing at its root. */
function rimmed(line: THREE.Vector3[]): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(line), many = 84, g = new THREE.TubeGeometry(curve, many, .34, 6), p = g.getAttribute('position'), c = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i = 0; i <= many; i++) { curve.getPointAt(i / many, c); const k = step(min(i, many - i) / many, .02, .16); for (let j = 0; j <= 6; j++) { const n = i * 7 + j; q.fromBufferAttribute(p, n).sub(c).multiplyScalar(k).add(c); p.setXYZ(n, q.x, q.y, q.z); } }
  return g;
}
const EARIN = lit(0x7c1a14), EARDEEP = lit(0x3a0a0b), EARLIT = lit(0xd8371c), VEIN = lit(0x3a0a0c);
/** An ear as it stands on its root at (0, 0, 0), moved to where it is in clay. */
function ear(flesh: Flesh, side: number, [x0, y0, z0]: V3): void {
  const [root, tip] = side > 0 ? [B.ear, B.eartip] : [other(B.ear), other(B.eartip)], hung = (_x: number, y: number): readonly (readonly [number, number])[] => { const k = step((y - y0) / EAR, .12, .8); return [[root, 1 - k], [tip, k]]; };
  /** How far along it a place of the skin is, how near the edge, and which way round, -1 to 1. */
  const place = (p: { n: number }): readonly [number, number, number] => { const i = Math.floor(p.n / (EAR_ACROSS + 1)), t = 1 - (1 - i / EAR_ROWS) ** 1.4, a = (p.n % (EAR_ACROSS + 1)) / EAR_ACROSS * 2 - 1; return [t, abs(a), a]; };
  flesh.shape(earSkin(true).translate(x0, y0, z0), hung, (p, out) => {
    const [t, side_, a] = place(p), rib = batten(t, a), veins = vein(t, a) * (1 - rib), root = (1 - step(t, .26, .62)) * step(t, .02, .16);
    // Lit from inside at its root, as if a lamp hung in its throat; darker to its edge.
    let c = mixed(EARDEEP, EARIN, step(t, .0, .2)); c = mixed(c, EARLIT, .85 * root * (1 - .5 * side_)); c = mixed(c, EARDEEP, .35 * step(t, .6, 1) + .25 * step(side_, .6, 1)); c = mixed(c, VEIN, max(.74 * rib, .52 * veins));
    put(out, c); out.metal = -.2; out.deep = .22; out.wet = .5; out.thin = (.62 * root + .22 * step(t, .1, .4)) * (1 - .7 * max(rib, .6 * veins)); out.loose = (1 - rib) * step(t, .15, .4) * (1 - step(side_, .75, 1)); out.glow = .05 + .34 * root * (1 - .8 * rib); out.rim = -.85;
  });
  flesh.shape(earSkin(false).translate(x0, y0, z0), hung, (p, out) => {
    const [t, side_, a] = place(p), rib = batten(t, a), veins = vein(t, a) * (1 - rib);
    let c = mixed(mixed(HIDE, FOLD, .2 + .3 * step(t, .3, 0)), EARIN, .35 * step(t, .3, .8)); c = mixed(c, PALE, .5 * rib); c = mixed(c, FOLD, .5 * veins);
    put(out, c); out.metal = -.2; out.deep = .4; out.wet = .6; out.rim = .1; out.thin = .22 * (1 - rib) * step(t, .2, .6); out.loose = (1 - rib) * step(t, .15, .4) * (1 - step(side_, .75, 1));
  });
  flesh.shape(earRim().translate(x0, y0, z0), hung, (_p, out) => { put(out, mixed(HIDE, PALE, .5)); out.metal = -.3; out.deep = .1; out.wet = .5; out.rim = .1; });
}

// ---- the ways it stands ----------------------------------------------------------------------------------------------------------

/** Where a foot's ball is, how far the foot over it is turned from standing square, and its toes. */
type Foot = readonly [x: number, y: number, z: number, tip: number, curl: number];
/** How an ear stands: leaning back (over 0) or to its front, looking to its front (0) or to the lens (over 0), and out to its own side. */
type Ear = readonly [back: number, looks: number, out: number];
/** One way it stands, its head to the left; what bends is up at its head where it is over 0. */
type Way = {
  /** How far its hips are from where they were in clay, and its body turned up. */
  readonly hips: readonly [x: number, y: number, up: number];
  readonly loin: number; readonly back: number; readonly neck: number; readonly nape: number; readonly head: number; readonly jaw: number;
  /** The near and the far forefoot, the near and the far hind foot. */
  readonly feet: readonly [Foot, Foot, Foot, Foot];
  /** How far each shoulder is forward. */
  readonly shoulders: readonly [number, number];
  readonly tail: readonly [number, number, number, number, number];
  readonly ears: readonly [Ear, Ear];
  /** How far its ears are folded shut, and how far its forepaws are on them. */
  readonly shut: number; readonly grips: number;
  /** How far its tail goes round to the lens. */
  readonly round: number;
};
const flat = (w: Way): Float64Array => Float64Array.from([...w.hips, w.loin, w.back, w.neck, w.nape, w.head, w.jaw, ...w.feet.flat(), ...w.shoulders, ...w.tail, ...w.ears.flat(), w.shut, w.grips, w.round]);
const I = { hips: 0, loin: 3, back: 4, neck: 5, nape: 6, head: 7, jaw: 8, feet: 9, shoulders: 29, tail: 31, ears: 36, shut: 42, grips: 43, round: 44 } as const;

/** Frozen in the middle of a step, a forepaw up, listening: as it is painted. */
const LISTENS: Way = {
  hips: [0, 0, 0], loin: 0, back: 0, neck: 0, nape: 0, head: 0, jaw: .16,
  feet: [[-27, 4.2, 11.6, -.25, 0], [-57, 25, -11, .35, 1.15], [68.6, 4.6, 11, .37, 0], [26, 4.6, -10.5, -.18, 0]],
  shoulders: [0, 5], tail: [.24, .04, 0, -.04, -.02], ears: [[.4, .62, .26], [-.12, .78, .26]], shut: 0, grips: 0, round: 0,
};
/** It has heard him: all of it goes forward over its foot, and both ears are on him. */
const HEARS: Way = {
  ...LISTENS, hips: [-7, -4, -.05], loin: -.03, back: .04, neck: .08, nape: .04, head: -.02, jaw: .34,
  feet: [[-31, 4.2, 11.6, -.3, 0], [-64, 35, -10, -.1, .35], [65.4, 4.6, 11, .34, 0], [20, 4.6, -10.5, -.24, 0]],
  shoulders: [3, 8], tail: [.35, .2, .1, .1, .1], ears: [[-.3, .16, .22], [-.42, .12, .24]],
};
/** Down in front before it leaps, its jaw open, its elbows over its back. */
const SPRINGS: Way = {
  hips: [10, -12, -.2], loin: -.1, back: .04, neck: .16, nape: .12, head: .1, jaw: .72,
  feet: [[-32, 4.2, 15, -.3, 0], [-45, 4.2, -14, -.4, 0], [66, 4.6, 13, .3, 0], [42, 4.6, -12, 0, 0]],
  shoulders: [4, 8], tail: [.75, .3, .2, .1, 0], ears: [[-.12, .24, .3], [-.2, .2, .34]], shut: 0, grips: 0, round: 0,
};
/** The leap itself: stretched right out, claws first, its ears laid back. */
const LEAPS: Way = {
  hips: [8, 2, .06], loin: .06, back: .08, neck: .04, nape: .06, head: .12, jaw: .5,
  feet: [[-63, 45, 13, -.95, .15], [-56, 60, -13, -1.1, .1], [97, 47, 11, 1.4, 2], [88, 34, -11, 1.15, 1.7]],
  shoulders: [9, 10], tail: [.95, .2, 0, -.1, -.1], ears: [[1.2, .3, .3], [1.05, .36, .34]], shut: .25, grips: 0, round: 0,
};
/** On him: its hind feet on the top of the cage, all of it leaning over to him, both forepaws on his chest and its jaws at his arm. */
const ON_HIM: Way = {
  hips: [6, -27, -.06], loin: -.05, back: .05, neck: .12, nape: .02, head: -.04, jaw: .8,
  feet: [[-66, 19, 13, -1.05, .4], [-61, 10, -14, -1.05, .4], [49, 4.6, 13, .3, 0], [20, 4.6, -13, 0, 0]],
  shoulders: [9, 10], tail: [1.15, .3, .1, 0, 0], ears: [[.86, .42, .26], [.74, .5, .32]], shut: .1, grips: 0, round: 0,
};
/** Off him again: it throws itself back with its legs under it, its jaws at him. */
const SHOVES_OFF: Way = {
  hips: [4, 2, .22], loin: .16, back: .1, neck: -.04, nape: -.1, head: -.14, jaw: .5,
  feet: [[-34, 30, 15, -.7, .7], [-24, 24, -15, -.5, .9], [30, 24, 13, .5, 1.1], [14, 20, -13, .3, 1.1]],
  shoulders: [7, 8], tail: [1.1, .4, .2, 0, 0], ears: [[.62, .4, .3], [.5, .46, .36]], shut: .1, grips: 0, round: 0,
};
/** Low on all four, its head to him and close over the floor, as it goes backwards home. */
const BACKS_OFF: Way = {
  hips: [4, -19, -.05], loin: -.06, back: 0, neck: .02, nape: .1, head: .1, jaw: .34,
  feet: [[-31, 4.2, 15, -.3, 0], [-31, 4.2, -14, -.3, 0], [52, 4.6, 14, .2, 0], [52, 4.6, -13, .2, 0]],
  shoulders: [3, 3], tail: [.5, .3, .2, .1, 0], ears: [[.55, .3, .34], [.45, .34, .4]], shut: 0, grips: 0, round: 0,
};
/** It is the noise that hurts it: up on its hind legs, its ears folded shut along its neck, and both paws on them. */
const SHUTS_ITS_EARS: Way = {
  hips: [-8, -21, .84], loin: .1, back: .1, neck: .1, nape: -.5, head: -.5, jaw: .62,
  feet: [[-46, 69, 12, -2.2, -1.9], [-43, 70, -12, -2.2, -1.9], [38, 4.6, 12, .1, 0], [8, 4.6, -12, -.2, 0]],
  shoulders: [6, 6], tail: [1, .5, .3, .1, 0], ears: [[1.42, .5, 0], [1.36, .4, 0]], shut: 1, grips: 1, round: 0,
};
/** In a cage: it lies between the bars, its snout out through them, and its ears are out over the top. */
const LIES: Way = {
  hips: [12, -42, .02], loin: -.05, back: .03, neck: .26, nape: .08, head: -.3, jaw: .08,
  feet: [[-32, 4.2, 15, -.82, 0], [-42, 4.2, -13, -.82, 0], [28, 4.6, 18, -1.1, 0], [22, 4.6, -17, -1.1, 0]],
  shoulders: [2, 4], tail: [-.1, .7, .35, .2, 0], ears: [[.34, .6, .3], [-.06, .76, .3]], shut: 0, grips: 0, round: -.55,
};
/** As it comes in with its face to the lens: spread on its feet, its ears wide. */
const FACES: Way = { ...LISTENS, neck: -.06, head: .04, jaw: .24, feet: [[-27, 4.2, 15, -.25, 0], [-20, 4.2, -15, -.1, 0], [58, 4.6, 15, .2, 0], [44, 4.6, -15, 0, 0]], shoulders: [0, 0], ears: [[-.05, -.1, .42], [-.05, -.1, .42]] };
const WAYS = { listens: flat(LISTENS), hears: flat(HEARS), springs: flat(SPRINGS), leaps: flat(LEAPS), on: flat(ON_HIM), shoves: flat(SHOVES_OFF), backs: flat(BACKS_OFF), shuts: flat(SHUTS_ITS_EARS), lies: flat(LIES), faces: flat(FACES) } as const;

/** How many rings there can be: a bite for each (foe-acts.ts `loud_1` to `loud_5`). */
const RINGS = [1, 2, 3, 4, 5] as const;

/** How far it is turned to the lens as it stands, in radians. */
const TURNED = .2;
/** Its walk in, in ms from its first moment in the room: when it begins to turn to him, and has. */
const COMES = { turns: 1150, there: 1600 } as const;

/** What is shaped once for all of its kind (ahead.ts). */
export const SHAPES = [{ name: 'scp_939', make }] as const satisfies readonly Shape[];

export const hunter: Build = kit => {
  const { mood } = kit;
  const it = new Creature(kit, SHAPES[0], REST, { hide: 'bare', size: .033, fine: .15 }), go = new Gait(it), w = WAYS.listens.slice(), from = new THREE.Vector3(), paw = new THREE.Vector3();
  // The pale rings of a sound that run into its ears: one for each Loud card he has played this turn, and so for each bite of its next move.
  // Each as large as the ear, so that one counts them.
  const rings = ringsOn(it.stage, RINGS.length, ringing(EAR * .62, 1.05, .5), 0xfff0d6);
  // Since when it has been in the room, in the stage's seconds: it comes in with its face to the lens, and turns to him.
  let came: number | null = null;
  const lens = lensOf(kit, TURNED);
  kit.move((time, attack, hit) => {
    // Pointed at, its head comes round to who does it, and both ears with it.
    const heard = lens(time);
    const hears = kit.stands('hears', time), springs = kit.stands('springs', time), curls = max(kit.stands('curls', time), kit.stands('sleeps', time), mood.down), sleeps = kit.stands('sleeps', time), blow = min(1, max(0, attack)), fright = min(1, max(1.7 * hit, mood.flees));
    if (time > 0) came ??= time;
    const faces = came === null ? 0 : ease((time - came) * 1000, 0, 260) * (1 - ease((time - came) * 1000, COMES.turns, COMES.there)) * (1 - blow) * (1 - min(1, 2 * hit + mood.flees)) * (1 - curls);
    w.set(WAYS.listens);
    toward(w, WAYS.faces, faces); toward(w, WAYS.hears, max(hears, min(1, 4 * springs * (1 - springs)))); toward(w, WAYS.springs, springs); // Its leap at him from the crouch to the floor again (foe-acts.ts `LEAPS`), or only how far it is into a blow.
    const o = mood.own, bitten = o > 0 ? ease(o, .455, .495) : 0;
    if (o > 0) {
      toward(w, WAYS.springs, trip(o, 0, .06, .12, .2)); toward(w, WAYS.leaps, trip(o, .1, .2, .34, .46)); toward(w, WAYS.on, trip(o, .32, .46, .555, .62)); toward(w, WAYS.shoves, trip(o, .55, .61, .74, .81)); toward(w, WAYS.backs, trip(o, .74, .81, .93, 1));
      // Its jaws shut on him as the blow lands, and hold.
      if (o > .32 && o < .62) w[I.jaw]! *= 1 - .96 * bitten * (1 - ease(o, .55, .6));
      // Its paws press into him with its weight, and its head wrenches once.
      const holds = bitten * (1 - ease(o, .55, .6)); w[I.head]! -= .10 * holds * sin(PI * min(1, (o - .495) / .055)); w[1]! -= 3 * holds;
    } else toward(w, WAYS.leaps, ease(blow, 0, .8)); toward(w, WAYS.lies, curls); toward(w, WAYS.shuts, fright);
    for (let i = I.ears; i < I.ears + 6; i++) w[i]! += (WAYS.faces[i]! - w[i]!) * heard;
    const calm = (1 - fright) * (1 - blow), idle = calm * (1 - mood.down), breath = sin(time * 1.7);

    // It stands as still as if it were stuffed: only its flanks go, its raised paw trembles, and the end of its tail.
    const bob = idle * .45 * breath, seeks = mood.seeks, turns = seeks * .34 + .42 * heard + idle * (1 - springs) * (1 - .7 * hears) * (1 - curls) * .05 * sin(time * .7);
    const up = (i: number): number => -w[i]!;
    go.put(B.pelvis, REST[0]![0] + w[0]!, REST[0]![1] + w[1]! + .5 * bob, 0, up(2));
    go.hang(B.loin, B.pelvis, up(I.loin)); go.hang(B.back, B.loin, up(I.back) - .012 * bob); go.hang(B.chest, B.back, 0);
    go.hang(B.neck, B.chest, up(I.neck) - .1 * abs(seeks), turns); go.hang(B.nape, B.neck, up(I.nape), turns); go.hang(B.head, B.nape, up(I.head) + .05 * sleeps, turns, .12 * seeks);
    const bites = o > 0 ? 0 : blow * (1 - blow) * 4, backs = o > 0 ? trip(o, .79, .83, .96, 1) : 0;
    // Going back low it steps: a foot that is down stays where it is.
    const walked = (foot: number): readonly [number, number] => { const c = ((mood.across * 1.9 + (foot === 0 || foot === 3 ? 0 : .5)) % 1 + 1) % 1; return c < .6 ? [19.5 * (1 - c / .3), 0] : [19.5 * ((c - .6) / .2 - 1), 13 * sin(PI * (c - .6) / .4)]; };
    const opens = w[I.jaw]! + .5 * bites + idle * .03 * (1 + breath) * (1 - sleeps) - .1 * sleeps + .06 * fright * sin(time * 31);
    go.hang(B.jaw, B.head, max(0, opens));
    const deep = 1 + .022 * idle * breath * (1 + .8 * curls) + .03 * mood.flees * sin(time * 17);
    go.swell(B.back, 1, 1, deep); go.swell(B.chest, 1, 1, 1 + .6 * (deep - 1)); go.swell(B.loin, 1, 1, 1 + .8 * (deep - 1));
    go.trail(B.tail, 5, B.pelvis, (k) => w[I.round]! + calm * .05 * (k + 1) * sin(time * .8 - k * .7) * (1 - .8 * curls) + .1 * mood.flees * sin(time * 19 - k), (k) => w[I.tail + k]! + idle * (1 - .8 * curls) * .035 * (k + 1) * sin(time * 1.1 - k * .8));
    const grips = w[I.grips]!;
    for (const far of [0, 1]) {
      const f = I.feet + 5 * far, o = (bone: number): number => (far ? other(bone) : bone), s = far ? -1 : 1, sh = REST[B.arm]!;
      go.of(B.chest, sh[0] - w[I.shoulders + far]!, sh[1], s * sh[2], from);
      const [on, up_] = walked(far), [onHind, upHind] = walked(2 + far);
      paw.set(w[f]! + on * backs, w[f + 1]! + up_ * backs + (far ? .5 * idle * (1 - curls) * (breath + .3 * sin(time * 9) * sin(time * .9)) : 0), w[f + 2]!);
      if (grips > 0) { go.of(B.head, w[f]!, w[f + 1]!, w[f + 2]!, HELD); paw.lerp(HELD, grips); }
      go.leg(o(B.arm), from, paw.x, paw.y, paw.z, w[f + 3]!, w[f + 4]!, mix(1, -.7, grips), mix(.5, -.5, grips), s * mix(.25, 1.2, grips));
      go.hang(o(B.scapula), B.chest); go.aim(o(B.scapula), o(B.arm), from.x, from.y, from.z);
      // Run upright, on short quick steps.
      const h = f + 10, hip = REST[B.thigh]!, step_ = mood.flees * sin(time * 24 + far * PI);
      go.of(B.pelvis, hip[0], hip[1], s * hip[2], from);
      go.leg(o(B.thigh), from, w[h]! + onHind * backs - 13 * step_, w[h + 1]! + upHind * backs + 9 * max(0, cos(time * 24 + far * PI)) * mood.flees, w[h + 2]!, w[h + 3]! + .35 * step_, w[h + 4]!, -1, .5, .2 * s);
    }

    // One ear goes round to a sound, stays on it, and then the other: never both at once.
    for (const far of [0, 1]) {
      const e = I.ears + 3 * far, o = (bone: number): number => (far ? other(bone) : bone), s = far ? -1 : 1, beat = (time * .42 + far * .5) % 1, n = Math.floor(time * .42 + far * .5), to = (i: number): number => sin(i * 12.9898 + far * 4.1) * .5 + .5;
      const snap = 1 - exp(-beat * 26), way = mix(to(n - 1), to(n), snap) - .5, twitch = beat < .3 ? sin(beat * 90) * exp(-beat * 24) : 0, free = idle * (1 - .85 * max(hears, springs)) * (1 - .4 * curls) * (1 - .8 * sleeps) * (1 - faces) * (1 - heard);
      const looks = w[e + 1]! + free * (.95 * way + .1 * twitch) + (far ? min(0, seeks) : max(0, seeks)) * .9, back = w[e]! + free * (.26 * way + .05 * twitch) + .9 * sleeps, shut = w[I.shut]!;
      go.hang(o(B.ear), B.head, -back, looks, s * (w[e + 2]! + free * .08 * way));
      go.hang(o(B.eartip), o(B.ear), -.1 * hears + .12 * free * twitch - .25 * shut);
      go.swell(o(B.ear), 1, 1, 1 - .5 * shut); go.swell(o(B.eartip), 1, 1, 1 - .6 * shut);
    }
    // The rings stand in the air before its ears, each as far from the next, and run into them, quicker with a Loud card held.
    go.of(B.head, -58, 112, 0, HELD);
    const loud = RINGS.map((n) => kit.wears(`loud_${n}`, time) * (1 - fright) * (1 - min(1, 3 * blow)) * (1 - curls) * (1 - faces)), many = max(1, loud.reduce((sum, x) => sum + x, 0)), runs = time * (.22 + .5 * hears);
    rings.forEach((one, k) => {
      const here = loud[k]!, u = (((k + .5) / max(2, many) - runs) % 1 + 1) % 1, near = 1 - u, size = .74 + .3 * u;
      one.visible = here > .01;
      if (!one.visible) return;
      one.position.set(HELD.x - 6 - 62 * u, HELD.y - 3 * u, 6); one.scale.set(size, size, 1);
      one.material.opacity = here * (.72 + .2 * hears) * min(1, 6 * near + .12) * min(1, 7 * u) * (1 - .35 * u);
    });
    // The skin between the battens trembles while it hears, and shakes in a fright.
    it.worn.trembles(time, .05 * idle * (1 - sleeps) + .3 * hears * (1 - blow) + .22 * springs * (1 - blow) + .5 * hit);
    kit.body.rotation.y += (PI / 2 - kit.body.rotation.y) * faces;
    // It leans with its own bones: tipped whole, its feet would go through the floor.
    kit.body.rotation.z *= .3;
  });
};
const HELD = new THREE.Vector3();
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
