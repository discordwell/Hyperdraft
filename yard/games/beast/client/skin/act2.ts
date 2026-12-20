import * as THREE from 'three';
import type { Build, Kit, Piece, Point } from './kit.ts';
import { coat, cream, ink, navy, pool, sides, slate, steel, teal, white } from './kit.ts';

// Act 2's things (content/act2/things.ts) and the Director in the 3D cast (beast cast-3d, 2026-12-20), each a figure of its own, built by Codex from the art tables' words
// (art/tables.ts) in the kit's shapes and palette (kit.ts), by kind: the key behind `enemy/` and `beast_`.

const { cos, sin, PI } = Math;
const skin = 0xffdbbd, night = 0x223e64, iron = 0x626f80;
const brightSteel = coat(0xd6f0f6, .39, .26);

function lathe(...profile: [number, number][]) {
  return new THREE.LatheGeometry(profile.map(([radius, height]) => new THREE.Vector2(radius, height)), 20);
}

// Both ends stay sewn on. Model along local +z, then fit to the moving grip after the tool's motion.
function span(kit: Kit, parent: Piece, start: Point, tool: Piece, end: Point, length: number) {
  const part = kit.joint(parent, ...start);
  const forward = new THREE.Vector3(0, 0, 1), target = new THREE.Vector3();
  kit.move(() => {
    target.set(...end).applyQuaternion(tool.quaternion).add(tool.position).sub(part.position);
    part.scale.z = target.length() / length;
    part.quaternion.setFromUnitVectors(forward, target.normalize());
  });
  return part;
}

function sleeve(kit: Kit, parent: Piece, start: Point, tool: Piece, end: Point, cloth: number, cuff: number, radius: number) {
  const arm = span(kit, parent, start, tool, end, 24);
  const elbow = Math.sign(start[0]) * radius * .75;
  arm.cord(cloth, radius, [0, 0, 0], [elbow, -radius * 1.35, 12], [0, 0, 24]);
  arm.ball(cloth, 0, 0, 24, radius, radius, 1.6);
  arm.ball(cuff, elbow * .34, -radius * .57, 21, radius * 1.16, radius * 1.16, 3);
}

