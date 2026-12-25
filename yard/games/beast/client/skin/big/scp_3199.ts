import * as THREE from 'three';
import type { Build } from '../kit.ts';
import { ease } from '../foe-pose.ts';
import { Clay, type V3 } from './clay.ts';
import { Gait, toward } from './gait.ts';
import { Creature, lensOf, type Flesh, type Shape, type Look, type Paint, type Rgb, lit, mixed, step } from './hide.ts';

// SCP-3199 (2026-12-24, after its painting): a plucked bird with a man's chest that still wears the lower half of its own egg. Its hands are of no
// use to it; its neck does everything: it draws back into its bend and pecks, brings up an egg and bends over it, hides its head
// and looks out over a cage. An egg is the same shell, shut and cracked, and what comes up out of it comes up neck first; the
// smallest wears the upper half for a hat.
const { sin, cos, PI, min, max, abs, floor, sqrt, hypot, atan2, exp } = Math;
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
/** A number from -1 to 1, always the same for the same one. */
const rough = (n: number): number => { const x = sin(n * 12.9898 + 4.1) * 43758.5453; return 2 * (x - floor(x)) - 1; };

/** Its bones: its trunk, its neck in ten, its head and lower beak, an arm of three and a leg of four on the near side, and the same on the far one. */
const B = { trunk: 0, neck: 1, head: 11, jaw: 12, arm: 13, fore: 14, hand: 15, shin: 16, shank: 17, heel: 18, toes: 19 } as const;
const FAR = 7, NECK = 10;
const other = (bone: number): number => (bone >= 20 ? bone - FAR : bone >= 13 ? bone + FAR : bone);
/** Where its neck begins, and how long each bone of it is: in clay it stands straight up, its beak to the ceiling. */
const ROOT: V3 = [-2, 73, 0], LINK = 7.3, TOP = ROOT[1] + NECK * LINK;
const LIMBS: readonly V3[] = [[-2, 71, 8.4], [0, 53.4, 11.4], [-10.6, 43, 12.2], [1, 37, 7], [4, 25, 9], [-1.4, 6.6, 10], [-5, 3, 10.4]];
const REST: readonly V3[] = [[0, 50, 0], ...Array.from({ length: NECK }, (_, k): V3 => [ROOT[0], ROOT[1] + k * LINK, 0]), [ROOT[0], TOP, 0], [ROOT[0] - 3, TOP + 7.6, 0], ...LIMBS, ...LIMBS.map(([x, y, z]): V3 => [x, y, -z])];
/** The tints of the clay. */
const T = { flesh: 0, leg: 1 } as const;

