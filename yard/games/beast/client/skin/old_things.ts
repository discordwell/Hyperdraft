import * as THREE from 'three';
import type { Build, Kit, Piece, Point } from './kit.ts';
import { coat, cream, navy, sides, slate, steel, white } from './kit.ts';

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
  // Its eyes are scratched on too, and while it sleeps each is one stroke, with nothing scratched over it.
  const eyes = joint(head, 0, -1), shut = joint(head, 0, -1);
  for (const s of sides) {
    const eye: Surface = (x, y) => { const [left, up, depth] = skin(s * 6 + x, y - 1); return [left, up + 1, depth]; };
    for (let i = 0; i < 4; i++) {
      score(eyes, eye, 1.1, [-4, 5 - i], [-2, 2 - i], [.2, -.3 - i * .3], [2, -2 - i * .4], [4, -5 - i * .5]);
      score(eyes, eye, 1, [-4, -6 + i], [-2, -1 - i * .4], [-.6, -1 + i], [1, 1 + i], [3, 6]);
    }
    score(shut, eye, 1.3, [-5, 1], [-2.6, -1.2], [0, -2], [2.6, -1.2], [5, 1]);
  }
  kit.lids(eyes, shut);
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
    const count = sin(PI * (beat % 1)) ** 4 * (beat < 4 ? 1 : 0) * (1 - attack) * (1 - hit) * (1 - kit.stands('cocks', time));
    const arc = sin(attack * PI);
    back.rotation.z = .035 * sin(time) + .135 * attack - .22 * hit;
    // Before a blow both its hands are up, one to a side, and it has turned from its wall.
    const up = kit.stands('cocks', time);
    head.rotation.z = .42 + .15 * sin(time * 2) * (1 - up) - .64 * attack + hit * .6 - .42 * up;
    head.rotation.y = -.16 * count + attack * .22;
    const out: Point = [30 + 7 * attack - 9 * hit + 14 * up, 13 + 20 * attack + 32 * up, 13 - 7 * up];
    const inHand: Point = [1 + 32 * attack + 4 * hit + 41 * up, 16 + 1.2 * sin(time * 2.1) + 4 * arc - 11 * attack + 18 * hit + 56 * up, 21 - 12 * up];
    humerus([8, 46, 4], out);
    radius(out, inHand);
    folded.position.set(...inHand);
    folded.rotation.z = 2.26 + attack * 1.35 - 1.64 * hit - 2.5 * up;
    shoulder.set(-2, 47, -4).applyQuaternion(back.quaternion).add(back.position);
    const bend: Point = [-24 + 12 * attack + 17 * hit - 12 * up, 33 - 10 * arc - 9 * attack + 22 * up, 5 + 20 * attack];
    const cut = Math.min(1, Math.max(0, (attack - .23) / .46));
    const raise = Math.min(1, attack / .23);
    bars.scale.setScalar(raise);
    stroke.scale.setScalar(cut);
    hand.rotation.z = -.23 + .14 * count + raise * .52 + cut * .82 - 1.42 * hit + .55 * up;
    tip.set(-9.56, 19, 1).applyQuaternion(hand.quaternion);
    // Aim the worn tip at the end of the stroke as the palm turns.
    const wrist: Point = [
      (-42 - 2 * count + 22 * hit - 6 * up) * (1 - raise) + (-15 - 32 * cut - tip.x) * raise,
      (66 - 8 * count + 12 * hit + 20 * up) * (1 - raise) + (48 - 32 * cut - tip.y) * raise, 10 + 23 * raise + 16 * hit];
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

const voidBlue = coat(0x08061b, .09, .015), dawn = coat(0xffe88f, 0, 1.22);

function keyhole(on: Piece, x: number, y: number, z: number, size: number) {
  const bevel = coat(0xfa842d, .48, .26);
  on.ball(bevel, x, y + size * 1.7, z - .51 * size, size * 3.72, size * 3.72, size);
  on.shape(bevel, new THREE.CylinderGeometry(1.56, 3.35, 7, 16).scale(size, size, size * .5), x, y - 2.87 * size, z - .46 * size);
  on.ball(dawn, x, y + size * 1.7, z, size * 3, size * 3, size);
  on.shape(dawn, new THREE.CylinderGeometry(1, 2.5, 6.4, 16).scale(size, size, size * .5),
    x, y - 2.7 * size, z);
}

// A length of shadow with both ends pinned while its middle bows.
function reach(kit: Kit, parent: Piece, start: Piece, end: Piece, width: number, bend: number) {
  const arm = kit.joint(parent);
  sweep(arm, voidBlue, [[0, 0, 0, width * 1.45], [bend * .64, 0, 9, width], [bend, 0, 16, width * .8],
    [bend * .47, 0, 23, width * .72], [0, 0, 30, width * .68]], 14);
  const axis = new THREE.Vector3(0, 0, 1), delta = new THREE.Vector3();
  kit.move(() => {
    arm.position.copy(start.position);
    delta.subVectors(end.position, start.position);
    arm.scale.z = delta.length() / 30;
    arm.quaternion.setFromUnitVectors(axis, delta.normalize());
  });
}

