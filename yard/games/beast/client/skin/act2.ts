import * as THREE from 'three';
import type { Build, Kit, Piece, Point } from './kit.ts';
import { coat, cream, ink, navy, pool, sides, slate, steel, teal, white } from './kit.ts';

// Act 2's things (content/act2/things.ts) and the Director in the 3D cast (beast cast-3d, 2026-12-20), each a figure of
// its own, built by Codex from the art tables' words (art/tables.ts) in the kit's shapes and palette (kit.ts), by kind:
// the key behind `enemy/` and `beast_`.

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
  const wool = 0x324d76, facing = 0x48648b, hair = 0xa9b1b8;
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
  head.ball(hair, 0, 2, -2, 12.8, 12.9, 10.7);
  head.ball(skin, 0, 0, 0, 11.6, 12.6, 10.5);
  for (const side of sides) {
    head.ball(skin, side * 11.1, -1.6, 1.2, 2, 3.2, 1.9);
    head.ball(hair, side * 10.1, 5, 2.7, 2.8, 7.1, 4.4, side * .24);
    head.ball(white, side * 10.4, 3.3, 5.1, 1.45, 5.1, 2.5, side * .28);
    head.ball(iron, side * 4.7, 3.8, 9.5, 3.3, .66, .8, -side * .12);
    head.cord(0xc29689, .43, [side * 2.8, -2, 9.9], [side * 5, -2.5, 9.3], [side * 7.2, -2, 8.2]);
  }
  // A low side part and one brushed-back wave, clear of her brows.
  head.ball(hair, -3.7, 10.7, 4, 9.2, 4.6, 6.6, .35);
  head.ball(hair, 7.2, 9.4, 4, 6.3, 4.1, 5.9, -.65);
  head.ball(0xd4dce2, -4.8, 9.6, 9, 6.9, 1.25, 1.5, .38);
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

