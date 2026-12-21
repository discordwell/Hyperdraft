import * as THREE from 'three';
import type { Build, Kit, Piece } from './kit.ts';
import { coat, ink, pool, sides, white } from './kit.ts';

const { PI, sin, cos } = Math;
const red = coat(0xbf173b, .09, .13), wine = 0x690f32, jet = 0x17152b;
const brass = coat(0xffb837, .48, .23), gold = coat(0xffdb60, .37, .42);
const light = coat(0x77faff, .12, .85), porcelain = coat(0xffe6d3, .06, .19), hair = 0xee4526;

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
  head.ball(copper, 0, 5, -3, 15.4, 13, 12);
  head.shape(porcelain, turn([[0, -15], [4, -14.6], [7.3, -12.6], [12.2, -7.6], [14.2, -.8],
    [14.5, 5], [13.2, 10], [9, 13], [0, 15]], 32).scale(1, 1, .88), 0, 0, 0);
  const eyes = kit.joint(head, 0, 2.1, 0);
  for (const side of sides) {
    head.ball(porcelain, 14.2 * side, -.6, 0, 2.9, 3.8, 2.5);
    head.ball(0xe78770, 15 * side, -.6, 1.9, 1.4, 2.2, .8);
    taper(head, copper, [8 * side, 12, 4, 4], [12.6 * side, 8.5, 5, 3.5],
      [13.2 * side, 4, 4, 2.6], [13.4 * side, -.5, 3.7, .06]);
    taper(head, hair, [7 * side, 12, 5, 3.1], [11.4 * side, 10, 7, 3.2],
      [14 * side, 6.3, 5, 2.3], [15 * side, 4.4, 1, .75], [14 * side, 4, -2, .07]);
    for (const outline of [true, false]) {
      const lens = new THREE.SphereGeometry(1, 20, 10), points = lens.getAttribute('position');
      for (let i = 0; i < points.count; i++) {
        const x = points.getX(i), y = points.getY(i);
        points.setY(i, y * (1 - .36 * x * x) + .14 * x * side);
      }
      lens.computeVertexNormals();
      lens.scale(outline ? 4.55 : 3.77, outline ? 3.12 : 2.25, outline ? 1.17 : 1.04).rotateY(.4 * side);
      eyes.shape(outline ? jet : light, lens, (outline ? 6 : 6.15) * side, outline ? 0 : -.14, outline ? 11.37 : 11.82);
    }
    taper(head, copper, [1.9 * side, 6.65, 12.45, .35], [5.4 * side, 7.55, 11.8, 1.04],
      [8.9 * side, 7.4, 9.8, .7], [11 * side, 6.5, 8, .06]);
    for (const [x, y, z] of [[7, -2, 10.6], [9.3, -1.56, 9.2], [8.6, -3.45, 9.1]] as const) head.ball(copper, x * side, y, z, .64);
  }
  taper(head, jet, [-10.45, -4, 7.3, .08], [-10, -5.05, 7.4, .48], [-8, -6.6, 8.66, .5],
    [-4.5, -7.7, 10.15, .52], [0, -8, 10.64, .55], [4.5, -7.7, 10.15, .52],
    [8, -6.6, 8.66, .5], [10, -5.05, 7.4, .48], [10.45, -4, 7.3, .08]);
  head.shape(0xffc6ac, turn([[0, -4.3], [1.3, -4.05], [1.78, -3.4], [1.52, -2.6], [.93, -.8], [.55, 2], [0, 3]], 16)
    .scale(1, 1, 1.28).rotateX(-.31), 0, 0, 12);
  taper(head, hair, [8, 12, 1, 4], [3, 13, 8, 3.4], [-5, 14.5, 9, 3.6], [-9.7, 12.4, 11, 2.8],
    [-9.1, 9.6, 12, 2.12], [-6.2, 9.55, 13, 1.54], [-5.6, 11.85, 13, 1.15], [-7.1, 12.5, 13, .16]);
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
    const leg = joint(body, side * 7);
    leg.rotation.y = side * .47 - .18;
    leg.shape(jet, turn([[0, 5], [5.3, 5], [5.4, 9], [4.05, 29], [4.4, 34], [5.25, 56], [5.6, 66], [0, 70]]), 0, 0, 0);
    const seam = side < 0 ? -.38 : .82;
    leg.cord(brass, .78, [5.35 * sin(seam), 8, 5.35 * cos(seam)], [4.12 * sin(seam), 29, 4.12 * cos(seam)],
      [4.48 * sin(seam), 35, 4.48 * cos(seam)], [5.47 * sin(seam), 62, 5.47 * cos(seam)]);
    leg.shape(jet, turn([[0, 0], [5.4, 0], [6, 1], [6, 2], [5, 3], [0, 3.2]]).scale(1, 1, 1.83), 0, 0, 4);
    leg.ball(ink, 0, 4.3, 6, 6.25, 4, 10);
    leg.ball(jet, 0, 6, 1, 5.2, 5, 6.5);
    leg.cord(brass, .6, [-4.5, 7.1, 7], [0, 8.45, 7], [4.5, 7.1, 7]);
    suit.tuft(wine, side * 10, -12, -5.5, 7, 49, PI + side * .28);
  }
  suit.shape(red, turn([[0, -8], [13.9, -8], [14, -7], [10.6, 3], [10.2, 8],
    [12.3, 17], [17.5, 28], [17.7, 32], [14, 35], [0, 37]], 28).scale(1, 1, .74), 0, 0, 0);
  suit.shape(wine, turn([[0, 0], [11.85, 0], [10.7, 5.5], [0, 5.5]]).scale(1, 1, .79), 0, 0, 0);
  suit.shape(brass, turn([[0, 34], [9.5, 34], [8, 37], [9.3, 41], [0, 41]]), 0, 0, 0);
  suit.ring(gold, 0, 40.9, 0, 9, .77, PI / 2);
  suit.ball(wine, 0, 40, 0, 6.5, 7, 6.5);
  for (const side of sides) {
    suit.ball(wine, side * 15, 31, 0, 6.4, 5.2, 6);
    suit.ball(brass, side * 16, 33.5, 0, 7.6, 3.6, 7, -side * .21);
    for (let i = 0; i < 5; i++) {
      suit.ball(brass, side * (16 + i * 1.45), 31.2 - i * .37, 6 - i * i * .23, 1.12, 2.5, 1);
    }
    suit.cord(wine, .92, [side * 3.5, 4, 7.2], [side * 5.5, 17, 8.35], [side * 8.4, 30, 11.6], [side * 7, 34, 9], [side * 5, 36, 4]);
    for (const [x, y, z] of [[4, 9, 7.4], [5.8, 19, 9.1], [8.2, 29, 11.65]] as const) {
      suit.ball(brass, x * side, y, z, 2.65, 2.65, 1.6);
      lock(suit, jet, x * side, y + .5, z + 1.56, 1.02);
    }
  }
  const keys = joint(suit, 11, 2, 8);
  suit.ball(brass, 10.5, 2, 5, 2.1, 2.1, 4.2);
  keys.ring(gold, 0, -5, 0, 5.6, 1.1);
  for (let i = -1; i <= 1; i++) key(keys, 4.2 * i, -11 + 2.3 * i * i, 1, i * .38, 1.14 - .18 * i);
  move((t, a, h) => {
    keys.rotation.set(-.15 - .16 * sin(t * 2), .62 * sin(t * 2.4), .16 + .15 * cos(t * 2.8) - .47 * a + h);
  });
}

