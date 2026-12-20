import * as THREE from 'three';
import type { Build, Kit, Piece, Point } from './kit.ts';
import { coat, cream, ink, navy, sides, slate, steel, white } from './kit.ts';

// Act 3's things (content/act3/things.ts) and the Porter in the 3D cast (beast cast-3d, 2026-12-20), each a figure of its own, built by Codex from the art tables' words
// (art/tables.ts) in the kit's shapes and palette (kit.ts), by kind: the key behind `enemy/` and `beast_`.

const { sin, cos, PI } = Math;
const silver = coat(0xdcebf2, .46, .22);

function turned(profile: [number, number][], segments = 32) {
  return new THREE.LatheGeometry(profile.map(([radius, y]) => new THREE.Vector2(radius, y)), segments);
}

// The dogs have the same bite. Bend both lips and both rows of teeth up at the cheek,
// around a long oval that narrows towards the nose. The lower half pivots under the eyes.
const bone = 0xf6f0da, patch = 0x62748a, mist = 0xbfdae5, mouth = 0x253d58;
const stare = coat(0x94fff6, .04, .32);
function muzzle(head: Piece, jaw: Piece, fur: number) {
  const smile = (z: number) => -4 + .012 * (23 - z) ** 2;
  for (const sign of sides) {
    const lip = sign > 0 ? head : jaw;
    function layer(color: number, profile: [number, number][]) {
      const shell = turned(profile, 40);
      if (sign < 0) shell.rotateX(PI);
      const p = shell.getAttribute('position');
      for (let i = 0; i < p.count; i++) {
        const t = p.getZ(i), z = 14 + 14 * t;
        p.setXYZ(i, p.getX(i) * (8.6 - 2 * t), p.getY(i) + smile(z), z);
      }
      shell.computeVertexNormals();
      lip.shape(color, shell, 0, 0, 0);
    }
    layer(mouth, [[0, -.12], [.91, -.12], [1, .3], [1, 2.45], [.94, 2.8], [0, 2.8]]);
    layer(fur, [[0, 2.35], [.97, 2.35], [1.04, 2.9], [1, 3.7], [.82, 4.8], [0, sign > 0 ? 6.4 : 5.2]]);
    // Shorter angular steps on the long sides keep the teeth evenly spaced.
    for (let i = -10; i <= 10; i++) {
      const angle = .17 * i + .33 * Math.tanh(i * .5);
      const x = sin(angle) * (8.6 - 2 * cos(angle)), z = 14 + 14 * cos(angle);
      lip.box(white, x, smile(z) + sign * 1.2, z, 1.92, 1.85, 1.96);
    }
  }
  head.ball(mouth, 0, 1.65, 27.5, 4.6, 3.1, 3.6);
  for (const side of sides) head.ball(ink, side * 2.25, 1.5, 30.35, 1, .74, .52, .4 * side);
  head.ball(steel, 1.4, 3.6, 29.55, 1.35, .48, .65, -.28);
}