// The Director — straight, silver at the temples, a long fitted slate coat and a big warded key held out on its cord.
// Breathes as the key turns, orders the way clear with a flat palm, steps back chin high as the hem swings.
function director(kit: Kit) {
  const { body, joint, move } = kit;
  kit.turn(.23);
  const wool = 0x324d76, facing = 0x48648b, silver = 0xa4b4bf;
  const step = joint(body, 7, -30);
  for (const side of sides) {
    const foot = side > 0 ? step : body, x = side > 0 ? 0 : -7, y = side > 0 ? -15 : -45;
    foot.ball(night, x, y + 12, 0, 4.3, 14, 4.6);
    foot.box(ink, x, y - 3, 2, 9.8, 2.8, 17);
    foot.ball(navy, x, y - .7, 3, 5.3, 3.6, 9.6);
  }
  const back = joint(body);
  const skirt = joint(back, 0, -2);
  skirt.shape(wool, lathe([0, -33], [17, -33], [18, -32], [14, -12], [11.8, 3], [0, 3]).scale(1, 1, .69), 0, 0, 0);
  skirt.cord(night, .62, [0, 2, 8.3], [0, -13, 9.7], [0, -32, 12.4]);
  back.shape(wool, lathe([0, -4], [12.4, -4], [12, 1], [14.8, 15], [14, 18], [10, 20], [0, 21])
    .scale(1, 1, .71), 0, 0, 0);
  back.cord(night, .64, [0, -3, 8.6], [0, 2, 8.6], [0, 16, 10.5]);
  for (let i = 0; i < 6; i++) {
    const y = 13 - i * 6.6;
    if (y > -2) back.ball(steel, 0, y, 8.6 + y * .14, 1.12);
    else skirt.ball(steel, 0, y + 2, 8.1 - y * .12, 1.12);
  }
  back.ball(skin, 0, 23, 0, 5.4, 7, 5);
  back.shape(night, new THREE.CylinderGeometry(8.3, 9.1, 6, 20), 0, 20.6, 0);
  for (const side of sides) {
    back.box(facing, side * 6.9, 19.6, 6, 5.4, 8.3, 4, -side * .22);
    back.box(cream, side * 2.9, 19.4, 9.2, 4.4, 8, 2, -side * .61);
    back.ball(wool, side * 12.6, 15, 0, 5, 5, 6);
  }
  const head = joint(back, 0, 34, 1.8);
  head.ball(iron, 0, 2, -2, 12.8, 12.9, 10.7);
  head.ball(skin, 0, 0, 0, 11.6, 12.6, 10.5);
  for (const side of sides) {
    head.ball(skin, side * 11.1, -1.6, 1.2, 2, 3.2, 1.9);
    head.ball(iron, side * 10.1, 5, 2.7, 2.8, 7.1, 4.4, side * .24);
    head.ball(silver, side * 10.4, 3.3, 5.1, 1.45, 5.1, 2.5, side * .28);
    head.ball(iron, side * 4.7, 3.8, 9.5, 3.3, .66, .8, -side * .12);
    head.cord(0xc29689, .43, [side * 2.8, -2, 9.9], [side * 5, -2.5, 9.3], [side * 7.2, -2, 8.2]);
  }
  // A low side part and one brushed-back wave, clear of her brows.
  head.ball(iron, -3.7, 10.7, 4, 9.2, 4.6, 6.6, .35);
  head.ball(iron, 7.2, 9.4, 4, 6.3, 4.1, 5.9, -.65);
  head.ball(silver, -4.8, 9.6, 9, 6.9, 1.25, 1.5, .38);
  kit.eyes(head, .55, 9.45, 4.35, 2.16);
  head.ball(skin, 0, -2.1, 10.3, 1.8, 2.1, 2.2);
  head.box(ink, 0, -6.05, 9.35, 7.3, 1.15, 1.35);

  const arm = joint(back, -13, 15);
  arm.cord(wool, 4.45, [0, 0, 0], [-1.8, -14, 1], [0, -29, 3.7]);
  arm.ball(facing, 0, -28, 3.6, 4.7, 2.4, 4.7);
  const palm = kit.hand(arm, [0, -32, 4], .57, skin, -1, 5);
  back.cord(wool, 4.6, [13, 15, 0], [20, .5, 3], [29, 7.8, 12]);
  back.ball(facing, 28.3, 7.2, 11.4, 4.6, 3.1, 4.7, .7);
  const grip = kit.hand(back, [30, 8.6, 12.6], .44, skin, -1);
  grip.rotation.set(.58, .3, -.45);
  grip.scale.y = .32;
  back.cord(ink, .74, [-6, 22, 6], [-4, 15, 11.4], [12, 8.1, 14.5], [33, 11, 15],
    [16, 12, 12], [8, 17, 8.6], [6, 22, 6]);
  const key = joint(back, 33, 11, 15);
  key.cord(ink, .8, [0, 0, 0], [0, -6, 0]);
  key.ring(brightSteel, 0, -10, 0, 4.45, 1.46);
  key.box(brightSteel, 0, -21, 0, 3, 15, 3);
  for (const y of [-16.5, -27.5]) key.ring(steel, 0, y, 0, 1.7, .75, PI / 2);
  for (const y of [-22, -26]) key.box(brightSteel, 2.9, y, 0, y === -22 ? 5.4 : 7, 2.6, 2.8);
  move((time, attack, hit) => {
    const breath = sin(time * 1.74);
    step.position.set(7 + 5 * hit, -30 + 7 * hit * (1 - hit), -3 * hit);
    back.position.set(3 * hit - 1.7 * attack, .44 * breath, 0);
    back.rotation.z = .11 * attack + .075 * hit;
    skirt.rotation.z = -.11 * attack + .17 * hit;
    head.rotation.set(-.22 * hit, -.13 - .09 * attack, -.09 * attack);
    arm.rotation.z = -.18 - 1.56 * attack - .08 * hit;
    palm.rotation.set(0, -.35 - .69 * attack, PI - 3.17 * attack - arm.rotation.z, 'ZXY');
    key.rotation.set(.07 * breath, .28 + .73 * sin(time * 1.1), .05 * breath + .47 * attack - .37 * hit);
  });
}

