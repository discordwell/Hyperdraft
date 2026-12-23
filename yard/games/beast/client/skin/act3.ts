import * as THREE from 'three';
import type { Build, Kit, Piece, Point } from './kit.ts';
import { coat, cream, ink, navy, pool, sides, slate, steel, white } from './kit.ts';

// Act 3's things (content/act3/things.ts) in the 3D cast (beast cast-3d,
// 2026-12-20), each a figure of its own, built by Codex from the art tables' words (art/tables.ts) in the kit's shapes
// and palette (kit.ts), by kind: the key behind `enemy/` and `beast_` (the kennel dog, fence walker and Thing from the
// Bottom under the style's ids, client/art.tsx `STYLE_ART`).

const { sin, cos, max, PI } = Math;
const silver = coat(0xdcebf2, .46, .22);

function turned(profile: [number, number][], segments = 32) {
  return new THREE.LatheGeometry(profile.map(([radius, y]) => new THREE.Vector2(radius, y)), segments);
}

// The dogs have the same bite. Bend both lips and both rows of teeth up at the cheek,
// around a long oval that narrows towards the nose. The lower half pivots under the eyes.
const bone = 0xf6f0da, patch = 0x62748a, mist = 0xbfdae5, mouth = 0x253d58;
const stare = coat(0x94fff6, .04, .32), dull = coat(0x6d6a5c, 0, 0);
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

function houndHead(kit: Kit, chest: Piece, height: number, seated: boolean, furOverride?: number,
  bandOverride?: number, muzzleOverride?: number) {
  const fur = furOverride ?? (seated ? mist : bone), band = bandOverride ?? (seated ? steel : 0x73a890);
  chest.ball(fur, 0, height - 12, 4, 7.8, 14, 7.6);
  chest.shape(band, new THREE.CylinderGeometry(8.4, 9, 5.3, 28), 0, height - 12.5, 4);
  for (const side of sides) chest.ring(seated ? slate : 0x416f65, 0, height - 12.5 + side * 2.25, 4, 8.65 - side * .3, .54, PI / 2);
  chest.ring(silver, 0, height - 14.3, 13.1, 1.45, .54);
  chest.ball(navy, 0, height - 18, 13.4, 3.5, 3.5, .92);
  chest.ball(silver, 0, height - 18, 14.1, 3.06, 3.06, .75);
  const head = kit.joint(chest, 0, height, 6);
  kit.face(head);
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
    // 2026-12-22, for a dog that is no joke: its eyes are small and dull, they don't blink or squeeze shut, and they stay on
    // him while the head under them sways. The house eyes rolled as it bounced.
    const eyes = kit.joint(head, 0, 5.1, 8.4), shut = kit.joint(head, 0, 5.1, 8.4);
    for (const side of sides) {
      const x = 5 * side;
      eyes.ball(ink, x, 0, 0, 2.5, 2.2, 2.3);
      eyes.ball(dull, x - .3, 0, .6, 1.95, 1.7, 2.1);
      eyes.ball(ink, x - .7, 0, 2.35, .8, .92, .42);
      kit.line(shut, ink, [x, -.3, 2.2], 4.6);
    }
    kit.lids(eyes, shut);
    kit.move(() => { eyes.rotation.z = -head.rotation.z; });
  }
  const jaw = kit.joint(head);
  muzzle(head, jaw, muzzleOverride ?? fur);
  for (const side of sides) {
    const ear = kit.joint(head, side * 7, 8, -.8);
    if (!seated && side > 0) {
      ear.cord(patch, 3.8, [0, 0, 0], [5.6, 2.9, 0], [9.3, 0, 0]);
      ear.ball(patch, 10.5, -4.2, 0, 5.2, 8.6, 3.5, .27);
      kit.move((time, attack, hit) => {
        const back = kit.stands('crouches', time);
        ear.rotation.set((.27 * sin(6 * time)) * (1 - back) + .74 * attack - .9 * back, .29 + .28 * attack + .88 * hit, .29 * cos(time * 6) * (1 - back) + .36 * hit);
      });
    } else {
      ear.tuft(fur, 0, 6, 0, 5.1, 17, 0);
      ear.tuft(seated ? 0x7692ae : 0xa6a2a0, 0, 6.3, 2.05, 3.25, 12.8, 0);
      kit.move((time, attack, hit) => {
        ear.rotation.set(-1.18 * hit - .51 * attack - 1.05 * kit.stands('crouches', time), 0, -side * ((seated ? .14 : .26) + hit * .94));
      });
    }
  }
  kit.move((time, attack, hit) => {
    const tilt = seated ? .16 * sin(.72 * time) : .055 * sin(3 * time);
    const low = kit.stands('crouches', time);
    head.rotation.set(-.04 - .32 * attack - .09 * hit + .2 * low, seated ? -.28 : -.23, tilt * (1 - attack) * (1 - low) - .14 * hit);
    jaw.rotation.x = (seated ? .44 : .59) * attack + (seated ? 0 : .16 * hit + .018 * (1 - cos(time * 6))) + .5 * low;
  });
}

function paw(leg: Piece, fur: number, x: number, y: number, z: number) {
  leg.ball(fur, x, y, z, 4.45, 3.2, 5.7);
  for (const toe of [-1, 0, 1]) leg.ball(fur, x + toe * 2.72, y - .7, z + 3.9 - toe ** 2, 1.98, 2.45, 3.1);
}

// Kennel Dog — a long-legged upright bone-white hound with a slate saddle, one loose ear and paws held high.
// Bounces on its toes, lunges open-jawed with both paws reaching, then reels back with its ears down. Before a
// bite it is back on its haunches (`crouches`), still, its ears flat and its teeth out.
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
    const low = kit.stands('crouches', time);
    const bounce = (1 - cos(6 * time)) * (1 - attack) * (1 - low);
    chest.position.set(9 * low, 34 + 1.6 * bounce - 2 * attack - 3 * hit - 15 * low, 7 * attack - 4 * hit - 9 * low);
    chest.rotation.set(.07 + .36 * attack - .26 * hit + .3 * low, -.11 * attack, .04 * sin(time * 3) * (1 - low) + .16 * attack - .2 * low);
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
      const low = kit.stands('crouches', time);
      shoulder.rotation.set(-(1.23 + side * .07) * attack + .28 * hit + .5 * low, -.2 * attack, 0);
      elbow.rotation.x = .08 * sin(time * 6 + side) * (1 - low) + 1.21 * attack - .55 * hit - .5 * low;
    });
  }
};

const extraFur = coat(0x344b72, .34, .08), extraMuzzle = coat(0xf2e5c9, .03, .08), extraBand = coat(0x6f7d9a, .3, .1);

// The Extra Dog — a still deep slate-blue triangle, twin pricked ears over a steel collar and a tail curled round its feet.
// Tilts its head very slowly without blinking, springs up to snap, flinches once with both ears laid back.
// `up` (2026-12-22): on its feet, as it stands once it is the only thing loose, its head low and its jaw open.
const dogOf = (up: boolean): Build => kit => {
  const { body, joint, move } = kit;
  kit.turn(.49);
  const chest = joint(body, 0, 16, -3);
  chest.ball(extraFur, 0, 5, 0, 14.6, 17, 13);
  chest.ball(extraFur, 0, 21, 2, 11.6, 23, 11);
  chest.ball(extraFur, 0, 31, 4, 12.3, 15, 11.5);
  houndHead(kit, chest, 58, true, extraFur, extraBand, extraMuzzle);
  for (const side of sides) {
    // The folded thigh hides the hock until the dog stands up to bite.
    const haunch = joint(body, side * 13, 14, -5);
    haunch.ball(extraFur, 0, 0, 0, 9.5, 14, 13, -side * .23);
    body.cord(extraFur, 3.78, [side * 15, 4, 4], [side * 14, 10, -4], [side * 12, 20, -2]);
    paw(body, extraFur, side * 15, 3.2, 4);
    const leg = joint(chest, side * 7.7, 31, 9);
    leg.ball(extraFur, 0, -6, 0, 4.5, 9, 5);
    leg.cord(extraFur, 3.25, [0, -7, 0], [0, -25, 2], [0, -43, 2]);
    paw(leg, extraFur, 0, -43.8, 4);
    move((_time, attack, hit) => {
      const rise = up ? 1 : attack;
      haunch.position.set(side * (13 - 3 * rise), 14 + 12 * rise, -5 + 5 * attack - (up ? 9 : 0));
      haunch.rotation.x = -.36 * rise;
      // On its feet its forelegs reach the floor from where its chest then stands.
      leg.scale.y = up ? 1.38 : 1;
      leg.rotation.x = -1.35 * attack - .22 * hit;
    });
  }
  const tail = joint(body, 6, 11, -10);
  tail.cord(extraFur, 3.25, [0, 0, 0], [11, -5, 0], [19, -7, 13], [13, -7.7, 27], [-4, -7.7, 30]);
  tail.tuft(extraFur, -5, -7.65, 30, 3.48, 16, PI / 2);
  move((_time, attack, hit) => {
    body.rotation.set(0, -.49, 0); // Even the cast's usual idle sway stops here.
    const rise = up ? 1 : attack;
    chest.position.set(0, 16 + 18 * rise, -3 + 4 * attack);
    chest.rotation.set(.41 * attack - .11 * hit + (up ? .16 : 0), 0, .26 * attack - .08 * hit);
    tail.position.set(6, 11 + 18 * rise, -10 + 4 * attack - (up ? 8 : 0));
    tail.rotation.x = up ? -.62 : .49 * attack;
  });
};

