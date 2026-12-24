import * as THREE from 'three';
import type { Build, Kit, Piece, Point } from './kit.ts';
import { coat, cream, ink, navy, pool, sides, slate, steel, teal, white } from './kit.ts';
import { flame } from './units2.ts';

// Act 2's things (content/act2/things.ts) in the 3D cast (beast cast-3d, 2026-12-20), each a figure of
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
  kit.face(head);
  head.box(face, 0, 0, 0, 33, 26, 28);
  for (const side of sides) {
    chest.ball(night, side * 23, 8, 0, 10, 10, 13);
    chest.box(steel, side * 23, 16.5, .5, 14.5, 4.6, 19, -side * .13);
    head.ball(face, side * 16, -.8, 1.5, 3.1, 5.4, 3);
    head.box(ink, side * 15.4, 5.1, 4, 3.5, 12, 8);
  }
  kit.eyes(head, 1.3, 13.7, 6.9, 3.45, true, 0xd39f7e);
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
    // The gun goes up on his shoulder, along it, its mouth at the Beast.
    const up = kit.stands('aims', time);
    const weight = sin(time * 2.15) * (1 - up);
    chest.position.set(1.65 * weight - 2 * attack + 4.6 * hit, -.8 * weight ** 2 - 2 * hit - 4 * up, 0);
    chest.rotation.z = -.044 * weight - .14 * hit;
    head.rotation.z = .03 * weight - .13 * hit;
    cap.rotation.set(-.27 * hit, 0, .04 - .49 * hit);
    gun.position.set(-1 - 10 * attack - 5 * up, .7 * cos(time * 2.15) * (1 - up) + 13 * attack + 25 * up, 25 + 5 * attack - 3 * up);
    gun.rotation.set(0, .86 - .31 * attack - .66 * up, -.19 + .23 * attack - .31 * attack ** 3 + .29 * hit + .1 * up, 'YXZ');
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
  kit.face(head);
  head.ball(skin, 0, 0, 0, 15.6, 16.3, 14);
  head.box(hair, 0, 13.6, 0, 30, 7.5, 24);
  head.ball(hair, -4, 13.6, 9, 12, 3.3, 5.3, .11);
  head.ball(hair, 10, 13.3, 9, 6, 3.1, 4.2, -.29);
  kit.eyes(head, 0, 12.6, 7.1, 2.88, false, 0xf2c09c);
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
    const over = kit.stands('cocks', time);
    const twitch = sin(time * 6.1) * (1 - over), glance = sin(time * 2.85) ** 5 * (1 - over);
    back.rotation.set(.18 + .15 * hit, 0, .12 + .017 * twitch + .23 * attack - .23 * hit - .3 * over);
    back.position.y = -14 + .75 * twitch - 4 * hit;
    head.rotation.set(-.16 + .21 * hit, -.04 + .26 * glance, -.14 - .06 * twitch - .19 * attack + .27 * hit);
    head.position.y = 47 - 5 * hit;
    stapler.position.set(-22 - 20 * attack + 6 * hit - 2 * over, 14 + twitch + 15 * attack + 5 * hit + 46 * over, 19 + 8 * attack - 6 * over);
    stapler.rotation.z = -.47 + .047 * twitch + .1 * attack - .41 * hit - .75 * over;
    lever.rotation.z = -.25 + .22 * attack ** 3 - .4 * over;
    stack.position.set(13 + 1.2 * twitch + 6 * attack + 4 * hit, 10 - twitch + 14 * hit, 17 + 4 * hit);
    stack.rotation.z = -.33 + .042 * twitch - .35 * attack - .52 * hit;
  });
  sleeve(kit, back, [-12, 28, 1], stapler, [1, -3, 2], knit, trim, 4.85);
  sleeve(kit, back, [12, 28, 1], stack, [5, -1, 1], knit, trim, 4.85);
}

const rubber = 0x294959;
const smokedTeal = 0x265960, glass = coat(0x8bdfde, .3, .29);
const flameBlue = coat(0x2276f5, .04, .82), ice = coat(0xafffff, .02, .84);

