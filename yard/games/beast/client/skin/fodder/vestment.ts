import * as THREE from 'three';
import type { Kit } from '../kit.ts';
import { folds, loft } from '../man.ts';
import { along } from '../big/flesh.ts';
import { Forge, TAU, V, box, plate, skin, step, turned } from '../big/forge.ts';
import { FINISH, LEATHER, LINEN, SUIT, helmet, pail, sprinkler } from './celebrant_metal.ts';

const { abs, sin, cos, max, floor, PI } = Math;
const linen = 0xeadfc5, grey = 0x676a72, glove = 0x584e46;
const around = 16;
const cut = [
  [6, 19.5, 14.8, 0], [20, 17.7, 14.3, 0], [35, 15.8, 13.3, .6], [50, 13.6, 10.5, 0],
  [61, 12.89, 9.3, .1], [70, 14.05, 9.07, .3], [77, 15.1, 7.8, -.3], [80, 13.5, 6.2, -.3],
  [81.9, 8, 5.7, 0], [82.4, 6.1, 4.7, .4],
];
type Bone = THREE.Bone;

// One cut, from shoulder to ankle. Narrow valleys split below the chest and
// widen into heavy pleats. Only the last inch turns back under the hem.
function vestment(it: Forge, waist: Bone[], chest: Bone, knees: Bone[], hem: Bone[]): void {
  const across = 144, rows = 56, profile: number[] = [], creases: number[] = [], lengths: number[] = [];
  const g = skin(across, rows, (u, v) => {
    const i = v * rows, up = 82.4 - 76 * (1 - max(0, (i - 2) / (rows - 2))) ** 1.37;
    along(cut, up, profile);
    const a = u * TAU, c = cos(a), s = sin(a), fall = step(80, 8, up);
    const t = a + .055 * sin(a * 4 + .9) + .113 * sin(.1 * up + s * 4) * step(33, 72, up) + .052 * sin(a * 3 - .054 * up) + .072 * fall * sin(a * 2 + .3);
    const pleats = sin(t * 12 + .8) * .73 + .38 * cos(t * 19 - fall * 2.1) + .23 * sin(6 * a + fall * 3);
    const valley = max(0, -pleats);
    const depth = (pleats - .31 * valley * valley) * (.28 + 1.5 * fall + .39 * step(82, 78, up));
    const pull = (.28 * sin(.53 * up - 5 * s * s + c * 2) - .25 * cos(.26 * up + 6 * c)) * step(43, 61, up) * step(82, 73, up) * (.34 + .66 * abs(s));
    const corner = step(0, 1, i) * (1 - step(1, 2, i));
    const r = depth + pull - .65 * (1 - step(0, 2, i)) - .16 * corner;
    const wave = (.62 * sin(5 * a) + .43 * sin(9 * a + .33) + .55 * pleats + .8 * c) * fall;
    creases.push(max(.16, 1 - (.38 + .31 * fall) * valley + .31 * pull) * (.68 + .37 * step(0, 3, i)) * (1 - .42 * step(77, 82, up)));
    lengths.push(up - 6.4);
    return [s * (profile[0]! + r), up + wave + .84 * (1 - step(0, 1, i)), c * (profile[1]! + r) + profile[2]!];
  });
  let k = 0;
  it.soft(LINEN, linen, g, (_x, y, _z, n) => {
    const col = (n % (across + 1)) / across * around, a = floor(col) % around, b = (a + 1) % around, f = col - floor(col);
    if (y > 51) { const w = step(51, 68, y); return [[waist[a]!, (1 - f) * (1 - w)], [waist[b]!, f * (1 - w)], [chest, w]]; }
    const h = step(51, 30, y), low = step(30, 7, y);
    if (low === 0) return [[waist[a]!, (1 - f) * (1 - h)], [waist[b]!, f * (1 - h)], [knees[a]!, (1 - f) * h], [knees[b]!, f * h]];
    return [[knees[a]!, (1 - f) * (1 - low)], [knees[b]!, f * (1 - low)], [hem[a]!, (1 - f) * low], [hem[b]!, f * low]];
  }, { tint: () => creases[k++]!, at: n => [0, lengths[n]!] });
}