function doorway(kit: Kit) {
  const { body, joint } = kit;
  const frame = joint(body, -65, 0, -10);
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
  frame.scale.y = 1.31;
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
    const seal = joint(leaf, 17, 76, 3.6 * side);
    seal.scale.y = 1 / frame.scale.y;
    seal.ball(brass, 0, 0, 0, 10, 10, 1.2);
    lock(seal, jet, 0, 2, 1.4 * side, 4.6);
    leaf.box(brass, 17, 12, 4 * side, 18, 2, 1);
  }
  leaf.box(brass, 33.7, 51.5, 0, 1, 99, 4.2);
  leaf.box(brass, 29, 52, 2.5, 6, 17, 1.5);
  leaf.ball(gold, 29, 54, 6, 3.5);
  kit.move((t, a, h) => {
    leaf.rotation.y = -.63 - 1.46 * a + .18 * h;
    frame.position.x = -65 + a * 6;
    eye.scale.y = (.03 + .97 * a) / frame.scale.y;
    eye.position.x = -2.1 - 1.3 * a;
  });
  return { frame, leaf };
}

function glove(part: Piece, side: number) {
  part.shape(brass, new THREE.CylinderGeometry(4.4, 5.2, 4, 14), 0, -1, 0);
  part.ball(white, 0, 1.7, 0, 5.3, 2, 4.8);
  part.ball(white, 0, 5, 0, 5.3, 5.6, 3.8);
  for (let i = -1; i <= 1; i++) {
    const high = 20.6 - 2.5 * i * i;
    taper(part, white, [3.2 * i, 7.8, 0, 1.92], [4.6 * i, 13, .2, 1.77], [6.5 * i, high, 2, 1.48]);
    part.ball(white, i * 6.5, high, 2, 1.5);
  }
  part.ball(white, 5 * side, 6.5, 2, 2.25, 4.8, 2.3, -.88 * side);
  part.ball(white, 8 * side, 9, 2, 2.1);
}

