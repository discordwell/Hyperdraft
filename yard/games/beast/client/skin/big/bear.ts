import * as THREE from 'three';
import type { Build, Piece } from '../kit.ts';
import { coat } from '../kit.ts';
import { Clock } from '../fodder/nap.ts';
import { placeOf } from './victim.ts';
import { Bits } from './bits.ts';
import { type Bead, type Grows, Shag, blend, lit } from './strands.ts';
import { CLOTH, woven } from './woven.ts';

// The Little Bear (2026-12-24, after its painting): SCP-1048 sewed it in a hurry out of the sleeves of a uniform and a piece of
// prison cloth, no higher than a boot. It leans into every step on two stumps, one long arm thrown forward and the other
// dragged after it: stuffed sleeves with no elbow in them, that swing and wind like rope. They are made to be put round somebody and
// not to let go. Two buttons are its eyes, paper falls out at its seams, and a red thread runs out of its back.
const { sin, cos, PI, min, max, abs } = Math;
const clamp = (x: number, low = 0, high = 1): number => min(high, max(low, x));
const smooth = (from: number, to: number, x: number): number => { const k = clamp((x - from) / (to - from)); return k * k * (3 - 2 * k); };
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
type Three = readonly [x: number, y: number, z: number];
type Rgb = readonly [number, number, number];

// Worn denim (2026-12-25): in the navy of the painting it was lost before a dark floor, and one saw an orange spot.
const NAVY = lit(0x5c6a82), DARK = lit(0x1d2430), WORN = lit(0xa3aebf), ORANGE = lit(0xc0561f), PALE = lit(0xdd8748), SACK = lit(0xcdbd98), SOIL = lit(0x8a7450), GOLD = lit(0xd9ab4e), RED = lit(0x9c1f22);
const spots = (x: number, y: number): number => .5 + .25 * sin(x * 1.3 + 2.1 * sin(y * .7)) + .25 * sin(y * 1.1 + 2.4 * sin(x * .9 + 1));
/** Uniform cloth: pale where it is rubbed, along its folds. */
const uniform = (s: number, r: number, folds: number): Rgb => blend(blend(NAVY, WORN, .62 * smooth(.6, .98, folds) + .3 * smooth(.6, .9, spots(s * 23, r * 19))), DARK, .85 * smooth(.42, .06, folds) + .25 * spots(s * 9, r * 7));
/** How the cloth of a stuffed sleeve lies: folds round it, closest where it is bent. 0 in one to 1 on one. */
const folded = (s: number, r: number, many: number, seed: number): number => { const a = r * 2 * PI, x = s * many + .9 * sin(a + seed) + .5 * sin(2 * a + seed * 2.3) + .8 * sin(s * 7 + seed); return .5 + .5 * sin(x * 2 * PI) * (.55 + .45 * sin(a * 2 + s * 11 + seed)); };

// ---- how it is held -----------------------------------------------------------------------------------------------------