// The Captain's face is entirely behind glass and a projecting circular filter.
function respirator(kit: Kit, chest: Piece) {
  const head = kit.joint(chest, 0, 23, 4);
  kit.face(head);
  head.box(rubber, 0, 1, 0, 39, 33, 33);
  const cap = peakedCap(kit, head, 12.8, true);
  cap.scale.set(1.21, 1.06, 1.21);
  head.ball(0x384f69, 0, -.5, 8, 19, 17.8, 14);
  for (const side of sides) {
    const x = side * 8.9;
    head.cord(ink, 2.3, [side * 14, 4, 14], [side * 20, 3, 6], [side * 19, 4, -7]);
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
  kit.move((time, blow) => {
    const attack = Math.max(blow, kit.stands('cocks', time));
    const flutter = .07 * sin(time * 31) + .06 * cos(time * 19);
    const length = pilot ? .65 + 1.08 * attack : 2.85 * attack;
    const width = pilot ? .76 + .48 * attack : 1.62 * Math.sqrt(attack);
    flame.visible = length > .01;
    flame.scale.set(length * (1 + flutter), width * (1 - flutter), width);
    flame.rotation.z = .052 * sin(time * 17) * (1 - .65 * attack);
  });
}

/** A long coat's cloth from `top` to `hem`, as wide as `wide` has it, its folds opening toward the floor. */
function hanging(top: number, hem: number, wide: (down: number) => number) {
  const rows = 40, round = 80, spots: number[] = [], faces: number[] = [];
  for (let i = 0; i <= rows; i++) {
    const down = i / rows, open = .085 * down ** 1.6;
    for (let j = 0; j <= round; j++) {
      const angle = j / round * 2 * PI;
      const reach = wide(down) * (1 + open * (.7 * sin(9 * angle + 1.4 * down) + .3 * sin(14 * angle + 1.1)));
      spots.push(reach * sin(angle), top + (hem - top) * down, .82 * reach * cos(angle));
    }
  }
  for (let i = 0; i < rows; i++) for (let j = 0; j < round; j++) {
    const a = i * (round + 1) + j, b = a + round + 1;
    faces.push(a, b, a + 1, a + 1, b, b + 1);
  }
  const cloth = new THREE.BufferGeometry();
  cloth.setIndex(faces);
  cloth.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3));
  cloth.computeVertexNormals();
  return cloth;
}

const sooty = coat(0x71858c, .2, .03), soot = coat(0x3c4c55, .1, .01), oldRubber = coat(0xb9c3b2, .04, .05), lens = coat(0x0d1c23, .5, .02);

/**
 * Masked Man — one of the Site's burn team, tall and narrow in a coat to the floor: a smooth pale mask with two round
 * dark glasses, a ribbed hose from it to the can at his belt, a gas bottle that stands over his head, and a cutting
 * lance as long as he is tall, held straight down at his side (the coordinator, 2026-12-23: "tall and narrow in a coat to
 * the floor, a ribbed hose from his mask to his belt, a gas bottle standing over his head, a long cutting lance"; "the
 * lance has to stay inside the width he has now"). He was a squat trooper on the guards' body. He stands and looks; the
 * lance comes up level for a blow; struck, he rocks back and the hose swings.
 */
