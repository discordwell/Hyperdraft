import * as THREE from 'three';
import type { Build, Piece, Point } from '../kit.ts';
import { coat, sides } from '../kit.ts';
import { ease, heave } from '../foe-pose.ts';
import { plate, shown } from '../man.ts';
import type { Bead } from '../soft.ts';
import type { Pen } from './nap.ts';
import { Clock, Outset, Penned, Pelt, bulb, chance, cloud, drawn, mixed, outBy, rgb, smooth } from './nap.ts';

// SCP-3092 (2026-12-24): a stuffed gorilla that is at war, knuckles on the floor, much mended. Grey-brown felt with black
// thread through it, patches that match nothing, cotton coming out at a shoulder, glitter that will never come out of it
// again, and two plain black buttons for eyes. It lies flat behind something far too small to hide it; it shoots with a
// slingshot, empties a bucket over him, or pulls a string on a cloud of glitter. And if it has really hurt him it drops
// everything and walks into the cage by itself, its head hanging, a card in its paw.
const { sin, cos, PI, abs, min, max, floor, hypot, exp } = Math;

type Two = readonly [x: number, y: number];
type Three = readonly [x: number, y: number, z: number];
/** Where a thing it has is, how it is turned, and how far it is there at all. */
type Held = readonly [x: number, y: number, z: number, rx: number, ry: number, rz: number, there: number];
/** One way it stands, its front to the left, its feet at 0. */
type Stand = {
  /** From its chest along its back to its rump, and how thick it is there against how it stands. */
  readonly back: readonly Two[];
  /** A front leg from the shoulder to the paw, on this side and the far one; and a hind leg from the hip. */
  readonly arms: readonly (readonly Three[])[];
  readonly legs: readonly (readonly Three[])[];
  /** Its head: where, turned (0 is to the lens, a quarter turn back is to its front), nodded and tilted. */
  readonly head: readonly [x: number, y: number, z: number, turned: number, nods: number, tilts: number];
  /** Rolled about its own length: half a turn is on its back. */
  readonly rolls: number;
  readonly sling: Held;
  /** How far the band is drawn, in its own units. */
  readonly drawn: number;
  readonly pail: Held;
};

