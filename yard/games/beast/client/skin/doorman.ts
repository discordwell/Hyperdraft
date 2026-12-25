import * as THREE from 'three';
import type { Build, Kit } from './kit.ts';
import { Piece, coat, ink, pool, sides, white } from './kit.ts';
import { chainsNow } from './chains-now.ts';
import { RING } from './foe-acts.ts';
import { THROW, handAt, leansAt } from './lock-throw.ts';

const { PI, sin, cos } = Math;
const red = coat(0xbf173b, .09, .13), wine = 0x690f32, jet = 0x17152b;
const brass = coat(0xffb837, .48, .23), gold = coat(0xffdb60, .37, .42);
const light = coat(0x77faff, .12, .85), porcelain = coat(0xffe6d3, .06, .19), hair = 0xee4526;

function turn(profile: [number, number][], count = 20) {
  return new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), count);
}

type Skin = (part: Piece, geometry: THREE.BufferGeometry) => void;

// Each point carries its radius. Interpolate along the spline at the tube’s evenly spaced rings.
function taper(part: Piece, color: number | Skin, ...points: [number, number, number, number][]) {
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
  if (typeof color === 'number') part.shape(color, tube, 0, 0, 0);
  else color(part, tube);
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

function key(part: Piece, x: number, y: number, z: number, tilt: number, size = 1, color = gold) {
  function set(g: THREE.BufferGeometry) {
    part.shape(color, g.scale(size, size, size), x, y, z, tilt);
  }
  set(new THREE.TorusGeometry(2.05, .77, 6, 12));
  set(new THREE.CylinderGeometry(.85, .85, 9, 8).translate(0, -6, 0));
  for (const at of [-7.4, -10]) set(new THREE.BoxGeometry(3.1, 1.5, 1.4).translate(1, at, 0));
}

/**
 * The keys on his ring (2026-12-22; mechanics/cage/ring.ts), each on a joint of its own where `at` puts the nth of them: it
 * goes on as he plays a card that stays at work, and glows once he has turned it.
 */
function ringOfKeys(kit: Kit, ring: Piece, size: number, at: (n: number) => readonly [x: number, y: number, tilt: number]) {
  for (const n of RING) {
    const [x, y, tilt] = at(n);
    const [hung, lit] = [gold, light].map((color, i) => {
      const on = kit.joint(ring, x, y);
      key(on, 0, 0, 0, tilt, size * (1 + .3 * i), color);
      return on;
    }) as [Piece, Piece];
    kit.move(t => {
      const turned = kit.wears(`lit_${n}`, t), on = kit.wears(`key_${n}`, t);
      for (const [piece, k] of [[hung, on * (1 - turned)], [lit, turned]] as const) {
        piece.visible = k > .01;
        piece.scale.setScalar(Math.max(.01, k));
      }
    });
  }
}

/** How high his hips are, in his own measure. */
const HIP = 68;

function uniform(kit: Kit, suit: Piece) {
  const { body, joint, move } = kit;
  for (const side of sides) {
    const leg = joint(body, side * 7);
    // He walks from the hip, the other foot off the floor (foe-acts.ts `SLAMS`).
    leg.rotation.order = 'ZYX';
    leg.rotation.y = side * .47 - .18;
    move(() => {
      const p = kit.mood.steps * PI, swung = -side * .4 * sin(p);
      leg.rotation.z = swung;
      leg.position.set(side * 7 + HIP * sin(swung), HIP * (1 - cos(swung)) + 6 * Math.max(0, side * cos(p)) * Math.abs(sin(2 * p)), 0);
    });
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
  keys.ring(gold, 0, -8, 0, 8, 1.3);
  ringOfKeys(kit, keys, 1.9, n => {
    // The first hangs straight down, and the rest to either side of it by turns.
    const angle = .5 * (n % 2 ? (1 - n) / 2 : n / 2);
    return [8 * sin(angle), -8 - 8 * cos(angle), angle];
  });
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
    // Before his next move (foe-acts.ts `DOORMAN_READY`): the door held for him, flapping, or pulled to and straining.
    const flap = kit.stands('flaps', t) * (1 - a), shut = kit.stands('winds', t) * (1 - a), held = kit.stands('bows', t) * (1 - a);
    leaf.rotation.y = -.63 - 1.46 * a + .18 * h - .55 * held - .62 * flap * (.5 + .5 * sin(t * 9)) + shut * (.55 + .035 * sin(t * 34));
    // He walks it along from one corner to the other.
    frame.rotation.z = .055 * sin(kit.mood.steps * PI);
    frame.position.set(-65 + a * 6, 21 * Math.abs(sin(frame.rotation.z)), -10);
    const open = Math.max(0, a);
    eye.scale.y = (.03 + .97 * open) / frame.scale.y;
    eye.position.x = -2.1 - 1.3 * open;
  });
  return { frame, leaf };
}