function masked(kit: Kit) {
  const { body, joint, move } = kit;
  kit.turn(.33);
  for (const side of sides) {
    body.ball(ink, side * 9, -47, 11, 7.4, 4.6, 11);
    body.ball(rubber, side * 9, -44.6, 9, 6.6, 5, 9);
  }
  const chest = joint(body, 0, -48);
  chest.shape(sooty, hanging(84, 1, down => 15.2 + 8.6 * down ** 1.7 - 2.6 * Math.exp(-(((down - .36) / .14) ** 2)) - 7 * (1 - down) ** 14), 0, 0, 0);
  chest.ball(sooty, 0, 80, 0, 21, 9, 12.4);
  chest.ball(soot, 0, 88, 1, 10.4, 5.6, 9.6);
  // Its front, buttoned to the chin, and the belt with the can his air comes from.
  chest.cord(soot, 1.1, [1, 85, 11.4], [1, 72, 12.8], [1, 56, 11.8], [1, 34, 15], [1, 4, 19.4]);
  for (const up of [78, 68, 58]) {
    chest.box(steel, 0, up, 13, 8, 2.1, 1.7);
    chest.ball(ink, 3.4, up, 13.6, 1.3);
  }
  chest.shape(rubber, new THREE.CylinderGeometry(14.6, 15, 5, 28).scale(1, 1, .86), 0, 51, 0);
  chest.box(steel, 1, 51, 13, 7, 5.6, 1.8);
  const can: Point = [-11.5, 45, 11];
  chest.shape(teal, lathe([0, -9], [5.4, -9], [6.4, -7.6], [6.4, 6.6], [5.2, 8.4], [0, 8.4]), ...can);
  for (const up of [-6, 5]) chest.ring(steel, can[0], can[1] + up, can[2], 6.3, .8, PI / 2);
  // The bottle on his back.
  const bottle = joint(chest, 8, 50, -17);
  bottle.shape(steel, lathe([0, -10], [7.4, -10], [8.8, -7], [8.8, 52], [7.6, 58.6], [4, 62.4], [0, 63]), 0, 0, 0);
  bottle.shape(teal, new THREE.CylinderGeometry(9.1, 9.1, 7, 28), 0, 45, 0);
  bottle.cord(ink, 1.9, [0, 62, 0], [0, 69, 0]);
  // The dial on it, as large as his face: full, till he has burned the one cell he has gas for.
  const dial = joint(bottle, 6.4, 26, 6.4); dial.rotation.y = .5;
  dial.shape(ink, new THREE.CylinderGeometry(6.2, 6.2, 2, 28).rotateX(PI / 2), 0, 0, 0); dial.shape(coat(0xf2f6f3, 0, .4), new THREE.CylinderGeometry(5.2, 5.2, .6, 28).rotateX(PI / 2), 0, 0, 1);
  dial.shape(coat(0x2b9e5b, 0, .5), new THREE.TorusGeometry(4.2, .7, 6, 16, PI * .7), 0, 0, 1.5); dial.shape(coat(0xc9322b, 0, .5), new THREE.TorusGeometry(4.2, .7, 6, 10, PI * .35).rotateZ(PI * .85), 0, 0, 1.5);
  const needle = joint(dial, 0, 0, 1.9); needle.cord(ink, .5, [0, -1, 0], [0, 4, 0]);
  bottle.ball(teal, 0, 69.4, 0, 5, 1.8, 5);
  for (const up of [8, 34]) {
    bottle.shape(rubber, new THREE.CylinderGeometry(9.2, 9.2, 3.4, 28), 0, up, 0);
  }
  for (const side of sides) chest.cord(rubber, 1.6, [side * 11, 84, -9], [side * 12.4, 89, -1], [side * 11.6, 82, 10.4], [side * 9.4, 68, 12.4], [side * 8.6, 53, 12.8]);

  flame(chest, [16.6, 74, 11.4], 4.6, .5);
  const head = joint(chest, 0, 94, 2);
  head.ball(oldRubber, 0, 7.4, 0, 11.6, 13.6, 12);
  head.ball(oldRubber, 0, 1.4, 4.4, 8.6, 8.4, 9);
  // The mask's seam over his crown, and its two glasses, round and dark, with nothing to see in them.
  head.cord(0x92a091, .8, [0, 17, 8.4], [0, 21.2, 0], [0, 17, -8.6]);
  for (const side of sides) {
    const at = joint(head, side * 5.1, 8.6, 10);
    at.rotation.y = side * .32;
    at.ball(ink, 0, 0, -.4, 5.4, 5.4, 2.4);
    at.ring(iron, 0, 0, 1.3, 4.4, .8);
    at.ball(lens, 0, 0, 1.2, 4, 4, 1.3);
  }
  head.shape(ink, new THREE.CylinderGeometry(4.3, 3.9, 5.4, 22).rotateX(1.2), 0, -1, 13);
  head.ring(steel, 0, -1.8, 15.2, 3.9, .8, 1.2 - PI / 2);

  // The hose, a ring at a time, from his mouth to the can.
  const rings = Array.from({ length: 19 }, () => {
    const ring = joint(chest);
    ring.ball(soot, 0, 0, 0, 3.5, 2.1, 3.5);
    return ring;
  });
  const mouth = new THREE.Vector3(), way = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);

  const crowbar = joint(chest, 24.4, 44, 3);
  crowbar.cord(ink, 1.7, [0, 7, 0], [0, -30, 0], [-.6, -35, 0], [-4, -38, 0], [-8, -36, 0]);
  crowbar.cord(ink, 1.7, [0, 6, 0], [.4, 10, 0], [2.6, 13, 0]);
  const fist = kit.hand(crowbar, [0, 3, 1], .56, rubber, -1);
  fist.rotation.set(.1, -.3, PI);
  // Local -x is the nozzle's way.
  const lance = joint(chest);
  lance.cord(steel, 1.9, [33, 0, 0], [-40, 0, 0]);
  lance.cord(ink, 2.7, [21, 0, 0], [4, 0, 0]);
  lance.box(rubber, 27, -3, 0, 5, 9, 5);
  lance.cord(teal, 1.3, [31, 2.6, 0], [10, 3.4, 0], [-14, 2.8, 0], [-34, 2.2, 0]);
  const grip = kit.hand(lance, [9, 0, 2], .58, rubber, 1);
  grip.rotation.set(.3, -.2, 1.5);
  const nozzle = joint(lance, -34);
  nozzle.scale.setScalar(.68);
  burner(kit, nozzle, -14, true);

  move((time, attack, hit) => {
    const breath = sin(time * 1.5), ready = kit.stands('cocks', time) * (1 - attack), raised = Math.max(attack, .62 * ready);
    needle.rotation.z = kit.wears('spent_gas', time) > .5 ? 1.5 : -.9;
    chest.rotation.z = .09 * attack - .16 * hit;
    chest.position.x = 3 * hit;
    head.rotation.set(.05 - .16 * hit, .1 * sin(time * .7), .1 * (1 - raised) - .08 * attack - .18 * hit);
    head.position.y = 94 + .3 * breath;
    crowbar.rotation.z = .05 + .3 * hit - .1 * attack;
    crowbar.rotation.x = .3 * attack;
    // Straight down at his side, then up and level at the Beast.
    lance.rotation.z = 1.5 - 1.42 * raised + .4 * hit;
    lance.position.set(-22 - 6 * raised, 48 + 14 * raised + .3 * breath + 3 * hit, 12 + 5 * raised);
    mouth.set(0, -2.6, 17).applyEuler(head.rotation).add(head.position);
    const swing = 7 * sin(time * 1.5 + .6) * .2 + 13 * hit - 6 * attack;
    const from = mouth, a = new THREE.Vector3(-4 + swing * .4, mouth.y - 14, 29), b = new THREE.Vector3(can[0] - 4 + swing, can[1] + 1, 27), c = new THREE.Vector3(can[0], can[1] + 9, can[2]);
    const curve = new THREE.CubicBezierCurve3(from, a, b.setY(can[1] + 30), c);
    rings.forEach((ring, i) => {
      const share = i / (rings.length - 1);
      curve.getPoint(share, ring.position);
      curve.getTangent(share, way);
      ring.quaternion.setFromUnitVectors(up, way.normalize());
    });
  });
  sleeve(kit, chest, [-17, 78, 1], lance, [9, 0, 0], sooty, soot, 6.6);
  sleeve(kit, chest, [17, 78, 0], crowbar, [0, 6, 0], sooty, soot, 6.6);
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
  const head = respirator(kit, chest);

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
    // Its carriage is drawn all the way over, its lever up, its front feet off the floor.
    const back = kit.stands('winds_on', time);
    carriage.position.x = (steps - 5) * 2.45 * (1 - slam) * (1 - back) - 29 * slam + 10 * hit + 38 * back;
    lever.rotation.z = .55 * attack - .34 * hit - .7 * back;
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