function peakedCap(kit: Kit, head: Piece, up: number, captain: boolean) {
  const cap = kit.joint(head, 0, up, 0);
  cap.shape(ink, new THREE.CylinderGeometry(18, 17, 5, 24).scale(1, 1, .87), 0, 0, 0);
  cap.ball(ink, 0, -2, 11, 18.5, 1.95, 13);
  cap.shape(captain ? navy : night, lathe([0, 0], [17, 0], [22, 5], [22.5, 7], [20, 9], [0, 10])
    .scale(1, 1, .87).rotateX(-.19), 0, 1.5, 0);
  cap.shape(captain ? steel : slate, new THREE.CylinderGeometry(18.6, 18, captain ? 4.6 : 2.3, 24)
    .scale(1, 1, .88), 0, .5, 0);
  if (!captain) {
    cap.ball(ink, 0, 6.4, 17.5, 4.8, 4.8, 1.9);
    cap.ball(steel, 0, 6.4, 18.6, 4, 4, 1.65);
  }
  return cap;
}

function boot(leg: Piece, x: number, y: number, width: number, leather: number) {
  leg.box(ink, x, y - 4.8, 3.5, width + 1, 4, 26);
  leg.box(leather, x, y, 3.5, width, 10, 25);
  leg.box(leather, x, y + 6, 0, width - 1, 12, 17);
}

// Office Security — square night-blue jacket, low peaked cap, flared net gun and long cutters off one hip.
// Shifts from boot to boot, shoulders the gun with an upward kick, staggers back under a tipping cap.
function security(kit: Kit) {
  const { body, joint, move } = kit;
  kit.turn(.32);
  const face = 0xe5b695, mesh = 0x92b8a8;
  for (const side of sides) {
    body.ball(night, side * 13, -26, 0, 11.7, 17, 11, side * .14);
    boot(body, side * 15, -43, 21, navy);
  }
  const chest = joint(body);
  chest.box(night, 0, .5, 0, 48, 35, 31);
  chest.box(ink, 0, -15.5, 0, 49, 7.5, 32);
  chest.box(steel, 0, -15.5, 16.5, 11, 6.6, 2.4);
  chest.box(ink, 0, -15.5, 18, 6.6, 3, 1);
  const head = joint(chest, 0, 25, 3);
  head.box(face, 0, 0, 0, 33, 26, 28);
  for (const side of sides) {
    chest.ball(night, side * 23, 8, 0, 10, 10, 13);
    chest.box(steel, side * 23, 16.5, .5, 14.5, 4.6, 19, -side * .13);
    head.ball(face, side * 16, -.8, 1.5, 3.1, 5.4, 3);
    head.box(ink, side * 15.4, 5.1, 4, 3.5, 12, 8);
  }
  kit.eyes(head, 1.3, 13.7, 6.9, 3.45, true);
  head.ball(face, 0, -2.3, 14.6, 4.2, 3.2, 4);
  head.cord(ink, 1.3, [-7.4, -8.5, 13.6], [-4, -6.7, 14.3], [4, -6.7, 14.3], [7.4, -8.5, 13.6]);
  const cap = peakedCap(kit, head, 10.4, false);

  const cutters = joint(chest, 24, -13.8, 10);
  cutters.ring(ink, 0, 0, 0, 4, 1.6);
  for (const side of sides) {
    cutters.box(steel, side * 2.7, -2.6, 1.2, 3.7, 9, 3.7, -side * .26);
    cutters.cord(steel, 1.55, [side * 2, -6, 1.4], [-side * 3, -12, 1.4], [-side * 5.5, -29, 1.4]);
    cutters.box(teal, side * 5, -25, 1.4, 4.1, 12, 4.2, side * .15);
    cutters.ball(ink, side * 2.4, -8, 3, 1.6);
  }
  cutters.box(navy, 0, -8, 1.2, 10, 4.4, 2.7);

  const gun = joint(chest);
  gun.box(ink, 15, .2, 0, 17, 10.5, 12);
  gun.box(teal, -3, 0, 0, 35, 15, 15);
  gun.box(0x19a89e, -4, 6.5, 0, 29, 4.2, 13);
  gun.box(navy, 9, -7, 0, 7, 12, 6, .19);
  gun.box(steel, 5, 1, 7.4, 9, 5, 1.6);
  for (const x of [-14, -10, -6]) gun.box(night, x, 1, 7.5, 2, 7, 1.7, -.15);
  // Angle the flared end out towards the lens so the rolled net reads even at port.
  gun.shape(teal, lathe([0, 0], [8, 0], [13.6, 14], [13.6, 16], [0, 16]), -18, 0, 0, PI / 2);
  gun.shape(ink, new THREE.CylinderGeometry(12.4, 12.4, 1.5, 24), -34.5, 0, 0, PI / 2);
  gun.shape(steel, new THREE.TorusGeometry(12.7, 1.8, 8, 24).rotateY(-PI / 2), -35, 0, 0);
  for (const r of [4.7, 9.2]) {
    gun.shape(mesh, new THREE.TorusGeometry(r, 1.35, 7, 20).rotateY(-PI / 2), -36, 0, 0);
  }
  for (let i = -2; i <= 2; i++) {
    const d = i * 3.7, reach = Math.sqrt(10 ** 2 - d ** 2);
    gun.cord(mesh, .61, [-37, d, -reach], [-37, d, reach]);
    gun.cord(mesh, .61, [-37, -reach, d], [-37, reach, d]);
  }
  move((time, attack, hit) => {
    const weight = sin(time * 2.15);
    chest.position.set(1.65 * weight - 2 * attack + 4.6 * hit, -.8 * weight ** 2 - 2 * hit, 0);
    chest.rotation.z = -.044 * weight - .14 * hit;
    head.rotation.z = .03 * weight - .13 * hit;
    cap.rotation.set(-.27 * hit, 0, .04 - .49 * hit);
    gun.position.set(-1 - 10 * attack, .7 * cos(time * 2.15) + 13 * attack, 25 + 5 * attack);
    gun.rotation.set(0, .86 - .31 * attack, -.19 + .23 * attack - .31 * attack ** 3 + .29 * hit, 'YXZ');
    cutters.rotation.z = .42 + .07 * weight + .43 * hit;
  });
  const strap = span(kit, chest, [19, 18, 11], gun, [-10, 1, -5], 28);
  strap.cord(ink, 2.4, [0, 0, 0], [1.5, -3.5, 10], [0, 0, 28]);
  strap.ball(steel, 1.5, -3.5, 10, 2.9, 2.9, 1.2);
  for (const side of sides) {
    const x = side < 0 ? -15 : 10;
    sleeve(kit, chest, [side * 24, 8, 3], gun, [x + side * 3, -9, 1], night, navy, 7.4);
    const grip = kit.hand(gun, [x, -6.5, 4], .61, face, -side);
    grip.rotation.set(.52, 0, -side * .21);
  }
}