const wet = coat(0x316d79, .36, .1), jointTeal = coat(0x164758, .32, .09);
const stilt = coat(0x70b4bb, .34, .19), knuckle = coat(0x418290, .31, .16);
const glint = coat(0xb9ede9, .32, .24);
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

// Fence Walker — four long knuckled stilts carrying a small mesh-draped wet teal body and a round cyan plate on a reed neck.
// Sways and steps one foot, stabs down with the leading stilt, staggers back with two feet up and neck whipped back. While
// its next move will land on him, that stilt is up: its claw at him before it stabs down (`stalks`), its knee over its body before it
// steps over (`strides`, foe-acts.ts `STANCES`). The blow brings it down.
const fenceWalker: Build = kit => {
  const { body, joint, move } = kit;
  kit.turn(.25);
  const dome = joint(body, 0, 90);
  dome.scale.setScalar(1.15);
  dome.shape(wet, turned([[0, -11], [10, -11], [13.5, -9], [15, -4], [15, 2], [13, 6], [10, 8.8], [5, 11.5], [0, 12]]), 0, 0, 0);
  for (let i = 0; i < 10; i++) {
    const angle = i * .2 * PI;
    dome.ball(wet, 11.3 * sin(angle), -5, 11.3 * cos(angle), 4, 8.2, 4);
  }
  const net = joint(dome, 0, 11.6);
  chainLink(net);
  net.scale.setScalar(.96);
  net.position.z = 8;
  const neck = joint(dome, -8, 4, 7);
  neck.scale.setScalar(1 / dome.scale.x);
  neck.cord(wet, 2.3, [0, 0, 0], [-6, 7, 4], [-8, 21, 4], [-13, 31, 6]);
  const face = joint(neck, -13, 31, 6);
  kit.face(face);
  face.ball(jointTeal, 0, 0, 0, 11.7, 11.7, 3.9);
  face.ring(wet, 0, 0, 1.5, 10.85, 1.02);
  face.ball(porcelain, 0, 0, 2.2, 10.65, 10.65, 1.85);
  face.rotation.y = -.14;
  const dots = joint(face, -.65, .6, 3.94), shut = joint(face, -.65, .6, 3.94);
  for (const side of sides) {
    dots.ball(0x104551, side * 3.85, 0, 0, 1.68, 1.84, .74);
    kit.line(shut, 0x104551, [side * 3.85, 0, 0], 4.6, .6);
  }
  kit.lids(dots, shut);
  const raised = (time: number, hit: number): number => kit.stands('stalks', time) * (1 - hit);
  const strides = (time: number, hit: number): number => kit.stands('strides', time) * (1 - hit);
  move((time, attack, hit) => {
    // Tip above the hip sockets so the planted feet stay on their marks.
    body.rotation.x = body.rotation.z = 0;
    dome.position.set(1.2 * sin(time * 1.8) + .5 * attack + .5 * hit + 4 * raised(time, hit), 90 + 1.3 * sin(time * 3.6) - 1 * attack - 5 * hit, 0);
    dome.rotation.z = .06 * sin(time * 1.8) + .03 * attack - .2 * hit;
    net.rotation.z = -.1 * sin(time * 1.8 - .7) - .08 * attack + .22 * hit;
    neck.rotation.z = .11 * cos(time * 1.8) + .03 * attack - .24 * hit + .34 * raised(time, hit) - .3 * strides(time, hit);
    neck.scale.y = (1 + .34 * attack) / dome.scale.y;
    face.scale.y = 1 / (1 + .34 * attack);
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
    const x = side * (outer ? 9 : 4.5), z = (outer ? -1 : 1) * side * 5;
    const lead = outer && side < 0;
    const hip = new THREE.Vector3(), knee = new THREE.Vector3(), tip = new THREE.Vector3();
    dome.ball(knuckle, x, -6, z, 4.7);
    const thigh = joint(body), shin = joint(body);
    thigh.cord(stilt, 3.48, [0, 0, 0], [0, -22, 0]);
    thigh.ball(glint, .65, -10, 3.3, .62, 6.4, .46);
    thigh.ball(knuckle, 0, -22, 0, 5.34);
    thigh.ball(stilt, 0, -22, 1.7, 4.48);
    thigh.ball(glint, .24, -20, 5.43, 1.74, .87, .58);
    const hock: Point = [-side * (outer ? 4 : 3), -22, side * 2];
    shin.cord(stilt, 3.12, [0, 0, 0], hock);
    shin.ball(knuckle, ...hock, 4.63);
    shin.ball(stilt, hock[0], hock[1], hock[2] + 1.6, 3.85);
    shin.ball(glint, hock[0], -20.4, hock[2] + 4.85, 1.48, .78, .47);
    shin.cord(stilt, 2.67, hock, [-side * 1.3, -45.5, .5]);
    shin.cord(glint, .48, [hock[0] * .8, -27.6, hock[2] * .8 + 2.58], [hock[0] * .36, -40, hock[2] * .36 + 2.58]);
    shin.tuft(knuckle, -side * 1.3, -45.5, .48, 3.43, 7.5, PI + side * .28);
    move((time, attack, hit) => {
      const step = lead ? Math.max(0, sin(2.45 * time)) ** 2 * (1 - attack) : 0;
      const lift = side < 0 ? hit * (outer ? 19 : 12) : 0;
      const stab = lead ? attack : 0;
      hip.set(x, -6, z).multiply(dome.scale).applyQuaternion(dome.quaternion).add(dome.position);
      knee.set(side * (outer ? 18 : 9) + dome.position.x * .35 - 3 * stab,
        (outer ? 65 : 58) + side * 1.5 + 3 * step + .3 * lift + 2 * stab - 3 * hit, z * 1.2);
      tip.set(side * (outer ? 20 : 9) - 2.5 * stab - 3 * step + .35 * lift,
        .3 + 7 * step + lift + 13 * sin(PI * stab), z * 1.4);
      const up = lead ? raised(time, hit) : 0;
      if (up > 0) {
        knee.lerp(aim.set(-29, 95, z * 1.2 + 6), up);
        tip.lerp(aim.set(-46 - 3 * sin(time * 3.1), 52 + 4 * sin(time * 3.1), z * 1.4 + 10), up);
      }
      const over = lead ? strides(time, hit) : 0;
      if (over > 0) {
        knee.lerp(aim.set(-34, 112, z * 1.2 + 8), over);
        tip.lerp(aim.set(-31 + 1.5 * sin(time * 2.2), 58 + 2 * sin(time * 2.2), z * 1.4 + 14), over);
      }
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

// The cape's hood, up over the helmet to a point and open round its visor.
function rainHood(head: Piece) {
  // Each row's radius, its height, and how far round from the front it begins: it shuts over the visor.
  const rows: readonly Point[] = [[23, -14, .8], [25.5, -4, .92], [26, 8, .95], [24, 19, .72], [18, 29, .06], [9.5, 38, .02], [0, 45, 0]];
  // It falls back a little behind him as it goes up.
  const at = (r: number, y: number, a: number): Point => [r * sin(a), y, .94 * r * cos(a) - .14 * Math.max(0, y)];
  const around = 40, hood = new THREE.LatheGeometry(rows.map(([r, y]) => new THREE.Vector2(r, y)), around);
  const p = hood.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const [r, y, from] = rows[i % rows.length]!;
    p.setXYZ(i, ...at(r, y, from + Math.floor(i / rows.length) / around * 2 * (PI - from)));
  }
  hood.computeVertexNormals();
  head.shape(slicker, hood, 0, 0, 0);
  for (const s of sides) head.cord(facingGreen, 1.7, ...rows.slice(0, 5).map(([r, y, from]) => at(r, y, s * from)));
}

// Gatehouse Guard — stocky in a long bell of a green rain cape, its hood up to a point over his helmet, with a long pale baton
// and long steel cutters. Braces while the hem stirs, swings the baton down and lifts the cutters, rocks back with the cape
// flaring. The hood, the longer cape and the pale baton are what he is told from the other two guards by (2026-12-22).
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
  kit.face(head);
  head.box(skin, 0, 0, 0, 29, 25, 26);
  head.ball(skin, 0, -2.4, 13.6, 4.55, 3.35, 4.8);
  head.cord(ink, 1, [-5.5, -9, 13], [-.3, -7.2, 13.5], [5, -8.4, 13]);
  kit.eyes(head, 2.8, 13, 6.45, 3.85, true, skin);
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
  rainHood(head);
  for (const side of sides) {
    const club = side < 0;
    const sleeve = joint(body, side * 20, 58, 4);
    sleeve.ball(facingGreen, side * 2, 0, 0, 8.8, 8.2, 10);
    sleeve.cord(slate, 6, [0, 0, 0], [side * 9, -13, 5], [side * 14, -9, 17]);
    sleeve.ball(navy, side * 15, -9, 18, 6.7, 6.7, 4);
    const tool = joint(sleeve, side * 17, -9, 20);
    if (club) {
      tool.cord(ink, 3.2, [0, -10, 0], [0, 9, 0]);
      tool.ball(steel, 0, -10, 0, 4, 2.4, 4);
      tool.cord(silver, 4.7, [0, 8, 0], [0, 42, 0]);
      tool.ball(silver, 0, 42, 0, 4.7);
      tool.ring(steel, 0, 9, 0, 4.8, 1.1, PI / 2);
      tool.ring(steel, 0, 36, 0, 4.8, .9, PI / 2);
    } else cutters(tool);
    const glove = kit.hand(tool, [-side * 4, 0, 2.15], .74, 0x324965, -side);
    glove.scale.y = .52;
    glove.rotation.z = -side * PI / 2;
    move((time, attack, hit) => {
      // Before a blow the baton is back over his shoulder and the cutters are down out of its way.
      const back = kit.stands('cocks', time);
      sleeve.position.y = 58 + (club ? 7 : -4) * back;
      sleeve.rotation.z = side * ((club ? .26 : .93) * attack + .34 * hit) - (club ? 1.35 : .1) * back;
      tool.rotation.z = (club ? .39 + 1.98 * attack + .3 * back : -.21 - .71 * attack - .5 * back) + .035 * sin(2 * time) + side * .48 * hit;
    });
  }
  move((time, attack, hit) => {
    cape.rotation.set(.035 * sin(2.6 * time) + .1 * attack + .23 * hit, .07 * sin(time * 2), .045 * sin(2.6 * time) - .17 * hit);
    cape.scale.set(1.06 + .33 * hit, 1.2 - .13 * hit, 1 + .25 * hit);
    head.rotation.set(.18 * attack - .27 * hit, -.13, .024 * cos(time * 2.6) - .18 * hit);
  });
};

const crawlerPlum = coat(0x66546f, .2, .08), crawlerMottle = coat(0x8f829d, .12, .08);
const crawlerLilac = coat(0xcdb9d6, .08, .18), crawlerCrease = coat(0x493d55, .26, .08), underEdge = coat(0x070a12, 0, 0);
const putty = crawlerPlum, mottle = crawlerMottle, smallHand = crawlerLilac;

// Shutter Crawler — a short plum-grey rug with a high curled back, lilac mottling and six pale hands, two of them out of
// the dark under its front edge. It had two ball eyes there (2026-12-22): nothing else of it is to be seen now.
// Lies still while one hand and then the next feels along the floor, rears up to grab an ankle with two hands, squashes flat and tucks the fringe in. Before a grab its
// front is up off the floor like a lifted shutter (`lifts`), its hands hanging from it.
const shutterCrawler: Build = kit => {
  const { body, joint, move } = kit;
  kit.turn(.4);
  const roll = turned([[0, -33], [15, -33], [18.5, -31], [19, -27], [19.5, -12],
    [18.9, 6], [19.5, 22], [19, 31], [17.3, 33], [0, 33]]);
  body.shape(putty, roll.rotateZ(-PI / 2), 0, 19.5, -16);
  for (const side of sides) {
    const seam: Point[] = [];
    for (let i = 0; i <= 32; i++) {
      const angle = i * .34, r = 16.5 - i * .41;
      seam.push([side * 33, 19.5 - r * cos(angle), -16 + r * sin(angle)]);
    }
    body.cord(crawlerCrease, 1.4, ...seam);
    body.ball(mottle, side * 33, 19.5, -16, 1.4, 3.38, 3.38);
  }
  for (const [x, a, size] of [[-26, .6, 5], [-19, .37, 3], [-8, 1.3, 7], [15, .71, 8], [25, .49, 4]] as const) {
    const spot = new THREE.SphereGeometry(1, 16, 10).scale(size, size * .64, 1.05).rotateX(-a);
    body.shape(mottle, spot, x, 19.5 + 19.1 * sin(a), -16 + 19.1 * cos(a));
  }
  // Two overlapping folds hinge across the width. The eyes ride the front fold.
  const sheet = joint(body, 0, 8.7, -14);
  sheet.box(putty, 0, 0, 9, 68, 9, 29);
  const edge = joint(sheet, 0, 0, 20);
  edge.box(putty, 0, 0, 7.5, 69, 8, 24);
  for (let i = -2; i <= 2; i++) {
    edge.ball(putty, i * 12.25, .16, 16 - .58 * i ** 2, 10.2, 4.28, 7.3);
    if (i) edge.ball(mottle, i * 12.3, 3.78, 12 + 3 * sin(i * 2), 5 + 2 * cos(i * 3), 1, 4);
  }
  // The edge is humped up in the middle, and it is dark under it.
  const arch: Point[] = [];
  for (let i = 0; i <= 12; i++) { const a = PI * i / 12; arch.push([-25 * cos(a), -2 + 9.6 * sin(a) ** .8, 21 - 2 * sin(a)]); }
  edge.cord(putty, 2.7, ...arch);
  for (const side of sides) edge.ball(putty, side * 14, 3, 11, 14, 5, 11, -side * .2);
  edge.ball(putty, 0, 4.4, 9, 22, 5.6, 13);
  const dark = new THREE.CircleGeometry(1, 28, 0, PI).scale(23, 8, 1), faces = dark.getAttribute('normal');
  // Turned down, so its rim light does not show as the edge comes up.
  for (let i = 0; i < faces.count; i++) faces.setXYZ(i, 0, -.5, .866);
  edge.shape(underEdge, dark, 0, -2.4, 21.6);
  move((time, charge, hit) => {
    const attack = charge * (1 - hit);
    body.rotation.x = body.rotation.z = 0;
    // Press the soft leading edge flat while the thicker roll holds its shape.
    body.scale.set(1 - .11 * hit, 1 - .16 * hit, 1 - .11 * hit);
    sheet.scale.y = 1 - .47 * hit;
    sheet.position.y = 8.7 * sheet.scale.y + .52 * hit;
    const up = kit.stands('lifts', time);
    sheet.rotation.x = .055 + .01 * sin(time * 1.1) - .49 * attack - .62 * up;
    edge.rotation.set(.037 + .012 * sin(time * 1.1 - 1.5) * (1 - up) - .65 * attack + .1 * up, -.13 * attack, 0);
  });
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 11.42, z = 18 - .002 * x ** 2;
    const grasp = i === 0 || i === 2;
    const wrist = grasp ? joint(edge, x, 0, z) : null;
    wrist?.cord(smallHand, 2.52, [0, 0, 0], [0, 1.7, 11], [0, 0, 24]);
    const palm = kit.hand(edge, [x, 0, z + 4.6], .45, smallHand, Math.sign(x));
    const contact = new THREE.Vector3();
    move((time, charge, hit) => {
      const attack = charge * (1 - hit);
      const up = kit.stands('lifts', time);
      const pat = max(0, sin(time * .9 - i * 2.4)) ** 8 * (1 - attack) * (1 - hit) * (1 - up);
      const yaw = x * .006 - Math.sign(x) * hit * 1.45;
      if (wrist) {
        wrist.rotation.set(1.04 * attack, -(i === 0 ? .61 : .85) * attack, 0);
        wrist.scale.z = .19 + (i === 0 ? .68 : .55) * attack ** 2;
        palm.position.set(0, 0, 24 * wrist.scale.z).applyQuaternion(wrist.quaternion).add(wrist.position);
      }
      // Follow the height of the ripple with the wrist so each pat reaches the floor.
      contact.copy(palm.position).applyQuaternion(edge.quaternion).add(edge.position).applyQuaternion(sheet.quaternion);
      const rest = (sheet.position.y + contact.y - 2.1) / 8.1 - sheet.rotation.x - edge.rotation.x;
      palm.scale.y = .45 * (1 + (grasp ? .46 : 0) * attack - .44 * hit);
      palm.rotation.set(PI / 2 + rest * (1 - attack) * (1 - up) - .46 * pat + (grasp ? .75 : -.12) * attack - .34 * hit,
        yaw - (grasp ? .53 * attack : 0), 0, 'YXZ');
    });
  }
};

const mothLilac = coat(0xcbb8df, .08, .16), mothDeepLilac = coat(0xa58abd, .12, .12);
const mothViolet = coat(0x4b2f73, .24, .1), mothDull = coat(0x14202c, 0, 0);
const mothBody = coat(0x728096, .28, .08);
const ash = mothLilac, down = mothBody, bandTeal = mothViolet;

// A broad, rounded powder wing. The forewing is the tall upper lobe and the
// hindwing is the smaller lower lobe tucked behind it.
function powderWing(wing: Piece, side: number, fore: boolean) {
  const height = fore ? 66 : 43, width = fore ? 28 : 20;
  const centerX = fore ? 30 : 22, centerY = fore ? 45 : 26, tilt = side * (fore ? .08 : .05);
  wing.ball(ash, side * centerX, centerY, 0, width, height, 4.2, tilt);
  // A second soft cap keeps the top rounded when the wing beats.
  wing.ball(ash, side * (centerX + 1.4), centerY + height * .33, .2, width * .72, height * .34, 3.7, tilt);
  const spotX = side * (centerX + 1.5), spotY = centerY + height * .12;
  const seen = fore ? .5 : .34;
  wing.ball(cream, spotX, spotY, 4.5, width * seen, width * seen, 1.1);
  wing.ball(mothViolet, spotX - 1, spotY, 5.5, width * seen * .74, width * seen * .74, .95);
  wing.ball(mothDull, spotX - 2, spotY, 6.2, width * seen * .42, width * seen * .46, .75);
  const front = (x: number, y: number, z = 4.4): Point => [side * x, y, z];
  wing.cord(cream, .72, front(centerX - 1, centerY - height * .4), front(centerX + 2, centerY - height * .08),
    front(centerX + 2, centerY + height * .26), front(centerX + 1, centerY + height * .42));
  wing.cord(cream, .55, front(centerX + 2, centerY - height * .35), front(centerX + 8, centerY - height * .12),
    front(centerX + 10, centerY + height * .18));
  wing.cord(cream, .5, front(centerX - 1, centerY - height * .2), front(centerX - 7, centerY + height * .04),
    front(centerX - 10, centerY + height * .25));
  wing.cord(mothDeepLilac, 1.8, front(centerX + width * .78, centerY - height * .34, 4.8),
    front(centerX + width * .98, centerY - height * .05, 4.8),
    front(centerX + width * .92, centerY + height * .27, 4.8),
    front(centerX + width * .6, centerY + height * .42, 4.8));
}

function fern(feeler: Piece, side: number) {
  const stem = (t: number): Point => [side * (9 * t + 22 * t * t), 41 * t - 13 * t * t, -5 * t];
  feeler.cord(bandTeal, 1.42, stem(0), stem(.29), stem(.6), stem(1));
  for (let i = 1; i <= 9; i++) {
    const t = .14 + .09 * i, [x, y, z] = stem(t);
    const tangent = Math.atan2(9 + 44 * t, 41 - 26 * t);
    const length = 6 + 8 * sin(t * PI);
    for (const edge of sides) {
      const angle = -side * (tangent + edge * .98);
      feeler.tuft(edge > 0 ? bandTeal : wet, x - .41 * length * sin(angle), y + .41 * length * cos(angle), z,
        1.75, length, angle);
    }
  }
}

// Floodlight Moth — two pairs of rain-heavy lilac and violet wings, fern antennae and a cream ruff over six legs.
// Beats its wings in slow drooping strokes, sweeps them forward in a dive, folds them up as it tumbles back. Before a blow it
// holds them wide open (`spreads`).
const floodlightMoth: Build = kit => {
  const { body, joint, move } = kit;
  kit.turn(.2);
  const flight = joint(body, 0, 49), thorax = joint(flight);
  thorax.ball(down, 0, -5, 0, 22.5, 26.5, 22);
  thorax.ball(ash, 0, -6, 5, 20.6, 24.6, 20);
  for (let i = -3; i <= 3; i++) {
    thorax.tuft(i % 2 ? ash : down, 5.42 * i, -22 + .91 * i ** 2, 13 - .44 * i ** 2, 5.3, 16, PI + i * .21);
  }
  thorax.ball(ash, 0, 10, 9, 26.2, 13.6, 19);
  for (let i = -6; i <= 6; i++) {
    const a = i * .229;
    thorax.tuft(i % 2 ? ash : mothDeepLilac, 23 * sin(a), 12 - 11 * cos(a), 11 + 15 * cos(a), 5.89, 18, PI + a);
  }
  thorax.ball(ash, 0, 24, 11, 18.6, 16.7, 16.8);
  for (const side of sides) {
    const x = side * 10.12;
    // Its own eyes are small and dull (2026-12-22): the ones on its wings are what looks at him.
    thorax.ball(bandTeal, x + side * .8, 22, 21, 6.4, 7.2, 5.4);
    thorax.ball(mothDull, x + side * .8, 22, 22.4, 5.6, 6.4, 5.2);
    const antenna = joint(thorax, side * 7.72, 36, 12);
    fern(antenna, side);
    move((time, attack, hit) => {
      antenna.rotation.z = side * (.085 * sin(time * 2.3) - .48 * attack + .26 * hit);
      antenna.rotation.x = -.42 * attack + .31 * hit;
    });
    const legs = joint(thorax, side * 10, -10, 10);
    for (let i = 0; i < 3; i++) {
      const root = side * (6 - 4 * i), knee = side * (23 - i * 7), z = -5 + i * 8;
      const foot = side * (31 - i * 14), end = -23 - 5 * i;
      legs.cord(bandTeal, 1.75, [root, 3 - 4 * i, z], [knee, -5 - 2 * i, z + 3]);
      legs.ball(wet, knee, -5 - 2 * i, z + 3, 2.58);
      legs.cord(bandTeal, 1.43, [knee, -5 - 2 * i, z + 3], [foot, end, z + 9]);
      legs.ball(wet, foot, end, z + 9, 2.59, 1.84, 3.8);
    }
    move((_time, attack, hit) => {
      legs.rotation.set(-.59 * attack, 0, side * (.53 * attack + .29 * hit));
    });
    for (const fore of [false, true]) {
      const wing = joint(flight, side * 12, fore ? 17 : 8, fore ? -1 : -10);
      powderWing(wing, side, fore);
      move((time, attack, hit) => {
        const open = kit.stands('spreads', time);
        // Behind a door they stay as they are, a little in, so the eyes on them are on him.
        const { down } = kit.mood;
        const beat = sin(2.3 * time - (fore ? 0 : .61)) * (1 - attack) * (1 - hit) * (1 - .6 * open) * (1 - down);
        wing.rotation.set(0, -side * (.08 + .12 * attack + .3 * down),
          -.1 * attack + side * (.04 * beat + .42 * hit - (fore ? .5 : 1.15) * open + .1 * down), 'ZYX');
      });
    }
  }
  move((time, attack, hit) => {
    body.rotation.x = body.rotation.z = 0;
    flight.position.set(-.6 * attack, 49 - 2.1 * cos(time * 2.3) - 1 * attack, 4 * attack);
    flight.rotation.z = .055 * attack - .08 * hit;
    // A short forward pitch gives the dive its force while keeping the wings
    // inside their tall rest envelope.
    thorax.rotation.set(.12 * attack, -.09 - .16 * attack, .06 * attack - .1 * hit + .035 * sin(time * 2.3));
  });
};

const drainSlate = coat(0x344f68, .38, .14), grateSteel = coat(0x88a8ba, .51, .15);
const stormArmColor = coat(0x4c3d6d, .28, .1), stormPalm = coat(0xc7b9d2, .08, .16);
const concrete = stormArmColor, waterline = stormPalm;

function stormGrate(kit: Kit) {
  // Pitch the mouth of the drain towards the low stage camera. Its front lip sits on the floor.
  const frame = kit.joint(kit.body, 0, 12, 0);
  frame.rotation.x = .26;
  // The square mouth is broad enough to own the arms' reach, while its centre
  // sits a little toward the Beast so the attack can grab forward inside it.
  frame.scale.set(1.58, 1, 1.58);
  frame.position.x = -12;
  frame.box(0x103832, 0, -.46, 0, 68, 3.8, 68);
  // The grate is a vertical square behind the drain, toward the back of the
  // room. Keeping its centre on the drain makes three neighbouring arms read
  // as three columns instead of one sideways tangle.
  const grate = kit.joint(kit.body, 0, 36, -34);
  grate.scale.set(1.58, 1, 1.58);
  grate.position.x = -12;
  grate.rotation.set(-.18, 0, 0);
  for (const side of sides) {
    frame.box(drainSlate, 0, 0, side * 33, 72, 6, 6);
    frame.box(drainSlate, side * 33, 0, 0, 6, 6, 62);
    frame.box(grateSteel, 0, 2.98, side * 30.7, 61, .85, 1.46);
    frame.box(grateSteel, side * 30.7, 2.98, 0, 1.46, .85, 61);
    for (const corner of sides) frame.ball(steel, side * 33, 3, corner * 33, 1.78, .95, 1.78);
    grate.box(drainSlate, 0, side * 31.5, 0, 68, 5.6, 6.6);
    grate.box(drainSlate, side * 31.5, 0, 0, 5.6, 60, 6.6);
    grate.box(grateSteel, 0, side * 31.5, 2.13, 67, 4.68, 3.5);
    grate.box(grateSteel, side * 31.5, 0, 2.13, 4.68, 60, 3.5);
    for (const corner of sides) grate.ball(steel, side * 31.5, corner * 31.5, 4, 1.74, 1.74, .95);
  }
  for (let i = -3; i <= 3; i++) grate.box(grateSteel, i * 8.35, 0, 0, 3.85, 60, 5.8);
  for (let i = -1; i <= 1; i++) grate.box(drainSlate, 0, i * 16, -2, 60, 3.8, 4);
}

// Storm Drain Arm — three thick wet concrete-grey arms in a square slate drain, the steel grate tipped up beside it.
// Sways in a current, snatches left with one hand while the others feel about, recoils down into the drain. Before a grab the
// arms are bent right back with their hands turned at him (`coils`).
const stormArm: Build = kit => {
  const { body, joint, move } = kit;
  kit.turn(.22);
  stormGrate(kit);
  move(() => { body.rotation.x = body.rotation.z = 0; });
  for (const i of [-1, 0, 1]) {
    const lead = i < 0, middle = i === 0;
    const side = middle ? -1 : i, depth = middle ? -10 : 7;
    const rise = middle ? 72 : lead ? 64 : 58, bend = middle ? 3 : i * 4;
    const arm = joint(body, 11 * i, 12 - depth * .26, depth);
    arm.cord(concrete, 13, [0, -3, 0], [bend * .17, rise * .38, 2], [bend * .86, rise * .74, 1], [bend, rise, 0]);
    arm.ball(concrete, bend, rise, 0, 13.2);
    arm.cord(waterline, .98, [bend * .34 + 2, rise * .5, 14.68], [bend * .82 + 2, rise * .72, 13.72], [bend + 1.8, rise, 12.79]);
    const fore = joint(arm, bend, rise, 0);
    const reach = middle ? -3 : i * 5;
    fore.cord(concrete, 12.18, [0, 0, 0], [-side * 2.6, rise * .39, 2], [reach * .48, rise * .77, 4], [reach, rise, 5]);
    bead(fore, -side * 2.4, rise * .42, 14.37, 1.48);
    const size = middle ? 1.55 : 1.46;
    const palm = kit.hand(fore, [reach, rise, 5], size, stormPalm, -side, 5);
    move((time, attack, hit) => {
      // The same current reaches the upper bend and the fingers a little later.
      const wave = time * 1.95 + i * .71;
      const back = kit.stands('coils', time);
      const flow = (1 - .82 * attack) * (1 - .63 * hit) * (1 - .7 * back);
      arm.position.y = 12 - depth * .26 + 1.42 * attack;
      arm.rotation.z = .08 * sin(wave) * flow + (lead ? .1 : -.06 * i) * attack - .05 * hit - (lead ? .5 : .3) * back;
      arm.scale.y = 1 - (middle ? .59 : .49) * hit;
      fore.rotation.set(.15 * cos(wave) + .26 * attack, 0,
        .18 * sin(wave - 1.26) * flow + (lead ? .25 : middle ? .16 : -.18) * attack + i * .18 * hit + (lead ? .2 : -.1) * back);
      palm.rotation.set(.16 + .16 * cos(wave) + (lead ? .72 : .46) * attack + .78 * hit,
        -.18 * side, .38 * sin(wave - 2.42) * flow - side * .19 + (lead ? .54 : -.2) * attack + i * .41 * hit + (lead ? 1.5 : .9) * back);
      palm.scale.y = size * (1 + .46 * hit);
    });
  }
};

// The cloth is caught at the hoist, with two waves and a sag towards the free edge.
function tangledFlag(flag: Piece) {
  const flagSlate = coat(0x5a7194, .32, .08), flagHazard = coat(0xd0c34d, .08, .12);
  for (const half of sides) for (const face of sides) {
    const cloth = new THREE.PlaneGeometry(46, 11, 24, 5);
    if (face < 0) cloth.rotateY(PI);
    const p = cloth.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) + 23, t = x / 46, y = p.getY(i) + half * 5.5;
      const wave = sin(t * 10 + y * .055);
      p.setXYZ(i, x, y - 5 * t + 2.6 * t * wave, 3.6 * wave - 4 * t + .22 * face);
    }
    cloth.computeVertexNormals();
    flag.shape(flagSlate, cloth, 0, 0, 0);
  }
  // Narrow hazard-yellow stripes break the slate cloth without turning the
  // small flag into a second large shape.
  for (const x of [7, 21, 35]) flag.box(flagHazard, x, 0, .8, 4.2, 8.2, .75);
}