// The Same Thing steps out of a rectangle of light in two places at once.
// Both doors keep the same time, right down to the tilt of the head.
function sameThing(kit: Kit) {
  const { body, joint, move } = kit;
  kit.turn(.15);
  const frame = joint(body);
  const amber = coat(0xff9534, .21, .46), dusk = 0x242851;
  frame.box(amber, 0, 50, -5, 55, 96, 3);
  frame.box(coat(0xffb83f, 0, .76), 0, 50, -3.4, 48, 91, 1);
  frame.box(dawn, 0, 50, -2.8, 40, 85, 1);
  const light = joint(frame, 0, 50, -2.1);
  light.box(coat(0xfff9c7, .01, 1), 0, 0, 0, 29, 78, .8);
  move((time, attack, hit) => { light.scale.x = .78 + .21 * sin(time * 3.14) + .31 * attack - .5 * hit; });
  for (const s of sides) {
    frame.box(dusk, 28 * s, 50, 0, 8, 100, 11);
    frame.box(slate, 28 * s, 50, 5, 6, 96, 2);
    frame.box(steel, 25.5 * s, 50, 6, 1, 93, 1);
    frame.box(navy, 0, 50 + 48 * s, 0, 65, 7, 13);
    frame.box(steel, 0, 50 + 46 * s, 6.2, 59, 1.2, 1.3);
    for (const h of [10, 35, 65, 90]) {
      frame.ball(dusk, 28 * s, h, 6, 1.72, 1.72, .84);
      frame.ball(steel, 28 * s, h, 6.6, 1.1, 1.1, .66);
    }
    for (const h of [19, 81]) {
      frame.box(dusk, 31 * s, h, 3, 5, 13, 9);
      frame.box(steel, 32 * s, h, 6, 3, 7, 4);
    }
    for (const i of [0, 1, 2]) frame.box(amber, s * (22 - i * 5), 98, 6.6, 2.5, 5, 1, -.45);
  }
  frame.box(dusk, 0, 98, 7, 15, 8, 3);
  frame.box(navy, 0, 2, 6, 63, 4, 5);
  for (let i = -2; i <= 2; i++) frame.box(dawn, i * 7, 2, 8.7, 4, .75, 1);
  frame.box(steel, 0, 3.5, 8.5, 52, 1.4, 1);
  for (const s of sides) frame.box(dawn, s * 2, 98, 9, 2, 5, 1);
  frame.ball(voidBlue, 10, 5.5, 4, 14, 2.1, 6);
  const shade = joint(frame, 14, 5, 5);
  sweep(shade, voidBlue, [[0, 0, 0, 4.3], [-6, 22, 1, 3.4], [-2, 38, 2, 7], [1, 53, 4, 10],
    [-5, 61, 5, 9], [-14, 64, 7, 6], [-25, 65, 8, 4]], 20, 35);
  const step = joint(shade, -1, 38, 2);
  sweep(step, voidBlue, [[0, 0, 0, 6], [-16, -11, 2, 4.3], [-19, -18, 4, 3.9], [-17, -35, 10, 2.8]]);
  step.ball(voidBlue, -21, -36, 12, 7.6, 3.8, 5);
  for (const i of [-1, 0, 1]) step.ball(voidBlue, -26 + i, -36.5, 12 + 3 * i, 4, 2.5, 1.8);
  move((time, attack, hit) => {
    step.rotation.z = -.38 * attack - .04 * sin(time * 1.57) + .13 * hit;
    step.rotation.x = -.31 * attack;
  });
  const head = joint(shade, -30, 65, 9);
  head.ball(voidBlue, 0, 0, 0, 14, 16.6, 11);
  const slit = joint(head, -1, -1, 10.9), shut = joint(head, -1, -1, 10.9);
  keyhole(slit, 0, 0, 0, 1.4);
  kit.line(shut, dawn, [0, 0, .4], 13);
  kit.lids(slit, shut);
  const far = joint(frame, 23, 97, 4);
  far.ball(voidBlue, 0, 0, 0, 7, 6, 6);
  for (let i = -1.5; i < 2; i++) {
    const x = i * 3.7, h = i * i * 2 - 11;
    const hook = joint(far, x, 1, 1);
    move((time, attack, hit) => {
      hook.rotation.x = -.07 * (1 + sin(time * 3 + i)) - .1 * attack;
      hook.rotation.z = .035 * sin(time * 3 + i) + .04 * i * hit;
    });
    sweep(hook, voidBlue, [[0, 0, 0, 2.1], [0, 4, 4, 2.1], [0, 2, 7, 2], [0, -6, 8, 1.8], [-1, h - 1, 7, 1.4], [-1, h - 2.4, 7, 0]]);
  }
  const palm = joint(frame, -31, 38, 10);
  palm.ball(voidBlue, 0, 3, 0, 6.7, 8, 4);
  const spy = joint(palm, 0, 3, 3.9), shutToo = joint(palm, 0, 3, 3.9);
  keyhole(spy, 0, 0, 0, .66);
  kit.line(shutToo, dawn, [0, 0, .2], 6.5);
  kit.lids(spy, shutToo);
  for (let i = -1.5; i < 2; i++) {
    const x = i * 3.5, h = 21 - i * i * 2;
    const finger = joint(palm, x, 7, 0);
    sweep(finger, voidBlue, [[0, -2, 0, 1.95], [x * .12, 4, 0, 1.89], [x * .28, h - 9, 1, 1.55],
      [x * .22, h - 6, 3, 1.18], [x * .18, h - 5, 3.7, 0]]);
    move((time, attack, hit) => {
      finger.rotation.z = -.1 * i + .08 * sin(3 * time + i) - .24 * i * attack;
      finger.rotation.x = .23 + .2 * sin(3 * time + i) - .51 * attack + .8 * hit;
    });
  }
  sweep(palm, voidBlue, [[-4, 0, 0, 2.7], [-9, 4, 0, 2.4], [-11, 9, 2, 1.65], [-11, 10, 3, 0]]);
  const front = joint(frame), rear = joint(frame);
  move((time, attack, hit) => {
    const peek = Math.tanh(5 * sin(time * 1.57));
    frame.rotation.z = -.08 * attack + .06 * hit * sin(30 * time);
    frame.position.x = 8 * attack;
    shade.scale.y = 1 + .09 * attack - .16 * hit;
    head.rotation.z = .36 + .49 * peek * (1 - attack) - 2.24 * attack + .45 * hit;
    head.rotation.y = -.17 * sin(time * 1.57) + .26 * attack;
    shade.rotation.z = .06 * peek + .29 * attack - .47 * hit;
    // Before a blow its near hand is off the frame, up and open.
    const up = kit.stands('cocks', time);
    palm.position.set(-30 - 6 * attack + 36 * hit - 14 * up, 41 + 3 * peek * (1 - up) - 13 * attack + 23 * hit + 34 * up, 12 + 16 * attack + 6 * up);
    palm.rotation.z = 2.72 + .17 * sin(2 * time) - 1.44 * Math.min(1, attack * 1.42) - 1.5 * hit - 2.4 * up;
    palm.scale.setScalar(1.03 + .32 * attack + .3 * up);
    front.position.set(-5, 54, 6).multiply(shade.scale).applyQuaternion(shade.quaternion).add(shade.position);
    rear.position.set(1, 54, 5).multiply(shade.scale).applyQuaternion(shade.quaternion).add(shade.position);
  });
  reach(kit, frame, front, palm, 4.3, 6);
  reach(kit, frame, rear, far, 3.7, 6);
}

