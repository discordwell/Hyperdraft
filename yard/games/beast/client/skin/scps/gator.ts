import * as THREE from 'three';
import type { Build, Piece, Point } from '../kit.ts';
import { sides } from '../kit.ts';
import { ease, heave, trip } from '../foe-pose.ts';
import { loft } from '../man.ts';
import { chance, lumps, step as rise } from '../fodder/coats.ts';
import { dice, hide, type Rib } from '../fodder/timber.ts';
import { type Far, Hide, blend, carved, cut, drawn, egg, horn, knee, limb, melt, once, patch, plain, points, sheen, twice, wet, winds } from './carve.ts';

// SCP-3579 (2026-12-24): a grown American alligator, four metres of it, that comes up out of a puddle a finger deep; the back
// half of it is still in there, which can't be. Every one is the same animal to the last scale, with the same scar over the
// left eye and the same chipped tooth, so all of them keep one time: they blink, turn, gape and snap together.
const { sin, cos, abs, max, min, floor, exp, sqrt, PI } = Math;

const HIDE = 0xffffff, BONE = 0xe9dcb8, CLAW = 0x2b2822, GUM = 0xb07068, SCAR = 0xcf9a90, IRIS = 0xa8762a, PUPIL = 0x070604, WATER = 0x040b11, EDGE = 0x7fa3b2, DROP = 0xb9d6de, WAVE = 0x35505c, WOOD = 0xe0ad2e, LEAD = 0x2c2c2e, RUBBER = 0xd98f8a, BRASS = 0xb9a25a;

/** What every one of them goes by: one time, and the snap of whichever bites. */
const herd = { now: 0, lead: 0, quiet: 0, many: 0, snap: 0, by: 0 };

/** Along its back from the skull to where the water has it: up, down and wide from the middle. */
const LONG = 92, SPINE = 12;
const BODY: readonly Rib[] = [[-5, 0, 3, 3, 4], [-3, 0, 6.4, 6.6, 8.2], [2, 0, 7, 7.6, 9.2], [8, 0, 7.2, 8.2, 9.8], [15, 0, 8, 9.2, 11.8], [26, 0, 9, 9.8, 14], [38, 0, 9, 9.4, 14], [50, 0, 8.2, 7.6, 12], [62, 0, 6.8, 5, 9], [76, 0, 5, 3, 6], [LONG, 0, 3.4, 1.4, 3]];
type Line = readonly Point[];
/** Its back as it lies there, gapes, throws itself, looks at the water, and in the cage. */
const LIES: Line = [[-18, 12.6, 0], [-8, 11.6, .4], [4, 10.6, .6], [17, 10, 0], [30, 8.8, -1], [42, 5.4, -1.6], [52, .4, -1], [58, -4, 0]];
const GAPES: Line = [[-16, 18.6, 0], [-7, 16, .4], [4, 13, .6], [17, 11, 0], [30, 8.8, -1], [42, 5.4, -1.6], [52, .4, -1], [58, -4, 0]];
const TWISTS: Line = [[-14, 10.4, 9], [-5, 10.4, 5], [6, 10.4, 0], [18, 10.4, -3], [30, 8.8, -3], [42, 5.4, -1.6], [52, .4, -1], [58, -4, 0]];
const SNAPS: Line = [[-43, 31, 0], [-35, 26, 0], [-24, 20, 0], [-9, 14.4, 0], [8, 10, 0], [24, 8, 0], [38, 3, 0], [48, -3, 0]];
const PEERS: Line = [[-15, 11.8, 2], [-6, 12.8, .8], [6, 11.6, 0], [18, 10.4, 0], [30, 8.8, -1], [42, 5.4, -1.6], [52, .4, -1], [58, -4, 0]];
const SINKS: Line = [[2, 2.6, 0], [10, .4, 0], [16, -2, 0], [20, -4, 0], [23, -4, 0], [25, -4, 0], [27, -4, 0], [28, -4, 0]];