// Clerk — narrow, hunched cardigan, flat parting over wire glasses, a great stapler opposite a fistful of cream paper.
// Glances and shuffles his stack, snaps the stapler forward as the sheets fan, ducks behind the flying pages.
function clerk(kit: Kit) {
  const { body, joint, move } = kit;
  kit.turn(.27);
  const knit = 0x899eac, trim = 0x586d80, hair = 0x34435b;
  for (const side of sides) {
    const x = side * 6.3;
    body.cord(slate, 4.55, [x, -14, 0], [x - 1, -30, 4], [x + side, -45, 0]);
    body.box(ink, x + side, -48, 3.5, 11, 3.2, 19);
    body.ball(navy, x + side, -45, 3.6, 5.6, 4.3, 10.7);
  }
  const back = joint(body, 0, -14);
  back.box(knit, 0, 15, 0, 24, 35, 18);
  back.box(trim, 0, .2, 0, 24.5, 5, 18.6);
  back.ball(knit, 0, 29, -2, 15, 8.5, 11);
  back.box(white, 0, 23, 8.3, 13, 20, 3);
  for (const side of sides) {
    back.box(trim, side * 5.4, 22.5, 9.7, 3.2, 24, 2.2, -side * .4);
    back.box(white, side * 4.4, 30.4, 11, 4, 7, 2, -side * .67);
    back.ball(knit, side * 11.3, 27, 0, 5.7, 8.3, 8);
  }
  back.box(teal, 0, 29.2, 12.2, 5, 5.4, 2.6, PI / 4);
  back.tuft(teal, 0, 20.4, 11, 3.35, 16, 0);
  for (const y of [5.3, 10.5]) back.ball(navy, 0, y, 9.7, 1.45);

  back.ball(skin, 0, 36, 4, 6, 8, 6);
  const head = joint(back, 0, 47, 7);
  head.ball(skin, 0, 0, 0, 15.6, 16.3, 14);
  head.box(hair, 0, 13.6, 0, 30, 7.5, 24);
  head.ball(hair, -4, 13.6, 9, 12, 3.3, 5.3, .11);
  head.ball(hair, 10, 13.3, 9, 6, 3.1, 4.2, -.29);
  kit.eyes(head, 0, 12.6, 7.1, 2.88);
  for (const side of sides) {
    head.ball(skin, side * 15, -2, 1, 3.6, 5.3, 3);
    head.box(hair, side * 13.7, 5.4, 4.7, 3.8, 12, 6);
    head.cord(ink, .93, [side * 15.6, .5, 2], [side * 14.1, .6, 15.7]);
    head.ring(ink, side * 7.45, 0, 15.6, 6.63, 1.4);
    head.ring(steel, side * 7.45, 0, 16.25, 6.63, .98);
    head.ball(ink, side * 6.4, 8.5, 12.8, 4.1, 1.1, 1.65, -side * .42);
  }
  head.box(steel, 0, .65, 16, 4, 2, 2);
  head.ball(skin, 0, -3, 14.1, 2.8, 3.7, 4);
  head.ball(ink, -.4, -9.2, 11.4, 2.5, 2.1, 1);

  const stapler = joint(back);
  stapler.box(navy, -6, 0, 0, 28, 3, 9);
  stapler.box(steel, -14.2, 1.6, 0, 8, 1.1, 7);
  stapler.box(slate, 3.8, 3, 0, 8, 7.6, 8.7);
  stapler.ball(steel, 4.7, 3.7, 4.5, 1.94, 1.94, .85);
  const lever = joint(stapler, 4, 4.3);
  lever.box(steel, -12, -.35, 0, 23, 2.3, 6);
  lever.box(slate, -10.2, 2.1, 0, 27, 5, 9);
  kit.hand(stapler, [0, -2, 4.6], .53, skin, 1).rotation.z = .34;
  const stack = joint(back);
  kit.hand(stack, [2, 0, 3.2], .59, skin, -1).rotation.z = .52;
  for (let i = 0; i < 3; i++) {
    const page = joint(stack, 0, 0, i * 1.1 - 1);
    page.box(white, -.4, 7.8, -.46, 17, 24, .4, .04);
    page.box(cream, 0, 7, 0, 17, 24, .5);
    move((time, attack, hit) => {
      const flutter = sin(time * 8 + i * 1.3);
      page.rotation.z = (i - 1) * (.15 + .44 * attack + .36 * hit) + .042 * flutter;
      page.position.y = .65 * flutter + (2 - i) * (1.1 + 2.44 * hit);
    });
  }
  move((time, attack, hit) => {
    const twitch = sin(time * 6.1), glance = sin(time * 2.85) ** 5;
    back.rotation.set(.18 + .15 * hit, 0, .12 + .017 * twitch + .23 * attack - .23 * hit);
    back.position.y = -14 + .75 * twitch - 4 * hit;
    head.rotation.set(-.16 + .21 * hit, -.04 + .26 * glance, -.14 - .06 * twitch - .19 * attack + .27 * hit);
    head.position.y = 47 - 5 * hit;
    stapler.position.set(-22 - 20 * attack + 6 * hit, 14 + twitch + 15 * attack + 5 * hit, 19 + 8 * attack);
    stapler.rotation.z = -.47 + .047 * twitch + .1 * attack - .41 * hit;
    lever.rotation.z = -.25 + .22 * attack ** 3;
    stack.position.set(13 + 1.2 * twitch + 6 * attack + 4 * hit, 10 - twitch + 14 * hit, 17 + 4 * hit);
    stack.rotation.z = -.33 + .042 * twitch - .35 * attack - .52 * hit;
  });
  sleeve(kit, back, [-12, 28, 1], stapler, [1, -3, 2], knit, trim, 4.85);
  sleeve(kit, back, [12, 28, 1], stack, [5, -1, 1], knit, trim, 4.85);
}