function body(): Clay {
  const c = new Clay(), x = ROOT[0];
  // A chest of nothing but ribs, a waist that goes down into the shell.
  c.lump(B.trunk, [-2, 68, 0], [-1, 57, 0], 6.8, 6.4, { wide: [1.24, 1.06], soft: 4 });
  c.lump(B.trunk, [-1, 57, 0], [1, 42, 0], 6.2, 5, { wide: 1.04, soft: 4 });
  c.lump(B.trunk, [-7.4, 69, 0], [-6.8, 55, 0], 1.3, 1, { soft: 2 });
  // The neck, in cords; where it stands in its shoulders it is as broad as they are.
  c.lump(B.trunk, [-2, 70, 0], [x, 77, 0], 6.6, 5.8, { wide: [1.2, 1], soft: 4 });
  for (let k = 0; k < NECK; k++) { const y = ROOT[1] + k * LINK, thick = (t: number): number => 6 - 1.3 * step(t, 0, .4) + .5 * step(t, .7, 1); c.lump(B.neck + k, [x, y, 0], [x, y + LINK, 0], thick(k / NECK), thick((k + 1) / NECK), { soft: 1.6 }); }
  skull(c);
  for (const s of [1, -1]) {
    const o = (bone: number): number => (s > 0 ? bone : other(bone)), z = (v: number): number => s * v;
    c.cord(B.trunk, [[-6.6, 71.4, z(1.6), 1], [-5.6, 73.4, z(5), 1.1], [-2.4, 72.8, z(8.6), 1.6]], { soft: 1.6 });
    c.cord(B.trunk, [[2.6, 74.6, z(2), 2], [3, 72, z(6), 2.4], [2.6, 64, z(5.4), 1.8]], { soft: 2.6 });
    c.lump(o(B.arm), [-2, 71, z(8.4)], [-2, 71, z(8.8)], 3.2, 3.2, { soft: 2.4 });
    c.lump(o(B.arm), [-2, 70, z(8.8)], [-.2, 55, z(11.2)], 2.5, 1.7, { soft: 1.6 });
    c.lump(o(B.arm), [-3.4, 67, z(9.4)], [-2, 59, z(10.8)], 1.7, 1.3, { soft: 1.6 });
    c.lump(o(B.fore), [.6, 53.8, z(11.4)], [-.4, 52.8, z(11.4)], 2, 2, { soft: 1.4 });
    c.lump(o(B.fore), [-.6, 53, z(11.4)], [-6, 47.6, z(11.8)], 2.1, 1.7, { soft: 1.4 });
    c.lump(o(B.fore), [-6, 47.6, z(11.8)], [-10.4, 43.2, z(12.2)], 1.6, 1.2, { soft: 1.4 });
    // A small hand, its fingers bent in.
    c.lump(o(B.hand), [-10.8, 42.8, z(12.2)], [-14, 40.6, z(12)], 1.7, 2, { wide: 1.3, soft: 1.2 });
    for (let k = 0; k < 4; k++) { const w = z(10.2 + 1.3 * k), long = [2.6, 3.2, 3, 2.3][k]!; c.lump(o(B.hand), [-14.4, 41, w], [-14.6 - long, 40 + .3 * k, w], .92, .86, { soft: .5 }); c.lump(o(B.hand), [-14.6 - long, 40 + .3 * k, w], [-14.2 - long * .7, 37.4 + .3 * k, w], .84, .74, { soft: .4 }); }
    c.lump(o(B.hand), [-12, 42.4, z(10)], [-15.6, 43.4, z(8.8)], .95, .8, { soft: .7 });
    // A bird's leg: the shin out of the shell, a joint that goes backward, a shank in rings, three toes and a spur.
    c.lump(o(B.shin), [1, 37, z(8)], [3.4, 27, z(8.8)], 4.9, 3.6, { soft: 2.6, tint: T.leg });
    c.lump(o(B.shank), [4.6, 25.4, z(9)], [3.6, 24, z(9)], 3.3, 3.3, { soft: 1.6, tint: T.leg });
    c.lump(o(B.shank), [3.6, 24, z(9)], [-1, 8, z(10)], 2.8, 2.3, { soft: 1.6, tint: T.leg });
    c.lump(o(B.heel), [-1.2, 7.4, z(10)], [-4, 4, z(10.3)], 3.1, 3, { soft: 1.6, tint: T.leg });
    for (const [turn, long] of TOES) toe(c, o(B.toes), s, turn, long);
  }
  return c;
}
/** Which way each toe goes, from straight ahead, and how long it is; the last is the spur behind. */
const TOES = [[-.62, 11], [0, 13], [.62, 11], [PI - .3, 7]] as const;
const toeAt = (side: number, turn: number, far: number): readonly [x: number, z: number] => [-5 - cos(turn) * far, side * 10.4 + side * sin(turn) * far];
function toe(c: Clay, bone: number, side: number, turn: number, long: number): void {
  const [mx, mz] = toeAt(side, turn, long * .5), [ex, ez] = toeAt(side, turn, long), [sx, sz] = toeAt(side, turn, 1);
  c.lump(bone, [sx, 3.4, sz], [mx, 3.5, mz], 2.5, 2.1, { soft: 1.2, tint: T.leg });
  c.lump(bone, [mx, 3.5, mz], [ex, 2.2, ez], 2.2, 1.9, { soft: .9, tint: T.leg });
}
/** The head of a carrion bird, in clay with its beak to the ceiling, its crown to the right and its throat to the left: brows like fists over small eyes, and the line of its mouth far back in its cheek. */
function skull(c: Clay): void {
  const x = ROOT[0], y = TOP;
  c.lump(B.head, [x, y - 2, 0], [x + .5, y + 3, 0], 5.2, 6.2, { wide: [1, .9], soft: 3 });
  c.lump(B.head, [x + .5, y + 3, 0], [x + .8, y + 9.4, 0], 6.4, 6, { wide: [.88, .84], soft: 3 });
  c.lump(B.head, [x + .8, y + 9.4, 0], [x + .7, y + 14.4, 0], 6, 4.7, { wide: [.84, .76], soft: 2.6 });
  c.lump(B.jaw, [x - 3.4, y + 2, 0], [x - 3.8, y + 9, 0], 3, 2.4, { wide: 1.35, soft: 2.4 });
  for (const s of [1, -1]) {
    c.cord(B.head, [[x + 3, y - .4, s * 4, 1.7], [x + 2.3, y + 4.4, s * 5.2, 2.8], [x + 1.7, y + 9.4, s * 5, 2.7], [x + 1.5, y + 13.8, s * 3.6, 1.4]], { soft: 1.2 });
    c.lump(B.head, [x + 5, y + 6, s * 1.4], [x + 4.6, y + 12.6, s * 1.6], 1.6, 1.1, { soft: 1.6 });
    c.lump(B.head, [x - 1.6, y + 5.8, s * 6.9], [x - 1.4, y + 9.6, s * 6.5], 1.7, 1.5, { soft: .8, cut: true });
    c.cord(B.head, [[x - 1.4, y + 3.4, s * 5, .9], [x - 3, y + 6.8, s * 4.8, 1.1], [x - 2.4, y + 11, s * 4, .8]], { soft: 1 });
    c.lump(B.head, [x - 2.6, y + 1.6, s * 3.4], [x - 2.6, y + 8, s * 3], 2.6, 2, { soft: 2 });
    c.cord(B.head, [[x - 4.2, y + 4.6, s * 4.8, .5], [x - 3.6, y + 9.6, s * 4.3, .7], [x - 3.2, y + 14, s * 3.8, .7]], { soft: .7, cut: true });
  }
}
/** A place along a half of its beak: its ridge, its edge at the mouth, and half as wide as it is there. */
type Bill = readonly [ridgeX: number, ridgeY: number, edgeX: number, edgeY: number, wide: number];
/** The two halves of the beak, in clay with their points to the ceiling: the upper one deep and hooked over the lower. */
const UPPER: readonly Bill[] = [[4.4, 7, -2.2, 7.4, 3.5], [4.7, 12.6, -2.5, 12, 3.1], [4.5, 18, -2.6, 16.8, 2.5], [3.7, 23.2, -2.7, 21.6, 1.9], [2.1, 27.8, -3, 25.8, 1.3], [-.6, 31.2, -3.8, 29, .85], [-3.8, 33, -5, 31.8, .42], [-6.4, 33.2, -6.4, 33.2, .02]];
const LOWER: readonly Bill[] = [[-5.4, 5, -1.6, 5.4, 3.1], [-5.5, 10, -2.1, 10, 2.7], [-5.2, 15, -2.3, 15, 2.1], [-4.7, 20, -2.4, 19.8, 1.5], [-4.1, 24.4, -2.7, 24.2, .9], [-3.5, 27.6, -3.5, 27.6, .02]];
/** One of them as a shape: round over its ridge, flat along the mouth. */
function bill(at: readonly Bill[]): THREE.BufferGeometry {
  const rows = 26, round = 20, points: number[] = [], index: number[] = [], last = at.length - 1, turned = at[0]![0] > at[0]![2];
  const on = (t: number, k: number): number => { const u = t * last, i = min(last - 1, floor(u)), f = u - i, p = (n: number): number => at[min(last, max(0, n))]![k]!, [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)]; return b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a))); };
  for (let i = 0; i <= rows; i++) {
    const t = i / rows, rx = on(t, 0), ry = on(t, 1), ex = on(t, 2), ey = on(t, 3), w = max(.01, on(t, 4));
    for (let k = 0; k < round; k++) { const a = k / round * 2 * PI, c = cos(a), down = (1 - c) / 2, flat = min(1, down * 1.16), side = abs(sin(a)) ** .82 * (down > .86 ? .82 : 1); points.push(ROOT[0] + rx + (ex - rx) * flat, TOP + ry + (ey - ry) * flat, Math.sign(sin(a)) * side * w * (.72 + .28 * sin(PI * min(1, down * 1.2)))); }
  }
  for (let i = 0; i < rows; i++) for (let k = 0; k < round; k++) { const a = i * round + k, b = i * round + (k + 1) % round, c = a + round, d = b + round; if (turned) index.push(a, c, b, b, c, d); else index.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry();
  g.setIndex(index); g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); g.computeVertexNormals();
  return g;
}