function glove(part: Piece, side: number) {
  part.shape(brass, new THREE.CylinderGeometry(4.4, 5.2, 4, 14), 0, -1, 0);
  part.shape(white, new THREE.SphereGeometry(1, 14, 6).scale(5.3, 2, 4.8), 0, 1.7, 0);
  part.shape(white, new THREE.SphereGeometry(1, 14, 8).scale(5.3, 5.6, 3.8), 0, 5, 0);
  for (let i = -1; i <= 1; i++) {
    const high = 20.6 - 2.5 * i * i;
    taper(part, white, [3.2 * i, 7.8, 0, 1.92], [4.6 * i, 13, .2, 1.77], [6.5 * i, high, 2, 1.48]);
    part.shape(white, new THREE.SphereGeometry(1.5, 8, 5), i * 6.5, high, 2);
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
  kit.face(head);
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
  // His free arm at a point of the room (lock-throw.ts): the upper one toward it, the lower one as long as the way is.
  const UPPER = 29.83, LOWER = 25, HOLDS = 8;
  const upper = elbow.position.clone().normalize(), up = new THREE.Vector3(0, 1, 0), none = new THREE.Quaternion();
  const to = new THREE.Vector3(), way = new THREE.Vector3(), turned = new THREE.Quaternion(), bent = new THREE.Quaternion();
  const reach = (at: number): void => {
    const lock = chainsNow()?.throws, rig = body.parent!;
    if (lock === undefined) return;
    const hand = handAt(at * THROW.ms, lock);
    // From the room, before him and his door, into his coat: his body has gone along with it, and is turned toward the Beast.
    to.set(hand.x - leansAt(at * THROW.ms) - rig.position.x, hand.y - rig.position.y, .13).divideScalar(rig.scale.x);
    to.applyQuaternion(turned.copy(body.quaternion).invert()).sub(suit.position).applyQuaternion(turned.copy(suit.quaternion).invert()).sub(back.position);
    const far = to.length();
    way.copy(to).divideScalar(far).applyAxisAngle(v.set(0, 0, 1), .3 * Math.max(0, 1 - Math.max(0, far - 60) / 60));
    turned.setFromUnitVectors(upper, way);
    back.quaternion.slerp(turned, hand.held);
    to.addScaledVector(way, -UPPER);
    const k = Math.max(.5, (to.length() - HOLDS) / LOWER);
    bent.setFromUnitVectors(up, to.normalize().applyQuaternion(turned.invert()));
    elbow.quaternion.slerp(bent, hand.held);
    elbow.scale.y = 1 + (k - 1) * hand.held;
    palm.quaternion.slerp(none, hand.held);
    palm.scale.y = 1 / elbow.scale.y;
  };
  move((t, a, h) => {
    body.rotation.x = body.rotation.z = 0;
    const bow = Math.max(Math.max(0, sin(1.2 * t)) ** 4, 1.35 * kit.stands('bows', t)) * (1 - a) * (1 - kit.stands('winds', t));
    const check = Math.max(0, sin(t * 1.53 - .21)) ** 6 * (1 - a);
    suit.rotation.set(.18 * bow + .15 * a, -.15 * bow, .085 * bow + .26 * a - .19 * h);
    head.rotation.set(.07 * bow - .19 * h, -.06 - .58 * check - .17 * a, -.04 + .11 * check + .04 * cos(t * 2));
    back.rotation.z = .08 * bow + .56 * a;
    elbow.rotation.set(0, .57 + 2.42 * a, 1.18 - .12 * bow, 'YZX');
    palm.rotation.set(-.17, -.67 + 1.04 * a, -.04 - .13 * bow - .57 * a);
    elbow.scale.y = palm.scale.y = 1;
    if (kit.mood.throws !== null) reach(kit.mood.throws);
    sleeve.rotation.z = -.74 * a;
    sleeve.position.set(-16, 31, 1).applyQuaternion(suit.quaternion).add(suit.position);
    // Fit the sleeve to the free edge in body space. The thumb slides over the edge as the hinge passes ninety degrees.
    grip.position.set(34, 54, 3 - 8 * a).applyQuaternion(leaf.quaternion).add(leaf.position);
    grip.position.y *= frame.scale.y;
    grip.position.applyQuaternion(frame.quaternion).add(frame.position);
    grip.position.z += 2;
    grip.rotation.z = -.13 + .24 * a;
    forearm.position.set(-12, -28, 6).applyQuaternion(sleeve.quaternion).add(sleeve.position);
    v.set(6.5, -.8, 1).applyQuaternion(grip.quaternion).add(grip.position).sub(forearm.position);
    forearm.scale.x = v.length() / 26;
    forearm.quaternion.setFromUnitVectors(left, v.normalize());
  });
};

const tar = coat(0x17142c, .37, .1);
const aqua = coat(0x46d8e4, .19, .36), violet = coat(0x996eff, .21, .56);
const sky = coat(0x4091ff, .21, .55), amber = coat(0xff822c, .19, .52);

// A travelling ripple under the skin and a much thinner film on top. All the coils share the same clock.
function livingTar(kit: Kit) {
  const tide = new THREE.Vector3();
  kit.move((time, attack, hit) => { tide.set(time, attack, hit); });
  const material = new THREE.MeshStandardMaterial({ roughness: .225, metalness: .34 });
  material.onBeforeCompile = shader => {
    shader.uniforms['tide'] = { value: tide };
    const shared = 'uniform vec3 tide; varying vec3 fold;\n';
    shader.vertexShader = shared + shader.vertexShader.replace('#include <begin_vertex>', `
      float turn = 0.13 * position.x + 0.45 * tide.x + 0.07 * position.z;
      float wave = .25 * position.y + 1.8 * tide.x + 1.5 * sin(turn);
      fold = vec3(turn, wave, position.z);
      vec3 transformed = position + smoothstep(0., 14., position.y) *
        vec3(.84 * sin(wave), 1.18 * cos(turn), 1.55 * sin(wave + 1.2));`);
    shader.fragmentShader = shared + shader.fragmentShader
      .replace('#include <color_fragment>', `
        float phase = fold.x + .89 * tide.x + 1.3 * sin(fold.y + .48 * sin(fold.x * 2.)) + .09 * fold.z;
        vec3 hues = .5 + .5 * cos(phase + vec3(0.,2.094,4.189));
        vec3 film = mat3(.20,.014,.32, .002,.32,.17, .008,.112,.4) * (hues * hues);
        diffuseColor.rgb *= vec3(.008,.004,.019) + film * (.12 + .085 * sin(fold.y));`)
      .replace('#include <opaque_fragment>', `
        float rim = 1. - saturate(dot(normal,geometryViewDir));
        float crest = fold.y + 2. * rim + .11 * fold.z + sin(1.7 * fold.x);
        float sheen = .025 + .29 * pow(.5 + .5 * cos(crest), 8.) + 1.65 * rim * rim;
        sheen += .12 * pow(.5 + .5 * cos(crest * 2. + 1.3), 22.);
        outgoingLight += diffuse * (film * sheen * (1. + .45 * tide.y) + vec3(.09,.21,.24) * pow(rim, 4.));
        outgoingLight = mix(outgoingLight, vec3(1.3,1.26,1.15), .79 * tide.z);
        #include <opaque_fragment>`);
  };
  // Batch the film into one mesh per moving part, just like the kit's enamel.
  const layers = new Map<Piece, Piece>();
  const skin: Skin = (part, geometry) => {
    if (!layers.has(part)) layers.set(part, new Piece());
    layers.get(part)!.shape(0xffffff, geometry, 0, 0, 0);
  };
  function finish() {
    for (const [part, layer] of layers) {
      layer.finish(material);
      part.add(...layer.children);
    }
  }
  return { skin, finish };
}

function orb(part: Piece, color: number, x: number, y: number, z: number, r: number, height = r, depth = r) {
  part.shape(color, new THREE.SphereGeometry(1, r > 6 ? 14 : 9, r > 6 ? 9 : 6).scale(r, height, depth), x, y, z);
}

function stare(kit: Kit, skin: Skin, mass: Piece, x: number, y: number, z: number, r: number, phase: number, tilt: number) {
  const eye = kit.joint(mass, x, y, z), great = phase === 0;
  // Bury the edges in a heavy, almond-shaped socket.
  orb(mass, tar, x, y, z - r * .46, r * 1.6, r * 1.29, r * .93);
  if (r >= 5) {
    const lid = new THREE.TorusGeometry(1, .5, 7, great ? 24 : 16);
    const v = lid.getAttribute('position');
    const uv = lid.getAttribute('uv');
    for (let i = 0; i < v.count; i++) {
      const a = 2 * PI * uv.getX(i), b = 2 * PI * uv.getY(i);
      const size = .235 + .092 * sin(a) + .035 * cos(a * 3);
      v.setXYZ(i, (1.29 + size * cos(b)) * cos(a),
        (.91 + size * cos(b)) * sin(a) * (1 - .49 * cos(a) ** 2),
        .42 + size * sin(b) - .19 * cos(a) ** 2);
    }
    lid.computeVertexNormals();
    lid.scale(r, r, r).rotateZ(tilt).translate(x, y, z);
    skin(mass, lid);
  }
  const slit = new THREE.SphereGeometry(1, great ? 22 : 14, great ? 12 : 8);
  const p = slit.getAttribute('position');
  for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) * (1 - .68 * p.getX(i) ** 2));
  slit.computeVertexNormals();
  eye.shape(great ? aqua : amber, slit.scale(1.38 * r, r, .64 * r), 0, 0, 0);
  orb(eye, jet, -.13 * r, 0, r * .49, .63 * r, .79 * r, .26 * r);
  if (great) lock(eye, light, -.22 * r, .15 * r, .77 * r, .335 * r);
  else orb(eye, gold, -.24 * r, 0, .78 * r, .17 * r, .49 * r, .09 * r);
  orb(eye, white, .17 * r, .32 * r, r * .73, .14 * r);
  eye.rotation.z = tilt;
  kit.move((t, a, h) => {
    const blink = Math.max(0, cos(t * (1.45 + phase * .12) - phase - 3)) ** 24;
    const shut = Math.min(1, h * 5.3 - phase * .45);
    const close = Math.max(blink * (1 - a), shut);
    eye.scale.y = 1 + .11 * a - .97 * close;
    eye.position.z = z + r * (.08 - .59 * close * close);
    eye.rotation.y = -.08 + .14 * sin(t * 1.71 + phase) - .07 * a;
  });
}