// The Doorman — “a slim man with limbs too long” and “a thin, polite, closed smile” (owner, 2026-12-21).
// He checks the crack and bows. His white glove sweeps it wide on an arm that keeps unrolling. Only the cap loses its composure.
const doorman: Build = kit => {
  const { body, joint, move } = kit;
  kit.turn(.13);
  const { frame, leaf } = doorway(kit);
  const suit = joint(body, 0, 67);
  uniform(kit, suit);
  const head = joint(suit, 0, 55, 2);
  face(kit, head);

  const back = joint(suit, 16, 32);
  taper(back, red, [0, 0, 0, 5.3], [10, -11, 1, 4.7], [16, -25, 3, 4.5]);
  const elbow = joint(back, 16, -25, 3);
  elbow.ball(red, 0, 0, 0, 4.5);
  elbow.shape(red, new THREE.CylinderGeometry(3.8, 4.5, 24, 16), 0, 12, 0);
  elbow.ball(red, 0, 23.7, 0, 3.81);
  const palm = joint(elbow, 0, 25);
  glove(palm, -1);
  elbow.ring(brass, 0, 19.7, 0, 3.91, .58, PI / 2);
  const sleeve = joint(body);
  taper(sleeve, red, [0, 0, 0, 5.3], [-7, -13, 2, 4.6], [-12, -28, 6, 4.25]);
  const forearm = joint(body);
  forearm.ball(red, 0, 0, 0, 4.3);
  taper(forearm, red, [0, 0, 0, 4.25], [-12, -2, 1, 4], [-26, 0, 0, 3.8]);
  forearm.shape(brass, new THREE.TorusGeometry(3.97, .59, 7, 16).rotateY(PI / 2), -20.6, -1.12, .6);
  const grip = joint(body);
  grip.ball(brass, 6.5, -.8, 1, 3.95, 5.3, 5.3);
  grip.ball(white, 4.8, -.7, 1, 2, 5.55, 5.4);
  grip.ball(white, 1, 0, 1, 5.5, 6.15, 4.3);
  for (let i = -1; i <= 1; i++) {
    taper(grip, white, [-1, 3.3 * i, 1.7, 2.35], [-7, 3.7 * i, 2.4, 1.9], [-11 + 1.6 * i * i, 4.3 * i, .5, 1.65]);
    grip.ball(white, -11 + 1.6 * i * i, 4.3 * i, .5, 1.68);
  }
  grip.ball(white, -.2, 4, 4.2, 5.7, 2.34, 2.3, -.34);
  grip.ball(white, -4.4, 5.4, 4.2, 2.28);
  const left = new THREE.Vector3(-1, 0, 0), v = new THREE.Vector3();
  move((t, a, h) => {
    body.rotation.x = body.rotation.z = 0;
    const bow = Math.max(0, sin(1.2 * t)) ** 4 * (1 - a);
    const check = Math.max(0, sin(t * 1.53 - .21)) ** 6 * (1 - a);
    suit.rotation.set(.18 * bow + .15 * a, -.15 * bow, .085 * bow + .26 * a - .19 * h);
    head.rotation.set(.07 * bow - .19 * h, -.06 - .58 * check - .17 * a, -.04 + .11 * check + .04 * cos(t * 2));
    back.rotation.z = .08 * bow + .56 * a;
    elbow.rotation.set(0, .57 + 2.42 * a, 1.18 - .12 * bow, 'YZX');
    palm.rotation.set(-.17, -.67 + 1.04 * a, -.04 - .13 * bow - .57 * a);
    sleeve.rotation.z = -.74 * a;
    sleeve.position.set(-16, 31, 1).applyQuaternion(suit.quaternion).add(suit.position);
    // Fit the sleeve to the free edge in body space. The thumb slides over the edge as the hinge passes ninety degrees.
    grip.position.set(34, 54, 3 - 8 * a).applyQuaternion(leaf.quaternion).add(leaf.position).add(frame.position);
    grip.position.y *= frame.scale.y;
    grip.position.z += 2;
    grip.rotation.z = -.13 + .24 * a;
    forearm.position.set(-12, -28, 6).applyQuaternion(sleeve.quaternion).add(sleeve.position);
    v.set(6.5, -.8, 1).applyQuaternion(grip.quaternion).add(grip.position).sub(forearm.position);
    forearm.scale.x = v.length() / 26;
    forearm.quaternion.setFromUnitVectors(left, v.normalize());
  });
};

