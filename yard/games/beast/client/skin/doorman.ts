import * as THREE from 'three';
import type { Build, Kit, Piece } from './kit.ts';
import { coat, ink, pool, sides, white } from './kit.ts';

const { PI, sin, cos } = Math;
const red = coat(0xbf173b, .09, .13), wine = 0x690f32, jet = 0x17152b;
const brass = coat(0xffb837, .48, .23), gold = coat(0xffdb60, .37, .42);
const light = coat(0x77faff, .12, .85), porcelain = 0xffdec1, hair = 0xee4526;

function turn(profile: [number, number][], count = 20) {
  return new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), count);
}

// Each point carries its radius. Interpolate along the spline at the tube’s evenly spaced rings.
function taper(part: Piece, color: number, ...points: [number, number, number, number][]) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  const n = (points.length - 1) * 4;
  const tube = new THREE.TubeGeometry(curve, n, 1, 10);
  const pos = tube.getAttribute('position');
  for (let i = 0; i <= n; i++) {
    const center = curve.getPointAt(i / n);
    const t = curve.getUtoTmapping(i / n, 0) * (points.length - 1);
    const k = Math.min(points.length - 2, Math.floor(t));
    const r = THREE.MathUtils.lerp(points[k]![3], points[k + 1]![3], t - k);
    for (let j = 11 * i; j < 11 * (i + 1); j++) {
      pos.setXYZ(j, center.x + (pos.getX(j) - center.x) * r, center.y + (pos.getY(j) - center.y) * r,
        center.z + (pos.getZ(j) - center.z) * r);
    }
  }
  part.shape(color, tube, 0, 0, 0);
}

function lock(part: Piece, color: number, x: number, y: number, z: number, r: number) {
  part.ball(color, x, y, z, r, r, .38 * r);
  part.shape(color, new THREE.CylinderGeometry(.32 * r, .76 * r, 1.6 * r, 8).scale(1, 1, .36), x, y - 1.3 * r, z);
}

function face(kit: Kit, head: Piece) {
  const copper = 0xaf2630;
  head.ball(copper, 0, 4, -3, 16.4, 14, 12);
  head.shape(porcelain, turn([[0, -14.6], [5, -13.7], [10, -10], [14.5, -4], [15.4, 1],
    [15, 7], [12, 12], [0, 15]], 28).scale(1, 1, .84), 0, 0, 0);
  const eyes = kit.joint(head, 0, 2, 11.4);
  for (const side of sides) {
    head.ball(porcelain, 15 * side, -1, 0, 3.3, 4, 3);
    head.ball(0xe78770, 16 * side, -1, 2.3, 1.6, 2.2, .8);
    head.ball(hair, 13.7 * side, 7, 3, 3.6, 7, 5, side * .2);
    head.tuft(copper, 13 * side, 3, 4, 2.5, 10, PI - side * .23);
    head.ball(jet, 6 * side, 2, 11, 4.4, 5.1, 2.5, -.15 * side);
    lock(eyes, light, 6 * side, .6, 1.95, 2.35);
    taper(head, copper, [1.5 * side, 7, 12, .45], [5 * side, 8.4, 11.9, 1.35], [9 * side, 8, 9.5, .8], [11 * side, 7, 8, .1]);
    for (const [x, y, z] of [[10, -2, 10], [11.5, -1, 8.8], [12, -3, 8]] as const) head.ball(copper, x * side, y, z, .54);
    taper(head, white, [0, -4.2, 13, 1.8], [4 * side, -4.8, 13, 2.6], [10 * side, -5, 11.5, 1.6],
      [14 * side, -2.3, 11, .9], [14 * side, .5, 11, .04]);
  }
  taper(head, jet, [-9, -5.8, 9, .18], [-5, -8.1, 9.35, .65], [0, -9.6, 9.13, .97], [5, -8.4, 9.28, .74], [10, -5.6, 9, .1]);
  head.ball(0xffa282, 0, -2, 13.5, 2.55, 2.7, 3);
  taper(head, hair, [8, 12, 1, 4], [3, 13, 8, 3.4], [-6, 14, 9, 3.8], [-10, 11, 10, 2.9],
    [-7, 9.7, 12, 2], [-5, 12, 12, 1.2], [-7, 12, 12, .05]);
  const cap = kit.joint(head, 3, 15);
  cap.shape(red, turn([[0, -1], [9.8, -1], [10.8, 5.8], [10.5, 7], [9, 7.6], [0, 8]]), 0, 0, 0);
  cap.shape(wine, new THREE.CylinderGeometry(10.55, 10, 2.7, 20), 0, 1, 0);
  for (const y of [1.7, 6.5]) cap.ring(brass, 0, y, 0, 10.5, .65, PI / 2);
  cap.ball(gold, 0, 3.3, 10, 3.5, 3.5, 1.25);
  lock(cap, jet, 0, 4, 11.3, 1.35);
  kit.move((t, a, h) => {
    eyes.scale.y = 1 - .9 * Math.max(0, sin(1.7 * t - .95)) ** 110;
    cap.rotation.z = -.23 - h * .7;
    cap.position.x = 3 + 4 * h;
    cap.position.y = 15.6 + 14 * sin(h * 2.1);
  });
}