function bubbles(kit: Kit, skin: Skin, mass: Piece) {
  const heaps = [
    [mass, -25, 50, 30, [[0, 2, 7, violet], [6, -6, 5, aqua], [-7, -5, 4, sky], [-4, 9, 3, pool],
      [-8, 4, 3.4, sky], [7, 4, 3.6, sky], [0, -8, 2.6, violet]]],
    [kit.body, 28, 18, 35, [[1, 2, 8, sky], [9, 5, 4, violet], [7, -5, 4, aqua], [-6, -4, 6, violet],
      [-3, 10, 4, aqua], [-9, 5, 3, pool], [11, -1, 2.3, violet]]],
    [mass, 10, 79, 29, [[0, 0, 5.6, violet], [-7, 3, 4.5, sky], [6, -4, 3, pool],
      [-3, -5, 3.2, aqua], [5, 5, 2.8, sky]]],
  ] as const;
  for (const [i, [bed, x, y, z, heap]] of heaps.entries()) {
    skin(bed, new THREE.SphereGeometry(1, 14, 8).scale(10.7, 8.1, 7.5).translate(x, y, z - 8.5));
    const cluster = kit.joint(bed, x, y, z);
    for (const [dx, dy, r, color] of heap) {
      orb(cluster, color, dx, dy, .43 * r, r);
      if (r > 4) orb(cluster, white, dx - .29 * r, dy + .38 * r, 1.26 * r, .17 * r, .24 * r, .12 * r);
    }
    kit.move((t, a, h) => {
      const boil = sin(t * 2.3 + i * 2);
      cluster.scale.setScalar(.94 + .15 * boil + .13 * a - .58 * h);
      cluster.position.y = y + 3.7 * boil;
      cluster.position.z = z + 4.8 * cos(t * 2.3 + i * 2) + 2 * a - 8 * h;
    });
  }
}