// The Captain — broad teal-grey fire suit, harness straps, steel-banded peak, twin cylinders and a long low wand.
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
  for (const side of sides) {
    chest.ball(smokedTeal, side * 29, 7, 0, 13.4, 13.6, 16);
    // Twin tank harnesses follow the suit's front curve from the shoulders down to the waist.
    chest.cord(rubber, 2.45, [side * 22, 19, 17], [side * 17, 10, 21], [side * 14, -11, 21]);
    chest.box(steel, side * 14, 2.5, 22, 4.8, 5.2, 2.1, side * .08);
    chest.cord(rubber, 2.45, [side * 23, -4, -20], [side * 22, 18, -6], [side * 21, 17, 9], [side * 19, 7, 19]);
    chest.box(steel, side * 19, 9.4, 19.7, 6.4, 3.5, 2.4);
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

// A sheet feeds from its bottom edge at the joint. The free edge curls out of the rollers.
function sheet(width: number, height: number, curl: number) {
  const page = new THREE.BoxGeometry(width, height, 1.05, 4, 10, 1).translate(0, height / 2, 0);
  const points = page.getAttribute('position');
  for (let i = 0; i < points.count; i++) {
    const feed = points.getY(i) / height, across = points.getX(i) / width;
    points.setZ(i, points.getZ(i) + curl * feed ** 2 * (1 + .55 * across));
  }
  page.computeVertexNormals();
  return page;
}

const enamel = coat(0x166652, .21, .08);

// Typewriter — square green enamel case, four banks of cream keys, high paper and a long steel return lever.
// Clatters along in little steps, hops left with the carriage return, jolts back with keys and paper flying up.
function typewriter(kit: Kit) {
  const { body, joint, move } = kit;
  kit.turn(.32);
  const machine = joint(body);
  for (const side of sides) {
    for (const end of sides) machine.box(ink, side * 47, -46, end * 28, 15, 9, 14);
  }
  machine.box(rubber, 0, -41, 0, 112, 6, 77);
  machine.box(enamel, 0, -35, 0, 116, 16, 80);
  machine.box(enamel, 0, -20, -23, 115, 38, 34);
  machine.box(0x277e69, 0, -5, -22, 116, 11, 32);
  machine.box(ink, 0, -.8, -19, 103, 5, 24);
  machine.cord(steel, 2.2, [-58, 0, -9], [58, 0, -9]);

  const bed = joint(machine, 0, -22, 9);
  bed.rotation.x = .57;
  bed.box(cream, 0, 0, 0, 104, 7, 66);
  bed.box(0x304b48, 0, 3, -2, 96, 3.4, 57);
  for (const side of sides) bed.box(enamel, side * 52, -1, 0, 11, 19, 70);
  bed.box(ink, 0, 9, 27, 57, 5, 8);
  bed.box(cream, 0, 11.5, 27, 56, 4, 7.7);
  // Interleave the keys so adjacent ones strike on different beats without one joint per key.
  const banks = Array.from({ length: 6 }, (_, i) => {
    const bank = joint(bed);
    move((time, attack, hit) => {
      const strike = (.5 + .5 * cos(time * 11 + i * PI / 3)) ** 5;
      bank.position.y = -4 * strike * (1 - hit) + (4 + i % 3 * 1.6) * hit + 2 * attack;
    });
    return bank;
  });
  for (let row = 0; row < 4; row++) {
    const count = 9 - row % 2;
    for (let i = 0; i < count; i++) {
      const bank = banks[(i * 5 + row * 2) % banks.length]!;
      const x = (i - (count - 1) / 2) * 10.5, z = row * 12 - 21;
      bank.cord(steel, 1.35, [x, -4, z], [x, 11, z]);
      bank.shape(ink, new THREE.CylinderGeometry(4.85, 4.2, 3, 14), x, 11, z);
      bank.shape(cream, new THREE.CylinderGeometry(3.94, 4.17, 1.9, 14), x, 12.85, z);
    }
  }
  const carriage = joint(machine, 0, 7, -22);
  carriage.box(steel, 0, -5, 0, 124, 6, 25);
  carriage.shape(ink, new THREE.CylinderGeometry(9.5, 9.5, 112, 24), 0, 2, 0, PI / 2);
  for (const side of sides) {
    carriage.box(enamel, side * 57, 1, 0, 8, 19, 23);
    carriage.cord(steel, 3.1, [side * 56, 2, 0], [side * 68, 2, 0]);
    carriage.shape(ink, new THREE.CylinderGeometry(8.5, 8.5, 8, 20), side * 68, 2, 0, PI / 2);
    carriage.shape(steel, new THREE.CylinderGeometry(6.7, 6.7, 2, 20), side * 68, 2, 0, PI / 2);
    carriage.box(steel, side * 35, 7, 9, 4, 11, 3);
  }
  const paper = joint(carriage, 0, 2, 7.5);
  paper.shape(cream, sheet(76, 42, -5), 0, 0, 0);
  carriage.cord(brightSteel, 1.65, [-43, 6, 11], [43, 6, 11]);
  const lever = joint(carriage, -57, 5, 6);
  lever.cord(steel, 2.45, [0, 0, 0], [-4, 11, 3], [-15, 14, 7], [-26, 14, 8]);
  lever.box(brightSteel, -26, 14, 8, 16, 6.2, 12);
  move((time, attack, hit) => {
    const travel = 5 + 5 * sin(time * 1.62);
    const steps = travel - sin(2 * PI * travel) / (2 * PI);
    const slam = attack * attack * (3 - 2 * attack);
    carriage.position.x = (steps - 5) * 2.45 * (1 - slam) - 29 * slam + 10 * hit;
    lever.rotation.z = .55 * attack - .34 * hit;
    paper.rotation.x = -.12 + .042 * sin(time * 9) + .32 * attack - .83 * hit;
    machine.position.set(-15 * attack + 10 * hit, 15 * attack + 8 * hit, 0);
    machine.rotation.z = .076 * attack - .048 * hit;
  });
}

// The Copier — cream-grey cabinet on castors, slate sides, an open glass jaw, a drooping tray and loose sheets.
// Flaps and scans, lunges with the lid wide and paper streaming out, rocks back and snaps the glass shut.
function copier(kit: Kit) {
  const { body, joint, move } = kit;
  kit.turn(.51);
  const shell = 0xe0e1d8, edge = 0xa4b5bc, pane = 0x447889;
  const cabinet = joint(body);
  cabinet.box(navy, 0, -37, 0, 90, 7, 57);
  for (const side of sides) {
    for (const end of sides) {
      const x = side * 38, z = end * 21;
      cabinet.box(steel, x, -41, z, 7, 9, 8);
      cabinet.ball(ink, x, -46, z, 6.6, 6.6, 5);
      cabinet.ball(steel, x, -46, z + 4, 3.8, 3.8, 1.6);
    }
  }
  cabinet.box(shell, 0, -11, 0, 93, 50, 58);
  for (const side of sides) {
    cabinet.box(slate, side * 45, -11, 0, 6, 47, 56);
    cabinet.box(navy, side * 46, -27, -2, 5, 13, 46);
    for (let i = 0; i < 4; i++) cabinet.box(ink, side * 48, -12 - i * 2.6, -12, 1.6, 1.3, 19);
  }
  cabinet.box(edge, 0, -28, 29, 81, 12, 3);
  cabinet.box(shell, 0, -28, 30.5, 79, 10, 3);
  cabinet.box(navy, 0, -27, 32, 23, 3, 1.6);
  cabinet.box(ink, -4, -12, 29, 65, 15, 3);
  const tray = joint(cabinet, -4, -17, 30);
  tray.box(slate, 0, 0, 15, 60, 4.5, 35);
  tray.box(cream, 0, 2, 12, 51, 3, 30);
  for (const side of sides) tray.box(edge, side * 29, 1, 15, 3, 6, 34);
  tray.box(shell, 0, .5, 32, 60, 6.6, 5);

  // The pitched glass keeps the moving light visible from the stage's near-level camera.
  const bed = joint(cabinet, 0, 15, 0);
  bed.rotation.x = .18;
  bed.box(slate, 0, -4, 0, 100, 14, 62);
  bed.box(ink, 0, 2.7, 0, 94, 3, 58);
  bed.box(pane, 0, 4, 0, 87, 1.7, 51);
  bed.box(navy, -6, -4, 31, 79, 11, 6);
  bed.box(pool, -6, -4, 34, 73, 5, 2.2);
  const lamp = joint(bed, 0, 5);
  lamp.box(pool, 0, .2, 0, 88, 2.7, 7);
  lamp.box(ice, 0, .9, 0, 86, 2.2, 4.2);
  const lid = joint(bed, 0, 6, -28);
  lid.shape(steel, new THREE.CylinderGeometry(4.5, 4.5, 95, 18), 0, 0, 0, PI / 2);
  lid.box(shell, 0, 6, 28, 100, 10, 61);
  lid.box(edge, 0, 10, 26, 89, 5, 52);
  lid.box(ink, 0, 1.6, 28, 94, 4, 56);
  lid.box(glass, 0, 0, 28, 88, 2, 49);
  lid.box(slate, 0, 6, 57, 45, 5, 6);

  cabinet.box(ink, 47, -.5, 1, 5, 10, 45);
  cabinet.box(slate, 57, -5.5, 1, 23, 4, 43, -.12);
  for (let i = 0; i < 3; i++) {
    const page = joint(cabinet, 48, -3 + i * 2.5, 1);
    page.shape(i === 1 ? white : cream, sheet(32, 42, -6), 0, 0, 0);
    move((time, attack, hit) => {
      const drift = sin(time * 2.6 + 1.7 * i);
      page.rotation.set(0, -1.24 + .08 * i, -PI / 2 + .16 + i * .15 + .085 * drift + .21 * i * attack - .28 * hit, 'ZYX');
      page.scale.y = .68 + .075 * i + .06 * drift + (.52 + i * .09) * attack;
    });
  }
  move((time, attack, hit) => {
    const open = .54 + .12 * sin(time * 2.45);
    lid.rotation.x = -(open + .86 * attack) * (1 - hit);
    lamp.position.z = 20 * sin(time * 2.1) * (1 - attack) + 10 * attack;
    lamp.scale.set(1, (1 + 2.4 * attack) * (1 - .88 * hit), 1 + 1.2 * attack);
    tray.rotation.x = .47 + .046 * cos(time * 2.45) + .29 * attack - .23 * hit;
    cabinet.position.set(-15 * attack + 12 * hit, 8 * attack + 9 * hit, 0);
    cabinet.rotation.z = .091 * attack - .09 * hit;
  });
}

// Wrong Copy — a lopsided toner-grey mop, mismatched eyes, an upside-down toothy grin and two same-sided hands.
// Lists out of time, waves the low hand clumsily left, folds and flattens down into its shoes.
function wrongCopy(kit: Kit) {
  const { body, joint, move } = kit;
  kit.turn(.3);
  const toner = 0x7d838a, shadow = 0x525963, dark = 0x303844, light = 0xbac0c5, paper = 0xe6e9eb;
  const print = joint(body, 0, -50);
  for (const side of sides) {
    const x = side * 15;
    print.ball(shadow, x, 17, 0, 11, 14, 11, side * .13);
    print.ball(light, x, 24, 0, 13, 13, 13);
    print.ball(toner, x + side, 7, 5, 15, 7, 16, -.08);
    for (const toe of [-1, 0, 1]) print.ball(light, x + toe * 6, 5, 18 - toe ** 2 * 2, 4, 3.5, 4);
  }
  const suit = joint(print, 0, 42);
  suit.ball(light, 0, 0, 0, 30, 26, 23);
  suit.cord(shadow, 1.1, [7, 12, 20], [9, -1, 22], [12, -16, 16]);
  for (let i = 0; i < 4; i++) suit.ball(dark, 8 + i, 5 - i * 6, 22 - .94 * (i - 1) ** 2, 1.85);
  suit.box(paper, -10, 0, 21.8, 15, 8, 2, -.19);
  for (let i = 0; i < 3; i++) suit.ball(shadow, -11 + i * 2, i * 2 - 2, 23, 11 - i, 1.7, 1, -.16);

  const head = joint(suit, -2, 30, 5);
  head.ball(shadow, 0, 0, 0, 30, 23, 21);
  for (let i = 0; i < 17; i++) {
    const angle = 2 * PI * i / 17;
    head.tuft(i % 3 ? toner : shadow, 26 * sin(angle), 20 * cos(angle), 5, 7.6, 15 + 4 * cos(i * 4), .52 - angle);
  }
  head.ball(toner, 0, 0, 4, 27.5, 21.5, 18);
  for (let i = -3; i <= 3; i++) {
    head.tuft(i % 2 ? shadow : toner, i * 6.5, 16 - i ** 2 * .58, 15 - i ** 2 * .59, 6.3, 13, PI - .56);
  }
  for (let i = 0; i < 3; i++) head.ball(i === 1 ? light : shadow, 19 + i * 2, 10, 13 - i, 2.3, 12 - 2 * i, 3.6, -.49);
  const skew = joint(head, 0, 7, 21);
  skew.rotation.z = .29;
  kit.eyes(skew, 0, 0, 8, 4.35);
  head.cord(dark, 6.25, [-17, -13, 15], [-10, -8, 18], [0, -5.7, 19], [10, -8, 18], [17, -13, 15]);
  for (const side of sides) head.ball(dark, side * 17, -13, 15, 6.25);
  for (let i = -3; i <= 3; i++) {
    const drop = .8 * i ** 2, depth = 25.5 - .38 * i ** 2;
    head.box(paper, i * 5.4, -3.45 - drop, depth, 5.15, 4.65, 3, -.24 * i);
    head.box(light, i * 4.57, -8.25 - drop, depth - .55, 4.28, 3.5, 3, -.24 * i);
  }

  for (const side of sides) {
    const low = side < 0;
    const arm = joint(suit, side * 23, low ? 1 : 10, 1);
    arm.ball(light, side * 7, 0, 0, 12, 13, 13);
    arm.ball(shadow, side * 15, -1, 1, 5, 11, 11, -side * .19);
    arm.ball(toner, side * 20, -3, 2, 12, 8, 9, -side * .26);
    const elbow = joint(arm, side * 24, -4, 3);
    elbow.ball(toner, 0, 9, 0, 9, 16, 10);
    elbow.tuft(shadow, side * 6, 7, 4, 4, 14, PI + side * .45);
    const palm = kit.hand(elbow, [0, 22, 2], 1.04, toner, -1);
    palm.ball(light, 0, 1, 4, 6, 6.5, 2);
    move((time, attack, hit) => {
      const wobble = sin(time * (low ? 2.9 : 1.8) + side);
      arm.rotation.z = .1 * wobble - side * .32 * hit + (low ? -.12 : -.2) * attack;
      elbow.rotation.z = low ? 1.92 + .14 * wobble - 1.1 * attack : -.45 + .24 * wobble - .95 * attack;
      palm.rotation.z = low ? .49 + .17 * wobble - 1.44 * attack : .79 + .2 * wobble;
      palm.rotation.x = low ? .43 * attack : .3;
    });
  }
  // The house eyes and nails carry their own inks. Convert those swatches once after the kit merges the pieces.
  let printed = false;
  move((time, attack, hit) => {
    if (!printed) {
      print.traverse(part => {
        if (!(part instanceof THREE.Mesh)) return;
        const colors = part.geometry.getAttribute('color'), surface = part.geometry.getAttribute('coat');
        const tint = new THREE.Color();
        for (let i = 0; i < colors.count; i++) {
          const swatch = tint.fromBufferAttribute(colors, i).getHex();
          if (swatch === ink || swatch === steel || swatch === white) {
            tint.setHex(swatch === ink ? dark : swatch === steel ? light : paper);
            colors.setXYZ(i, tint.r, tint.g, tint.b);
          }
          surface.setXY(i, 0, .07);
        }
      });
      printed = true;
    }
    print.scale.set(1 + .065 * hit, 1 - .26 * hit, 1 - .37 * hit);
    suit.rotation.z = .04 + .085 * sin(time * 2.1) + .22 * attack - .17 * hit;
    suit.position.x = 2.4 * cos(time * 1.53) - 5 * attack + 4 * hit;
    head.rotation.set(.05 * cos(time * 3) + .34 * hit, -.1, .16 + .08 * cos(time * 1.4) - .21 * attack - .35 * hit);
    head.position.y = 30 + 1.3 * sin(time * 2.83) - 6 * hit;
  });
}

// Lab Rat — one low, plump white rat with a pointed muzzle, mauve paws, a tagged ear and a long curling tail.
// Sniffs with whiskers and tail twitching, springs left baring two teeth, rolls back with both ears pressed flat.
function labRat(kit: Kit) {
  const { body, joint, move } = kit;
  kit.turn(.26);
  const mauve = 0xc4a9ce, pale = 0xe3d0e6, fur = 0xe4ecee;
  const rat = joint(body);
  rat.ball(fur, 6, -3, 0, 51, 38, 33, .13);
  rat.ball(white, 8, .5, 0, 49.5, 37, 33.6, .14);
  const head = joint(rat, -36, 2, 12);
  head.ball(white, 0, 1, 0, 26, 26, 24);
  head.shape(white, lathe([0, 0], [21, 3], [18, 11], [13, 24], [6, 37], [0, 40])
    .scale(1, 1, .78).rotateX(PI / 2 + .2), 0, -2, 3);
  const eyes = joint(head, 0, 7, 20);
  kit.eyes(eyes, 0, 0, 13.5, 4.25);
  const jaw = joint(head, 0, -11, 18);
  jaw.ball(ink, 0, -3, 12, 10.4, 4.9, 10);
  jaw.ball(fur, 0, -7, 11, 11.2, 4, 10);
  const whiskers = joint(head, 0, -9, 34);
  whiskers.ball(ink, 0, 0, 7, 5.6, 4.2, 4.5);
  whiskers.ball(pale, 1, 1.4, 10.5, 1.8, 1.2, 1.3);
  for (const side of sides) {
    // Deep dark sockets leave just a sliver of white around each glint.
    eyes.ball(ink, side * 13.5, 0, 1.85, 4.9, 5.1, 3.05);
    head.ball(white, side * 6.2, -10, 31, 8.6, 6.6, 8);
    head.box(cream, side * 2.55, -16.4, 37.4, 4.7, 8.5, 4.2, side * .07);
    for (const line of [-1, 0, 1]) {
      whiskers.cord(white, .72, [side * 6, -2, 0], [side * 22, line * 4, 7],
        [side * (40 - 4 * line ** 2), line * 10 - 2, 18 - 6 * line]);
    }
    const ear = joint(head, side * 16, 17, 1);
    ear.ball(fur, side * 4, 10, 0, 15.5, 17.5, 6.8, -side * .28);
    ear.ball(pale, side * 4, 10, 3.4, 14.1, 15.8, 5.6, -side * .28);
    ear.ball(mauve, side * 4, 10, 6.3, 10.7, 12, 3.3, -side * .28);
    if (side > 0) {
      const tag = joint(ear, 15, 4, 6);
      tag.ring(steel, 0, 0, 0, 4.2, 1.5);
      tag.box(steel, 0, -9, 0, 8.6, 12.6, 3.4);
      tag.ball(brightSteel, 0, -5, 1.8, 1.6);
      move((time, attack, hit) => tag.rotation.set(.67 * hit, .52, .18 + .11 * sin(time * 5) + .53 * attack));
    }
    rat.ball(fur, 26, -17, side * 18, 23, 25, 16, -.2);
    rat.ball(white, 26, -14, side * 18, 22.5, 23, 16.5, -.2);
    const heel = side < 0 ? 27 : 19;
    rat.ball(mauve, heel, -43, side * 19, 16, 5.9, 9);
    const leg = joint(rat, side < 0 ? -18 : -28, -21, side * 15);
    leg.ball(white, 0, -7, 0, 9.3, 14, 9.3, -.16);
    leg.ball(mauve, -5, -22, 0, 12, 5.6, 8.1);
    for (const toe of [-1, 0, 1]) {
      rat.ball(pale, heel - 14 + toe ** 2, -45, side * 19 + toe * 5, 5.4, 3.6, 3);
      leg.ball(pale, -14 + toe ** 2, -23.6, toe * 4.5, 4.9, 3, 2.8);
    }
    move((time, attack, hit) => {
      ear.rotation.set(-.12 + .07 * sin(time * 6 + side) - .52 * attack - 1.26 * hit, .25, -side * (.17 + .46 * hit));
      leg.rotation.z = (side < 0 ? .04 - .53 * attack : -.14 - .57 * attack) - .7 * hit;
    });
  }
  const tail = joint(rat, 46, -11, -3);
  tail.cord(mauve, 4.1, [0, 0, 0], [13, -11, 0], [36, -12, 4], [53, -1, 8], [58, 13, 9]);
  tail.ball(mauve, 58, 13, 9, 4.1);
  const tip = joint(tail, 58, 13, 9);
  tip.cord(mauve, 3.15, [0, 0, 0], [-1, 12, 0], [-11, 23, -2], [-26, 23, -5], [-31, 16, -5]);
  tip.ball(mauve, -31, 16, -5, 3.2);
  move((time, attack, hit) => {
    const sniff = sin(time * 11) * (.67 + .33 * cos(time * 3.7));
    rat.position.set(-23 * attack + 14 * hit, 17 * attack + 15 * hit, 0);
    rat.rotation.set(-.17 * hit, 0, -.23 * attack - .36 * hit);
    rat.scale.y = 1 + .014 * sin(time * 3.7);
    head.position.y = 2 + 4 * attack;
    head.rotation.set(.19 + .051 * sniff - .34 * attack, -.61 + .057 * sin(time * 3.1), -.08 * hit);
    eyes.scale.y = 1 - .9 * hit;
    jaw.rotation.x = .05 + .59 * attack;
    whiskers.rotation.set(.056 * sniff, 0, .061 * sin(time * 15));
    tail.rotation.set(0, .16 * sin(time * 2.45), .075 * cos(time * 3.3) + .42 * attack + .57 * hit);
    tip.rotation.z = .3 * sin(time * 3.3) - .64 * attack + .42 * hit;
  });
}

const mint = 0xa9eddd, seafoam = 0x6acbbb;

// Lab Four's pear-shaped hide, broad at the base. The same eyes and raised inner brows survive the growth spurt.
function labFourBody(kit: Kit, parent: Piece, grown: boolean) {
  const hide = kit.joint(parent, 0, 56);
  const width = grown ? 57 : 35, depth = grown ? 39 : 30;
  const bean = new THREE.SphereGeometry(1, 36, 24);
  const p = bean.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    p.setXYZ(i, p.getX(i) * width * (1 - .14 * y) + 3 * y * y, 43 * y, p.getZ(i) * depth * (1 - .08 * y));
  }
  bean.computeVertexNormals();
  hide.shape(grown ? seafoam : mint, bean, 0, 0, 0);
  hide.ball(grown ? mint : 0xdaf9ed, 0, -16, depth * .54, width * .69, 23.5, depth * .49);
  const gaze = kit.joint(hide);
  const spread = grown ? 16 : 14, up = grown ? 15 : 11, front = grown ? 34 : 26;
  kit.eyes(gaze, up, front, spread, 11.4);
  for (const side of sides) {
    const brow = grown ? 25.8 : 20.8;
    hide.cord(teal, 1.9, [side * (spread - 7), up + 17, brow - 1.8],
      [side * spread, up + 14, brow], [side * (spread + 7), up + 10.5, grown ? 26.5 : 16.4]);
    hide.ball(0x45ae9f, side * 24, up - 11, grown ? 35 : 22, 2.6, 1.95, 2.6);
  }
  return { hide, gaze };
}