const bark = 0x566478, ash = 0xb5c5c7, sapwood = 0xe5e2cf, hollow = 0x2d3044;

// A hand grows out of each bough, with one more fork in the longest root.
function roots(palm: Piece, color: number, side: number) {
  palm.ball(color, 0, -3, 0, 4.6, 6.5, 3.5);
  for (let i = -1; i <= 1; i++) {
    const x = i * 3.2, h = -19 + 2 * i * i + i;
    sweep(palm, color, [[x * .62, -5, 0, 1.84], [x, -9, 1, 1.6], [x * 1.43, h + 3, 0, 1.24], [x * 1.73 + 1, h, 2, .85], [x * 1.92 + 2, h, 3, 0]], 8);
  }
  sweep(palm, color, [[side * 3, -2, 0, 2], [side * 6, -5, 1, 1.7], [side * 7, -9, 2, 1.22], [side * 6, -10, 3, 0]], 8);
  sweep(palm, color, [[0, -14, .4, 1.1], [-1.8, -16, .5, .76], [-3, -19, 2, 0]], 7);
}

// The Thing in the Old Wing is a weeping tree whose branches end in hands.
// Three lift to reach for the Beast while the others take its weight.
function oldWing(kit: Kit) {
  kit.turn(.12);
  const { body, joint, move } = kit;
  const trunk = joint(body);
  sweep(trunk, bark, [[6, 1, 0, 0], [7, 4, 0, 11], [7, 18, 0, 8], [16, 46, 0, 11], [13, 71, 0, 15], [3, 85, 1, 15], [-12, 88, 2, 10], [-24, 77, 4, 8]], 20, 40);
  for (let i = -2; i <= 2; i++) {
    const x = 8 * i;
    sweep(trunk, i % 2 ? bark : ash, [[16 + x * .32, 48, -1, 3], [10 + x * .35, 22, 3, 4], [6 + x * .63, 7, 7, 6],
      [7 + x, 2, 9, 3], [6 + x * 1.1, 1, 14, 1.5], [4 + x * 1.35, 1, 16, 0]]);
  }
  sweep(trunk, ash, [[13, 53, 3, 7], [9, 68, 9, 8], [-1, 80, 9, 8], [-16, 83, 6, 7], [-22, 77, 7, 5]], 14, 25);
  // The snapped crown still grows.
  sweep(trunk, bark, [[3, 82, 0, 12], [14, 91, -1, 7], [18, 103, -1, 5], [16, 110, 0, 4], [16.2, 111, 0, 0]], 14);
  sweep(trunk, ash, [[8, 86, 3, 6], [15, 96, 3, 3], [29, 100, 2, 2], [34, 109, 1, 0]]);
  sweep(trunk, bark, [[16, 94, -1, 3], [4, 103, 0, 2.2], [1, 114, 1, 0]]);
  sweep(trunk, bark, [[8, 101, 0, 1.7], [-3, 104, 1, 1.4], [-10, 111, 2, 0]]);
  sweep(trunk, bark, [[23, 98, 2, 1.8], [26, 108, 2, 0]]);
  for (const [x, y, a] of [[30, 107, .24], [36, 107, -1.1], [-7, 109, -.32], [3, 113, -.6]] as const) {
    trunk.tuft(0x52cb8e, x, y, 2, 3.2, 11, a);
  }
  // Old bark peels off in long ribbons. The pale ribs twist into the roots.
  for (let i = -1; i <= 1; i++) {
    const w = i * 4;
    sweep(trunk, i ? 0x91a4a7 : ash, [[6 + w, 6, 8, 1.5], [8 + w, 18, 8, 2.6], [14 + w, 35 + i * 3, 8, 2.1],
      [16 + w, 49, 10, 3.1], [16 + w, 63, 12, 2.45], [11 + w, 77, 14, 2.9], [w, 85, 15, 1.8], [-11 + w, 89, 10, 0]], 9, 32);
    sweep(trunk, hollow, [[12 + w, 30 + 6 * i, 10, 0], [17 + w, 43, 12, .66], [15 + w, 49 + 3 * i, 12.6, .54], [18 + w, 55 + i * 2, 12, .56], [16 + w, 60, 13, 0]], 6);
  }
  sweep(trunk, hollow, [[-7, 93, 13, 0], [-4, 89, 15, .8], [-6, 85, 15, .7], [-2, 83, 16, .5], [1, 76, 16, 0]], 7);
  sweep(trunk, hollow, [[10, 89, 14, 0], [8, 82, 16, .76], [12, 78, 16, .62], [10, 69, 15, 0]], 7);
  sweep(trunk, hollow, [[12, 75, 16, 0], [6, 81, 17, .85], [4, 78, 17, 0]], 7);
  const fern = 0x25977c;
  for (const [x, y, z, size] of [[-7, 93, 6, 6], [20, 86, 4, 8], [26, 78, 6, 5], [21, 50, 4, 4], [1, 16, 4, 4]] as const) {
    trunk.ball(fern, x, y, z, size, 3, 5);
    trunk.tuft(0x68c779, x + 1, y + 2, z + 1, 2.3, 9, -.4);
    trunk.tuft(fern, x + 4, y + 1, z, 2, 8, -.97);
  }
  const cap = coat(0xf64c36, .07, .12);
  function fungus(x: number, y: number, z: number, r: number, tilt: number) {
    const shelf = joint(trunk, x, y, z);
    move((time, attack, hit) => { shelf.rotation.z = tilt + .045 * sin(time * 2 + x) + .17 * attack - .29 * hit; });
    sweep(shelf, cream, [[0, -r * 1.26, -4, r * .31], [0, -r * .76, -1, r * .24], [0, -r * .05, 0, r * .29]]);
    shelf.ball(fern, 0, -r * 1.18, -4, r * .78, r * .52, r * .7);
    shelf.ball(cream, 0, 0, 0, r * .94, r * .18, r * .83);
    shelf.ball(cap, 0, r * .27, 0, r, r * .58, r * .85);
    for (const k of [-1, 0, 1]) shelf.ball(0xffe2ad, r * k * .45, r * (.69 - .16 * k * k), r * .55, r * .165, r * .145, r * .15);
  }
  fungus(-11, 104, 10, 6, .31);
  fungus(-2, 99, 13, 4.4, -.09);
  fungus(26, 96, 9, 8.3, -.43);
  fungus(30, 84, 9, 5.5, -.65);
  fungus(11, 12, 14, 4.5, -.37);
  sweep(trunk, 0x9faeae, [[-17, 93, 5, 0], [-9, 94, 7, 2.4], [1, 93, 9, 2.9], [9, 88, 13, 2], [17, 78, 12, 2.4], [23, 68, 7, 0]], 10);
  sweep(trunk, fern, [[-11, 96, 7, 0], [-7, 96, 7, 2.7], [-1, 94, 9, 2.2], [6, 91, 12, 0]]);
  for (const i of [-1, 0, 1]) trunk.tuft(0x6db66f, 5 + 3 * i, 93, 12, 1.9, 6 + i * 2, -.28 - i * .6);
  const head = joint(trunk, -23, 72, 12);
  head.ball(hollow, 0, 2, -5, 13.9, 14.3, 11);
  head.ball(sapwood, 0, 0, 0, 12.5, 13, 11.7);
  const face: Surface = (x, y) => [x, y, 11.7 * Math.sqrt(1 - (x / 12.5) ** 2 - (y / 13) ** 2)];
  score(head, face, .35, [-2, 12], [.6, 8], [-1, 7], [1, 5], [.5, 3]);
  score(head, face, .29, [-1, 7], [-4, 6], [-5.2, 3]);
  score(head, face, .27, [8, -8], [7.5, -6], [9, -4], [8.7, -3], [11, 1]);
  score(head, face, .32, [-9, -7], [-7, -6], [-6, -3]);
  head.ball(fern, -4, 11, 3, 5, 2.6, 4, .23);
  head.tuft(0x59ccb0, -2, 14, 5, 2.2, 8, -.34);
  head.tuft(fern, -6, 13, 4, 2.6, 8, .9);
  for (const s of sides) {
    const eye = joint(head, 4.7 * s, -2, 10.7);
    eye.ball(0x160f26, 0, 0, 0, 2.64, 3.36, 1.56, s * .16);
    eye.ball(white, -.66, .9, 1.4, .55);
    move((time, attack, hit) => { eye.scale.y = (1 - .92 * hit) * (1 - .92 * Math.max(0, sin(time * 1.29)) ** 260); });
  }
  move((time, attack, hit) => {
    trunk.rotation.z = .017 * sin(time * 1.41) + .005 * attack - .1 * hit;
    trunk.position.x = 5 * attack;
    trunk.scale.y = 1 - .1 * hit;
    head.rotation.z = .22 + .11 * sin(1.25 * time) - .51 * attack + .46 * hit;
    head.rotation.y = -.18 + .14 * sin(time * 1.36) + attack * .29;
    head.position.y = 72 + sin(time * 1.83) + 7 * attack - 4 * hit;
  });

  // Shoulder, elbow and wrist at rest. The front rank has a second pair of angles for the grab.
  type Branch = [x: number, y: number, z: number, elbow: number, elbowY: number, wrist: number, wristY: number, swing?: number, grab?: number];
  const boughs: Branch[] = [
    [-9, 86, -3, -43, 61, -44, 21],
    [-2, 72, 7, -30, 47, -30, 22, -.93, -2.03],
    [1, 78, -6, -14, 43, -18, 20],
    [4, 76, 10, -5, 53, -4, 29, -.36, -1.16],
    [18, 70, -4, 31, 45, 31, 20],
    [18, 66, 8, 21, 41, 21, 27, -.4, -.79],
    [12, 82, 0, 45, 58, 46, 23],
  ];
  boughs.forEach(([x, y, z, ex, ey, wx, wy, swing, grab], i) => {
    const side = i < 4 ? -1 : 1, color = swing ? ash : 0x81939b;
    const length = Math.hypot(ex - x, ey - y), fore = Math.hypot(wx - ex, wy - ey);
    const upper = joint(trunk, x, y, z), lower = joint(upper, 0, -length, 0);
    const palm = joint(lower, 0, -fore, 0);
    const curve = side * (i === 0 || i === 6 ? 8 : 3.7);
    sweep(upper, color, [[0, 0, 0, 6], [curve * .65, -length * .26, 0, 4.2], [curve, -length * .51, 0, 3.6], [0, -length, 0, 3.4]], 12);
    upper.ball(color, 0, 0, 0, 6.4);
    sweep(upper, swing ? 0x8596a3 : 0x545875, [[curve * .56, -length * .16, 4, .2], [curve + .3, -length * .45, 3.6, .8],
      [curve - side * 1.8, -length * .64, 3.4, .54], [curve * .29, -length * .85, 3.12, .08]], 7);
    sweep(lower, ash, [[side, -1, 1, 2.7], [side * 1.3, 3, 1, 1.46], [side * 4, 6, 0, 0]], 9);
    for (const k of [-1, 1]) {
      sweep(lower, hollow, [[k * 2, -fore * .23, 1.9, 0], [-side * 1.8, -fore * .31, 2.86, .42],
        [-side * 1.65 - k, -fore * .48, 2.52, .31], [-side * 1.36, -fore * .61, 2.59, 0]], 7);
    }
    lower.ball(color, 0, 0, 0, 3.9, 4, 4);
    sweep(lower, color, [[0, 0, 0, 3.6], [-side * 1.8, -fore * .41, 0, 2.8], [-side * 1.4, -fore * .73, 0, 2.34], [0, -fore, 0, 2.7]], 12);
    roots(palm, swing ? 0xd7d8cd : 0x99adb2, -side);
    for (const k of [-1, 1]) sweep(palm, color, [[k * 1.6, 1, 1, 1], [k * 2, -2, 2.6, 1.34], [k * 2.6, -6, 2, .25]], 7);
    if (swing) {
      lower.tuft(0x78da84, side * 4, 4, 2, 1.9, 7, -side * .9);
      lower.tuft(0x2eaf8e, side * 3, 3, 4, 1.5, 5, side * .12);
      lower.ball(fern, side * 2, 1, 2, 2.35, 1.67, 2);
    }
    const from = Math.atan2(ex - x, y - ey), to = Math.atan2(wx - ex, ey - wy);
    const pose = new THREE.Euler(), turn = new THREE.Quaternion();
    move((time, attack, hit) => {
      const grabNow = swing ? Math.min(1, attack * (1.62 - .072 * i)) : 0;
      // Before a grab every bough is up and out to its side, its hand open.
      const up = kit.stands('cocks', time);
      const rustle = sin(1.84 * time + i * 1.32) * (1 - .6 * up);
      const theta = from + ((swing ?? from) - from) * grabNow + side * .4 * up;
      const phi = to + ((grab ?? to) - to) * grabNow + (swing ? -side * 1.55 * hit : 0) + side * (2.25 - .1 * i * side) * up;
      upper.rotation.set(-(i === 1 ? 1.05 : .68) * grabNow, 0, theta + .038 * rustle + side * hit * .17, 'ZXY');
      lower.quaternion.setFromEuler(pose.set(-(i === 1 ? 1.1 : .67) * grabNow, 0, phi + .045 * rustle - side * .65 * hit, 'ZXY'));
      // Set each angle in trunk space, then undo its parent so the fingers can still hang vertically.
      palm.quaternion.copy(lower.quaternion).invert();
      lower.quaternion.premultiply(turn.copy(upper.quaternion).invert());
      palm.quaternion.multiply(turn.setFromEuler(pose.set(.15 * rustle, 0, -.25 * rustle - (2.08 - i * .26) * grabNow - (swing ? side * 2.4 : side) * hit + side * 2.7 * up)));
      palm.scale.setScalar(1 + .24 * grabNow);
    });
  });
}