function haloOfKeys(kit: Kit, mass: Piece) {
  const halo = kit.joint(mass, 0, 100, -9);
  halo.ring(gold, 0, 0, 0, 28, 1.9);
  ringOfKeys(kit, halo, 1.75, n => {
    // From the side toward the Beast round over his hat, so the first he turns are clear of the signs over his head.
    const angle = .395 * (n - 4);
    return [28 * sin(angle), 28 * cos(angle), PI - angle];
  });
  kit.move((t, a, h) => {
    halo.rotation.set(.12, .13, .09 * sin(t) - .48 * a + .38 * h);
  });
}

function littleDoor(kit: Kit, skin: Skin) {
  const frame = kit.joint(kit.body, -7, 31, 39);
  frame.rotation.z = .16;
  orb(frame, tar, 0, 0, -8, 14, 17, 8);
  frame.box(brass, 0, 0, 0, 17.4, 27, 4);
  frame.shape(light, new THREE.BoxGeometry(14.4, 24, 1), 0, 0, 2);
  frame.shape(0x24496a, new THREE.BoxGeometry(10, 20, .5), 0, 0, 2.5);
  lock(frame, light, 0, 1.9, 3.2, 3.2);
  frame.box(brass, 0, 13, 0, 20, 3.2, 5);
  taper(frame, skin, [-11, 3, -8, 5], [-10, 12, -5, 5], [-6, 15, 0, 3.4],
    [1, 14.6, 2, 2], [5, 13, 3, 0]);
  taper(frame, skin, [-5, 14, 1, 3], [-4, 13, 4.2, 1.9], [-4.5, 9, 5.3, 1.2], [-4.5, 7, 5.4, 0]);
  const door = kit.joint(frame, -7, 0, 3);
  door.box(wine, 7, 0, 0, 14, 24, 2);
  orb(door, brass, 7, 4, 1, 5, 5, 1.3);
  lock(door, jet, 7, 5, 2.4, 2.35);
  door.ball(gold, 11.5, -3, 2, 1.6);
  kit.move((t, a, h) => {
    // Wide open and out in front for whoever comes in next, or clapped shut before every door swings (foe-acts.ts `DOORMAN_READY`).
    const lets = kit.stands('opens', t) * (1 - a), shut = kit.stands('winds', t) * (1 - a);
    const idle = .5 + .5 * cos(t * 1.94);
    const open = (idle + (1 - idle) * lets) * (1 - shut);
    door.rotation.y = -2.38 * (open + (1 - open) * a) * (1 - h) - .16 * shut * (.5 + .5 * sin(t * 27)) - .2 * lets * sin(t * 3);
    frame.scale.setScalar(1 + .55 * lets + .12 * shut);
    frame.rotation.z = .16 * (1 - lets);
    frame.position.y = 31 + 2.2 * sin(t * 2.6 - .7) - 5 * h + 5 * lets;
    frame.position.z = 39 + 3.1 * sin(t * 2 + .3) + a * 2 - 4 * h + 6 * lets;
  });
}

