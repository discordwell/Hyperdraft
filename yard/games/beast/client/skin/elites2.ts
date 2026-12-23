import * as THREE from 'three';
import type { Build, Kit, Piece, Point } from './kit.ts';
import type { Stance } from './foe-acts.ts';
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
    // Writing a full slip down (2026-12-23; mechanics/cage/foes/scp_049.ts): his beak over it, his finger along its lines.
    const writes = kit.wears('writes', t);
    head.rotation.x += .3 * writes;
    head.rotation.y += -.12 * writes;
    hand.position.x += (-7 + 4.5 * sin(t * 9)) * writes;
    hand.position.y += (9 + 1.6 * sin(t * 23) - 5 * (.5 + .5 * sin(t * 1.4))) * writes;
    hand.rotation.z += .5 * writes;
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
      // Before a blow both his arms are up over his head.
      const up = kit.stands('cocks', t);
      arm.rotation.set(s * .37 * (1 - up) - a * (.37 - s * .12) + .08 * step * (1 - up) + h * .53 - 1.75 * up, (-.68 - s * .17) * (1 - up) + s * .45 * up - a * .13, s * .14);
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

// SCP-914, the Clockworks. Each tick travels through three gears and the overhead belt.
// The selector whips to Rough and the output flies open. A blow skips a tooth on the little pinion.
function clockworks(kit: Kit) {
  const { body, joint, move } = kit;
  kit.turn(.105);
  const copper = coat(0xbe5932, .32, .13), bronze = coat(0x733729, .29, .09);
  const gold = coat(0xffce63, .32, .19), enamel = 0x15505a, black = 0x1b1728;
  const amber = coat(0xff9232, .07, .74), red = coat(0xf72c20, .17, .26);
  function disc(part: Piece, color: number, x: number, y: number, z: number, r: number, d: number, n = 24) {
    part.shape(color, new THREE.CylinderGeometry(r, r, d, n).rotateX(PI / 2), x, y, z);
  }
  // The only painted parts are the lettering plates. Keep their geometry in the headless cast too.
  function plate(part: Piece, geometry: THREE.BufferGeometry, x: number, y: number, z: number,
    height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
    const material = new THREE.MeshBasicMaterial({ color: cream });
    if (typeof document !== 'undefined') {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#ffedbf';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#271421';
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'center';
        draw(ctx);
        material.color.setHex(0xffffff);
        material.map = new THREE.CanvasTexture(canvas);
        material.map.colorSpace = THREE.SRGBColorSpace;
      }
    }
    const lettering = new THREE.Mesh(geometry, material);
    lettering.position.set(x, y, z);
    part.add(lettering);
  }
  // All pitch radii use the same module. The rim steps through root, flank, tip and back,
  // with a small bevel on the forward edges to pick up the stage light.
  const pitchRadiusPerTooth = 1.18;
  function wheel(x: number, y: number, teeth: number, color: number) {
    const gear = joint(body, x, y, 2), r = pitchRadiusPerTooth * teeth;
    const points = [], indices = [];
    const profile = [[-.5, -2.56], [-.30, -2.56], [-.24, .1], [-.115, 2.15],
      [.115, 2.15], [.24, .1], [.30, -2.56]] as const;
    for (let tooth = 0; tooth < teeth; tooth++) {
      for (const [offset, depth] of profile) {
        const a = 2 * PI * (tooth + offset) / teeth, edge = r + depth, inside = r - 5.5;
        const k = points.length / 3, next = (k + 6) % (teeth * profile.length * 6);
        for (const [rad, z] of [[inside, -2], [edge, -2], [edge, 1.48], [edge - .56, 2.2],
          [inside + .42, 2.2], [inside, 1.6]] as const) points.push(cos(a) * rad, sin(a) * rad, z);
        for (let i = 0; i < 6; i++) {
          const j = (i + 1) % 6;
          indices.push(k + i, next + i, k + j, k + j, next + i, next + j);
        }
      }
    }
    const rim = new THREE.BufferGeometry();
    rim.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
    rim.setIndex(indices);
    rim.computeVertexNormals();
    gear.shape(color, rim, 0, 0, 0);
    const count = teeth === 20 ? 6 : 4;
    for (let i = 0; i < count; i++) {
      const a = 2 * PI * i / count;
      gear.shape(color, new THREE.BoxGeometry(r - 5, 3.1, 3.6), cos(a) * (r - 5) / 2, sin(a) * (r - 5) / 2, 0, a);
    }
    gear.shape(bronze, new THREE.TorusGeometry(r - 4.1, .56, 5, 48), 0, 0, 2.16);
    disc(gear, bronze, 0, 0, 0, 5.8, 6);
    disc(gear, gold, 0, 0, 3, 4.2, 3, 8);
    disc(gear, black, 0, 0, 5, 2.5, 2, 6);
    if (teeth === 20) {
      gear.ring(antique, 0, 0, 1.9, 9, .91);
      for (let i = 0; i < 6; i++) {
        const a = PI * i / 3;
        gear.ball(gold, 15.8 * cos(a), 15.8 * sin(a), 1.65, 1.17);
      }
    }
    body.cord(bronze, 3.2, [x, y, 1], [x, y, -9], [x, 0, -9]);
    body.shape(copper, turn([0, 6], [5.2, 6], [5.2, 17], [4.5, 19], [0, 19]), x, 0, -9);
    return gear;
  }
  const main = wheel(-15, 42, 20, brass);
  const leftAngle = PI + .39, rightAngle = -.215;
  function driven(teeth: number, angle: number) {
    const distance = (20 + teeth) * pitchRadiusPerTooth;
    return wheel(main.position.x + distance * cos(angle), main.position.y + distance * sin(angle), teeth, gold);
  }
  body.cord(bronze, 2.25, [-47, 29, -7], [-15, 42, -7], [25, 34, -7]);
  const small = driven(10, leftAngle), drive = driven(14, rightAngle);
  const pulley = joint(body, 49, 43, 2);
  const dx = pulley.position.x - drive.position.x, dy = pulley.position.y - drive.position.y;
  const slope = Math.atan2(dy, dx);
  for (const hub of [drive, pulley]) {
    disc(hub, bronze, 0, 0, 5.5, 7.3, 3.8);
    disc(hub, copper, 0, 0, 7.7, 6.1, 1.4);
    disc(hub, brass, 0, 0, 9, 3.6, 2, 6);
    hub.ball(black, 1.5, 0, 10, 1);
    body.shape(black, new THREE.TorusGeometry(7.4, 1.34, 7, 20, PI),
      hub.position.x, hub.position.y, 8, slope + (hub === drive ? .5 : -.5) * PI);
  }
  for (const s of sides) {
    const x = -s * 7.4 * sin(slope), y = s * 7.4 * cos(slope);
    body.cord(black, 1.34, [drive.position.x + x, drive.position.y + y, 8], [49 + x, 43 + y, 8]);
  }
  body.cord(bronze, 3.3, [49, 43, 5], [49, 43, -3], [49, 4, -3]);
  const wire: Point[] = [];
  for (let i = 0; i <= 60; i++) wire.push([49 + 6 * cos(i * PI / 6), 11 + i * .44, -3 + 6 * sin(i * PI / 6)]);
  body.cord(copper, 1.48, ...wire);
  // Paired steam chests. Wisps expand, drift and fade out below the crown of the main wheel.
  for (const s of sides) {
    const x = s < 0 ? -55 : 36, top = s < 0 ? 42 : 46;
    body.shape(bronze, turn([0, 5], [4.6, 5], [4.6, top], [0, top]), x, 0, -9);
    body.shape(copper, turn([0, -7], [5.6, -7], [5.6, -4], [6.8, -3], [6.8, 1], [0, 1]), x, top, -9);
    body.ring(brass, x, top, -9, 6.5, .86, PI / 2);
    for (let i = 0; i < 4; i++) {
      const puff = joint(body);
      const fog = new THREE.MeshStandardMaterial({ color: 0xd7f8fc, transparent: true, depthWrite: false });
      puff.add(new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), fog));
      move((t, a) => {
        const age = (i * .25 + .56 * t + .14 * s + 1 + a * .91) % 1;
        puff.position.set(x + age * (sin(7 * age + t) * 6 + 8 * s * a), top + age * (18 + 11 * a), -9);
        const size = 2 + age * (6 + 5 * a);
        puff.scale.set(size, size * 1.23, size);
        fog.opacity = (1 - age ** 2) * (.55 + .38 * a);
      });
    }
  }
  body.box(bronze, 0, -25, -4, 116, 50, 20);
  body.box(copper, 0, -21, 4, 60, 61, 17);
  body.box(bronze, 0, -50, 0, 124, 7, 34);
  body.box(brass, 0, -47, 0, 126, 3, 36);
  const output = joint(body, 57.3, -23, 17);
  output.box(black, -13.3, 0, -.5, 21, 39, 2);
  for (const y of [-14, 14]) output.box(antique, -13.3, y, -1.7, 18, 2.4, 2.3);
  output.ring(antique, -13.3, 8, -2, 5.8, 1.24);
  for (const s of sides) {
    const x = s * 44;
    body.cord(antique, 2.5, [x, 4, -6], [s * 35, 17, -6], [s * 26, 18, -6], [s * 19, 7, -6]);
    body.box(black, x, -54, 0, 35, 6, 32);
    body.box(copper, x, -50, 0, 37, 4.7, 38);
    body.box(bronze, x, -19, 0, 34, 60, 32);
    body.box(black, x, -23, 14, 28, 49, 4);
    for (const side of sides) {
      body.shape(copper, turn([0, -24], [3.9, -24], [3.9, -20], [2.9, -19], [2.9, 18], [4, 19],
        [4, 23], [0, 23]), x + side * 14.6, -23, 14);
    }
    if (s > 0) {
      for (let i = 0; i < 5; i++) body.box(pool, x + i * 4 - 8, -23, 16, 1.7, 38, 1);
      for (const y of [-39, -7]) body.box(antique, x, y, 16.5, 22, 1.5, 1.2);
    }
    body.box(brass, x, 5, 0, 36, 13, 38);
    body.box(antique, x, 11.6, 0, 34, 3.5, 35);
    body.box(black, x, 5, 19, 31, 10.4, 2);
    const title = s < 0 ? 'INTAKE' : 'OUTPUT';
    plate(body, new THREE.PlaneGeometry(28, 7.7), x, 5, 20.1, 136, ctx => {
      ctx.font = '900 121px sans-serif';
      ctx.fillText(title, 256, 75, 482);
    });
    const door = s > 0 ? joint(output, -13.3) : joint(body, x, -23, 17);
    door.box(enamel, 0, 0, 1.8, 24, 45, 4);
    door.box(black, 0, -5, 3.9, 19, 29, 1.4);
    door.box(enamel, 0, -5, 4.5, 16, 27, 1.4);
    disc(door, bronze, 0, 8, 5, 10, 3);
    disc(door, black, 0, 8, 7, 8, 2);
    door.ring(brass, 0, 8, 8, 8.4, 1.25);
    disc(door, s < 0 ? amber : pool, 0, 8, 8.2, 5.6, .8);
    for (const bar of [-2.3, 2.3]) door.box(black, bar, 8, 9, 1.65, 13, 1.8);
    for (let i = 0; i < 3; i++) door.box(black, 0, -9 - i * 3.5, 5.4, 13, 1.7, 1.3);
    door.ball(brass, -s * 7.2, -4.4, 6.2, 2.3);
    for (const y of [-15, 15]) door.box(brass, s * 11.6, y, 3, 3.8, 7.5, 4.8);
  }
  disc(body, bronze, 0, -14, 13, 29.5, 10, 48);
  body.ring(brass, 0, -14, 18.5, 26.7, 2.4);
  const step = .72;
  plate(body, new THREE.CircleGeometry(25, 64), 0, -14, 19.3, 512, ctx => {
    ctx.translate(256, 256);
    ctx.strokeStyle = '#9c5540';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 239, 0, 2 * PI);
    ctx.stroke();
    for (const [i, word] of ['Rough', 'Coarse', '1:1', 'Fine', 'Very Fine'].entries()) {
      ctx.save();
      ctx.rotate((i - 2) * step);
      ctx.fillStyle = i === 0 ? '#971f0e' : '#25161d';
      ctx.font = '900 47px sans-serif';
      ctx.fillText(word, 0, -203, 139);
      ctx.fillRect(-6, -169, 12, 32);
      ctx.restore();
    }
    for (let i = -10; i <= 10; i++) {
      ctx.save();
      ctx.rotate(i * step / 5);
      ctx.fillRect(-2.4, -169, 4.8, 14);
      ctx.restore();
    }
  });
  const knob = joint(body, 0, -14, 21);
  // How far each setting is from 1:1, by the way the machine stands on it; on 1:1 its output is ajar, or gapes.
  const settings: readonly (readonly [Stance, number])[] = [['rough', -2], ['coarse', -1], ['ajar', 0], ['gapes', 0], ['fine', 1], ['veryFine', 2]];
  let dial: number | null = null;
  knob.box(red, 0, 8, .6, 4.6, 13, 3);
  knob.shape(red, new THREE.ConeGeometry(5.7, 7.8, 4), 0, 13.3, 1);
  disc(knob, bronze, 0, 0, 2, 10.3, 5);
  disc(knob, brass, 0, 0, 5, 9.3, 6, 16);
  disc(knob, black, 0, 0, 8, 7.3, 4);
  knob.box(gold, 0, 0, 11, 4.4, 13.6, 4.2);
  const key = joint(body, 0, -31.8, 21);
  key.scale.setScalar(.73);
  disc(body, bronze, 0, -31.8, 20, 4.1, 1.6);
  disc(body, black, 0, -31.8, 21, 3.1, 1.6);
  disc(key, antique, 0, 0, 3, 1.55, 7);
  for (const s of sides) key.ring(antique, s * 4.2, 0, 6, 4, 1.3);
  for (const x of [-21, 21]) disc(body, gold, x, -40, 13, 2.66, 2.8, 6);
  move((t, a, h) => {
    const beat = t * 2, tick = Math.floor(beat) + Math.min(1, (beat % 1) * 4);
    const travel = 2 * PI * (tick * .5 + a * a * 10);
    main.rotation.z = -travel / 20;
    key.rotation.z = .25 + travel / 8;
    const slip = Math.min(1, Math.max(0, (h - .28) / .44));
    // The two contact angles add up to half a tooth, whatever the time or lunge.
    small.rotation.z = leftAngle + PI + (20 * leftAngle + travel - PI + slip * PI * 2) / 10;
    small.position.z = 2 + 7 * sin(PI * h);
    drive.rotation.z = rightAngle + PI + (20 * rightAngle + travel - PI) / 14;
    pulley.rotation.z = drive.rotation.z;
    // It turns from the setting it was on to the one it is on, and stays there; with no fight to say one, it goes to and fro.
    const select = Math.min(1, a * 1.55);
    let held = 0, sum = 0;
    for (const [so, at] of settings) {
      const part = kit.stands(so, t);
      held += part;
      sum += part * at;
    }
    if (held > 0) dial = sum / held;
    knob.rotation.z = dial === null ? -step * (1 - cos(PI * tick / 4)) * .5 * (1 - select) + 2 * step * select : -step * dial;
    // On 1:1 its output stands open a crack, and wide once he has aimed at it (foe-acts.ts `STANCES`).
    const open = .62 * kit.stands('ajar', t) * (1 + .07 * sin(t * 9)) + 1.9 * kit.stands('gapes', t);
    output.rotation.y = Math.max(open, 2.76 * Math.min(1, Math.max(0, (a - .25) * 3.1)) ** 2);
    body.rotation.z += .066 * a ** 3 - .01 * sin(t * 12);
  });
}

/** By kind, the key behind `enemy/` and `beast_`. */
export const ACT_TWO_ELITES: Readonly<Record<string, Build>> = {
  a2_scp_049: doctor,
  a2_patient: patient,
  a2_scp_106: oldMan,
  a2_scp_914: clockworks,
};