const fleece = 0xe6c5de, felt = 0xac83bf, piping = 0x603969;
const rose = 0xde7496, peach = 0xffb599, wine = 0x6b2f5a, silence = coat(0x09061b, 0, .02);

// A flared ear trumpet. The bell widens at the top and folds back into a smaller ear.
function trumpet(ear: Piece, s: number) {
  function shell(color: number, ...profile: [number, number][]) {
    const horn = new THREE.LatheGeometry(profile.map(([r, z]) => new THREE.Vector2(r, z)), 36).rotateX(PI / 2);
    const p = horn.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      p.setXYZ(i, p.getX(i) * (.92 + y * .009) + s * y * .19, y * 1.35, p.getZ(i));
    }
    horn.computeVertexNormals();
    ear.shape(color, horn, s * 5, 30, 0);
  }
  shell(felt, [0, -20], [9, -18], [17, -13], [23, -5], [26, 2], [26, 7], [25, 11]);
  shell(fleece, [25, 11], [23, 14], [20, 15], [17, 14], [15, 11]);
  shell(rose, [15, 11], [14, 9], [13, 6], [11, 3], [9, 0]);
  shell(wine, [9, 0], [6, -3], [0, -6]);
  ear.ball(silence, 4 * s, 24, 2, 7, 9, 3);
  ear.ball(wine, 4 * s, 24, 3.9, 4.5, 6, 1.8);
  sweep(ear, peach, [[0, 12, 9, 5], [10 * s, 25, 9, 4.5], [17 * s, 43, 10, 4.6], [9 * s, 49, 9, 4.1],
    [0, 43, 10, 3], [0, 36, 9, 2.7], [5 * s, 35, 9, 2.26], [7 * s, 39, 8, .3]], 14, 55);
  ear.ball(fleece, -4 * s, 17, 12, 6.8, 10, 6, -s * .42);
  ear.ball(rose, 0, 26, 10, 4, 6, 4, s * .6);
  for (let i = -4; i <= 4; i++) {
    const a = i * .19 + .38;
    const x = (r: number) => s * (5 + r * (sin(a) * (.92 + .009 * r * cos(a)) + .19 * cos(a)));
    ear.cord(cream, .65, [x(24.6), 30 + 33.2 * cos(a), 11.4], [x(21), 30 + 28.35 * cos(a), 15.15], [x(19), 30 + 25.65 * cos(a), 15]);
  }
}