const GONE: Held = [0, 6, -4, 0, 0, 0, 0];
/** On three legs, the slingshot in the fourth with its foot on the floor. */
const STANDS: Stand = {
  back: [[-13, 29], [-8, 31.5], [0, 30], [9, 25], [16, 19.5], [20, 16]],
  arms: [[[-11, 31, 11], [-18.4, 21, 15.4], [-27, 14, 15], [-33, 13.4, 14]], [[-11, 31, -11], [-17, 21, -14.6], [-17.6, 10.4, -14.6], [-20.4, 5, -14.6]]],
  legs: [[[14, 17, 8], [8, 13, 12.6], [14, 7, 12.6], [9, 4.2, 13.4]], [[15, 17, -8], [13, 12, -12.6], [20, 7, -12.6], [15, 4.2, -13.2]]],
  head: [-22.4, 34, 1, -1.16, .1, 0], rolls: 0, sling: [-36.4, 10.4, 14, 0, .5, .1, 1], drawn: 0, pail: GONE,
};
/** The other one: its near paw behind it on the handle of the bucket it drags. */
const DRAGS: Stand = {
  ...STANDS, sling: GONE,
  arms: [[[-10, 31, 11], [-5.6, 20.6, 17], [6, 14.6, 19.6], [11.4, 14.6, 20.6]], [[-11, 31, -11], [-16, 21, -11], [-17, 10.4, -7], [-19.6, 5, -5]]],
  legs: [[[14, 17, 7], [6.4, 13, 10.6], [10.6, 7, 9.6], [5.4, 4.2, 10]], STANDS.legs[1]!],
  head: [-22, 32.6, 2, -1.1, .12, .04], pail: [18.4, 0, 21, 0, .3, -.1, 1],
};
/** Flat on its belly. */
const HIDES: Stand = {
  back: [[-8, 11], [-2, 12.4], [6, 12], [15, 11.6], [23, 10.4], [28, 9]],
  arms: [[[-6, 11, 10], [-10, 7.6, 19], [-19, 5.6, 19.6], [-24.4, 5, 15.6]], [[-6, 11, -10], [-10, 7.6, -19], [-20, 5.6, -20], [-26, 5, -17]]],
  legs: [[[22, 9.6, 8], [25, 7, 15.4], [33, 5, 15], [38.4, 4.6, 15.6]], [[22, 9.6, -8], [27, 7, -14], [35, 5, -15], [40, 4.6, -15]]],
  head: [-18, 12.4, 2, -1.16, .04, 0], rolls: 0, sling: [8, 3, 23, 1.45, .3, 1.3, 1], drawn: 0, pail: GONE,
};
/** Up on its haunches, the band drawn back to its cheek. */
const AIMS: Stand = {
  back: [[-4, 38], [-1.6, 35], [3.4, 28.4], [8, 20.6], [11, 14.6], [12, 10.6]],
  arms: [[[-4, 37, 10], [-13, 36, 14], [-24, 37.4, 13], [-30, 38, 11.4]], [[-3, 37, -10], [6, 41, -15.4], [-1, 42, -8], [-7, 41.6, 2]]],
  legs: [[[9, 14, 9], [-1, 15, 15.4], [2, 6.4, 15.6], [-5, 4.2, 16]], [[11, 14, -9], [3, 15, -15.4], [6.4, 6.4, -15], [0, 4.2, -15]]],
  head: [-11, 44, -1, -1.34, -.04, -.12], rolls: 0, sling: [-31, 36, 11.4, 0, 1.45, .04, 1], drawn: 1, pail: GONE,
};
const SHOOTS: Stand = { ...AIMS, back: AIMS.back.map(([x, y], i): Two => [x - (i < 3 ? 2.4 : 0), y]), arms: [[[-6, 37, 10], [-16, 37, 13.4], [-27, 38.4, 12.6], [-33, 39, 11.4]], [[-5, 37, -10], [6, 38, -16], [14, 43, -15], [18, 47.6, -11]]], head: [-14, 43.4, 0, -1.4, .06, .1], sling: [-34, 37, 11.4, 0, 1.45, .22, 1], drawn: 0 };
/** Up on its hind legs, the bucket over its head. */
const LIFTS: Stand = {
  back: [[-1, 43], [.6, 40], [4, 32.6], [7, 24.6], [9, 17.6], [9, 13.4]],
  arms: [[[-1, 42, 10], [-5, 52.6, 14.4], [-2, 61.6, 11], [0, 66, 6.4]], [[0, 42, -10], [-4, 52.6, -14.4], [-1, 61.6, -11], [1, 66, -6.4]]],
  legs: [[[8, 16.4, 8], [2, 12, 12.4], [7.4, 6.4, 12.6], [1.4, 4.2, 13.4]], [[9, 16.4, -8], [6, 12, -12.4], [12, 6.4, -12.4], [6, 4.2, -13]]],
  head: [-10, 47.4, 1, -1.2, -.12, .06], rolls: 0, sling: GONE, drawn: 0, pail: [1, 63, 0, 0, .3, .1, 1],
};
/** And over him with it. */
const POURS: Stand = {
  ...LIFTS, back: [[-8, 40], [-5, 38], [1, 32], [7, 25], [11, 18.6], [12, 14]],
  arms: [[[-8, 40, 10], [-19, 46, 14], [-29, 50, 11], [-34, 50.6, 7]], [[-7, 40, -10], [-18, 46, -14], [-28, 50, -11], [-33, 50.6, -7]]],
  head: [-17, 41, 1, -1.3, .2, 0], pail: [-41, 57, 0, 0, .3, 2.5, 1],
};
/** Flat, with a string in its paw. */
const STRINGS: Stand = { ...HIDES, arms: [[[-6, 11, 10], [-12, 10, 18], [-19, 10, 16.4], [-23.4, 11.4, 13]], HIDES.arms[1]!], head: [-17, 13.4, 1, -1.2, -.06, .1] };
/** And it has pulled it. */
const PULLS: Stand = { ...HIDES, back: [[-7, 20], [-1, 20.6], [7, 18], [15, 14.6], [22, 11.6], [27, 9.6]], arms: [[[-5, 20, 10], [2, 27, 17], [-3, 35, 15], [-6, 40, 12]], [[-5, 20, -10], [-11, 12.6, -17], [-13, 7, -17], [-17, 5, -16]]], head: [-16, 24, 1, -1.2, -.16, -.12] };
/** Bent over the wire it strings, on its toes. */
const STRINGING: Stand = {
  back: [[-7, 36], [-4, 35], [2, 31], [7, 25], [10, 18.6], [10, 14.4]],
  arms: [[[-7, 34, 10], [-15, 25, 14.6], [-22, 16, 14], [-27, 10, 12]], [[-6, 34, -10], [-13, 30, -15], [-21, 28, -13], [-26, 30, -9]]],
  legs: [[[9, 17, 8], [2.4, 12, 12.4], [8, 6.6, 12.6], [2, 4.4, 13.4]], [[10, 17, -8], [7, 12, -12.4], [14, 6.6, -12.4], [8, 4.4, -13]]],
  head: [-15, 41, 1, -1.1, .24, .1], rolls: 0, sling: GONE, drawn: 0, pail: GONE,
};
/** Struck as somebody in a film is, one arm over its eyes. */
const REELS: Stand = {
  ...LIFTS, back: [[2, 41], [4, 38.4], [7, 31], [9, 23], [10, 16.6], [10, 12.6]],
  arms: [[[2, 41, 10], [-8, 46, 15], [-7, 54.6, 12], [-1.4, 56, 9]], [[4, 41, -10], [15, 44, -15], [25, 48, -14], [30, 51, -12]]],
  head: [-3, 47, 1, -1.05, -.42, .22], pail: GONE,
};
/** Galloping on its knuckles: stretched, and gathered. */
const STRETCHED: Stand = {
  back: [[-16, 28], [-9, 30.6], [0, 30], [9, 28.4], [16.6, 25.6], [21, 22.4]],
  arms: [[[-13, 29, 10], [-24, 23, 14], [-32, 14, 14], [-37, 8, 13.4]], [[-13, 29, -10], [-21, 21, -14], [-27, 11, -14], [-31, 6, -13.6]]],
  legs: [[[17, 21, 8], [24, 15, 12.4], [31, 10, 12.4], [35, 9, 12.4]], [[17, 21, -8], [22, 13, -12.4], [28, 7, -12.4], [32, 6, -12.4]]],
  head: [-25, 33, 1, -1.35, -.2, 0], rolls: 0, sling: GONE, drawn: 0, pail: GONE,
};
const GATHERED: Stand = {
  ...STRETCHED, back: [[-12, 29], [-6, 34], [2, 34], [9, 29], [14, 22], [16, 17]],
  arms: [[[-9, 30, 10], [-6, 20, 14], [-1, 10, 14], [3, 5.4, 13.4]], [[-9, 30, -10], [-9, 20, -14], [-6, 10, -14], [-3, 5.4, -13.4]]],
  legs: [[[12, 18, 8], [2, 15, 13], [-3, 8, 13.4], [-9, 5, 13.4]], [[12, 18, -8], [4, 14, -13], [1, 7, -13.4], [-5, 4.4, -13.4]]],
  head: [-21, 36, 1, -1.3, .1, 0],
};
/** Sorry: its head hanging, the card held out before it. */
const SORRY: Stand = {
  back: [[-10, 29], [-5, 32], [2, 31], [9, 26], [14, 20], [17, 16]],
  arms: [[[-8, 30, 11], [-13.6, 20.4, 15], [-13, 10.4, 15.4], [-15.6, 5, 15]], [[-9, 29, -11], [-19, 22, -13], [-29, 20, -9], [-36, 21.6, -4]]],
  legs: [[[12, 17, 8], [6, 13, 12.4], [11, 7, 12.6], [6, 4.2, 13.4]], [[13, 17, -8], [12, 12, -12.4], [19, 7, -12.4], [14, 4.2, -13]]],
  head: [-20.4, 31, 3, -1.02, .44, .1], rolls: 0, sling: GONE, drawn: 0, pail: GONE,
};
/** Dead, as it plays it: on its back with all four legs in the air. */
const DEAD: Stand = {
  back: [[-13, 30], [-8, 31], [0, 30], [9, 30], [16, 30.6], [20, 31]],
  arms: [[[-10, 28, 11], [-13, 18, 14.6], [-12, 8.6, 14], [-14, 3.6, 13]], [[-10, 28, -11], [-12, 18, -14.6], [-11, 8.6, -14], [-13, 3.6, -13]]],
  legs: [[[14, 27, 8], [13, 20, 11.4], [15, 14, 11.6], [12, 11, 12]], [[14, 27, -8], [16, 20, -11.4], [18, 14, -11.6], [15, 11, -12]]],
  head: [-25, 33, -3, PI + .5, -.15, 2.3], rolls: PI, sling: GONE, drawn: 0, pail: GONE,
};
/** The other one, sat under its bucket; and it lifts that for a look. */
const UNDER: Stand = {
  back: [[-3, 30], [-1, 28], [3, 23.4], [7, 18], [9.6, 14], [10.6, 11]],
  arms: [[[-2, 29, 10], [-11, 21, 15], [-13, 11, 14], [-16, 6, 12]], [[-1, 29, -10], [-10, 21, -15], [-14, 11, -14], [-18, 6, -11]]],
  legs: [[[8, 13, 8], [-2, 15, 15.4], [-5, 7, 16], [-12, 5, 16.6]], [[9, 13, -8], [0, 15, -15.4], [-3, 7, -15.6], [-9, 5, -16]]],
  head: [-8, 36, 1, -.7, .08, 0], rolls: 0, sling: GONE, drawn: 0, pail: [-8, 53, 1, 0, .4, PI, 1],
};
const PEEKS: Stand = { ...UNDER, arms: [[[-2, 30, 10], [-12, 35, 16], [-16, 44, 13], [-15, 49, 9]], UNDER.arms[1]!], pail: [-5, 59, 0, 0, .4, PI - .5, 1] };
/** Behind the door: it sits and looks at him, its paws on its knees. */
const SITS: Stand = { ...UNDER, arms: [[[-3, 29, 10], [-7, 21, 15.6], [-8, 16.4, 17], [-12, 15.6, 17]], [[-2, 29, -10], [-6, 21, -15.6], [-7, 16.4, -16.6], [-11, 15.6, -16.6]]], head: [-11, 34.6, 1, -1.1, .06, 0], pail: GONE };
/** Both paws on the bars, and all its weight behind them. */
const SHOVES: Stand = {
  back: [[-7, 36], [-4, 34], [2, 29], [9, 23], [14, 17.6], [16, 14]],
  arms: [[[-7, 33, 10], [-14, 25, 15.4], [-23, 25, 15], [-29, 27, 13]], [[-7, 33, -10], [-15, 27, -15], [-24, 29, -14], [-30, 32, -12]]],
  legs: [[[13, 16, 8], [9, 10.6, 12.6], [17, 7, 12.6], [13, 4.2, 13.4]], [[14, 16, -8], [15, 10, -12.4], [24, 6.6, -12.4], [21, 4.2, -13]]],
  head: [-15, 42.6, 2, -1.2, .1, 0], rolls: 0, sling: GONE, drawn: 0, pail: GONE,
};
/** Fallen over where it stood, its rump in the air. */
const SLEEPS: Stand = {
  back: [[-14, 10.6], [-8, 12.4], [0, 15], [8, 20], [14, 22], [18, 18.6]],
  arms: [[[-12, 11, 10], [-8, 7, 18], [2, 5.4, 19], [7.6, 5, 18.4]], [[-12, 11, -10], [-18, 7, -18], [-27, 5.4, -18], [-32, 5, -16]]],
  legs: [[[14, 18, 8], [6, 11, 12.6], [15, 5.6, 12.6], [20, 4.4, 13]], [[14, 18, -8], [8, 11, -12.6], [18, 5.6, -12.6], [23, 4.4, -13]]],
  head: [-24, 9.4, 4, -.3, -.1, 1.35], rolls: 0, sling: [-32, 1.4, 14, 1.5, .4, 1.1, 1], drawn: 0, pail: GONE,
};

