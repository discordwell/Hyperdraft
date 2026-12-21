import * as THREE from 'three';
import type { Build, Kit, Piece, Point } from './kit.ts';
import { coat, cream, ink, navy, pool, sides, slate, steel, white } from './kit.ts';

// The owner, 2026-12-21: "too many of the enemies are the generic monster guy".
const { sin, cos, PI } = Math;

// Bend a limb through a string of cross sections. The radius belongs to the point,
// so a knuckle or a fork stays in place even when the spans either side are unequal.
type Section = [x: number, y: number, z: number, radius: number];
function sweep(part: Piece, color: number, path: Section[], facets = 10, steps = path.length * 3) {
  const curve = new THREE.CatmullRomCurve3(path.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  const tube = new THREE.TubeGeometry(curve, steps, 1, facets);
  const positions = tube.getAttribute('position'), normals = tube.getAttribute('normal');
  for (let i = 0; i <= steps; i++) {
    const t = curve.getUtoTmapping(i / steps, 0), point = curve.getPoint(t);
    const k = t * (path.length - 1), a = Math.min(Math.floor(k), path.length - 2);
    const radius = THREE.MathUtils.lerp(path[a]![3], path[a + 1]![3], k - a);
    for (let j = 0; j <= facets; j++) {
      const n = i * (facets + 1) + j;
      positions.setXYZ(n, point.x + normals.getX(n) * radius, point.y + normals.getY(n) * radius, point.z + normals.getZ(n) * radius);
    }
  }
  tube.computeVertexNormals();
  part.shape(color, tube, 0, 0, 0);
}

const porcelain = coat(0xf5f8fa, .02, .17), graphite = 0x312441;
type Surface = (x: number, y: number) => Point;

// Score strokes into a curved surface, sharp at either end.
function score(part: Piece, surface: Surface, width: number, ...path: [number, number][]) {
  const points: Section[] = path.map(([x, y], i) => [...surface(x, y), i && i < path.length - 1 ? width : .04]);
  sweep(part, graphite, points, 6, path.length * 2);
}

function five(part: Piece, surface: Surface, size: number, last = true) {
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * size;
    score(part, surface, size * .165, [x - .3, -size * 2.4 + .4 * cos(i * 5)],
      [x, -size], [x - .15, .8], [x + .25, size * 2.1 + .45 * sin(i * 7)]);
  }
  if (last) score(part, surface, size * .22, [-size * 2.7, -size * 1.5], [-size, -.6], [size, .6], [size * 2.6, size * 1.5]);
}

// The scratch runs around a bone, with the four uprights always facing out.
function bone(kit: Kit, parent: Piece, start: Point, end: Point, width: number, groups: number) {
  const limb = kit.joint(parent);
  const length = Math.hypot(end[0] - start[0], end[1] - start[1], end[2] - start[2]);
  function fit(from: Point, to: Point) {
    const dx = to[0] - from[0], dy = to[1] - from[1], dz = to[2] - from[2];
    limb.position.set(...from);
    limb.rotation.set(Math.atan2(dz, Math.hypot(dx, dy)), 0, -Math.atan2(dx, dy), 'ZXY');
    limb.scale.y = Math.hypot(dx, dy, dz) / length;
  }
  fit(start, end);
  const radius = (y: number) => width * (1 - .31 * y / length);
  limb.shape(porcelain, new THREE.CylinderGeometry(radius(length), width, length, 18), 0, length / 2, 0);
  limb.ball(porcelain, 0, 0, 0, width);
  limb.ball(porcelain, 0, length, 0, radius(length));
  for (let i = 0; i < groups; i++) {
    five(limb, (x, y) => {
      const h = (i + .57) / (groups + .2) * length + x + .18 * y * sin(i * 4 + length);
      const a = y / width + .2 * cos(length + i);
      return [radius(h) * sin(a), h, radius(h) * cos(a)];
    }, width * .49);
  }
  return fit;
}

