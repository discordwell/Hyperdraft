import * as THREE from 'three';
import type { Point } from '../kit.ts';
import { coat } from '../kit.ts';
import { block, cloth, hard, lit, loft, plate } from '../man.ts';
import type { Puppet, Shade, Shapes } from './puppet.ts';
import { between, tile, board, dice, faces, feather, lightUp, rod, set, type Hole } from './timber.ts';

// The three houses of SCP-3168 (2026-12-24), each a real small building with its boards, bricks and shingles, a lamp on
// inside and nobody in: a split-level ranch house with its garage, a log lodge under a steep roof, and Saint Paul's
// Cathedral. hut.ts stands them on their legs and moves them. In a house's own measure its floor is at 0 and its front door
// looks toward +z.

const { sin, cos, abs, max, min, hypot, atan2, PI } = Math;
const BACK = PI / 2;

/** What swings on a hinge: how far it stands open at rest, and which way it opens, 1 for one hung on its right. */
export type Flap = { readonly bone: THREE.Bone; readonly open: number; readonly way: 1 | -1 };
export type House = {
  /** How high its floor is over the ground, and how far apart its hips are. */
  readonly floor: number;
  readonly hips: number;
  readonly doors: readonly Flap[];
  readonly flaps: readonly Flap[];
  /** Hung from its top edge, and it flaps up: a garage door. */
  readonly lids: readonly THREE.Bone[];
  /** Lit while its bone is as big as it was made; the first is the one left on at night. */
  readonly lamps: readonly THREE.Bone[];
  /** What comes off its roof, one at a time. */
  readonly tiles: readonly THREE.Bone[];
  readonly places: readonly Point[];
  /** Thin and tall on its roof, and it sways after the rest. */
  readonly whip: THREE.Bone | null;
  /** Where its carpet comes out over the doorstep, and how wide. */
  readonly sill: Point;
  readonly carpet: number;
  /** Its hen: feathers, darker feathers, legs. */
  readonly hen: readonly [light: number, dark: number, leg: number, claw: number];
  readonly under: readonly [wide: number, deep: number, back: number];
  readonly shape: (put: Shapes) => void;
};

const placesOf = (bones: readonly THREE.Bone[]): readonly Point[] => bones.map(b => [b.position.x, b.position.y, b.position.z]);
const TRIM = coat(0xf1ebdc, -.25, .1), GLOW = lit(0xffc777, .62), WARM = lit(0xffe3a8, 1.25), NIGHT = coat(0x1a1f2b, -.3, .02), MORTAR = cloth(0x9d9184), CARPET = cloth(0xb02c50, .16), CARPETED = cloth(0xf0b9a0, .14), PANE = coat(0x2a3a4c, .5, .03);
export const RUG = CARPET, RUGGED = CARPETED;

type Put = (color: number, geometry: THREE.BufferGeometry, shade?: Shade) => void;
/** Shapes on the wall that looks `turn` round from the front, `x` along and `z` out, in the house's measure, on the house or on a lamp's bone. */
const wallOf = (put: Shapes, bone: THREE.Bone, turn = 0, x = 0, z = 0, y = 0): Put => (color, geometry, shade) => {
  // What lies on it is shaded as it lies there, before it is turned to its side of the house.
  if (shade !== undefined) { const p = geometry.getAttribute('position'), n = geometry.getAttribute('normal'), had = geometry.getAttribute('color') as THREE.BufferAttribute | undefined, all: number[] = []; for (let i = 0; i < p.count; i++) { const s = shade(p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i)); for (let k = 0; k < 3; k++) all.push((typeof s === 'number' ? s : s[k]!) * (had?.getComponent(i, k) ?? 1)); } geometry.setAttribute('color', new THREE.Float32BufferAttribute(all, 3)); }
  const at = bone.userData['house'] === true ? HERE : bone.position;
  put.rigid(bone, color, set(geometry, [x - at.x, y - at.y, z - at.z], 0, turn));
};
const HERE = new THREE.Vector3();

