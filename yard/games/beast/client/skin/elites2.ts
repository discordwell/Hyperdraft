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

// The Cured Patient, one of the office staff. His sock trails a beat behind the good shoe.
// He pitches after his dangling hands, then reels back with tie and pass flying.
function patient(kit: Kit) {
  const { body, joint, move } = kit;
  const skin = 0xa2afb2, shade = 0x667482, shirt = 0xece8d9, pants = 0x403550;
  const hair = 0x502c30, thread = 0x140e22, tie = 0xce3552, strap = 0x067779;
  kit.turn(.46);
  const chest = joint(body, 0, -13);
  chest.shape(shirt, loft([[-4, 0, 0, 0, 0], [-1, 0, 1, 13, 10], [4, 0, 2, 16, 12],
    [10, 0, 2, 15, 11], [19, 0, 0, 13, 10], [25, 0, 0, 16, 10], [29, 0, -1, 12, 8], [31, 0, 0, 0, 0]]), 0, 0, 0);
  body.ball(pants, 0, -14, 0, 14, 8, 10);
  body.shape(ink, new THREE.CylinderGeometry(14, 14, 4, 24).scale(1, 1, .81), 0, -13, 1);
  body.box(steel, 0, -13, 12, 7, 4.4, 2);
  body.box(ink, 0, -13, 13, 4.5, 2.6, 1);
  chest.ball(skin, 0, 30, 1, 7, 10, 6);
  const head = joint(chest, -2, 44, 5);
  head.shape(skin, loft([[-17, -1, 5, 0, 0], [-16, -1, 5, 8, 8], [-13, -1, 4, 12, 10], [-7, 0, 2, 15, 13],
    [1, 0, 0, 17.5, 15], [10, 0, 0, 17, 14], [15, 0, 0, 13, 11], [18, 0, 0, 0, 0]], 32), 0, 0, 0);
  head.ball(hair, 0, 9, -4, 18, 11, 13);
  head.ball(hair, -6, 15, 6, 14, 6.5, 10, .29);
  head.ball(hair, 11, 12, 5, 7, 6, 8, -.4);
  head.shape(hair, loft([[14, 0, 0, 5, 7], [19, 0, 1, 5.4, 5], [22, 4, 2, 3, 4],
    [23, 8, 3, 1.8, 2.4], [22.5, 11, 5, 0, 0]]), 0, 0, 0);
  head.ball(0x814439, -6, 16.4, 15.36, 6.7, .78, 1.14, .32);
  const eyes = joint(head);
  for (const s of sides) {
    head.ball(skin, s * 16.2, -2.5, 1, 3.5, 4.6, 3.1);
    head.ball(shade, s * 17, -2.4, 3.1, 1.7, 2.7, 1.5);
    head.ball(hair, s * 15, 7, 4, 2.8, 8.7, 5.6, s * .17);
    const x = s * 7, y = s * .72;
    head.ball(shade, x, y - 1, 13.1, 6.1, 6.1, 2.2);
    const eye = joint(eyes, x, y, 14);
    eye.rotation.y = s * .35;
    eye.ball(thread, 0, 0, 0, 5.6, 5.3, 2.6);
    eye.ball(white, 0, -.27, .6, 4.85, 4.16, 2.43);
    eye.ball(ink, -1.55, -.5, 2.7, 1.31, 1.73, .86);
    eye.ball(skin, 0, 3, 1.5, 5.2, 1.96, 2.5, -s * .22);
    head.ball(hair, x, y + 5.5, 14.4, 4, .94, 1, -s * .3);
  }
  head.ball(0x938892, -.6, -3.7, 15.8, 3.2, 3.1, 3.8, -.32);
  const mouth = joint(head, -2, -10.8, 14);
  mouth.ball(thread, 0, 0, 0, 4.6, 3.6, 1.6, -.19);
  mouth.box(cream, 1.1, 1.8, 1.2, 2.7, 2.15, 1, -.22);
  head.cord(thread, .66, [3, -14, 12], [8, -10, 12.8], [12, -7, 10.2], [16, -4, 5]);
  for (const [x, y, z] of [[5, -12.4, 12.8], [8.4, -9.7, 12.8], [11.6, -7.4, 10.6], [14.4, -5.4, 7.5]] as Point[]) {
    head.ball(thread, x, y, z, .89, 2.6, 1.2, .62);
  }
  head.cord(thread, .68, [-13, 6, 9.4], [-5, 8, 14], [5, 10, 13.6], [12, 13, 8]);
  for (let i = -2; i <= 2; i++) head.ball(thread, i * 3, 9 + i * .68, 14 - i * i * .26, .81, 2.1, 1, .28);

  const necktie = joint(chest, 0, 22, 11);
  necktie.box(tie, 0, 0, 0, 6.5, 5.5, 4, -.14);
  necktie.shape(tie, loft([[-24, 0, 0, 0, 0], [-20, 0, 0, 3.9, 1.2], [-2, 0, 0, 1.7, 1.3], [0, 0, 0, 0, 0]], 10), 0, 0, 0);
  for (const s of sides) {
    chest.box(white, s * 5, 25, 9.4, 6.3, 9.6, 3, -s * .56);
    chest.cord(strap, .91, [s * 7, 29, 2], [s * 8, 25, 10], [s * 5 + 4, 16, s < 0 ? 14 : 10], [9, 10, 13]);
  }
  const pass = joint(chest, 9, 10, 13);
  pass.box(white, 0, -5.5, 0, 10.4, 11, 1.5);
  pass.box(strap, 0, -2, .7, 10.5, 2.9, 1);
  pass.ball(ink, -2, -6, 1, 1.45);
  pass.box(ink, -2, -8, 1, 3.8, 2, 1);
  for (const y of [-6, -8]) pass.box(shade, 2.1, y, 1, 3, .86, .55);

  for (const s of sides) {
    const arm = joint(chest, s * 14, 24, 3);
    arm.ball(shirt, 0, 0, 0, 6.2, 6.4, 6.6);
    arm.shape(shirt, loft([[0, 0, 0, 6, 6], [8, s * 4, 3, 5.7, 6], [13, s * 5, 4, 5.2, 5],
      [16, s * 6, 4, 6.2, 6.2], [20, s * 6, 4, 5.8, 5.6], [20, s * 6, 4, 0, 0]]).rotateX(PI / 2), 0, 0, 0);
    arm.shape(white, new THREE.CylinderGeometry(6, 6.4, 4, 18).rotateX(PI / 2), s * 6, -4, 19);
    arm.shape(skin, new THREE.CylinderGeometry(3.5, 4.6, 19, 18).rotateX(PI / 2), s * 6, -4, 29);
    if (s < 0) {
      arm.shape(white, new THREE.CylinderGeometry(4.4, 4.4, 4, 16).rotateX(PI / 2), s * 6, -4, 35);
      arm.ring(tie, s * 6, -4, 34, 4.35, .59);
    } else {
      arm.ring(thread, s * 6, -4, 29, 4.24, .68);
      for (let i = 0; i < 8; i++) arm.ball(thread, s * 6 + 4.24 * cos(i * PI / 4), -4 + 4.24 * sin(i * PI / 4), 29, .73, .73, 2.4);
    }
    const palm = kit.hand(arm, [s * 6, -4, 39], .65, skin, s);
    const leg = joint(body, s * 6, -15);
    leg.shape(pants, loft([[-26, 3 * s, 1, 0, 0], [-26, 3 * s, 1, 6.2, 6.4], [-22, 3 * s, 2, 6, 6],
      [-14, s * 2, 6, 5.8, 6.8], [-9, s, 4, 6.1, 7], [0, 0, 0, 7, 7], [4, 0, 0, 5, 5]]), 0, 0, 0);
    const foot = joint(leg, 3 * s, -27, 1);
    if (s < 0) {
      foot.shape(thread, turn([0, -7], [6.7, -7], [7.8, -6.4], [7.8, -4], [7, -3.5], [0, -3.5])
        .scale(1, 1, 1.81), 0, 0, 4);
      foot.ball(ink, 0, -2, 5, 7.4, 4.7, 13);
      foot.ball(ink, 0, .5, 0, 7, 6, 8);
      for (const z of [6, 9]) foot.box(shade, 0, 2.5, z, 8, 1.4, 1.3);
    } else {
      foot.ball(cream, 0, -.4, 0, 4.7, 7.8, 5);
      foot.ball(cream, 0, -5, 4.5, 5, 3.3, 10);
      foot.ball(tie, 0, -5, 11.2, 4.6, 3.26, 4.5);
      foot.ring(tie, 0, -1.3, 0, 4.7, .76, PI / 2);
    }
    move((t, a, h) => {
      const step = sin(t * 3.4);
      arm.rotation.set(s * .37 - a * (.37 - s * .12) + .08 * step + h * .53, -.68 - s * .17 - a * .13, s * .14);
      arm.scale.z = 1 + (s > 0 ? .06 + a * .14 : 0);
      palm.rotation.set(2.77 - a * 1.39 + .2 * sin(t * 3.4 + s), -.35 + .24 * s, s * .25 * a);
      leg.rotation.set(s * (.27 + step * .14 + a * (s < 0 ? .21 : .49)), 0, s * .13 + (s > 0 ? .45 * a : 0));
      foot.rotation.x = s > 0 ? .34 + .2 * step + .11 * a : .31 + .05 * step;
      leg.position.y = -16 + Math.max(0, s * step) * 2 + (s > 0 ? 8 + 2 * a : -2 * a);
    });
  }
  move((t, a, h) => {
    const step = sin(t * 3.4);
    chest.rotation.z = .19 + .07 * step + a * .32 - .53 * h;
    head.rotation.z = .24 + sin(t * 3.4 - 1) * .12 - a * .57 + .46 * h;
    head.rotation.y = .08 - .17 * step;
    mouth.scale.y = .86 + .23 * step + .3 * a;
    eyes.scale.y = 1 - .93 * h;
    pass.rotation.set(-.28 - .34 * a - .72 * h, .19, .32 * step + .53 * a);
    necktie.rotation.set(-.23 - .5 * a, 0, -.04 + .12 * step - h);
  });
}

/** By kind, the key behind `enemy/` and `beast_`. */
export const ACT_TWO_ELITES: Readonly<Record<string, Build>> = {
  a2_scp_049: doctor,
  a2_patient: patient,
};