const foil = coat(0xccdce2, .28, .1), sage = 0x6e9e8a, rubber = 0x294959;
const smokedTeal = 0x265960, glass = coat(0x8bdfde, .3, .29);
const flameBlue = coat(0x2276f5, .04, .82), ice = coat(0xafffff, .02, .84);

// The burn team's faces are entirely behind glass and a projecting circular filter.
function respirator(kit: Kit, chest: Piece, captain: boolean) {
  const head = kit.joint(chest, 0, captain ? 23 : 29, 4);
  if (captain) {
    head.box(rubber, 0, 1, 0, 39, 33, 33);
    const cap = peakedCap(kit, head, 12.8, true);
    cap.scale.set(1.21, 1.06, 1.21);
  } else {
    head.ball(foil, 0, 0, -1, 21.5, 21.4, 19.3);
    head.ball(sage, 0, -.6, 6, 20, 19.6, 14.5);
  }
  head.ball(0x384f69, 0, -.5, 8, 19, 17.8, 14);
  for (const side of sides) {
    const x = side * 8.9;
    head.cord(captain ? ink : sage, 2.3, [side * 14, 4, 14], [side * 20, 3, 6], [side * 19, 4, -7]);
    head.box(steel, side * 18.4, 3.5, 9.5, 4.4, 6.4, 4.7);
    head.ball(ink, x, 3.1, 18, 9, 9, 5.4);
    head.ring(steel, x, 3.1, 21.9, 7.25, 1.15);
    head.ball(glass, x, 3.1, 22, 6.45, 6.45, 3.4);
    head.ball(white, x - 2, 5.6, 25, 2.4, 1.2, .6, .65);
  }
  head.shape(ink, new THREE.CylinderGeometry(7.7, 6.5, 9, 20).rotateX(PI / 2), 0, -8.8, 22);
  head.ring(steel, 0, -8.8, 26, 6.85, 1.2);
  for (const i of [-1, 0, 1]) head.box(iron, 0, -8.8 + i * 2.8, 26.7, 10 - 2 * i ** 2, 1.34, 1.3);
  return head;
}