/** The wall itself behind its boards, with its holes and their reveals. */
function shell(left: number, right: number, low: number, high: number, holes: readonly Hole[], deep = 1.6): THREE.BufferGeometry {
  const levels = [...new Set([low, high, ...holes.flatMap(h => [h[2], h[3]])])].filter(y => y >= low && y <= high).sort((a, b) => a - b), all: Point[][] = [];
  for (let k = 0; k + 1 < levels.length; k++) for (const [a, z] of between(left, right, levels[k]!, levels[k + 1]!, holes)) all.push([[a, levels[k]!, 0], [z, levels[k]!, 0], [z, levels[k + 1]!, 0], [a, levels[k + 1]!, 0]]);
  for (const [l, r, b, t] of holes) all.push([[l, b, 0], [l, b, -deep], [r, b, -deep], [r, b, 0]].reverse() as Point[], [[l, t, 0], [l, t, -deep], [r, t, -deep], [r, t, 0]], [[l, b, 0], [l, b, -deep], [l, t, -deep], [l, t, 0]], [[r, b, 0], [r, b, -deep], [r, t, -deep], [r, t, 0]].reverse() as Point[]);
  return faces(all);
}
/** Boards one over the other, each leaning out over the one under it, down to `slope` of a gable. */
function clapboards(put: Put, color: number, [left, right, low, high]: Hole, holes: readonly Hole[], seed: number, tall = 2.3, gable = 0): void {
  const roll = dice(seed), middle = (left + right) / 2, half = (right - left) / 2;
  for (let y = low; y < high - .1; y += tall) {
    const top = min(high, y + tall), take = gable === 0 ? 0 : half * (top - low) / gable;
    for (const [a, z] of between(max(left, middle - half + take), min(right, middle + half - take), y, top, holes)) {
      const tone = .9 + .14 * roll(), g = faces([[[a, y, .8], [z, y, .8], [z, top, .1], [a, top, .1]], [[a, y, 0], [z, y, 0], [z, y, .8], [a, y, .8]], [[a, y, 0], [a, y, .8], [a, top, .1]], [[z, y, 0], [z, top, .1], [z, y, .8]]]);
      put(color, g, (_x, v) => tone * (v > y + .1 ? .46 : 1.06));
    }
  }
}
/** Bricks in their courses. */
function bricks(put: Put, colors: readonly number[], [left, right, low, high]: Hole, holes: readonly Hole[], seed: number, long = 3.7, tall = 1.7): void {
  const roll = dice(seed); let course = 0;
  for (let y = low; y < high - .3; y += tall, course++) for (const [a, z] of between(left, right, y, y + tall, holes)) for (let x = a - (course % 2) * long / 2; x < z - .3; x += long) {
    const l = max(a, x), r = min(z, x + long); if (r - l < .7) continue;
    const tone = .74 + .42 * roll();
    put(colors[Math.floor(roll() * colors.length)]!, tile(r - l - .28, min(tall, high - y) - .28, .55 + .25 * roll(), .2).translate((l + r) / 2, y + tall / 2, 0), () => tone);
  }
}
/** A window's frame round its hole, its glazing bars, `across` by `up` panes, and a sill. */
function sash(put: Put, color: number, [l, r, b, t]: Hole, across: number, up: number, wide = 1.1): void {
  const w = r - l, h = t - b, x = (l + r) / 2, y = (b + t) / 2;
  for (const s of [-1, 1]) { put(color, board(wide, h + 2 * wide, 1.3).translate(x + s * (w + wide) / 2, y, 0)); put(color, board(w, wide, 1.3).translate(x, y + s * (h + wide) / 2, 0)); }
  put(color, block(w + 3.4, .8, 2.4, .2).translate(x, b - wide - .2, 1));
  for (let k = 1; k < across; k++) put(color, board(.55, h, .6).translate(l + w * k / across, y, -.9));
  for (let k = 1; k < up; k++) put(color, board(w, .55, .6).translate(x, b + h * k / up, -.9));
}
/** The room behind a window: empty, a carpet in it. Lit on the lamp's own bone, dark on the house's behind it. */
function room(put: Shapes, house: THREE.Bone, lamp: THREE.Bone, [l, r, b, t]: Hole, front: number, back: number, wide = 1.5, lit_: readonly [x: number, y: number, light: number] = [(l + r) / 2, (b + t) / 2, 1.15]): void {
  const box = (o: number): THREE.BufferGeometry => { const [L, R, B, T, N, F] = [l - wide - o, r + wide + o, b - .6 - o, t + .8 + o, front, back - o]; return faces([[[L, B, F], [R, B, F], [R, T, F], [L, T, F]], [[L, B, N], [L, B, F], [L, T, F], [L, T, N]], [[R, B, F], [R, B, N], [R, T, N], [R, T, F]], [[L, T, F], [R, T, F], [R, T, N], [L, T, N]], [[L, B, N], [R, B, N], [R, B, F], [L, B, F]]]); };
  const x = (l + r) / 2;
  put.rigid(house, NIGHT, box(.25));
  const local = (p: Point): Point => [p[0] - lamp.position.x, p[1] - lamp.position.y, p[2] - lamp.position.z];
  put.rigid(lamp, GLOW, box(0), local([0, 0, 0]), (u, v) => max(.3, lit_[2] - .055 * hypot(u + lamp.position.x - lit_[0], (v + lamp.position.y - lit_[1]) * 1.2)));
  put.rigid(lamp, CARPET, board(r - l - 1, abs(front - back) * .62, .3, .1).rotateX(-BACK), local([x, b - .5, (front + back) / 2]));
  put.rigid(lamp, CARPETED, board(r - l - 3, abs(front - back) * .42, .36, .1).rotateX(-BACK), local([x, b - .5, (front + back) / 2]));
  put.rigid(lamp, CARPET, board(r - l - 4, abs(front - back) * .32, .42, .1).rotateX(-BACK), local([x, b - .5, (front + back) / 2]));
}
/** The standing lamp in a hall, its foot at a place in the house. */
function lampstand(put: Shapes, lamp: THREE.Bone, house: THREE.Bone, [x, y, z]: Point, high: number): void {
  const o = lamp.position; put.rigid(house, cloth(0x5a4636), rod(.26, [x, y, z], [x, y + high, z])); put.rigid(house, cloth(0x5a4636), new THREE.CylinderGeometry(1, 1.2, .5, 14), [x, y + .2, z]);
  put.rigid(lamp, WARM, new THREE.CylinderGeometry(1, 2, 2.6, 16), [x - o.x, y + high + .6 - o.y, z - o.z]);
}
/** A shutter half a window wide, hung at 0 and lying along `way`: a frame with slats. */
function shutter(put: Shapes, bone: THREE.Bone, color: number, wide: number, high: number, way: 1 | -1, slats = 1): void {
  const x = way * wide / 2, g = (w: number, h: number, u: number, v: number, t = .9): void => put.rigid(bone, color, block(w, h, t, .18), [x + u, v, .45]);
  for (const s of [-1, 1]) { g(1, high, s * (wide / 2 - .5), 0); g(wide - 2, 1, 0, s * (high / 2 - .5)); }
  g(wide - 2, .9, 0, 0);
  if (slats > 0) for (let y = -high / 2 + 1.4; y < high / 2 - 1; y += 1.15) put.rigid(bone, color, new THREE.BoxGeometry(wide - 2, 1.05, .28).rotateX(-.5), [x, y, .45], () => .86);
}
/** Shingles on one side of a roof: `wide` along the eaves, `long` up to the ridge from its foot at 0, lying in the plane of x and y and looking toward +z. */
function shingles(color: readonly number[], wide: number, long: number, row: number, seed: number, { ragged = .25, each = row * 1.05, moss = 0, cut }: { ragged?: number; each?: number; moss?: number; cut?: (y: number) => readonly [number, number] } = {}): readonly (readonly [color: number, geometry: THREE.BufferGeometry])[] {
  const roll = dice(seed), all: (readonly [number, THREE.BufferGeometry])[] = [];
  let n = 0;
  for (let y = 0; y < long - .2; y += row, n++) {
    const [from, to] = cut?.(y + row / 2) ?? [-wide / 2, wide / 2];
    for (let x = from - (n % 2) * each / 2; x < to - .2; ) {
      const w = each * (.78 + .44 * roll()), l = max(from, x), r = min(to, x + w); x += w;
      if (r - l < .5) continue;
      const tone = .72 + .42 * roll(), drops = ragged * row * roll(), green = moss > 0 && roll() < moss * (1 - y / long);
      const g = tile(r - l - .1, row * 1.5 + drops, .55 + .3 * roll(), .14).rotateX(.05).translate((l + r) / 2, y + row * .75 - drops / 2, .15 + .1 * roll());
      tone_(g, tone);
      all.push([green ? color.at(-1)! : color[Math.floor(roll() * (color.length - (moss > 0 ? 1 : 0)))]!, g]);
    }
  }
  return all;
}
const tone_ = (g: THREE.BufferGeometry, tone: number): void => { const p = g.getAttribute('position'), n = g.getAttribute('normal'); g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: p.count * 3 }, (_, k) => tone * (n.getZ(Math.floor(k / 3)) > .5 ? 1 : .7)), 3)); };

// ---- the ranch house ----------------------------------------------------------------------------------------------------

const SIDING = coat(0xdcc98a, -.45, .06), BRICK = [cloth(0x96493a), cloth(0x85402f), cloth(0xa85a45)], SLATE = [cloth(0x565b69), cloth(0x4a4f5e), cloth(0x646877)], AQUA = hard(0x1f8d8b, .08, .1), CREAMY = coat(0xe9e2d0, -.2, .08), TIN = hard(0xa9b4bd, .6, .06);

