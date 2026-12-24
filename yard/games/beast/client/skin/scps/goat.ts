import * as THREE from 'three';
import type { Build, Piece, Point } from '../kit.ts';
import { sides } from '../kit.ts';
import { ease, heave, swell, trip } from '../foe-pose.ts';
import { block, loft, plate } from '../man.ts';
import { Clock } from '../fodder/nap.ts';
import { cloudy, dice, hide, rod } from '../fodder/timber.ts';
import { type Stand, type Stuff, V, Welded, band, bent, between, copied, disc, gear, go, half, heaped, hose, lay, measure, nut, rubbed, rustMap, steelMap, stoneMap, stuff, turned, weld, worn } from './scrapyard.ts';

// SCP-1175 (2026-12-24, after its page: https://scp-wiki.wikidot.com/scp-1175, and the painter's picture of it): a skeleton welded
// together out of scrap, with a goat's skull and horns, one foot still bolted to a piece of the base it stood on. It is a statue
// out of a park: it stands still, and only its head turns after him. Then it moves, all of it at once. Each carries another weapon,
// and that tells them apart: a staff with an iron ball, two sickles, a glaive, two short swords. Nothing on it glows.
const { sin, cos, abs, max, min, floor, PI } = Math;

const DULL = stuff('steel', 0xd9dde0, .34, 19, .12), DARK = stuff('steel', 0x9a9894, .3, 15, .08), BRIGHT = stuff('steel', 0xf0f2f2, .45, 24, .12), RUST = stuff('rust', 0xffffff, .14, 22, .16), DEEP = stuff('rust', 0xc4aa9c, .12, 17, .12), BONE = stuff('steel', 0xf6e4c4, .12, 30, .16), BRASS = stuff('steel', 0xdaa745, .4, 17, .12), STONE = stuff('stone', 0xd8d2c4, 0, 24);
const SEAM = stuff('steel', 0x8d8a87, .5, 6), HOLE = stuff('cast', 0x05070b, -.6, 1, 0), TOOTH = stuff('steel', 0xd8c9a8, .2, 9), MOSS = stuff('cast', 0x44591f, -.9, 1, .03), LEAF = stuff('cast', 0x71873a, -.9, 1, .04);

/** Its bones, in units of which it is a hundred high to its brow. */
const THIGH = 24, SHIN = 23, UPPER = 18, FORE = 17, GRIP = 4.8, HIP = [6.6, -1.5, 0] as const, SHOULDER = [12.2, 21, -.5] as const;
/** Its ankles over its feet: the one on its piece of concrete (the far one) and the free one. */
const ANKLES: readonly [Point, Point] = [[0, 11.4, -3], [0, 4.8, -3]];

type How = Stand & {
  /** Its hips and how they are turned; its chest against them; its skull, from the foot of its neck, and how that is turned. */
  at: readonly number[]; hips: readonly number[]; chest: readonly number[]; skull: readonly number[];
  /** Its feet: the one on concrete, the free one: where, turned and tipped. */
  c: readonly number[]; f: readonly number[];
  /** What each hand holds: where its grip is, and which way the weapon goes from it. The far hand's, the near one's; a long weapon is the far hand's, and the near one takes hold of it further on. */
  r: readonly number[]; rd: readonly number[]; l: readonly number[]; ld: readonly number[];
};
/** How each stands who has it to itself: a sculpture somebody thought about. */
const RESTS: readonly How[] = [
  { at: [0, 51, -2], hips: [.06, .25, 0], chest: [.2, -.1, 0], skull: [0, 9, 7, .28, .1, 0], c: [-6, 0, 12, -.15, 0], f: [8, 0, -13, .55, 0], r: [-6, 62, 21], rd: [.15, -.86, .5], l: [0, 0, 0], ld: [0, 1, 0] },
  { at: [0, 51.5, 0], hips: [0, .2, 0], chest: [.1, .1, 0], skull: [0, 10.4, 5.4, .2, .1, 0], c: [-6, 0, 9, -.1, 0], f: [8, 0, -9, .5, 0], r: [-17, 60, 15], rd: [-.1, .75, .65], l: [18, 47, 10], ld: [.1, .45, .9] },
  { at: [0, 53, -1], hips: [0, .1, 0], chest: [.02, .1, 0], skull: [0, 10.8, 5, .14, .1, 0], c: [-6, 0, 7, -.1, 0], f: [8, 0, -6, .5, 0], r: [-14, 58, 14], rd: [.06, 1, .02], l: [0, 0, 0], ld: [0, 1, 0] },
  { at: [0, 51, -1], hips: [.04, .3, 0], chest: [.12, -.05, 0], skull: [0, 10, 6, .22, .1, 0], c: [-6, 0, 11, -.1, 0], f: [8, 0, -11, .5, 0], r: [-12, 72, 20], rd: [.1, .55, .85], l: [19, 50, 6], ld: [.25, -.5, .85] },
];
/** Its horns down, its free hand's weapon behind it. */
const LOWERS: How = { at: [0, 43, -8], hips: [.5, .1, 0], chest: [.62, 0, 0], skull: [0, 3.6, 10.6, 1.28, 0, 0], c: [-7, 0, 10, 0, 0], f: [8, 0, -20, .4, 0], r: [-19, 50, -10], rd: [-.1, .35, -.95], l: [20, 48, -8], ld: [.1, .3, -.95] };
const RAMS: How = { at: [0, 43, 6], hips: [.75, 0, 0], chest: [.6, 0, 0], skull: [0, 1.2, 11.4, 1.42, 0, 0], c: [-6, 3, 18, 0, -.2], f: [7, 4, -32, .2, .9], r: [-20, 58, -16], rd: [-.1, .5, -.9], l: [21, 56, -14], ld: [.1, .5, -.9] };
/** Its weapon back over its shoulder. */
const COCKS: How = { at: [0, 49, -9], hips: [-.05, .5, 0], chest: [-.14, .45, 0], skull: [-2, 9.6, 6.6, .3, -.75, 0], c: [-6, 1, 11, -.1, -.12], f: [8, 0, -17, .6, 0], r: [-3, 88, -8], rd: [.3, .55, -.8], l: [20, 82, -6], ld: [.3, .62, -.7] };
const STRIKES: How = { at: [0, 43, 6], hips: [.4, -.2, 0], chest: [.5, -.3, 0], skull: [0, 6.4, 9.6, .62, .3, 0], c: [-6, 0, 20, -.1, 0], f: [8, 0, -20, .6, .5], r: [-5, 45, 34], rd: [.05, -.72, .7], l: [9, 47, 32], ld: [.3, -.5, .8] };
/** On one leg, in the pose of somebody who has been told not to move. */
const FREEZES: How = { at: [-4, 56, 1], hips: [-.05, .3, .1], chest: [-.12, .2, -.16], skull: [2, 9.6, 5, -.05, .5, .42], c: [-6, 0, 3, -.1, 0], f: [16, 35, 13, 1, .7], r: [-20, 92, 4], rd: [-.5, .8, .2], l: [24, 66, 10], ld: [.8, -.3, .5] };
/** In the cage: over the newest of the bars. */
const HAMMERS: How = { at: [0, 49, 0], hips: [.12, .1, 0], chest: [.26, 0, 0], skull: [0, 8.4, 7.6, .5, .1, 0], c: [-6, 0, 10, -.1, 0], f: [8, 0, -10, .5, 0], r: [-6, 74, 21], rd: [.1, .5, .85], l: [13, 64, 20], ld: [.1, .4, .9] };
/** Shut in: a statue again, its weapon stood before it. */
const STANDS: How = { at: [0, 53.6, -1], hips: [0, .15, 0], chest: [.03, 0, 0], skull: [0, 10.6, 5.6, .2, .3, 0], c: [-6, 0, 4, -.15, 0], f: [7, 0, -3, .4, 0], r: [-9, 57, 14], rd: [.04, 1, .02], l: [14, 47, 13], ld: [0, -1, .1] };
/** Asleep: it was never anything but a statue. */
const BOWS: How = { at: [0, 52, -1], hips: [.05, .15, 0], chest: [.4, 0, 0], skull: [0, 7, 8, 1.12, .1, .06], c: [-6, 0, 5, -.15, 0], f: [7, 0, -4, .4, 0], r: [-9, 49, 15], rd: [.03, 1, .04], l: [13, 43, 13], ld: [0, -1, .1] };
/** Its weapon on its shoulder: nothing new will stand here. */
const SHOULDERS: How = { at: [0, 50, -4], hips: [0, .4, 0], chest: [0, .3, 0], skull: [-1, 9.6, 6.6, .34, -.42, 0], c: [-6, 0, 11, -.1, 0], f: [8, 0, -12, .55, 0], r: [-9, 75, 11], rd: [.2, .62, -.75], l: [19, 71, 9], ld: [.2, .75, -.6] };
const GALLOPS: How = { at: [0, 47, 0], hips: [.45, 0, 0], chest: [.35, 0, 0], skull: [0, 6, 9.6, .75, 0, 0], c: [-6, 0, 0, 0, 0], f: [7, 0, 0, .1, 0], r: [-18, 52, -6], rd: [-.1, .4, -.9], l: [19, 50, -6], ld: [.1, .4, -.9] };