/** The cords its neck is twisted of, its ribs, and the rings round its shanks and its toes. */
function relief(x: number, y: number, z: number): number {
  const round = (u: number, sharp: number): number => { const d = abs(u - Math.round(u)) * 2; return sqrt(max(0, 1 - sharp * d * d)) - .6; };
  if (y > 71 && y < TOP + 3) {
    const a = atan2(z, x - ROOT[0]), k = step(y, 71, 80) * (1 - step(y, TOP - 5, TOP + 3));
    return k * (1.5 * round(a * 6 / (2 * PI) + .05 * (y - 73) + .2 * sin(y * .15 + .8), .985) + .5 * round(a * 13 / (2 * PI) - .02 * y + .3 * sin(y * .22), .9) * (.4 + .6 * step(y, 73, 95)));
  }
  if (y >= TOP + 3 && y < TOP + 14) {
    const u = x - ROOT[0], v = y - TOP, w = abs(z);
    return .34 * round((hypot(u + 1, (v - 8) * .8, w * .3) + .5 * sin(v * .9 + w)) / 1.5, .9) * step(v, 3, 5) * (1 - step(v, 11, 14)) * step(hypot(u + 1.2, v - 7.8), 1.8, 3.2);
  }
  if (y > 47 && y <= 71 && abs(z) < 7.6 && x < 4) {
    const w = abs(z), here = step(y, 47, 50) * (1 - step(y, 67, 70)) * step(w, .9, 2) * (1 - step(w, 6.8, 7.6)) * step(-x, -4, -1);
    return here * 1.35 * round((y - .62 * w + .05 * w * w) / 3.1, .98);
  }
  if (y < 25) return .42 * round((y + .3 * x) / 2.1, .95) * step(y, 7, 10) + (y < 6 ? .2 * round(hypot(x + 5, abs(z) - 10.4) / 1.9, .9) * step(hypot(x + 5, abs(z) - 10.4), 2, 4) : 0);
  return 0;
}

const FLESH = lit(0x3d302c), LIGHT = lit(0x76605a), DEEP = lit(0x0b0909), SHANK = lit(0x54443a), HORN = lit(0xa39a86), HORNDARK = lit(0x201d1d), WHITE = lit(0xd8d2c0), BLACK = lit(0x0d0b0c);
const put = (out: Look, [r, g, b]: Rgb, k = 1): void => { out.r = r * k; out.g = g * k; out.b = b * k; };
const skinned: Paint = (p, out) => {
  let c = mixed(FLESH, LIGHT, .6 * step(p.open, .75, 1.05));
  c = mixed(c, SHANK, .85 * p.tint[T.leg]!);
  c = mixed(DEEP, c, step(p.open, .05, .8));
  put(out, c, .42 + .62 * step(p.open, .1, 1));
  out.metal = -.1; out.rim = 1.2 * p.open * p.open - 1; out.deep = .5; out.wet = (1.15 - .45 * p.tint[T.leg]!) * step(p.open, .35, .95); out.thin = .04;
};
const beaked: Paint = (p, out) => {
  // Grey-black horn, in streaks along it, worn pale at its edges and its point; and its nostril.
  const x = p.x - ROOT[0], y = p.y - TOP, w = abs(p.z), streak = .5 + .5 * sin(w * 3.1 + x * 1.7 + .9 * sin(y * .7 + x)), hole = 1 - step(hypot((x - 1.6) * .8, (y - 13.4) * .5), .5, .9);
  const worn_ = min(1, .85 * step(-x, 1.2, 2.5) * (1 - step(-x, 2.7, 4.2)) * step(y, 11, 17) + .8 * step(y + .2 * x, 26, 31) + .22 * step(x, 3.2, 4.6) * step(y, 14, 22)) * (.62 + .38 * streak);
  put(out, mixed(mixed(HORNDARK, HORN, min(1, .07 + .16 * streak * step(y, 9, 16) + .8 * worn_)), BLACK, hole * step(w, 1.2, 2.1)));
  out.metal = -.05; out.deep = .25; out.wet = .8; out.rim = -.35;
};
const clawed: Paint = (p, out) => { put(out, mixed(HORNDARK, HORN, .15 + .85 * step(p.n % 7 / 7 + p.y * .2, .2, 1.2))); out.wet = .5; };

const make = (flesh: Flesh): void => {
  const clay = body(), far = 1000;
  flesh.clay(clay.skin(.95, { to: [far, TOP - 1.6, far], reach: 9, relief, half: true }), skinned, other);
  flesh.clay(clay.skin(.62, { from: [-far, TOP - 3, -far], reach: 8, relief, half: true }), skinned, other);
  flesh.shape(bill(UPPER), B.head, beaked).shape(bill(LOWER), B.jaw, beaked);
  for (const s of [1, -1]) {
    const o = (bone: number): number => (s > 0 ? bone : other(bone)), eye: V3 = [ROOT[0] - .55, TOP + 7.8, s * 4.8];
    flesh.shape(new THREE.SphereGeometry(1.25, 14, 10).scale(.8, 1, .8).translate(...eye), B.head, (p, out) => { const u = (p.x - eye[0]) / 1.25, v = (p.y - eye[1]) / 1.25 - .35, r = hypot(u, v); put(out, r < .3 ? BLACK : r < .55 ? mixed(HORNDARK, WHITE, .5) : mixed(HORNDARK, WHITE, .85)); out.wet = 1; out.glow = r < .3 ? 0 : .1; });
    for (const [turn, long] of TOES) { const [rx, rz] = toeAt(s, turn, long + .2), [px, pz] = toeAt(s, turn, long + 7.6); flesh.thorn(o(B.toes), [rx, 2.8, rz], [px, .2, pz], 1.7, clawed, { bend: [0, 1.4, 0], round: 7, rows: 6 }); }
  }
};

// ---- its shell --------------------------------------------------------------------------------------------------------------------