export function ranch(p: Puppet, house: THREE.Bone): House {
  const PICTURE: Hole = [19.4, 31, 9.5, 21.5], ENTRY: Hole = [1.6, 10.6, 7, 23.4], BED: Hole = [-24.5, -12.5, 20.5, 30], GARAGE: Hole = [-32, -5, -1, 13.6], SIDE: Hole = [-8, 3, 10, 21];
  const door = p.bone([1.7, 7, 14.6], house), lamps = [p.bone([25, 16, 6], house), p.bone([6, 16, 6], house), p.bone([-18.5, 25, 12], house)], lid = p.bone([-18.5, 13.6, 18.4], house), whip = p.bone([-9, 36, -4], house);
  const flap = (at: Point, way: 1 | -1): Flap => ({ bone: p.bone(at, house), open: 2.95, way });
  const flaps = [flap([18, 15.5, 15.4], -1), flap([32.4, 15.5, 15.4], 1), flap([-25.9, 25.2, 20.8], -1), flap([-11.1, 25.2, 20.8], 1)];
  const tiles = [p.bone([19, 29, 8], house), p.bone([28, 31, 4.5], house), p.bone([-9, 37, 10], house)];
  return {
    floor: 33, hips: 12, doors: [{ bone: door, open: 1.25, way: -1 }], flaps, lids: [lid], lamps, tiles, places: placesOf(tiles), whip, sill: [6.1, 7, 15.4], carpet: 7,
    hen: [cloth(0xf0e6d2, .1), cloth(0xcdb48e, .06), coat(0xe2ad3c, -.05, .1), cloth(0x6a4a32)], under: [30, 14, -1],
    shape: put => {
      const main = wallOf(put, house, 0, 0, 14), wing = wallOf(put, house, 0, 0, 18), over = wallOf(put, house, 0, 0, 19.6), right = wallOf(put, house, BACK, 38, -1.5), left = wallOf(put, house, -BACK, -35, .5), back = wallOf(put, house, PI, 0, -17), step = wallOf(put, house, BACK, -2, 1.5);
      const dim = lightUp(-2, 34);
      // The floor it all stands on, with the ends of its beams.
      put.rigid(house, cloth(0x8d8578), block(74, 3, 36, .8), [1.5, -3, 0]); for (let k = 0; k < 9; k++) put.rigid(house, cloth(0x6d5138), block(2, 2.2, 37.4, .4), [-32 + k * 8.4, -5.2, 0]);
      // Walls: brick below, boards over it, and the storey over the garage standing out a little.
      main(MORTAR, shell(-2, 38, -2, 8, [ENTRY]), dim); bricks(main, BRICK, [-1.4, 37.4, -2, 7.6], [ENTRY], 3); main(SIDING, shell(-2, 38, 8, 26, [ENTRY, PICTURE]), dim); clapboards(main, SIDING, [-1, 37, 8, 26], [grown(ENTRY, 1), grown(PICTURE, 1)], 5);
      wing(MORTAR, shell(-35, -2, -2, 16.4, [GARAGE]), dim); bricks(wing, BRICK, [-34.6, -2.4, -2, 16.2], [grown(GARAGE, .9)], 8);
      over(SIDING, shell(-35.6, -1.4, 16, 33, [BED]), dim); clapboards(over, SIDING, [-34.6, -2.4, 17, 33], [grown(BED, 1)], 11); clapboards(over, SIDING, [-34.6, -2.4, 33, 42.6], [], 12, 2.3, 10.4);
      over(SIDING, faces([[[-35.6, 33, 0], [-1.4, 33, 0], [-18.5, 44, 0]]]), dim); over(TRIM, block(34.4, 1.2, 3, .3).translate(-18.5, 16.2, -.6)); over(TRIM, plate([[-3.2, 0], [3.2, 0], [0, 3.4]], 1.2, .2).translate(-18.5, 36.4, .4)); over(NIGHT, plate([[-2.1, 0], [2.1, 0], [0, 2.3]], .4, .05).translate(-18.5, 36.8, 1.1));
      right(MORTAR, shell(-15.5, 15.5, -2, 8, []), dim); bricks(right, BRICK, [-15, 15, -2, 7.6], [], 15); right(SIDING, shell(-15.5, 15.5, 8, 26, [SIDE]), dim); clapboards(right, SIDING, [-14.6, 14.6, 8, 26], [grown(SIDE, 1)], 16); clapboards(right, SIDING, [-15.5, 15.5, 26, 33.4], [], 17, 2.3, 8.2); right(SIDING, faces([[[-15.5, 26, 0], [15.5, 26, 0], [0, 34.4, 0]]]), dim);
      left(SIDING, shell(-17.5, 19, 16, 33, []), dim); clapboards(left, SIDING, [-17, 18.4, 16.6, 33], [], 19); left(MORTAR, shell(-17.5, 17.6, -2, 16.4, []), dim); bricks(left, BRICK, [-17, 17.4, -2, 16.2], [], 20); back(SIDING, shell(-38, 35, -2, 26, []), dim); clapboards(back, SIDING, [-37, 34, -2, 26], [], 21); back(SIDING, shell(2, 35, 26, 33, [])); back(SIDING, faces([[[2, 33, 0], [35, 33, 0], [18.5, 43.6, 0]]])); step(SIDING, shell(-17, 18.5, 24, 33, []), dim); step(MORTAR, shell(-16.8, -12, -2, 24, []), dim); bricks(step, BRICK, [-16.6, -12.2, -2, 16.2], [], 23); clapboards(step, SIDING, [-17, 18.4, 24, 33], [], 22);
      for (const [w, xs] of [[main, [-1.3, 37.3]], [over, [-34.9, -2.1]], [right, [-14.8, 14.8]]] as const) for (const x of xs) w(TRIM, board(1.6, w === over ? 17 : 18, 1.4).translate(x, w === over ? 24.8 : 17, 0), dim);
      // Windows, and what one sees in them: nobody, a carpet, a lamp.
      sash(main, TRIM, PICTURE, 1, 1); for (const x of [22.4, 28]) main(TRIM, board(.7, 12, .7).translate(x, 15.5, -.9)); sash(over, TRIM, BED, 2, 2); sash(right, TRIM, SIDE, 2, 2);
      room(put, house, lamps[0]!, PICTURE, 13.4, 1); room(put, house, lamps[2]!, BED, 19, 8); room(put, house, lamps[1]!, ENTRY, 13.6, 2, .4, [4, 16, .9]);
      right(PANE, faces([[[-8, 10, -1.2], [3, 10, -1.2], [3, 21, -1.2], [-8, 21, -1.2]]])); main(TRIM, board(9, 1.3, 1.5).translate(6.1, 24.3, 0)); for (const x of [1, 11.2]) main(TRIM, board(1.2, 16.6, 1.4).translate(x, 15.4, 0));
      for (const x of [20.6, 29.8]) put.rigid(house, cloth(0xd9836a, .16), drape(2.6, 12), [x, 15.5, 12.3]);
      const [one] = lamps, at = (v: Point): Point => [v[0] - one!.position.x, v[1] - one!.position.y, v[2] - one!.position.z];
      put.rigid(one!, WARM, new THREE.CylinderGeometry(1.4, 2.5, 3, 16), at([24, 18, 5])); put.rigid(one!, cloth(0x4a3a30), rod(.3, [24, 9, 5], [24, 17, 5]), at([0, 0, 0]));
      lampstand(put, lamps[1]!, house, [3, 7, 6], 8.4);
      // The garage door in its panels, and the front door with a pane in it.
      put.rigid(house, NIGHT, faces([[[-32, -1, 16.6], [-5, -1, 16.6], [-5, 13.6, 16.6], [-32, 13.6, 16.6]]])); for (let row = 0; row < 4; row++) { put.rigid(lid, CREAMY, board(26.4, 3.45, 1, .3), [0, -1.9 - row * 3.6, -.8]); for (let k = 0; k < 4; k++) put.rigid(lid, row === 0 ? PANE : TRIM, board(5, 2, .4, .3), [-9.9 + k * 6.6, -1.9 - row * 3.6, .1]); }
      wing(TRIM, board(29, 1.2, 1.4).translate(-18.5, 14.4, 0)); for (const x of [-32.7, -4.3]) wing(TRIM, board(1.2, 15, 1.4).translate(x, 6.4, 0));
      put.rigid(door, AQUA, block(8.8, 16.2, 1, .2), [4.5, 8.2, 0]); for (const [y, h] of [[3.8, 5], [12.4, 5.4]] as const) for (const z of [.5, -.8]) put.rigid(door, AQUA, board(6, h, .35, .3), [4.5, y, z], () => .8); put.rigid(door, hard(0xe7c25a, .7, .15), new THREE.SphereGeometry(.7, 12, 8), [8, 8, .9]);
      // Steps up to it, a lamp beside it, a gutter with its pipe.
      for (let k = 0; k < 3; k++) put.rigid(house, cloth(0xb3ab9c), block(11 + k * .8, 2.6, 2.6, .4), [6.1, 5.6 - k * 2.7, 15.4 + k * 2.2]);
      put.rigid(house, NIGHT, block(1.4, 2.6, 1.6, .3), [12.6, 24, 15.2]); put.rigid(lamps[1]!, WARM, new THREE.SphereGeometry(.95, 12, 8), [6.6, 6.6, 9.8]);
      put.rigid(house, TRIM, new THREE.CylinderGeometry(1.15, 1.15, 42.6, 10).rotateZ(BACK), [19.4, 24.5, 18.5]); put.rigid(house, TRIM, rod(.7, [38.4, 24.6, 18], [38.4, 20.6, 15.2])); put.rigid(house, TRIM, rod(.7, [38.4, 20.6, 15.2], [38.4, -1, 15.2]));
      // Roofs: the low one runs along the front, the high one looks at us over the garage.
      const low = hypot(18.6, 9.6), lean = atan2(9.6, 18.6), high = hypot(20, 12.4), steep = atan2(12.4, 20);
      put.rigid(house, SLATE[1]!, faces([[[-2, 24.9, 17.2], [41, 24.9, 17.2], [41, 34.3, -1.4], [-2, 34.3, -1.4]], [[41, 24.9, -20], [-2, 24.9, -20], [-2, 34.3, -1.4], [41, 34.3, -1.4]], [[41, 24.5, 17], [41, 24.5, -20], [41, 34.2, -1.4]]]));
      for (const [turn, z] of [[0, 17.4], [PI, -20.2]] as const) for (const [c, g] of shingles(SLATE, 43, low, 3, 31 + z, { each: 4.4 })) put.rigid(house, c, set(g.rotateX(-(BACK - lean)), [turn === 0 ? 19.4 : 19.4, 25.2, z], 0, turn));
      put.rigid(house, SLATE[0]!, block(43, 1.1, 2.4, .4), [19.4, 35, -1.4]); right(TRIM, ridge(37.4, 9.6, 1.5).translate(0, 25.2, 2.6));
      put.rigid(house, SLATE[1]!, faces([[[-39, 31.4, 23], [-18.5, 43.8, 23], [-18.5, 43.8, -19], [-39, 31.4, -19]], [[-18.5, 43.8, 23], [2, 31.4, 23], [2, 31.4, -19], [-18.5, 43.8, -19]]]));
      for (const way of [-1, 1] as const) for (const [c, g] of shingles(SLATE, 42.4, high + .6, 3, 41 + way, { each: 4.4 })) put.rigid(house, c, set(g.rotateX(-(BACK - steep)), [-18.5 + way * 20.6, 31.6, 2], 0, way * BACK));
      put.rigid(house, SLATE[0]!, block(2.4, 1.1, 42.6, .4), [-18.5, 44.4, 2]); over(TRIM, ridge(40.6, 12.4, 1.7).translate(-18.5, 31.7, 3.4));
      // Shingles that are still to come off, and their places without them.
      tiles.forEach((t, k) => { const g = board(4.2, 4.6, .9, .2); put.rigid(t, SLATE[k % 3]!, k < 2 ? g.rotateX(-(BACK - lean)) : g.rotateX(-(BACK - steep)).rotateY(BACK), [0, 0, 0]); });
      // The chimney, and the aerial that sways after the rest of it.
      chimney(put, house, 29, -8, 24, 45, 7, 6); put.rigid(whip, TIN, rod(.42, [0, -4, 0], [0, 23, 0])); put.rigid(whip, TIN, rod(.34, [-9, 20, 0], [8, 20, 0])); for (let k = 0; k < 6; k++) put.rigid(whip, TIN, rod(.26, [-8 + k * 2.9, 20, -4.6 + k * .5], [-8 + k * 2.9, 20, 4.6 - k * .5])); put.rigid(whip, TIN, rod(.26, [0, 12, -3], [0, 12, 4]));
      // Shutters, open against the wall.
      flaps.forEach(({ bone, way }, k) => shutter(put, bone, AQUA, k < 2 ? 6.2 : 6.8, k < 2 ? 13.4 : 11, way === 1 ? -1 : 1));
    },
  };
}
const grown = ([l, r, b, t]: Hole, by: number): Hole => [l - by, r + by, b - by, t + by];
/** The board along the edge of a gable, both sides of it. */
const ridge = (wide: number, high: number, thick: number): THREE.BufferGeometry => { const w = wide / 2, t = thick * 1.2; return plate([[-w, 0], [-w + 1.4 * t, 0], [0, high - t], [w - 1.4 * t, 0], [w, 0], [0, high]], thick, .3); };
/** Cloth that hangs in folds, `wide` by `high`, its middle at 0. */
function drape(wide: number, high: number): THREE.BufferGeometry {
  const many = 14, points: number[] = [], index: number[] = [];
  for (let k = 0; k <= many; k++) for (const y of [-high / 2, high / 2]) points.push((k / many - .5) * wide, y, .5 * sin(k * 1.8));
  for (let k = 0; k < many; k++) { const a = k * 2; index.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const g = new THREE.BufferGeometry(); g.setIndex(index); g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); g.computeVertexNormals(); return g;
}
function chimney(put: Shapes, house: THREE.Bone, x: number, z: number, low: number, high: number, wide: number, deep: number): void {
  put.rigid(house, MORTAR, block(wide - .4, high - low, deep - .4, .2), [x, (low + high) / 2, z]);
  for (const [turn, w, d] of [[0, wide, deep], [BACK, deep, wide], [-BACK, deep, wide]] as const) bricks(wallOf(put, house, turn, x + sin(turn) * (d / 2 - .4), z + cos(turn) * (d / 2 - .4)), BRICK, [-w / 2, w / 2, low, high], [], 51 + turn, 3.4);
  put.rigid(house, cloth(0xb3ab9c), block(wide + 2, 1.6, deep + 2, .4), [x, high + .4, z]); for (const s of [-1, 1]) put.rigid(house, cloth(0xa4603f), new THREE.CylinderGeometry(1.1, 1.4, 3.4, 14), [x + s * 1.7, high + 2.6, z]);
}