function vestiges(kit: Kit, skin: Skin) {
  const handle = kit.joint(kit.body, 45, 22, 26);
  handle.rotation.z = -.27;
  orb(handle, brass, 0, 0, 0, 5.7, 10.3, 3.5);
  lock(handle, jet, 0, -3, 3.35, 1.8);
  orb(handle, wine, 0, 3, 4, 3.8, 4, 4);
  orb(handle, gold, 0, 4, 8, 5.4);
  taper(kit.body, skin, [38, 13, 11, 12], [48, 13, 19, 9], [51, 21, 21, 6], [48, 30, 22, 5], [39, 32, 24, .1]);
  const hand = kit.joint(kit.body, 13, 24, 44);
  taper(hand, skin, [0, -4, -15, 9], [0, 1, -4, 8], [1, 4, 1, 6], [2, 8, 2, 3]);
  orb(hand, tar, 0, 5, 0, 7, 7, 4.7);
  orb(hand, jet, 0, 3, 2, 7.15, 2.55, 4.55);
  for (const i of [-1, 0, 1]) {
    const y = 22 - i * i * 3;
    taper(hand, skin, [i * 4, 6, 0, 3.18], [i * 5.7, 12, 3, 2.56], [i * 7.5, y - 2, 4, 2.17],
      [i * 8, y, 6, 2.1], [i * 8, y + .7, 7.6, 0]);
  }
  taper(hand, skin, [-3, 4, 0, 4], [-9, 6, 3, 2.9], [-12, 9, 5, 2.5], [-12, 12, 6, 0]);
  kit.move((t, a, h) => {
    handle.position.z = 25 + 3 * sin(t * 1.6) - h * 4;
    hand.rotation.z = -.24 + .11 * cos(t * 2);
    hand.scale.y = .89 + .25 * sin(t * 2.1) + .3 * a - .3 * h;
    hand.position.z = 43 + 3 * sin(t * 2.1) + a * 2 - h * 7;
  });
}