function houndHead(kit: Kit, chest: Piece, height: number, seated: boolean) {
  const fur = seated ? mist : bone, band = seated ? steel : 0x73a890;
  chest.ball(fur, 0, height - 12, 4, 7.8, 14, 7.6);
  chest.shape(band, new THREE.CylinderGeometry(8.4, 9, 5.3, 28), 0, height - 12.5, 4);
  for (const side of sides) chest.ring(seated ? slate : 0x416f65, 0, height - 12.5 + side * 2.25, 4, 8.65 - side * .3, .54, PI / 2);
  chest.ring(silver, 0, height - 14.3, 13.1, 1.45, .54);
  chest.ball(navy, 0, height - 18, 13.4, 3.5, 3.5, .92);
  chest.ball(silver, 0, height - 18, 14.1, 3.06, 3.06, .75);
  const head = kit.joint(chest, 0, height, 6);
  head.ball(fur, 0, .4, 0, 11.6, 11.5, 11.2);
  if (seated) {
    // Same rims and catchlights as the house eyes, but these eyes never blink.
    for (const side of sides) {
      const x = 5.25 * side;
      head.ball(ink, x, 4.7, 8.6, 3.65, 3.8, 2.65);
      head.ball(stare, x, 4.7, 9.4, 3.15, 3.27, 2.65);
      head.ball(ink, x - .82, 4.7, 11.94, .96, 1.25, .6);
      head.ball(white, x - .3, 5.4, 12.4, .53);
    }
  } else {
    head.ball(patch, 6.6, 5, 1, 5.9, 6.3, 8.1, -.24);
    kit.eyes(head, 4.7, 8.6, 5.25, 2.96);
  }
  const jaw = kit.joint(head);
  muzzle(head, jaw, fur);
  for (const side of sides) {
    const ear = kit.joint(head, side * 7, 8, -.8);
    if (!seated && side > 0) {
      ear.cord(patch, 3.8, [0, 0, 0], [5.6, 2.9, 0], [9.3, 0, 0]);
      ear.ball(patch, 10.5, -4.2, 0, 5.2, 8.6, 3.5, .27);
      kit.move((time, attack, hit) => {
        ear.rotation.set(.27 * sin(6 * time) + .74 * attack, .29 + .28 * attack + .88 * hit, .29 * cos(time * 6) + .36 * hit);
      });
    } else {
      ear.tuft(fur, 0, 6, 0, 5.1, 17, 0);
      ear.tuft(seated ? 0x7692ae : 0xa6a2a0, 0, 6.3, 2.05, 3.25, 12.8, 0);
      kit.move((time, attack, hit) => {
        ear.rotation.set(-1.18 * hit - .51 * attack, 0, -side * ((seated ? .14 : .26) + hit * .94));
      });
    }
  }
  kit.move((time, attack, hit) => {
    const tilt = seated ? .16 * sin(.72 * time) : .055 * sin(3 * time);
    head.rotation.set(-.04 - .32 * attack - .09 * hit, seated ? -.28 : -.23, tilt * (1 - attack) - .14 * hit);
    jaw.rotation.x = (seated ? .44 : .59) * attack + (seated ? 0 : .16 * hit + .018 * (1 - cos(time * 6)));
  });
}

function paw(leg: Piece, fur: number, x: number, y: number, z: number) {
  leg.ball(fur, x, y, z, 4.45, 3.2, 5.7);
  for (const toe of [-1, 0, 1]) leg.ball(fur, x + toe * 2.72, y - .7, z + 3.9 - toe ** 2, 1.98, 2.45, 3.1);
}

// Kennel Dog — a long-legged upright bone-white hound with a slate saddle, one loose ear and paws held high.
// Bounces on its toes, lunges open-jawed with both paws reaching, then reels back with eyes squeezed and ears down.
const kennelDog: Build = kit => {
  const { body, joint, move } = kit;
  kit.turn(.64);
  const chest = joint(body, 0, 34);
  chest.ball(bone, 0, 2, 0, 9.8, 9, 8.5);
  chest.ball(bone, 0, 11, 0, 7.9, 14, 7.3);
  chest.ball(bone, 0, 22, 2, 10.7, 13, 10.2);
  chest.ball(patch, 1, 23, -2, 10.4, 11.7, 8.5);
  chest.ball(patch, 3, 4, -3, 7.8, 6.5, 6.7);
  const tail = joint(chest, 0, 3, -6);
  tail.cord(bone, 2.2, [0, 0, 0], [4, -4, -13], [10, -1, -24], [12, 9, -30]);
  tail.tuft(bone, 12, 10, -30, 2.36, 11, -.17);
  houndHead(kit, chest, 44, false);
  move((time, attack, hit) => {
    const bounce = (1 - cos(6 * time)) * (1 - attack);
    chest.position.set(0, 34 + 1.6 * bounce - 2 * attack - 3 * hit, 7 * attack - 4 * hit);
    chest.rotation.set(.07 + .36 * attack - .26 * hit, -.11 * attack, .04 * sin(time * 3) + .16 * attack);
    tail.rotation.x = .22 * sin(time * 6) - .33 * hit;
    tail.rotation.y = .24 * sin(time * 7);
  });
  for (const side of sides) {
    const x = side * 10, z = -side * 3;
    paw(body, bone, x, 3.2, z + 2);
    const leg = joint(body, x, 4, z);
    leg.cord(bone, 2.55, [0, 0, 0], [0, 10, -4], [0, 21, 4], [-side * 3, 30, -z]);
    leg.ball(bone, 0, 10, -4, 3.1);
    leg.ball(bone, -side * 1.7, 26, 2 - z * .5, 4.6, 9.4, 5.4, side * .25);
    const shoulder = joint(chest, side * 9, 23, 4);
    shoulder.ball(bone, 0, 0, 0, 4.35, 6, 5);
    shoulder.cord(bone, 3.1, [0, 0, 0], [side * 3, -10, 4]);
    const elbow = joint(shoulder, side * 3, -10, 4);
    elbow.ball(bone, 0, 0, 0, 3.1);
    elbow.cord(bone, 2.6, [0, 0, 0], [0, 2, 8], [-side * 2, 3, 14]);
    paw(elbow, bone, -side * 2, 1.3, 16);
    move((time, attack, hit) => {
      leg.scale.y = (chest.position.y - 4) / 30;
      leg.rotation.x = .23 * attack - .16 * hit;
      shoulder.rotation.set(-(1.23 + side * .07) * attack + .28 * hit, -.2 * attack, 0);
      elbow.rotation.x = .08 * sin(time * 6 + side) + 1.21 * attack - .55 * hit;
    });
  }
};

