import * as THREE from 'three';
import type { Build, Kit, Piece, Point } from './kit.ts';
import { coat, cream, ink, pool, sides, steel, white } from './kit.ts';

// Act 2's Hard rooms (LN703, LN709). The owner, 2026-12-21:
// "The elites really should be famous/popular SCPs! Why am I fighting some rando when I could be fighting SCP-173 or 682!"
const { PI, sin, cos } = Math;
const brass = coat(0xffb440, .38, .19), antique = coat(0xaf6130, .32, .14);

// Closed rings from bottom to top. Offset the centres to bend a profile, or flute the cloth towards its hem.
type Section = [y: number, x: number, z: number, width: number, depth: number];
function loft(rings: Section[], n = 20, folds = 0) {
  const points = [], indices = [];
  for (const [y, x, z, w, d] of rings) {
    const start = points.length / 3;
    for (let i = 0; i < n; i++) {
      const a = 2 * PI * i / n;
      const flute = folds * cos(a * 9 + y * .021) * Math.max(0, 1 - (y - rings[0]![0]) / 40);
      points.push(x + w * sin(a) * (1 + flute), y - flute * 9, z + d * cos(a) * (1 + flute));
      if (start) {
        const l = start + i, r = start + (i + 1) % n;
        indices.push(l - n, r - n, l, l, r - n, r);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

function turn(...profile: [number, number][]) {
  return new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 28);
}

// A fitted limb, modelled up the local y axis with its ends at 0 and 20.
function span(kit: Kit, parent: Piece, from: Piece, to: Piece) {
  const part = kit.joint(parent), y = new THREE.Vector3(0, 1, 0), delta = new THREE.Vector3();
  kit.move(() => {
    part.position.copy(from.position);
    delta.subVectors(to.position, from.position);
    part.scale.y = delta.length() / 20;
    part.quaternion.setFromUnitVectors(y, delta.normalize());
  });
  return part;
}

// SCP-106, the Old Man. His grin rides the tide of the rot. He dives through it and
// reaches out of two fresher holes, and a blow sends his loose face sliding down his skull.
function oldMan(kit: Kit) {
  const { body, joint, move } = kit;
  kit.turn(.15);
  const tar = coat(0x11111f, .32, .055), hide = coat(0x241e31, .23, .045);
  const fold = coat(0x393346, .27, .05), pit = 0x080511, wet = 0x827798;
  const stain = joint(body, 0, -42);
  const slick = joint(stain);
  slick.rotation.x = .34;
  // Keep the flat top inky under the stage's grazing rim light.
  const oil = new THREE.MeshStandardMaterial({ color: pit, metalness: .24, roughness: .24 });
  for (const [r, y, color] of [[54, -.7, 0x9f502e], [51, -.4, 0x421d31], [48, .1, pit]] as const) {
    const puddle = new THREE.LatheGeometry([[0, -.35], [r - 3, -.36], [r, -.1], [r - .4, .3],
      [r - 3, .5], [r * .6, .93], [0, 1.3]].map(([x, y]) => new THREE.Vector2(x, y)), 84);
    const p = puddle.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x);
      const wave = 1 + .08 * sin(6 * a) + .058 * sin(11 * a) + .037 * sin(17 * a);
      p.setXYZ(i, x * wave, p.getY(i), z * wave * .5);
    }
    puddle.computeVertexNormals();
    if (color === pit) slick.add(new THREE.Mesh(puddle.translate(0, y, 0), oil));
    else slick.shape(color, puddle, 0, y, 0);
  }
  for (let i = 0; i < 13; i++) {
    const a = i * 2.4, r = 36 + i % 4 * 6;
    slick.ball(i % 2 ? tar : hide, cos(a) * r, .3, sin(a) * r * .48, 2 + i % 3, 1.3 + i % 3, 2);
  }
  // Low, broken waves follow the neck down.
  const ripples = joint(slick);
  for (const s of sides) {
    ripples.cord(hide, .98, [s * 24, 1, -6], [s * 21, 1.35, 6], [s * 13, 1.9, 13], [s * 2, 1.65, 15]);
    ripples.cord(fold, .57, [s * 22, 1.2, 9], [s * 16, 1.6, 14], [s * 8, 1.52, 17]);
  }
  const back = joint(stain);
  back.shape(tar, loft([[0, 2, 0, 31, 18], [3, 2, 0, 23, 15], [9, 4, 0, 15, 12], [23, 8, 0, 12, 10],
    [35, 10, 0, 15, 12], [45, 10, 0, 21, 14], [52, 9, -2, 21, 14], [58, 8, -2, 17, 12],
    [63, 7, -1, 12, 9], [66, 6, -1, 5, 5], [66, 6, -1, 0, 0]], 36), 0, 0, 0);
  const ribs = joint(back);
  for (let i = 0; i < 4; i++) {
    const y = 40 - i * 5;
    ribs.cord(hide, 1.65, [-2 + i, y, 9], [6, y - 3, 13 - i], [18, y, 11 - i], [24 - i, y + 6, 5]);
  }
  ribs.cord(hide, 3, [-8, 52, 5], [4, 43, 12], [12, 45, 14], [24, 51, 9]);
  back.ball(hide, 6, 56, 0, 12, 14, 12);
  const head = joint(stain);
  kit.face(head);
  head.shape(hide, loft([[-20, 0, 4, 0, 0], [-19, 0, 5, 7, 8], [-16, 0, 4, 12, 11],
    [-9, 0, 2, 15, 14], [-2, 0, 1, 18, 15], [5, 0, 0, 19, 16.5], [12, 0, -1, 18, 16],
    [18, 0, -1, 14, 13], [21, 0, -1, 8, 8], [22, 0, -1, 0, 0]], 40), 0, 0, 0);
  const face = joint(head);
  for (const s of sides) {
    head.ball(hide, 17.5 * s, -2, 0, 3, 5.6, 3.9, -s * .26);
    head.ball(pit, 18.1 * s, -2, 3, 1.6, 3, 1.3);
    const socket = joint(face, 8.4 * s, 2, 14.3);
    socket.rotation.y = s * .43;
    socket.ball(pit, 0, 0, 0, 7.6, 5.7, 2.3, s * .3);
    socket.ball(white, -1.2, -.25, 2.29, 1.68, 1.73, 1.1);
    socket.ball(hide, 0, 4.8, .6, 8, 2.8, 2.1, s * .06);
    socket.cord(fold, .93, [-s * 5, -2, 1], [-s, -4.8, 1.6], [s * 5, -4.2, 1.3]);
    face.ball(fold, 12 * s, -4.5, 11.85, 5.4, 2.4, 3.7, s * .34);
    face.cord(tar, 1.68, [s * 15, -4, 9], [s * 14, -11, 8], [s * 9, -17, 9], [s * 4, -19, 10]);
  }
  for (let i = 0; i < 3; i++) {
    const y = 10 + i * 2.6, z = 15.97 - i * 1.27;
    head.cord(fold, .78, [-12, y + 1, z - 5], [-7, y, z - 1.45], [1, y - 1, z], [8, y, z - 1.91], [12, y + 1, z - 6]);
  }
  face.ball(hide, 0, .6, 16, 2.8, 6.1, 2.4);
  face.ball(fold, -.3, -3.6, 17.2, 3.4, 2.2, 2.8);
  for (const s of sides) face.ball(pit, s * 1.6, -4.6, 19, 1, 1.4, 1, s * .33);
  face.cord(pit, 3.9, [-13, -6.3, 10.7], [-8, -10, 14], [0, -12, 15.1], [8, -10, 14], [13, -6.3, 10.7]);
  for (let i = -5; i <= 5; i++) {
    const y = -10.8 + .19 * i * i, z = 18.4 - .18 * i * i;
    face.box(i % 3 ? cream : 0xebc38c, i * 2.52, y, z, 2.34, 4.1 - .36 * cos(i * 4), 2, i * .125);
    if (Math.abs(i) < 5) face.box(0xc4a381, i * 2.55, y - 3.5, z - .31, 2.14, 1.65, 1.5, i * .14);
  }
  face.cord(hide, 1.32, [-13, -9, 11], [-9, -14, 14], [0, -16.7, 16], [9, -14, 14], [13, -9, 11]);
  head.ball(wet, -8, 15, 10, 3.8, .92, 1.5, .48);
  head.ball(steel, -12, 13, 10.4, 1.1);
  for (const [x, y, z] of [[-14, 10, 9], [15, 12, 8], [16, 9, 8], [18, 6, 3], [-16, -5, 6]] as Point[])
    head.ball(tar, x, y, z, 1.6, 2, 1.9);
  back.cord(hide, 1.5, [1, 29, 6], [1, 15, 9], [-4, 6, 12], [-16, 2, 11]);
  back.cord(hide, 1.8, [19, 30, 4], [16, 14, 6], [17, 6, 8], [24, 2, 9]);
  const dive = (a: number) => Math.min(1, a * 2.28);
  move((t, a, h) => {
    const breath = sin(t * 1.7), low = dive(a);
    oil.emissive.setRGB(h * .82, h * .8, h * .74);
    // The stain stays level as he dives.
    body.rotation.z = body.rotation.x = 0;
    slick.scale.set(1 + .035 * breath + .23 * a, 1, 1 + .06 * breath + .33 * a);
    ripples.scale.setScalar(.82 + .15 * low + .06 * sin(t * 4));
    back.scale.y = (1 - .94 * low) * (.95 + .1 * breath - .12 * h);
    back.scale.x = 1 - .42 * low ** 3;
    ribs.position.z = -14 * low ** 3;
    head.position.set(-10 + 9 * low + 2 * breath, (66 + 2 * breath) * back.scale.y + 15.1 * low, 10 - low * 12);
    head.rotation.set(.1 + .09 * breath, -.08 + .12 * cos(t), .1 + .16 * sin(t * 1.37) - h * .61);
    face.position.set(2.7 * h, -6 * h, h);
    face.rotation.z = -.26 * h;
  });
  // The trails always hang vertically, even as the hand rolls over and the fingers come back up.
  function drip(parent: Piece, at: Point, phase: number, length: number) {
    const stream = joint(stain), drop = joint(stain);
    stream.shape(tar, turn([0, -1], [1.5, -.93], [1.5, -.82], [.85, -.69], [1.12, -.23], [2.4, 0], [0, .04]), 0, 0, 0);
    drop.ball(tar, 0, 0, 0, 1.65, 2.2, 1.65);
    drop.ball(wet, -.6, .7, 1.3, .5, .84, .5);
    move(t => {
      const p = stream.position.set(...at);
      for (let part: THREE.Object3D = parent; part !== stain; part = part.parent!)
        p.multiply(part.scale).applyQuaternion(part.quaternion).add(part.position);
      const fall = (t * .83 + phase) % 1;
      const free = Math.max(0, p.y + .25 * p.z - 2);
      const trail = Math.min(free, length * (.72 + .43 * fall));
      stream.scale.y = Math.max(.01, trail);
      stream.visible = free > 1;
      drop.position.copy(p);
      drop.position.y -= trail + (free - trail) * Math.min(1, 3.4 * fall * fall);
      drop.scale.setScalar(Math.min(1, fall * 16, Math.max(0, 5 - 9 * fall), free / 8));
    });
  }
  drip(head, [10, -15, 9], 0, 10);
  drip(back, [25, 41, 4], .69, 13);
  for (const s of sides) {
    const left = s < 0;
    const shoulder = joint(stain), elbow = joint(stain), wrist = joint(stain);
    shoulder.ball(hide, 0, 0, 0, 8.2, 8, 8);
    elbow.ball(tar, 0, 0, 0, 5.6, 6.3, 5.6);
    const palm = joint(wrist);
    palm.shape(hide, loft([[-3, 0, 0, 0, 0], [-1, 0, 0, 4.7, 4], [5, 0, 0, 8.7, 5.2],
      [10, 0, 0, 9.9, 5.4], [14, 0, 0, 7.8, 3.8], [16, 0, 0, 0, 0]]), 0, 0, 0);
    palm.cord(hide, 2.7, [-s * 6, 4, 0], [-s * 12, 9, 1], [-s * 14, 14, 3]);
    palm.ball(hide, -s * 14, 14, 3, 2.77);
    for (let i = 0; i < 4; i++) {
      const x = i * 4.7 - 7, length = 35 - .15 * x * x + 1.6 * sin(3.7 * i);
      palm.cord(tar, 2, [x, 10, 0], [x * 1.48, 19, 0], [x * 2, length - 3, 2], [x * 1.87, length, 7], [x * 1.75, length - 1, 10]);
      palm.ball(tar, x * 1.75, length - 1, 10, 2.06);
      palm.ball(wet, x * 1.86, length + 1.35, 7, .81, .91, 1);
      palm.ball(fold, x * 1.48, 19, 0, 2.4, 2.65, 2.4);
      for (const z of sides) palm.cord(fold, .93, [x * .38, 0, 3.4 * z], [x * .95, 10, 4.4 * z], [x * 1.24, 15, 1.5 * z]);
    }
    // Behind a card of the hand (2026-12-23; mechanics/cage/foes/scp_106.ts), his near arm is in the wall up to the elbow:
    // a hole of rot stands open in the air where it goes in.
    const hole = joint(stain);
    if (left) {
      hole.ball(0x9f502e, 0, 0, 0, 8.4, 19, 9);
      hole.ball(0x421d31, .6, 0, 1.4, 7.2, 17, 9);
      hole.ball(pit, 1.2, 0, 2.8, 5.8, 14.6, 9);
    }
    move((t, a) => {
      const low = dive(a), rise = Math.max(0, (a - .31) / .69), sway = sin(t * 2 + s);
      shoulder.position.set(8 + s * 16, 49 * back.scale.y, 1);
      elbow.position.set(left ? -23 - low * 8 : 43 - low * 11, (left ? 25 : 39) * back.scale.y, 3);
      wrist.position.set((left ? -35 : 39) - rise * 2,
        (left ? 36 : 40) * back.scale.y + rise * (left ? 27 : 42), 10 + rise * 11);
      const size = 1 - .66 * Math.min(low ** 3, (1 - rise) ** 3);
      shoulder.scale.setScalar(1 - .98 * low ** 3);
      elbow.scale.setScalar(1 - .98 * low ** 3);
      palm.scale.setScalar(size);
      const sweep = left ? .53 + .65 * rise : -.15 + .39 * low + .45 * rise;
      palm.rotation.set(.27 + (left ? .17 + .18 * sway : 2.81 * (1 - low)), -.21 - .15 * sway, sweep + .12 * sway);
      const gone = left ? kit.wears('in_wall', t) * (1 - low) : 0;
      wrist.position.lerp(new THREE.Vector3(elbow.position.x - 6, elbow.position.y + 3, elbow.position.z), gone);
      palm.scale.multiplyScalar(1 - .999 * gone);
      hole.visible = gone > .02;
      hole.position.set(elbow.position.x - 7, elbow.position.y + 2, elbow.position.z);
      hole.scale.setScalar(Math.max(.01, gone * (1 + .05 * sway)));
      upper.scale.x = upper.scale.z = 1 - .999 * low ** 3;
      upper.visible = low < 1;
      lower.scale.x = lower.scale.z = .44 + .56 * size;
    });
    const upper = span(kit, stain, shoulder, elbow), lower = span(kit, stain, elbow, wrist);
    drip(palm, left ? [-7, 9, 1] : [4, 17, 1], left ? .35 : .87, left ? 18 : 13);
    drip(palm, left ? [-13, 24, 2] : [-5, 11, 1], left ? .78 : .2, left ? 9 : 17);
    const boil = joint(stain);
    boil.shape(tar, turn([0, -1], [14, -.5], [12, 0], [7, 2], [5, 6], [0, 7]), 0, 0, 0);
    move((_, a) => {
      boil.position.set(elbow.position.x, 0, 3);
      boil.scale.setScalar(dive(a) ** 3);
    });
    upper.shape(tar, turn([0, -1], [6.8, 0], [7.5, 6], [5.4, 17], [5.4, 20], [0, 20]), 0, 0, 0);
    lower.shape(tar, turn([0, 0], [5.4, 0], [6.3, 6], [4.6, 18], [4.6, 21], [0, 21]), 0, 0, 0);
  }
}

/** By kind, the key behind `enemy/` and `beast_`. */
export const ACT_TWO_ELITES: Readonly<Record<string, Build>> = {
  a2_scp_106: oldMan,
};