/** One way it is held: the line of its body from its hem to its crown, its arm on this side of it and the one it drags, each from the shoulder on, and the feet of its two stumps. */
type Stand = { readonly body: readonly Three[]; readonly arms: readonly [readonly Three[], readonly Three[]]; readonly feet: readonly [Three, Three]; /** How far its two hands are shut. */ readonly shut: readonly [number, number] };
const LEANS: Stand = {
  body: [[7, 19, 0], [6, 29, 0], [3, 43, .4], [-3, 57, 1], [-10, 70, 1.6], [-16, 82, 2], [-18.6, 91, 2]],
  arms: [[[-3, 60, 6], [-15, 57, 11], [-29, 56, 13], [-42, 60, 13], [-49, 64, 12]], [[7, 57, -5], [18, 50, -9], [27, 36, -9], [34, 20, -6], [40, 7, -3]]],
  feet: [[-8, 0, 4], [18, 0, -3]], shut: [.1, .3],
};
/** Before it goes for him: that arm swung back over its head, all its weight behind it. */
const WINDS: Stand = {
  body: [[9, 19, 0], [10, 29, 0], [11, 43, -.4], [10, 57, -.6], [7, 70, 0], [3, 82, 1], [1.4, 91, 1.4]],
  arms: [[[8, 60, 8], [9, 74, 14], [18, 88, 13], [32, 91, 8], [43, 84, 5]], [[16, 57, -5], [28, 52, -8], [38, 41, -7], [45, 27, -4], [50, 14, -1]]],
  feet: [[-3, 0, 4], [22, 0, -3]], shut: [.2, .3],
};
/** Both its arms round him. */
const CLASPS: Stand = {
  body: [[5, 19, 0], [2, 29, 0], [-4, 42, 1], [-13, 54, 2], [-22, 65, 3], [-30, 75, 3.6], [-34, 83, 4]],
  arms: [[[-12, 57, 9], [-26, 58, 16], [-42, 55, 17], [-54, 49, 11], [-58, 45, 2]], [[-8, 57, -6], [-24, 63, -10], [-41, 63, -9], [-54, 57, -2], [-58, 50, 8]]],
  feet: [[-14, 0, 4], [18, 0, -3]], shut: [.8, .8],
};
/** Hugging whoever is in there with it: wound round them, its head laid on them. */
const HUGS: Stand = {
  body: [[4, 19, 0], [3, 29, 0], [1, 42, .6], [-3, 54, 1.4], [-8, 66, 2.4], [-14, 76, 3], [-19, 83, 3.4]],
  arms: [[[-5, 55, 9], [-19, 50, 16], [-31, 45, 14], [-38, 41, 5], [-36, 38, -4]], [[1, 56, -6], [-15, 57, -10], [-30, 55, -9], [-38, 49, 0], [-33, 43, 10]]],
  feet: [[-9, 0, 4], [14, 0, -3]], shut: [.9, .9],
};
const FLOPS: Stand = {
  body: [[5, 19, 0], [7, 29, 0], [12, 42, 0], [16, 53, .6], [15, 65, 2], [8, 74, 4], [1, 78, 5]],
  arms: [[[8, 57, 7], [-3, 66, 12], [-16, 72, 12], [-28, 70, 10], [-37, 63, 9]], [[20, 55, -5], [31, 60, -8], [42, 60, -7], [51, 53, -5], [57, 44, -3]]],
  feet: [[-7, 0, 4], [18, 0, -3]], shut: [0, 0],
};
/** Fallen on its face where it stood. */
const LIES: Stand = {
  body: [[26, 12, -2], [20, 14, -1.4], [10, 14, 0], [0, 13, 1], [-12, 12, 2], [-24, 12, 3], [-33, 12, 3]],
  arms: [[[-4, 11, 12], [-16, 6, 17], [-30, 5, 16], [-43, 5, 12], [-52, 5, 9]], [[2, 12, -10], [12, 7, -17], [26, 5, -17], [38, 5, -12], [47, 5, -9]]],
  feet: [[36, 5, 8], [40, 5, -6]], shut: [.3, .3],
};
/** Behind the door: up against the bars, one hand through them. */
const WAITS: Stand = {
  body: [[4, 19, 0], [4, 29, 0], [3, 43, .4], [0, 57, 1], [-4, 70, 2], [-7, 82, 3], [-8, 91, 3.4]],
  arms: [[[-3, 58, 8], [-13, 49, 15], [-22, 37, 18], [-29, 24, 16], [-33, 12, 13]], [[6, 57, -4], [15, 47, 2], [20, 34, 7], [22, 20, 9], [23, 8, 9]]],
  feet: [[-9, 0, 4], [15, 0, -1]], shut: [.4, .4],
};
const blended = <T,>(a: T, b: T, k: number): T => (typeof a === 'number' ? mix(a, b as number, k) : Array.isArray(a) ? a.map((x, i) => blended(x, (b as unknown as readonly unknown[])[i], k)) : Object.fromEntries(Object.entries(a as object).map(([n, x]) => [n, blended(x, (b as Record<string, unknown>)[n], k)]))) as T;
const between = (a: Stand, b: Stand, k: number): Stand => (k <= 0 ? a : k >= 1 ? b : blended(a, b, k));