function chalkHand(part: Piece) {
  part.ball(porcelain, 0, 3.8, 0, 6.6, 7, 3.5, -.1);
  for (let i = -1; i < 3; i++) {
    const x = 3.7 * (i - .5), a = -.23 * (i - .5);
    const h = i === -1 ? 12 : 9 - i * 1.8;
    const tip = 6 + h;
    sweep(part, porcelain, [[x * .67, 5, 0, 2.1], [x, 7, 0, 1.8], [x - h * .41 * sin(a), tip - h * .44, .5, 2],
      [x - h * sin(a), tip, 1, 1.76]], 12);
    part.shape(white, new THREE.CylinderGeometry(1.68, 1.88, 2.6, 12).rotateX(.23), x - h * sin(a), tip, 1, a);
  }
  sweep(part, porcelain, [[4, 1, 0, 2.4], [8, 2.5, 1, 2.5], [11, 6, 2, 1.8]]);
  part.shape(white, new THREE.CylinderGeometry(1.8, 1.9, 2, 12), 11, 6, 2, -.62);
}

// The Thing in the White Room curls its spine round a scratched-on face.
// It counts with the worn ends of its fingers and draws the last stroke across the Beast.
function whiteRoom(kit: Kit) {
  const { body, joint, move } = kit;
  kit.turn(.17);
  // Nineteen fives and four. Eight on the legs, eight on the arms, the rest on the head.
  for (const s of sides) {
    const knee: Point = [-7 + s * 9, 41 + 5 * s, 9 * s + 4], x = 9 + 14 * s, z = 6 * s;
    bone(kit, body, [10, 30, 0], knee, 4.9, 1);
    bone(kit, body, knee, [x, 4, z], 3.72, 3);
    body.ball(porcelain, x - 3, 3, z + 1, 7, 3, 4.3);
    for (let i = -1; i <= 1; i++) body.ball(porcelain, x - 9 - i, 2, z + 1 + i * 3, 3, 1.85, 1.65);
  }
  const back = joint(body, 10, 30);
  sweep(back, porcelain, [[0, -6, 0, 0], [1, 0, 0, 7.6], [10, 14, -2, 4.2], [12, 33, -3, 8.2],
    [7, 48, -2, 10], [-2, 54, -1, 7], [-14, 49, 0, 4.6], [-20, 43, 3, 5]], 20, 42);
  back.ball(porcelain, 1, 0, 0, 7.6, 7.3, 7.6);
  for (let i = 0; i < 4; i++) {
    const y = 27 + i * 5;
    back.ball(0xc0d1dd, 12 - i * .5, y, 1, 7 + i * .3, 2.3, 3.6, .31);
    back.ball(porcelain, 12 - i * .5, y + .65, 1, 7 + i * .3, 2.15, 3.8, .31);
  }
  const head = joint(back, -21, 42, 7);
  head.ball(porcelain, 0, 0, 0, 15.5, 21, 13);
  const skin: Surface = (x, y) => [x, y, 13 * Math.sqrt(1 - (x / 15.5) ** 2 - (y / 21) ** 2)];
  five(head, (x, y) => skin(x - 5, y + 11), 1.85);
  five(head, (x, y) => skin(x + 4.6, y + 12), 1.68);
  five(head, (x, y) => skin(x + 11, y + 5), 1.32);
  five(head, (x, y) => skin(x + .4, y - 15), 1.31, false);
  for (const s of sides) {
    const eye: Surface = (x, y) => skin(s * 6 + x, y - 1);
    for (let i = 0; i < 4; i++) {
      score(head, eye, 1.1, [-4, 5 - i], [-2, 2 - i], [.2, -.3 - i * .3], [2, -2 - i * .4], [4, -5 - i * .5]);
      score(head, eye, 1, [-4, -6 + i], [-2, -1 - i * .4], [-.6, -1 + i], [1, 1 + i], [3, 6]);
    }
  }
  score(head, skin, 1, [-10, -6], [-7, -9], [-1, -10], [3, -9], [7, -7], [11, -6]);
  score(head, skin, .48, [-10, -8], [-6, -10], [2, -9], [6, -9], [10, -5]);
  const elbow: Point = [30, 13, 13], grip: Point = [1, 16, 21];
  const humerus = bone(kit, back, [8, 46, 4], elbow, 4.3, 2);
  const radius = bone(kit, back, elbow, grip, 3.9, 2);
  const folded = joint(back, ...grip);
  chalkHand(folded);

  folded.scale.setScalar(.84);
  const hand = joint(body);
  chalkHand(hand);
  const upper = bone(kit, body, [6, 77, -4], [-25, 37, 3], 3.9, 2);
  const lower = bone(kit, body, [-25, 37, 3], [-38, 67, 7], 3.7, 2);
  const shoulder = new THREE.Vector3();
  const powder = coat(0xfffcdf, .02, .85);
  const bars = joint(body, -31, 33, 37);
  for (const i of [-1.5, -.5, .5, 1.5]) {
    sweep(bars, powder, [[i * 6 - 2, -14 + sin(3 * i), 0, 0], [i * 6 - 1, -9, 0, .8], [i * 6, 5, 0, 1], [i * 6 + 1, 14 - cos(i), 0, .1]]);
  }
  const stroke = joint(body, -15, 48, 39);
  sweep(stroke, powder, [[0, 0, 0, 0], [-3, -4, 0, 1.3], [-20, -20, 0, 1.65], [-32, -32, 0, .1]]);
  const dust = Array.from({ length: 12 }, (_, i) => {
    const chip = joint(body);
    chip.box(powder, 0, 0, 0, .72 + i % 3 * .4, .8 + i % 4 * .27, 1, i);
    return chip;
  });
  const tip = new THREE.Vector3();
  move((time, attack, hit) => {
    const beat = time * 1.82 % 5;
    const count = sin(PI * (beat % 1)) ** 4 * (beat < 4 ? 1 : 0) * (1 - attack) * (1 - hit);
    const arc = sin(attack * PI);
    back.rotation.z = .035 * sin(time) + .135 * attack - .22 * hit;
    head.rotation.z = .42 + .15 * sin(time * 2) - .64 * attack + hit * .6;
    head.rotation.y = -.16 * count + attack * .22;
    const out: Point = [30 + 7 * attack - 9 * hit, 13 + 20 * attack, 13];
    const inHand: Point = [1 + 32 * attack + 4 * hit, 16 + 1.2 * sin(time * 2.1) + 4 * arc - 11 * attack + 18 * hit, 21];
    humerus([8, 46, 4], out);
    radius(out, inHand);
    folded.position.set(...inHand);
    folded.rotation.z = 2.26 + attack * 1.35 - 1.64 * hit;
    shoulder.set(-2, 47, -4).applyQuaternion(back.quaternion).add(back.position);
    const bend: Point = [-24 + 12 * attack + 17 * hit, 33 - 10 * arc - 9 * attack, 5 + 20 * attack];
    const cut = Math.min(1, Math.max(0, (attack - .23) / .46));
    const raise = Math.min(1, attack / .23);
    bars.scale.setScalar(raise);
    stroke.scale.setScalar(cut);
    hand.rotation.z = -.23 + .14 * count + raise * .52 + cut * .82 - 1.42 * hit;
    tip.set(-9.56, 19, 1).applyQuaternion(hand.quaternion);
    // Aim the worn tip at the end of the stroke as the palm turns.
    const wrist: Point = [
      (-42 - 2 * count + 22 * hit) * (1 - raise) + (-15 - 32 * cut - tip.x) * raise,
      (66 - 8 * count + 12 * hit) * (1 - raise) + (48 - 32 * cut - tip.y) * raise, 10 + 23 * raise + 16 * hit];
    upper([shoulder.x, shoulder.y, shoulder.z], bend);
    lower(bend, wrist);
    hand.position.set(...wrist);
    tip.add(hand.position);
    dust.forEach((chip, i) => {
      const age = (time * 1.4 + i / 12) % 1;
      chip.position.set(tip.x + age * (10 * sin(i * 3) + 27 * cut), tip.y + (29 * cut - 16) * age - 8 * age * age, tip.z + 3);
      chip.scale.setScalar((1 - age) * (1.28 + count + 1.5 * attack));
    });
  });
}

export const OLD_THINGS: Readonly<Record<string, Build>> = {
  a2_white: whiteRoom,
};