// The Extra Dog — a still blue-grey triangle, twin pricked ears over a steel collar and a tail curled round its feet.
// Tilts its head very slowly without blinking, springs up to snap, flinches once with both ears laid back.
const extraDog: Build = kit => {
  const { body, joint, move } = kit;
  kit.turn(.49);
  const chest = joint(body, 0, 16, -3);
  chest.ball(mist, 0, 5, 0, 14.6, 17, 13);
  chest.ball(mist, 0, 21, 2, 11.6, 23, 11);
  chest.ball(mist, 0, 31, 4, 12.3, 15, 11.5);
  houndHead(kit, chest, 58, true);
  for (const side of sides) {
    // The folded thigh hides the hock until the dog stands up to bite.
    const haunch = joint(body, side * 13, 14, -5);
    haunch.ball(mist, 0, 0, 0, 9.5, 14, 13, -side * .23);
    body.cord(mist, 3.78, [side * 15, 4, 4], [side * 14, 10, -4], [side * 12, 20, -2]);
    paw(body, mist, side * 15, 3.2, 4);
    const leg = joint(chest, side * 7.7, 31, 9);
    leg.ball(mist, 0, -6, 0, 4.5, 9, 5);
    leg.cord(mist, 3.25, [0, -7, 0], [0, -25, 2], [0, -43, 2]);
    paw(leg, mist, 0, -43.8, 4);
    move((_time, attack, hit) => {
      haunch.position.set(side * (13 - 3 * attack), 14 + 12 * attack, -5 + 5 * attack);
      haunch.rotation.x = -.36 * attack;
      leg.rotation.x = -1.35 * attack - .22 * hit;
    });
  }
  const tail = joint(body, 6, 11, -10);
  tail.cord(mist, 3.25, [0, 0, 0], [11, -5, 0], [19, -7, 13], [13, -7.7, 27], [-4, -7.7, 30]);
  tail.tuft(mist, -5, -7.65, 30, 3.48, 16, PI / 2);
  move((_time, attack, hit) => {
    body.rotation.set(0, -.49, 0); // Even the cast's usual idle sway stops here.
    chest.position.set(0, 16 + 18 * attack, -3 + 4 * attack);
    chest.rotation.set(.41 * attack - .11 * hit, 0, .26 * attack - .08 * hit);
    tail.position.set(6, 11 + 18 * attack, -10 + 4 * attack);
    tail.rotation.x = .49 * attack;
  });
};

const wet = coat(0x316d79, .36, .1), jointTeal = coat(0x164758, .32, .09);
const wire = coat(0xdcdcca, .31, .17), porcelain = coat(0xb3f6f3, .14, .24);