// The same little paper label at both scales. Only the length of string around the ankle grows.
function labFourFeet(kit: Kit, parent: Piece, grown: boolean) {
  const radius = grown ? 13.5 : 8, reach = grown ? 32 : 18;
  for (const side of sides) {
    for (const end of sides) {
      const x = side * reach - end * (grown ? 3.3 : 2.4), z = end * (grown ? 23 : 15);
      const leg = kit.joint(parent, x, 19, z);
      leg.ball(grown ? seafoam : mint, 0, -1, 0, radius, 15, radius);
      leg.ball(teal, 0, -13, 1, radius * 1.12, 6, radius * 1.19);
      if (side > 0 && end > 0) {
        const knot: Point = [radius + (grown ? 2 : 7), grown ? -6 : -2, radius + 1];
        leg.ring(rubber, 0, -7, 0, radius * .97, grown ? .68 : .97, PI / 2);
        leg.cord(rubber, grown ? .62 : .89, [0, -7, radius], [radius * .7, -8, radius + 1], knot);
        const tag = kit.joint(leg, ...knot);
        tag.scale.setScalar(grown ? .38 : 1);
        tag.box(cream, 7, 0, 0, 20, 12, 1.8);
        tag.ring(steel, .4, 0, 1, 1.7, .58);
        tag.ball(rubber, .4, 0, 1.4, 1.25);
        kit.move((time, attack, hit) => {
          tag.rotation.z = -.32 + .1 * sin(time * 5) + .7 * attack - .42 * hit;
        });
      }
      kit.move((time, attack, hit) => {
        const shuffle = grown ? 0 : sin(time * 8.8) * side * end;
        const lift = grown ? (side < 0 ? 10 * attack : 0) : 2.9 * Math.max(0, shuffle);
        leg.position.set(x + 2 * shuffle - (grown ? 5 : 0) * attack, 19 + lift, z);
        leg.rotation.z = side * (.12 + .31 * attack + .14 * hit) + .11 * shuffle;
      });
    }
  }
}