function key(part: Piece, x: number, y: number, z: number, tilt: number, size = 1) {
  function set(g: THREE.BufferGeometry) {
    part.shape(gold, g.scale(size, size, size), x, y, z, tilt);
  }
  set(new THREE.TorusGeometry(2.05, .77, 6, 12));
  set(new THREE.CylinderGeometry(.85, .85, 9, 8).translate(0, -6, 0));
  for (const at of [-7.4, -10]) set(new THREE.BoxGeometry(3.1, 1.5, 1.4).translate(1, at, 0));
}

function uniform(kit: Kit, suit: Piece) {
  const { body, joint, move } = kit;
  for (const side of sides) {
    const leg = joint(body, side * 6.85);
    leg.rotation.y = side * .38 - .21;
    leg.shape(jet, turn([[0, 5], [5.3, 5], [5.4, 9], [4.2, 21], [4.9, 35], [5.4, 41], [0, 45]]), 0, 0, 0);
    leg.cord(brass, .72, [3.9 * side, 8, 3.5], [3 * side, 21, 2.8], [3.5 * side, 36, 3.4]);
    leg.shape(jet, turn([[0, 0], [5.4, 0], [6, 1], [6, 2], [5, 3], [0, 3.2]]).scale(1, 1, 1.83), 0, 0, 4);
    leg.ball(ink, 0, 4.1, 6, 5.85, 3.9, 9.7);
    leg.ball(jet, 0, 6, 1, 5.2, 5, 6.5);
    leg.cord(brass, .6, [-4.2, 6.9, 6], [0, 8.5, 7], [4.2, 6.9, 6]);
    suit.tuft(wine, side * 9, -6, -5.5, 7, 32, PI + side * .37);
  }
  suit.shape(red, turn([[0, -6], [14, -6], [14.8, -5], [11, 4], [11.5, 9],
    [16.7, 18], [17.2, 21], [14, 24], [0, 26]], 28).scale(1, 1, .74), 0, 0, 0);
  suit.shape(wine, turn([[0, -1], [13.05, -1], [11.54, 3.5], [0, 3.5]]).scale(1, 1, .79), 0, 0, 0);
  suit.shape(brass, turn([[0, 23], [9.5, 23], [8, 25], [9.3, 29], [0, 29]]), 0, 0, 0);
  suit.ring(gold, 0, 28.9, 0, 9, .77, PI / 2);
  suit.ball(wine, 0, 28, 0, 6.5, 7, 6.5);
  for (const side of sides) {
    suit.ball(wine, side * 14, 20, 0, 6.4, 5.2, 6);
    suit.ball(brass, side * 15, 22.5, 0, 7.4, 3.5, 7, -side * .21);
    for (let i = 0; i < 5; i++) {
      suit.ball(brass, side * (15 + i * 1.45), 20.2 - i * .37, 6 - i * i * .23, 1.12, 2.5, 1);
    }
    suit.cord(wine, .85, [side * 4, 3, 8], [side * 5, 11, 8.7], [side * 8, 20, 11], [side * 6, 24, 9]);
    for (const [x, y, z] of [[4.6, 6.6, 7.9], [6, 13, 8.95], [7.6, 19.7, 11.1]] as const) {
      suit.ball(brass, x * side, y, z, 2.2, 2.2, 1.6);
      lock(suit, jet, x * side, y + .38, z + 1.56, .8);
    }
  }
  const keys = joint(suit, 12, 2, 9);
  suit.ball(brass, 11.3, 2, 6.6, 1.9, 1.9, 3.1);
  keys.ring(gold, 0, -5, 0, 5.6, 1.1);
  for (let i = -1; i <= 1; i++) key(keys, 4.2 * i, -11 + 2.3 * i * i, 1, i * .38, 1.14 - .18 * i);
  move((t, a, h) => {
    keys.rotation.set(-.15 - .16 * sin(t * 2), .62 * sin(t * 2.4), .16 + .15 * cos(t * 2.8) - .47 * a + h);
  });
}