// Each row of links hangs a little farther from the dome. Neighbouring diagonals share
// their crossing points, right down to the broken diamonds and loose ends at the bottom.
function chainLink(net: Piece) {
  const radii = [5, 11, 14.5, 16, 16.4, 16.8, 17.3, 18, 18.9, 19.5];
  const hem = [6, 7, 8, 7, 9, 8, 6, 5, 6, 7, 8, 6, 5, 7, 8, 9, 8, 7, 6];
  function knot(column: number, row: number): Point {
    const angle = (column - 9) * .218 + .04 * sin(row);
    const r = radii[row]!;
    return [r * sin(angle), .5 - row * 3.72, r * cos(angle)];
  }
  for (let col = 0; col < hem.length; col += 2) net.cord(wire, .5, [0, 0, 0], knot(col, 0));
  for (let row = 0; row < radii.length - 1; row++) {
    for (let col = row % 2; col < hem.length; col += 2) {
      if (row >= hem[col]!) continue;
      for (const side of sides) {
        const next = col + side;
        if (next < 0 || next >= hem.length || row > hem[next]!) continue;
        const end = knot(next, row + 1);
        net.cord(wire, .5, knot(col, row), end);
        if (row === hem[next]) net.cord(wire, .5, end, [end[0] + side, end[1] - 2.7, end[2] + 1.4]);
      }
    }
  }
}

// Fence Walker — four knuckled stilts carrying a mesh-draped wet teal dome and a round cyan plate on a reed neck.
// Sways and steps one foot, stabs down with the leading stilt, staggers back with two feet up and neck whipped back.
const fenceWalker: Build = kit => {
  const { body, joint, move } = kit;
  kit.turn(.25);
  const dome = joint(body, 0, 65);
  dome.shape(wet, turned([[0, -11], [10, -11], [13.5, -9], [15, -4], [15, 2], [13, 6], [10, 8.8], [5, 11.5], [0, 12]]), 0, 0, 0);
  for (let i = 0; i < 10; i++) {
    const angle = i * .2 * PI;
    dome.ball(wet, 11.3 * sin(angle), -5, 11.3 * cos(angle), 4, 8.2, 4);
  }
  const net = joint(dome, 0, 11.6);
  chainLink(net);
  const neck = joint(dome, -10, 4, 7);
  neck.cord(wet, 2.3, [0, 0, 0], [-8, 6, 4], [-10, 18, 4], [-18, 25, 6]);
  const face = joint(neck, -18, 25, 6);
  face.ball(jointTeal, 0, 0, 0, 11.7, 11.7, 3.9);
  face.ring(wet, 0, 0, 1.5, 10.85, 1.02);
  face.ball(porcelain, 0, 0, 2.2, 10.65, 10.65, 1.85);
  face.rotation.y = -.14;
  for (const side of sides) face.ball(0x104551, side * 3.85 - .65, .6, 3.94, 1.68, 1.84, .74);
  move((time, attack, hit) => {
    // Tip above the hip sockets so the planted feet stay on their marks.
    body.rotation.x = body.rotation.z = 0;
    dome.position.set(2.8 * sin(time * 1.8) - 9 * attack + 10 * hit, 65 + 1.3 * sin(time * 3.6) - 6 * attack - 7 * hit, 0);
    dome.rotation.z = .06 * sin(time * 1.8) + .34 * attack - .27 * hit;
    net.rotation.z = -.1 * sin(time * 1.8 - .7) - .42 * attack + .82 * hit;
    neck.rotation.z = .11 * cos(time * 1.8) + .34 * attack - .94 * hit;
    neck.scale.y = 1 + .34 * attack;
    face.scale.y = 1 / neck.scale.y;
  });

  // Both parts aim between their endpoints. The long lower part has a fixed backward
  // bend at the hock, leaving the knee and the tip free to move independently.
  const down = new THREE.Vector3(0, -1, 0), aim = new THREE.Vector3();
  function span(part: Piece, a: THREE.Vector3, b: THREE.Vector3, length: number) {
    part.position.copy(a);
    aim.subVectors(b, a);
    part.scale.y = aim.length() / length;
    part.quaternion.setFromUnitVectors(down, aim.normalize());
  }
  for (const side of sides) for (const outer of [false, true]) {
    const x = side * (outer ? 12 : 6), z = (outer ? -1 : 1) * side * 7;
    const lead = outer && side < 0;
    const hip = new THREE.Vector3(), knee = new THREE.Vector3(), tip = new THREE.Vector3();
    dome.ball(jointTeal, x, -6, z, 3.2);
    const thigh = joint(body), shin = joint(body);
    thigh.cord(wet, 1.78, [0, 0, 0], [0, -22, 0]);
    thigh.ball(jointTeal, 0, -22, 0, 3.04);
    thigh.ball(wet, 0, -22, 1.3, 2.48);
    const hock: Point = [-side * 8, -22, side * 3];
    shin.cord(wet, 1.55, [0, 0, 0], hock);
    shin.ball(jointTeal, ...hock, 2.54);
    shin.ball(wet, hock[0], hock[1], hock[2] + 1, 2.05);
    shin.cord(wet, 1.34, hock, [-side * 1.3, -45.5, .5]);
    shin.tuft(jointTeal, -side, -46.7, .36, 1.82, 6, PI + side * .28);
    move((time, attack, hit) => {
      const step = lead ? Math.max(0, sin(2.45 * time)) ** 2 * (1 - attack) : 0;
      const lift = side < 0 ? hit * (outer ? 19 : 12) : 0;
      const stab = lead ? attack : 0;
      hip.set(x, -6, z).applyQuaternion(dome.quaternion).add(dome.position);
      knee.set(side * (outer ? 34 : 17) + dome.position.x * .62 - 8 * stab,
        (outer ? 54 : 45) + side * 2 + 3 * step + .46 * lift + 4 * stab - 5 * hit, z * 1.5);
      tip.set(side * (outer ? 44 : 14) - 36 * stab - 5 * step + .59 * lift,
        .3 + 7 * step + lift + 17 * sin(PI * stab), z * 1.8);
      span(thigh, hip, knee, 22);
      span(shin, knee, tip, 50);
    });
  }
};