// Lab Specimen — upright mint bean with huge frightened eyes, four little teal feet and a trailing cream label.
// Trembles and shuffles away, hops in for one panicked snap, squashes low and rebounds backwards.
function specimen(kit: Kit) {
  kit.turn(.37);
  const stance = kit.joint(kit.body, 0, -50);
  labFourFeet(kit, stance, false);
  const { hide, gaze } = labFourBody(kit, stance, false);
  const mouth = kit.joint(hide, 0, -8, 30.7);
  mouth.ball(ink, 0, 0, 0, 5.1, 2.9, 1.8);
  mouth.cord(ink, 1.25, [-6, -2.4, 0], [-3, .4, .8], [3, .4, .8], [6, -2.4, 0]);
  kit.move((time, attack, hit) => {
    const tremble = sin(time * 32), retreat = .5 + .5 * sin(time * 3.4);
    const dart = Math.tanh(4 * sin(time * 4.3)) * (1 - attack);
    const snap = 6.75 * attack ** 2 * (1 - attack);
    stance.position.set(4 * retreat - 19 * attack + 13 * hit, -50 + 16 * attack + 8 * hit, 0);
    stance.scale.set(1 + .28 * hit, 1 - .53 * hit + .07 * snap, 1 + .16 * hit);
    hide.position.x = 1.2 * tremble + 2 * retreat - 5 * attack;
    hide.rotation.z = -.12 + .023 * tremble + .36 * attack - .1 * hit;
    gaze.rotation.y = -.06 + .095 * dart - .14 * attack;
    gaze.position.y = .74 * sin(time * 17) + 1.8 * snap;
    mouth.scale.set(1 + .5 * attack, 1 + 2.28 * snap - .46 * attack, 1);
  });
}