/** How far to the side the edge of its mouth is, at a place along it, and how the edge runs up and down. */
const mouth = (x: number): number => 7.6 - 2.1 * rise(-7, -17, x) + .9 * exp(-(((x + 27) / 5) ** 2)) - 6 * rise(-29.5, -34.5, x) ** 2, lip = (x: number): number => -.3 + .75 * sin(x * .46 + 1.1) * rise(1, -8, x);
const SKULL: Far = (() => {
  const low = (f: Far, k: number): Far => (x, y, z) => f(x, y * k, z) / (k * .8), snout = low(melt(3, limb([-7, 3.4, 0], [-28.4, 3.2, 0], 7.2, 5.2), egg([-28.6, 3, 0], [4.8, 4.8, 6.3])), 1.62);
  const whole = melt(2.6, snout, egg([-1, 4.4, 0], [9, 5, 8.6]), twice(egg([1, 1.4, 7.4], [7.6, 5, 4.4])), egg([-30.4, 4.1, 0], [2.7, 1.7, 3])), brows = twice(melt(1, egg([-9.4, 7.2, 5], [4, 2.1, 2.3], [0, .16, .1]), limb([-6, 7.6, 5.4], [3, 6.6, 5.6], 1.8, 1.2)));
  const ridges = twice(limb([-13, 4.8, 2.2], [-26, 3.7, 1.9], .8, .5)), nose = twice(egg([-31.4, 5.8, 1.5], [1, .5, .6], [0, .5, 0]));
  return cut(.5, cut(.4, melt(1.2, whole, brows, ridges), (x, y) => (y - lip(x)) * .8), nose);
})();
const JAW: Far = (() => {
  const low = (f: Far, k: number): Far => (x, y, z) => f(x, y * k, z) / (k * .8), bar = low(melt(3, limb([-4, -4.4, 0], [-27, -3.2, 0], 7.4, 4.9), egg([-28, -3, 0], [3.8, 4, 5])), 1.8);
  return cut(.4, melt(3, bar, egg([1, -4.4, 0], [9, 5, 8.8]), egg([5, -6, 0], [9, 4.4, 8])), (x, y) => (lip(x) - .5 - 1.1 * rise(-2, 6, x) - y) * .8);
})();

/** Scale by scale: each a cushion of its own height and shade, in rows round it that stand a half beside each other. */
const scales = (): THREE.DataTexture => once('gator scales', () => {
  const w = 256, h = 256, across = 12, around = 24, mod = (n: number, by: number): number => ((n % by) + by) % by;
  // A seed for each, a little off its place in the row: a point belongs to the nearest, and is the higher the further it is from the next.
  const seeds = Array.from({ length: across * around }, (_, n) => [.5 + .56 * (chance(n, 1) - .5), .5 + .56 * (chance(n, 2) - .5), chance(n, 3)] as const);
  return drawn(w, h, (u, v) => {
    const x = u * across, y = v * around, i = floor(x), j = floor(y); let [one, two, own] = [9, 9, 0];
    for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) { const s = seeds[mod(j + q, around) * across + mod(i + p, across)]!, half = mod(j + q, 2) * .5, d = Math.hypot((i + p + s[0] + half - .25 - x) * .92, j + q + s[1] - y); if (d < one) { two = one; one = d; own = s[2]; } else if (d < two) two = d; }
    const high = min(1, (two - one) * 2.1) ** .6, tone = (.42 + .58 * high) * (.8 + .34 * own) + .06 * (lumps(u * 90, v * 90) - .5);
    return [tone, tone * (.985 + .03 * own), tone * (.93 + .1 * own), high * (.6 + .3 * own)];
  });
});

/** One plate of its back: a low cushion with a keel along it that is highest behind. */
function scute(long: number, wide: number, high: number): THREE.BufferGeometry {
  const at: number[] = [], tint: number[] = [], index: number[] = [], U = 7, V = 6;
  for (let i = 0; i <= U; i++) for (let j = 0; j <= V; j++) { const u = i / U * 2 - 1, v = j / V * 2 - 1, e = (1 - abs(u) ** 2.6) ** .5, keel = max(0, 1 - abs(v) * 2.4) * (.5 + .5 * u) * (1 - max(0, u - .72) * 3), h = sqrt(max(0, 1 - v * v)) * e * .5 + keel * .62; at.push(u * long / 2, h * high - .3, v * wide / 2 * (.35 + .65 * e)); const s = .55 + .5 * h + .4 * keel; tint.push(s, s, s * .97); }
  for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) { const a = i * (V + 1) + j, b = a + V + 1; index.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setIndex(index); g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(tint, 3)); g.computeVertexNormals(); return g;
}