const slicker = coat(0x126b56, .32, .1), facingGreen = coat(0x20836a, .31, .1);
const binding = coat(0x11453f, .28, .1), glass = coat(0x9cdee8, .32, .32);
const shellBlue = coat(0x45648d, .31, .1);

// A single bell with pressed folds, rolled hem and a little daylight between the two front edges.
function rainCape(cape: Piece) {
  const profile = [
    [0, -44], [28, -44], [32, -46], [33, -45.7], [33.5, -44], [31, -37],
    [27, -20], [25, -8], [24, -3], [21, 1], [15, 4], [0, 5],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const fabric = new THREE.LatheGeometry(profile, 80, .115, PI * 2 - .23);
  const p = fabric.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), angle = Math.atan2(x, z);
    const fold = cos(angle * 10) * Math.max(0, -y / 46);
    p.setXYZ(i, x * (1 + .058 * fold), y - .84 * fold, z * (.76 + .06 * fold));
  }
  fabric.computeVertexNormals();
  cape.shape(slicker, fabric, 0, 0, 0);
  for (const side of sides) {
    cape.cord(binding, .84, [side * 2.1, 2, 13], [side * 2.95, -8, 19], [side * 3.2, -23, 21.6], [side * 3.84, -44, 26]);
  }
  for (let i = 0; i < 2; i++) {
    cape.box(binding, 0, -5 - i * 10, 19 + i, 12, 4, 2);
    cape.ball(silver, 3.4, -5 - i * 10, 20.2 + i, 1.36, 1.36, .71);
  }
  bead(cape, 11, -11, 17, 1.1);
  bead(cape, 12.5, -17, 17.5, .83);
  bead(cape, 21, -31, 18.55, 1.25);
  bead(cape, -13, -24, 19.35, 1);
}

function bead(part: Piece, x: number, y: number, z: number, size: number) {
  part.ball(glass, x, y, z, size, size * 1.76, size);
  part.ball(white, x - .22 * size, y + .73 * size, z + .79 * size, .35 * size);
}

function cutters(tool: Piece) {
  // The near handle runs through the glove. Two pivot plates join the long
  // levers to the short, opposed cutting edges above the hinge.
  const mid = 5.6;
  for (const side of sides) {
    const x = mid + 3 * side;
    tool.cord(steel, 1.85, [x, 15, 0], [mid + side * 10, -27, 0]);
    tool.cord(navy, 2.55, [mid + side * 7.7, -13, 0], [mid + side * 10, -27, 0]);
    tool.ball(ink, mid + side * 10, -27, 0, 2.6);
    tool.box(slate, x, 14, 0, 5.7, 10, 5.3, side * .28);
    tool.box(steel, mid + side * 4.9, 23.3, 0, 7.1, 15, 5.3, -side * .29);
    tool.box(silver, mid + side * 2.95, 26, 1.9, 2.4, 11, 2.9, -side * .36);
  }
  tool.box(navy, mid, 16.2, 3, 16.8, 7, 2.3);
  for (const side of sides) {
    tool.ball(steel, mid + side * 4.4, 16.2, 4, 2.67, 2.67, 1.25);
    tool.ball(ink, mid + side * 4.4, 16.2, 5.1, 1.23, 1.23, .53);
  }
}

