import * as THREE from 'three';
import type { Build } from '../kit.ts';
import { coat } from '../kit.ts';
import { heave } from '../foe-pose.ts';
import { TURN, chance, clock, coated, mix, put, room, step } from './coats.ts';

// SCP-4743 (2026-12-24, after its page: https://scp-wiki.wikidot.com/scp-4743): party balloons that fly as starlings do. A
// heap of them keeps the shape of one circus animal, a seal, a tiger or an elephant, and no string holds it: each has a
// place of its own in the shape and comes to it a beat after its neighbour. Scared, the animal is a cloud; before a blow it
// is flat; its blow is one long arm of balloons with a spark at the end; in a cage it is a layer under the roof.
const { sin, cos, abs, max, min, PI, sqrt, hypot } = Math;

type One = { readonly x: number; readonly y: number; readonly z: number; /** Its size, and how much longer than round. */ readonly r: number; readonly long: number; readonly color: number; /** Which way its neck points, in the plane of the picture; a quarter turn down is 0. */ readonly neck: number; /** What it is of the animal: a nose comes first in all it does. */ readonly first?: boolean };
type Animal = readonly One[];
const of = (color: number, x: number, y: number, z: number, r: number, long = 1.14, neck = 0, first = false): One => ({ x, y, z, r, long, color, neck, first });

// ---- the three animals, their noses to the left, their feet at 0 -------------------------------------------------------