const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
const blended = <T,>(a: T, b: T, k: number): T => (typeof a === 'number' ? mix(a, b as number, k) : (a as unknown as readonly unknown[]).map((x, i) => blended(x, (b as unknown as readonly unknown[])[i], k))) as T;
/** A thing in its paws from one way to another: one it has not got in one of them comes and goes where it has it in the other. */
const holds = (a: Held, b: Held, k: number): Held => { const [x, y, z, rx, ry, rz] = a[6] === 0 ? b : b[6] === 0 ? a : blended(a, b, k); return [x, y, z, rx, ry, rz, mix(a[6], b[6], k)]; };
const between = (a: Stand, b: Stand, k: number): Stand => k <= 0 ? a : k >= 1 ? b : {
  back: blended(a.back, b.back, k), arms: blended(a.arms, b.arms, k), legs: blended(a.legs, b.legs, k), head: blended(a.head, b.head, k), rolls: mix(a.rolls, b.rolls, k), drawn: mix(a.drawn, b.drawn, k),
  sling: holds(a.sling, b.sling, k), pail: holds(a.pail, b.pail, k),
};

/** How thick it is along its back, an arm and a leg: in the plane it lies in, and across. */
const BACK: readonly Two[] = [[7.6, 8.6], [12.6, 14.4], [13, 13.6], [12, 12.6], [10.4, 11.4], [6.6, 7.2]], ARM: readonly Two[] = [[6.8, 6], [5.6, 5.5], [4.9, 5], [5.8, 6]], LEG: readonly Two[] = [[8, 7], [6.4, 6], [4.9, 5.2], [4.6, 5.4]];

// ---- its skin ----------------------------------------------------------------------------------------------------------
const FELT = rgb(0x7c6856), SILVER = rgb(0x9c9184), DARK = rgb(0x574739), PALE = rgb(0xb09a80), THREAD = rgb(0x15131a);
const W = 320, H = 512;
/** Its picture's parts: its back, its arms, its legs, and its head with its ears. */
const TORSO = { from: 0, to: .36 }, ARMS = [{ from: .37, to: .53 }, { from: .54, to: .64 }] as const, LEGS = [{ from: .65, to: .72 }, { from: .73, to: .79 }] as const, SKULL = { from: .8, to: .985 };

/** A seam: a thread along it, and a stitch across it every so often. Crooked: nobody here can sew. */
function seam(pen: Pen, from: Two, to: Two, long: number, every: number, seed: number, thick = 1.7): void {
  const dx = to[0] - from[0], dy = to[1] - from[1], l = hypot(dx, dy), many = max(1, floor(l / every)), [ux, uy] = [dx / l, dy / l];
  pen.line(DARK, thick * 1.7, [from, to], .4);
  for (let k = 0; k <= many; k++) {
    const u = (k + .3 * (chance(seed, k) - .5)) / many, x = from[0] + dx * u, y = from[1] + dy * u, half = long * (.4 + .25 * chance(seed + 3, k)), lean = .5 * (chance(seed + 9, k) - .5);
    pen.line(THREAD, thick, [[x - uy * half + ux * lean * half, y + ux * half + uy * lean * half], [x + uy * half - ux * lean * half, y - ux * half - uy * lean * half]]);
  }
}
/** A patch sewn on: a weave of two colours, and big stitches all round it. */
function patch(pen: Pen, x: number, y: number, wide: number, high: number, turned: number, one: number, two: number, check: number): void {
  const c = cos(turned), s = sin(turned), a = rgb(one), b = rgb(two), at = (u: number, v: number): Two => [x + (u * c - v * s) * wide, y + (u * s + v * c) * high];
  const corners = [at(-.5, -.48), at(.02, -.54), at(.52, -.46), at(.5, .1), at(.46, .5), at(-.1, .47), at(-.5, .52)];
  pen.line(DARK, 3.4, [...corners, corners[0]!], .2);
  pen.area(corners, (px, py) => { const u = floor(((px - x) * c + (py - y) * s) / check), v = floor(((py - y) * c - (px - x) * s) / check); return mixed(mixed(a, b, ((u & 1) + (v & 1)) / 2), THREAD, .1 * ((px + py) % 2)); });
  for (let k = 0; k < corners.length; k++) {
    const [p, q] = [corners[k]!, corners[(k + 1) % corners.length]!], l = hypot(q[0] - p[0], q[1] - p[1]), many = max(1, Math.round(l / 7));
    for (let i = 0; i < many; i++) { const u = (i + .5) / many, mx = p[0] + (q[0] - p[0]) * u, my = p[1] + (q[1] - p[1]) * u, ix = x - mx, iy = y - my, far = hypot(ix, iy) || 1; pen.line(THREAD, 1.8, [[mx - ix / far * 3.2, my - iy / far * 3.2], [mx + ix / far * 3, my + iy / far * 3]]); }
  }
}