// The One from the Vents — a mottled mint bean grown broad, blunt cream teeth, tiny ankle tag and a bent steel grille.
// Heaves and swells, rears and lunges with its mouth open, wobbles back as the grille rattles.
function vents(kit: Kit) {
  kit.turn(.38);
  const stance = kit.joint(kit.body, 0, -50);
  labFourFeet(kit, stance, true);
  const { hide, gaze } = labFourBody(kit, stance, true);
  // Lay irregular patches flush with the curved flanks, leaving the pale belly clear.
  for (const [angle, y, radius] of [
    [-1.18, 9, 6], [-1.34, -1, 3.6], [-.93, 17, 3.1], [-.63, 34, 5],
    [.54, 36, 4], [.97, 24, 7], [1.19, 14, 4], [.84, 11, 3], [1.32, -9, 9], [1.05, -18, 4.8],
  ] as const) {
    const h = y / 43, r = Math.sqrt(1 - h * h);
    const x = 57 * (1 - .14 * h) * r * sin(angle) + 3 * h * h, z = 39 * (1 - .08 * h) * r * cos(angle);
    const patch = new THREE.SphereGeometry(1, 14, 8).scale(radius, radius * .82, 1.6);
    patch.rotateX(-Math.asin(h)).rotateY(Math.atan(.68 * Math.tan(angle)));
    hide.shape(radius > 5 ? 0x249b90 : teal, patch, x, y, z);
  }
  const mouth = kit.joint(hide, 0, -2, 0);
  mouth.ball(ink, 0, -8, 33, 39, 10, 12);
  mouth.ball(rubber, 0, -14, 39.5, 21, 3.3, 3.8);
  for (let i = -4; i <= 4; i++) {
    hide.box(cream, i * 8, -5.8 - .22 * i ** 2, 44 - .27 * i ** 2, 7.45, 7.7, 4.2, -.066 * i);
  }

  const grille = kit.joint(hide, 36, 17, -23);
  // One corner is still hooked on. All the crossbars buckle at the same crease.
  for (const x of [-9, 45]) {
    grille.box(steel, x, -8, 0, 5.6, 59, 6);
    for (const y of [-34, 18]) grille.ball(iron, x, y, 3.1, 1.85);
  }
  for (let row = -4; row <= 4; row++) {
    const y = -8 + row * 6.75, rim = Math.abs(row) === 4;
    grille.cord(rim ? steel : 0x87a6bb, rim ? 3.1 : 1.9, [-9, y, 0], [6, y + 1, 3],
      [17, y + 4, 9], [26, y + 2, 5], [45, y, 0]);
  }
  kit.move((time, attack, hit) => {
    const swell = sin(time * 1.43), wobble = hit * sin(time * 18);
    stance.position.set(-11 * attack + 9 * hit, -50 + 3 * attack + 5 * hit, 0);
    stance.scale.set(1 + .028 * swell + .054 * wobble, 1 + .18 * attack - .07 * hit, 1);
    hide.scale.set(1 + .025 * swell, 1 + .045 * swell - .046 * wobble, 1 + .05 * swell);
    hide.position.set(-7 * attack + 3 * wobble, 56 + 1.9 * swell + 4 * attack, 0);
    hide.rotation.z = .025 * cos(time * 1.43) + .18 * attack - .15 * hit + .06 * wobble;
    gaze.position.y = 1.6 * attack;
    mouth.scale.y = 1 + .08 * swell + .79 * attack - .34 * hit;
    grille.rotation.set(.08, .18, -.33 + .041 * swell - .21 * attack + .23 * hit * sin(time * 35));
  });
}