function reaching(kit: Kit, skin: Skin) {
  const { body, joint, move } = kit;
  const high = joint(body);
  taper(high, skin, [10, -10, 0, 18], [-19, -2, 0, 14], [-36, 16, 6, 10], [-34, 32, 14, 3.7]);
  taper(high, skin, [-37, 8, 8, 5], [-39, -1, 9, 3], [-39, -11, 9, 1.4],
    [-39, -15, 9, 2.5], [-39, -17, 9, 0]);
  orb(high, tar, -34, 31, 14, 4.36);
  const first = joint(high, -34, 33, 14);
  first.scale.setScalar(1.15);
  glove(first, 1);
  const middle = joint(body);
  taper(middle, skin, [8, -4, 0, 15], [-15, -9, 6, 12], [-36, 0, 10, 9], [-40, 19, 14, 3.36]);
  orb(middle, tar, -40, 18.7, 14, 3.94);
  const second = joint(middle, -40, 20, 14);
  second.scale.setScalar(1.04);
  glove(second, 1);
  const low = joint(body, 16, 26, 39);
  taper(low, skin, [0, 8, -19, 10], [4, -6, 1, 8.5], [-6, -14, 13, 7], [-27, -12, 23, 4.5]);
  const third = joint(body);
  third.scale.setScalar(1.06);
  glove(third, -1);
  move((t, attack, h) => {
    // All three gloves are up before Past, Present, Future, each on its own beat, and drawn in before every door swings.
    const up = kit.stands('reaches', t) * (.62 + .07 * sin(t * 4)), out = Math.max(0, attack), back = kit.stands('winds', t) * -.34 + Math.min(0, attack);
    const a = Math.max(out * (2 - out), up) + back * (1 - out);
    // One glove cupped at his mouth, for a call, while the bell is up.
    const calls = kit.stands('rings', t) * (1 - attack);
    high.position.set(-11 - 25 * a + 15 * calls, 57 + 37 * a - 19 * h + 7 * calls, -7 + 24 * calls);
    high.rotation.z = .09 * sin(t * 1.8) + .45 * a - .18 * h;
    first.rotation.z = .47 + .48 * a + .18 * cos(t * 2.4) * (1 - calls) - .95 * calls;
    middle.position.set(-18 - 19 * a, 30 + 57.5 * a - 6 * h, 4);
    middle.rotation.z = -.11 + .1 * sin(t * 1.8 + 1) + .61 * a;
    second.rotation.z = .22 + .85 * a + .25 * sin(t * 2);
    low.rotation.z = .05 * sin(t * 2.4) - .13 * a;
    low.scale.x = .89 + 1.31 * a;
    // Follow the stretching coil in body space so the glove keeps its shape.
    third.position.set(-27, -12, 23).multiply(low.scale).applyQuaternion(low.quaternion).add(low.position);
    third.rotation.z = 1.48 + .17 * a + .1 * sin(t * 2.5);
  });
}