const tar = coat(0x19152e, .29, .12), oil = coat(0x332454, .31, .17);
const aqua = coat(0x46d8e4, .19, .36), violet = coat(0x996eff, .21, .56);
const sky = coat(0x4091ff, .21, .55), amber = coat(0xff822c, .19, .52);

function stare(kit: Kit, mass: Piece, x: number, y: number, z: number, r: number, phase: number) {
  const eye = kit.joint(mass, x, y, z);
  const great = phase === 0;
  mass.ball(oil, x, y, z - 2, r * 1.18, r * 1.18, r * .8);
  eye.ball(great ? aqua : amber, 0, 0, 0, r, r, r * .89);
  eye.ball(jet, -.16 * r, 0, r * .62, .76 * r, .84 * r, .43 * r);
  if (great) {
    lock(eye, light, -3.5, 2.8, r * 1.01, 5.5);
  } else {
    eye.ball(gold, -.32 * r, 0, r, .25 * r, .6 * r, .14 * r);
  }
  eye.ball(white, .24 * r, .42 * r, r, .16 * r);
  eye.ball(white, .42 * r, .21 * r, .94 * r, .07 * r);
  kit.move((t, a, h) => {
    const blink = Math.max(0, cos(t * (1.45 + phase * .12) - phase - 3)) ** 24;
    const shut = Math.min(1, h * 4.5 - phase * .36);
    eye.scale.y = 1 + .08 * a - .96 * Math.max(blink * (1 - a), shut);
    eye.rotation.y = -.08 + .15 * sin(t * 1.71 + phase) - .11 * a;
  });
}