const skins: (THREE.DataTexture | undefined)[] = [];
/** The picture of each of the two: the same felt, mended in other places. */
const skinOf = (who: number): THREE.DataTexture => (skins[who] ??= drawn(W, H, (round, along) => {
  const off = abs(((round - .25 + 1.5) % 1) - .5) * 2 * PI, worn = .5 + .5 * sin(round * 13 + along * 40) * sin(along * 90 + who);
  if (along < .365) {
    // Along its back, where a grown one is silver; its belly pale.
    const v = along / .36, up = .5 + .5 * cos(round * 2 * PI);
    return [...mixed(mixed(FELT, SILVER, .85 * smooth(up, .55, .95) * smooth(v, .28, .5)), mixed(DARK, PALE, .5), .5 * smooth(1 - up, .72, 1)), 1];
  }
  if (along < .795) return [...mixed(FELT, DARK, .3 * worn), 1];
  const v = (along - .8) / .185, face = hypot(off / .84, (v - .345) / .235), eyes = min(hypot((off - .36) / .42, (v - .475) / .09), 9);
  return [...mixed(mixed(FELT, DARK, .35 * smooth(v, .7, .95)), PALE, max(1 - smooth(face, .9, 1.02), 1 - smooth(eyes, .9, 1.1))), .55 + .45 * smooth(face, .9, 1.1)];
}, pen => {
  const y = (v: number, part: { readonly from: number; readonly to: number }): number => (part.from + (part.to - part.from) * v) * H, x = (u: number): number => u * W;
  // Down both its sides, where its belly is sewn to its back; and round its neck.
  for (const u of [.375, .125 + .5]) seam(pen, [x(u), y(.06, TORSO)], [x(u), y(.97, TORSO)], 7, 12, u * 100 + who);
  seam(pen, [0, y(.07, TORSO)], [W, y(.07, TORSO)], 7, 13, 5 + who);
  for (const part of [...ARMS, ...LEGS]) { seam(pen, [x(.5), y(.04, part)], [x(.5), y(.8, part)], 7, 11, part.from * 90); seam(pen, [0, y(.8, part)], [W, y(.8, part)], 6, 14, part.from * 50); }
  // Its face is sewn on.
  for (let k = 0; k < 34; k++) { const a = (k + .5) / 34 * 2 * PI, out = (r: number): Two => [x(.25 + .134 * r * cos(a)), y(.345 + .235 * r * sin(a), SKULL)]; if (sin(a) < .8) pen.line(THREAD, 1.6, [out(.9), out(1.1)]); }
  for (const u of [.02, .48]) seam(pen, [x(u), y(.62, SKULL)], [x(u), y(.97, SKULL)], 8, 8, 31 + u * 9, 1.8);
  if (who === 0) {
    patch(pen, x(.14), y(.6, TORSO), 40, 36, .22, 0x6f8799, 0x4d6474, 4);
    patch(pen, x(.3), y(.42, ARMS[0]), 40, 26, -.2, 0xb98a35, 0xc79a45, 40);
    seam(pen, [x(.2), y(.28, TORSO)], [x(.3), y(.42, TORSO)], 10, 9, 71, 2);
    patch(pen, x(.12), y(.86, TORSO), 34, 30, .1, 0x7a2f33, 0x8a3c3e, 40);
  } else {
    patch(pen, x(.2), y(.76, TORSO), 40, 42, -.3, 0x8d3f3d, 0xc7a08d, 6);
    patch(pen, x(.24), y(.34, LEGS[0]), 44, 22, .1, 0x55694e, 0x465840, 3);
    patch(pen, x(.13), y(.8, SKULL), 26, 18, .4, 0x7d6a92, 0x7d6a92, 9);
    seam(pen, [x(.1), y(.42, TORSO)], [x(.28), y(.5, TORSO)], 11, 10, 23, 2);
  }
}));
let lint: THREE.DataTexture | null = null;
const cotton = (): THREE.DataTexture => (lint ??= drawn(8, 8, () => [.97, .955, .91, 1]));

const button = coat(0x0c0c10, .3, .01, .5), thread = coat(0x3a3942, -.2, .05), black = coat(0x121016, -.7, .02), lid = coat(0x7d6b59, -.75, .05);
const rag = coat(0x4b3c30, -.8, .03);
const wood = coat(0x8a5c33, -.3, .05), bark = coat(0x57381f, -.6, .03), rubber = coat(0xa0463a, .02, .06), leather = coat(0x3d2a20, -.2, .04), stone = coat(0x8b93a0, -.1, .05);
const red = coat(0xc92c25, .28, .07), worn = coat(0x8c1c1b, .1, .04), tin = coat(0xa9b2b8, .6, .06), hollow = coat(0x3a0f12, -.4, .02), paper = coat(0xf2ede0, -.4, .12), lidded = coat(0x2b2a2f, .05, .04), pinkish = coat(0xf59ab0, -.4, .16), heart = coat(0xd42c3f, -.2, .16);
const SPECKS = [0xff5aa8, 0xffd24a, 0x5cf0e2, 0xffffff, 0xff9a3c] as const;

/** A round bar between two points that move: a unit long as it is built. */
const reaches = (piece: Piece, a: THREE.Vector3, b: THREE.Vector3): void => { const way = AT.copy(b).sub(a), long = way.length(); piece.position.copy(a); piece.quaternion.setFromUnitVectors(UP, way.divideScalar(long || 1)); piece.scale.set(1, max(1e-3, long), 1); };
const AT = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), Q = new THREE.Vector3();