/** The bones of the shells: the lower half it wears, the upper half that was over it, a whole egg, the one it lays, the hat of the smallest, pieces that fly, and the slime at its beak. */
const S = { lower: 0, upper: 1, whole: 2, laid: 3, hat: 4, piece: 5, slime: 10 } as const, PIECES = 5;
/** The middle of the egg, half as wide and half as high as it is. */
const MID = 48, WIDE = 16.4, HIGH = 20;
const roundAt = (up: number): number => { const u = min(1, max(-1, up)); return WIDE * sqrt(1 - u * u) * (1 - .12 * u); };
/** How high over its middle it is broken, at each turn round it from its front: higher behind, in large pieces that are no two alike: some long and flat, some a splinter. */
const TEETH = 9, CORNERS = Array.from({ length: 2 * TEETH }, (_, k) => [(k + .62 * rough(k + 3) * .5 + (k % 2 === 0 ? .18 : -.18) * rough(k + 17)) * PI / TEETH, -3.4 * cos(k * PI / TEETH) + (k % 2 === 0 ? 1.7 : -1.7) + 2.3 * rough(k + 31)] as const);
function brokenAt(turn: number): number {
  const n = CORNERS.length, t = ((turn % (2 * PI)) + 2 * PI) % (2 * PI);
  for (let k = 0; k <= n; k++) { const [a, y] = CORNERS[(k + n - 1) % n]!, [b, z] = CORNERS[k % n]!, from = k === 0 ? a - 2 * PI : a, to = k === n ? b + 2 * PI : b; if (t >= from && t <= to) return y + (z - y) * (t - from) / (to - from); }
  return CORNERS[0]![1];
}
/** One half of a shell, `up` or low, outside and in, with the thickness of its broken edge; how far each point is from that edge comes with it. */
function half(up: boolean): { readonly shape: THREE.BufferGeometry; readonly edge: readonly number[] } {
  const turns = CORNERS.flatMap(([a], k) => { const b = CORNERS[(k + 1) % CORNERS.length]![0] + (k + 1 === CORNERS.length ? 2 * PI : 0); return [0, 1, 2].map((i) => a + (b - a) * i / 3); }), n = turns.length, off = [0, .55, 1.15, 2.6], rows = 9, thick = 2;
  const points: number[] = [], normals: number[] = [], edge: number[] = [], index: number[] = [];
  const all = off.length + rows;
  for (const inside of [false, true]) for (const turn of turns) {
    const from = brokenAt(turn), way = up ? 1 : -1;
    for (let k = 0; k < all; k++) {
      const high = k < off.length ? from + way * off[k]! : mix(from + way * off.at(-1)!, way * HIGH, ((k - off.length + 1) / rows) ** .8), u = max(-1, min(1, high / HIGH)), r = max(0, roundAt(u) - (inside ? thick : 0)), e = .02, rise = (roundAt(min(1, u + e)) - roundAt(max(-1, u - e))) / (2 * e * HIGH), l = hypot(1, rise), pole = abs(u) > .995, s = inside ? -1 : 1;
      points.push(-r * cos(turn), high * (inside ? .955 : 1), r * sin(turn));
      normals.push(pole ? 0 : -s * cos(turn) / l, s * (pole ? way : -rise / l), pole ? 0 : s * sin(turn) / l);
      edge.push(k < off.length ? off[k]! : 9);
    }
  }
  const quad = (a: number, b: number, c: number, d: number, turned: boolean): void => { if (turned) index.push(a, c, b, b, c, d); else index.push(a, b, c, b, d, c); };
  for (const [m, inside] of [false, true].entries()) for (let i = 0; i < n; i++) for (let k = 0; k + 1 < all; k++) { const a = (m * n + i) * all + k, b = (m * n + (i + 1) % n) * all + k; quad(a, b, a + 1, b + 1, inside === up); }
  // The edge itself.
  const first = points.length / 3;
  for (const turn of turns) for (const r of [0, thick]) { const y = brokenAt(turn), w = roundAt(y / HIGH) - r; points.push(-w * cos(turn), y, w * sin(turn)); normals.push(0, up ? -1 : 1, 0); edge.push(0); }
  for (let i = 0; i < n; i++) { const a = first + i * 2, b = first + (i + 1) % n * 2; quad(a, b, a + 1, b + 1, !up); }
  const shape = new THREE.BufferGeometry();
  shape.setIndex(index); shape.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); shape.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  return { shape, edge };
}
const SHELL = lit(0x272f3a), SHELLDARK = lit(0x10131b), RIND = lit(0xd9cba4);
const shelled = (edge: readonly number[] | null, inner = -1): Paint => (p, out) => {
  const e = edge === null ? 9 : edge[p.n]!, inside = inner >= 0 && p.n >= inner;
  put(out, mixed(RIND, inside ? SHELLDARK : SHELL, step(e, .7, 1.1)), inside ? .8 : 1);
  out.metal = .1; out.deep = e < 1 ? .25 : inside ? .3 : 1; out.wet = e < 1 ? .4 : inside ? .5 : .95; out.rim = inside ? -.9 : -.25; out.glow = e < 1 ? .05 : 0;
};
/** A whole egg, and the crack that runs down it from its top. */
function egg(flesh: Flesh, bone: number, [x, y, z]: V3): void {
  const lathe = new THREE.LatheGeometry(Array.from({ length: 27 }, (_, k) => { const u = -cos(PI * k / 26); return new THREE.Vector2(max(.001, roundAt(u)), u * HIGH); }), 44);
  flesh.shape(lathe.translate(x, y, z), bone, shelled(null));
  const points: number[] = [], normals: number[] = [], index: number[] = [];
  for (let i = 0; i <= 15; i++) {
    const u = .84 - 1.36 * i / 15, turn = .95 + .3 * sin(i * .42) + .13 * rough(i + 80), wide = .085 * sin(PI * (i + .6) / 16.2) * (1 + .5 * rough(i + 90)) / max(.4, roundAt(u) / WIDE);
    for (const s of [-1, 1]) { const t = turn + s * wide, r = roundAt(u) * 1.012 + .1; points.push(x - r * cos(t), y + u * HIGH, z + r * sin(t)); normals.push(-cos(t), .1, sin(t)); }
    if (i > 0) { const a = 2 * i; index.push(a - 2, a, a - 1, a - 1, a, a + 1); }
  }
  const crack = new THREE.BufferGeometry();
  crack.setIndex(index); crack.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); crack.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  flesh.shape(crack, bone, (_p, out) => { put(out, RIND); out.glow = .16; out.wet = .3; });
}
const SHELLS: readonly V3[] = [[0, 0, 0], [0, 0, 0], [60, 0, 0], [120, 0, 0], [180, 0, 0], ...Array.from({ length: PIECES }, (_, k): V3 => [220 + 12 * k, 0, 0]), [300, 0, 0]];
const makeShell = (flesh: Flesh): void => {
  const low = half(false), high = half(true), hat = half(true), inner = (h: { readonly edge: readonly number[] }): number => CORNERS.length * 3 * 13 * Number(h.edge.length > 0);
  flesh.shape(low.shape, S.lower, shelled(low.edge, inner(low)));
  flesh.shape(high.shape, S.upper, shelled(high.edge, inner(high)));
  egg(flesh, S.whole, SHELLS[S.whole]!); egg(flesh, S.laid, SHELLS[S.laid]!);
  flesh.shape(hat.shape.translate(SHELLS[S.hat]![0], 0, 0), S.hat, shelled(hat.edge, inner(hat)));
  for (let k = 0; k < PIECES; k++) {
    const x = SHELLS[S.piece + k]![0], round = Array.from({ length: 5 }, (_, i) => { const a = i / 5 * 2 * PI, far = (3 + .5 * k % 2) * (1 + .4 * rough(k * 7 + i)); return [far * cos(a), far * sin(a)] as const; }), points: number[] = [], normals: number[] = [], index: number[] = [], edge: number[] = [];
    for (const [z, s] of [[.8, 1], [-.2, -1]] as const) { points.push(x, 0, z); normals.push(0, 0, s); edge.push(9); for (const [a, b] of round) { points.push(x + a * .78, b * .78, z - .25); normals.push(0, 0, s); edge.push(9); } for (const [a, b] of round) { points.push(x + a, b, z - .45); normals.push(0, 0, s); edge.push(0); } }
    for (const m of [0, 11]) for (let i = 0; i < 5; i++) { const j = (i + 1) % 5, t = (a: number, b: number, c: number): void => { if (m === 0) index.push(m + a, m + b, m + c); else index.push(m + a, m + c, m + b); }; t(0, 1 + i, 1 + j); t(1 + i, 6 + i, 6 + j); t(1 + i, 6 + j, 1 + j); }
    const g = new THREE.BufferGeometry(); g.setIndex(index); g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    flesh.shape(g, S.piece + k, shelled(edge));
  }
  // One piece of its edge has broken out and hangs by the skin of it, over the front of the shell.
  {
    const turn = 1.02, out = [[-4.6, .8], [-1.2, 2.2], [3.6, .6], [4.8, -3.2], [1.6, -9.4], [-1.4, -7.2], [-3.6, -3.4]] as const, points: number[] = [], normals: number[] = [], index: number[] = [], edge: number[] = [], n = out.length;
    for (const [z, sgn] of [[1.1, 1], [-.8, -1]] as const) { points.push(0, -2.4, z + .5); normals.push(0, 0, sgn); edge.push(9); for (const [a, b] of out) { points.push(a * .9, -2.4 + (b + 2.4) * .9, z + .2); normals.push(0, 0, sgn); edge.push(9); } for (const [a, b] of out) { points.push(a, b, z - .2 * sgn); normals.push(0, 0, sgn); edge.push(0); } }
    const m = 1 + 2 * n;
    for (const from of [0, m]) for (let i = 0; i < n; i++) { const j = (i + 1) % n, t = (a: number, b: number, c: number): void => { if ((from === 0) === true) index.push(from + a, from + c, from + b); else index.push(from + a, from + b, from + c); }; t(0, 1 + i, 1 + j); t(1 + i, 1 + n + i, 1 + n + j); t(1 + i, 1 + n + j, 1 + j); }
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = 1 + n + i, b = 1 + n + j; index.push(a, b, m + a, b, m + b, m + a); }
    const g = new THREE.BufferGeometry(); g.setIndex(index); g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    const y = brokenAt(turn) + .6, r = roundAt(y / HIGH) + 1.3;
    g.rotateX(-.62).rotateZ(.42).applyMatrix4(new THREE.Matrix4().makeRotationY(turn - PI / 2)).translate(-r * cos(turn), y, r * sin(turn));
    // It is flat, so its hide would lie on it like a print.
    const like = shelled(edge);
    flesh.shape(g, S.lower, (q, look) => { like(q, look); if (edge[q.n]! > 1) { look.r *= .5; look.g *= .5; look.b *= .5; look.deep = .22; look.wet = .5; } });
  }
  // A thread of slime at the point of its beak, a drop at its end; it hangs straight down whatever its head does.
  const slimy: Paint = (_p, out) => { put(out, mixed(SHELLDARK, SHELL, .7)); out.wet = 1.2; out.rim = .2; out.metal = 0; };
  const at = SHELLS[S.slime]!;
  flesh.thorn(S.slime, [at[0], .4, 0], [at[0], -11, 0], .55, slimy, { round: 6, rows: 7 }); flesh.shape(new THREE.SphereGeometry(.62, 8, 7).scale(1, 1.5, 1).translate(at[0], -9.6, 0), S.slime, slimy);
  // Slime that hangs from it.
  for (const [turn, u, long] of [[.5, -.86, 6.4], [1.1, -.62, 4.2], [1.7, -.7, 3.4], [2.7, -.9, 4.6], [-1.2, -.8, 4], [2.1, -.5, 5.2]] as const) { const r = roundAt(u), y = u * HIGH; flesh.thorn(S.lower, [-r * cos(turn), y + .8, r * sin(turn)], [-r * cos(turn), y - long, r * sin(turn)], .5, (_p, out) => { put(out, mixed(SHELLDARK, SHELL, .8)); out.wet = 1; out.rim = -.4; }, { round: 6, rows: 5 }); }
};