function collar(it: Forge, chest: Bone): void {
  it.put(chest, SUIT, 0x40434c, turned([[0, 25], [4.7, 25], [5.35, 19.6], [6, 16]], 28));
  it.put(chest, SUIT, 0xd7d7d3, turned([[4.62, 23.73], [4.92, 23.66], [5.43, 19.3]], 28));
  it.put(chest, SUIT, grey, turned([[5.1, 23.45], [5.69, 23.83], [6.74, 20.2], [8.2, 17.9]], 36, .4, .39, TAU - .39));
  for (const s of [-1, 1]) {
    it.put(chest, SUIT, 0x777880, plate([[-2.85, 2.38], [-2.65, .64], [1.24, -3.6], [3.7, -.49], [2.77, 1.44]], .51, .1)
      .scale(s, 1, 1).rotateX(-.46).rotateY(s * .45).translate(s * 4.35, 20.64, 4.8));
  }
}

/** The gloves curl round a rod along y. */
function fist(it: Forge, on: Bone, side: number): void {
  const make = (g: THREE.BufferGeometry) => it.put(on, LEATHER, glove, g, { bare: true });
  make(new THREE.SphereGeometry(1, 16, 12).scale(2.2, 2.92, 1.74).translate(0, 0, -1.92));
  make(new THREE.SphereGeometry(1, 14, 10).scale(2, 2.3, 1.97).translate(0, -.45, -3.06));
  for (let k = 0; k < 4; k++) {
    const y = (1.5 - k) * 1.31, l = 1 - .05 * abs(k - 1);
    const line = new THREE.CatmullRomCurve3([V(-side, y, -2), V(1.54 * side, y, -1.87), V(2.03 * side, y, .12), V(1.36 * side, y, 1.54), V(-.45 * side, y - .16, 1.54)]);
    make(new THREE.TubeGeometry(line, 12, .79 * l, 8));
    make(new THREE.SphereGeometry(.75 * l, 8, 6).translate(-.45 * side, y - .16, 1.54));
  }
  const thumb = new THREE.CatmullRomCurve3([V(-1.25 * side, .45, -2.31), V(-2.01 * side, 1.8, -.71), V(-1.8 * side, 2.46, 1.08), V(-.55 * side, 1.27, 2.12)]);
  make(new THREE.TubeGeometry(thumb, 12, 1.02, 8));
  make(new THREE.SphereGeometry(.99, 10, 7).translate(-.55 * side, 1.27, 2.12));
}

type Limb = readonly [Bone, Bone, Bone];
// Let the cloth slip round the elbow, with the top of the cap sewn into the shoulder.
function sleeve(it: Forge, chest: Bone, upper: Bone, fore: Bone, side: number): void {
  const line = [
    [48, 5.6, 6.03, -.34, 0], [52, 5.44, 5.96, -.56, 0], [57, 5.24, 5.39, -.92, 0],
    [60, 5.65, 5.77, -1.1, .05], [63, 5.37, 5.32, -.78, .15], [70, 5.35, 5.87, -.58, .31],
    [75, 5.56, 6.25, -.24, -.24], [78, 5.8, 5.64, -.13, -.84], [80, 5.7, 4.58, -.04, -1.94],
    [81.3, 4.17, 3.42, 0, -2.86], [82, .12, .16, 0, -3.89],
  ];
  const row: number[] = [], creases: number[] = [], lengths: number[] = [];
  const bent = folds(side, .9, [.34, .18, 1.2], [.73, .12, .32]);
  const rows = 57;
  const sleeve = skin(40, rows, (u, v) => {
    const i = v * rows, t = max(0, i - 5) / (rows - 5), y = 82 - 34 * (1 - t) ** 1.23;
    along(line, y, row);
    const a = u * TAU, s = sin(a), c = cos(a), hem = step(57, 48, y), cap = step(82, 73, y);
    const ridge = .36 * sin(5 * a + 1.6 * t) + .13 * sin(8 * a - 3 * t + side);
    const fold = (bent(a, t, y) * (1 - .72 * hem) + ridge + .26 * cos(a * 3 + t * 13)) * cap;
    const r = fold - .58 * (1 - step(3, 5, i)) - 2.63 * (1 - step(0, 3, i));
    const fall = (.47 * sin(3 * a + side) + .73 * c) * hem;
    creases.push((1 + .47 * Math.min(0, fold)) * (.19 + .81 * step(3, 5, i)));
    lengths.push(y - 48);
    return [side * (12.4 + row[3]!) + s * (row[0]! + r), y + fall + .63 * (1 - step(2, 4, i)) + 3.2 * (1 - step(0, 3, i)), row[2]! + c * (row[1]! + r)];
  });
  let k = 0;
  it.soft(LINEN, linen, sleeve, (x, y) => {
    const top = step(69, 82, y) * step(18, 8, x * side), elbow = step(65, 55, y);
    return [[chest, top], [upper, 1 - elbow - top], [fore, elbow]];
  }, { tint: () => creases[k++]!, at: n => [0, lengths[n]!] });
}