// Gatehouse Guard — stocky in a bell-shaped green cape and round helmet, framed by a short baton and long steel cutters.
// Braces while the hem stirs, swings the baton down and lifts the cutters, rocks back with the cape flaring.
const gateGuard: Build = kit => {
  const { body, joint, move } = kit;
  kit.turn(.26);
  const skin = 0xecc7ae;
  for (const side of sides) {
    const x = 15 * side;
    body.ball(slate, x, 22, 0, 9.2, 17, 10.5, .18 * side);
    body.box(navy, x, 10, 1, 18.5, 15, 20);
    body.box(ink, x, 3, 5, 21, 6, 30);
    body.ball(navy, x, 7, 9, 10.3, 6.44, 11.6);
    body.box(steel, x, 12.8, 11, 13, 2.4, 2);
  }
  body.box(slate, 0, 43, 0, 39, 43, 29);
  body.box(navy, 0, 37, 0, 40, 7, 31);
  const cape = joint(body, 0, 62);
  rainCape(cape);
  body.ball(facingGreen, 0, 62, 0, 25, 7, 18);
  body.ring(binding, 0, 66, 0, 15.4, 3, PI / 2);
  const head = joint(body, 0, 78.5, 2);
  head.box(skin, 0, 0, 0, 29, 25, 26);
  head.ball(skin, 0, -2.4, 13.6, 4.55, 3.35, 4.8);
  head.cord(ink, 1, [-5.5, -9, 13], [-.3, -7.2, 13.5], [5, -8.4, 13]);
  kit.eyes(head, 2.8, 13, 6.45, 3.85, true);
  head.ball(shellBlue, 0, 11.8, 0, 20.1, 15.4, 18.8);
  head.ring(navy, 0, 9, 0, 19, 1.95, PI / 2);
  // Leave the visor open between its two rails, with bright reflections over the helmet.
  const lower: Point[] = [], upper: Point[] = [];
  for (let i = -5; i <= 5; i++) {
    const a = i * .275;
    lower.push([21 * sin(a), 9.3, 21.6 * cos(a)]);
    upper.push([20 * sin(a), 18.9, 19.9 * cos(a)]);
  }
  head.cord(glass, .95, ...lower);
  head.cord(steel, .95, ...upper);
  for (const side of sides) {
    head.ball(navy, side * 16, 5.5, 0, 4.7, 7.7, 7.2);
    head.cord(steel, 1.6, [side * 20, 8, 3.9], [side * 19.6, 19, 3.9]);
    head.ball(steel, side * 20, 9, 4.1, 2.6);
  }
  head.cord(glass, .93, [-11, 10.2, 18.5], [-5.5, 18.3, 19.4]);
  head.cord(white, .52, [-7, 10.3, 20.3], [-3.4, 15.4, 20.4]);
  bead(head, 7.4, 22.3, 11.95, 1.26);
  bead(head, 12.6, 20.9, 10.35, .94);
  bead(head, 13.6, 13, 16.2, 1.05);
  for (const side of sides) {
    const club = side < 0;
    const sleeve = joint(body, side * 20, 58, 4);
    sleeve.ball(facingGreen, side * 2, 0, 0, 8.8, 8.2, 10);
    sleeve.cord(slate, 6, [0, 0, 0], [side * 9, -13, 5], [side * 14, -9, 17]);
    sleeve.ball(navy, side * 15, -9, 18, 6.7, 6.7, 4);
    const tool = joint(sleeve, side * 17, -9, 20);
    if (club) {
      tool.cord(ink, 2.65, [0, -9, 0], [0, 9, 0]);
      tool.ball(steel, 0, -9, 0, 3.5, 2, 3.5);
      tool.cord(navy, 3.7, [0, 7, 0], [0, 30, 0]);
      tool.ball(navy, 0, 30, 0, 3.7);
      tool.ring(steel, 0, 8, 0, 3.8, .82, PI / 2);
    } else cutters(tool);
    const glove = kit.hand(tool, [-side * 4, 0, 2.15], .74, 0x324965, -side);
    glove.scale.y = .52;
    glove.rotation.z = -side * PI / 2;
    move((time, attack, hit) => {
      sleeve.rotation.z = side * ((club ? .26 : .93) * attack + .34 * hit);
      tool.rotation.z = (club ? .39 + 1.98 * attack : -.21 - .71 * attack) + .035 * sin(2 * time) + side * .48 * hit;
    });
  }
  move((time, attack, hit) => {
    cape.rotation.set(.035 * sin(2.6 * time) + .1 * attack + .23 * hit, .07 * sin(time * 2), .045 * sin(2.6 * time) - .17 * hit);
    cape.scale.set(1 + .33 * hit, 1 - .13 * hit, 1 + .25 * hit);
    head.rotation.set(.18 * attack - .27 * hit, -.13, .024 * cos(time * 2.6) - .18 * hit);
  });
};