// Wrong Copy — him in toner grey, his mop and his build and his hand held out as he holds it, with two hands of the same side.
// His face did not come out (2026-12-22, the coordinator: "A THING is never the joke"): it is a blank with his eyes dragged
// across it and his grin printed twice, one half slipped. It stands as he stands and does not move but to breathe.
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
  kit.face(head);
  head.ball(shadow, 0, 0, 0, 30, 23, 21);
  for (let i = 0; i < 17; i++) {
    const angle = 2 * PI * i / 17;
    head.tuft(i % 3 ? toner : shadow, 26 * sin(angle), 20 * cos(angle), 5, 7.6, 15 + 4 * cos(i * 4), .52 - angle);
  }
  head.ball(toner, 0, 0, 4, 27.5, 21.5, 18);
  for (let i = -3; i <= 3; i++) {
    head.tuft(i % 2 ? shadow : toner, i * 6.5, 16 - i ** 2 * .58, 15 - i ** 2 * .59, 6.3, 13, PI - .56);
  }
  const face = joint(head, 0, -2, 7);
  face.ball(light, 0, 0, 0, 23, 17.5, 17.5);
  // A line of toner lying on the face, thin as print.
  const printed = (color: number, x: number, y: number, wide: number, tall: number, over = .3) => {
    const line = new THREE.PlaneGeometry(wide, tall, 10, 2), at = line.getAttribute('position');
    for (let i = 0; i < at.count; i++) at.setZ(i, 17.5 * Math.sqrt(Math.max(.03, 1 - ((x + at.getX(i)) / 23) ** 2 - ((y + at.getY(i)) / 17.5) ** 2)) + over);
    line.computeVertexNormals();
    face.shape(color, line, x, y, 0);
  };
  // Each eye is a disc drawn out to the right in rows, some further than others.
  for (const side of sides) [3, 7.5, 5, 9, 4.2, 6.6].forEach((drawn, j) => {
    const round = 7.4 * Math.sqrt(1 - ((j - 2.5) / 3.4) ** 2), wide = round + drawn;
    printed(j % 2 ? shadow : dark, side * 8 - 2 + drawn / 2, 8.4 - j * 1.45, wide, 1.05);
  });
  for (const [half, slip] of [[0, -1], [1, 6]] as const) {
    printed(shadow, slip, -5.6 - half * 4.3, 28 - half * 3, 3.9);
    for (let i = -3; i <= 3; i++) printed(light, slip + i * (3.8 - half * .4), -5.6 - half * 4.3, 3.3, 3.1, .55);
  }
  printed(toner, 0, .2, 40, .5);
  printed(toner, 2, -14, 24, .6);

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
      const wobble = .14 * sin(time * 1.1);
      // Before a blow both its arms are straight up.
      const up = kit.stands('cocks', time);
      arm.rotation.z = .1 * wobble * (1 - up) - side * .32 * hit + (low ? -.12 : -.2) * attack + side * .95 * up;
      elbow.rotation.z = (low ? 1.92 + .14 * wobble - 1.1 * attack : -2.62 + .1 * wobble + 1.3 * attack) * (1 - up) - side * .75 * up;
      palm.rotation.z = (low ? .49 + .17 * wobble - 1.44 * attack : .2) * (1 - up);
      palm.rotation.x = low ? .43 * attack : .3;
    });
  }
  // The kit's nails carry their own inks. Convert those swatches once after the kit merges the pieces.
  let grey = false;
  move((time, attack, hit) => {
    if (!grey) {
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
      grey = true;
    }
    print.scale.set(1 + .065 * hit, 1 - .26 * hit, 1 - .37 * hit);
    suit.scale.y = 1 + .012 * sin(time * 1.1);
    suit.rotation.z = .22 * attack - .17 * hit;
    suit.position.x = -5 * attack + 4 * hit;
    head.rotation.set(.34 * hit, -.12, .03 - .16 * attack - .35 * hit);
    head.position.y = 30 - 6 * hit;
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
  kit.face(head);
  head.ball(white, 0, 1, 0, 26, 26, 24);
  head.shape(white, lathe([0, 0], [21, 3], [18, 11], [13, 24], [6, 37], [0, 40])
    .scale(1, 1, .78).rotateX(PI / 2 + .2), 0, -2, 3);
  const eyes = joint(head, 0, 7, 20);
  kit.eyes(eyes, 0, 0, 13.5, 4.25, false, pale);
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
    // Its chin on the floor, its rump and its tail up, its teeth out.
    const low = kit.stands('crouches', time);
    rat.position.set(-23 * attack + 14 * hit, 17 * attack + 15 * hit + 17 * low, 0);
    rat.rotation.set(-.17 * hit, 0, -.23 * attack - .36 * hit + .58 * low);
    rat.scale.y = 1 + .014 * sin(time * 3.7);
    head.position.y = 2 + 4 * attack - 6 * low;
    head.rotation.set(.19 + .051 * sniff - .34 * attack, -.61 + .057 * sin(time * 3.1), -.08 * hit);
    eyes.scale.y = 1 - .9 * hit;
    jaw.rotation.x = .05 + .59 * attack + .5 * low;
    whiskers.rotation.set(.056 * sniff, 0, .061 * sin(time * 15));
    tail.rotation.set(0, .16 * sin(time * 2.45), .075 * cos(time * 3.3) + .42 * attack + .57 * hit + 1.15 * low);
    tip.rotation.z = .3 * sin(time * 3.3) - .64 * attack + .42 * hit;
  });
}