const [DEEP, BLUE, SKY, PALE, SUN] = [0x123a9e, 0x1f63d6, 0x3f97ee, 0x8ccbf7, 0xffc928];
/** A seal rearing up, its nose in the air and a ball on it. */
const SEAL: Animal = [
  of(SUN, -36, 62.5, 2, 7.2, 1.04, 0, true),
  of(PALE, -27.5, 52.5, 1, 4.6, 1.25, -1.9), of(SKY, -20, 51.5, 3.5, 6.6, 1.1, -2.2), of(BLUE, -18.5, 49, -4, 6.4, 1.1, -2), of(SKY, -14, 45, 2, 6.6, 1.12, -.9),
  of(BLUE, -14.5, 38, 6, 7, 1.12), of(DEEP, -9, 38.5, -3, 7, 1.12), of(SKY, -13.5, 29.5, 8, 7.8), of(BLUE, -5, 31.5, 3, 8), of(DEEP, -7.5, 29, -7, 7.6),
  of(SKY, -9, 20, 10, 7.8), of(BLUE, .5, 22, 9, 8), of(DEEP, 4, 24.5, -4, 8), of(BLUE, -6, 15, -3, 7.6), of(SKY, 4, 12.5, 8, 7.8), of(DEEP, 9.5, 17, 1, 7.8), of(BLUE, 3, 9.5, -6, 7.2),
  of(SKY, 14, 10, 7, 7.2), of(BLUE, 18, 12.5, -3, 7), of(DEEP, 22, 7.5, 4, 6.4), of(BLUE, 27, 8.8, -2, 5.6), of(SKY, 31.5, 6.6, 2.5, 4.9),
  // Its flippers: two before, two behind.
  of(DEEP, -15, 11, 14, 4.6, 1.75, 1), of(PALE, -21.5, 5.2, 15.5, 3.9, 1.9, 1.25), of(DEEP, -10.5, 7.5, -12, 4.2, 1.7, .9),
  of(BLUE, 37.5, 11.5, 1.5, 3.9, 1.9, -2.2), of(PALE, 42.5, 16, 2, 3.1, 1.8, -2.4), of(DEEP, 38.5, 4.6, -1, 3.8, 1.9, -1.4), of(SKY, 44.5, 4.8, -1, 3, 1.8, -1.6),
];
const [RUST, WINE, FLAME, AMBER, CREAM] = [0xd8500f, 0x7a1118, 0xf57a18, 0xffa437, 0xffe3b0];
/** A tiger on the prowl: the balloons of its back go orange and dark red by turns, and one paw is off the ground. */
const TIGER: Animal = [
  of(CREAM, -39, 34, 4, 4.7, 1.15, 1.7, true),
  of(FLAME, -31, 41, 1, 8.8, 1.05, 2.6), of(AMBER, -35.5, 33, -3.5, 4.4), of(WINE, -27.5, 35, 8, 5.4), of(CREAM, -33, 28.4, 2, 4.2, 1.1, .8), of(WINE, -27, 50.5, 5.5, 3.6, 1.2, -.4), of(RUST, -34, 51, -4, 3.4, 1.2, .4),
  of(FLAME, -20.5, 38, 3, 7.4), of(WINE, -13.5, 41.5, -1, 6.8), of(WINE, -14.5, 31.5, 7.5, 6.6), of(AMBER, -7, 36, 7.5, 7), of(FLAME, -6.5, 42, -2.5, 6.8), of(CREAM, -7.5, 27.5, 3, 6.2), of(WINE, .5, 40.5, 2, 6.7), of(WINE, .5, 31.5, 8, 6.4),
  of(AMBER, 7.5, 40, -1.5, 6.9), of(FLAME, 7.8, 32.5, 7.6, 6.9), of(CREAM, 4.5, 26, 2, 5.8), of(WINE, 14.5, 40.5, 2, 6.6), of(WINE, 14.8, 31, 7.6, 6.4), of(FLAME, 21.5, 38, 1, 7.4),
  // Two paws before it, one of them lifted; two behind.
  of(FLAME, -21.5, 24, 8.5, 5.2, 1.35, .3), of(WINE, -23.5, 15, 9, 4.3, 1.35, .15), of(AMBER, -25.5, 6.2, 9.5, 4.2, 1.15, .5), of(RUST, -30, 21.5, -7, 4.6, 1.4, 1.1), of(AMBER, -38.5, 18.5, -7, 4.1, 1.3, 1.5),
  of(AMBER, 21, 26.5, 7.5, 6.5, 1.25), of(WINE, 24.5, 15.5, 8, 4.5, 1.35, -.3), of(FLAME, 21.5, 6.2, 8.5, 4.4, 1.15), of(RUST, 13.5, 22, -7.5, 5.2, 1.3), of(WINE, 13, 11.5, -7.5, 4.2, 1.35), of(RUST, 10.5, 4.8, -7.5, 4, 1.15, .4),
  // And its tail, up and over.
  of(FLAME, 29, 41.5, 0, 4.2, 1.35, 1.9), of(WINE, 35, 45.8, 0, 3.8, 1.35, 2.3), of(AMBER, 39, 52, 0, 3.6, 1.35, 2.9), of(WINE, 38.5, 59, 0, 3.4, 1.35, -2.7), of(FLAME, 33.5, 64, 0, 3.3, 1.35, -1.9),
];
const [MOSS, LEAF, LIME, LEMON, GOLD] = [0x0f6a35, 0x23a047, 0x8fd13a, 0xffe046, 0xf2b616];
/** An elephant: an ear like a dish, four pillars of legs, and a trunk that is one row of them with its tip in the air. */
const ELEPHANT: Animal = [
  of(LEMON, -49, 30.5, 5, 3.4, 1.3, 2.9, true),
  of(LIME, -47.6, 22.8, 5, 3.8, 1.3, 2.9), of(LEAF, -43.5, 16.8, 5, 4.2, 1.3, 2.3), of(LIME, -37, 17, 5, 4.5, 1.3, 1), of(LEAF, -33, 23.4, 4.6, 5, 1.25, .5), of(LIME, -30.5, 31.2, 4, 5.8, 1.15, .3),
  of(LEAF, -25, 44, 1, 10.4, 1.04), of(LIME, -19.5, 52.5, 3, 7, 1.05), of(MOSS, -21, 34.5, -3, 7), of(CREAM, -26.5, 26.5, 9.5, 2.7, 2.3, 1.1),
  // Its ear is the largest of them, pressed flat, and the other is behind its head.
  of(LEMON, -11.5, 44.5, 13, 11.4, 1.12, .25), of(GOLD, -14.5, 54.5, -9, 8.6, 1.12, -.3),
  of(LEAF, -5, 40, 0, 9.6), of(LIME, 5, 48.5, 2, 9), of(MOSS, 6, 38, 9.5, 9), of(LEAF, 16, 46.5, 0, 9.4), of(LIME, 17.5, 36.5, 9.5, 9), of(MOSS, 26, 42, -1, 9), of(LEAF, 27.5, 34, 6, 8), of(MOSS, 2, 29.5, 1, 8.4), of(LEAF, 14, 28.5, 2, 8.4), of(LIME, 25, 28, 0, 7.6),
  of(LIME, -5.5, 24, 10.5, 6.8, 1.2), of(LEAF, -6.5, 14.5, 11, 6, 1.15), of(LEMON, -7.5, 6.2, 11.5, 6.2, .98), of(MOSS, -13, 21, -7.5, 6.2, 1.2), of(MOSS, -14, 8, -7.5, 6, 1.25),
  of(LIME, 25, 20, 10.5, 6.6, 1.2), of(LEMON, 25.5, 7.2, 11, 6.4, 1.05), of(MOSS, 15, 18, -7.5, 6.2, 1.2), of(MOSS, 15, 6.8, -7.5, 5.8, 1.1),
  of(GOLD, 36, 35, 0, 2.9, 1.6, -.5), of(LEMON, 38.6, 28, 0, 2.6, 1.6, -.15),
];
const ANIMALS = [SEAL, TIGER, ELEPHANT] as const;
/** How high over the floor their feet hang, as high as a man's knee, and how high the room is that a heap is given. */
const HANGS = 21, HIGH = 92, WIDE = 47;
/** The highest any of the three has a balloon at. */
const TOP = 64;