// Local -x is the nozzle axis. The pilot light stays rooted at its lip as the blue tongues stretch out.
function burner(kit: Kit, tool: Piece, tip: number, pilot: boolean) {
  tool.shape(ink, new THREE.CylinderGeometry(4.9, 3.6, 8, 18), tip + 4, 0, 0, PI / 2);
  tool.shape(steel, new THREE.CylinderGeometry(5.1, 5.1, 2, 18), tip + .8, 0, 0, PI / 2);
  const flame = kit.joint(tool, tip);
  flame.tuft(flameBlue, -9, 0, 0, 4.75, 21, PI / 2);
  flame.tuft(pool, -7, .18, 2.35, 3.1, 16, PI / 2);
  flame.tuft(ice, -4.2, 0, 4, 1.66, 10, PI / 2);
  for (const side of sides) flame.tuft(flameBlue, -5.6, side * 2.4, 0, 2, 14, PI / 2 - side * .24);
  kit.move((time, attack) => {
    const flutter = .07 * sin(time * 31) + .06 * cos(time * 19);
    const length = pilot ? .65 + 1.08 * attack : 2.85 * attack;
    const width = pilot ? .76 + .48 * attack : 1.62 * Math.sqrt(attack);
    flame.visible = length > .01;
    flame.scale.set(length * (1 + flutter), width * (1 - flutter), width);
    flame.rotation.z = .052 * sin(time * 17) * (1 - .65 * attack);
  });
}