// ---- the lodge ----------------------------------------------------------------------------------------------------------

const LOG = [cloth(0x7d5231), cloth(0x6b4428), cloth(0x8c6240)], RING = cloth(0xd0a872, .08), SHAKE = [cloth(0x8a4f33), cloth(0x733c26), cloth(0x9a6143), cloth(0x7a6432)], MOSS = [cloth(0x5f7a34), cloth(0x7b8f3f)], PINE = hard(0x2f6a4c, .02, .08), IRON = hard(0x2b2f36, .4), STONE = [cloth(0x868b90), cloth(0x747a82), cloth(0x99988f), cloth(0x676a72)];

export function lodge(p: Puppet, house: THREE.Bone): House {
  const W = 25, F = 21, ENTRY: Hole = [-17, -5, 0, 16.4], PANEL: Hole = [6.4, 18, 5.6, 15.6], LOFT: Hole = [-5, 5, 28, 38];
  const door = p.bone([-17, .4, F + 1.4], house), lamps = [p.bone([12.2, 11, 12], house), p.bone([-11, 9, 12], house), p.bone([0, 33, 14], house)];
  const flap = (at: Point, way: 1 | -1): Flap => ({ bone: p.bone(at, house), open: 2.9, way });
  const flaps = [flap([5.4, 10.6, F + 2.3], -1), flap([19, 10.6, F + 2.3], 1), flap([-6.4, 33, F + 2], -1), flap([6.4, 33, F + 2], 1)];
  const slope = atan2(43, 31), tiles = [p.bone([19.5, 32.5, 8], house), p.bone([12, 43.4, 14], house), p.bone([25, 24.4, -4], house)], swings = p.bone([-20.6, 19, F + 5], house);
  return {
    floor: 31, hips: 10, doors: [{ bone: door, open: 1.2, way: -1 }], flaps, lids: [], lamps, tiles, places: placesOf(tiles), whip: swings, sill: [-11, .6, F + 2.6], carpet: 8,
    hen: [cloth(0x9a6a43, .08), cloth(0x4f3527, .05), coat(0xc9a35a, -.05, .08), cloth(0x3c2f28)], under: [22, 17, 0],
    shape: put => {
      const front = wallOf(put, house, 0, 0, F), dim = lightUp(-2, 60, .56, 1);
      put.rigid(house, cloth(0x5d4634), block(2 * W + 2, 2.4, 2 * F + 2, .6), [0, -2.4, 0]); for (let k = 0; k < 6; k++) put.rigid(house, LOG[1]!, new THREE.CylinderGeometry(1.5, 1.5, 2 * F + 6, 12).rotateX(BACK), [-21 + k * 8.4, -4.4, 0]);
      // The walls behind the logs, dark between them.
      front(NIGHT, shell(-W, W, -1, 18.6, [ENTRY, PANEL])); for (let k = 0; k < 14; k++) { const y = 18.6 + k * 3, w = (k === 13 ? 1 : 28.5 - (y + 3 - 17) * 31 / 43); front(cloth(0x4b3424), shell(-w, w, y, y + 3, y < 38 && y + 3 > 28 ? [LOFT] : [])); }
      // Logs, laid up in turns so that every second one sticks out at a corner.
      const roll = dice(7), log = (a: number, z: number, y: number, r: number, turn: number, x: number, d: number, ends: readonly [boolean, boolean]): void => {
        const c = LOG[Math.floor(roll() * 3)]!, long = z - a, n = max(2, Math.round(long / 5)), bend = roll() * 6, g = new THREE.CylinderGeometry(r, r, long, 14, n, true).rotateZ(-BACK), q = g.getAttribute('position'), tint: number[] = [];
        for (let i = 0; i < q.count; i++) { const u = q.getX(i), v = q.getY(i), w = q.getZ(i), k = 1 + .05 * sin(u * .9 + bend) + .04 * sin(u * 2.3 + v + bend); q.setXYZ(i, u, v * k, w * k); const s = .8 + .2 * sin(u * .5 + bend + v) * .5 + .26 * max(-.6, v / r) + (abs(sin(u * .37 + bend)) < .06 ? -.3 : 0); tint.push(s, s, s); }
        g.setAttribute('color', new THREE.Float32BufferAttribute(tint, 3)); g.computeVertexNormals();
        put.rigid(house, c, set(g.translate((a + z) / 2, y, 0), [x, 0, d], 0, turn));
        for (const [k, e] of ends.entries()) if (e) { const s = k === 0 ? -1 : 1, cap = new THREE.CircleGeometry(r * .99, 14, 0, 2 * PI).rotateY(s * BACK), rings = new THREE.TorusGeometry(r * .55, .12, 5, 14).rotateY(BACK); put.rigid(house, RING, set(cap.translate(k === 0 ? a : z, y, 0), [x, 0, d], 0, turn)); put.rigid(house, LOG[1]!, set(rings.translate((k === 0 ? a : z) + s * .02, y, 0), [x, 0, d], 0, turn)); }
      };
      for (let k = 0; k < 6; k++) {
        const y = 1.6 + k * 3.2, out = k % 2 ? 4.6 : 1.8, back = k % 2 ? 1.8 : 4.6;
        for (const [a, z] of between(-W - out, W + out, y - 1.5, y + 1.5, [grown(ENTRY, .6), grown(PANEL, .6)])) log(a, z, y, 1.75, 0, 0, F, [a < -W, z > W]);
        log(-W - out, W + out, y, 1.75, PI, 0, -F, [true, true]);
        for (const s of [-1, 1]) log(-F - back, F + back, y + 1.6, 1.75, s * BACK, s * W, 0, [true, true]);
      }
      // The gable: upright planks, a loft window, and the beams' ends under the roof.
      const under = (x: number): number => 17.2 + (31 - abs(x)) * 43 / 31 - 1.6;
      for (let x = -W - 1.4; x < W + 1.4; x += 2.5) for (const [a, z] of x > -7.6 && x < 5 ? [[18.6, 26.7], [39.3, 99]] as const : [[18.6, 99]] as const) {
        const l = x + .08, q = x + 2.42, tl = min(z, under(l)), tr = min(z, under(q)), tone = .74 + .38 * roll(), d = 1 + .3 * roll(); if (min(tl, tr) - a < .4) continue;
        front(LOG[Math.floor(roll() * 3)]!, faces([[[l + .25, a, d], [q - .25, a, d], [q - .25, tr, d], [l + .25, tl, d]], [[l, a, d - .3], [l + .25, a, d], [l + .25, tl, d], [l, tl, d - .3]], [[q - .25, a, d], [q, a, d - .3], [q, tr, d - .3], [q - .25, tr, d]], [[l, a, 0], [l, a, d - .3], [l, tl, d - .3], [l, tl, 0]], [[q, a, d - .3], [q, a, 0], [q, tr, 0], [q, tr, d - .3]]]), (u, v) => tone * (1.04 - .5 * max(0, 1 - (under(u) - v) / 9)));
      }
      front(LOG[1]!, block(2 * W + 3, 2.2, 2.2, .5).translate(0, 19, .6)); for (const [x, y] of [[0, 57], [-13, 39.4], [13, 39.4], [-25.4, 22.2], [25.4, 22.2]] as const) { put.rigid(house, LOG[0]!, new THREE.CylinderGeometry(1.7, 1.7, 9, 14).rotateX(BACK), [x, y, F + 3], () => .8); put.rigid(house, RING, new THREE.CircleGeometry(1.68, 14), [x, y, F + 7.52]); }
      // Its windows, and its door of planks with iron over them.
      sash(front, TRIM, PANEL, 3, 2); sash(front, TRIM, LOFT, 2, 2); room(put, house, lamps[0]!, PANEL, F - .8, 6); room(put, house, lamps[2]!, LOFT, F - .8, 8, 1); room(put, house, lamps[1]!, [-17, -5, .2, 16.4], F - .8, 5, .4, [-14, 9.4, .85]);
      lampstand(put, lamps[1]!, house, [-15.4, .3, 10], 8.2);
      front(LOG[2]!, block(1.7, 17.4, 2.6, .4).translate(-18, 8.2, .6)); front(LOG[2]!, block(1.7, 17.4, 2.6, .4).translate(-4, 8.2, .6)); front(LOG[2]!, block(17.4, 1.8, 3, .4).translate(-11, 17.2, .7));
      for (let k = 0; k < 5; k++) put.rigid(door, PINE, block(2.28, 15.8, 1.1, .25), [1.2 + k * 2.38, 8, 0], () => .84 + .1 * (k * 7 % 4)); for (const y of [3.2, 12.8]) for (const z of [.75, -.75]) { put.rigid(door, IRON, plate([[0, -.8], [8, -.5], [9.6, -1.5], [11, 0], [9.6, 1.5], [8, .5], [0, .8]], .4, .1), [0, y, z]); } put.rigid(door, IRON, new THREE.TorusGeometry(1.1, .26, 7, 16), [10, 7.6, 1]);
      put.rigid(house, STONE[2]!, block(15, 2.2, 5, .7), [-11, -.9, F + 4]); put.rigid(house, STONE[0]!, block(17, 2, 4, .7), [-11, -3, F + 6.4]);
      flaps.forEach(({ bone, way }, k) => { shutter(put, bone, PINE, k < 2 ? 6.4 : 5.6, k < 2 ? 11.6 : 11.4, way === 1 ? -1 : 1, 0); const w = k < 2 ? 6.4 : 5.6, x = (way === 1 ? -1 : 1) * w / 2; for (const j of [-1, 1]) put.rigid(bone, PINE, block(w / 2 - .7, 9.4, .5, .12), [x + j * (w / 4 - .3), 0, .4], () => .82); put.rigid(bone, WARM, plate([[-1.2, -1.4], [1.2, -1.4], [0, 1.6]], .2, .02), [x, 2.6, .72], () => .5); });
      // The roof: shakes split by hand, with moss toward the eaves, and boards along its edge.
      const long = hypot(31, 43);
      put.rigid(house, SHAKE[1]!, faces([[[-31, 17.6, F + 6], [0, 60.6, F + 6], [0, 60.6, -F - 6], [-31, 17.6, -F - 6]], [[0, 60.6, F + 6], [31, 17.6, F + 6], [31, 17.6, -F - 6], [0, 60.6, -F - 6]], [[-31, 17.4, F + 6], [-31, 17.4, -F - 6], [0, 60.4, -F - 6], [0, 60.4, F + 6]], [[0, 60.4, F + 6], [0, 60.4, -F - 6], [31, 17.4, -F - 6], [31, 17.4, F + 6]]]));
      for (const way of [-1, 1] as const) for (const [c, g] of shingles(SHAKE, 2 * F + 12.6, long - 4, 3.5, 61 + way, { ragged: .7, each: 3.1, moss: .25 })) put.rigid(house, c, set(g.rotateX(-(BACK - slope)), [way * 31.4, 17.5, 0], 0, way * BACK));
      for (const way of [-1, 1] as const) for (let k = 0; k < 7; k++) put.rigid(house, SHAKE[k % 3]!, set(board(5, 8.4, 1.1, .3).rotateZ(BACK).rotateX(-(BACK - slope)), [way * 1.7, 60.2, -23.4 + k * 7.8], 0, way * BACK), [0, 0, 0], () => .9); for (let k = 0; k < 60; k++) { const v = .02 + (.08 + .1 * (k % 5)) * roll(), z = -22 + 13 * (k % 4) + 7 * roll(), big = .8 + 1.5 * roll(), way = k % 4 === 0 ? -1 : 1; put.rigid(house, MOSS[k % 2]!, new THREE.SphereGeometry(1, 7, 4).scale(big * .3, big * (.8 + .6 * roll()), big * 1.2).rotateZ(way * (BACK - slope)), [way * (31.4 - 31.4 * v), 18.2 + 43 * v, z], () => .8 + .4 * roll()); } front(LOG[2]!, ridge(64.5, 45.4, 2).translate(0, 17, 6.6), dim); front(LOG[1]!, block(16, 1.8, 1.4, .3).translate(0, 50, 6.6));
      tiles.forEach(t => put.rigid(t, SHAKE[2]!, board(5, 7, 1, .25).rotateX(-(BACK - slope)).rotateY(BACK), [0, 0, 0]));
      // The chimney goes up its side, stone on stone.
      const side = wallOf(put, house, BACK, W + 7.6, -3), rough = (w: Put, l: number, r: number, b: number, t: number, big: number): void => { for (let y = b, k = 0; y < t; y += big * .74, k++) for (let x = l - .6 - (k % 2) * big * .4; x < r; ) { const wide = min(big * (.85 + .8 * roll()), r + 1.2 - x), g = new THREE.SphereGeometry(1, 9, 5), s = roll() * 6; if (wide < big * .3) break; { const q = g.getAttribute('position'); for (let i = 0; i < q.count; i++) { const f = 1 / (abs(q.getX(i)) ** 3.4 + abs(q.getY(i)) ** 3.4 + abs(q.getZ(i)) ** 3.4) ** (1 / 3.4); q.setXYZ(i, q.getX(i) * f, q.getY(i) * f, q.getZ(i) * f); } } g.scale(wide * .49, big * .36, big * .24); const q = g.getAttribute('position'); for (let i = 0; i < q.count; i++) { const f = 1 + .1 * sin(q.getX(i) * 2.1 + s) * cos(q.getY(i) * 2.7 + s); q.setXYZ(i, q.getX(i) * f, q.getY(i) * f, q.getZ(i) * f); } g.computeVertexNormals(); const tone = .75 + .4 * roll(); w(STONE[Math.floor(roll() * 4)]!, g.translate(x + wide / 2, y + big * .4, 0), (_x, v) => tone * (.7 + .14 * (v - y))); x += wide; } };
      put.rigid(house, MORTAR, block(8, 28, 15.4, 1), [W + 4.4, 10, -3]); put.rigid(house, MORTAR, block(7, 46, 10, 1), [W + 3.6, 45, -3]);
      rough(side, -7.6, 7.6, -4, 24, 5.4); rough(side, -5, 5, 24, 66, 4.8); for (const [turn, z] of [[0, 5.4], [PI, -11.4]] as const) rough(wallOf(put, house, turn, W + 4.4, z), -3.6, 3.2, -4, 24, 5.2); for (const [turn, z] of [[0, 2.4], [PI, -8.4]] as const) rough(wallOf(put, house, turn, W + 3.6, z), -3, 2.8, 24, 66, 4.7);
      put.rigid(house, STONE[2]!, block(11, 2, 14, .6), [W + 3.6, 68.4, -3]); put.rigid(house, NIGHT, block(5, .6, 7, .1), [W + 3.6, 69.6, -3]);
      // A lantern on a hook by the door, which swings.
      put.rigid(house, IRON, rod(.4, [-20.6, 19.4, F], [-20.6, 19.4, F + 5.6])); put.rigid(swings, IRON, rod(.22, [0, 0, 0], [0, -2.4, 0])); put.rigid(swings, IRON, new THREE.ConeGeometry(2.2, 1.6, 6), [0, -2.8, 0]); put.rigid(swings, IRON, new THREE.CylinderGeometry(1.7, 1.7, .5, 6), [0, -7, 0]); put.rigid(swings, WARM, new THREE.CylinderGeometry(1.25, 1.1, 3.4, 6), [0, -5.1, 0]); for (let k = 0; k < 6; k++) put.rigid(swings, IRON, rod(.14, [1.6 * cos(k * PI / 3), -3.4, 1.6 * sin(k * PI / 3)], [1.6 * cos(k * PI / 3), -7, 1.6 * sin(k * PI / 3)]));
    },
  };
}