// Head of the Table — broad flat grey face on a strained navy jacket, emerald tie, steel gavel and thick minutes.
// Taps the gavel in its palm and shuffles the minutes, hammers down to the left, rocks back as the buttons give.
function headOfTable(kit: Kit) {
  const { body, joint, move } = kit;
  kit.turn(.29);
  const grey = 0xc9d2d5, crease = 0x84959f, worsted = 0x192f50, tie = 0x00835c;
  for (const side of sides) {
    body.box(worsted, side * 18, -33, 0, 29, 22, 31);
    body.box(ink, side * 19, -47, 4, 32, 5, 39);
    body.ball(navy, side * 19, -43, 6, 16, 6.6, 21);
  }
  const chair = joint(body);
  chair.ball(worsted, 0, -10, 0, 41, 24, 27);
  chair.box(white, 0, -12, 21, 31, 36, 11);
  // The jowls sit right on the shoulders, with no neck between them.
  chair.box(grey, 0, 27, 1, 84, 45, 48);
  chair.ball(grey, 0, 11, 9, 35, 10, 17);
  const stare = joint(chair, 0, 31.5, 24.7);
  kit.eyes(stare, 0, 0, 16, 4.35);
  chair.box(ink, 0, 19.7, 25, 57, 1.75, 2.3);
  for (const side of sides) {
    chair.ball(crease, side * 16, 35.2, 25.7, 8.5, 1.6, 2.4, side * .09);
    chair.cord(crease, .74, [side * 29, 21, 24.5], [side * 28, 19.5, 25], [side * 29, 17.3, 24.4]);
    chair.ball(night, side * 35, -2, 0, 15, 13, 17);
    const panel = joint(chair, side * 15, 3, 22);
    panel.box(night, side * 1.3, -16, 0, 33, 34, 11);
    panel.box(slate, -side * 5, -8, 5, 9, 23, 4, -side * .58);
    panel.box(white, -side * 8.4, -3, 7, 7, 13, 2, -side * .76);
    for (const y of [-21, -29]) {
      panel.cord(worsted, .86, [-side * 14, y, 5.6], [-side * 6, y + 1, 5.6], [side * 3, y + 4, 5.4]);
      panel.cord(worsted, .72, [-side * 14, y, 5.6], [-side * 3, y - 2.5, 5.4]);
      if (side > 0) panel.ball(steel, -14, y, 6, 2.65, 2.65, 1.7);
      else panel.box(ink, 13, y, 5.6, 4, 1, 1);
    }
    move((_time, _attack, hit) => {
      panel.rotation.z = side * .28 * hit ** 2;
      panel.position.z = 22 + 2 * hit;
    });
  }
  chair.tuft(tie, 0, -8, 29, 5.2, 17, .07);
  chair.box(0x009c6b, 0, .25, 30, 7.2, 7.2, 5, PI / 4);

  const fist = joint(chair);
  const gavel = joint(fist);
  gavel.cord(iron, 3.25, [0, -11, 0], [0, 25, 0]);
  gavel.ball(steel, 0, -10, 0, 4.5, 3, 4.5);
  gavel.shape(steel, new THREE.CylinderGeometry(8, 8, 24, 24), 0, 24, 0, PI / 2);
  for (const side of sides) {
    gavel.shape(navy, new THREE.CylinderGeometry(8.6, 8.6, 2.5, 20), side * 8, 24, 0, PI / 2);
    gavel.shape(brightSteel, new THREE.CylinderGeometry(10, 10, 5, 24), side * 12, 24, 0, PI / 2);
  }
  const grip = kit.hand(fist, [0, 0, 3], .96, grey, 1);
  grip.rotation.set(.28, -.1, -.86);
  grip.scale.y = .65;
  const minutes = joint(chair);
  const loose = joint(minutes);
  for (let i = 0; i < 6; i++) {
    const page = i < 3 ? loose : minutes;
    page.box(i % 2 ? cream : white, .75 * sin(i * 4), 7 + i % 3, i * 1.9 - 5, 25, 34, 1.9, .045 * (i - 3));
  }
  minutes.box(steel, 8, 22, 0, 6, 6, 12);
  const clutch = kit.hand(minutes, [-2, -1, 6.7], .99, grey, -1);
  clutch.rotation.z = .65;
  clutch.scale.y = .8;
  move((time, attack, hit) => {
    const breath = sin(time * 2.2), tap = (.5 + .5 * cos(time * 7)) ** 2;
    chair.position.set(-6 * attack + 6 * hit, .7 * breath - 1.6 * attack, 0);
    chair.rotation.z = .135 * attack - .105 * hit;
    stare.scale.y = .73 - .11 * attack;
    fist.position.set(-48 - 10 * attack, -6 + 1.5 * tap - 14.5 * attack + 7 * hit, 27 + 5 * attack);
    fist.rotation.z = .08 + .83 * attack - .26 * hit;
    gavel.rotation.z = .31 + .17 * tap * (1 - attack) + .14 * attack;
    gavel.position.y = 3.8 * tap * (1 - attack);
    minutes.position.set(49 + 3 * attack, -6 + breath + 2 * attack, 25);
    minutes.rotation.z = -.24 + .06 * breath - .37 * attack - .29 * hit;
    loose.position.y = 1.3 * sin(time * 6.8) + 2 * hit;
    loose.rotation.z = .08 * cos(time * 6.8) - .14 * hit;
  });
  for (const side of sides) {
    const arm = span(kit, chair, [side * 35, 0, 1], side < 0 ? fist : minutes, [side * 3, -4, 0], 26);
    arm.ball(night, side * 4, -4, 5, 13, 12, 9);
    arm.ball(worsted, side * 7, -7, 10, 12.8, 11.7, 4);
    arm.cord(grey, 9.5, [side * 7, -7, 11], [side * 6, -10, 18], [0, 0, 26]);
    arm.ball(grey, side * 6, -9, 18, 10.3, 10.6, 7.5);
    arm.ball(grey, 0, 0, 26, 9.5, 9.5, 1.8);
  }
}

const chalkWhite = coat(0xf1faff, .01, .16), iceShade = 0xb3d6e9;