const cling = 0xb7c0c6, underside = coat(0x8294a4, .12, .06);
const polePale = coat(0xaab7d5, .12, .16), deadEye = coat(0x0d1622, 0, 0);

// Three arms on each side of the face keep their grip. Wind each in from a
// different point on the body, then behind, under and back across the shaft.
function wraps(knot: Piece, side: number) {
  for (let i = 0; i < 3; i++) {
    const color = i % 2 ? underside : polePale;
    const start = 5 + i * 5, radius = 4.6 + i * .6, slope = i === 0 ? -.7 : i === 1 ? .35 : 1.05;
    const arc: Point[] = [[side * (12 + i * 2), side * (start - 8), -2],
      [side * (18 - i * 2), side * (start - 2), 4], [side * (7 + i), side * (start + 5), 7]];
    for (let j = 0; j <= 10; j++) {
      const a = .45 * j + slope;
      arc.push([side * (Math.cos(a) * radius + (i - 1) * 2), side * (start + (j - 5) * 2.05), Math.sin(a) * radius]);
    }
    knot.cord(color, 1.55, ...arc);
    knot.ball(color, ...arc[arc.length - 1]!, 2.08);
  }
}

// The Thing up the Flagpole — a grey body wound round the top of a tall steel pole in twelve coils, under a slate and
// hazard-yellow flag, its long blank head hung upside down below them, turned to him. It was a ball with two rolling eyes
// (2026-12-22). Hangs quite still as the flag flaps, unwinds a large pale arm knot in a lashing fan, draws its head up. Before a
// blow it has let go with half its arms, and hangs back on the pole until that bends (`bends`).
const flagpole: Build = kit => {
  const { body, joint, move } = kit;
  kit.turn(.18);
  body.box(0x728697, 0, 2.1, 0, 36, 4.2, 34);
  body.box(0xb7bdbf, 0, 5.8, 0, 32, 5.4, 30);
  body.box(slate, 0, 8.7, 0, 22, 1.8, 21);
  for (const side of sides) for (const corner of sides) body.ball(steel, side * 8, 9.8, corner * 8, 1.75);
  const pole = joint(body, 0, 9);
  pole.shape(steel, new THREE.CylinderGeometry(3.26, 4.45, 206, 20), 0, 103, 0);
  pole.shape(grateSteel, new THREE.CylinderGeometry(5.8, 7.7, 10, 20), 0, 5, 0);
  pole.ring(navy, 0, 10, 0, 5.7, 1.2, PI / 2);
  pole.ring(grateSteel, 0, 205, 0, 4.33, 1.18, PI / 2);
  pole.ball(silver, 0, 209, 0, 6.21);
  const flag = joint(pole, 0, 186, -3);
  flag.scale.set(.9, 1.15, 1.05);
  tangledFlag(flag);
  for (const side of sides) pole.ring(silver, 0, 186 + side * 16, 0, 3.88, .9, PI / 2);
  const knot = joint(pole, 0, 177.5);
  for (let i = 0; i < 4; i++) knot.ring(i % 2 ? underside : cling, 0, 8 - i * 4.7, 0, 6.6 + .5 * sin(i * 2), 3.9, PI / 2 + .12 * cos(i * 3));
  // In the pole's own measure, whatever the knot is stretched to.
  const hung = joint(knot, -2, -5, 5);
  hung.scale.set(1 / 2.3, 1 / 1.6, 1 / 1.65);
  const head = joint(hung);
  kit.face(head);
  head.cord(cling, 5.2, [6, 5, -4], [-10, 9, 8], [-22, 1, 13], [-24, -16, 14]);
  head.ball(cling, -24, -40, 14, 14.5, 25, 14);
  head.ball(polePale, -25, -37, 17, 12, 21, 12.4);
  for (const side of sides) head.ball(deadEye, -26 + side * 5.4, -47, 26.6, 3.7, 4.8, 2.2, side * .14);
  head.cord(deadEye, .85, [-31, -28.6, 26.4], [-26, -27.6, 28.2], [-20.5, -28.6, 27]);
  for (const side of sides) {
    wraps(knot, side);
    for (let i = 0; i < 3; i++) {
      // Each free end turns about its last curve around the pole. In the
      // clinging pose the hook at the tip returns across the shaft.
      const shade = i % 2 ? underside : polePale;
      const y = side * (1.7 + 3.5 * i), z = i % 2 ? 3.2 : -4;
      const anchor: Point = [-6.2, y, z];
      knot.cord(shade, 2.36, [8, side * 4, 0], [2, y - side, z * 2.4], anchor);
      knot.ball(shade, ...anchor, 2.54);
      const arm = joint(knot, ...anchor);
      const endX = side * (15 + 4 * i), endY = -12 - i * 7, endZ = -z * 2.5;
      arm.cord(shade, 2.05, [0, 0, 0], [side * 4, -4, -z], [side * 8, endY * .55, endZ * .62],
        [side * 12, endY * .82, endZ * .86], [endX, endY, endZ]);
      arm.ball(shade, endX, endY, endZ, 2.25);
      for (const finger of sides) {
        const fingerX = endX + side * finger * 2.1, fingerY = endY - 3 - (finger > 0 ? 2 : 0), fingerZ = endZ + finger * 1.4;
        arm.cord(shade, .55, [endX, endY, endZ], [fingerX, fingerY, fingerZ]);
        arm.ball(shade, fingerX, fingerY, fingerZ, .72);
      }
      move((time, attack, hit) => {
        const flick = sin(time * 7 + i * 1.7 + side);
        const coil = 1.62 + .12 * sin(i * 2 + side);
        const lash = .26 - side * (.18 * i + .042) + .048 * flick;
        // Turn out from the shaft before the lash extends so it clears the finial.
        const loose = kit.stands('bends', time);
        const unwind = 1 - (1 - attack) ** 2.35;
        // Let go, it is up over its head, the way round that it unwinds.
        const over = side > 0 ? -3.75 + .3 * i : 4.25 - .3 * i;
        arm.rotation.z = (-side * coil * (1 - loose) + (over + .05 * flick) * loose) * (1 - unwind) + lash * unwind;
        const folded = .62 - .018 * i;
        arm.scale.set(folded + (1.05 - .1 * i - folded) * Math.max(attack ** 2, .8 * loose) - .04 * hit,
          1 - .2 * hit - .1 * attack, 1);
      });
    }
  }
  move((time, attack, hit) => {
    const shiver = sin(23 * time) * max(0, sin(time * .8)) ** 8 * (1 - attack);
    body.rotation.set(0, -.18, 0);
    pole.rotation.z = .012 * shiver + .02 * attack - .06 * hit;
    flag.rotation.set(0, .29 * sin(time * 4.2) + .22 * attack, .06 + .075 * cos(time * 4.2) - .012 * hit);
    knot.position.x = 5 * attack;
    knot.position.y = 177.5 + .52 * shiver + 4 * hit;
    knot.scale.set(2.3, 1.6 - .16 * hit, 1.65);
    head.position.set(-5 * attack, 15 * hit, 7 * attack);
    head.rotation.set(-.12 * attack, .1 * sin(time * .45), .035 * sin(time * .6) + .03 * shiver - .5 * attack + .2 * hit);
  });
};