// ---- Saint Paul's -------------------------------------------------------------------------------------------------------

const PORTLAND = coat(0xe2d6bb, -.55, .08), SOOT = coat(0xa0937c, -.6, .04), LEAD = coat(0x7f909c, .12, .05), GILT = coat(0xe9bb46, .7, .3), OAK = cloth(0x5b3a26, .06);

/** A column with its foot and its head, `high` in all. */
const column = (r: number, high: number): THREE.BufferGeometry => r < .7 ? loft([[0, r * 1.5, r * 1.5, 0, 6], [high * .07, r * 1.4, r * 1.4, 0, 4], [high * .1, r, r], [high * .85, r * .86, r * .86], [high * .92, r * 1.5, r * 1.5, 0, 6], [high, r * 1.6, r * 1.6, 0, 6]], { round: 8, steps: 1, shade: (_a, t) => .82 + .2 * t }) : loft([[0, r * 1.5, r * 1.5, 0, 6], [high * .05, r * 1.5, r * 1.5, 0, 6], [high * .07, r * 1.2, r * 1.2], [high * .1, r, r], [high * .45, r * 1.02, r * 1.02], [high * .84, r * .84, r * .84], [high * .87, r * 1, r], [high * .93, r * 1.35, r * 1.35, 0, 3], [high * .94, r * 1.6, r * 1.6, 0, 8], [high, r * 1.6, r * 1.6, 0, 8]], { round: 10, steps: 1, fold: a => -.05 * r * (.5 + .5 * cos(a * 10)), shade: (_a, t) => .82 + .2 * t });