function dress(it: Forge, chest: Bone, [upper, fore, hand]: Limb, [, shin, foot]: Limb, side: number): void {
  sleeve(it, chest, upper, fore, side);
  it.put(fore, SUIT, 0x80838f, turned([[3.69, -7], [3.31, -13.49], [3.28, -13.62], [3.43, -13.75], [3.31, -14.28], [2.62, -14.46]], 24), { bare: true, tint: (_x, y) => .61 + .39 * step(-10, -14, y) });
  it.put(fore, SUIT, 0xf0efec, turned([[2.98, -14], [2.8, -15.54], [2.19, -15.65]], 22), { bare: true });
  it.put(fore, LEATHER, glove, turned([[2.26, -14.7], [2.3, -16.4], [1.82, -17.2], [0, -17.3]], 16));
  fist(it, hand, side);
  it.put(shin, SUIT, 0x474a52, loft([[-6.2, 3.1, 3.1], [-9, 3.78, 3.68], [-15, 3.45, 3.46], [-19.84, 3.32, 3.15], [-21.8, 2.85, 2.9]], { fold: folds(3 + side, .5, [.8, .15, .6]) }));
  const sole = [[-2.3, -4.17], [-2.94, -2], [-2.92, 3.8], [-3.43, 7.2], [-2.82, 10.75], [-1.5, 11.75], [1.11, 11.9], [2.98, 10.21], [3.27, 7.2], [2.95, 2], [2.8, -3], [1.5, -4.17]] as const;
  it.put(foot, LEATHER, 0x10131a, plate(sole, 1.13, .21).rotateX(PI / 2).translate(0, -4.4, 0));
  it.put(foot, LEATHER, 0x171820, box(5.62, 1.82, 5).translate(0, -4.37, -1.5));
  it.put(foot, LEATHER, 0x202129, loft([[-4, 1.38, 1.8, 2.4], [-2.7, 2.83, 2.91, 1.2], [1, 3, 3, 1.2], [4, 2.9, 2.26, 1.89], [7.7, 3.25, 1.98, 2.17], [10.5, 2.79, 1.63, 2.43], [11.48, 1.77, 1.34, 2.67], [11.89, .17, .17, 2.86]], { round: 22 }).rotateX(PI / 2));
}

export function robed(kit: Kit) {
  const it = new Forge(kit, 'celebrant', .46, FINISH);
  const hips = it.bone([0, 51, 0]), chest = it.bone([0, 11, 0], hips), head = it.bone([0, 23.4, 0], chest);
  const circle = (y: number) => Array.from({ length: around }, () => it.bone([0, y, 0]));
  const waist = circle(51), knees = circle(30), hem = circle(7);
  const both = (x: number, y: number, mid: number, end: number, z: number) =>
    [-1, 1].map((s): Limb => [it.bone([s * x, y, 0]), it.bone([s * x, mid, z]), it.bone([s * x, end, 0])]);
  const arms = both(12.4, 77, 60, 44, -1), legs = both(5.8, 49, 26, 5.2, 2);
  const can = it.bone([23, 39, 16]), bow = it.bone([0, 0, 0], can), surface = it.bone([0, -1.48, 0], can);
  it.stands();
  if (it.first) {
    vestment(it, waist, chest, knees, hem);
    collar(it, chest);
    helmet(it, head);
    for (let k = 0; k < 2; k++) dress(it, chest, arms[k]!, legs[k]!, k ? 1 : -1);
    sprinkler(it, arms[0]![2]);
    pail(it, can, bow, surface);
  }
  it.material.side = THREE.DoubleSide;
  it.finish(68, [[-25, 0, -14], [25, 106.3, 14]]);
  return { hips, chest, head, waist, knees, hem, arms, legs, can, bow, surface };
}