function bubbles(kit: Kit, mass: Piece) {
  for (const [i, group] of ([
    [[-24, 56, 26, 7, violet], [-18, 49, 27, 4.4, aqua], [-31, 49, 23, 3.3, sky]],
    [[13, 51, 30, 6, sky], [9, 43, 30, 3.8, violet], [19, 59, 26, 3.1, aqua]],
    [[33, 27, 27, 8, violet], [28, 18, 33, 4, pool], [39, 37, 21, 5.1, sky]],
    [[-6, 82, 20, 5, sky], [2, 82, 20, 3.4, violet], [-12, 79, 19, 2.6, pool]],
  ] as const).entries()) {
    const [cx, cy, cz] = group[0];
    const bed = i === 2 ? kit.body : mass;
    bed.ball(tar, cx, cy, cz - 7, 10, 11, 9);
    const cluster = kit.joint(bed, cx, cy, cz);
    for (const [x, y, z, r, color] of group) {
      cluster.ball(color, x - cx, y - cy, z - cz, r);
      cluster.ball(white, x - cx - .3 * r, y - cy + .39 * r, z - cz + .81 * r, .17 * r, .25 * r, .1 * r, -.55);
    }
    kit.move((t, a, h) => {
      const bubble = sin(t * 2.3 + i * 2);
      cluster.scale.setScalar(.94 + .17 * bubble + .16 * a - .62 * h);
      cluster.position.y = cy + 1.8 * bubble;
      cluster.position.z = cz + 1.7 * cos(t * 2 + i * 2) + 2 * a - 7 * h;
    });
  }
}

function haloOfKeys(kit: Kit, mass: Piece) {
  const halo = kit.joint(mass, 0, 100, -9);
  halo.ring(gold, 0, 0, 0, 28, 1.9);
  for (let i = -3; i <= 3; i++) {
    const angle = .395 * i;
    key(halo, 28 * sin(angle), 28 * cos(angle), 0, PI - angle, i % 2 ? 1.4 : 1.75);
  }
  kit.move((t, a, h) => {
    halo.rotation.set(.12, .13, .09 * sin(t) - .48 * a + .38 * h);
  });
}

function littleDoor(kit: Kit, x: number, y: number, z: number, tilt: number, size: number) {
  const frame = kit.joint(kit.body, x, y, z);
  frame.scale.setScalar(size);
  frame.rotation.z = tilt;
  frame.ball(tar, 0, 0, -8, 14, 17, 8);
  frame.box(brass, 0, 0, 0, 17.4, 27, 4);
  frame.box(light, 0, 0, 2, 14.4, 24, 1);
  frame.box(0x24496a, 0, 0, 2.5, 10, 20, .5);
  lock(frame, light, 0, 1.9, 3.2, 3.2);
  frame.box(brass, 0, 13, 0, 20, 3.2, 5);
  const door = kit.joint(frame, -7, 0, 3);
  door.box(wine, 7, 0, 0, 14, 24, 2);
  door.ball(brass, 7, 4, 1, 5, 5, 1.3);
  lock(door, jet, 7, 5, 2.4, 2.35);
  door.ball(gold, 11.5, -3, 2, 1.6);
  kit.move((t, a, h) => {
    const open = .5 + .5 * sin(t * 1.94 + x);
    door.rotation.y = -.14 - 1.83 * (open + (1 - open) * a) * (1 - h);
    frame.position.y = y + 1.45 * sin(t * 2.6 + x) - 5 * h;
  });
}