// The Thing in the White Room — hunched ice-white limbs, a long smooth egg of a head and a raised white chalk stub.
// Scratches then stares, rises with both arms up and its head thrust far forward, recoils with hands to chest.
function whiteRoom(kit: Kit) {
  const { body, joint, move } = kit;
  kit.turn(.32);
  for (const side of sides) {
    const x = side * 6.6, z = -side * 3;
    body.cord(iceShade, 3.3, [side * 4, -12, 0], [x - 2, -29, z + 2], [x, -47, z]);
    body.cord(chalkWhite, 3.2, [side * 4, -12, 1], [x - 2, -29, z + 3.2], [x, -47, z + 1]);
    body.ball(chalkWhite, x, -47, z + 3, 4.3, 3, 8.2);
  }
  const back = joint(body, 0, -12);
  back.shape(chalkWhite, lathe([0, -5], [6, -4], [8, 0], [6.5, 9], [8.8, 20],
    [9.7, 24], [8.9, 27], [5, 30], [0, 30]).scale(1, 1, .84), 0, 0, 0);
  back.ball(iceShade, 0, 23, -2, 11, 6, 5.9);
  const head = joint(back);
  head.shape(chalkWhite, lathe([0, -17], [3.8, -16], [7, -13], [9.3, -8], [10.7, 0],
    [10.9, 5], [9.9, 10], [7.8, 14], [4, 16.5], [0, 17.2]).scale(1, 1, .96), 0, 0, 0);
  const gaze = joint(head, 0, .7, 9.5);
  kit.eyes(gaze, 0, 0, 4.45, 1.9);
  for (const side of sides) gaze.ball(ink, side * 4.45, 0, .88, 2.15, 2.53, 1.38);
  move((time, attack, hit) => {
    back.rotation.set(.16 - .15 * attack + .13 * hit, 0, .13 - .095 * attack - .21 * hit);
    back.scale.y = 1 + .08 * attack - .13 * hit;
    head.position.set(-3 - 17 * attack + 4 * hit, 45 + .28 * sin(time * 1.8) - 3 * attack - 4 * hit, 6 + 8 * attack);
    head.rotation.set(-.13 - .1 * attack, -.18 - .28 * attack, .05 + .4 * attack + .11 * hit);
    gaze.scale.y = 1 - .87 * hit;
  });
  const neck = span(kit, back, [0, 24, 0], head, [0, -8, -2], 15);
  neck.cord(iceShade, 3.9, [0, 0, 0], [0, 0, 15]);
  neck.cord(chalkWhite, 3.6, [-.9, -.45, 0], [-.9, -.45, 15]);

  for (const side of sides) {
    const writing = side < 0, shoulder: Point = [side * 9, 24, 0];
    back.ball(chalkWhite, ...shoulder, 4.45, 4.9, 4.6);
    const elbow = joint(back);
    elbow.ball(chalkWhite, 0, 0, 0, 3.25);
    const hand = kit.hand(elbow, [0, 0, 0], .53, chalkWhite, side, 5);
    hand.scale.y = writing ? .48 : .62;
    // Flat worn ends on the long fingers. The chalk is wedged between thumb and first finger.
    for (const s of [-1.5, -.5, .5, 1.5]) {
      hand.shape(iceShade, new THREE.CylinderGeometry(1.93, 2, 2.6, 10), s * 5.9, 24.8 - 2 * s * s, 2);
    }
    if (writing) {
      hand.shape(white, new THREE.CylinderGeometry(3.6, 3.9, 23, 14), -14, 13, 4, 1.05);
      hand.shape(iceShade, new THREE.CylinderGeometry(3.7, 3.7, 1, 14), -23.95, 18.72, 4, 1.05);
    }
    const origin = new THREE.Vector3(...shoulder), axis = new THREE.Vector3(), bend = new THREE.Vector3();
    move((time, attack, hit) => {
      // A short downward stroke and a recovery, then hold still for most of the loop.
      const beat = Math.min(1, (time % 4.6) / 1.28);
      const scratch = sin(PI * beat) ** 2 * (1 - attack);
      const wrist = hand.position;
      if (writing) {
        wrist.set(-27 - 2 * scratch - 13 * attack, 27 - 9 * scratch + 9 * attack, 13 + 5 * attack);
      } else {
        wrist.set(16 + 14 * attack + 10 * sin(PI * attack), -14 + 42 * attack, 8 + 12 * attack);
      }
      wrist.x += (side * 6 - wrist.x) * hit;
      wrist.y += ((writing ? 13 : 8) - wrist.y) * hit;
      wrist.z += (12 - wrist.z) * hit;
      // Two equal links. Bend the elbows down and out as the wrists trace their arcs.
      axis.subVectors(wrist, origin);
      const half = axis.length() / 2;
      axis.normalize();
      bend.set(side * .68, -1, -.44);
      bend.addScaledVector(axis, -bend.dot(axis)).setLength(Math.sqrt(Math.max(0, 21 ** 2 - half ** 2)));
      elbow.position.copy(origin).addScaledVector(axis, half).add(bend);
      wrist.sub(elbow.position);
      const angle = writing ? .24 + .19 * scratch + .14 * attack : -2.98 + 2.72 * attack;
      hand.rotation.set(.08, -.16, angle * (1 - hit) + side * .45 * hit);
    });
    const upper = span(kit, back, shoulder, elbow, [0, 0, 0], 21);
    const forearm = span(kit, elbow, [0, 0, 0], hand, [0, 0, 0], 21);
    upper.shape(chalkWhite, new THREE.CylinderGeometry(2.81, 3.32, 21, 16).rotateX(PI / 2), 0, 0, 10.5);
    forearm.shape(chalkWhite, new THREE.CylinderGeometry(2.27, 2.98, 21, 16).rotateX(PI / 2), 0, 0, 10.5);
  }
}

const felt = coat(0xb3aec4, 0, .06), piping = 0x827d9e, thread = 0xe6dfed;

// The Quiet Thing — stitched grey-lilac cushion with a single enormous teal dish ear and two soft mittens.
// Breathes and swivels its ear, leans in with mouth wide and mittens up, squashes and clasps the ear shut.
function quietThing(kit: Kit) {
  const { body, joint, move } = kit;
  kit.turn(.29);
  const cushion = joint(body, 0, -16);
  cushion.ball(piping, 0, 0, -3, 36.5, 34, 22.5);
  cushion.ball(felt, 0, 0, 0, 36, 34, 24);
  cushion.shape(piping, new THREE.TorusGeometry(1, .026, 8, 64).scale(31, 29.25, 34), 0, 0, 12.2);
  // Blanket stitches cross the welt just inside the front edge.
  for (let i = 0; i < 30; i++) {
    const a = 2 * PI * i / 30;
    cushion.cord(thread, .66, [29.8 * sin(a), 28 * cos(a), 14],
      [31 * sin(a), 29.25 * cos(a), 13.1], [32.3 * sin(a), 30.6 * cos(a), 10.4]);
  }
  const mouth = joint(cushion, 0, -1);
  mouth.ball(0x233551, 0, 0, 16.3, 28, 14.6, 11);
  const lip = new THREE.TorusGeometry(1, .146, 10, 48).scale(26, 12.7, 21);
  const rim = lip.getAttribute('position');
  for (let i = 0; i < rim.count; i++) {
    rim.setZ(i, rim.getZ(i) - .009 * rim.getX(i) ** 2);
  }
  lip.computeVertexNormals();
  mouth.shape(0x948aa9, lip, 0, 0, 23.5);

  const ear = joint(cushion, 0, 46, 1);
  ear.shape(felt, lathe([0, -12], [10, -11], [18, -8], [23, -3], [25, 2], [25, 6],
    [23, 9], [20, 10], [18, 8]).rotateX(PI / 2), 0, 0, 0);
  ear.shape(teal, lathe([18.5, 8.5], [17, 6], [15, 2], [11, -2], [6, -4], [0, -5])
    .rotateX(PI / 2), 0, 0, 0);
  ear.ring(piping, 0, 0, 3, 24.8, 1.2);
  ear.ring(0xcfc7da, 0, 0, 8.8, 20.6, 1.85);
  ear.ball(0x10545d, -4, -4, -2.4, 7, 8, 2.6, -.46);
  ear.cord(0x299b92, 2.6, [-10, 9, 2], [-1, 13, 2], [9, 9, 2], [11, 0, 1],
    [5, -5, -.8], [2, 1, -2.5], [-4, 3, -3]);
  ear.ball(felt, -12, -11.5, 5, 6.2, 8, 5, -.65);
  move((time, attack, hit) => {
    const breath = sin(time * 1.87);
    const height = 1 + .022 * breath - .32 * hit;
    cushion.position.set(-6 * attack + 4 * hit, -50 + 34 * height, 0);
    cushion.scale.set(1 - .012 * breath + .19 * hit, height, 1 + .025 * breath);
    cushion.rotation.z = .022 * sin(time * 1.36) + .22 * attack + .081 * hit;
    ear.rotation.set(-.19 + .1 * breath, (.49 * sin(time * 1.45) - .17) * (1 - hit), -.12 + .16 * breath);
    mouth.scale.y = .082 + 1.1 * attack;
  });
  for (const side of sides) {
    const mitten = kit.hand(cushion, [0, 0, 0], .81, felt, -side);
    mitten.scale.y = .69;
    mitten.ball(felt, 0, 12, 1.7, 11.2, 11.6, 7.6);
    mitten.ball(piping, 0, -3.5, 0, 8.8, 3, 6.1);
    move((time, attack, hit) => {
      const wave = sin(time * 2.2 + side);
      const reach = 40 + 3 * attack + 10 * sin(PI * hit);
      mitten.position.set(side * (reach * (1 - hit) + 12 * hit),
        (-8 + wave + 24 * attack) * (1 - hit) + 40 * hit, 10 + 5 * attack + 7 * hit);
      mitten.rotation.z = side * ((-2.21 + .12 * wave + 1.95 * attack) * (1 - hit) + .46 * hit);
    });
    const arm = span(kit, cushion, [side * 29, 5, 4], mitten, [0, 0, 0], 24);
    arm.cord(felt, 5.3, [0, 0, 0], [side * 9, 0, 12], [0, 0, 24]);
  }
}