/** The same with its other arm forward and its head on its other side (2026-12-25): two that stood in a row were one picture twice. */
const turnedOver = ({ body, arms, feet, shut }: Stand): Stand => {
  const over = ([x, y, z]: Three): Three => [x, y, -z];
  return { body: body.map(([x, y, z], i): Three => [x + [0, 0, .6, 1.8, 4, 7.4, 10][i]!, y - [0, 0, 0, .4, 1.2, 2.6, 4.2][i]!, z + [0, 0, 0, .5, 1, 1.6, 2][i]!]), arms: [arms[1].map(over), arms[0].map(over)], feet: [over(feet[1]), over(feet[0])], shut: [shut[1], shut[0]] };
};
/** How many have been made: every other one has its patches in other places. */
let made = 0;

/** How thick it is along its body and an arm. */
const BODY = [[14.6, 11], [13, 10.6], [11.6, 10], [11, 9.6], [12.8, 11.4], [13.6, 12], [8, 7.6]] as const, ARM = [5.4, 4.9, 4.4, 4.2, 4.2] as const;

const thread = coat(0x9c1f22, -.3, .05, -.6), brass = coat(0x9b7b3f, .72, .04), silver = coat(0x8f959a, .75, .04), dim = coat(0x33260f, .3, 0), slate = coat(0x24282c, .3, 0), paper = coat(0xb39a6c, -.7, .03, -.6);
/** A button of a uniform, its face to +z: a rim, and something stamped on it. */
function button(on: Piece, metal: number, dark: number, size: number, eagle: boolean): void {
  on.shape(metal, new THREE.CylinderGeometry(size, size * 1.04, size * .26, 30).rotateX(PI / 2), 0, 0, 0);
  on.shape(metal, new THREE.TorusGeometry(size * .9, size * .13, 8, 32), 0, 0, size * .13);
  on.shape(dark, new THREE.CylinderGeometry(size * .78, size * .78, size * .05, 26).rotateX(PI / 2), 0, 0, size * .13);
  if (eagle) {
    on.shape(metal, new THREE.SphereGeometry(1, 12, 8).scale(size * .13, size * .3, size * .1), 0, -size * .04, size * .18);
    for (const side of [-1, 1]) for (let k = 0; k < 4; k++) on.shape(metal, new THREE.SphereGeometry(1, 8, 6).scale(size * .3, size * .065, size * .07), side * size * (.33 + .02 * k), size * (.26 - .15 * k), size * .17, side * (.75 - .3 * k));
    on.shape(metal, new THREE.SphereGeometry(size * .1, 8, 6), -size * .06, size * .34, size * .18);
  } else for (let k = 0; k < 8; k++) on.shape(metal, new THREE.SphereGeometry(1, 8, 6).scale(size * .07, size * .2, size * .07), sin(k * PI / 4) * size * .38, cos(k * PI / 4) * size * .38, size * .17, -k * PI / 4);
}

const AT = new THREE.Vector3(), OUT = new THREE.Vector3(), RUN = new THREE.Vector3(), SIDE = new THREE.Vector3(), M = new THREE.Matrix4();