function doorway(kit: Kit) {
  const { body, joint } = kit;
  const frame = joint(body, -48, 0, -10);
  frame.box(ink, 0, 52, 0, 42, 104, 5);
  frame.box(light, 0, 51.6, 2.5, 35, 101, 1);
  frame.box(0x2678aa, 0, 51.6, 3, 31, 98, .5);
  frame.box(0x262a54, 0, 51.6, 3.3, 28, 92, .4);
  for (const side of sides) {
    frame.box(0x34416a, 19.2 * side, 52, 2, 4.3, 104, 7);
    frame.box(brass, 19.6 * side, 52, 5.4, 1.3, 102, 1.3);
    for (const y of [4, 99]) frame.box(brass, 19.2 * side, y, 2, 5.5, 8, 8);
    for (let i = 0; i < 5; i++) {
      const x = side * (4 + (i * 7) % 9), y = 12 + i * 17 + side * 3;
      if (Math.abs(y - 71) < 14) continue;
      frame.ball(pool, x, y, 3.6, .7, 2.1, .4);
      frame.ball(light, x, y, 3.6, 1.8, .6, .45);
    }
  }
  frame.box(brass, 0, 104, 1, 45, 4, 9);
  frame.box(ink, 0, 107, 1, 35, 3, 8);
  frame.box(brass, 0, 108, 1, 26, 2.5, 8);
  frame.ball(brass, 0, 107.5, 2, 8.5, 5.6, 4.7);
  for (const side of sides) {
    frame.ball(gold, side * 19.8, 107.3, 2.1, 2.35, 3, 2.4);
    frame.box(light, side * 15.1, 52, 3.5, 2.55, 97, .5);
  }
  frame.ball(ink, 0, 107.5, 5.5, 6.9, 4.4, 2);
  for (let i = -2; i <= 2; i++) {
    frame.ball(i === 0 ? light : brass, i * 2.1, 107.8 - .21 * i * i, 7.34, .67, 2.94 - .38 * i * i, .68, -.31 * i);
  }
  for (const y of [16, 51, 88]) {
    frame.shape(brass, new THREE.CylinderGeometry(1.71, 1.71, 9, 12), -17.9, y, 7);
    for (const side of sides) frame.ball(gold, -17.9, y + side * 4.4, 7, 1.7);
  }
  frame.scale.y = .97;
  frame.box(brass, 0, 1, 1, 44, 2, 9);
  const eye = joint(frame, -2.5, 71, 3.6);
  eye.ball(pool, 0, 0, 0, 12, 12, 1.4);
  eye.ball(jet, 0, 0, 1, 9, 9.5, 1.4);
  lock(eye, light, -1, 1.8, 2.3, 4.3);
  eye.ball(white, 4, 4, 2.1, 1.8);
  const leaf = joint(frame, -17, 0, 8);
  leaf.box(0x563055, 17, 51.5, 0, 34, 100, 4);
  for (const side of sides) {
    for (const y of [26, 76]) {
      leaf.box(0x996245, 17, y, side * 2, 27, 39, 1.7);
      leaf.box(0x331c40, 17, y, side * 2.7, 24.5, 36.5, 1);
      leaf.box(0x673451, 17, y, side * 3.1, 20, 32, 1);
    }
    leaf.ball(brass, 17, 76, 3.6 * side, 10, 10, 1.2);
    lock(leaf, jet, 17, 78, 5 * side, 4.6);
    leaf.box(brass, 17, 12, 4 * side, 18, 2, 1);
  }
  leaf.box(brass, 33.7, 51.5, 0, 1, 99, 4.2);
  leaf.box(brass, 29, 52, 2.5, 6, 17, 1.5);
  leaf.ball(gold, 29, 54, 6, 3.5);
  kit.move((t, a, h) => {
    leaf.rotation.y = -.66 - 1.25 * a + .18 * h;
    frame.position.x = -48 + a * 6;
    eye.scale.y = .03 + .97 * a;
    eye.position.x = -2.1 - 1.3 * a;
  });
  return { frame, leaf };
}