// ---- one balloon --------------------------------------------------------------------------------------------------------

/** Rubber blown up: round over its top, drawn in to a neck that is rolled and tied. Darker where it is thick, at the tip and at the neck. */
let rubber: THREE.BufferGeometry | null = null;
function blown(): THREE.BufferGeometry {
  const line: [number, number, number][] = [];
  for (let k = 0; k <= 15; k++) { const a = k / 15 * PI * .86, y = cos(a), low = step(.1, -.95, y); line.push([sin(a) * (1 - .17 * low), y - .14 * low * low, k === 0 ? .62 : k === 1 ? .8 : 1 - .25 * step(-.45, -.95, y)]); }
  line.push([.23, -1.17, .62], [.125, -1.24, .5], [.1, -1.285, .42], [.19, -1.31, .55], [.245, -1.35, .6], [.2, -1.385, .5], [.06, -1.37, .4]);
  const g = new THREE.LatheGeometry(line.map(([x, y]) => new THREE.Vector2(max(.001, x), y)).reverse(), 20), p = g.getAttribute('position'), tint = new Float32Array(p.count * 3), rows = line.length;
  for (let i = 0; i < p.count; i++) tint.fill(line[rows - 1 - i % rows]![2], i * 3, i * 3 + 3);
  g.setAttribute('color', new THREE.BufferAttribute(tint, 3));
  return g;
}

/** What flies as they burst: so many rags of each, and the paper that was in them; how long after one the next goes, and how long a rag is in the air, in seconds. */
const RAGS = 6, PAPER = 44, PAPERS = [0xff5fa8, 0xffd53a, 0x58d5ff, 0xffffff, 0x8be36a], NEXT = .012, FLIES = .32, FALLS = .5;