/** The slingshot: a forked branch, two bands and a scrap of leather, a pebble in it. Its foot at 0. */
function slingshot(kit: Parameters<Build>[0], on: Piece) {
  const it = kit.joint(on);
  it.cord(bark, 1.5, [0, -10, 0], [.3, -4, .1], [0, 1.4, 0]);
  it.cord(wood, 1.3, [0, 1, 0], [-1, 4.4, 0], [-5, 8, 0], [-5.6, 13.6, 0]);
  it.cord(wood, 1.3, [0, 1, 0], [1.2, 4.4, 0], [4.8, 8, 0], [5.8, 13, 0]);
  it.ball(wood, 0, 1.6, 0, 2, 1.9, 1.7);
  for (const [k, side] of sides.entries()) for (const up of [0, .8, 1.6]) it.ring(rubber, side * 5.6, 11 + up - k * .4, 0, 1.4, .36, PI / 2);
  for (let k = 0; k < 6; k++) it.ring(thread, 0, -7.4 + k * .9, 0, 1.55, .42, PI / 2);
  const bands = sides.map(() => { const band = kit.joint(it); band.shape(rubber, new THREE.CylinderGeometry(.55, .55, 1, 7).translate(0, .5, 0), 0, 0, 0); return band; });
  const pouch = kit.joint(it);
  pouch.shape(leather, new THREE.SphereGeometry(2.3, 12, 8, 0, PI * 2, 0, PI * .55).rotateX(PI / 2).scale(1, .8, .7), 0, 0, .8);
  const shot = kit.joint(pouch);
  shot.ball(stone, 0, 0, -.6, 1.6, 1.4, 1.5);
  return { it, bands, pouch, shot };
}

/** The red tin bucket: dented, its paint chipped, its foot at 0. Its handle is a joint of its own. */
function bucket(kit: Parameters<Build>[0], on: Piece) {
  const it = kit.joint(on), many = 40, wall = (inside: boolean): THREE.BufferGeometry => {
    const points: number[] = [], index: number[] = [], rows = 8, off = inside ? -.5 : 0;
    for (let r = 0; r <= rows; r++) for (let k = 0; k <= many; k++) { const a = k / many * 2 * PI, t = r / rows, dent = 1.1 * exp(-(((a - 1.1) / .4) ** 2) - ((t - .55) / .25) ** 2) + .7 * exp(-(((a - 4) / .3) ** 2) - ((t - .3) / .2) ** 2), ridge = .22 * exp(-(((t - .72) / .035) ** 2)); const far = 6 + 2.6 * t - dent + ridge + off; points.push(cos(a) * far, t * 13, sin(a) * far); }
    for (let r = 0; r < rows; r++) for (let k = 0; k < many; k++) { const a = r * (many + 1) + k, b = a + 1, c = a + many + 1, d = c + 1; if (inside) index.push(a, b, c, b, d, c); else index.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setIndex(index); g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); g.computeVertexNormals(); return g;
  };
  it.shape(red, wall(false), 0, 0, 0);
  it.shape(hollow, wall(true), 0, 0, 0);
  it.shape(worn, new THREE.CylinderGeometry(6, 6.1, .8, 32), 0, .3, 0);
  it.ring(tin, 0, 13, 0, 8.55, .52, PI / 2);
  it.ring(worn, 0, .5, 0, 6.05, .4, PI / 2);
  for (const [a, t, size] of [[.5, .8, 1.1], [1.9, .3, 1.4], [2.6, .66, .8], [.95, .16, 1], [3.6, .5, 1.2]] as const) it.shape(tin, new THREE.SphereGeometry(size, 9, 6).scale(1, .7, .16).rotateY(PI / 2 - a), cos(a) * (6.02 + 2.6 * t), t * 13, sin(a) * (6.02 + 2.6 * t));
  for (const side of sides) it.shape(tin, new THREE.CylinderGeometry(1.1, 1.1, .7, 12).rotateX(PI / 2), 0, 11.4, side * 8.5);
  const bail = kit.joint(it, 0, 11.4, 0);
  bail.shape(tin, new THREE.TorusGeometry(8.7, .42, 7, 30, PI).rotateY(PI / 2), 0, 0, 0);
  bail.shape(wood, new THREE.CylinderGeometry(.95, .95, 5, 10).rotateX(PI / 2), 0, 8.7, 0);
  return { it, bail };
}