const linen = 0xfff6da, fold = 0xbeb5d7, lipLilac = 0xdfc9ed;
const singingBlue = coat(0x2436ab, 0, .14);

// The Thing Behind Every Warning — cream drapery gathered to a peak, with lilac pleats and six ranks of blue mouths.
// Sways and sings in descending waves, rears and bends left in full voice, ripples inward with every mouth shut.
function choir(kit: Kit) {
  kit.turn(.19);
  const cloth = kit.joint(kit.body, 0, -50);
  const levels = 50, around = 120;
  const drape = new THREE.PlaneGeometry(1, 1, around, levels);
  const rest = drape.getAttribute('position');
  // Ten long folds run from a scalloped, spreading hem to a single gathered point.
  function fullness(t: number) {
    return 1 + .34 * (1 - t) ** 5 - .06 * t - .94 * Math.max(0, (t - .77) / .23) ** 2;
  }
  for (let level = 0; level <= levels; level++) {
    const t = level / levels, width = fullness(t);
    for (let j = 0; j <= around; j++) {
      const angle = (j / around - .5) * 2 * PI;
      const trough = .5 + .5 * cos(10 * angle);
      rest.setXYZ((levels - level) * (around + 1) + j,
        26 * width * sin(angle) * (1 - .14 * trough), t * 100,
        19 * width * cos(angle) * (1 - .26 * trough));
    }
  }
  drape.computeVertexNormals();
  const normals = drape.getAttribute('normal');
  cloth.shape(linen, drape, 0, 0, 0);

  const rows = new Map<number, Piece>();
  for (let i = 0; i < 6; i++) {
    const level = 40 - 7 * i, width = fullness(level / levels);
    const row = kit.joint(cloth), openings = kit.joint(row);
    rows.set(level, row);
    for (const column of [-3, -1, 1, 3]) {
      const angle = column * PI / 10, yaw = angle * .62;
      const x = 26 * width * sin(angle), z = 19 * width * cos(angle);
      row.shape(fold, new THREE.SphereGeometry(1, 14, 8).scale(5.25, 5.5, 2.35).rotateY(yaw), x, 0, z);
      const left = x + 1.66 * sin(yaw), front = z + 1.66 * cos(yaw);
      row.shape(lipLilac, new THREE.TorusGeometry(3.92, 1.45, 8, 20).rotateY(yaw), left, 0, front);
      openings.shape(singingBlue, new THREE.CylinderGeometry(3.42, 3.42, 1.6, 20).rotateX(PI / 2).rotateY(yaw),
        left, 0, front);
    }
    kit.move((time, attack, hit) => {
      const note = .5 + .5 * sin(time * 3.8 - i * 1.09);
      const open = (note + (1 - note) * attack) * (1 - hit);
      row.scale.y = .15 + .86 * open + .19 * attack * (1 - hit);
      openings.scale.y = Math.min(1, open * 5);
      openings.visible = open > .02;
    });
  }

  // Bend a continuous surface. Each horizontal slice carries its row with it, so the mouths never slide
  // off the pleats. The kit merges the cloth into its own mesh before the first pose.
  let fabric: THREE.BufferGeometry | undefined;
  kit.move((time, attack, hit) => {
    if (!fabric) {
      const mesh = cloth.children.find(child => child instanceof THREE.Mesh);
      if (!(mesh instanceof THREE.Mesh)) return;
      fabric = mesh.geometry as THREE.BufferGeometry;
      const colors = fabric.getAttribute('color');
      const creamWhite = new THREE.Color(linen), lilac = new THREE.Color(fold), tint = new THREE.Color();
      for (let i = 0; i < rest.count; i++) {
        const angle = i % (around + 1) * 2 * PI / around;
        tint.copy(creamWhite).lerp(lilac, (.5 + .5 * cos(10 * angle)) ** 1.4);
        colors.setXYZ(i, tint.r, tint.g, tint.b);
      }
      fabric.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 50, 0), 100);
    }
    cloth.rotation.z = .15 * hit - .08 * attack;
    cloth.scale.x = 1 - .18 * hit;
    const points = fabric.getAttribute('position'), light = fabric.getAttribute('normal');
    const step = 100 / levels * (1 + .31 * attack - .27 * hit);
    let x = 0, y = 0;
    for (let level = 0; level <= levels; level++) {
      const t = level / levels;
      const angle = .136 * sin(1.8 * time - t * 1.5) * (1 - attack) * t
        + 1.16 * attack * t ** 2 + hit * t * (.25 * sin(12 * time - t * 12) - .29);
      const c = cos(angle), s = sin(angle);
      const row = rows.get(level);
      if (row) {
        row.position.set(x, y, 0);
        row.rotation.z = angle;
      }
      const start = (levels - level) * (around + 1);
      for (let i = start; i <= start + around; i++) {
        const offset = rest.getX(i), nx = normals.getX(i), ny = normals.getY(i);
        points.setXY(i, x + c * offset, y + s * offset);
        light.setXY(i, c * nx - s * ny, s * nx + c * ny);
      }
      x -= s * step;
      y += c * step;
    }
    points.needsUpdate = light.needsUpdate = true;
  });
}

export const ACT_TWO_FIGURES: Readonly<Record<string, Build>> = {
  director,
  a2_security: security,
  a2_clerk: clerk,
  a2_masked: masked,
  a2_captain: captain,
  a2_typewriter: typewriter,
  a2_copier: copier,
  a2_copy: wrongCopy,
  a2_lab_rat: labRat,
  a2_specimen: specimen,
  a2_vents: vents,
  a2_head: headOfTable,
  a2_white: whiteRoom,
  a2_quiet: quietThing,
  a2_choir: choir,
};