const hide = coat(0x93ada2, .03, .03), rim = coat(0xb4c8bb, .02, .04), crease = coat(0x6a877d, .06, .02);
const under = coat(0x0b2226, .06, .02), bottomIris = coat(0x4fa9a4, .03, .3), bottomWhite = coat(0xd9dfcc, .02, .34), pupil = coat(0x0a2a28, .12, .04);

/** Its back's height, how high the gap under it goes, and how far its hide stands out across and toward us. */
const BACK = 132, GAP = 100, ACROSS = 76, DEEP = 46;

/**
 * Where its hide hangs, `down` from the top of its back (0) to the floor (1) and `side` round one half of it from the
 * gap's front edge (0) to its back edge (1): `half` -1 for the near half and 1 for the far one. Its folds hang straight
 * down and open toward the floor; `out` stands it off, `folded` is how deep the folds go.
 */
function hung(half: number, down: number, side: number, out: number, folded: number): Point {
  const slope = down * PI / 2;
  const up = BACK * cos(slope) ** .82, wide = sin(slope) ** .74 * (1 + .1 * down ** 8);
  const gap = up >= GAP ? 0 : .76 * (1 - (up / GAP) ** 2) ** .56;
  const angle = half * (gap + (PI - 2 * gap) * side);
  const ripple = 1 + folded * (.02 + .13 * down ** 1.3) * (.64 * sin(10 * angle + 1.2 * sin(2.6 * down)) + .36 * sin(15 * angle + 1.7 - 2 * down))
    // And creased across, as old skin is where it bends.
    + folded * .016 * max(0, down - .3) * sin(46 * down + 2.4 * sin(3 * angle) + 5 * side);
  // Its backbone stands out under the hide, a joint at a time, over the top from the one side to the other.
  const joints = folded * .062 * Math.exp(-(((side - .5) / .16) ** 2)) * (.5 - .5 * cos(down * 2 * PI * 5)) ** .9 * max(0, 1 - (down / .8) ** 3);
  // Bent: the top of its back stands away from him, and the hide trails long on his side.
  const bent = 30 * (up / BACK) ** 1.5 - 13 * (half < 0 ? (1 - up / BACK) ** 3 * Math.abs(sin(angle)) : 0) - 9;
  return [ACROSS * wide * (ripple + joints) * out * sin(angle) + bent, up * (.5 + .5 * out) * (1 + joints), DEEP * wide * ripple * out * cos(angle)];
}