const violet = coat(0x403982, .12, .14), braid = coat(0x282654, .23, .13);
const patent = coat(0x334d78, .48, .1), lilacGrey = 0xd8cfe0;

function porterHead(kit: Kit, head: Piece) {
  head.ball(lilacGrey, 0, 0, 0, 10.9, 15.9, 10.45);
  head.ball(lilacGrey, 0, -7.5, 1.7, 8.15, 8.1, 7.25);
  const lids = kit.joint(head, 0, 1.4, 9.35);
  lids.scale.y = .55;
  kit.eyes(lids, 0, 0, 4.42, 2.98);
  for (const side of sides) {
    head.ball(lilacGrey, side * 10.6, -.4, -.1, 2.66, 4.33, 2.42);
    head.ball(white, side * 9.2, 5.4, -.6, 2.85, 6.93, 7, side * .11);
    head.ball(white, side * 9.5, 2.6, 4.4, 1.56, 5, 2.13, side * .05);
    head.ball(white, side * 4.78, 4.81, 9.48, 3.66, 1.12, 1.4, -side * .24);
    head.cord(0xa99baa, .39, [side * 6.94, -.64, 8.64], [side * 4.38, -1.4, 9.92]);
    head.ball(0xa99baa, side * 2.44, -5.27, 9.42, 3.14, 1.56, 1.24, -side * .2);
    head.ball(white, side * 2.44, -4.85, 9.94, 3.08, 1.59, 1.45, -side * .19);
    head.ball(ink, side * 4.3, -7.8, 8.56, .66);
  }
  head.ball(lilacGrey, 0, -.85, 10, 2.07, 4.21, 2.17);
  head.ball(0xd0bcd0, 0, -2.92, 11.79, 2.64, 2.16, 2.48);
  head.cord(ink, .65, [-4.3, -7.8, 8.56], [-2.7, -8.8, 8.91], [0, -9.26, 9.05], [2.7, -8.8, 8.91], [4.3, -7.8, 8.56]);

  head.shape(braid, new THREE.CylinderGeometry(12.5, 11.86, 5, 32).scale(1, 1, .93), 0, 10, 0);
  head.shape(violet, turned([[0, 0], [11.8, 0], [15.8, 3.8], [16, 5.2], [14.5, 6.7], [8, 7.6], [0, 7.8]])
    .scale(1, 1, .89).rotateX(-.14), 0, 10.6, 1.45);
  head.ball(ink, 0, 7.4, 8.1, 12.55, 1.43, 9.74);
  head.ball(patent, 0, 7.97, 8.9, 12, 1.37, 8.57);
  head.cord(silver, .52, [-11.4, 9.6, 4.51], [-7, 9.4, 9.65], [0, 9.22, 11.79], [7, 9.4, 9.65], [11.4, 9.6, 4.51]);
  head.ball(braid, 0, 13.9, 14.1, 3.69, 4.04, 1.55);
  head.ball(silver, 0, 13.9, 15.18, 2.95, 3.29, 1.3);
}