// Masked Man — round silver hood and baggy suit, sage braces and cuffs, a short torch with a blue pilot flame.
// Scans behind the glass as the flame flickers, lunges with a flaring jab, rocks back with the hose swinging.
function masked(kit: Kit) {
  const { body, joint, move } = kit;
  kit.turn(.33);
  for (const side of sides) {
    const x = side * 13;
    body.ball(foil, x, -25, 0, 12.7, 17, 13.4, side * .14);
    boot(body, x, -43, 21.5, rubber);
    body.ball(sage, x, -32, 0, 12.4, 4.7, 12.4);
  }
  const chest = joint(body);
  chest.ball(foil, 0, -1, 0, 26, 25, 21);
  chest.ball(foil, 0, 10, 0, 28, 12, 17);
  chest.shape(sage, new THREE.CylinderGeometry(25, 23, 5.8, 24).scale(1, 1, .85), 0, -12, 0);
  chest.box(rubber, 0, -12, 20, 10, 6.2, 2.5);
  chest.cord(iron, 1, [0, 14, 15], [0, 7, 20], [0, 0, 21], [0, -10, 19.8]);
  for (const y of [10, 4, -3]) chest.ball(rubber, 0, y, 21 - .02 * y ** 2, 1.72);
  for (const side of sides) {
    chest.ball(foil, side * 22, 7, 0, 12.1, 12.7, 13);
    chest.cord(sage, 2.8, [side * 15, 14, -7], [side * 15, 18.6, 4], [side * 12, 11, 15.8],
      [side * 10, -1, 19.2], [side * 10, -13, 17]);
    chest.box(steel, side * 11, 5, 19.4, 6.7, 4.4, 2.6, -side * .16);
  }
  const head = respirator(kit, chest, false);
  const arm = joint(chest, 24, 9, 1);
  arm.cord(foil, 9.1, [0, 0, 0], [8, -11, 3], [6, -25, 9]);
  arm.ball(foil, 7, -11, 4, 10.7, 11, 11);
  arm.ball(sage, 6, -23, 9, 10, 5.6, 10);
  const glove = kit.hand(arm, [6, -29, 10], .89, rubber, 1);
  glove.rotation.set(-.23, -.44, PI + .15);
  const torch = joint(chest);
  torch.box(rubber, 0, -2, 0, 7.8, 18, 8, .17);
  torch.box(teal, -2, 6, 0, 13, 8, 10);
  torch.cord(steel, 3.2, [-4, 6, 0], [-10, 6, 0], [-16, 0, 0], [-19, 0, 0]);
  torch.ball(steel, 1.6, -11, 0, 3.8);
  burner(kit, torch, -25, true);
  const hand = kit.hand(torch, [0, -3, 3.3], .79, rubber, 1);
  hand.rotation.set(.34, -.24, .33);
  hand.scale.y *= .74;
  move((time, attack, hit) => {
    const breath = sin(time * 2.3);
    chest.position.set(-4 * attack + 3 * hit, .84 * breath - 1.7 * attack, 0);
    chest.rotation.z = .15 * attack - .19 * hit;
    head.rotation.set(.04 * breath - .13 * hit, .22 * sin(time * 1.61) - .19 * attack, -.13 * attack - .13 * hit);
    arm.rotation.z = .075 * breath + .51 * attack + .27 * hit;
    torch.position.set(-31 - 16 * attack, .9 * breath + 13 * attack - 5 * hit, 20 + 4 * attack);
    torch.rotation.z = -.84 + .05 * breath + .65 * attack - .24 * hit;
  });
  sleeve(kit, chest, [-23, 8, 2], torch, [1, -4, 0], foil, sage, 8.8);
  const hose = span(kit, chest, [-16, -11, 10], torch, [1.6, -11, 0], 24);
  hose.cord(rubber, 2.1, [0, 0, 0], [-3, -16, 3], [-4, -19, 15], [-2, -14, 23], [0, 0, 24]);
  move((time, attack, hit) => hose.rotateZ(.09 * sin(time * 2.3) + .26 * attack - .85 * hit));
}

