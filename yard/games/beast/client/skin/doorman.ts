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

export const DOORMAN_FIGURES: Readonly<Record<string, Build>> = { villain: doorman };