// ---- the ways it stands ------------------------------------------------------------------------------------------------------------

/** Where a hand is, from its shoulder; how far its elbow goes out to its side. */
type Hand = readonly [x: number, y: number, z: number, out: number];
/** Where a foot's ball is, how far its heel is off the floor, and its toes. */
type Foot = readonly [x: number, y: number, z: number, tip: number, curl: number];
type Way = {
  /** How far its trunk is from where it was in clay, tipped to its front, and turned to the lens. */
  readonly trunk: readonly [x: number, y: number, tip: number, turn: number];
  /** How far its trunk is down in its shell, how much longer its neck is, and how large its head. */
  readonly sunk: number; readonly long: number; readonly size: number;
  /** How far each part of its neck goes on round to its front, its head after them, and its beak open. */
  readonly neck: readonly number[]; readonly head: number; readonly jaw: number;
  /** How far its neck and head look out of the picture. */
  readonly looks: number;
  readonly hands: readonly [Hand, Hand]; readonly feet: readonly [Foot, Foot];
};
const flat = (w: Way): Float64Array => Float64Array.from([...w.trunk, w.sunk, w.long, w.size, ...w.neck, w.head, w.jaw, w.looks, ...w.hands.flat(), ...w.feet.flat()]);
const I = { sunk: 4, long: 5, size: 6, neck: 7, head: 17, jaw: 18, looks: 19, hands: 20, feet: 28 } as const;