// The Porter — upright in a slim double-breasted blue-violet coat, peaked cap, white moustache and white gloves.
// Bobs with one hand behind him, bows and sweeps the other out for “After you”, draws himself up unruffled.
const porter: Build = kit => {
  const { body, joint, move } = kit;
  kit.turn(.33);
  for (const side of sides) {
    const x = side * 5.74;
    body.shape(braid, new THREE.CylinderGeometry(4.45, 3.9, 23, 18), x, 16, 0);
    body.ball(ink, x, 1.65, 3.3, 5, 1.65, 10);
    body.ball(patent, x, 4.67, 1.8, 4.82, 4.68, 6.6);
    body.ball(patent, x, 3.98, 7.4, 5, 3.29, 7.3);
  }
  const suit = joint(body, 0, 38);
  suit.shape(violet, turned([[0, -21], [12.32, -21], [13, -20], [11.28, 3], [13, 19],
    [12.8, 21], [10.5, 23.5], [7.8, 24.8], [0, 25]]).scale(1, 1, .73), 0, 0, 0);
  suit.cord(braid, .46, [0, -20.7, 9.53], [0, 3, 8.28], [0, 19, 9.5], [0, 24, 6.4]);
  for (const side of sides) {
    for (let i = 0; i < 6; i++) {
      const y = 20 - 6.44 * i, z = 8 + .066 * Math.abs(y - 3);
      suit.ball(silver, side * 4.63, y, z, 1.58, 1.58, 1.18);
    }
  }
  suit.shape(braid, new THREE.CylinderGeometry(9.3, 8.4, 7, 28), 0, 25, 0);
  suit.ring(violet, 0, 28, 0, 9.02, .91, PI / 2);
  suit.ring(cream, 0, 28.85, 0, 8.6, .63, PI / 2);
  const head = joint(suit, 0, 41.5, 1.88);
  porterHead(kit, head);

  const back = joint(suit, 11, 20);
  back.cord(violet, 3.7, [0, 0, 0], [6.8, -14, -5.7], [-1, -21, -11]);
  back.ball(violet, 0, 0, 0, 4.25);
  back.ball(cream, -1, -21, -11, 2.55, 3.94, 3.9, .72);
  const tucked = kit.hand(back, [-4, -23, -11], .43, white, 1, 5);
  tucked.rotation.z = 1.84;
  const arm = joint(suit, -11, 20, 1);
  arm.ball(violet, 0, 0, 0, 4.26);
  arm.cord(violet, 3.63, [0, 0, 0], [0, -15.6, 0]);
  const elbow = joint(arm, 0, -15.6);
  elbow.ball(violet, 0, 0, 0, 3.66);
  elbow.shape(violet, new THREE.CylinderGeometry(3.52, 3.24, 14, 18), 0, -7, 0);
  elbow.shape(cream, new THREE.CylinderGeometry(3.54, 3.64, 3.4, 18), 0, -14, 0);
  const open = kit.hand(elbow, [0, -18.3, 0], .51, white, 1, 5);
  move((time, attack, hit) => {
    const bow = attack ** 2 * (3 - 2 * attack);
    const bob = .53 * sin(2.34 * time) * (1 - bow);
    body.rotation.z = -.034 * hit;
    suit.position.y = 38 + bob + 1.86 * hit;
    suit.rotation.set(.18 * bow, .05 * hit, .21 * bow + .05 * hit * sin(time * 3));
    head.rotation.set(.04 + .08 * bow - .16 * hit, -.14, .058 + .03 * bob + .08 * bow);
    arm.rotation.set(-.33 - .17 * bow, .13, -.33 - .79 * bow);
    elbow.rotation.z = -1.59 + 1.44 * bow;
    open.rotation.set(-.33 - .37 * bow, .12, 2.39 + .8 * bow);
  });
};

export const ACT_THREE_FIGURES: Readonly<Record<string, Build>> = {
  // The art tables retain the original style keys alongside the Yard's a3_ fight keys.
  kennel_dog: kennelDog, a3_kennel_dog: kennelDog,
  a3_extra_dog: extraDog,
  fence_walker: fenceWalker, a3_fence_walker: fenceWalker,
  a3_gate_guard: gateGuard,
  villain: porter,
};