const W_ = V();
export const goat: Build = kit => {
  kit.turn(.98);
  const who = kit.who % 4, long = who % 2 === 0, p = new Welded(kit), it = p.bone(), hips = p.bone([0, 51, 0], it), chest = p.bone([0, 60, 0], it), skull = p.bone([0, 91, 6], it), jaw = p.bone([0, -1.2, -1.4], skull);
  const loins = [0, 1, 2].map(() => p.bone([0, 0, 0], it)), neck = [0, 1, 2, 3].map(() => p.bone([0, 0, 0], it));
  const legs = sides.map((side, k) => ({ side, thigh: p.bone([0, 0, 0], it), shin: p.bone([0, 0, 0], it), foot: p.bone([0, 0, 0], it), ankle: ANKLES[k]! }));
  const arms = sides.map(side => ({ side, upper: p.bone([0, 0, 0], it), fore: p.bone([0, 0, 0], it), hand: p.bone([0, 0, 0], it) })), weapons = [0, 1].map(() => p.bone([0, 0, 0], it));
  // Three of its ribs on this side come off, one for each blow.
  const LOOSE = [2, 4, 1], loose = LOOSE.map(() => p.bone([0, 0, 0], chest));

  p.skin(`goat ${who}`, { steel: worn(kit, steelMap), rust: worn(kit, rustMap), stone: worn(kit, stoneMap) }, put => {
    const roll = dice(11 + who), across = (g: THREE.BufferGeometry): THREE.BufferGeometry => g.rotateY(PI / 2);
    /** A bone of cut plate: wide at its ends, thin in the middle, its edges still there. */
    const beam = (l: number, w: number, d: number): THREE.BufferGeometry => half(loft([[.6, w * .9, d * .9, 0, 3.4], [-.6, w * 1.12, d * 1.12, 0, 3.4], [-l * .1, w * 1.05, d, 0, 3.4], [-l * .24, w * .72, d * .72, 0, 3.4], [-l * .7, w * .62, d * .66, 0, 3.4], [-l * .88, w * .86, d * .9, 0, 3.4], [-l + .4, w, d, 0, 3.4], [-l - .4, w * .8, d * .8, 0, 3.4]], { round: 12, steps: 1, shade: () => 1 }), 1.6);
    const worn_ = (l: number) => (_x: number, y: number, _z: number, _nx: number, ny: number): number => (.72 + .34 * sin(PI * min(1, max(0, -y / l)))) * (1 + .16 * ny);
    const knuckle = (bone: THREE.Bone, at: Point, r: number, wide: number, s: Stuff, wheel = false): void => {
      put.rigid(bone, s, across(disc(r, wide, r * .2, 14)), at, rubbed(.3)); put.rigid(bone, DARK, across(nut(r * .66, wide + 1.9)), at, rubbed(.4)); put.rigid(bone, BRASS, across(nut(r * .32, wide + 3)), at);
      if (wheel) for (const x of sides) put.rigid(bone, RUST, across(gear(r * 1.25, 11, 1.1, r * .5)), [at[0] + x * (wide / 2 - .3), at[1], at[2]]);
    };
    // As high as its horns are at rest, whatever it does.
    put.rigid(p.root, HOLE, measure([0, 0, 0], [0, 107, 0]));

    // Its hips: two cut plates like wings, a block between them, a cogwheel at each side.
    put.rigid(hips, DARK, block(7.4, 7, 6, .9, 0, 1.2), [0, 1.4, -1.6], rubbed(.35)); put.rigid(hips, RUST, across(gear(3.4, 9, 2)), [0, 1.6, -5]);
    for (const side of sides) {
      put.rigid(hips, side > 0 ? DULL : RUST, band([[side * 2, 4.6, -4.8], [side * 6.4, 6, -4.4], [side * 9, 5.4, -.4], [side * 8, 2.6, 4], [side * 4, -1.4, 5.6], [side * .4, -4, 4.8]], [[0, 1, 0]], t => 4.6 - 2.6 * t, 1.5, 16), [0, 0, 0], (_x, _y, _z, _nx, ny) => .86 + .3 * ny);
      put.rigid(hips, RUST, new THREE.TorusGeometry(3.1, .95, 7, 14, PI * 1.35).rotateZ(PI * .82).rotateY(side * 1), [side * 4.4, -5.4, .4]);
      put.rigid(hips, DEEP, across(gear(5.6, 14, 1.8, 2.2)), [side * 10.4, HIP[1], 0]); put.rigid(hips, DARK, across(disc(3.4, 5, .6)), [side * 9, HIP[1], 0], rubbed(.3)); put.rigid(hips, BRASS, across(nut(1.7, 1.6)), [side * 12, HIP[1], 0]);
    }
    // Its back: nuts on a bar, each with a spur behind.
    const vertebra = (bone: THREE.Bone, at: Point, r: number, s: Stuff): void => { put.rigid(bone, s, nut(r, 2.3).rotateX(PI / 2), at, rubbed(.4)); put.rigid(bone, DARK, disc(r * .62, 1.7).rotateX(PI / 2), [at[0], at[1] + 1.8, at[2]]); put.rigid(bone, s, plate([[-r * 1.9, -1.8], [-r * .6, -1], [-r * .6, 1], [-r * 1.7, -.2]], 1.1, .2).rotateY(PI / 2), [at[0], at[1], at[2]]); };
    loins.forEach((bone, k) => { vertebra(bone, [0, 0, 0], 3.5 - k * .15, k % 2 === 0 ? DULL : RUST); }); neck.forEach((bone, k) => { vertebra(bone, [0, 0, 0], 2.9 - k * .1, k % 2 === 0 ? RUST : DULL); });
    for (let k = 0; k < 8; k++) vertebra(chest, [0, .4 + k * 2.9, -6.6 + .9 * sin(k / 7 * PI)], 2.7, k % 3 === 1 ? DULL : RUST);
    // Its ribs: strips of iron bent round nothing, welded to the bar behind and the plate before.
    const WIDE = [8.6, 10.2, 11.2, 11.5, 11.1, 9.8, 7.6], DEEPS = [6.6, 7.8, 8.6, 8.9, 8.4, 7.4, 5.8];
    WIDE.forEach((wide, k) => {
      const y = 1.4 + k * 3, deep = DEEPS[k]!, falls = 3.6 - k * .3;
      for (const side of sides) {
        const line = Array.from({ length: 8 }, (_, i): Point => { const a = i / 7 * (k === 0 ? .72 : .93) * PI + .1, s = sin(a); return [side * wide * s ** .82, y + 1.6 * s - falls * (1 - cos(a)) / 2, -deep * cos(a) + 1]; });
        const n = side > 0 ? LOOSE.indexOf(k) : -1; put.rigid(n < 0 ? chest : loose[n]!, (k + (side > 0 ? 0 : 1)) % 3 === 2 ? DULL : k % 2 === 0 ? RUST : DEEP, band(line, [[0, y, 0]], t => 2.2 + .5 * sin(t * PI), 1, 16), [0, 0, 0], (_x, _y, _z, nx, ny, nz) => (.62 + .4 * max(0, side * nx * .7 + nz * .4 + ny * .5)));
        if (n < 0) put.rigid(chest, SEAM, new THREE.SphereGeometry(1, 7, 5).scale(1, .8, .8), line[0]!);
      }
    });
    put.rigid(chest, DULL, plate([[-1.5, 0], [-.6, -2.4], [.6, -2.4], [1.5, 0], [2, 9], [3, 16.4], [-3, 16.4], [-2, 9]], 1.4, .3).rotateX(.1), [0, 3.6, 8.4], rubbed(.45)); for (let k = 1; k < 7; k++) for (const side of sides) put.rigid(chest, SEAM, new THREE.SphereGeometry(.85, 7, 5), [side * 1.9, 1 + k * 2.75, 8.8 - .1 * k]);
    // Its collar bones, shoulder blades, and a cap over each shoulder: moss has grown on this one.
    for (const side of sides) {
      put.rigid(chest, RUST, hose([[side * 1.6, 20.2, 7.6], [side * 5.4, 22.4, 7.2], [side * 9.4, 22.8, 4], [side * 12, 22, 0]], 1.05, 8)); put.rigid(chest, DARK, plate([[0, -9], [2.4, -3], [4, 3.4], [-3.4, 4.4], [-2.6, -2]], 1.2, .25).rotateY(PI + side * .35), [side * 6.6, 17.4, -7.2], rubbed(.4));
      put.rigid(chest, DARK, across(disc(3.7, 4.6, .8)), [side * SHOULDER[0], SHOULDER[1], SHOULDER[2]], rubbed(.3));
      put.rigid(chest, side > 0 ? DULL : RUST, half(new THREE.SphereGeometry(1, 14, 7, 0, 2 * PI, 0, PI * .56).scale(6.2, 4.8, 6.4), .7).rotateZ(side * -.42), [side * (SHOULDER[0] + 1.2), SHOULDER[1] + 1, SHOULDER[2]], rubbed(.3, .5));
      put.rigid(chest, SEAM, weld(Array.from({ length: 9 }, (_, i): Point => { const a = i / 8 * PI; return [side * (SHOULDER[0] + 1.2) + 6 * cos(a) * .9, SHOULDER[1] + 1.4 - side * cos(a) * 2.6, SHOULDER[2] + 6.2 * sin(a)]; }), .5, 9));
    }
    const nap = V(), nap_ = new THREE.Quaternion(), bed = half(new THREE.IcosahedronGeometry(1, 3), .8), at_ = bed.getAttribute('position');
    for (let i = 0; i < at_.count; i++) { nap.fromBufferAttribute(at_, i); const f = 1 + .1 * cloudy(nap.x * 6, nap.y * 6, nap.z * 6) - .22 * max(0, -nap.y); at_.setXYZ(i, nap.x * f * 6.9, nap.y * f * 3.3 - 1.9 * nap.x, nap.z * f * 6.8); }
    put.rigid(chest, MOSS, bed, [SHOULDER[0] + 2.2, SHOULDER[1] + 2, SHOULDER[2]], (x, y, z, _nx, ny) => .42 + .2 * max(0, ny) + .3 * cloudy(x * 1.3, y * 1.3, z * 1.3));
    for (let k = 0; k < 460; k++) { const a = roll() * 2 * PI, h = roll() ** .6 * 1.9, l = .6 + 1.3 * roll() ** 2; nap.set(sin(h) * cos(a), cos(h), sin(h) * sin(a)); put.rigid(chest, k % 4 === 0 ? LEAF : MOSS, new THREE.ConeGeometry(.42, l, 3).translate(0, l * .3, 0).applyQuaternion(nap_.setFromUnitVectors(V(0, 1, 0), W_.copy(nap).add(V(.7 * (roll() - .5), .3, .7 * (roll() - .5))).normalize())), [SHOULDER[0] + 2.2 + 6.9 * nap.x, SHOULDER[1] + 2 + 3.3 * nap.y - 1.9 * nap.x, SHOULDER[2] + 6.8 * nap.z], (_x, _y, _z, _nx, ny) => .7 + .4 * max(0, ny) + .5 * roll()); }

    // Its skull: plates over plates, long in the face, its eyes nothing but holes; its jaw is brass.
    const face = (g: THREE.BufferGeometry): THREE.BufferGeometry => g.rotateY(-PI / 2);
    put.rigid(skull, BONE, half(face(hide([[-7.4, 2.4, .6, .6, .6], [-6.6, 2.6, 3.2, 3.4, 3.8], [-3.4, 3.2, 4.8, 4.6, 5.2], [0, 3.2, 5.2, 4.6, 5.8], [3, 2.2, 4.8, 4.2, 5.4], [6, .9, 3.6, 3.6, 3.7], [10, -.7, 3, 2.7, 2.9], [14, -2, 2.4, 1.9, 2.5], [17.4, -3, 1.5, 1.2, 1.8], [19, -3.6, .3, .3, .6]], 17, 14)), 1.4), [0, 0, 0], (_x, y, z, _nx, ny) => .7 + .3 * min(1, max(0, (y + 4) / 8)) + .12 * ny - .12 * max(0, z - 12) / 7);
    for (const side of sides) {
      put.rigid(skull, HOLE, new THREE.SphereGeometry(2.5, 14, 10).scale(.55, 1, 1.05), [side * 4.75, 3.1, 3.4]); put.rigid(skull, BONE, new THREE.TorusGeometry(2.75, .85, 7, 16).rotateY(side * 1.25).rotateX(-.1), [side * 5, 3.2, 3.3], (_x, _y, _z, _nx, ny) => .86 + .25 * ny);
      put.rigid(skull, HOLE, new THREE.SphereGeometry(1, 10, 6).scale(.72, .5, 2.6).rotateX(.32), [side * .95, .25, 14.4]); put.rigid(skull, HOLE, new THREE.SphereGeometry(1, 8, 6).scale(.4, .5, 1.6), [side * 3, -1.2, 9]);
      for (let k = 0; k < 6; k++) put.rigid(skull, TOOTH, block(1.1, 1.9, 1.35, .25, 0, .8).rotateX(.18), [side * (3.3 - k * .17), -2.9 - k * .36, 3.6 + k * 1.5]);
      put.rigid(skull, SEAM, weld([[side * .4, 8.2, 1.6], [side * 2.6, 6.8, 4.6], [side * 3.4, 3.6, 7.6], [side * 2.9, .4, 10.2]], .42, 9)); put.rigid(skull, SEAM, weld([[side * 5.6, .2, -1.4], [side * 5.2, -.8, 3], [side * 3.6, -1.6, 7]], .4, 7));
      put.rigid(skull, BRASS, across(nut(1.5, 1.4)), [side * 5.4, -1, -1.6]);
      // A horn: pipe on pipe, each a little thinner, up, back, out and round to the front again.
      const HOOPS = 10, line = Array.from({ length: 15 }, (_, i): Point => { const t = i / 14, a = -.35 + 5.2 * t, r = 11.2 - 1.9 * t; return [side * (3 + 1.2 * t + 10.5 * t ** 1.25), 9.4 + r * sin(a) * 1.06, -9.2 + r * cos(a)]; }), thick = (t: number): number => (4.3 * (1 - t) ** .72 + .28);
      put.rigid(skull, RUST, half(hose(line, t => { const u = (t * HOOPS) % 1; return thick(t) * (1.1 - .17 * u); }, 9, 80), 1.2), [0, 0, 0], (_x, _y, _z, _nx, ny) => .84 + .2 * ny);
      const curve = new THREE.CatmullRomCurve3(line.map(q => V(...q))), c = V(), n = V(), b = V(), w = V();
      for (let k = 1; k < HOOPS; k++) { const t = k / HOOPS, r = thick(t) * 1.1; curve.getPointAt(t, c); curve.getTangentAt(t, w); n.set(1, 0, 0).addScaledVector(w, -w.x).normalize(); b.crossVectors(w, n); put.rigid(skull, SEAM, weld(Array.from({ length: 8 }, (_, i): Point => { const a = i / 8 * 2 * PI; return [c.x + r * (n.x * cos(a) + b.x * sin(a)), c.y + r * (n.y * cos(a) + b.y * sin(a)), c.z + r * (n.z * cos(a) + b.z * sin(a))]; }), .16 * r + .22, 8, true)); }
      put.rigid(skull, SEAM, weld(Array.from({ length: 8 }, (_, i): Point => { const a = i / 8 * 2 * PI; return [side * 3.3 + 3.8 * cos(a), 8 + 1.2 * cos(a) * side * -.6, 2 + 3.8 * sin(a)]; }), .75, 9, true));
      const cheek: [number, number][] = [[-1.8, 1.8], [-1.6, -2.6], [0, -5.4], [4, -6.8], [14, -7], [16.4, -5.6], [16.4, -4.6], [6, -4.2], [2.6, -2.4], [1.4, 1.8]];
      put.rigid(jaw, BRASS, plate(cheek, 1.1, .28).rotateY(-PI / 2).rotateY(side * -.19), [side * 4.4, 0, .4], rubbed(.35)); for (let k = 0; k < 5; k++) put.rigid(jaw, TOOTH, block(1, 1.6, 1.3, .2), [side * (3.1 - k * .28), -3.2, 6 + k * 1.5]);
    }
    put.rigid(skull, DARK, block(5, 3, 5, .7), [0, -.6, -5.4], rubbed(.3)); put.rigid(jaw, BRASS, block(3.6, 1.8, 3.6, .5), [0, -5.4, 14.8], rubbed(.3)); for (const x of [-1.2, -.4, .4, 1.2]) put.rigid(jaw, TOOTH, block(.7, 2, .8, .2), [x, -3.9, 16]);

    // Its limbs.
    legs.forEach(({ side, thigh, shin, foot, ankle }, k) => {
      put.rigid(thigh, side > 0 ? DULL : DARK, beam(THIGH, 3, 3.1), [0, 0, 0], worn_(THIGH)); put.rigid(thigh, SEAM, weld([[-2.2, -5.6, 2.2], [0, -5, 2.7], [2.2, -5.6, 2.2]], .4, 5)); knuckle(thigh, [0, 0, 0], 3.4, 4.4, DARK);
      knuckle(shin, [0, 0, 0], 3.9, 5, side > 0 ? DARK : DULL, true); put.rigid(shin, RUST, half(loft([[3, 1.6, 1, 3.6, 3], [0, 2.6, 1.4, 4.2, 3], [-3, 1.5, .9, 3.4, 3]], { round: 10, steps: 1, shade: () => 1 })));
      for (const [x, w] of [[-1.1, 1.75], [2, 1]] as const) put.rigid(shin, x < 0 ? DULL : RUST, beam(SHIN, w, w * 1.1), [x * side, 0, 0], worn_(SHIN)); for (const y of [-6.4, -16.6]) put.rigid(shin, DARK, block(6, 1.8, 3.6, .4), [.3 * side, y, 0], rubbed(.45));
      const [ax, ay, az] = ankle, base = ay - 4.8;
      knuckle(foot, [ax, ay, az], 2.7, 4, DARK); put.rigid(foot, DULL, block(5.6, 3, 6, .8), [0, base + 2, az - .8], rubbed(.35));
      for (const [j, x] of [-2.4, -.8, .8, 2.4].entries()) { put.rigid(foot, j % 2 === 0 ? DULL : DARK, between(half(loft([[0, .85, 1, 0, 3], [5, .75, .8, 0, 3], [10 - abs(x) * .5, .8, .7, 0, 3]], { round: 8, steps: 1, shade: () => 1 })), [x * .8, base + 3.4, az + 2], [x * 1.35, base + 1, az + 12])); put.rigid(foot, RUST, block(1.5, 1.3, 2.8, .35, 0, .8), [x * 1.42, base + .7, az + 12.6 - abs(x) * .5], rubbed(.4)); }
      if (k !== 0) return;
      // The plate it is bolted by, and what came along of its base, with the iron that was cast into it.
      put.rigid(foot, RUST, block(12, 1.2, 19, .35), [0, base - .1, 1.6], rubbed(.4)); for (const x of [-4.6, 4.6]) for (const z of [-5.8, 9]) { put.rigid(foot, BRIGHT, nut(1.5, 1.5).rotateX(PI / 2), [x, base + 1.1, z]); put.rigid(foot, DARK, rod(.7, [x, base + 1, z], [x, base + 2.8, z], .7, 8)); }
      const crumbs = Array.from({ length: 17 }, (_, i): [number, number] => { const a = -i / 17 * 2 * PI, r = 1 + .42 * (roll() - .5); return [11 * cos(a) * r, 14.6 * sin(a) * r + 1.6]; });
      put.rigid(foot, STONE, heaped(crumbs, [[0, .8, .5], [.8, .98], [2.2, 1.05, .8], [3.4, .93, -.6], [4.6, 1, .2], [base - .7, .84]]), [0, 0, 0], (_x, y, _z, _nx, ny) => .62 + .3 * min(1, y / 4) + .14 * ny);
      for (let i = 0; i < 9; i++) { const a = roll() * 2 * PI, s = .7 + 1.1 * roll(); put.rigid(foot, STONE, half(new THREE.IcosahedronGeometry(s, 0)), [(10.5 + 3 * roll()) * cos(a), s * .6, (13 + 4 * roll()) * sin(a) + 1.6], () => .6 + .3 * roll()); }
      put.rigid(foot, RUST, hose([[-3, 3, 13], [-3.4, 4.6, 16], [-3.4, 7, 17.4], [-3.2, 7.6, 15.6], [-3, 6, 14]], .75, 7)); put.rigid(foot, RUST, hose([[4, 2.6, 13], [4.6, 2.4, 17], [5.6, 4.4, 19], [6, 6, 18]], .7, 7)); put.rigid(foot, RUST, hose([[9, 3, -4], [13, 3.4, -5], [15, 5.6, -6]], .7, 7));
    });
    for (const { side, upper, fore, hand } of arms) {
      knuckle(upper, [0, 0, 0], 3, 4, DARK); put.rigid(upper, side > 0 ? DULL : DARK, beam(UPPER, 2.3, 2.4), [0, 0, 0], worn_(UPPER)); knuckle(fore, [0, 0, 0], 3, 4.4, RUST, side < 0);
      for (const [x, w] of [[-1, 1.25], [1.3, .95]] as const) put.rigid(fore, x < 0 ? DULL : RUST, beam(FORE, w, w * 1.1), [x, 0, 0], worn_(FORE)); put.rigid(fore, DARK, block(4.4, 1.7, 3, .4), [0, -12.6, 0], rubbed(.45));
      // A hand shut round what it holds, which goes along its x: four fingers of three links over it, a thumb under.
      put.rigid(hand, DARK, across(disc(1.9, 3.4, .4)), [0, 0, 0], rubbed(.3)); put.rigid(hand, DULL, block(5.2, 4, 1.7, .45), [0, -2.6, -1.4], rubbed(.45));
      for (const x of [-2, -.66, .66, 2]) { const joints: Point[] = [[x, -4.4, -1.9], [x, -6.9, -1.5], [x, -7.3, 1.1], [x, -5.2, 1.9]]; for (let i = 0; i < 3; i++) { put.rigid(hand, i % 2 === 0 ? DULL : DARK, between(half(loft([[0, .62, .7, 0, 3], [2.3, .52, .55, 0, 3]], { round: 8, steps: 1, shade: () => 1 })), joints[i]!, joints[i + 1]!)); put.rigid(hand, RUST, across(disc(.78, 1.2, .2, 8)), joints[i]!); } }
      const thumb: Point[] = [[side * -2.6, -2.2, -.8], [side * -2.7, -3.2, 1.7], [side * -1.5, -5.2, 2.4]]; for (let i = 0; i < 2; i++) put.rigid(hand, DULL, between(half(loft([[0, .7, .75, 0, 3], [2.6, .58, .6, 0, 3]], { round: 8, steps: 1, shade: () => 1 })), thumb[i]!, thumb[i + 1]!));
    }

    // What it carries, along +y from the grip.
    const [one, two] = weapons as [THREE.Bone, THREE.Bone], shaft = (from: number, to: number, r: number, s: Stuff): void => { put.rigid(one, s, half(hose([[0, from, 0], [.15, from + (to - from) * .35, .1], [-.1, from + (to - from) * .7, 0], [0, to, 0]], r, 9, 14), .6)); };
    if (who === 0) { shaft(-24, 41, 1.3, RUST); put.rigid(one, DEEP, half(new THREE.IcosahedronGeometry(5.4, 2)), [0, 45, 0], (_x, y, _z, _nx, ny) => .86 + .16 * ny + .01 * (y - 45)); put.rigid(one, SEAM, weld(Array.from({ length: 8 }, (_, i): Point => [1.9 * cos(i / 8 * 2 * PI), 40.2, 1.9 * sin(i / 8 * 2 * PI)]), .55, 7, true)); put.rigid(one, DARK, turned([[1.3, 0], [2.1, .3], [2.1, 3], [1.4, 3.6]], 10), [0, -24.4, 0]); for (const y of [15, 30]) put.rigid(one, SEAM, turned([[1.3, 0], [1.75, .3], [1.75, 1.2], [1.3, 1.5]], 10), [0, y, 0]); }
    if (who === 2) {
      shaft(-34, 38, 1.2, RUST); const edge = (y: number): number => 7.6 * sin(min(1, y / 27) ** .8 * PI * .86) + 1.2 * (1 - y / 27), line: [number, number][] = [[1.2, 0], ...Array.from({ length: 12 }, (_, i): [number, number] => { const y = 1.5 + i * 2.2; return [edge(y), y]; }), [-1.4, 28.4], ...Array.from({ length: 10 }, (_, i): [number, number] => { const y = 25 - i * 2.6; return [-1.4 - .9 * sin(y / 27 * PI), y]; }), [-1.3, 0]];
      put.rigid(one, BRIGHT, plate(line, 1.3, .55), [0, 38, 0], rubbed(.7)); put.rigid(one, DARK, block(4.4, 3.4, 2.8, .5), [0, 38, 0], rubbed(.4)); put.rigid(one, BRASS, nut(1.3, 3.6), [0, 38, 0]); put.rigid(one, SEAM, weld([[-1.6, 40, .8], [2.6, 40.2, .8]], .5, 4)); put.rigid(one, DARK, turned([[.2, -4], [1.7, 0], [1.7, 2.6], [1.2, 3]], 9), [0, -34, 0]);
    }
    for (const bone of long ? [] : [one, two]) {
      put.rigid(bone, DEEP, half(hose([[0, -4.4, 0], [0, 0, 0], [0, 5, 0]], 1.2, 9, 6), .6)); put.rigid(bone, BRASS, nut(1.8, 2).rotateX(PI / 2), [0, -5, 0]);
      if (who === 1) {
        // A sickle: a mower's blade bent into a hook, welded into a pipe.
        const arc = (t: number): [number, number] => [11.6 * (1 - cos(t * 3.5)) * (1 - .16 * t), 7 + 11.6 * sin(t * 3.5) * (1 - .06 * t)], thick = (t: number): number => 3.5 * sin(min(1, t * 1.06 + .1) * PI) ** .6 * (1 - .35 * t) + .16, out: [number, number][] = [], inn: [number, number][] = [];
        for (let i = 0; i <= 20; i++) { const t = i / 20, [x, y] = arc(t), a = t * 3.5; out.push([x - cos(a) * thick(t) * .3, y + sin(a) * thick(t) * .3]); inn.push([x + cos(a) * thick(t) * .7, y - sin(a) * thick(t) * .7]); }
        put.rigid(bone, BRIGHT, plate([...inn, ...out.reverse()], 1.1, .45), [0, 0, 0], rubbed(.6)); put.rigid(bone, DARK, block(3, 3, 2.6, .5), [0, 6, 0], rubbed(.4)); put.rigid(bone, SEAM, weld([[-1.4, 8, .8], [1.8, 8, .8]], .5, 3));
      } else {
        // A short sword, cut from a leaf spring.
        put.rigid(bone, BRIGHT, plate([[2, 7], [2.3, 22], [1.7, 28], [0, 33], [-1.7, 28], [-2.3, 22], [-2, 7]], 1.3, .55), [0, 0, 0], rubbed(.7)); put.rigid(bone, DEEP, plate([[.45, 9], [.45, 25], [-.45, 25], [-.45, 9]], 1.6, .1)); put.rigid(bone, DARK, block(9, 1.8, 2.8, .5), [0, 6, 0], rubbed(.45)); for (const x of [-4, 4]) put.rigid(bone, RUST, nut(1.4, 3.2), [x, 6, 0]);
      }
    }
  });
  kit.face(skull as unknown as Piece, 0);

  const now = copied(RESTS[who]!), rest = RESTS[who]!, clock = new Clock(), pace = [1, .83, 1.16, .92][who]!, late = [0, 1.7, 3.1, 4.6][who]!;
  const a = V(), b = V(), c = V(), n = V(), front = V(), pole = V(), up = V(), D = V(), G = V(), S = V(), W = V(), E = V(), X = V(), Z = V(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), foot_ = V(), neckFoot = V(), hipsUp = V();
  let was = 0, since = -9, blows = 0, swings = true, rising = false, before = 0;

  kit.move((time, attack, hit) => {
    const { down, flees, eyes, own, across } = kit.mood, still = time === 0, t = clock.at(time);
    const penned = max(kit.wears('penned', time), kit.wears('shoves', time)), lowers = kit.stands('braced', time) * (1 - .8 * penned), cocks = kit.stands('braced_2', time) * (1 - .8 * penned), sleeps = kit.stands('sleeps', time), shoves = kit.stands('shoves', time) * heave(time * 1000), runs = min(1, max(0, flees)), out = min(1, max(0, -flees)), fright = min(1, max(0, eyes - 1) * 2.4) * (1 - runs) * (1 - out), guards = kit.stands('shoulders', time) * (1 - penned) * (1 - lowers) * (1 - cocks);
    const blow = own > 0 ? 0 : max(0, min(1, attack)); if (lowers + cocks > .1) swings = cocks > lowers;
    if (blow > before + .002) rising = true; else if (blow < before - .002) rising = false; before = blow;
    if (hit > .05 && was <= .05 && !still) { since = t; blows++; } was = hit;
    const calm = (1 - lowers) * (1 - cocks) * (1 - blow) * (1 - sleeps) * (1 - runs) * (1 - out) * (1 - down) * (1 - fright) * (own > 0 ? 0 : 1);

    go(now, rest, 1);
    // A statue. Only its skull goes round after him, in jerks, a little further each time than one saw it go.
    const beat = (t * pace + late) / 2.6, k = floor(beat), turnOf = (i: number): number => -.42 + .5 * sin(i * 2.4 + who) * (i % 3 === 0 ? 1 : .55), looks = still ? -.1 : (turnOf(k - 1) + (turnOf(k) - turnOf(k - 1)) * ease(beat - k, .1, .22)) * calm;
    go(now, SHOULDERS, guards * (1 - blow));
    now.skull[4]! += looks * (1 - .6 * guards) * (1 - penned); now.skull[5]! += .12 * looks;

    if (penned > 0) {
      // It has at the newest bar and at no other: a short blow, and it looks at what it has done.
      go(now, HAMMERS, penned * (1 - down)); const u = still ? .3 : (t * pace * .62 + late) % 1, strikes = penned * (1 - down) * (1 - blow) * trip(u, .36, .44, .47, .72), lifts = penned * (1 - down) * swell(u, .12, .34, .45);
      now.r[1]! += 12 * lifts - 13 * strikes; now.r[2]! += 7 * strikes - 6 * lifts; now.rd[1]! += .6 * lifts - .9 * strikes; now.rd[2]! -= 1.1 * lifts; now.l[1]! += 4 * lifts - 4 * strikes; now.chest[0]! += .12 * strikes - .1 * lifts; now.skull[3]! += .1 * strikes + .12 * trip(u, .74, .78, .9, .98) * penned;
    }
    go(now, { at: [0, 47, 7], hips: [.3, -.3, 0], chest: [.4, -.4, 0], skull: [0, 6.6, 9, .8, .2, 0] }, shoves);
    go(now, LOWERS, lowers);
    // It scrapes the ground with its concrete.
    if (lowers > 0) { const u = still ? .5 : (t * 1.15 * pace) % 1, drags = u < .3 ? ease(u, 0, .3) : 1 - ease(u, .36, .86); now.c[2]! += lowers * (9 * drags - 6); now.c[1]! += lowers * 5 * sin(min(1, u / .3) * PI) * (u < .3 ? 1 : 0); now.at[1]! += lowers * 1.4 * drags; now.skull[3]! += lowers * .07 * drags; now.chest[0]! += .05 * lowers * drags; }
    go(now, COCKS, cocks); if (cocks > 0 && !still) { now.r[1]! += cocks * .5 * sin(t * 2.2); now.at[1]! -= cocks * .4 * sin(t * 2.2); }
    // Struck by a scare, it stops as it is, on one leg.
    go(now, FREEZES, fright);
    go(now, STANDS, down); go(now, BOWS, sleeps);

    /** Both feet off at once, and down one after the other. */
    const gallops = (share: number, back = 1): void => {
      go(now, GALLOPS, share); const w = t * 21;
      for (const [i, foot] of [now.c, now.f].entries()) { const v = w - i * .9, s = sin(v), up_ = max(0, cos(v)); foot[2]! += share * back * 27 * s; foot[1]! += share * (15 * up_ + 7 * max(0, -s)); foot[4]! += share * (.9 * max(0, -s) - .4 * max(0, s) * up_); }
      now.at[1]! += share * 5 * sin(w - 1.2); now.hips[0]! += share * .18 * sin(w - .4); now.chest[0]! += share * .16 * sin(w + .8); now.skull[3]! -= share * .16 * sin(w + .4);
    };
    if (runs > 0) gallops(runs);
    if (out > 0) gallops(out);
    let turns = 0, shakes = 0, opens = .05 + .12 * lowers + .1 * cocks;
    if (swings) {
      const u = rising || blow > .97 ? blow : blow; go(now, STRIKES, ease(u, .1, 1)); const arc = sin(PI * min(1, u)); now.r[1]! += 15 * arc; now.r[2]! += 15 * arc; now.l[1]! += 12 * arc; now.l[2]! += 13 * arc; now.rd[2]! += 1.3 * arc; now.rd[1]! += .6 * arc; now.ld[2]! += 1.3 * arc; opens += .5 * blow;
    } else { go(now, RAMS, ease(blow, 0, .8)); opens += .25 * blow; }
    // The stage has it stop that far short of him: his is the end of the horns, or of what it swings.
    kit.reaches(swings ? [-56, -50, -62, -48][who]! : -61);
    // Something new stands there: it screams, is at it, beats it flat, and walks back to its place.
    if (own > 0) {
      const there = trip(own, 0, .07, .14, .22), walks = trip(own, .46, .54, .93, 1); if (there > 0) gallops(there);
      go(now, COCKS, trip(own, .07, .14, .17, .23)); go(now, STRIKES, trip(own, .16, .225, .42, .54)); go(now, SHOULDERS, walks); opens += .8 * trip(own, 0, .05, .24, .36); now.skull[3]! -= .8 * trip(own, 0, .05, .1, .17);
      if (walks > 0) { const w = across * 30; for (const [i, foot] of [now.c, now.f].entries()) { foot[2]! += walks * 10 * sin(w + i * PI); foot[1]! += walks * 5 * max(0, cos(w + i * PI)); } }
      shakes = trip(own, .21, .23, .25, .42) * .5;
    }
    // A blow rings in all of it, and rocks it on its foot.
    const rung = still ? 9 : t - since, clang = rung < .9 ? (1 - rung / .9) ** 2 : 0, rings = still ? 0 : (clang + shakes) * sin(t * 170);
    it.position.set(0, 0, 0); it.rotation.set(-.13 * hit - .05 * clang * cos(rung * 22) + (still ? 0 : .012 * rings), .02 * rings, 0); turns = 2.2 * ease(out, .1, .9); it.rotation.y += turns;
    opens += .3 * hit + .16 * fright;

    // Its trunk.
    hips.position.set(now.at[0]!, now.at[1]!, now.at[2]!); hips.rotation.set(now.hips[0]!, now.hips[1]!, now.hips[2]!, 'YXZ'); hips.updateMatrix();
    chest.quaternion.copy(hips.quaternion).multiply(q.setFromEuler(new THREE.Euler(now.chest[0], now.chest[1], now.chest[2], 'YXZ'))); hipsUp.set(0, 1, 0).applyQuaternion(hips.quaternion); up.set(0, 1, 0).applyQuaternion(chest.quaternion);
    chest.position.copy(hips.position).addScaledVector(hipsUp, 6.5).addScaledVector(up, 5); chest.updateMatrix();
    a.set(0, 3.2, -4.4).applyMatrix4(hips.matrix); b.set(0, -1.6, -6.4).applyMatrix4(chest.matrix); front.set(0, 0, 1).applyQuaternion(hips.quaternion);
    loins.forEach((bone, i) => { const u = (i + .6) / 3.2; bone.position.lerpVectors(a, b, u).addScaledVector(front, 1.1 * sin(u * PI)); bone.quaternion.slerpQuaternions(hips.quaternion, chest.quaternion, u); });
    neckFoot.set(0, 23.6, -5).applyMatrix4(chest.matrix); skull.position.set(neckFoot.x + now.skull[0]!, neckFoot.y + now.skull[1]!, neckFoot.z + now.skull[2]!); skull.rotation.set(now.skull[3]! + .02 * rings, now.skull[4]! + .5 * now.hips[1]!, now.skull[5]! + .2 * hit, 'YXZ'); skull.updateMatrix();
    a.copy(neckFoot).addScaledVector(up, -.6); b.set(0, .8, -5).applyMatrix4(skull.matrix); front.set(0, 0, 1).applyQuaternion(skull.quaternion);
    neck.forEach((bone, i) => { const u = (i + .4) / 4; bone.position.lerpVectors(a, b, u).addScaledVector(up, 1.4 * sin(u * PI)); bone.quaternion.slerpQuaternions(chest.quaternion, skull.quaternion, .2 + .6 * u); });
    jaw.rotation.x = min(.95, opens) + .02 * abs(rings);

    legs.forEach(({ side, thigh, shin, foot, ankle }, i) => {
      const at = i === 0 ? now.c : now.f;
      // Tipped, it stands on its toes or its heel.
      foot.position.set(at[0]!, at[1]! + (i === 0 ? 14 : 10.5) * max(0, sin(at[4]!)) + (i === 0 ? 12 : 6) * max(0, -sin(at[4]!)), at[2]!); foot.rotation.set(at[4]!, at[3]!, 0, 'YXZ'); foot.updateMatrix();
      a.set(side * HIP[0], HIP[1], HIP[2]).applyMatrix4(hips.matrix); b.set(...ankle).applyMatrix4(foot.matrix); foot_.copy(b); pole.set(side * .25 + .4 * sin(at[3]!), .15, 1);
      bent(c, a, b, THIGH, SHIN, pole); foot.position.add(b).sub(foot_); front.set(side * .12 + .5 * sin(at[3]!), 0, 1); lay(thigh, a, c, front); lay(shin, c, b, front);
    });
    arms.forEach(({ side, upper, fore, hand }, i) => {
      const held = i === 0 || long; D.set(...(held ? now.rd : now.ld) as Point).normalize(); G.set(...(held ? now.r : now.l) as Point);
      const weapon = weapons[i]!;
      if (i === 0 || !long) {
        weapon.position.copy(G); n.set(0, 0, 1).applyAxisAngle(up.set(0, 1, 0), now.hips[1]!); X.crossVectors(D, n); if (X.lengthSq() < .01) X.set(1, 0, 0); X.normalize(); Z.crossVectors(X, D);
        // The edge of a blade goes before it.
        weapon.quaternion.setFromRotationMatrix(m.makeBasis(Z, D, W.copy(X).negate()));
      } else weapon.scale.setScalar(.0001);
      // The near hand takes a long weapon where it is nearest to its shoulder.
      S.set(side * SHOULDER[0], SHOULDER[1], SHOULDER[2]).applyMatrix4(chest.matrix);
      if (i === 1 && long) { const reach = W.copy(S).sub(G).dot(D); G.addScaledVector(D, abs(reach) < 9 ? (reach < 0 ? -11 : 11) : max(-17, min(22, reach))); }
      n.copy(S).sub(G).addScaledVector(D, -W.copy(S).sub(G).dot(D)).normalize(); W.copy(G).addScaledVector(n, GRIP); const had = b.copy(W);
      pole.set(side * .75, -.35, -.65); bent(E, S, had, UPPER, FORE, pole); if (had.distanceToSquared(W) > .01) { G.add(had).sub(W); if (i === 0 || !long) weapon.position.copy(G); }
      front.set(side * .2, 0, 1); lay(upper, S, E, front); lay(fore, E, had, front);
      X.copy(D).multiplyScalar(-side); Z.crossVectors(X, n); hand.position.copy(had); hand.quaternion.setFromRotationMatrix(m.makeBasis(X, n, Z));
    });
    // A rib of it lies on the floor for a while, and is gone.
    loose.forEach((bone, i) => {
      const gone = blows > i, falls = blows === i + 1 ? rung : 9;
      if (!gone || still) { bone.position.set(0, 0, 0); bone.rotation.set(0, 0, 0); bone.scale.setScalar(1); return; }
      const drop = min(falls, 1.9), y = max(-51 - 1.4 * LOOSE[i]!, 6 * drop - 210 * drop * drop), lies = falls > .55 ? 1 : falls / .55; bone.position.set(9 * min(.6, drop), y + (falls > .52 && falls < .9 ? 5 * abs(sin((falls - .52) * 14)) * (1 - (falls - .52) / .38) : 0), 5 * min(.6, drop)); bone.rotation.set(.5 * lies, 1.2 * lies, 1.4 * lies); bone.scale.setScalar(falls > 1.9 ? .0001 : 1);
    });
  });
};