function glove(part: Piece, side: number) {
  part.shape(brass, new THREE.CylinderGeometry(4.4, 5.2, 4, 14), 0, -1, 0);
  part.ball(white, 0, 1.7, 0, 5.3, 2, 4.8);
  part.ball(white, 0, 5, 0, 5.3, 5.6, 3.8);
  for (let i = -1; i <= 1; i++) {
    const high = 15.7 - 2 * i * i;
    part.cord(white, 1.73, [3.2 * i, 7.8, 0], [4.3 * i, 11, .2], [5.5 * i, high, 1.8]);
    part.ball(white, i * 5.5, high, 1.8, 1.75);
  }
  part.ball(white, 5 * side, 6.5, 2, 2.25, 4.8, 2.3, -.88 * side);
  part.ball(white, 8 * side, 9, 2, 2.1);
}

// The Doorman — “The Act 3 boss should be the Doorman” (owner, 2026-12-21). The gate comes with him.
// He checks the crack and bows. His white glove sweeps it wide on an arm that keeps unrolling. Only the cap loses its composure.
const doorman: Build = kit => {
  const { body, joint, move } = kit;
  kit.turn(.13);
  const { frame, leaf } = doorway(kit);
  const suit = joint(body, 0, 40);
  uniform(kit, suit);
  const head = joint(suit, 0, 41, 2);
  face(kit, head);

  const back = joint(suit, 15, 21);
  back.cord(red, 4.4, [0, 0, 0], [6, -6, 1], [10, -15, 3]);
  const elbow = joint(back, 10, -15, 3);
  elbow.ball(red, 0, 0, 0, 4.4);
  elbow.shape(red, new THREE.CylinderGeometry(3.85, 4.35, 15, 16), 0, 7.5, 0);
  const palm = joint(elbow, 0, 16);
  glove(palm, -1);
  suit.ball(red, -15.5, 18.4, 1.2, 4.5, 4.6, 4.6);
  const sleeve = joint(body);
  sleeve.cord(red, 4, [0, 0, 0], [-14, -5, 6], [-36, 0, 0]);
  const grip = joint(body);
  grip.ball(brass, 6.5, -.8, 1, 3.4, 5.3, 5.3);
  grip.ball(white, 4.8, -.7, 1, 2, 5.55, 5.4);
  grip.ball(white, 1, 0, 1, 5.5, 6.15, 4.3);
  for (let i = -1; i <= 1; i++) {
    grip.ball(white, -3.1 + .66 * i * i, 3.2 * i, 1.3, 4.6, 1.96, 2.6, -.08 * i);
  }
  grip.ball(white, -.8, 4.3, 3.4, 4.8, 2.3, 2.4, .08);
  const left = new THREE.Vector3(-1, 0, 0), v = new THREE.Vector3();
  move((t, a, h) => {
    body.rotation.x = body.rotation.z = 0;
    const bow = Math.max(0, sin(1.2 * t)) ** 4 * (1 - a);
    const check = Math.max(0, sin(t * 1.4 - .44)) ** 6 * (1 - a);
    suit.rotation.set(.18 * bow + .15 * a, -.15 * bow, .02 + .1 * bow + .246 * a - .19 * h);
    head.rotation.set(.07 * bow - .19 * h, -.2 - .48 * check - .17 * a, -.04 + .11 * check + .04 * cos(t * 2));
    back.rotation.z = .08 * bow + .51 * a;
    elbow.rotation.set(0, .84 + 2.04 * a, 1.32 - .18 * bow, 'YZX');
    palm.rotation.set(-.28, -.77 + 1.35 * a, -.12 - .13 * bow - .67 * a);
    sleeve.position.set(-14.5, 19.5, 1).applyQuaternion(suit.quaternion).add(suit.position);
    // Fit the sleeve to the free edge in body space. The thumb slides over the edge as the hinge passes ninety degrees.
    grip.position.set(34, 54, 3 - 8 * a).applyQuaternion(leaf.quaternion).add(leaf.position).add(frame.position);
    grip.position.y *= frame.scale.y;
    grip.position.z += 2;
    grip.rotation.z = -.25 + .24 * a;
    v.copy(grip.position).sub(sleeve.position);
    sleeve.scale.x = (v.length() - 4) / 36;
    sleeve.quaternion.setFromUnitVectors(left, v.normalize());
  });
};

export const DOORMAN_FIGURES: Readonly<Record<string, Build>> = { villain: doorman };