export const gator: Build = kit => {
  kit.turn(0);
  const who = kit.who % 3, id = ++herd.many, p = new Hide(kit, sheen(kit, { map: scales(), deep: 1.5 })), it = p.bone(), pool = p.bone([0, 0, 0], it), spine = Array.from({ length: SPINE }, (_, k) => p.bone([k * LONG / (SPINE - 1), 0, 0], it)), head = p.bone([-2, 1, 0], spine[0]!), jaw = p.bone([0, -.6, 0], head), lids = sides.map(side => p.bone([-9.8, 7.2, side * 7], head));
  const legs = sides.map(side => ({ side, upper: p.bone([0, 0, 0], it), lower: p.bone([0, 0, 0], it), foot: p.bone([0, 0, 0], it) })), rings = [0, 1, 2].map(() => p.bone([0, 0, 0], pool)), drops = Array.from({ length: 9 }, () => p.bone([0, 0, 0], it)), splash = Array.from({ length: 16 }, () => p.bone([0, 0, 0], it)), wave = p.bone([-38, 0, 0], it), pencil = p.bone([2.6, 8, 7.6], head);
  const UPPER = 11, LOWER = 10.4;

  p.skin('gator', put => {
    const roll = dice(3579), ring = (y: number, z: number): number => Math.atan2(z, y) / (2 * PI);
    /** Its colour at a place: near black down its back, olive and mottled at its sides, pale under it. `under`: how far below it is, 0 to 1. */
    const hue = (under: number, x: number, y: number, z: number): readonly [number, number, number] => { const c = lumps(x * .21 + 40, y * .3 + z * .13 + 30), f = lumps(x * .8 + 9, y * .9 + z * .7 + 50), b = rise(.4, .95, under + .22 * (c - .5)), m = rise(.55, .8, c) * (1 - b) * .8, l = .78 + .5 * f; return [(.05 + .075 * m + .36 * b) * l, (.05 + .062 * m + .295 * b) * l, (.036 + .02 * m + .15 * b) * l]; };
    const chain = (x: number): readonly (readonly [THREE.Bone, number])[] => { const u = min(SPINE - 1.001, max(0, x / LONG * (SPINE - 1))), k = floor(u); return [[spine[k]!, 1 - u + k], [spine[k + 1]!, u - k]]; };
    put.soft(HIDE, wet(.72), hide(BODY, 96, 52, (a, x) => .5 * exp(-(((x - 15) / 3) ** 2)) * max(0, -cos(a)) + .3 * max(0, sin(x * .62)) ** 3 * (1 - abs(cos(a)))), x => chain(x), { lies: (x, y, z) => [x / 27, ring(y, z)], shade: (x, y, z, _nx, ny) => hue(.5 - .62 * ny - .02 * y, x, y, z) });
    // The plates of its back: six rows of them, two over the tail, and four great ones on its neck.
    for (let k = 0; k < 21; k++) for (const [a, s] of [[.13, 1], [.42, .92], [.74, .74]] as const) for (const side of sides) {
      const x = 9 + k * 4; if (k < 2 && a > .5 || x > 60 && a > .5 || x > 82) continue;
      let i = 0; while (i < BODY.length - 2 && BODY[i + 1]![0] < x) i++; const q = BODY[i]!, t = BODY[i + 1]!, u = (x - q[0]) / (t[0] - q[0]), up = q[2] + (t[2] - q[2]) * u, w = q[4] + (t[4] - q[4]) * u, an = a * side, big = s * (.92 + .16 * roll()) * (1 - .3 * rise(54, 80, x));
      put.soft(HIDE, wet(.9), scute(4.5 * big, 3.9 * big, 1.9 * big).rotateX(an * 1.15).translate(x, cos(an) * up - .1, sin(an) * w), v => chain(v), { shade: () => { const l = .8 + .3 * chance(k * 6 + a * 31, side); return [.095 * l, .09 * l, .066 * l]; } });
    }
    for (const [x, z] of [[1.6, 2.2], [1.6, -2.2], [5, 4.6], [5, -4.6], [5.4, 1.7], [5.4, -1.7]] as const) put.soft(HIDE, wet(.9), scute(5.4, 4.2, 2.4).translate(x, 6.6 - abs(z) * .16, z), v => chain(v), { shade: () => [.095, .09, .066] });

    // ---- its head
    const side_ = (x: number, y: number, z: number): readonly [number, number] => [x / 24, (abs(z) - y * 1.1) / 27];
    put.rigid(head, HIDE, wet(.72), carved(SKULL, [-36, -2.4, -13], [10, 11, 13], .82), { lies: side_, shade: (x, y, z, _nx, ny) => { if (ny < -.62 && abs(z) < mouth(x) - 1 && x < 1) return [.34 + .06 * sin(x * 2.2), .13, .115]; const jaw_ = rise(3.4, .2, y) * (1 - rise(2, 7, x) * .5); return hue(.34 * (1 - ny) * .7 + .72 * jaw_, x + 60, y, z); } });
    put.rigid(jaw, HIDE, wet(.7), carved(JAW, [-34, -11, -11], [15, 2.4, 11], .86), { lies: side_, shade: (x, y, z, _nx, ny) => { if (ny > .7 && abs(z) < mouth(x) - 1.2 && x < 2) return [.4, .16 + .02 * sin(x), .14]; return hue(.82 + .2 * rise(-2, -6, y), x + 90, y, z); } });
    put.rigid(jaw, GUM, wet(.4, .03), hide([[1, -.9, .5, 1, 3.6], [-3, -.5, .9, 1, 4.3], [-10, -.3, 1, 1, 4.4], [-18, -.3, .8, 1, 3.6], [-23, -.5, .3, .6, 1.8]], 20, 16, (a, x) => .16 * sin(x * 1.4) * max(0, cos(a))));
    // Inside it is smooth: its palate and the floor of its mouth.
    const lining = (up: 1 | -1): THREE.BufferGeometry => { const at_: number[] = [], idx: number[] = [], N = 26, M = 10; for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const x = 1.6 - i * 1.24, w = max(.1, mouth(x) - 1.15), z = (j / M * 2 - 1) * w, bow = (1 - (z / w) ** 2); at_.push(x, lip(x) + (up > 0 ? -.34 - 1.1 * rise(-2, 6, x) : -.1) + .08 * up * sin(x * 2.1) * bow, z); } for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; if (up > 0) idx.push(a, b, a + 1, b, b + 1, a + 1); else idx.push(a, a + 1, b, b, a + 1, b + 1); } const g = new THREE.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new THREE.Float32BufferAttribute(at_, 3)); g.computeVertexNormals(); return g; };
    put.rigid(jaw, GUM, plain(-.6, .03, -.6), lining(1), { shade: x => .62 + .38 * rise(-30, -8, -x - 38) }); put.rigid(head, GUM, plain(-.6, .03, -.6), lining(-1), { shade: () => .62 });
    // Its teeth, no two alike, but each the same on every one of them; the third big one on the left is broken off.
    const UPPERS = [1.5, 1.9, 3.1, 4.6, 3, 2, 1.7, 2.2, 3.4, 4, 2.7, 1.9, 1.6, 1.3], LOWERS = [2.2, 2.6, 3.4, 4.4, 2.2, 1.7, 1.6, 1.9, 2.8, 2.4, 1.8, 1.5];
    const tooth = (l: number, broken = false): THREE.BufferGeometry => loft(broken ? [[.5, l * .2, l * .21], [-l * .3, l * .19, l * .2], [-l * .46, l * .15, l * .12, .1]] : [[.6, l * .2, l * .21], [-l * .4, l * .16, l * .17, .02 * l], [-l * .8, l * .08, l * .085, .07 * l], [-l, .03, .03, .12 * l]], { round: 9, steps: 2, shade: (_a, t) => .66 + .42 * t });
    for (const s of sides) {
      UPPERS.forEach((l, k) => { const x = -31.4 + k * 1.86, z = s * (mouth(x) - .85); put.rigid(head, BONE, wet(.7, .06), tooth(l * 1.02, s > 0 && k === 9), { at: [x, lip(x) + .5, z] }); });
      LOWERS.forEach((l, k) => { const x = -29.6 + k * 1.95, z = s * (mouth(x) - 1.9); put.rigid(jaw, BONE, wet(.7, .06), tooth(l * .92).rotateX(PI), { at: [x, lip(x) - 1.1, z] }); });
    }
    // The scar over its left eye.
    const at: Point = [-8.6, 8.6, 5.6], from: Point = [-.1, .8, .62], up: Point = [-.72, .1, .3];
    put.rigid(head, SCAR, wet(.35, .07), patch(SKULL, at, from, up, 6.6, u => { const j = .14 * sin(u * 9) + .12 * sin(u * 23), t = .38 * (1 - u * u) ** .7 + .06; return [j - t + 1.3 * u, j + t + 1.3 * u]; }, .1, .28, 40, 4), { shade: (x, _y, z) => .82 + .3 * sin(x * 3 + z * 4) });
    for (const [n, side] of sides.entries()) {
      put.rigid(head, IRIS, wet(.99, .34), new THREE.SphereGeometry(1.5, 18, 14), { at: [-10, 6.7, side * 6.1] }); put.rigid(head, PUPIL, wet(.9, 0), new THREE.SphereGeometry(1, 12, 10).scale(.26, 1.16, .4), { at: [-10.6, 6.7, side * 7.32] }); put.rigid(head, DROP, plain(0, 1, -1), new THREE.SphereGeometry(.2, 8, 6), { at: [-10.9, 7.3, side * 7.4] });
      put.rigid(lids[n]!, HIDE, wet(.6), new THREE.SphereGeometry(1.8, 16, 10).scale(1, 1, .92), { at: [-.1, -.3, side * -.8], lies: (x, y) => [x / 10, y / 14], shade: (x, y, z) => hue(.2, x + 40, y, z) });
    }
    // ---- its forelegs
    for (const { side, upper, lower, foot } of legs) {
      const lie = (x: number, y: number, z: number): readonly [number, number] => [y / 22 + .3, Math.atan2(z, x) / (2 * PI) * .8], of = (x: number, y: number, z: number, nx: number): readonly [number, number, number] => hue(.3 + .3 * nx * -1, x + 20, y, z);
      put.rigid(upper, HIDE, wet(.75), loft([[5, 2, 2], [3.6, 4.8, 4.6], [0, 5.8, 5.4], [-UPPER * .5, 5, 4.7], [-UPPER, 3.9, 3.8], [-UPPER - 2.4, 3, 2.9], [-UPPER - 3.6, .8, .8]], { round: 20, steps: 4, shade: () => 1 }), { lies: lie, shade: of });
      put.rigid(lower, HIDE, wet(.75), loft([[2.4, 1.6, 1.6], [1.4, 3.4, 3.3], [0, 4, 3.9], [-LOWER * .55, 3.3, 3.2], [-LOWER, 2.6, 2.5], [-LOWER - 1.2, 1.6, 1.6]], { round: 18, steps: 4, shade: () => 1 }), { lies: lie, shade: of });
      // Its back edge is a saw, as on every one of them.
      for (let k = 0; k < 5; k++) put.rigid(lower, HIDE, wet(.8), scute(2.6, 2, 1.5).rotateZ(-PI / 2), { at: [3 - k * .2, -1 - k * 2, 0], shade: () => [.07, .068, .05] });
      put.rigid(foot, HIDE, wet(.75), hide([[3, 0, 1.2, 1, 1.8], [1, .3, 2.2, 1.4, 3], [-2, .2, 1.8, 1.4, 3.4], [-4, 0, 1, 1, 2.6]], 12, 16), { lies: (x, _y, z) => [x / 16, z / 20], shade: (x, y, z) => hue(.35, x + 10, y, z) });
      for (let k = 0; k < 5; k++) { const yaw = (k - 2) * .4 + side * .1, l = 6.2 - .7 * abs(k - 1.8), g = hide([[0, 0, 1.2, 1, 1.2], [-l * .5, .3, 1.25, .9, 1.1], [-l, 0, .9, .8, .9], [-l - .7, -.1, .3, .3, .3]], 12, 12, (_a, x) => .16 * abs(sin(x * 1.5))).rotateY(-yaw), root: Point = [-2.6, 0, (k - 2) * 1.25]; put.rigid(foot, HIDE, wet(.75), g, { at: root, lies: (x, _y, z) => [x / 16, z / 20], shade: (x, y, z) => hue(.4, x, y, z) }); if (k < 4) put.rigid(foot, CLAW, wet(.8, .02), loft([[0, .75, .7], [-1.6, .5, .5, .1], [-3.4, .06, .06, -.7]], { round: 8, steps: 2 }).rotateZ(-PI / 2 + .1).translate(-l - .1, .1, 0).rotateY(-yaw), { at: root }); }
    }
    // One of them has a pencil behind the ear, for it hands in the report.
    put.rigid(pencil, WOOD, plain(-.1, .1), new THREE.CylinderGeometry(.62, .62, 13, 6).rotateZ(PI / 2)); put.rigid(pencil, BONE, plain(-.4, .06), new THREE.ConeGeometry(.62, 2.2, 6).rotateZ(PI / 2), { at: [-7.6, 0, 0] }); put.rigid(pencil, LEAD, plain(), new THREE.ConeGeometry(.22, .8, 6).rotateZ(PI / 2), { at: [-8.4, 0, 0] }); put.rigid(pencil, BRASS, plain(.5, .06), new THREE.CylinderGeometry(.68, .68, 1.1, 10).rotateZ(PI / 2), { at: [7, 0, 0] }); put.rigid(pencil, RUBBER, plain(-.4, .06), new THREE.CylinderGeometry(.6, .6, 1.1, 10).rotateZ(PI / 2), { at: [8, 0, 0] });

    // ---- the puddle it comes out of, no deeper than a finger
    const rim = (a: number): number => 1 + .05 * sin(a * 3 + 1) + .035 * sin(a * 5 + 2.2) + .02 * sin(a * 9), POOL = [36, 22] as const, disc = (r: number, y: number, inner = 0): THREE.BufferGeometry => { const n = 72, m = inner > 0 ? 1 : 9, pts: number[] = [], idx: number[] = []; for (let j = 0; j <= m; j++) for (let k = 0; k <= n; k++) { const a = k / n * 2 * PI, q = (inner + (r - inner) * j / m) * rim(a); pts.push(cos(a) * q * POOL[0], y, sin(a) * q * POOL[1]); } for (let j = 0; j < m; j++) for (let k = 0; k < n; k++) { const a = j * (n + 1) + k, b = a + n + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); } const g = new THREE.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g.computeVertexNormals(); return g; };
    put.rigid(pool, WATER, plain(-1, .3, -1), disc(1, .1), { at: [27, 0, 0], shade: (x, _y, z) => .7 + .9 * lumps(x * .1 + 30, z * .34 + 30) ** 2 }); put.rigid(pool, EDGE, plain(0, .55, -1), disc(1.01, .16, .99), { at: [27, 0, 0] });
    rings.forEach(b => put.rigid(b, EDGE, plain(0, .3, -1), disc(.62, .2, .608)));
    // The wave before it is a bow of water round its snout, highest in the middle.
    put.rigid(wave, WAVE, wet(.5, .02), horn(Array.from({ length: 13 }, (_, k): readonly [number, number, number, number] => { const a_ = (k / 12 - .5) * 2.5, h = cos(a_ * 1.2) ** .8; return [-17 * cos(a_) - 3 * h, 17 * sin(a_), .3 + 2.2 * max(0, h), .3 + 4.6 * max(0, h)]; }), 5, 14).rotateX(PI / 2), { shade: (_x, y, z) => .5 + .34 * max(0, y) + .1 * sin(z * 1.9) });
    for (const b of drops) put.rigid(b, DROP, wet(.95, .3), loft([[1.5, .03, .03], [.6, .2, .2], [0, .36, .36], [-.4, .24, .24], [-.5, .03, .03]], { round: 7, steps: 2, shade: () => 1 })); for (const b of splash) put.rigid(b, DROP, wet(.95, .25), new THREE.SphereGeometry(.5 + .7 * roll(), 8, 6));
  });
  pencil.scale.setScalar(who === 1 ? 1 : .0001); pencil.rotation.set(0, .16, .12);

  jaw.name = 'jaw';
  // Its eyes are part of its skin, so the kit's two lids are empty: they say when it sleeps, and the frame it wakes on.
  const shut = kit.joint(head as unknown as Piece);
  kit.lids(kit.joint(head as unknown as Piece), shut);
  kit.face(head as unknown as Piece, 1.2);

  const hip = new THREE.Vector3(), toe = new THREE.Vector3(), kneeAt = new THREE.Vector3(), out = new THREE.Vector3(), ahead = new THREE.Vector3(1, 0, 0), upward = (_at: THREE.Vector3, to: THREE.Vector3): THREE.Vector3 => to.set(0, 1, roll_ === 0 ? 0 : 0), q = new THREE.Quaternion(), e = new THREE.Euler(), X = new THREE.Vector3(1, 0, 0);
  let last = 0, was = 0, since = -9, splashed = -9, roll_ = 0, rolls = false, before = 0;

  kit.move((time, attack, hit) => {
    const { down, flees, eyes, across } = kit.mood, still = time === 0, dt = still ? 0 : max(0, min(1, time - last)); last = time;
    // One time for all of them, whoever is here to keep it.
    if (still) { if (herd.many <= id) herd.now = 0; } else if (herd.lead === id || herd.quiet > 7) { herd.lead = id; herd.quiet = 0; herd.now += dt; } else herd.quiet++;
    const at = still ? 0 : herd.now;
    const gapes = kit.stands('braced', time), twists = kit.stands('braced_2', time), sleeps = kit.stands('sleeps', time), penned = max(kit.wears('penned', time), kit.wears('shoves', time)), shoves = kit.stands('shoves', time) * heave(at * 1000), runs = min(1, abs(flees)), fright = min(1, max(0, eyes - 1) * 2.2) * (1 - runs), blow = max(0, attack);
    if (twists > .3) rolls = true; else if (gapes > .3) rolls = false;
    const turns = rolls ? blow : 0, bites = rolls ? 0 : blow;
    // The others snap at the air in time with the one that bites.
    if (bites > .02) { herd.snap = bites; herd.by = id; } else if (herd.by === id) herd.snap = 0;
    const rising = blow > before + .001; before = blow;
    const echo = herd.by !== id && gapes > .5 ? herd.snap : 0, snaps = max(bites, echo);
    if (hit > .05 && was <= .05 && !still) since = time; was = hit;
    if ((blow > .5 && rising && time - splashed > .5 || hit > .5 && time - splashed > .5) && !still) splashed = time;
    roll_ = turns > .05 && !still ? roll_ + dt * 17 : roll_ + (Math.ceil(roll_ / (2 * PI) - .02) * 2 * PI - roll_) * min(1, dt * 9); if (turns <= .05 && abs(roll_ % (2 * PI)) < .03) roll_ = 0;

    const calm = (1 - fright) * (1 - runs) * (1 - sleeps) * (1 - blow) * (1 - down * .6), breath = still ? 0 : sin(at * 1.15), round = at % 9, looks = still ? 0 : calm * (1 - gapes * .7) * (.42 * trip(round, 1.4, 2.3, 3.8, 4.6) - .3 * trip(round, 5.6, 6.3, 7.4, 8.3)), stride = at * 13, step = runs * sin(stride), walk = max(runs, min(1, abs(across) * 6));
    let line = blend(LIES, GAPES, max(gapes, .55 * penned * (1 - down))); line = blend(line, TWISTS, twists); line = blend(line, SNAPS, bites * .92); line = blend(line, PEERS, fright); line = blend(line, SINKS, sleeps);
    const laid = line.map(([x, y, z], k): Point => { const u = k / 7; return [x + 5 * hit * (1 - u) - 6 * shoves * (1 - u), max(-20, y + (.4 * breath + 2.6 * runs + 1.6 * walk * abs(cos(stride))) * (1 - u) - 1.6 * down * (1 - u) + 3 * hit * (1 - u) + 2 * turns), z + (2.6 * step * sin(u * 5 - stride * .5) + looks * -5 * (1 - u) ** 2) * (1 - bites) + twists * (still ? 0 : .5 * sin(at * 3))]; });
    winds(spine, laid, upward);
    // Rolling it goes round its own length, faster than one sees its feet.
    if (roll_ !== 0) spine.forEach(bone => bone.quaternion.multiply(q.setFromAxisAngle(X, roll_)));
    const g = 1 + .012 * breath; spine.forEach((bone, k) => { const thin = (1 - .5 * rise(8, 11, k)) * (1 - .97 * sleeps * min(1, k / 2)); if (k > 1) bone.scale.set(1, g * thin, g * thin); });

    // Three mouths open to one width.
    const wide = .16 + .5 * max(gapes, .62 * twists) + (still ? 0 : .03 * breath) + .34 * penned * (1 - down) * trip(at % 2.6, .2, .5, .9, 1.1) + .55 * trip(hit, .1, .5, .6, 1) + .24 * fright + .2 * runs + .5 * trip(turns, .1, .4, .9, 1.1), shut_ = snaps > 0 ? (rising || echo > 0 && snaps < .75 ? 1 + .5 * snaps : 1 - .94 * ease(snaps, .6, .95)) : 1;
    jaw.rotation.set(0, 0, max(.015, (1 - sleeps) * (1 - .9 * down) * wide * shut_));
    head.rotation.set(.12 * (still ? 0 : sin(at * .6)) * calm + .5 * twists, looks * .9 + .22 * fright - .2 * runs * sin(stride * .5), -.04 - .2 * gapes + .28 * fright - .24 * hit - .16 * snaps - .12 * penned + .2 * sleeps + .12 * down + (still ? 0 : .02 * breath), 'YZX');
    // They blink all at once.
    const blink = still ? 0 : max(trip(at % 4.7, 3.2, 3.27, 3.31, 3.42), shut.visible ? 1 : 0, .92 * ease(hit, .2, .6)); lids.forEach(b => { b.scale.setScalar(blink > .5 ? 1.04 : .0001); });

    legs.forEach(({ side, upper, lower, foot }, k) => {
      const near = side > 0, bone = spine[2]!, phase = stride + (near ? 0 : PI), lift = walk * max(0, cos(phase));
      hip.set(-1, -2.6, side * 9.6).applyQuaternion(bone.quaternion).add(bone.position);
      // The one away from us is held up in the middle of a step, as on all of them.
      const paws = calm * (1 - gapes) * (1 - penned) * (near ? 0 : 1), free = max(turns > .05 ? 1 : 0, bites * .8, sleeps);
      toe.set((near ? 2 : -13) - 9 * walk * sin(phase) - 7 * gapes * (near ? .3 : -.6) - 28 * bites + 4 * twists + 8 * sleeps - 5 * penned, 1.6 + 6 * paws * (1 + .14 * breath) + 5 * lift - 6 * sleeps, side * (near ? 21 : 18));
      if (free > .05 && turns > .05) { ahead.set(-.3, -.6, side * 1).applyQuaternion(bone.quaternion).multiplyScalar(17); toe.copy(hip).add(ahead); toe.y = max(1.6, toe.y); } else if (bites > .05) { toe.y += 8 * bites; }
      out.set(.55, .5, side * .9); if (turns > .05) out.applyQuaternion(bone.quaternion); knee(hip, toe, UPPER, LOWER, out, kneeAt); ahead.set(1, 0, 0); points(upper, hip, kneeAt, ahead); points(lower, kneeAt, toe, ahead);
      foot.position.copy(toe); foot.quaternion.setFromEuler(e.set(0, side * -.3 + (near ? -.1 : .1), .75 * max(paws, lift, bites * .8) + .3 * hit, 'YXZ')); if (turns > .05) foot.quaternion.premultiply(bone.quaternion); void k;
    });

    // The water: rings that go out from where it comes up, drops off its jaw, and a wave before it as it runs.
    rings.forEach((b, k) => { const u = still ? (k + 1) / 3.4 : (at * (.22 + .5 * runs) + k / 3) % 1, s = .24 + 1.18 * u; b.position.set(27 - 4 * (1 - u), .1 * (1 - u), 0); b.scale.set(s, 1, s); });
    drops.forEach((b, k) => { const t = still ? .3 + .07 * k : (at * .8 + k * .37) % 1, falls = ease(t, .35, .36) * (t - .35) * 1.6, from = k < 5 ? -29 + k * 5.4 : 0; if (k < 5) { ahead.set(from, -5 - .3 * k, 4 - .4 * k).applyQuaternion(jaw.quaternion).add(jaw.position).applyQuaternion(head.quaternion).add(head.position).applyQuaternion(spine[0]!.quaternion).add(spine[0]!.position); } else ahead.copy(kneeAt).add(out.set(k - 7, -4, 0)); const y = ahead.y - 26 * falls * falls * 2 - 1.6 * min(1, t * 2.6); b.position.set(ahead.x, max(.3, y), ahead.z); const s = y < .5 || runs > .3 || blow > .3 ? .0001 : min(1, t * 4) * 1.1; b.scale.set(s, s * (1 + 1.3 * falls), s); });
    ahead.set(1, 0, 0);
    const crest = runs * (flees > 0 ? 1 : 0); wave.scale.set(max(.0001, crest), max(.0001, crest * (1 + .16 * sin(stride * 2))), max(.0001, crest)); wave.position.set(-38 + 1.6 * sin(stride), .6, 0);
    splash.forEach((b, k) => { const t = time - splashed; if (still || t > .8 || t < 0) { b.scale.setScalar(.0001); b.position.set(0, 0, 0); return; } const a = k * 2.4, v = 20 + 26 * chance(k, 3); b.position.set(12 + cos(a) * v * t * 1.5 - 14 * blow, max(.3, 4 + v * 1.9 * t - 96 * t * t), 4 + sin(a) * v * t); b.scale.setScalar(min(1, (.8 - t) * 4)); });
    pool.position.set(-18 * sleeps, 0, 5 * sleeps); legs.forEach(({ upper, lower, foot }) => { for (const b of [upper, lower, foot]) b.scale.setScalar(sleeps > .6 ? .0001 : 1); });

    // One sees it from above and a little from the front.
    it.rotation.set(.36, .6 + (flees < 0 ? PI * .8 : 0) * runs - .24 * runs * (flees > 0 ? 1 : 0), 0); it.position.set(0, 0, 0);
  });
};
void sqrt;