/** One half of its hide as a skin, seen from outside, or from under it where `inside`. */
function pelt(half: number, out: number, folded: number, inside = false) {
  const down = 72, round = 96, spots: number[] = [], faces: number[] = [];
  for (let i = 0; i <= down; i++) for (let j = 0; j <= round; j++) spots.push(...hung(half, i / down, j / round, out, folded));
  for (let i = 0; i < down; i++) for (let j = 0; j < round; j++) {
    const a = i * (round + 1) + j, b = a + round + 1;
    if ((half > 0) !== inside) faces.push(a, b, a + 1, a + 1, b, b + 1);
    else faces.push(a, a + 1, b, a + 1, b + 1, b);
  }
  const skin = new THREE.BufferGeometry();
  skin.setIndex(faces);
  skin.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3));
  skin.computeVertexNormals();
  return skin;
}

/** One eye in the dark under its back: a dull one that looks at him, with a heavy lid; on a joint of its own at its middle. */
function bottomEye(kit: Kit, dark: Piece, [x, y, z]: Point, r: number, lean: number) {
  const eye = kit.joint(dark, x, y, z), open = kit.joint(eye), shut = kit.joint(eye);
  open.ball(bottomWhite, 0, 0, 0, r, r, .7 * r);
  open.ball(bottomIris, -.2 * r, -.06 * r, .46 * r, .6 * r, .62 * r, .34 * r);
  open.ball(pupil, -.27 * r, -.07 * r, .72 * r, .27 * r, .31 * r, .14 * r);
  const lid = new THREE.SphereGeometry(1.12 * r, 24, 12, 0, 2 * PI, 0, .42 * PI).scale(1, 1, .8);
  open.shape(crease, lid, 0, 0, 0, lean);
  kit.line(shut, crease, [0, 0, .5 * r], 1.7 * r, .12 * r);
  kit.lids(open, shut);
  kit.move((time, attack, hit) => { eye.scale.set(1, max(.08, (1 + .18 * attack) * (1 - .92 * hit)), 1); });
}