function reaching(kit: Kit) {
  const { body, joint, move } = kit;
  const high = joint(body);
  taper(high, tar, [10, -10, 0, 18], [-19, -2, 0, 14], [-36, 16, 6, 10], [-34, 33, 14, 5]);
  high.shape(tar, turn([[0, -13], [1.8, -12], [2, -11], [1.2, -7], [2, -3], [4, 0], [0, 2]], 12), -32, -6, 4);
  const first = joint(high, -34, 33, 14);
  first.scale.setScalar(1.24);
  glove(first, 1);
  const middle = joint(body);
  taper(middle, oil, [8, -4, 0, 15], [-15, -9, 6, 12], [-36, 0, 10, 9], [-40, 20, 14, 5]);
  const second = joint(middle, -40, 20, 14);
  second.scale.setScalar(1.12);
  glove(second, 1);
  const low = joint(body, 16, 26, 39);
  taper(low, tar, [0, 8, -19, 10], [4, -6, 1, 8.5], [-6, -14, 13, 7], [-27, -12, 23, 4.5]);
  const third = joint(body);
  third.scale.setScalar(1.14);
  glove(third, -1);
  move((t, attack, h) => {
    const a = attack * (2 - attack);
    high.position.set(-11 - 25 * a, 57 + 37 * a - 19 * h, -7);
    high.rotation.z = .09 * sin(t * 1.8) + .45 * a - .18 * h;
    first.rotation.z = .47 + .48 * a + .18 * cos(t * 2.4);
    middle.position.set(-18 - 19 * a, 30 + 56 * a - 6 * h, 4);
    middle.rotation.z = -.11 + .1 * sin(t * 1.8 + 1) + .61 * a;
    second.rotation.z = .22 + .85 * a + .25 * sin(t * 2);
    low.rotation.z = .05 * sin(t * 2.4) - .13 * a;
    low.scale.x = .89 + 1.35 * a;
    // Follow the stretching coil in body space so the glove keeps its shape.
    third.position.set(-27, -12, 23).multiply(low.scale).applyQuaternion(low.quaternion).add(low.position);
    third.rotation.z = 1.48 + .17 * a + .1 * sin(t * 2.5);
  });
}