/** Blocks of stone, cut to one another. */
const STONES = [PORTLAND, coat(0xd3c6a9, -.55, .07), coat(0xece1c9, -.55, .08)] as const;
const ashlar = (w: Put, [left, right, low, high]: Hole, holes: readonly Hole[], seed: number): void => {
  const roll = dice(seed + 50); let row = 0;
  for (let y = low; y < high - .4; y += 2.45, row++) for (const [a, z] of between(left, right, y, min(high, y + 2.45), holes)) for (let x = a - (row % 2) * 2.4; x < z - .3; x += 4.8) { const l = max(a, x), r = min(z, x + 4.8); if (r - l < .5) continue; const h = min(2.45, high - y), tone = .8 + .24 * roll() - .16 * max(0, 1 - y / 7); w(STONES[Math.floor(roll() * 3)]!, tile(r - l - .1, h - .1, .5, .18).translate((l + r) / 2, y + h / 2, 0), () => tone); }
};

export function cathedral(p: Puppet, house: THREE.Bone): House {
  const F = 20, ENTRY: Hole = [-4.2, 4.2, 0, 12.4], AISLES: readonly Hole[] = [[-16.2, -11.4, 0, 8.6], [11.4, 16.2, 0, 8.6]];
  const doors: Flap[] = [{ bone: p.bone([4.2, .3, F + .3], house), open: 1.05, way: 1 }, { bone: p.bone([-4.2, .3, F + .3], house), open: 1.05, way: -1 }];
  const flaps: Flap[] = [{ bone: p.bone([-11.4, .3, F + 1.4], house), open: .1, way: 1 }, { bone: p.bone([11.4, .3, F + 1.4], house), open: .1, way: -1 }], lamps = [p.bone([0, 7, 10], house), p.bone([0, 20, 10], house), p.bone([0, 47, -9], house)];
  const tiles = [p.bone([9, 28, 6], house), p.bone([11, 32, -4], house), p.bone([-12, 33, 24], house)], cross = p.bone([0, 65, -9], house);
  return {
    floor: 29, hips: 9, doors, flaps, lids: [], lamps, tiles, places: placesOf(tiles), whip: cross, sill: [0, .4, F + 2], carpet: 6.4,
    hen: [cloth(0xd9dad8, .1), cloth(0x8f979d, .06), coat(0xb9a98f, -.05, .08), cloth(0x4b4a4c)], under: [17, 21, 0],
    shape: put => {
      const dim = lightUp(-2, 40, .7, 1.05), front = wallOf(put, house, 0, 0, F), stone = (color: number, g: THREE.BufferGeometry, at: Point = [0, 0, 0]): void => put.rigid(house, color, g, at, (_x, y, _z, _nx, ny) => (ny < -.6 ? .5 : ny > .6 ? .92 : .8 + .22 * min(1, max(0, (y + 2) / 44))));
      const ring = (y: number, w: number, d: number, z: number, h = 1.1, x = 0): void => { stone(PORTLAND, block(w, h, d, .25), [x, y, z]); stone(SOOT, block(w - 1, .5, d - 1, .1), [x, y - h / 2 - .2, z]); };
      const arch = (turn: number, X: number, Z: number, x: number, low: number, wide: number, high: number, lamp: boolean): void => { const w = wallOf(put, house, turn, X, Z), out: [number, number][] = [[-wide / 2, 0], [wide / 2, 0], ...Array.from({ length: 9 }, (_, k): [number, number] => [wide / 2 * cos(k / 8 * PI), high - wide / 2 + wide / 2 * sin(k / 8 * PI)])]; w(PORTLAND, plate(out.map(([u, v]) => [u * 1.36, v * 1.08 - .4]), .9, .2).translate(x, low, .2)); w(NIGHT, plate(out, .3, .02).translate(x, low, .72)); if (lamp) wallOf(put, lamps[1]!, turn, X, Z)(GLOW, plate(out.map(([u, v]) => [u * .86, v * .95 + .2]), .1, 0).translate(x, low, .9), (_u, v) => 1.3 - .5 * (v - low) / high); w(SOOT, board(.4, high * .92, .3, .05).translate(x, low + high * .47, .8)); };
      // The steps, and the long body of it.
      for (let k = 0; k < 4; k++) stone(k % 2 ? SOOT : PORTLAND, block(48 + k * 2.4, 1.3, 56 + k * 3.2, .25), [0, -1.1 - k * 1.25, -2 + k * 1.2]);
      put.rigid(house, SOOT, block(31, 26, 44, .4), [0, 12.6, -4]);
      for (const [turn, X, Z, half, n] of [[BACK, 15.6, -4, 22, 6], [-BACK, -15.6, -4, 22, 6], [PI, 0, -26, 15, 4]] as const) { const w = wallOf(put, house, turn, X, Z), many = (2 * half - 2) / n; ashlar(w, [-half, half, 0, 25], Array.from({ length: n }, (_, k): readonly Hole[] => { const x = -half + 1 + many * (k + .5); return [[x - 2, x + 2, 2, 11], [x - 1.7, x + 1.7, 15, 22.4]]; }).flat(), 3 + X); for (let x = -half + 1; x <= half + .1; x += many) { w(PORTLAND, board(1.6, 12.6, .9, .2).translate(x, 6.6, 0), dim); w(PORTLAND, board(1.5, 10.6, .8, .2).translate(x, 19.4, 0), dim); } for (let k = 0; k < n; k++) { const x = -half + 1 + many * (k + .5); arch(turn, X, Z, x, 2.6, 2.9, 7.6, true); arch(turn, X, Z, x, 15.8, 2.4, 6, false); } }
      ring(13.4, 33.6, 47, -4, 1.4); ring(25.4, 34.4, 47.8, -4, 1.5); ring(-.2, 33.4, 46.6, -4, 1);
      // A railing of little posts along the top, and the lead roof behind it.
      for (const s of [-1, 1]) { for (let z = -26; z <= 14; z += 1.9) stone(PORTLAND, new THREE.BoxGeometry(.7, 2.2, .7), [s * 16, 27.2, z]); stone(PORTLAND, block(1.6, .7, 42, .15), [s * 16, 28.6, -6]); }
      put.rigid(house, LEAD, faces([[[-15, 26, 16], [0, 31, 16], [0, 31, -26], [-15, 26, -26]], [[0, 31, 16], [15, 26, 16], [15, 26, -26], [0, 31, -26]]]));
      // The arms of the cross: a round porch to either side under its own small roof.
      for (const s of [-1, 1]) { stone(SOOT, block(9, 25, 15, .4), [s * 17, 12.6, -9]); for (let k = 0; k < 6; k++) { const a = -BACK + (k + .5) / 6 * PI; stone(PORTLAND, column(.95, 12.4), [s * (21 + 4.4 * cos(a)), 0, -9 + 6.4 * sin(a)]); } stone(PORTLAND, new THREE.CylinderGeometry(7.4, 7.4, 1.5, 28).scale(.8, 1, 1), [s * 21, 13.2, -9]); stone(LEAD, new THREE.SphereGeometry(6.6, 24, 10, 0, 2 * PI, 0, BACK).scale(.8, .5, 1), [s * 21, 13.8, -9]); stone(PORTLAND, block(1.6, 1.4, 16.4, .2), [s * 21.6, 25.4, -9]); put.rigid(house, PORTLAND, plate([[-8.2, 0], [8.2, 0], [0, 4.8]], 1.6, .2).rotateY(s * BACK), [s * 21.6, 26, -9]); ashlar(wallOf(put, house, s * BACK, s * 21.5, -9), [-7.4, 7.4, 0, 25], [[-2.2, 2.2, 15, 23]], 21); ashlar(wallOf(put, house, 0, s * 19, -1.5), [-2.4, 2.4, 0, 25], [], 22); arch(s * BACK, s * 21.5, -9, 0, 15.8, 3, 6.6, true); }
      // The west front: pairs of columns one row over the other, the gable over them, and the great door behind.
      put.rigid(house, SOOT, block(24, 25, 2, .3), [0, 12.5, F - 4.4]); front(PORTLAND, shell(-22, 22, 0, 13, [ENTRY, ...AISLES], 3).translate(0, 0, .1), dim); front(PORTLAND, shell(-22, 22, 13, 25, [], 1).translate(0, 0, .1), dim);
      room(put, house, lamps[0]!, [-4.2, 4.2, .5, 12.4], F - .4, 4, .3); for (const x of [-7.4, 7.4]) arch(0, 0, F, x, 2, 2.5, 6.6, false); for (const x of [-9, 0, 9]) arch(0, 0, F, x, 15, x === 0 ? 4.4 : 3, 7.6, true); ashlar(front, [-13, 13, 0, 25], [[-5, 5, 0, 13], [-9.4, 9.4, 1, 10], [-11.4, 11.4, 14, 23.6]], 31);
      for (const s of [-1, 1]) { for (const x of [5.6, 7.9, 10.9, 13.2]) stone(PORTLAND, column(.92, 12.6), [s * x, 0, F + 5.4]); for (const x of [2.9, 5.1, 8.6, 10.8]) stone(PORTLAND, column(.82, 10.2), [s * x, 14.6, F + 4.8]); }
      stone(PORTLAND, block(31, .8, 8, .2), [0, -.5, F + 3]); ring(13.6, 30.6, 8.4, F + 2.8, 1.8); ring(25.6, 26.6, 8, F + 2.6, 1.7); put.rigid(house, SOOT, plate([[-12, 0], [12, 0], [0, 5.6]], 6, .2), [0, 26.6, F + 2.4]); front(PORTLAND, ridge(27, 7.4, 2).translate(0, 26.4, 6)); front(PORTLAND, plate([[-6.5, 0], [-4, .4], [-2.6, 1.9], [-1, 1.5], [0, 3.6], [1.2, 1.7], [2.6, 2.2], [4, .5], [6.5, 0]], 1, .25).translate(0, 26.9, 5.6)); for (const [x, y] of [[0, 34], [-13, 27], [13, 27]] as const) stone(PORTLAND, loft([[0, .9, .9, 0, 6], [.8, .9, .9, 0, 6], [1, .6, .5], [2.6, .75, .6], [3.4, .35, .35], [4, .45, .45], [4.5, .1, .1]], { round: 10, steps: 2 }), [x, y, F + 4.4]);
      // Its two towers: a clock in one of them, and on each a bell of stone with a gilt pine cone.
      for (const s of [-1, 1]) {
        const x = s * 17.8, z = F - 1; stone(PORTLAND, block(9, 26, 9.4, .4), [x, 12.6, z - .6]); for (const [turn, X, Z] of [[0, x, z + 4.1], [s * BACK, x + s * 4.5, z - .6]] as const) ashlar(wallOf(put, house, turn, X, Z), [-4.4, 4.4, 0, 25.4], turn === 0 ? [[s > 0 ? -2.6 : -2.6, 2.6, 0, 9]] : [], 41 + s); ring(26.4, 10.4, 10.8, z - .6, 1.6, x); ring(13.6, 10.2, 10.6, z - .6, 1.7, x); for (const [dx, dz] of [[-4, 4.6], [4, 4.6], [4.8, -4.4], [4.8, 3.8]] as const) { stone(PORTLAND, column(.7, 12.6), [x + dx, 0, z - .6 + dz]); stone(PORTLAND, column(.62, 10.6), [x + dx, 14.4, z - .6 + dz]); }
        stone(PORTLAND, block(7.6, 6.4, 7.6, .5), [x, 30, z - .6]); const f = wallOf(put, house, 0, x, z + 3.2); if (s > 0) { f(TRIM, new THREE.CylinderGeometry(2.3, 2.3, .5, 26).rotateX(BACK).translate(0, 30.4, .2)); f(GILT, new THREE.TorusGeometry(2.3, .28, 7, 30).translate(0, 30.4, .4)); f(NIGHT, block(.4, 1.8, .2, .02).translate(0, 31.1, .55)); f(NIGHT, block(1.3, .4, .2, .02).translate(.55, 30.4, .55)); } else { f(NIGHT, new THREE.CylinderGeometry(1.9, 1.9, .4, 24).rotateX(BACK).translate(0, 30.4, .2)); f(PORTLAND, new THREE.TorusGeometry(2.1, .5, 7, 26).translate(0, 30.4, .3)); }
        ring(33.6, 9, 9, z - .6, 1, x); stone(SOOT, new THREE.CylinderGeometry(2.3, 2.3, 7, 18), [x, 37.4, z - .6]); for (let k = 0; k < 8; k++) stone(PORTLAND, column(.46, 7), [x + 3.3 * cos(k * PI / 4 + .39), 34, z - .6 + 3.3 * sin(k * PI / 4 + .39)]); stone(PORTLAND, new THREE.CylinderGeometry(4.3, 4.1, 1, 24), [x, 41.4, z - .6]);
        put.rigid(house, LEAD, loft([[0, 3.7, 3.7], [1.4, 3.2, 3.2], [2.8, 1.9, 1.9], [4, 1.5, 1.5], [5, 1.6, 1.6], [6.4, .8, .8], [7.6, .4, .4]], { round: 24, steps: 3, fold: a => .16 * cos(a * 8) }), [x, 41.8, z - .6]); put.rigid(house, GILT, loft([[0, .4, .4], [.5, 1, 1], [1.4, 1.05, 1.05], [2.6, .5, .5], [3.2, .06, .06]], { round: 12, steps: 3 }), [x, 49.2, z - .6]);
      }
      // The dome over the middle of it: a ring of columns, a gallery, the ribbed lead, the lantern, the ball and the cross.
      const Z = -9; stone(PORTLAND, new THREE.CylinderGeometry(13.6, 14.4, 4.4, 40), [0, 30.4, Z]); stone(SOOT, new THREE.CylinderGeometry(9.7, 9.7, 11, 36), [0, 38, Z]); for (let k = 0; k < 24; k++) { const a = k / 24 * 2 * PI; stone(PORTLAND, column(.66, 9.4), [12.1 * cos(a), 32.4, Z + 12.1 * sin(a)]); if (k % 4 === 1) stone(PORTLAND, block(2.6, 9.4, 2.4, .3).rotateY(BACK - a - .13), [11.4 * cos(a + .13), 37.1, Z + 11.4 * sin(a + .13)]); else { const b = a + .13; put.rigid(lamps[2]!, GLOW, new THREE.BoxGeometry(1.2, 5, .3).rotateY(BACK - b), [9.8 * cos(b), -10, 9.8 * sin(b)]); } }
      stone(PORTLAND, new THREE.CylinderGeometry(13.8, 13.2, 1.5, 48), [0, 42.4, Z]); for (let k = 0; k < 44; k++) { const a = k / 44 * 2 * PI; stone(PORTLAND, new THREE.BoxGeometry(.5, 1.5, .45).rotateY(-a), [13.2 * cos(a), 43.8, Z + 13.2 * sin(a)]); } stone(PORTLAND, new THREE.TorusGeometry(13.2, .4, 6, 48).rotateX(BACK), [0, 44.7, Z]); stone(PORTLAND, new THREE.CylinderGeometry(10.8, 11, 4, 40), [0, 45, Z]); for (let k = 0; k < 16; k++) { const a = k / 16 * 2 * PI; stone(NIGHT, new THREE.BoxGeometry(1.6, 1.8, .3).rotateY(BACK - a), [10.9 * cos(a), 45, Z + 10.9 * sin(a)]); }
      put.rigid(house, LEAD, loft([[0, 11.2, 11.2], [1, 10.9, 10.9], [3.4, 10.4, 10.4], [6.4, 9.1, 9.1], [9.2, 7, 7], [11.6, 4.4, 4.4], [12.8, 2.6, 2.6]], { round: 80, steps: 3, fold: a => .34 * max(0, cos(a * 16)) ** 3, shade: (a, t) => .84 + .2 * max(0, cos(a * 16)) + .12 * t }), [0, 47, Z]);
      stone(PORTLAND, new THREE.CylinderGeometry(3.6, 3.3, .9, 24), [0, 59.8, Z]); put.rigid(house, GILT, new THREE.TorusGeometry(3.3, .18, 6, 28).rotateX(BACK), [0, 60.9, Z]); stone(SOOT, new THREE.CylinderGeometry(1.4, 1.5, 4.6, 14), [0, 62.4, Z]); for (let k = 0; k < 8; k++) stone(PORTLAND, column(.32, 4.2), [2 * cos(k * PI / 4), 60.2, Z + 2 * sin(k * PI / 4)]); put.rigid(house, LEAD, loft([[0, 2.4, 2.4], [.5, 2, 2], [1.6, 1, 1], [2.4, .6, .6]], { round: 16, steps: 2 }), [0, 64.4, Z]);
      put.rigid(cross, GILT, new THREE.SphereGeometry(1.05, 16, 12), [0, 2.4, 0]); put.rigid(cross, GILT, block(.62, 4.8, .62, .14), [0, 5.4, 0]); put.rigid(cross, GILT, block(3, .62, .62, .14), [0, 6, 0]);
      // The great door's two leaves, and one to either side.
      for (const { bone, way } of doors) { put.rigid(bone, OAK, block(4.1, 11.8, .8, .15), [-way * 2.1, 6, 0]); for (let y = 0; y < 4; y++) for (const z of [.36, -.5]) { put.rigid(bone, OAK, board(2.9, 2.1, .25, .2), [-way * 2.1, 1.8 + y * 2.8, z], () => 1.3); put.rigid(bone, GILT, new THREE.SphereGeometry(.26, 8, 6), [-way * 2.1, 1.8 + y * 2.8, z + .3]); } }
      flaps.forEach(({ bone, way }) => { put.rigid(bone, OAK, block(4.7, 8.2, .7, .15), [-way * 2.4, 4.1, 0]); for (let y = 0; y < 3; y++) put.rigid(bone, OAK, board(3.4, 1.9, .25, .2), [-way * 2.4, 1.6 + y * 2.5, .34], () => 1.3); }); for (const x of [-13.8, 13.8]) front(NIGHT, shell(x - 2.4, x + 2.4, 0, 8.6, []).translate(0, 0, -2.6));
      tiles.forEach((t, k) => put.rigid(t, k < 2 ? LEAD : PORTLAND, k < 2 ? board(4, 4, .5, .15).rotateX(-1.2).rotateY(BACK) : block(2.2, 1.6, 1.8, .3), [0, 0, 0]));
    },
  };
}
export const HOUSES = [ranch, lodge, cathedral] as const;
/** The down under a house: rows of feathers round it, pointing down and out. */
export function down(put: Shapes, house: THREE.Bone, [wide, deep, back]: readonly [number, number, number], light: number, dark: number): void {
  const roll = dice(23);
  put.rigid(house, dark, new THREE.SphereGeometry(1, 28, 14).scale(wide * .86, 6.4, deep * .86), [0, -5.6, back]);
  for (let row = 0; row < 6; row++) { const many = 26 - row * 3; for (let k = 0; k < many; k++) { const a = (k + (row % 2) * .5 + .4 * roll()) / many * 2 * PI, r = 1.02 - row * .13, tilt = .34 + row * .2 + .22 * roll(); put.rigid(house, (k * 3 + row) % 5 === 0 ? dark : light, feather(5.8 + 2 * roll(), 5 + roll(), -.3, .42, 1.2, .62, 4).rotateX(PI - tilt).rotateY(BACK - a), [wide * r * cos(a), -3.2 - row * 1.35, back + deep * r * sin(a)], () => .82 + .3 * roll()); } }
}