/**
 * The Thing from the Bottom — a high bent back with old hide hung over it in long folds to the floor, and under it a gap
 * as dark as where it came from, with four eyes in it (the coordinator, 2026-12-23: "hide hung in long folds from a high
 * bent back, an arch with a dark gap under it, its eyes only in that dark"; "let the dark gap under the arch be big and
 * the eyes few (three or four, uneven), since the Thousand Eyes already owns 'many'"). It was a low loaf of eyes, the
 * Thousand Eyes' lying down. It stands quite still and looks; its near side lifts off the floor whole and comes down on
 * him; a blow sags it in the middle.
 */
const bottom: Build = kit => {
  const { body, joint, move } = kit;
  kit.turn(.3);
  // It lifts by its near side, so it is hung from where its far side stands.
  const over = joint(body, 74, 0), all = joint(over, -74, 0);
  for (const half of sides) {
    all.shape(crease, pelt(half, .985, 0), 0, 0, 0);
    all.shape(hide, pelt(half, 1, 1), 0, 0, 0);
    all.shape(under, pelt(half, .93, 1, true), 0, 0, 0);
    // The hide's own thickness along the gap, before and behind.
    for (const side of [0, 1]) {
      const edge: Point[] = [];
      for (let i = 0; i <= 16; i++) edge.push(hung(half, .45 + .55 * i / 16, side, .975, 1));
      all.cord(rim, 2.7, ...edge);
    }
  }
  // The dark it carries under its back, lower at one side.
  const dark = joint(all, 6, 82, 0);
  dark.ball(under, 0, 4, 0, 55, 38, 34);
  dark.ball(under, 22, -17, 0, 24, 20, 24);
  bottomEye(kit, dark, [-22, -18, 28], 8.6, .2);
  bottomEye(kit, dark, [-14, 3, 31], 3.5, -.2);
  bottomEye(kit, dark, [9, -9, 32], 5.6, -.3);
  bottomEye(kit, dark, [25, -33, 21], 4.2, .1);
  move((time, attack, hit) => {
    const breath = sin(time * .8);
    body.rotation.x = body.rotation.z = 0;
    body.position.x = 3 * hit - 8 * attack;
    over.rotation.z = -.34 * attack;
    over.scale.set(1 + .06 * hit, 1 + .006 * breath + .1 * attack - .26 * hit, 1);
    dark.position.y = 82 + .8 * breath - 10 * hit;
    dark.rotation.z = .2 * attack;
  });
};