/** As it is painted: its hands at its chest, its neck an arch and its beak hanging over what lies there. */
const RESTS: Way = {
  trunk: [0, -4.4, .03, .86], sunk: 0, long: 1.10, size: .92,
  neck: [-.08, .02, .2, .44, .58, .58, .46, .28, .14, .06], head: .02, jaw: .02, looks: 0,
  hands: [[-11, -8, -1, 1], [-13, -9, 3, .9]], feet: [[6, 3, 12, 0, 0], [-13, 3, -10.4, 0, 0]],
};
/** Before it pecks: its neck drawn back over it, its beak level on him, a foot off the floor. */
const CRANES: Way = {
  ...RESTS, trunk: [6, -11, -.14, .8],
  neck: [-.5, -.44, -.16, .34, .8, .9, .7, .32, .04, -.06], head: -.36, jaw: .03,
  hands: [[-9, -4, 0, 1.2], [-11, -5, 2, 1.1]], feet: [[7, 3, 11, 0, 0], [-12, 12, -10, .5, .6]],
};
/** The peck: its neck straight out, its arms thrown back, all of it over its front foot. */
const PECKS: Way = {
  ...RESTS, trunk: [-6, -4, .42, .5],
  neck: [.62, .34, .12, .02, -.02, -.02, 0, .02, .04, .04], head: .06, jaw: .1,
  hands: [[6, -12, 6, .6], [6, -12, -6, .6]], feet: [[6, 3, 11, .3, 0], [-20, 3, -10, 0, 0]],
};
/** Laying: down on its legs, its neck drawn in and swollen. */
const SQUATS: Way = { ...RESTS, trunk: [1, -11, .04, .86], neck: [-.2, -.16, .1, .5, .7, .7, .5, .2, 0, 0], head: -.1, jaw: .02, hands: [[-8, -13, 0, 1.4], [-9, -13, 2, 1.3]] };
/** The egg out of its beak, its neck bent right over. */
const GIVES: Way = { ...RESTS, trunk: [3, -4, .1, .86], neck: [.04, .14, .3, .42, .46, .44, .36, .26, .16, .1], head: .3, jaw: .98 };
/** Its head down over what it has laid. */
const SEES: Way = { ...RESTS, trunk: [2, -4, .1, .86], neck: [.08, .2, .34, .44, .44, .4, .32, .22, .14, .1], head: .26, jaw: .1 };
/** In a fright: its neck shot up, its hands in the air. */
const STARTS: Way = { ...RESTS, trunk: [3, 1, -.14, 1.05], long: .74, neck: [-.1, -.04, .04, .06, .08, .1, .14, .2, .3, .3], head: .5, jaw: .74, hands: [[-6, 14, 6, 1.6], [-6, 15, -4, 1.6]], feet: [[6, 3, 12, .1, 0], [-10, 3, -11, 0, 0]] };
/** Hiding in its shell: its trunk down in it, its neck folded and its head flat on the rim, both hands over it. */
const DUCKS: Way = { ...RESTS, trunk: [0, -5, 0, 1], sunk: 14, long: .6, neck: [-.74, -.62, -.1, .62, .92, .9, .66, .34, .06, -.16], head: -.1, jaw: .02, hands: [[-11, 9, -1, 1.3], [-12, 10, 0, 1.3]] };
/** In the cage: down on its legs, its hands on the rim and its neck out over the top. */
const PEERS: Way = {
  ...RESTS, trunk: [0, -14, 0, .9], sunk: 3,
  neck: [-.06, .02, .12, .24, .34, .42, .42, .32, .16, .04], head: -.04, jaw: .04,
  hands: [[-13, 0, 2, 1.1], [-14, 0, -1, 1]], feet: [[5, 3, 12, 0, 0], [-10, 3, -11, 0, 0]],
};
/** The others in there with it: one that holds its head higher, and one with its neck drawn back over it. */
const PEERING: readonly Way[] = [PEERS, { ...PEERS, long: .94, neck: [-.12, -.08, .02, .1, .24, .4, .44, .34, .2, .06], head: -.02 }, { ...PEERS, long: .9, neck: [-.2, -.24, -.12, .2, .5, .66, .5, .26, .06, -.06], head: -.1 }];
/** The smallest: its neck short, its head large, its feet close. */
const little = (so: Way): Way => ({ ...so, ...(so === RESTS ? { neck: [-.1, 0, .12, .24, .34, .34, .26, .18, .08, .02], head: -.06 } : {}), trunk: [so.trunk[0] * .7, so.trunk[1] - 5, so.trunk[2], so.trunk[3]], long: .58, size: 1.62, feet: so.feet.map(([x, y, z, a, b]) => [x * .8, y, z * .86, a, b] as const) as unknown as Way['feet'] });
const waysOf = (as: (so: Way) => Way) => ({ rests: flat(as(RESTS)), cranes: flat(as(CRANES)), pecks: flat(as(PECKS)), starts: flat(as(STARTS)), ducks: flat(as(DUCKS)), peers: PEERING.map((so) => flat(as(so))) });
const LARGE = waysOf((so) => so), SMALL = waysOf(little), LAYING = { squats: flat(SQUATS), gives: flat(GIVES), sees: flat(SEES) } as const;
/** Where the point of its beak is as its peck lands: a large one's, and the smallest's. */
const PECKS_TO = -92, LITTLE_TO = -78;
/** What it does as it lays and as it hatches, in shares of the act (foe-acts.ts `lays`, `hatches`): what its rule does lands at a third of the first. */
const LAYS = { squats: .13, bends: .2, gives: .31, drops: .34, down: .44, sees: .5, rises: .74 } as const;
const COMES = { cracks: .2, steps: .42, out: .52, stands: .82 } as const;
/** How much larger than what is left of it the whole egg stands: all of its neck is in there. */
const EGG = 1.86;

/** What is shaped once for all of its kind (ahead.ts). */
export const SHAPES = [{ name: 'a2_scp_3199', make }, { name: 'a2_scp_3199 shell', make: makeShell }] as const satisfies readonly Shape[];

