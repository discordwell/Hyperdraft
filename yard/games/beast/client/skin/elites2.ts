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

// SCP-049, the Plague Doctor. He inclines his beak to consider the case, offers one gloved
// fingertip as the cure, and catches the brim of his hat in offended surprise.
function doctor(kit: Kit) {
  const { body, move, joint } = kit;
  kit.turn(.25);
  const cloth = 0x19192c, silk = 0x302d50, piping = 0x5d648c, glove = 0x131327;
  const bone = 0xffedca, lens = coat(0x100f22, .3, .04);
  body.shape(cloth, loft([[-51, 3, -2, 0, 0], [-51, 3, -2, 24, 19], [-49, 3, -2, 24, 19],
    [-33, 1, 0, 18, 15], [-9, 0, 0, 12, 10], [8, 0, 0, 14, 10], [17, 0, 0, 15, 11], [21, 0, 0, 0, 0]], 72, .108), 0, 0, 0);
  for (const s of sides) {
    body.cord(piping, .74, [s * 2, 9, 10], [s * 2, -10, 10], [s * 3, -30, 14.1], [s * 6, -50, 16.9]);
  }
  for (const y of [-9, -16, -23]) {
    body.box(antique, 0, y, 8.6 - y * .2, 7, 1.55, 1.3);
    body.ball(brass, 2.5, y, 9.3 - y * .2, 1.2);
  }
  body.shape(silk, loft([[4, 0, 0, 0, 0], [4, 0, 0, 21, 15], [5, 0, 0, 22, 15.5], [13, 0, 0, 20, 14],
    [18, 0, 0, 16, 12], [22, 0, 0, 8, 9], [22, 0, 0, 0, 0]], 64, .06), 0, 0, 0);
  body.shape(cloth, turn([0, 9], [20, 9], [21, 10], [18, 16], [14, 20], [10, 22], [0, 23]).scale(1, 1, .75), 0, 0, 0);
  body.cord(brass, .64, [-9, 12, 13], [-6, 9, 15], [0, 7.5, 16], [6, 9, 15], [9, 12, 13]);
  for (const s of sides) body.ball(brass, s * 9, 12, 13, 1.8);
  const vial = joint(body, 0, 8, 16.6);
  vial.shape(pool, turn([0, -11], [2, -10.6], [2.8, -9], [2.8, -6], [1.5, -4], [1.5, -2], [0, -2]), 0, 0, 0);
  vial.shape(brass, new THREE.CylinderGeometry(2, 2, 3, 12), 0, -1.6, 0);
  vial.ball(white, -.9, -7, 2.6, .52, 1.6, .4);
  const head = joint(body, -2, 30, 3);
  head.shape(cloth, loft([[-16, 0, -3, 0, 0], [-15, 0, -3, 12, 12], [-10, 0, -2, 15, 14],
    [0, 0, -1, 16, 16], [10, 0, -1, 15, 15], [14, 0, -1, 0, 0]], 36), 0, 0, 0);
  head.shape(bone, loft([[-13, 0, 9, 0, 0], [-12, 0, 9, 7, 7], [-7, 0, 9, 12, 9],
    [0, 0, 8, 14.5, 11], [7, 0, 7, 14, 10], [11, 0, 6, 11, 8], [13, 0, 6, 0, 0]], 32), 0, 0, 0);
  head.shape(bone, loft([[8, 0, 4, 10, 9], [15, 0, 4, 10, 8.6], [19, 0, 4, 8, 7.8], [25, 0, 4, 6, 6],
    [31, 0, 6, 4, 4.4], [36, 0, 9, 2.6, 3.5], [39, 0, 12, 1.2, 2.3], [40.5, 0, 16, 0, 0]]).rotateX(PI / 2), 0, 0, 0);
  for (const s of sides) {
    const eye = joint(head, s * 8.4, 2.2, 15.4);
    eye.rotation.y = s * .55;
    eye.ball(cloth, 0, 0, 0, 7.1, 7.3, 3.4);
    eye.ring(antique, 0, 0, 2.3, 5.8, .66);
    eye.ball(lens, 0, 0, 2.2, 5.55, 5.65, 2.6);
    eye.ball(white, -.9, 2.1, 4.42, 1.3, 1.1, .46);
    eye.ball(pool, 1.4, 1.3, 4.67, .5);
    for (let i = 0; i < 3; i++) head.ball(cloth, s * (7.6 - i * .98), -5.7, 19 + 3 * i, .84);
    head.cord(0xb07d5b, .38, [s * 9, -7.3, 15], [s * 7, -8, 20], [s * 4.5, -8, 26], [s * 2.2, -9.6, 34], [s * .4, -13, 39]);
  }
  const hat = joint(head, 0, 11);
  hat.shape(cloth, turn([0, -1.4], [18, -1.4], [28, -.65], [30, .4], [30, 1.1], [27, 1.5], [16, 1.4],
    [15.2, 5], [15, 12], [14, 13.6], [12, 14], [0, 13.7]), 0, 0, 0);
  hat.ring(piping, 0, .6, 0, 29.8, .53, PI / 2);
  hat.shape(0x7e3943, new THREE.CylinderGeometry(15.5, 16.1, 4.7, 32), 0, 4.1, 0);
  const buckle = joint(hat);
  buckle.rotation.y = .72;
  buckle.box(brass, 0, 4.1, 15.8, 7.4, 5, 1.8);
  buckle.box(cloth, 0, 4.1, 16.8, 4.8, 2.7, 1.4);
  const shoulder = joint(body, -14, 12), elbow = joint(body), hand = joint(body);
  hand.ball(glove, -3, 0, 0, 6.4, 5.3, 4.4);
  const finger = joint(hand, -6, 3.3, 0);
  finger.cord(glove, 1.87, [0, 0, 0], [-6, .7, 0], [-13, -.1, 1]);
  finger.ball(glove, -13, -.1, 1, 1.88);
  for (let i = 0; i < 3; i++) hand.ball(glove, -8 + i * 1.5, .2 - i * 2.4, 1, 3.4, 1.86, 2.8, .28);
  hand.ball(glove, -4, .7, 3, 4.8, 2.1, 2.5, .48);
  const bag = joint(body, 28, -15, 9);
  body.cord(cloth, 6, [14, 12, 1], [21, -4, 2], [26, -13, 8]);
  body.ball(silk, 25, -11, 7, 6.4, 4, 6.4, .47);
  bag.ball(glove, 0, -1, 0, 6, 5.5, 5);
  const casework = joint(bag, 0, 0, -3.5);
  casework.cord(antique, 1.55, [-6, -11, 0], [-6, -4, 0], [0, -2, 0], [6, -4, 0], [6, -11, 0]);
  casework.box(0x261c2b, 0, -20, 0, 29, 16, 16);
  casework.box(0x443141, 0, -15, 0, 28, 8, 15);
  for (const s of sides) {
    casework.cord(0x895047, .77, [s * 9, -11, 4], [s * 10, -14, 7.6], [s * 10, -25, 8], [s * 9, -27.7, 4]);
    casework.box(antique, s * 11, -26.7, 0, 6, 3, 15);
  }
  casework.box(antique, 0, -11, 0, 24, 3, 11);
  casework.box(brass, 0, -13, 7, 5, 6, 2);
  bag.cord(0x8a4c30, 1.36, [21, -35, 7], [6, -9, 6], [2, -2, 4], [-3, 7, 3]);
  bag.ball(brass, 21, -35, 7, 1.7);
  bag.ball(brass, -3, 7, 3, 3.5);
  for (let i = 0; i < 3; i++) bag.ball(glove, -3 + i * 3, -1 - i * .5, 4, 1.85, 3.3, 2.3, -.11);
  move((t, attack, h) => {
    const a = attack * (1.65 - .65 * attack);
    const study = Math.tanh(1.6 * sin(t * 2.1)), lift = Math.min(1, h * 2.8);
    vial.rotation.z = .13 * study - .44 * a + .55 * h;
    head.rotation.set(.06 - a * .16, -.59 + study * .21, .2 * study * (1 - lift) - lift * .04);
    head.position.x = -2 - 3 * a + 2 * h;
    hat.rotation.z = -.03 - lift * .11;
    elbow.position.set(-21 - a * 11 - lift * 12, -6 + a * 12 + lift * 19, 2);
    hand.position.set(-23 - 18 * a - 8 * lift, -8 + sin(t * 2) + 6 * a + 44 * lift, 10);
    hand.rotation.set(0, .94 * (1 - a) * (1 - lift), -.84 * (1 - a) - lift * .75);
    finger.rotation.z = (.6 - lift * 1.84) * (1 - a);
    bag.rotation.z = .045 * (1 + sin(t * 2)) + .18 * a - .08 * h;
  });
  const upper = span(kit, body, shoulder, elbow), lower = span(kit, body, elbow, hand);
  upper.ball(cloth, 0, 10, 0, 6, 15, 6);
  lower.shape(cloth, turn([0, -4], [4, -3], [5.6, 0], [6, 8], [7, 18], [6, 20], [0, 20]), 0, 0, 0);
  lower.shape(silk, turn([0, 14], [7, 14], [7.6, 19], [7, 20], [0, 20]), 0, 0, 0);
  lower.ring(brass, 0, 17, 0, 7.3, .63, PI / 2);
}

/** By kind, the key behind `enemy/` and `beast_`. */
export const ACT_TWO_ELITES: Readonly<Record<string, Build>> = {
  a2_scp_049: doctor,
};