// The Quiet Thing, all velvet ears and a sewn-up mouth. It cups its ears,
// opens once to swallow the noise and folds down under a blow.
function quietThing(kit: Kit) {
  kit.turn(.16);
  const { body, joint, move } = kit;
  const bundle = joint(body);
  let gape = 0;
  // Before a blow its seam has parted half way.
  move((time, attack) => { gape = Math.max(THREE.MathUtils.smoothstep(attack, .13, .83), .6 * kit.stands('looms', time)); });
  bundle.ball(piping, 0, 10, 0, 40, 11, 28);
  bundle.ball(felt, 0, 17, 1, 43, 16, 32, -.05);
  bundle.ball(0xab86bf, 0, 35, 1, 40, 32, 29.3);
  bundle.ball(0xc8a2d0, 0, 38, 3, 40, 31, 30);
  // The lower folds of the velvet drag on the floor.
  sweep(bundle, 0x865294, [[-37, 16, 5, 4], [-31, 12, 19, 10], [-14, 11, 25, 9], [7, 11, 25, 8.5], [27, 15, 21, 9], [37, 19, 10, 5]], 16, 32);
  sweep(bundle, felt, [[-39, 19, 5, 1], [-31, 17, 20, 8], [-9, 16, 27, 7.6], [12, 17, 26, 8.9], [32, 22, 17, 10], [39, 24, 7, 2]], 16, 32);
  sweep(bundle, fleece, [[7, 2, 26, 0], [13, 7, 33, 1], [20, 12, 33.2, 1.1], [27, 18, 29, .9], [34, 19, 22, 0]], 8, 33);
  for (let i = -2; i <= 2; i++) {
    const x = 19 + 3.3 * i, y = 11.5 + 2.24 * i, z = 34 - .76 * i - .31 * i * i;
    bundle.cord(cream, .68, [x - 2, y + 2, z], [x, y, z + .54], [x + 2, y - 2, z - .44]);
  }
  for (const s of sides) {
    const ear = joint(bundle, 13 * s, 51, -2);
    trumpet(ear, s);
    const small = s < 0;
    const arm = joint(bundle, 27 * s, 24, 4);
    arm.ball(piping, 3 * s, 0, 0, 11, 10, 11);
    arm.ball(felt, 8 * s, 3, 5, 12, 11, 12);
    arm.ball(piping, 11 * s, 6, 10, 10, 9, 9);
    const hand = joint(arm, 13 * s, 10, 16);
    hand.ball(fleece, 0, 2, 0, 9, 10, 6);
    hand.ball(0xeaa1b5, 0, 1, 4.6, 5.6, 5.8, 2);
    hand.ball(rose, 0, 1, 5.3, 4.2, 4.1, 1.6);
    for (const i of [-1, 0, 1]) {
      hand.ball(fleece, i * 5, 10 - i * i * 2, 0, 3.5, 7, 4, -i * .34);
      hand.ball(0xeaa1b5, i * 5.4, 12 - i * i * 2, 3.2, 1.87, 2.65, 1.1, -i * .34);
    }
    hand.ball(fleece, -8 * s, 4, 3, 4.2, 6.3, 4, s * .69);
    move((time, attack, hit) => {
      const tilt = sin(time * 1.78 + s);
      ear.rotation.set(.03 + .18 * tilt, -.18 + .24 * tilt, -s * ((small ? .8 : -.12) + .13 * tilt + (small ? -.6 : .45) * gape + .26 * hit));
      arm.position.y = 26 + 4 * sin(2 * time + s) + 4 * gape + 29 * hit;
      arm.position.x = s * (30 + 1.5 * gape - 5 * hit);
      hand.rotation.z = s * (.33 - .96 * gape + .58 * hit);
      hand.rotation.y = -s * (.38 + .27 * tilt - .33 * gape);
      ear.scale.setScalar((small ? .77 : 1.12) * (1 - .21 * hit));
      arm.rotation.z = -s * (.23 + .28 * sin(time * 2.4 + s) - .06 * gape + .14 * hit);
    });
  }
  // Stitches drawn in halves part along the seam. Successively darker folds lead into the throat.
  const lip = joint(bundle, 0, 33, 0);
  const throat = joint(lip);
  const seam = joint(lip);
  for (const s of [-1, 0, 1]) {
    const y = 3.7 * s;
    sweep(seam, s === 0 ? silence : 0x80527e,
      [[-33, y - 9, 19, 0], [-28, y - 6, 24, 3.4], [-15, y + 1, 32, 3.7], [0, y + 4, 35, 4], [15, y + 1, 32, 3.7], [28, y - 6, 24, 3.4], [33, y - 9, 19, 0]], 14, 32);
  }
  function fold(color: number, ...rows: [number, number][]) {
    const shape = new THREE.LatheGeometry(rows.map(([r, z]) => new THREE.Vector2(r, z)), 48).rotateX(PI / 2);
    const p = shape.getAttribute('position');
    for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) - .014 * p.getX(i) ** 2);
    shape.computeVertexNormals();
    throat.shape(color, shape, 0, 0, 0);
  }
  fold(piping, [37, 24], [36, 35], [33, 39], [30, 40], [28, 38]);
  fold(wine, [28, 38], [26, 37], [25, 38], [24, 37]);
  fold(0x301e43, [24, 37], [21, 35], [20, 36], [19, 36], [18, 35]);
  fold(0x271635, [18, 35], [16, 35.5], [14, 34.3]);
  fold(silence, [14, 34.3], [10, 34], [0, 34]);
  const sound = coat(0x63cbd1, 0, .25);
  for (let i = 0; i < 3; i++) {
    const echo = joint(throat);
    const curl: Section[] = [];
    for (let k = 0; k <= 14; k++) {
      const angle = k * .37, r = 13 - k * .38;
      curl.push([r * sin(angle), r * cos(angle), 0, 1.5 * sin(k * PI / 14)]);
    }
    sweep(echo, sound, curl, 8, 32);
    move((time, attack) => {
      const pulse = (time * .83 + attack * .5 + i / 3) % 1;
      echo.rotation.z = time * 3 - pulse * 4.4;
      echo.position.z = 35.4;
      echo.scale.setScalar(gape * (1 - pulse));
    });
  }
  for (const s of sides) {
    const edge = joint(lip);
    const arc: Section[] = [];
    for (let i = 0; i <= 14; i++) {
      const x = 32 * cos(i * PI / 14), y = sin(i * PI / 14);
      arc.push([x, s * 20 * y, 36 - .014 * x * x, 3.9 + y]);
    }
    sweep(edge, 0x835188, arc, 12, 36);
    edge.ball(piping, s * 31, 0, 22, 5.8, 6, 5);
    move(() => {
      edge.position.y = s * 1.65;
      edge.position.z = -19 + 20 * Math.min(1, gape * 6);
      edge.scale.y = .28 + .78 * gape;
    });
  }
  for (let i = -3; i <= 3; i++) {
    const x = i * 7.7, y = Math.sqrt(1 - (x / 32) ** 2);
    for (const s of sides) {
      const thread = joint(lip, x, 0, 39 - .014 * x * x);
      thread.ball(0x472245, 0, 0, -.6, 2.35, 2.35, 2.2);
      thread.ball(cream, 0, 0, 1.25, 1.19);
      for (const sign of sides) {
        thread.cord(cream, 1.06, [0, 0, 1.25], [1.4 * sign, -2 * s, 2], [3.88 * sign, -5.46 * s, 1.9 - x * sign * .1]);
      }
      move(() => {
        thread.position.y = (4 - i * i * .81) * (1 - gape) + s * (4.68 + (21 * y - 1.44) * gape);
        thread.position.z = 38.3 - .014 * x * x + 3.2 * Math.min(1, gape * 5);
        thread.rotation.z = -s * i * .18 * gape;
        thread.scale.y = 1 - .18 * gape;
      });
    }
  }
  move((time, attack, hit) => {
    throat.scale.y = .26 + .55 * gape;
    throat.position.z = -20 + 22 * Math.min(1, gape * 6);
    seam.position.z = -9 * Math.min(1, Math.max(0, gape - .08) * 8);
    lip.scale.set(1 + .03 * gape, 1 + .13 * gape, 1);
    lip.position.y = 33 + 2 * gape;
    bundle.scale.y = 1 + .025 * sin(time * 2) - hit * .32;
    bundle.rotation.z = .052 * sin(time * 2.14) + .052 * gape;
    bundle.rotation.y = -.14 * gape;
    bundle.scale.x = 1 - .025 * sin(time * 2) + .025 * hit - .04 * gape;
  });
}

export const OLD_THINGS: Readonly<Record<string, Build>> = {
  a2_white: whiteRoom,
  a2_quiet: quietThing,
  old_wing: oldWing,
  twin: sameThing,
};