const panel = 0xf4edd7, tyre = 0x243b52, windscreen = coat(0x173851, .33, .12);
const beam = coat(0xdeffff, .04, .94);

function vanWheel(wheel: Piece, side: number) {
  wheel.shape(tyre, turned([[0, -7], [13, -7], [16, -4.5], [16, 4.5], [13, 7], [0, 7]])
    .rotateZ(-side * PI / 2), 0, 0, 0);
  for (let i = 0; i < 14; i++) {
    const a = i * PI / 7;
    wheel.shape(0x2d485e, new THREE.BoxGeometry(10, 1.7, 4.7).rotateX(a), 0, 15.49 * cos(a), 15.49 * sin(a));
  }
  wheel.shape(steel, new THREE.TorusGeometry(8.68, 1.38, 7, 22).rotateY(PI / 2), side * 7, 0, 0);
  wheel.ball(grateSteel, side * 7, 0, 0, 1.89, 8, 8);
  wheel.ball(drainSlate, side * 8.6, 0, 0, 1.16, 4.34, 4.34);
  for (let i = 0; i < 5; i++) {
    const a = i * PI * .4;
    wheel.ball(silver, side * 8.5, 6.26 * cos(a), 6.26 * sin(a), 1.1);
  }
}

// The Site Van — a cream delivery box with a slate stripe, empty night-blue cab, staring lamps and gritted grille.
// Shudders on its springs with lamps pulsing, surges nose-down with lamps flaring, rocks back on the rear axle.
const siteVan: Build = kit => {
  const { body, joint, move } = kit;
  kit.turn(.9);
  // The origin is the rear axle. Only the sprung body dips when it accelerates.
  const van = joint(body, 0, -16, 52);
  van.box(ink, 0, 19, 0, 71, 11, 150);
  van.box(panel, 0, 54, -26, 78, 74, 110);
  van.box(panel, 0, 54, 36, 77, 72, 52);
  van.box(panel, 0, 90, -10, 80, 7, 145);
  van.box(0xd1cdbd, 0, 86.6, -10, 79, 2, 144);
  van.box(ink, 0, 69, 60.8, 72, 32, 5);
  van.box(windscreen, 0, 69, 63.2, 68, 28, 3);
  van.box(0x467187, -17, 70, 64.93, 4.3, 23, .7, -.53);
  van.box(0x467187, -10, 73, 64.93, 1.8, 15, .7, -.53);
  van.box(panel, 0, 36, 63, 78, 38, 40);
  van.box(white, 0, 54.4, 69, 76, 4.4, 27);
  van.box(drainSlate, 0, 20.6, 80, 83, 10, 12);
  van.box(grateSteel, 0, 22.6, 85, 79, 4.6, 4);
  van.box(ink, 0, 36, 82.6, 33, 19, 5);
  for (let i = -3; i <= 3; i++) van.box(steel, i * 4.18, 36, 85.1, 2.63, 15, 2.51);
  for (const side of sides) {
    van.box(panel, side * 38, 53, -27, 4, 66, 105);
    van.box(0xc8c8b8, side * 39, 53, 43, 3, 66, 38);
    van.box(panel, side * 40, 53, 43, 2, 63, 35);
    van.box(ink, side * 41, 69, 43, 2.5, 29, 32);
    van.box(windscreen, side * 42, 69, 43, 2, 25, 28);
    van.box(slate, side * 40.34, 43, -8, 3.1, 10.7, 140);
    van.box(steel, side * 42, 51, 33, 2, 2.71, 9);
    van.cord(drainSlate, 1.66, [side * 40, 58, 55], [side * 47, 58, 57], [side * 48, 64, 56]);
    van.box(navy, side * 48, 65, 56, 7, 13, 6);
    van.box(steel, side * 48, 65, 53, 5.8, 11, 1.4);
    for (const axle of [-52, 52]) {
      van.shape(drainSlate, new THREE.TorusGeometry(17.6, 2.55, 8, 24, PI).rotateY(PI / 2), side * 40, 16, axle);
      const wheel = joint(body, side * 39, 0, axle + 52);
      vanWheel(wheel, side);
      move((_time, attack, hit) => { wheel.rotation.x = 2.1 * attack - .31 * hit; });
    }
    const x = side * 26.7;
    van.ball(ink, x, 40, 81, 11.72, 11.72, 4.8);
    van.ring(steel, x, 40, 84.2, 10.45, 1.24);
    van.ball(glass, x, 40, 84, 9.55, 9.55, 4);
    const lamp = joint(van, x, 40, 86);
    lamp.ball(beam, 0, 0, 0, 8.52, 8.52, 3.95);
    move((time, attack) => { lamp.scale.setScalar(.93 + .085 * sin(7 * time) + .43 * attack); });
  }
  for (const [x, z, r] of [[-24, 43, 1.66], [3, 56, 1.24], [29, 37, 2.04], [36, 23, 1.3],
    [33, -16, 1.65], [24, -49, 2.15], [34, -61, 1.27]] as const) bead(van, x, 93.46, z, r);
  move((time, attack, hit) => {
    body.rotation.set(-.255 * hit, -.9, 0, 'YXZ');
    body.position.x = -34 * attack + 6 * hit;
    van.position.y = -16 + .39 * sin(31 * time) - 1.7 * attack;
    van.rotation.set(.006 * sin(24 * time) + .066 * attack - .028 * hit, 0, .009 * cos(31 * time));
  });
};

const tallGrey = 0xd6e2e5, shadeBlue = 0x94adbd, tallViolet = coat(0x5a438f, .2, .12);
const ultramarine = coat(0x233fc6, .14, .24);