// The Captain — broad teal-grey fire suit with a cream band, steel-banded peak, twin cylinders and a long low wand.
// Holds square with the wand down, braces and sweeps a blue jet out, steps back as the cylinders rock.
function captain(kit: Kit) {
  const { body, joint, move } = kit;
  kit.turn(.57);
  const step = joint(body, 18, -20);
  for (const side of sides) {
    const leg = side > 0 ? step : body, x = side > 0 ? 0 : -18, y = side > 0 ? -23 : -43;
    leg.ball(smokedTeal, x - 2 * side, y + 18, 0, 15, 17, 15, side * .26);
    boot(leg, x, y, 26, ink);
    leg.box(rubber, x, y + 10, 0, 26, 6, 22);
    leg.box(steel, x, y + 8.5, 0, 26.5, 2.2, 22.6);
  }
  const chest = joint(body);
  chest.box(smokedTeal, 0, -1, 0, 60, 39, 41);
  chest.box(ink, 0, -15, 0, 61, 7, 42);
  chest.box(steel, 0, -15, 21, 12, 7, 2.5);
  chest.box(cream, 0, 3, 0, 61, 7.4, 42.4);
  for (const side of sides) {
    chest.ball(smokedTeal, side * 29, 7, 0, 13.4, 13.6, 16);
    chest.cord(rubber, 3.6, [side * 23, -4, -20], [side * 22, 18, -6], [side * 21, 17, 9], [side * 19, 7, 19]);
    chest.box(steel, side * 19, 9.4, 19.7, 8.2, 4.6, 3);
  }
  const head = respirator(kit, chest, true);

  // Both tanks pivot on the outlet, keeping the hose connected when the pack tips back.
  const tank = joint(chest, 31, -14, -33);
  tank.box(rubber, -15, 14, 11, 39, 34, 10);
  for (const x of [-22, 0]) {
    tank.shape(steel, lathe([0, -7], [6, -6], [9.5, -2], [10.5, 2], [10.5, 44],
      [10, 48], [8, 51], [5, 53], [0, 54]), x, 0, 0);
    for (const y of [4, 41]) tank.shape(navy, new THREE.CylinderGeometry(11, 11, 5, 20), x, y, 0);
    tank.shape(rubber, new THREE.CylinderGeometry(4.6, 4.6, 5, 16), x, 54, 0);
  }
  tank.cord(steel, 2.1, [-22, 55, 0], [-18, 59, 0], [-4, 59, 0], [0, 55, 0]);

  const wand = joint(chest);
  wand.box(ink, 8, 0, 0, 31, 10.5, 11);
  wand.box(teal, 5, 1, 0, 19, 9, 12);
  wand.box(steel, 23, 0, 0, 5, 9, 9);
  wand.cord(steel, 3.5, [0, 0, 0], [-46, 0, 0]);
  wand.cord(rubber, 4.8, [-8, 0, 0], [-24, 0, 0]);
  for (const x of [-26, -40]) wand.shape(navy, new THREE.CylinderGeometry(5, 5, 4, 16), x, 0, 0, PI / 2);
  burner(kit, wand, -52, false);
  move((time, attack, hit) => {
    const breath = sin(time * 1.95);
    step.position.set(18 + 5 * attack + 8 * hit, -20 + 9 * hit * (1 - hit), -5 * hit);
    chest.position.set(-3 * attack + 5 * hit, .53 * breath - 3 * attack, 0);
    chest.rotation.z = .085 * attack - .08 * hit;
    head.rotation.set(-.13 * hit, .22 + .04 * breath - .21 * attack, -.07 * attack + .09 * hit);
    tank.rotation.z = -.024 * breath + .07 * attack - .26 * hit;
    wand.position.set(-1 - 9 * attack, -9 + 13 * attack, 31 + 3 * attack);
    wand.rotation.set(0, .55 + .27 * sin(attack * PI), .34 + .018 * breath - .69 * attack + .17 * hit, 'YXZ');
  });
  for (const side of sides) {
    sleeve(kit, chest, [side * 30, 8, 3], wand, [side * 21, -6.2, .5], smokedTeal, rubber, 9.4);
    const grip = kit.hand(wand, [side * 16, -3.7, 3.3], .87, ink, -side);
    grip.rotation.set(.34, 0, -side * .18);
    grip.scale.y *= .73;
  }
  const hose = span(kit, chest, [31, -14, -33], wand, [23, 0, 0], 56);
  hose.cord(ink, 3.1, [0, 0, 0], [15, -10, 6], [22, -21, 30], [15, -19, 52], [0, 0, 56]);
  move((time, attack, hit) => hose.rotateZ(.03 * sin(time * 1.95) + .29 * attack + .39 * hit));
}

export const ACT_TWO_FIGURES: Readonly<Record<string, Build>> = {
  director,
  a2_security: security,
  a2_clerk: clerk,
  a2_masked: masked,
  a2_captain: captain,
};