export const gorilla: Build = kit => {
  const { joint, mood } = kit, who = 1 - kit.who % 2;
  kit.turn(-.52);
  const all = joint(kit.body), rig = joint(all), felt = { map: skinOf(who), long: .95, layers: 5, matted: true, deep: .5, glitter: .006 };
  const hide = new Pelt(), back = hide.limb(34, 34, { ...TORSO, round: 76, along: 56 }), arms = ARMS.map((part, k) => hide.limb(22, 20, { ...part, round: 34, along: 40 - k }, .4)), legs = LEGS.map((part) => hide.limb(18, 20, { ...part, round: 38, along: 30 }, .4));
  hide.finish(rig, felt, -.85, .05);

  // Its head: low in front, a high crest behind, a heavy brow and a wide muzzle; its face another felt, sewn on.
  const head = joint(rig), skull = new Pelt();
  const grown = (x: number, wide: number): number => exp(-((x / wide) ** 2));
  skull.shape(bulb(56, 44, (a, v) => {
    const t = PI * (.05 + .95 * v), s = sin(t) ** .74, f = sin(a), y = 1.4 - 10.4 * cos(t) + 2 * smooth(v, .55, .8) * (.6 - .5 * f), front = max(0, f);
    const wide = 8.7 * s * (1 - .16 * smooth(y, 4, 12)) + .9 * grown(y + 4.6, 3) * front;
    const z = f > 0 ? 7.4 * s * f + 3.6 * grown(y + 4.2, 3.6) * f ** 2.8 * s + 2.5 * grown(y - 3.4, 2) * f ** 2 - 1.5 * grown(y - .2, 1.5) * grown(abs(cos(a) * wide) - 2.6, 2) * f : 8.4 * s * f - 2.4 * grown(y - 7, 5) * s;
    return [cos(a) * wide, y, z];
  }), { ...SKULL, round: 60, along: 26 });
  for (const side of sides) skull.shape(bulb(14, 10, (a, v) => { const t = PI * v; return [side * (7.4 + 1.1 * sin(t) * cos(a) * side + .8 * sin(t)), 1.4 - 2.9 * cos(t), -1.4 + sin(a) * sin(t) * 2.5]; }), { from: .37, to: .39, round: 14, along: 9 });
  skull.finish(head, felt, -.85, .05);
  // Two buttons, the thread they are held by, and a lid of felt for each.
  const open = joint(head), shut = joint(head), lids = sides.map(side => {
    const at: Point = [side * 2.7, .7, 7.2 + (side + 1) * .05];
    const one = joint(open, ...at);
    one.rotation.y = side * .24; one.scale.setScalar(.86);
    one.shape(button, new THREE.CylinderGeometry(1.95, 1.95, .7, 26).rotateX(PI / 2), 0, 0, .3);
    one.shape(button, new THREE.TorusGeometry(1.72, .34, 8, 26), 0, 0, .66);
    for (const [x, y] of [[-.5, 0], [.5, 0]] as const) one.ball(thread, x, y, .68, .26, .26, .14);
    one.cord(thread, .2, [-.5, 0, .78], [0, .05, .95], [.5, 0, .78]);
    one.ball(coat(0xffffff, 0, .75), -.75, .85, .72, .3, .22, .1);
    const cover = (on: Piece): Piece => { const l = joint(on, ...at); l.ball(lid, 0, 0, 0, 2.15, 2, 1.2); kit.line(l, black, [0, -.3, 1.15], 2.8, .26); return l; };
    cover(shut);
    return cover(open);
  });
  kit.lids(open, shut);
  const brow = joint(head, 0, 3.1, 8.1);
const ridge = new Pelt();
  for (const side of sides) ridge.shape(bulb(20, 12, (a, v) => { const t = PI * v, x = -3.7 * cos(t), r = sin(t), up = -cos(a) * r * 1.3, z = sin(a) * r * 1.65; return [side * 2.8 + x * .95, side * x * .13 + up, z + .5 - side * x * .32]; }), { from: ARMS[1].from, to: ARMS[1].from + .05, round: 12, along: 9 });
  ridge.finish(brow, felt, -.85, .05);
  // Nostrils, and a mouth that has never laughed.
  for (const side of sides) head.ball(black, side * 1.3, -2.5, 10, .85, .6, .55, side * -.4);
  head.cord(black, .3, [0, -2.9, 10.3], [0, -5, 9.5]);
  head.cord(black, .42, [-4.1, -6.6, 6.7], [-2, -5.5, 8.8], [0, -5.1, 9.5], [2, -5.5, 8.8], [4.1, -6.6, 6.7]);
  for (const x of [-3, -1.2, 1, 2.8]) head.cord(black, .24, [x - .2, -4.6 - x * x * .08, 9.8 - x * x * .15], [x + .2, -6.2 - x * x * .08, 8.9 - x * x * .15]);
  kit.face(head);

  // The cotton that comes out at its shoulder.
  const tuft = joint(rig), fluff = new Pelt();
  for (const [x, y, z, r] of [[0, -.6, 0, 2.7], [-1.9, -.1, .6, 1.8], [1.7, -.2, .9, 1.8], [.1, .5, -1, 1.7]] as const) fluff.shape(bulb(14, 10, (a, v) => [x + r * cos(a) * sin(PI * v), y - r * cos(PI * v), z + r * sin(a) * sin(PI * v)]), { from: 0, to: 1, round: 9, along: 6 });
  for (let k = 0; k < 15; k++) { const a = k / 15 * 2 * PI, far = 3.9 + .5 * sin(k * 5); tuft.shape(rag, new THREE.ConeGeometry(.95, 2.7 + sin(k * 7), 5).scale(1, 1, .4).rotateZ(-PI / 2 - .6 * (k % 2)).rotateY(-a), cos(a) * far, -.4, sin(a) * far * .8); }
  fluff.finish(tuft, { map: cotton(), long: 2, layers: 5, matted: true, deep: .3 }, -.8, .16);

  const sling = slingshot(kit, all), pail = bucket(kit, all);
  // What it hides behind: a paper cup, or the bucket.
  const cup = joint(all, -34, 0, 9);
  cup.shape(paper, new THREE.CylinderGeometry(2.9, 2.2, 7.4, 22), 0, 3.7, 0);
  cup.shape(bark, new THREE.CylinderGeometry(2.78, 2.52, 2.7, 22), 0, 3.9, 0);
  cup.shape(lidded, new THREE.CylinderGeometry(2.7, 3.1, .9, 22), 0, 7.8, 0);
  // The card: folded once, coloured in, a heart on it and more glitter than paper.
  const card = joint(rig), leaf = joint(card);
  for (const [piece, side] of [[card, 1], [leaf, -1]] as const) { piece.box(pinkish, side * 3.1, 0, 0, 6.2, 8.4, .3); piece.box(paper, side * 3.1, 0, side * -.22, 5.8, 8, .1); }
  leaf.shape(heart, plate(Array.from({ length: 24 }, (_, k): Two => { const a = k / 24 * 2 * PI; return [.12 * 16 * sin(a) ** 3, .12 * (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a))]; }), .3, .05), -3.1, .3, .26);
  // Its string, and what flies: a pebble, and the glitter.
  const string = joint(all), pebble = joint(all);
  string.shape(coat(0xe9e4d4, -.3, .3), new THREE.CylinderGeometry(.14, .14, 1, 5).translate(0, .5, 0), 0, 0, 0);
  pebble.ball(stone, 0, 0, 0, 1.6, 1.4, 1.5);
  const MANY = 90, flakes = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.5, 1.1), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), MANY), tint = new THREE.Color(), one = new THREE.Object3D();
  for (let k = 0; k < MANY; k++) flakes.setColorAt(k, tint.setHex(SPECKS[k % 5]!));
  flakes.frustumCulled = false; flakes.visible = false;
  all.add(flakes);

  const outset = new Outset(), pen = new Penned();
  let which: 'pebble' | 'pail' | 'glitter' = 'pebble', struck = -9;
  let flew: { readonly at: number; readonly what: 'pebble' | 'pail' | 'glitter' } | null = null, armed = true, sorry = 0, sorrow: number | null = null, was = 0, scared = -9, went = -9, fell: number | null = null;
  const beads: Bead[] = [], own = floor(kit.who / 2) * 2.7;
  const clock = new Clock();
  kit.move((stage, attack, hit) => {
    const time = clock.at(stage);
    const dt = max(0, min(.1, time - was)), at = time === 0 ? 0 : time + own; was = time;
    const first = kit.stands('braced', time), second = kit.stands('braced_2', time), third = kit.stands('braced_3', time), penned = pen.now(kit.stands('penned', time), mood.flees) * (1 - mood.down), sleeps = kit.stands('sleeps', time), shoves = kit.stands('shoves', time) * (1 - mood.down), blow = min(1, max(0, attack)) * (1 - min(1, 3 * shoves)), fright = min(1, abs(mood.flees));
    // What has it sorry (foe-acts.ts `sorry`) runs its blow below nothing; it stays so until it has been in the cage a while.
    if (attack < -.05) sorrow = time;
    // One that sets out with no scare since its own blow goes by itself: it is sorry from its first step.
    if (hit > .05) scared = time;
    if (mood.flees > 0 && flew !== null && time - flew.at < 2 && scared < flew.at) sorrow = time;
    if (fright > 0) went = time;
    // Once it is out again, it is at war again.
    if (mood.flees < 0) sorrow = null;
    const grieves = sorrow !== null && time - sorrow < (max(penned, shoves) > .5 ? 1.2 : 6) ? 1 : 0;
    sorry = time === 0 ? (attack < 0 ? 1 : 0) : sorry + (grieves - sorry) * min(1, dt * 14);
    // Which blow it strikes is the one it stood ready for.
    const [w1, w2, w3] = [kit.wears('braced', time), kit.wears('braced_2', time), kit.wears('braced_3', time)], ready = max(w1, w2, w3);
    // The fight lets go of that as the blow lands, and it is still on its way home from it.
    if (ready > .3) { which = w3 > max(w1, w2) ? 'glitter' : w2 > w1 ? 'pail' : 'pebble'; if (blow > .02) struck = time; }
    // The bucket goes over him once it is there; a pebble and the glitter leave where it stands, as the blow sets out.
    const setOut = outset.since(time, blow, ready);
    // Just out of a cage it had no time to get ready, and hits him all the same.
    if (blow > .02 && ready < .3 && outset.brought && time - struck > 1.2) which = 'pail';
    if (blow > .02 && outset.brought) struck = time;
    if (armed && (ready > .3 || outset.brought) && (which === 'pail' ? blow > .8 : setOut > .04 && setOut < .5)) { flew = { at: time, what: which }; armed = false; }
    if (setOut > .7 && blow < .1) armed = true;

    // Left to itself it stands, looks about, and every so often throws itself flat behind what it has.
    const lap = ((at + (who === 0 ? 0 : 8.55)) % 13.4) / 13.4, flat = ease(lap, .31, .335) * (1 - ease(lap, .56, .61)), looks = ease(lap, .38, .41) * (1 - ease(lap, .5, .52)), breath = sin(at * 1.7);
    const free = (1 - max(first, second, third)) * (1 - penned) * (1 - shoves) * (1 - sleeps) * (1 - blow) * (1 - hit) * (1 - fright) * (1 - mood.down) * (1 - sorry);
    const stands = who === 0 ? STANDS : DRAGS, hides: Stand = who === 0 ? HIDES : { ...HIDES, sling: GONE, pail: [-33, 0, 8, 0, .9, 0, 1] };
    const up = (so: Stand, by: number, turned: number): Stand => ({ ...so, head: [so.head[0], so.head[1] + by, so.head[2], so.head[3] + turned, so.head[4] - by * .02, so.head[5]] });
    let so = between(up(stands, .4 * breath, .24 * sin(at * .8)), up(hides, 6.4 * looks, .5 * sin(at * 2.1) * looks), flat * free);
    const strains = sin(time * 31) * .35;
    so = between(so, { ...AIMS, drawn: 1 + .03 * strains, head: [AIMS.head[0], AIMS.head[1] + .3 * breath, AIMS.head[2], AIMS.head[3], AIMS.head[4], AIMS.head[5]] }, first);
    so = between(so, { ...LIFTS, pail: [LIFTS.pail[0], LIFTS.pail[1] + .8 * strains, 0, .05 * strains, .3, .1 + .06 * sin(time * 2.6), 1] }, second);
    so = between(so, up(who === 0 ? STRINGS : { ...STRINGS, sling: GONE, pail: hides.pail }, 1.6 * max(0, sin(time * 1.3)), .2 * sin(time * 1.3)), third);
    // A move that hits nobody has no way to stand before it: it strings its wire, and tiptoes off backwards.
    const tiptoes = sin(time * 9), strikes = which === 'pail' ? blow : max(outBy(setOut), blow > .4 ? blow : 0), strings = time - struck > 1.2 ? min(1, 2.2 * blow) : 0;
    if (strings > 0) so = between(so, { ...STRINGING, legs: STRINGING.legs.map((leg, k) => leg.map(([x, y, z], i): Three => [x + 2.4 * i * (k === 0 ? tiptoes : -tiptoes) / 3, y + 1.6 * i * max(0, k === 0 ? tiptoes : -tiptoes) / 1.5, z])) }, strings);
    else if (strikes > 0) so = between(so, which === 'glitter' ? (who === 0 ? PULLS : { ...PULLS, sling: GONE, pail: hides.pail }) : which === 'pail' ? POURS : SHOOTS, strikes);
    const peeks = ease((at * .19) % 1, .3, .36) * (1 - ease((at * .19) % 1, .74, .8));
    so = between(so, who === 0 ? { ...DEAD, head: [DEAD.head[0], DEAD.head[1], DEAD.head[2], DEAD.head[3] - .5 * peeks, DEAD.head[4], DEAD.head[5] - .3 * peeks] } : between(UNDER, PEEKS, peeks), penned * (1 - sorry));
    const heaves = heave(time * 1000), leans = 3.4 * heaves, pushed = (line: readonly Three[]): Three[] => line.map(([x, y, z], i): Three => [x - (i < 2 ? leans : .3 * leans), y - .4 * leans, z]);
    so = between(so, { ...SHOVES, back: SHOVES.back.map(([x, y], i): Two => [x - leans * (1 - i / 6), y - .5 * leans * (1 - i / 6)]), arms: SHOVES.arms.map(pushed), head: [SHOVES.head[0] - leans, SHOVES.head[1] - .6 * leans, 2, -1.2, .1 + .2 * heaves, 0] }, shoves);
    so = between(so, up(SITS, .3 * breath, 0), mood.down);
    so = between(so, SLEEPS, sleeps);
    so = between(so, { ...REELS, arms: [REELS.arms[0]!, REELS.arms[1]!.map(([x, y, z], i): Three => [x, y + i * 1.4 * sin(time * 23), z])] }, hit);
    const beat = time * 19, step = time * 11;
    if (fright > 0) {
      const gallops = between(GATHERED, STRETCHED, .5 + .5 * sin(beat));
      so = between(so, sorry > .4 ? SORRY : gallops, fright);
    }
    so = between(so, SORRY, sorry * (1 - mood.down) * (1 - hit));
    // The act for it takes the place of its flight on the way, so it goes on walking for as long as a way takes.
    const walks = sorry * max(fright, time - went < 1 ? 1 - ease(time - went, .8, 1) : 0);

    // It rolls about its own length, and lies on whatever is down then.
    const rolls = so.rolls, over = 43 * (1 - cos(rolls)) / 2 + 14 * sin(rolls), bob = fright * (1 - sorry) * 3.4 * max(0, sin(beat + 1.2)) + walks * .8 * abs(sin(step));
    // Out of a cage that burst it runs the other way, its face still to the lens.
    all.rotation.y = 2.1 * min(1, 1.6 * max(0, -mood.flees));
    rig.rotation.set(rolls, 0, hit * .1 * sin(time * 17));
    rig.position.set(hit * 1.6 * sin(time * 15), over + bob, 0);
    beads.length = 0;
    so.back.forEach(([x, y], i) => { const [thick, across] = BACK[i]!, swells = 1 + .014 * breath * (sleeps > .5 ? 3.4 : 1) * (i > 0 && i < 5 ? 1 : 0); beads.push([x, y, 0, thick * swells, across * swells]); });
    hide.lay(back, beads);
    const shoulder = hide.on(beads, .27), sx = shoulder[0]!, sy = shoulder[1]!, sh = shoulder[3]!, sw = shoulder[4]!;
    for (const k of [0, 1] as const) {
      const swing = walks * sin(step + k * PI);
      beads.length = 0;
      so.arms[k]!.forEach(([x, y, z], i) => { const low = i / 3, [thick, across] = ARM[i]!; beads.push([x - (k === 0 ? 5 * swing * low : 0), y + (k === 0 ? 4 * max(0, cos(step)) * walks * low : 0), z, thick, across]); });
      hide.lay(arms[k]!, beads);
      if (k === 0) { const p = beads[3]!; P.set(p[0], p[1], p[2]); }
      beads.length = 0;
      so.legs[k]!.forEach(([x, y, z], i) => { const low = i / 3, [thick, across] = LEG[i]!; beads.push([x - 6 * swing * low, y + 4.4 * max(0, cos(step + k * PI)) * walks * low, z, thick, across]); });
      hide.lay(legs[k]!, beads);
    }
    hide.wears(mood.pale, attack); skull.wears(mood.pale, attack); ridge.wears(mood.pale, attack); fluff.wears(mood.pale, attack);
    const [hx, hy, hz, turned, nods, tilts] = so.head;
    head.position.set(hx, hy, hz);
    head.rotation.set(nods, turned + (1 - sleeps) * free * .1 * sin(at * .6), tilts, 'YXZ');
    // Its brow goes up as it takes fright, and never otherwise.
    const wide = min(1, max(0, mood.eyes - 1) / .5);
    brow.position.y = 3.1 + 1.7 * wide + .25 * looks * free;
    // Dead, it has both eyes shut; and then one of them is not.
    const plays = who === 0 ? penned * (1 - sorry) * (1 - hit) : 0, blinks = max(0, sin(at * 1.07 + 2)) ** 120, squeezed = max(blinks, hit > .5 ? 1 : 0);
    lids.forEach((l, k) => { const c = min(1, max(plays * (k === 0 ? 1 - peeks : 1), squeezed, .34 * sorry)); l.visible = c > .03; l.scale.set(1, max(.02, c), 1); l.position.y = .7 + 1.8 * (1 - c); });
    tuft.position.set(sx - 3.4, sy + sh * .62, sw * .78);

    // What it has in its paws.
    const lies = (piece: Piece, [x, y, z, rx, ry, rz, there]: Held): void => { if (!shown(piece, there > .12)) return; piece.position.set(x, y, z); piece.rotation.set(rx, ry, rz, 'ZYX'); piece.scale.setScalar(there); };
    // Dropped, it falls where it was let go of, and lies there.
    fell = sorry > .5 && (stands === STANDS || w1 + w2 > .1) ? fell ?? time : sorry < .05 ? null : fell;
    const falls = fell === null ? null : min(1, (time - fell) / .26);
    lies(sling.it, falls !== null && who === 0 ? [-24 + 32 * falls, max(3, 12 - 11 * falls * falls), 20 + 4 * falls, 1.45 * falls, .3, 1.3 * falls, 1 - ease(time - fell!, 3, 3.6)] : so.sling);
    lies(pail.it, falls !== null && who === 1 ? [22, .4 + 6 * falls, 22, 0, .3, -1.5 * falls, 1 - ease(time - fell!, 3, 3.6)] : so.pail);
    pail.bail.rotation.z = who === 1 && second + blow < .1 && flat * free < .1 && penned < .1 ? .5 + .04 * sin(at * 2) : -1.15;
    const draw = so.drawn, z = 17 * draw + 1.4, y = 11 - 1 * draw;
    sling.pouch.position.set(0, y, z);
    sides.forEach((side, k) => reaches(sling.bands[k]!, P.set(side * 5.6, 11.8, 0), Q.set(side * 1.7, y, z)));
    sling.shot.visible = draw > .2;
    const cups = who === 0 && (flat * free > .02 || third > .02) ? max(flat * free, third) : 0;
    if (shown(cup, cups > .02)) { cup.scale.setScalar(min(1, cups * 1.4)); cup.position.set(-34, 0, 9); }
    if (shown(card, sorry > .05 && mood.down < .5)) { const paw = so.arms[1]![3]!; card.scale.setScalar(sorry); card.position.set(paw[0] - 5.6, paw[1] + 6.4, paw[2] + 3); card.rotation.set(-.1, -.35, .1 + .05 * sin(time * 3)); leaf.rotation.y = .5 + .2 * sin(time * 2.2); }

    // What flies.
    const t = flew === null ? 99 : time - flew.at, what = flew?.what;
    if (shown(pebble, what === 'pebble' && t < .3)) { pebble.scale.setScalar(1); pebble.position.set(-38 - 420 * t, 47 + 22 * t - 130 * t * t, 11); pebble.rotation.z = t * 40; }
    const wire = max(third, which === 'glitter' ? strikes : 0, strings);
    if (shown(string, wire > .05)) { const paw = so.arms[0]![3]!; reaches(string, P.set(paw[0], paw[1] + over, paw[2] + 2), Q.set(paw[0] - 40 * wire, .8 + (which === 'glitter' ? 8 * strikes : 0), 14)); }
    const life = what === 'glitter' ? 1.9 : 1.1;
    flakes.visible = (what === 'glitter' || what === 'pail') && t < life;
    if (flakes.visible) for (let k = 0; k < MANY; k++) {
      const a = chance(k, 1), b = chance(k, 2), c = chance(k, 3), slow = 1 - exp(-t * 3.4), late = max(0, t - .05 * c);
      if (what === 'glitter') one.position.set(-56 - (a - .3) * 74 * slow, 3 + (8 + 62 * b) * slow - 20 * late * late * (.6 + c), 14 + (c - .5) * 60 * slow);
      else one.position.set(-44 - 9 * (a - .5) - 22 * late, max(.4, 50 - 30 * late - 120 * late * late * (.7 + .5 * b)), (c - .5) * 14);
      one.rotation.set(t * 9 * (a + .4) + k, t * 7 * (b + .3), k);
      one.scale.setScalar((what === 'pail' && k % 2 ? 0 : 1) * (1 - ease(t, life * .55, life)) * (.8 + .7 * c));
      one.updateMatrix();
      flakes.setMatrixAt(k, one.matrix);
    }
    flakes.instanceMatrix.needsUpdate = true;
  });
};