// Head of the Table — a broad grey slab where a head should be, on a strained navy jacket, emerald tie, steel gavel and
// thick minutes. It had a frown and brows (2026-12-22): now there is one seam across the slab, and nothing else.
// Sits quite still with its slab to him; the top of it lifts off the seam as it hammers down to the left.
function headOfTable(kit: Kit) {
  const { body, joint, move } = kit;
  kit.turn(.29);
  const grey = 0xb4bec3, gap = coat(0x060b13, 0, 0), worsted = 0x192f50, tie = 0x00835c;
  for (const side of sides) {
    body.box(worsted, side * 18, -33, 0, 29, 22, 31);
    body.box(ink, side * 19, -47, 4, 32, 5, 39);
    body.ball(navy, side * 19, -43, 6, 16, 6.6, 21);
  }
  const chair = joint(body);
  chair.ball(worsted, 0, -10, 0, 41, 24, 27);
  chair.box(white, 0, -12, 21, 31, 36, 11);
  // The slab sits right on the shoulders, with no neck between them, in two halves with the seam between.
  chair.box(grey, 0, 12, 1, 84, 15, 48);
  chair.box(gap, 0, 19.6, 0, 80, 3.4, 45);
  const top = joint(chair, 0, 20.2, -22);
  top.box(grey, 0, 15.2, 23, 84, 30, 48);
  for (const side of sides) {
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
    // Its gavel is up for as long as he can aim no card (foe-acts.ts `STANCES`).
    const up = kit.stands('order', time) * (1 - attack);
    // Before a blow it is back over his shoulder.
    const back = kit.stands('cocks', time) * (1 - up);
    const breath = sin(time * 1.1);
    chair.position.set(-6 * attack + 6 * hit, .7 * breath - 1.6 * attack, 0);
    chair.rotation.z = .135 * attack - .105 * hit;
    top.rotation.x = -.2 * attack - .07 * Math.max(up, back) - .03 * hit;
    fist.position.set(-48 - 10 * attack - 7 * up - 4 * back, -6 - 14.5 * attack + 7 * hit + (50 + 1.4 * sin(time * 2.4)) * up + 36 * back, 27 + 5 * attack - 9 * up - 6 * back);
    fist.rotation.z = .08 + .83 * attack - .26 * hit - 1.05 * back;
    gavel.rotation.z = .31 + .14 * attack - .16 * up;
    minutes.position.set(49 + 3 * attack, -6 + breath + 2 * attack, 25);
    minutes.rotation.z = -.24 + .06 * breath - .37 * attack - .29 * hit;
    loose.position.y = 2 * hit;
    loose.rotation.z = -.14 * hit;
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
  a2_security: security,
  a2_clerk: clerk,
  a2_masked: masked,
  a2_captain: captain,
  a2_typewriter: typewriter,
  a2_copier: copier,
  a2_copy: wrongCopy,
  a2_lab_rat: labRat,
  a2_head: headOfTable,
  a2_choir: choir,
};