const patchwork: Build = (kit) => {
  const { body, joint, mood } = kit;
  kit.turn(.1);
  const all = joint(body), flesh = new Shag(), other = made++ % 2 === 1;
  const bodyOf = (so: Stand): Bead[] => so.body.map(([x, y, z], i): Bead => [x, y, z, BODY[i]![0], BODY[i]![1]]), armOf = (line: readonly Three[]): Bead[] => line.map(([x, y, z], i): Bead => [x, y, z, ARM[i]!, ARM[i]!]);
  // Its body is one sleeve, its cuff the hem: a gold stripe round that, and over the crown of it a piece of prison orange.
  const isOrange = (s: number, r: number): boolean => { const u = (r + .5) % 1 - .5; return other ? (s > .66 && s < .99 && u > .10 - .3 * (s - .7) && u < .46) || (s > .34 && s < .52 && u > -.06 + .1 * s && u < .16) : s > .72 - .25 * max(0, u - .02) && u > -.2 && u < .24; };
  const nap = (long: number): Grows => ({ long: (s, r) => long * (.5 + spots(s * 17, r * 13)), tint: (s, r) => (isOrange(s, r) ? PALE : WORN), dense: .5, tuft: 1.4, gathers: .2, comb: .3, wide: .1 });
  const seam = (r: number): number => abs((r - .42 + 1.5) % 1 - .5);
  const trunk = flesh.limb(54, 40, bodyOf(LEANS), (s, r) => {
    const f = folded(s, r, 9, 1);
    if (isOrange(s, r)) return blend(blend(ORANGE, PALE, .35 * f), SOIL, .3 * spots(s * 21, r * 17));
    if (s < .17) return s > .085 && s < .125 ? blend(GOLD, DARK, .3 * spots(s * 60, r * 40)) : blend(uniform(s, r, .5), DARK, .5 * smooth(.155, .17, s));
    return blend(uniform(s, r, f), DARK, .8 * smooth(.03, .008, seam(r)));
  }, { ...nap(1), long: (s, r) => (s < .02 ? 1.6 : .9 * spots(s * 17, r * 13)) }, { cloth: (s, r) => (isOrange(s, r) ? CLOTH.canvas : CLOTH.twill), lumps: (s, r) => (s < .17 ? 1.1 + .25 * sin(r * 2 * PI * 3) : 2.6 * (folded(s, r, 9, 1) - .5) * smooth(.98, .8, s) - 1.1 * smooth(.045, .01, seam(r)) + (isOrange(s, r) ? .5 : 0)), caps: 4, ends: [.1, 1] });
  const arms = [0, 1].map((k) => flesh.limb(46, 20, armOf(LEANS.arms[k as 0 | 1]), (s, r) => (s > .9 ? blend(uniform(s, r, .8), DARK, .3) : uniform(s, r, folded(s, r, 12, 3 + k))), nap(.8), { cloth: CLOTH.twill, lumps: (s, r) => (s > .88 ? .7 : 1.6 * (folded(s, r, 12, 3 + k) - .5)) }));
  const sack = (s: number, r: number): Rgb => blend(blend(SACK, SOIL, .55 * spots(s * 9, r * 8)), SOIL, .4 * smooth(.8, 1, s)), still: readonly Bead[] = [[0, 0, 0, 4, 4], [0, 8, 0, 4, 4]], hem = { ...nap(.55), tint: () => SACK, dense: 1 };
  const palms = [0, 1].map(() => flesh.limb(9, 14, still, sack, hem, { cloth: CLOTH.plush })), fingers = [0, 1].map(() => [0, 1, 2].map(() => flesh.limb(8, 11, still, sack, hem, { cloth: CLOTH.plush })));
  const legs = [0, 1].map(() => flesh.limb(12, 16, [[0, 20, 0, 6, 6], [0, 10, 0, 6, 6], [0, 2, 0, 6.6, 6.6]], (s, r) => (s < .42 ? uniform(s, r, folded(s, r, 4, 6)) : sack(s, r)), hem, { cloth: (s) => (s < .42 ? CLOTH.twill : CLOTH.plush), lumps: (s, r) => .5 * (spots(s * 9, r * 7) - .5) + (s < .42 ? .7 : 0) + (abs(s - .62) < .03 ? .5 : 0), caps: 4, ends: [1, .16] }));
  const ears = [0, 1].map((k) => flesh.limb(9, 14, still, (s, r) => (s < .22 ? RED : (k === 0) !== other ? uniform(s, r, folded(s, r, 3, 2)) : blend(ORANGE, PALE, folded(s, r, 3, 5))), { ...nap(1.2), tint: () => ((k === 0) !== other ? WORN : PALE) }, { cloth: (k === 0) !== other ? CLOTH.twill : CLOTH.canvas, lumps: (s, r) => (s < .22 ? -.5 : 1.5 * (folded(s, r, 2.4, 2 + k) - .5)) }));
  const string = flesh.limb(22, 6, [[0, 0, 0, .42, .42], [0, 20, 0, .42, .42]], (s, r) => blend(RED, DARK, .4 * (.5 + .5 * sin(s * 150 + r * 2 * PI))), undefined, { caps: 1 });
  flesh.finish(all, { hangs: .3, rim: 1.5 }, other ? 'little bear, the other' : 'little bear', -.8, woven);

  // What is on it: its two eyes, its last button, the stitches down its seams, and the paper that comes out between them.
  const eyes = joint(all), open = joint(eyes), shut = joint(eyes), pairs = ([[brass, dim, 4.1, true], [silver, slate, 2.9, false]] as const).map(([metal, dark, size, eagle]) => {
    const eye = joint(open), lid = joint(shut);
    button(eye, metal, dark, size, eagle);
    for (const a of [.8, -.8]) lid.cord(thread, .34, [-cos(a) * size * .7, -sin(a) * size * .7, .3], [0, 0, .8], [cos(a) * size * .7, sin(a) * size * .7, .3]);
    return { eye, lid };
  });
  kit.lids(open, shut);
  const cuff = joint(all); button(cuff, brass, dim, 2.5, true);
  // One stitch, over +x.
  const one = new THREE.BufferGeometry();
  const tube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-2.7, 0, -.5], [-2.1, 0, .5], [0, 0, .75], [2.1, 0, .5], [2.7, 0, -.5]].map(([x, y, z]) => new THREE.Vector3(x, y, z))), 7, .42, 6), many = tube.getAttribute('position').count;
  one.setIndex(tube.index); one.setAttribute('position', tube.getAttribute('position')); one.setAttribute('normal', tube.getAttribute('normal')); one.setAttribute('color', new THREE.BufferAttribute(Float32Array.from({ length: many * 3 }, (_, i) => RED[i % 3]!), 3));
  /** Where its stitches are: on its body, along and round it, and how each lies across its seam. */
  const SEWN: readonly (readonly [along: number, round: number, leans: number])[] = [
    ...Array.from({ length: 9 }, (_, k) => [.24 + k * .052, .42 + .01 * sin(k * 3), .4 * sin(k * 2.4)] as const),
    ...Array.from({ length: 5 }, (_, k) => [.76 + k * .045, .245 + .012 * sin(k * 2), .3 * sin(k * 1.9)] as const), ...Array.from({ length: 5 }, (_, k) => [.705 + .02 * sin(k * 2), .02 + k * .045, 1.45 + .2 * sin(k)] as const),
  ];
  const sewn = new Bits(all, one, SEWN.length, flesh.mesh!.material as THREE.Material, [-.3, .05, -.6]);
  sewn.weftless();
  const scraps = ([[.62, .5, 4.4], [.52, .44, 3.2], [.4, .41, 3.6], [.56, .12, 3.4], [.3, .45, 2.8]] as const).map(([along, round, size], n) => {
    const bit = joint(all), g = new THREE.PlaneGeometry(size * 1.5, size * 1.7, 4, 4), p = g.getAttribute('position');
    for (let i = 0; i < p.count; i++) { const [x, y] = [p.getX(i), p.getY(i)], torn = abs(x) > size * .7 || abs(y) > size * .8 ? .3 * size * sin(i * 5.3 + n) : 0; p.setXYZ(i, x + torn * .6, y + torn * .5, .5 * sin(x * 1.3 + n) + .4 * sin(y * 1.7)); }
    const flat = g.toNonIndexed(); flat.computeVertexNormals(); flat.setIndex(Array.from({ length: flat.getAttribute('position').count }, (_, i) => i));
    const back = flat.clone(); back.setIndex([...Array(back.getAttribute('position').count).keys()].reverse()); { const m = back.getAttribute('normal'); for (let i = 0; i < m.count; i++) m.setXYZ(i, -m.getX(i), -m.getY(i), -m.getZ(i)); }
    bit.shape(paper, flat, 0, 0, 0); bit.shape(paper, back, 0, 0, 0);
    return { bit, along, round, n };
  });

  const clock = new Clock();
  let struck = -9, was = 0, landed = false, seen = 0, over = false;
  kit.move((stage, attack, hit) => {
    const time = clock.at(stage), blow = clamp(attack), flees = abs(mood.flees), sleeps = kit.stands('sleeps', stage), hugs = kit.stands('hugs', stage), ready = kit.stands('braced', stage), shoves = kit.stands('shoves', stage);
    if (hit > .5 && was <= .5) struck = time;
    was = hit;
    // Left to itself it rocks from one stump to the other, feels ahead with the one hand, and drags the other after it.
    const beat = time * 2.1, rocks = sin(beat), feels = sin(time * 1.3), quiet = (1 - blow) * (1 - flees) * (1 - hit) * (1 - sleeps);
    let so: Stand = LEANS;
    // Every other one in the row has its other arm forward: told as they first stand there together.
    const place = seen < 3 ? placeOf(kit) : null;
    if (place !== null && ++seen === 3) over = (place.parent?.children ?? []).filter(q => q.position.x < place.position.x && q.children.some(c => c.name.includes('beast_bear') || c.children.some(d => d.name.includes('beast_bear')))).length % 2 === 1;
    // Its arms go back over its head only just before it leaps: held so all the while, nobody could tell arm from head.
    if (blow > .55) landed = true; else if (blow < .02) landed = false;
    const winds = landed ? 0 : smooth(.015, .09, blow) * (1 - smooth(.22, .5, blow));
    so = between(so, WINDS, winds);
    // Its hug begins as its blow does, however it stood; in the cage it holds on, and squeezes.
    const grips = max(hugs, mood.own);
    if (blow > 0 && hugs < .5) so = between(so, CLASPS, landed ? blow : smooth(.2, .6, blow));
    so = between(so, HUGS, grips);
    so = between(so, WAITS, max(mood.down, shoves));
    so = between(so, LIES, sleeps);
    so = between(so, FLOPS, max(hit, .55 * flees));
    if (over) so = turnedOver(so);
    const squeeze = grips * (.5 + .5 * sin(time * 3.2)), push = shoves * max(0, sin(time * 7.3)), steps = time * 26;
    const sway = (i: number): Three => [(1.7 * rocks * quiet + 2.6 * sin(steps) * flees) * i / 3 - 2.2 * squeeze * i / 6 - 3 * push * i / 6, -.7 * abs(rocks) * quiet * min(1, i / 2), 0];
    const line = so.body.map(([x, y, z], i): Bead => { const [a, b] = sway(i), r = BODY[i]!; return [x + a, y + b, z, r[0] * (1 - .05 * squeeze), r[1]]; });
    flesh.lay(trunk, line);
    for (const k of [0, 1] as const) {
      const ahead = (k === 0) !== over, swing = ahead ? feels : sin(time * 1.1 + 2), wind = (i: number): Three => { const u = i / 4, [a, b] = sway(3); return [a + (ahead ? -2.4 * swing : 2 * swing) * u * u * quiet + 7 * sin(steps + k * PI - i * .7) * u * flees + (k === 0 ? 1 : -1) * 2 * squeeze * u, b * (1 - u) + (ahead ? 3.6 * sin(time * 1.3 - i * .7) : .6 * max(0, swing)) * u * quiet + 7 * abs(sin(steps + k * 2 - i * .5)) * u * flees, 2 * sin(time * 1.7 - i * .8 + k) * u * quiet]; };
      const arm = armOf(so.arms[k].map((p, i): Three => { const [a, b, c] = wind(i); return [p[0] + a, max(4.6, p[1] + b), p[2] + c]; }));
      flesh.lay(arms[k]!, arm);
      // A hand like a mitten: three thick fingers that shut.
      const a = arm[3]!, b = arm[4]!;
      RUN.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
      OUT.set(0, 0, 1).addScaledVector(RUN, -RUN.z).normalize(); SIDE.crossVectors(RUN, OUT);
      const shutBy = clamp(so.shut[k] - .1 * ready * Number(ahead) * quiet + (ahead ? .18 * sin(time * 2.7) * quiet : 0) + .3 * squeeze), on = (f: number, u: number, o: number, r: number, d = r): Bead => [b[0] + RUN.x * f + SIDE.x * u + OUT.x * o, max(r, b[1] + RUN.y * f + SIDE.y * u + OUT.y * o), b[2] + RUN.z * f + SIDE.z * u + OUT.z * o, r, d];
      flesh.lay(palms[k]!, [on(-1.4, 0, 0, 3.9), on(2.4, 0, 0, 5.6, 4.4), on(6, 0, 0, 6, 4.2)]);
      for (const [n, parts] of [-.8, .16, 1.35].entries()) {
        const bent = shutBy * 1.5, thumb = n === 2, f = thumb ? 2 : 6.6, u = [-2.6, 2.2, 4][n]!, long = thumb ? 7 : 8.6, c = cos(bent), s = sin(bent), way = parts * (thumb ? 1 : .55);
        flesh.lay(fingers[k]![n]!, [on(f, u, .4, 3.1), on(f + cos(way) * long * .42, u + sin(way) * long * .42, s * 1.2, 3.4), on(f + cos(way) * long * (.42 + .4 * c), u + sin(way) * long * (.42 + .4 * c), s * long * .55, 2.8)]);
      }
      // Its stumps.
      const [fx, fy, fz] = so.feet[k], lift = max(0, (k === 0 ? 1 : -1) * rocks) * 2.6 * quiet + flees * 9 * max(0, sin(steps + k * PI)), stride = flees * 9 * cos(steps + k * PI), [hx, hy] = [line[0]![0], line[0]![1]];
      const lying = sleeps > .5, top: Three = [hx + (k === 0 ? -6 : 6), hy + 3, k === 0 ? 1 : -1];
      flesh.lay(legs[k]!, [[top[0], top[1], top[2], 6.4, 6.2], [mix(top[0], fx + stride, .55), mix(top[1], fy + lift + 1, .55) + (lying ? 2 : 0), mix(top[2], fz, .55), 6, 6], [fx + stride, max(1.3, fy + lift + 1.3), fz, 6.8, 7]]);
      // The knots its ears are tied in.
      flesh.spot(trunk, k === 0 ? .93 : .97, k === 0 ? .03 : .5, 0, AT, OUT, RUN);
      const up: Three = k === 0 ? [-.72, .68, .1] : [.42, .9, .1];
      SIDE.copy(OUT).multiplyScalar(.55).addScaledVector(RUN, .75).add(AT.clone().set(up[0], up[1], up[2]).multiplyScalar(.25)).normalize();
      flesh.spot(trunk, k === 0 ? .93 : .97, k === 0 ? .03 : .5, -1.4, AT, OUT, RUN);
      const e = (f: number, r: number): Bead => [AT.x + SIDE.x * f, AT.y + SIDE.y * f, AT.z + SIDE.z * f, r, r];
      flesh.lay(ears[k]!, [e(0, 2.6), e(2.6, 1.9), e(5.6, 4.4), e(9, 3.6)]);
    }
    /** Hangs something on its body, its face out, its up along it. */
    const lies = (thing: THREE.Object3D, along: number, round: number, out: number): void => { flesh.spot(trunk, along, round, out, AT, OUT, RUN); SIDE.crossVectors(RUN, OUT).normalize(); RUN.crossVectors(OUT, SIDE); M.makeBasis(SIDE, RUN, OUT); thing.position.copy(AT); thing.quaternion.setFromRotationMatrix(M); };
    ([[.87, .13], [.81, .335]] as const).forEach(([along, round], k) => { lies(pairs[k]!.eye, along, round, .9); pairs[k]!.lid.position.copy(pairs[k]!.eye.position); pairs[k]!.lid.quaternion.copy(pairs[k]!.eye.quaternion); });
    lies(cuff, .1, .36, 1.5);
    SEWN.forEach(([along, round, leans], k) => { flesh.spot(trunk, along, round, .35, AT, OUT, RUN); SIDE.crossVectors(RUN, OUT).normalize(); RUN.multiplyScalar(cos(leans)).addScaledVector(SIDE, sin(leans)).normalize(); sewn.puts(k, AT, RUN, OUT); });
    // Paper hangs out of it, and a blow throws more of it about.
    const t = time - struck;
    for (const { bit, along, round, n } of scraps) { lies(bit, along, round, 1.6); bit.rotateX(-.5 + .1 * sin(time * 1.9 + n)); bit.rotateZ(.5 * sin(n * 2.3)); if (t >= 0 && t < .7) { bit.position.x += (n - 1) * 26 * t; bit.position.y += 46 * t - 100 * t * t * (.6 + .1 * n); bit.rotateX(t * 11); } }
    // The red thread out of its back, to whoever sewed it.
    flesh.spot(trunk, .55, .5, -.4, AT, OUT, RUN);
    const [tx, ty, tz] = [AT.x, AT.y, AT.z], drift = 1.4 * sin(time * .9);
    flesh.lay(string, [[tx, ty, tz, .45, .45], [tx + 9, ty - 9 + drift, tz - 2, .45, .45], [tx + 19, max(3, ty - 24 + drift), tz - 3, .45, .45], [tx + 28, max(.5, ty * .22), tz - 3, .45, .45], [tx + 36, .5, tz - 1, .45, .45]]);
    flesh.goes(time, mood.pale, attack);
  });
};

export const littleBear: Build = patchwork;