// The Doorman Unlocked — “his second form becomes more shoggoth-like” and “Let it boil” (owner, 2026-12-21).
// Out through the buttons comes a tide of staring tar. It pours after three white gloves and slumps shut when hit.
const unlocked: Build = kit => {
  const { body, joint, move } = kit;
  kit.turn(.1);
  const { skin, finish } = livingTar(kit);
  skin(body, turn([[0, 0], [44, 0], [52, 3], [54, 8], [50, 14], [48, 23],
    [46, 31], [36, 40], [0, 50]], 30).scale(1, 1, .68));
  const swell = joint(body, 0, 32);
  const mass = joint(swell, 0, -32);
  skin(mass, turn([[0, 24], [32, 25], [40, 34], [41, 41], [39, 48], [37, 54], [34, 60],
    [30, 66], [28, 79], [13, 96], [0, 103]], 30).scale(1, 1, .78));
  haloOfKeys(kit, mass);
  const head = joint(mass, 0, 103, 6);
  kit.face(head);
  head.scale.setScalar(.95);
  face(kit, head);
  for (const side of sides) {
    const lapel = joint(mass, side * 23, 81, 14);
    move((t, a, h) => { lapel.rotation.z = side * (.54 + .055 * sin(t * 2 + side) + .14 * a - .18 * h); });
    taper(lapel, red, [-side * 5, 3, 0, 8], [0, -6, 3, 9], [side * 2, -21, 7, 6], [-side, -32, 9, .1]);
    orb(lapel, brass, 0, 1, 0, 11, 4.5, 11);
    for (let i = 0; i < 4; i++) lapel.ball(gold, i * 2.9 * side, -2, 9 - i * i * .45, 1.48, 4, 1.2);
    for (let i = 0; i < 3; i++) orb(lapel, gold, side * (i - 3), -8 - i * 7, 12, 2.16);
    lapel.cord(brass, .95, [4 * side, -3, 9], [5 * side, -10, 11], [5 * side, -19, 12], [1 * side, -27, 12]);
  }
  taper(mass, skin, [-32, 45, 5, 12], [-24, 63, 17, 10], [-18, 76, 19, 8],
    [-4, 78, 24, 7], [9, 74, 25, 6], [25, 63, 17, 11], [38, 44, 16, 6], [33, 33, 23, .1]);
  taper(mass, skin, [-32, 44, 7, 7], [-22, 42, 24, 9], [-7, 47, 29, 7],
    [6, 48, 29, 5], [16, 57, 24, 4], [23, 74, 14, .2]);
  taper(body, skin, [-17, 38, 15, 9], [-34, 20, 24, 13], [-32, 10, 30, 9],
    [-18, 10, 35, 7], [-7, 21, 35, 4], [-6, 29, 29, .3]);
  taper(body, skin, [30, 46, 7, 10], [34, 34, 24, 12], [22, 27, 34, 9], [8, 31, 36, 6], [1, 41, 29, .2]);
  taper(body, skin, [16, 20, 4, 12], [36, 15, 14, 12], [43, 9, 24, 8], [33, 6, 36, 5],
    [22, 9, 38, 3], [21, 15, 38, .1]);
  taper(mass, skin, [16, 50, 17, 7], [6, 44, 28, 6], [-6, 45, 33, 4],
    [-13, 50, 35, 2.7], [-19, 55, 27, 0]);
  taper(mass, skin, [-26, 66, 15, 8], [-23, 75, 17, 6], [-14, 82, 22, 5],
    [-4, 83, 23, 4], [9, 77, 24, .15]);
  taper(body, skin, [-20, 19, 4, 15], [-40, 12, 12, 12], [-60, 8, 15, 7],
    [-69, 14, 14, 5], [-68, 21, 12, 3], [-62, 23, 12, .28]);
  taper(body, skin, [25, 23, 0, 15], [43, 12, 10, 12], [64, 9, 11, 8],
    [71, 19, 13, 5.5], [68, 29, 14, 4], [61, 35, 17, 1.9]);
  taper(body, skin, [24, 25, 23, 7], [36, 15, 36, 5], [27, 10, 42, 3.4],
    [23, 8, 41, 2.8], [17, 8, 38, .1]);
  const spare = joint(body, 60, 35, 18);
  orb(spare, tar, 0, 0, -.4, 2.4);
  key(spare, 0, 0, 0, 0, 1.34);
  taper(body, skin, [31, 21, 0, 12], [40, 32, 10, 8], [47, 47, 12, 6], [42, 56, 14, 3], [37, 55, 15, .2]);
  stare(kit, skin, mass, -3, 62, 29, 13.6, 0, -.18);
  stare(kit, skin, mass, 27, 50, 26, 8.1, 1, .34);
  stare(kit, skin, mass, 24, 65, 27, 5, 2, -.32);
  stare(kit, skin, mass, -23, 71, 26, 5.7, 3, .43);
  stare(kit, skin, body, 46, 48, 15, 6.1, 4, -.35);
  stare(kit, skin, body, -34, 32, 31, 7.4, 5, -.43);
  stare(kit, skin, body, -46, 18.5, 22, 4.9, 6, -.16);
  stare(kit, skin, body, -24, 21, 38, 4.5, 7, .3);
  stare(kit, skin, body, 37, 35, 35, 4.6, 8, -.54);
  bubbles(kit, skin, mass);
  mass.ring(brass, 0, 90, 5, 14, 3.2, PI / 2);
  littleDoor(kit, skin);
  vestiges(kit, skin);
  reaching(kit, skin);
  const chime = joint(body, 15, 42, -9);
  taper(chime, skin, [-5, -7, 0, 18], [21, -1, 4, 15], [43, 17, 6, 11],
    [51, 39, 7, 7.5], [48, 51, 7, 5], [40, 56, 7, 4], [35, 51, 7, 2.5]);
  stare(kit, skin, chime, 47, 25, 15, 5, 6.2, 1.06);
  stare(kit, skin, chime, 51, 35, 14, 3.4, 7.4, -.67);
  const drip = joint(chime, 55, 28, 7);
  skin(drip, turn([[0, -21], [1.8, -20], [2.65, -18], [1.2, -13], [1.76, -6], [4.6, 0], [0, 3]], 12));
  taper(chime, skin, [44, 54, 9, 4.4], [45, 49, 9, 2.2], [45, 42, 9, 1.3], [45, 39, 9, 1.8], [45, 37, 9, 0]);
  const bell = joint(chime, 35, 51, 7);
  bell.shape(brass, turn([[0, -16], [10, -16], [10, -14], [7, -11], [6, -5], [4, -3], [1.5, -3], [1.5, 3], [0, 3]]), 0, 0, 0);
  bell.ball(gold, 0, -16, 0, 2.8);
  bell.ball(brass, 0, 2, 0, 3.1);
  bell.ring(gold, 0, -13, 0, 8, 1, PI / 2);
  finish();
  move((t, attack, h) => {
    const a = attack < 0 ? attack : attack * (2 - attack);
    body.rotation.x = body.rotation.z = 0;
    spare.rotation.z = .58 + .17 * sin(t * 2.6) - .55 * a + .38 * h;
    // Before somebody is called in: the bell held up at the top of its swing, its mouth to the gate.
    const ring = kit.stands('rings', t) * (1 - a);
    chime.position.y = 42 + 9 * ring;
    chime.rotation.z = .06 * sin(t * 2) + .38 * a - .18 * h + ring * (.1 + .05 * sin(t * 7));
    drip.rotation.z = -.76 * chime.rotation.z;
    drip.scale.y = 1 + .13 * cos(t * 2.7);
    bell.rotation.z = -.24 - .16 * cos(t * 2) - 1.22 * a + .47 * h + ring * (2.3 + .22 * sin(t * 7 + 1));
    swell.rotation.z = .057 * sin(t * 1.4) + a * .36 - h * .15;
    swell.position.x = -7 * a;
    swell.scale.y = 1 + .035 * sin(t * 2) + a * .114 - h * .34;
    head.scale.y = .95 / swell.scale.y;
    head.rotation.set(.06, -.13 + .14 * sin(t), -.08 - .23 * a + .12 * h);
  });
};

export const DOORMAN_FIGURES: Readonly<Record<string, Build>> = { villain: doorman, a3_gate_two: unlocked };