export const balloons: Build = kit => {
  const animal = ANIMALS[kit.who % 3]!, n = animal.length;
  // Its nose is to the left; it stands a little out of the picture's plane, so that its near legs are before the far ones.
  kit.turn(.32);
  const flock = kit.joint(kit.body), skin = coated(kit, 'latex');
  room(kit.body, [-WIDE, 0, -14], [WIDE, HIGH, 14]);
  const one = rubber ??= blown(), shape = one.clone(), mesh = new THREE.InstancedMesh(shape, skin, n), tint = new THREE.Color();
  put(flock, skin, shape, 0xffffff, [0, 0, -.35]).removeFromParent();
  animal.forEach((b, k) => { tint.set(b.color); mesh.setColorAt(k, tint.multiplyScalar(.94 + .12 * chance(k, 5))); });
  mesh.frustumCulled = false;
  flock.add(mesh);

  // The spark at the end of its arm: a star of thin light, and one that crackles in it before the great one.
  const spark = kit.joint(flock), white = coat(0xf4fbff, 0, 1.6), cold = coat(0x9fd8ff, 0, 1.3);
  for (let k = 0; k < 9; k++) { const a = k / 9 * TURN, l = k % 2 ? 5 : 9.5, bend = .35 * (chance(k, 3) - .5); spark.shape(k % 2 ? cold : white, new THREE.ConeGeometry(.62, l, 5).translate(0, l / 2, 0).rotateZ(a), 0, 0, 0); spark.shape(cold, new THREE.ConeGeometry(.3, l * .7, 4).translate(0, l * .35, 0).rotateZ(a + bend + .3), 0, 0, 0); }
  spark.ball(white, 0, 0, 0, 2.3);
  const crackle = Array.from({ length: 4 }, (_, k) => { const c = kit.joint(flock); let [x, y] = [0, 0]; for (let j = 0; j < 5; j++) { const nx = x + 2.6, ny = (chance(j, k + 20) - .5) * 4.4; c.cord(white, .26, [x, y, 0], [nx, ny, 0]); x = nx; y = ny; } return c; });

  // Two in five of them burst as it breaks, the nose first, and are gone for good: what runs into the cage is the thinner animal.
  const lost = animal.map((b, k) => ({ k, x: b.first === true ? -99 : b.x + 9 * chance(k, 51) })).sort((a, b) => a.x - b.x).filter((_, i) => i % 5 === 0 || i % 5 === 2).map(({ k }) => k), nth = new Map(lost.map((k, i) => [k, i]));
  const rag = new THREE.SphereGeometry(1, 5, 4, 0, 1.5, .5, 1.2).translate(-.55, -.25, -.55), rags = new THREE.InstancedMesh(rag, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), lost.length * RAGS), flashes = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 9), new THREE.MeshBasicMaterial({ color: 0xfffbe8, transparent: true, opacity: .85, depthWrite: false }), lost.length);
  lost.forEach((k, i) => { for (let j = 0; j < RAGS; j++) rags.setColorAt(i * RAGS + j, tint.set(animal[k]!.color).multiplyScalar(.8 + .5 * chance(j, i))); });
  for (const mesh_ of [rags, flashes]) { mesh_.frustumCulled = false; mesh_.visible = false; flock.add(mesh_); }
  /** Where each of those was as it burst. */
  const was = lost.map(() => new THREE.Vector3());
  const scrap = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.7, 1.1), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), PAPER);
  for (let k = 0; k < PAPER; k++) scrap.setColorAt(k, tint.set(PAPERS[k % PAPERS.length]!));
  scrap.frustumCulled = false; scrap.visible = false;
  flock.add(scrap);

  // Where each is and how fast it goes; it is drawn to its place in whatever shape the flock is of now, some sooner, some later.
  const at = animal.map(b => new THREE.Vector3(b.x, b.y + HANGS, b.z)), speed = animal.map(() => new THREE.Vector3()), goal = new THREE.Vector3(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), way = new THREE.Vector3(), size = new THREE.Vector3(), down = new THREE.Vector3(0, -1, 0), where = new THREE.Vector3(), dt = clock();
  const cloud = animal.map((_, k) => { const up = 1 - (k + .5) / n * 2, a = k * 2.39996, w = sqrt(1 - up * up), f = .72 + .5 * chance(k, 31); return new THREE.Vector3(38 * w * cos(a) * f, HANGS + 36 + 27 * up * f, 13 * w * sin(a) * f); });
  // Of those in the arm the nose is the last, at its end, and the rest come after it by how far to the left they are.
  const order = animal.map((b, k) => ({ k, x: b.first === true ? -99 : b.x })).sort((a, b) => a.x - b.x).map(({ k }) => k), place = order.reduce<number[]>((to, k, i) => { to[k] = i; return to; }, []);
  let burst: number | null = null, gone = false, loose: number | null = null;

  kit.move((at_, attack, hit) => {
    // No two of them are at the same thing at the same moment.
    const d = dt(at_), time = at_ === 0 ? 0 : at_ + 2.7 * (kit.who % 3), blow = max(0, attack), braced = kit.stands('braced', time), rubs = kit.stands('braced_2', time), great = kit.stands('braced_3', time), sleeps = kit.stands('sleeps', time), shoves = kit.stands('shoves', time), pens = max(kit.stands('penned', time), kit.mood.down, shoves), flees = max(0, kit.mood.flees), out = max(0, -kit.mood.flees);
    const scared = min(1, max(hit * 1.25, .9 * min(1, max(0, kit.mood.eyes - 1) / .4) * (flees > 0 ? 0 : 1), out)), flat = great * (1 - blow), tense = max(braced, rubs) * (1 - blow);
    // The heap turns and breathes; it leans in the way it flies.
    const calm = (1 - pens) * (1 - sleeps) * (1 - flees) * (1 - blow), turn = calm * .2 * sin(time * .47), breath = 1 + .03 * calm * sin(time * 1.1);
    // It is as it breaks that they burst (foe-acts.ts `pops`), on the first note of its scream; one that is paid to go in keeps them all.
    const thin = kit.wears('popped', time) > .5;
    // How long ago is counted here and not read off the stage's clock, which begins again when a cell is shut or the prize page comes. Regression (a player,
    // 2026-12-24): the burst was then seconds ahead, and each balloon of it was drawn some twenty times as large, inside out, till its time came round.
    if (burst !== null) burst += d;
    if (kit.mood.own > 0 && !gone && time !== 0) { burst = 0; gone = true; }
    else if (thin && (pens > .5 || time === 0)) gone = true;
    if (burst !== null && burst > 1) burst = null;
    if (time === 0) { gone = thin; burst = null; }
    const since = burst ?? 9;

    // The stage draws several in one cage as small as three side by side need to be. They have the whole height of it under them, so they are as big there as
    // that is, one over the other: `crowds`, from how much smaller it is drawn than it was loose.
    const world = kit.body.matrixWorld.elements, unit = Math.hypot(world[4]!, world[5]!, world[6]!);
    // The largest it has been drawn: for a moment after it has run in it is small already, and nobody has told it yet that it is in there.
    if (pens < .01 && flees < .01 && unit > (loose ?? 0)) loose = unit;
    const crowds = loose === null || time === 0 ? 1.25 : min(1.6, max(.8, .43 * loose / unit));
    for (let k = 0; k < n; k++) {
      const b = animal[k]!, i = place[k]!, u = i / (n - 1), late = chance(k, 7), wave = time * 1.6 - b.x * .06 + late * 1.4;
      // In its animal.
      goal.set((b.x * cos(turn) + b.z * sin(turn)) * breath, HANGS + b.y * breath + 1.5 * sin(wave) * calm, b.z * cos(turn) - b.x * sin(turn) * .6);
      // Before a small blow it is still its animal, drawn together and back, and every balloon of it rubs on the next.
      if (tense > 0) { const low = braced > 0 ? .84 : .7, rub = (braced > 0 ? 1.1 : 2) * sin(time * 15 + k * 2.1); goal.x += tense * (4 - b.x * .06 + rub); goal.y += tense * ((low - 1) * (b.y - 24) + (k % 2 ? .7 : -.7) * rub); }
      if (scared > 0) goal.lerp(where.copy(cloud[k]!).add(way.set(1.6 * sin(time * 9 + k), 1.4 * sin(time * 7 + k * 2), 0)), scared);
      // Flat, drawn back, and rubbing: it goes to and fro on itself in two layers.
      if (flat > 0) { const layer = k % 2 ? 1 : -1, x = ((k * .6180339) % 1 - .5) * 74 + 9; goal.lerp(where.set(x + layer * (2.2 + 3.4 * great) * sin(time * (13 + 9 * great)), HANGS + 38 + 13 * great + layer * 5.6 + 2 * sin(x * .11 + time * 2.2), ((k * .3819) % 1 - .5) * 20), flat); }
      // One long arm of them to him, the thickest behind.
      if (blow > 0) { const x = -47 + 88 * u ** 1.25, thick = 2 + 12 * u ** 1.6, a = k * 2.4; goal.lerp(where.set(x - 10 * sin(blow * PI) * (1 - u), HANGS + 21 + 23 * u + 9 * sin(u * 4.2) * (1 - u) + thick * sin(a), thick * .7 * cos(a)), min(1, blow * 1.25)); }
      // In through the door one behind the other, as starlings go to roost.
      if (flees > 0) { const x = -44 + 96 * u, s = 5 * (.4 + u); goal.lerp(where.set(x, HANGS + 25 + 13 * sin(x * .07 - time * 17) * (.35 + .65 * u) + s * sin(k * 2.4), s * cos(k * 2.4)), flees); }
      // In a cage it is the same animal pressed flat against the roof, nose up at a gap, a few of it at a time bumping along there; and all of it up at the bars where they are about to give.
      if (pens > 0) {
        const bob = max(0, sin(time * 1.9 + k * 1.7)) ** 6, high = HIGH - 3 - (TOP - b.y) * .84 * crowds;
        goal.lerp(where.set(b.x * .96 * (1 + .75 * (crowds - 1)) + 2.2 * sin(time * .8) + 1.2 * sin(time * 1.7 + k), min(HIGH - b.r * crowds * .9, high + 5 * bob + shoves * 6 * (heave(time * 1000) - .5) + 1.6 * sin(time * 1.3 - b.x * .05)), b.z), pens);
      }
      // Asleep they lie on the floor, one after another down, and breathe.
      if (sleeps > 0) { const a = k * 2.39996, f = sqrt((k + .5) / n), low = min(1, max(0, sleeps * 1.9 - .9 * late)); goal.lerp(where.set(40 * f * cos(a), b.r * (1.02 + .02 * sin(time * 1.2 + k)) + (f < .5 ? 8.5 : 0), 12 * f * sin(a)), low * low * (3 - 2 * low)); }

      const p = at[k]!, v = speed[k]!;
      if (d === 0) { p.copy(goal); v.set(0, 0, 0); }
      else {
        const hard = (flees > 0 || blow > 0 ? 21 : hit > .3 ? 19 : 7.5) * (.72 + .56 * (b.first === true ? 1 : 1 - late)), slack = 2 * .5 * hard;
        for (let left = d; left > 1e-6; left -= 1 / 120) { const h = min(left, 1 / 120); v.x += ((goal.x - p.x) * hard * hard - slack * v.x) * h; v.y += ((goal.y - p.y) * hard * hard - slack * v.y) * h; v.z += ((goal.z - p.z) * hard * hard - slack * v.z) * h; p.addScaledVector(v, h); }
      }
      // Its neck hangs, or trails behind it as it goes.
      const fast = min(1, hypot(v.x, v.y) / 90) * (d === 0 ? 0 : 1), own = 1 - max(scared, flat, .25 * tense, blow, flees, pens, sleeps);
      way.set(-sin(b.neck) * own - .3 * (1 - own) * sin(k), -cos(b.neck) * own - (1 - own) * .8, .14 * sin(k * 3)).normalize().multiplyScalar(1.02 - fast).addScaledVector(where.set(-v.x, -v.y, -v.z).multiplyScalar(1 / max(1, hypot(v.x, v.y, v.z))), fast).normalize();
      q.setFromUnitVectors(down, way);
      // Stretched on its way, pressed together where they rub, and the ear is a dish.
      const quick = 1 + .16 * fast, dish = b.r > 11 ? mix(.46, 1, 1 - own) : 1, own_ = nth.get(k), there = gone && own_ !== undefined && since >= own_ * NEXT ? .001 : 1, swells = own_ !== undefined && since < own_ * NEXT ? 1 + .35 * min(1, since * 12) : 1, r = b.r * (1 + (crowds - 1) * pens) * there * swells * (1 + .012 * sin(wave * 2) * calm);
      size.set(r / sqrt(quick), r * mix(b.long, 1.1, 1 - own) * quick * (1 - .1 * max(flat, tense) * abs(sin(time * 13 + k))), r / sqrt(quick) * dish);
      if (own_ !== undefined && there === 1) was[own_]!.copy(p);
      mesh.setMatrixAt(k, m.compose(p, q, size));
    }
    mesh.instanceMatrix.needsUpdate = true;

    // Its spark, where the end of its arm is as it lands.
    const tip = at[order[0]!]!, flash = blow > .72 ? 1 : 0;
    spark.visible = flash > 0;
    spark.position.set(flash ? tip.x - 6 : 0, flash ? tip.y : HIGH / 2, flash ? 12 : 0);
    spark.rotation.z = time * 9; spark.scale.setScalar(flash ? 1 + .35 * sin(time * 70) : .001);
    crackle.forEach((c, k) => {
      const t = time * 7 + k * .37, on = great * (1 - blow) > .5 && t % 1 < .42 && time !== 0, a = animal[(Math.floor(t) * 7 + k * 5) % n]!, p = at[animal.indexOf(a)]!;
      c.visible = on; c.scale.setScalar(on ? 1 : .001);
      if (on) { c.position.set(p.x, p.y, p.z + 9); c.rotation.z = Math.floor(t) * 1.9 + k; } else c.position.set(0, HIGH / 2, 0);
    });

    const flies = since < FALLS;
    rags.visible = flashes.visible = flies;
    if (flies) {
      lost.forEach((k, i) => {
        const t = since - i * NEXT, r = animal[k]!.r, from = was[i]!, on = t >= 0 && t < FLIES;
        flashes.setMatrixAt(i, m.compose(where.copy(from).setZ(from.z + 6), q.identity(), size.setScalar(t >= 0 && t < .055 ? r * (1 + 9 * t) : .001)));
        for (let j = 0; j < RAGS; j++) { const a = (j + chance(j, i)) / RAGS * TURN, go = (r + 16) * (1 - Math.exp(-max(0, t) * 9)); rags.setMatrixAt(i * RAGS + j, m.compose(where.set(from.x + go * cos(a), from.y + go * sin(a) - 95 * t * t, from.z + 9), q.setFromEuler(TUMBLE.set(t * 13 + j, t * 10 * (j % 2 ? 1 : -1), a)), size.setScalar(on ? r * .8 * (1 - t / FLIES) : .001))); }
      });
      rags.instanceMatrix.needsUpdate = flashes.instanceMatrix.needsUpdate = true;
    }
    scrap.visible = flies;
    if (flies) {
      for (let k = 0; k < PAPER; k++) { const a = chance(k, 41) * TURN, far = (14 + 34 * chance(k, 42)) * (1 - Math.exp(-since * 3.4)); m.compose(where.set(-34 + 66 * chance(k, 44) + far * cos(a) + 3 * sin(since * 9 + k), HANGS + 32 + far * sin(a) - 42 * since * since, 12 + 6 * chance(k, 43)), q.setFromEuler(TUMBLE.set(since * 11 + k, since * 7 + k * 2, k)), size.setScalar(max(.001, 1 - since / FALLS))); scrap.setMatrixAt(k, m); }
      scrap.instanceMatrix.needsUpdate = true;
    }
  });
};
const TUMBLE = new THREE.Euler();