// The Tall Thing — a bare, straight pale-grey line with attached violet arms and two small ultramarine eyes.
// Barely sways while its eyes slide, falls stiffly from the feet, wobbles back and forth when struck.
const tallThing: Build = kit => {
  const { body, joint, move } = kit;
  kit.turn(.21);
  const spine = joint(body, 0, 69);
  // A continuous stripe on the far side follows the slight tuck at the waist.
  function column(part: Piece, x: number, bottom: number, height: number, radius: number, torso = false, strong = false) {
    const profile = [[0, 0], [.73, .01], [.95, .04], [1, .12], [torso ? .84 : .99, .34],
      [torso ? .9 : .98, .49], [.98, .73], [1, .94], [.84, .98], [0, 1]]
      .map(([r, h]) => new THREE.Vector2(r! * radius, h! * height));
    part.shape(torso || strong ? tallViolet : shadeBlue, new THREE.LatheGeometry(profile, 7, -1.65, 1.26), x, bottom, 0);
    part.shape(torso ? tallViolet : tallGrey, new THREE.LatheGeometry(profile, 23, -.39, PI * 2 - 1.26), x, bottom, 0);
  }
  column(spine, 0, -4, 56, 9.8, true);
  spine.cord(tallGrey, 4.82, [0, 48, 0], [0, 57, 0]);
  spine.ball(tallGrey, 0, 62, 0, 10.2, 10.55, 10.2);
  const gaze = joint(spine, 0, 62);
  gaze.scale.set(1.2, 1.2, 1.09);
  for (const side of sides) {
    column(body, side * 5.3, 1, 70, 4.42);
    body.ball(shadeBlue, side * 5.3, 2.75, 1.91, 5.04, 2.75, 7.1);
    body.ball(tallGrey, side * 5.3, 3.56, 1.64, 4.96, 3.14, 7);
    spine.ball(tallGrey, side * 11, 48, 0, 6.62, 4.3, 4.91);
    spine.cord(tallGrey, 2.6, [side * 7.5, 48, 0], [side * 14, 48, 0]);
    column(spine, side * 14, -14, 63, 3.36, false, true);
    spine.ball(tallViolet, side * 14, -13, .21, 3.48, 5.65, 3.83);
    const x = side * 3.48;
    gaze.ball(ink, x, 0, 8.21, 2.96, 3.2, 1.98);
    gaze.ball(white, x, 0, 8.99, 2.66, 2.81, 1.94);
    gaze.ball(ultramarine, x - .53, 0, 10.53, 2.08, 2.36, .98);
    gaze.ball(ink, x - .89, 0, 11.34, .87, 1.33, .34);
    gaze.ball(white, x - .36, .81, 11.63, .45);
  }
  move((time, attack, hit) => {
    const sway = .009 * sin(.82 * time);
    const fall = .37 * attack ** 2;
    const tilt = sway + fall + hit * (.12 * sin(time * 13) - .14);
    body.rotation.set(0, -.21, tilt, 'ZYX');
    body.position.x = 8 * attack;
    // Pivot on the lower of the two rounded feet.
    const sole = Math.hypot(2.75 * cos(tilt), 5.15 * sin(tilt));
    body.position.y = 5.18 * Math.abs(sin(tilt)) + .4 * sin(tilt) + sole - 2.75 * cos(tilt);
    spine.rotation.z = -.3 * attack + .16 * hit * sin(time * 13 - 1.4);
    gaze.rotation.y = -.13 + .22 * sin(.94 * time) - .16 * attack;
    // The house eye is a narrow shut lid in fear. It opens hard only for the
    // attack, while the hit squeezes it tighter still.
    gaze.scale.y = (0.1 + 1.0 * attack) * (1 - .55 * hit);
  });
};

const haze = coat(0xc8bed3, 0, .2), vapour = coat(0xdedbe6, 0, .24);
const cloudTop = coat(0xedeaf0, 0, .26), cloudBase = coat(0x554b80, .08, .14);

// Turn the normals gently up and out into the bank. Neighbouring puffs share
// a soft light instead of each casting a deep round shadow along its edge.
function billow(part: Piece, color: number, x: number, y: number, z: number, width: number, height: number, depth: number) {
  const sphere = new THREE.SphereGeometry(1, 18, 11).scale(width, height, depth);
  const normals = sphere.getAttribute('normal'), normal = new THREE.Vector3();
  for (let i = 0; i < normals.count; i++) {
    normal.fromBufferAttribute(normals, i);
    normal.y += .48;
    normal.z += .42;
    normal.normalize();
    normals.setXYZ(i, normal.x, normal.y, normal.z);
  }
  part.shape(color, sphere, x, y, z);
}

function fogCurl(part: Piece, length: number, height: number, color: number, at: Point = [0, 0, 0]) {
  const path = new THREE.CatmullRomCurve3([
    new THREE.Vector3(), new THREE.Vector3(-.39 * length, -3, 7),
    new THREE.Vector3(-.84 * length, .05 * height, 12), new THREE.Vector3(-length, .69 * height, 13),
    new THREE.Vector3(-.83 * length, height, 12), new THREE.Vector3(-.69 * length, .7 * height, 13),
  ]);
  const steps = 30, radial = 12;
  const tube = new THREE.TubeGeometry(path, steps, 1, radial);
  const p = tube.getAttribute('position'), v = new THREE.Vector3(), n = tube.getAttribute('normal');
  for (let i = 0; i < p.count; i++) {
    const t = Math.floor(i / (radial + 1)) / steps;
    v.fromBufferAttribute(n, i).multiplyScalar(12 * (1 - t) ** 1.3 + 1.6);
    p.setXYZ(i, p.getX(i) + v.x, p.getY(i) + v.y, p.getZ(i) + v.z);
  }
  tube.computeVertexNormals();
  part.shape(color, tube, ...at);
  billow(part, color, ...at, 16.2, 14.6, 15.4);
  part.ball(color, at[0] - .69 * length, at[1] + .7 * height, at[2] + 13, 2.65);
}

// The Fog — low blue-grey ground mist under overlapping pale billows, with three curling fingers out in front.
// Drifts and swells in slow rolls, rises and reaches left to swallow the light, thins and draws back.
const fog: Build = kit => {
  const { body, joint, move } = kit;
  kit.turn(.16);
  billow(body, cloudBase, 0, 10, 0, 98, 10, 39);
  billow(body, haze, -2, 16, 3, 95, 15, 41);
  // The back rank rises through the middle. A lower offset rank flows across
  // its feet, breaking up the outline of each of the taller billows.
  for (const back of [true, false]) for (let i = -2; i <= 2; i++) {
    const x = 32 * i + (back ? 4 : -6);
    const bank = joint(body, x, 0, back ? -6 : 18);
    const height = back ? 73 - 10.5 * i ** 2 + 5 * sin(4.3 * i) : 39 - 4 * i ** 2 + 6 * cos(3.6 * i);
    const r = back ? 34 - i ** 2 : 24;
    const swell = back && i === 0 ? .064 : .12;
    billow(bank, back ? haze : cloudBase, 0, height * .43, 0, r * 1.23, height * .42, r);
    billow(bank, back ? vapour : haze, 4, height * .58, 4, r, height * .39, r * .84);
    billow(bank, back ? cloudTop : vapour, -4, height * .72, 4, r * .73, height * .32, r * .64);
    billow(bank, vapour, -r * .64, height * .53, 9, r * .57, height * .32, r * .52);
    billow(bank, back ? vapour : haze, r * .63, height * .41, 12, r * .6, height * .36, r * .57);
    billow(bank, haze, 7, height * .31, r * .66, r * .83, height * .27, r * .53);
    if (!back) billow(bank, cloudBase, -10, 5, 18, 27, 5, 14);
    if (back && i === 2) fogCurl(bank, -31, 18, vapour, [5, 18, 2]);
    move((time, attack, hit) => {
      const phase = time * .97 + i * 1.19 + (back ? 0 : 1.79);
      bank.position.x = x + 5.1 * sin(phase) - (back ? 24 : 13) * attack + 5 * hit;
      bank.scale.set(1 + .08 * cos(phase), 1 + swell * sin(phase + .73) + (back ? .53 : .34) * attack, 1 + .09 * sin(phase));
      bank.rotation.y = .19 * cos(phase);
    });
  }
  for (let i = 0; i < 3; i++) {
    const curl = joint(body, -68 + 41 * i, 16 - i, 21 + i * 12);
    fogCurl(curl, 39 - i * 4, 21 - i * 4, i === 0 ? vapour : haze);
    move((time, attack, hit) => {
      const roll = sin(1.47 * time + i * 2);
      curl.position.y = 18.5 - i + 6 * attack;
      curl.rotation.set(.08 * roll, .14 * roll, -.1 * roll - (.3 - i * .09) * attack);
      curl.scale.set(1 + .1 * roll + (1.02 + i * .22) * attack - .42 * hit, 1 + .35 * attack, 1);
    });
  }
  move((_time, attack, hit) => {
    body.rotation.x = body.rotation.z = 0;
    body.position.x = -23 * attack + 25 * hit;
    // Draw the edges back with the crown so the flattened bank still fits its space.
    body.scale.set(.86 * (1 - .42 * hit), 1.24 * (1 - .45 * hit), .94 * (1 - .38 * hit));
  });
};

export const ACT_THREE_FIGURES: Readonly<Record<string, Build>> = {
  // The art tables retain the original style keys alongside the Yard's a3_ fight keys.
  kennel_dog: kennelDog, a3_kennel_dog: kennelDog,
  a3_extra_dog: dogOf(false), a3_extra_dog_up: dogOf(true),
  fence_walker: fenceWalker, a3_fence_walker: fenceWalker,
  a3_gate_guard: gateGuard,
  a3_crawler: shutterCrawler,
  a3_big_moth: floodlightMoth,
  a3_storm_arm: stormArm,
  a3_pole: flagpole,
  runner: bottom, a3_runner: bottom,
  a3_van: siteVan,
  a3_tall: tallThing,
  a3_fog: fog,
};