/** How far it is turned to the lens as it stands, in radians. */
const TURNED = .1;
export const layer: Build = kit => {
  const { mood } = kit;
  const it = new Creature(kit, SHAPES[0], REST, { hide: 'bare', size: .05, fine: .19 }), go = new Gait(it), shell = new Creature(kit, SHAPES[1], SHELLS, { hide: 'shell', size: .03, fine: .1 }), w = LARGE.rests.slice(), w2 = LARGE.rests.slice();
  const from = new THREE.Vector3(), p = new THREE.Vector3(), yaw = new THREE.Quaternion(), turned = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), beakAt = new THREE.Vector3();
  // No two of a brood do the same at once: each goes by where it stood as it was first seen to live.
  let own = 0, peering = 0, lived = false;
  /** A piece of shell at a place, turned and as large; out of sight it is as good as nothing. */
  const lays = (bone: number, size: number, x = 0, y = 0, z = 0): THREE.Bone => { const b = shell.bones[bone]!; b.position.set(x, y, z); b.scale.setScalar(max(.0004, size)); return b; };
  const lens = lensOf(kit, TURNED);
  kit.move((time, attack, hit) => {
    // Pointed at it looks up at who does it.
    const seen = lens(time);
    if (!lived && time > 0) { lived = true; const x = abs(kit.body.getWorldPosition(p).x), apart = .5 + .5 * rough(Math.round(x * 40)); if (x > .05) { own = 9 * apart; peering = floor(2.99 * apart); } }
    const at = time === 0 ? 0 : time + own, tiny = kit.wears('tiny', time), hatch = mood.hatches, lay = mood.lays, shutIn = hatch === null ? kit.wears('egg', time) : 1 - ease(hatch, COMES.out, COMES.stands), inside = shutIn > .62;
    // In the cage it looks out, whatever it would do next out of there.
    const sleeps = kit.stands('sleeps', time), peers = kit.stands('peers', time), cranes = kit.stands('cranes', time) * (1 - peers), blow = min(1, max(0, attack)), fright = min(1, 1.7 * hit), ducks = max(min(1, mood.flees), mood.down, sleeps);
    const goes = (out: Float64Array, ways: typeof LARGE): Float64Array => { out.set(ways.rests); toward(out, ways.peers[peering]!, peers); toward(out, ways.cranes, cranes); toward(out, ways.pecks, blow); toward(out, ways.starts, fright); return toward(out, ways.ducks, ducks); };
    goes(w, LARGE);
    if (tiny > 0) toward(w, goes(w2, SMALL), tiny);
    if (lay !== null) { toward(w, LAYING.squats, ease(lay, 0, LAYS.squats)); toward(w, LAYING.gives, ease(lay, LAYS.bends, LAYS.gives)); toward(w, LAYING.sees, ease(lay, LAYS.drops, LAYS.sees)); toward(w, LARGE.rests, ease(lay, LAYS.rises, 1)); }
    // In its egg it is folded up small; it comes up out of it neck first.
    if (shutIn > 0) { toward(w, LARGE.peers[1]!, shutIn); w[I.long]! *= 1 - .74 * shutIn; w[I.sunk]! += 9 * shutIn; }
    kit.reaches(tiny < .5 ? PECKS_TO : LITTLE_TO);
    const idle = (1 - shutIn) * (1 - blow) * (1 - fright) * (lay === null ? 1 : 0) * (1 - ducks), breath = sin(at * 1.9);
    // Its head goes round as a bird's does, all at once, and is still.
    const beat = at * .62, n = floor(beat), snap = 1 - exp(-(beat - n) * 16), look = (k: number): number => mix(rough(n - 1 + k), rough(n + k), snap), sways = idle * (1 - .4 * cranes);

    it.stage.visible = !inside || (hatch !== null && hatch > COMES.cracks * .7);
    const grown = 1 - .42 * shutIn;
    // The middle of all of it is under its head as much as under its feet; an egg stands on its own.
    const tx = w[0]! - 17 * shutIn, ty = w[1]! + .45 * breath * idle, tip = w[2]!, turn = w[3]!, sunk = w[I.sunk]!;
    yaw.setFromAxisAngle(UP, turn); turned.setFromAxisAngle(Z, tip).multiply(yaw);
    // The shell sits on its hips, and the trunk stands in it.
    const middle = MID + ty;
    go.at[B.trunk]!.set(tx, 50 + ty - sunk, 0).sub(p.set(0, 0, 0)); go.turn[B.trunk]!.copy(turned);
    go.swell(B.trunk, 1 + .03 * breath * idle, 1, 1 + .03 * breath * idle);
    // The neck turns out of the way its trunk looks into the picture's own plane as it goes up, so its arch is seen from the side.
    const long = w[I.long]!, looks = w[I.looks]! + .5 * seen + .55 * mood.seeks + .22 * sways * look(0);
    go.of(B.trunk, ROOT[0], ROOT[1], ROOT[2], p);
    let bent = tip;
    for (let k = 0; k < NECK; k++) {
      bent += w[I.neck + k]! + sways * .02 * sin(at * 1.1 - k * .4) - (blow > 0 ? .12 * sin(PI * blow) * (k < 4 ? -1 : 1) : 0);
      const bone = B.neck + k, plane = turn * (1 - step(k, -.5, 3.5)) + looks * step(k, 3, NECK);
      go.at[bone]!.copy(p); go.turn[bone]!.setFromAxisAngle(UP, plane).multiply(turned.setFromAxisAngle(Z, bent));
      // A lump goes along it as the egg comes up.
      const gulp = lay === null ? 0 : exp(-(((k - 9 * ease(lay, .06, LAYS.gives)) / 1.3) ** 2)) * (1 - step(lay, LAYS.gives - .03, LAYS.gives + .02)) * step(lay, .02, .08);
      go.swell(bone, grown * (1 + .75 * gulp), long, grown * (1 + .75 * gulp));
      p.add(from.set(0, LINK * long, 0).applyQuaternion(go.turn[bone]!));
    }
    const size = w[I.size]! * grown;
    go.at[B.head]!.copy(p); go.turn[B.head]!.setFromAxisAngle(UP, looks + .6 * seen + .4 * mood.seeks + .3 * sways * look(9)).multiply(turned.setFromAxisAngle(Z, bent + w[I.head]! - .5 * seen + .12 * sways * look(40)));
    go.swell(B.head, size, size, size);
    const jaw = max(0, w[I.jaw]! - .03 + .9 * 4 * blow * (1 - blow) * step(blow, 0, .3) + .012 * sways * (1 + breath));
    go.at[B.jaw]!.set(REST[B.jaw]![0] - ROOT[0], REST[B.jaw]![1] - TOP, 0).multiplyScalar(size).applyQuaternion(go.turn[B.head]!).add(p);
    go.turn[B.jaw]!.copy(go.turn[B.head]!).multiply(turned.setFromAxisAngle(Z, jaw)); go.swell(B.jaw, size, size, size);

    for (const far of [0, 1]) {
      const o = (bone: number): number => (far ? other(bone) : bone), s = far ? -1 : 1, h = I.hands + 4 * far, arm = LIMBS[0]!, one = 18.1, two = 15.3;
      // An arm: its shoulder on its trunk, its hand where the way says, its elbow down and out.
      go.of(B.trunk, arm[0], arm[1], s * arm[2], from);
      const moves = sways * sin(at * 1.7 + 2 * far);
      p.set(w[h]!, w[h + 1]! + .7 * moves, s * w[h + 2]!).applyQuaternion(go.turn[B.trunk]!);
      const l = max(4, min(p.length(), one + two - .6)); p.setLength(l);
      const along = (one * one - two * two + l * l) / (2 * l), high = sqrt(max(0, one * one - along * along));
      beakAt.set(.5, -1, s * .8 * w[h + 3]!).applyQuaternion(go.turn[B.trunk]!); beakAt.addScaledVector(p, -beakAt.dot(p) / (l * l)).normalize();
      go.at[o(B.arm)]!.copy(from);
      const ex = from.x + p.x / l * along + beakAt.x * high, ey = from.y + p.y / l * along + beakAt.y * high, ez = from.z + p.z / l * along + beakAt.z * high;
      go.aim(o(B.arm), o(B.fore), ex, ey, ez); go.at[o(B.fore)]!.set(ex, ey, ez); go.aim(o(B.fore), o(B.hand), from.x + p.x, from.y + p.y, from.z + p.z);
      go.at[o(B.hand)]!.set(from.x + p.x, from.y + p.y, from.z + p.z); go.turn[o(B.hand)]!.copy(go.turn[o(B.fore)]!).multiply(turned.setFromAxisAngle(Z, .3 + .2 * moves));
      // A leg, out of the bottom of its shell.
      const f = I.feet + 5 * far, hip = LIMBS[3]!, runs = max(0, mood.flees) * (1 - mood.down), stepped = runs * sin(at * 25 + far * PI);
      from.set(hip[0], hip[1] - 50, s * hip[2]).applyQuaternion(turned.setFromAxisAngle(Z, tip).multiply(yaw)).add(p.set(tx, 50 + ty, 0));
      const out = hatch !== null && shutIn > 0 ? shutIn * (far ? 1 - ease(hatch, COMES.cracks, COMES.steps) : 1) : 0;
      go.leg(o(B.shin), from, mix(w[f]! - 11 * stepped - 17 * shutIn, tx, out), mix(w[f + 1]! + 8 * runs * max(0, cos(at * 25 + far * PI)), 30, out), mix(w[f + 2]!, 6 * s, out), w[f + 3]! + .4 * stepped, w[f + 4]!, 1, .15, .1 * s);
      go.turn[o(B.toes)]!.premultiply(turned.setFromAxisAngle(UP, .55 * turn)); go.turn[o(B.heel)]!.premultiply(turned);
    }

    // The shells. The one it wears; in its egg the whole of it, that rocks; as it comes out the upper half goes off, in pieces.
    const jerks = hatch === null ? shutIn * .05 * sin(at * 9) * max(0, sin(at * 1.3)) ** 6 : .1 * sin(hatch * 60) * (1 - step(hatch, COMES.cracks, COMES.steps)), large = mix(1, EGG, shutIn), rests = HIGH * large, opens = hatch === null ? 0 : ease(hatch, COMES.cracks * .6, COMES.out);
    const low = lays(S.lower, shutIn > .98 && hatch === null ? 0 : large, tx, mix(middle, rests, shutIn), 0); low.quaternion.setFromAxisAngle(Z, tip + jerks).multiply(yaw);
    const top = lays(S.upper, inside && hatch !== null ? large : 0, tx + 6 * opens, rests + 17 * opens, 0); top.quaternion.setFromAxisAngle(Z, jerks - .5 * opens).multiply(yaw);
    lays(S.whole, shutIn > .98 && hatch === null ? large : 0, tx, rests, 0).quaternion.setFromAxisAngle(Z, jerks);
    for (let k = 0; k < PIECES; k++) {
      const flies = hatch === null ? 0 : (hatch - COMES.out + .1) / .44, a = .3 + 1.25 * k, b = lays(S.piece + k, flies > 0 && flies < 1 ? (1.7 + .3 * rough(k)) * (1 - flies ** 4) : 0, tx - cos(a) * (12 + 44 * flies), 42 + 10 * rough(k + 5) + 40 * flies * (1.5 - 2.1 * flies), sin(a) * (12 + 30 * flies));
      b.rotation.set(flies * (4 + k), a + 3 * flies, flies * (5 - k));
    }
    // What it lays comes out of its beak small, and falls to its feet, where the one that lies there then comes out from under it.
    const comes = lay === null ? 0 : ease(lay, LAYS.bends, LAYS.gives), falls = lay === null ? 0 : min(1, max(0, (lay - LAYS.drops) / (LAYS.down - LAYS.drops)));
    beakAt.set(-2.6, 13 + 9 * comes, 0).multiplyScalar(size).applyQuaternion(go.turn[B.head]!).add(go.at[B.head]!);
    lays(S.laid, comes > 0 && falls < 1 ? .34 * comes + .5 * falls : 0, mix(beakAt.x, -30, falls), mix(beakAt.y, 15, falls * falls), beakAt.z + 4 * falls).quaternion.setFromAxisAngle(Z, .5 - .5 * falls);
    // The hat of the smallest: the other half of its egg.
    // Slime at the point of its beak, stretched as it moves.
    beakAt.set(-6.2, 32.6, 0).multiplyScalar(size).applyQuaternion(go.turn[B.head]!).add(go.at[B.head]!);
    lays(S.slime, inside || ducks > .5 ? 0 : 1, beakAt.x, beakAt.y, beakAt.z).scale.y = max(.0004, (inside || ducks > .5 ? 0 : 1) * (.8 + .22 * sin(at * .9) - .5 * blow));
    const hat = lays(S.hat, tiny * .74 * (inside ? 0 : 1)); beakAt.set(5.4 + 5 * hit + 1.6 * blow, 3.4, 0).multiplyScalar(size).applyQuaternion(go.turn[B.head]!).add(go.at[B.head]!); hat.position.copy(beakAt);
    hat.quaternion.copy(go.turn[B.head]!).multiply(turned.setFromAxisAngle(Z, -PI / 2 + .34 + .2 * hit + .03 * sways * breath));
    kit.body.rotation.z *= .4;
  });
};