// The Doorman Unlocked — “his second form becomes more shoggoth-like” (owner, 2026-12-21).
// Out through the buttons comes a tide of staring tar. It pours after three white gloves and slumps shut when hit.
const unlocked: Build = kit => {
  const { body, joint, move } = kit;
  kit.turn(.1);
  body.shape(tar, turn([[0, 0], [44, 0], [52, 3], [54, 8], [48, 23], [36, 40], [0, 50]], 32).scale(1, 1, .68), 0, 0, 0);
  const swell = joint(body, 0, 32);
  const mass = joint(swell, 0, -32);
  mass.shape(tar, turn([[0, 24], [32, 25], [40, 34], [41, 41], [37, 54], [30, 66], [28, 79],
    [13, 96], [0, 103]], 32).scale(1, 1, .78), 0, 0, 0);
  haloOfKeys(kit, mass);
  const head = joint(mass, 0, 103, 6);
  head.scale.setScalar(.88);
  face(kit, head);
  for (const side of sides) {
    const lapel = joint(mass, side * 21, 82, 11);
    move((t, a, h) => { lapel.rotation.z = side * (.54 + .055 * sin(t * 2 + side) + .14 * a - .18 * h); });
    taper(lapel, red, [-side * 5, 3, 0, 8], [0, -6, 3, 9], [side * 2, -23, 7, 6], [-side * 3, -34, 9, .1]);
    lapel.ball(brass, 0, 1, 0, 11, 4.5, 11);
    for (let i = 0; i < 4; i++) lapel.ball(gold, i * 2.9 * side, -2, 9 - i * i * .45, 1.48, 4, 1.2);
    for (let i = 0; i < 3; i++) lapel.ball(gold, -side * (5 - i), -8 - i * 7, 11, 2.25);
    lapel.cord(brass, .95, [-6 * side, -4, 10], [-6 * side, -10, 11], [-4 * side, -21, 10], [0, -26, 10]);
    taper(mass, oil, [side * 4, 84, 7, 11], [side * 14, 75, 11, 12], [side * 26, 60, 14, 9],
      [side * 35, 51, 19, 6], [side * 39, 35, 18, 4], [side * 27, 18, 20, .05]);

    taper(body, oil, [side * 12, 40, 10, 16], [side * 32, 22, 20, 13], [side * 34, 11, 28, 9],
      [side * 25, 6, 34, 5], [side * 14, 9, 37, 2], [side * 14, 13, 35, .1]);
  }
  taper(body, tar, [-20, 19, 4, 15], [-40, 12, 12, 12], [-60, 8, 15, 7],
    [-69, 14, 14, 5], [-68, 21, 12, 3], [-62, 23, 12, .28]);
  taper(body, oil, [25, 23, 0, 15], [43, 12, 10, 12], [64, 9, 11, 8],
    [71, 19, 13, 5.5], [68, 29, 14, 4], [61, 35, 17, 2.7]);
  const spare = joint(body, 60, 35, 18);
  key(spare, 0, 0, 0, 0, 1.34);
  taper(body, oil, [31, 21, 0, 12], [40, 32, 10, 8], [47, 47, 12, 6], [42, 56, 14, 3], [37, 55, 15, .2]);
  stare(kit, body, 46, 48, 15, 5.8, 4);
  stare(kit, mass, -3, 64, 25, 16, 0);
  stare(kit, mass, 26, 46, 23, 9, 1);
  stare(kit, body, -32, 33, 29, 7.5, 2);
  stare(kit, mass, 16, 71, 23, 5.7, 3);
  bubbles(kit, mass);
  mass.ring(brass, 0, 90, 5, 14, 3.2, PI / 2);
  littleDoor(kit, -5, 32, 36, .08, 1);
  littleDoor(kit, 46, 24, 25, -.29, .73);
  reaching(kit);
  const chime = joint(body, 15, 42, -9);
  taper(chime, oil, [-5, -7, 0, 18], [21, -1, 4, 15], [43, 17, 6, 11],
    [51, 39, 7, 7.5], [48, 51, 7, 5], [40, 56, 7, 4], [35, 51, 7, 2.5]);
  taper(chime, 0x5e4184, [32, 11, 16, .1], [43, 20, 16.5, 2], [48, 32, 15, 1.8], [51, 45, 13.4, .12]);
  for (const [x, y, z, r] of [[36, 9, 16, 2.4], [42, 13, 15, 1.7], [47, 18, 15, 1]] as const) chime.ball(violet, x, y, z, r);
  const drip = joint(chime, 53, 26, 7);
  drip.shape(oil, turn([[0, -17], [1.9, -16], [2.3, -14], [1.4, -8], [2, -4], [4, 0], [0, 2]], 12), 0, 0, 0);
  const bell = joint(chime, 35, 51, 7);
  bell.shape(brass, turn([[0, -16], [10, -16], [10, -14], [7, -11], [6, -5], [4, -3], [1.5, -3], [1.5, 3], [0, 3]]), 0, 0, 0);
  bell.ball(gold, 0, -16, 0, 2.8);
  bell.ball(brass, 0, 2, 0, 3.1);
  bell.ring(gold, 0, -13, 0, 8, 1, PI / 2);
  move((t, attack, h) => {
    const a = attack * (2 - attack);
    body.rotation.x = body.rotation.z = 0;
    spare.rotation.z = .58 + .17 * sin(t * 2.6) - .55 * a + .38 * h;
    chime.rotation.z = .06 * sin(t * 2) + .38 * a - .18 * h;
    drip.rotation.z = -.76 * chime.rotation.z;
    drip.scale.y = 1 + .13 * cos(t * 2.7);
    bell.rotation.z = -.24 - .16 * cos(t * 2) - 1.22 * a + .47 * h;
    swell.rotation.z = .057 * sin(t * 1.4) + a * .36 - h * .15;
    swell.position.x = -7 * a;
    swell.scale.y = 1 + .035 * sin(t * 2) + a * .114 - h * .34;
    head.rotation.set(.06, -.27 + .17 * sin(t), -.08 - .23 * a + .12 * h);
  });
};

export const DOORMAN_FIGURES: Readonly<Record<string, Build>> = { villain: doorman, a3_gate_two: unlocked };
