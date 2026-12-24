import * as THREE from 'three';
import type { Build, Piece, Point } from './kit.ts';
import { coat, sides } from './kit.ts';

// SCP-2006 (2026-12-24): its shape and its size alone, cut out dark, until its figure is made. A huge horned thing on two
// thick legs under a bed sheet that is too small for it, both arms up as a child plays a ghost, and two holes for its eyes,
// not the same size and not at the same height. It gathers itself with its arms drawn in and comes down with both of them.
const { sin, cos } = Math;
const dark = coat(0x18242c, 0, 0), sheet = coat(0x2f414d, 0, 0), bone = coat(0xcfc8ad, 0, .08), hole = coat(0x0b1217, 0, 0), white = coat(0xf3efdc, 0, .16);

/** The sheet as it hangs from the shoulders, its hem in loose folds. */
function hangs(piece: Piece): void {
  const cloth = new THREE.LatheGeometry([[.1, 47], [11, 46], [17, 41], [20, 33], [22, 18], [24, 2], [25.5, -10], [24, -10.4], [20, 10]].map(([x, y]) => new THREE.Vector2(x, y)).reverse(), 40);
  const at = cloth.getAttribute('position');
  for (let i = 0; i < at.count; i++) {
    const x = at.getX(i), y = at.getY(i), z = at.getZ(i), turn = Math.atan2(z, x), low = Math.max(0, (24 - y) / 34);
    const fold = 1 + .07 * low * sin(turn * 9);
    at.setXYZ(i, x * fold * 1.12, y + 1.5 * low * sin(turn * 7 + 1), z * fold * .74);
  }
  cloth.computeVertexNormals();
  piece.shape(sheet, cloth, 0, 0, 0);
}

const ghost: Build = kit => {
  const { body, joint, move } = kit;
  kit.turn(-.12);
  const tail = joint(body, 14, 24, -12);
  tail.cord(dark, 5.4, [0, 0, 0], [14, -10, -4], [27, -18, -3]);
  tail.cord(dark, 3, [24, -17, -3], [37, -20, 0], [47, -13, 3]);
  for (const side of sides) {
    const leg = joint(body, side * 11, 30, 0);
    leg.cord(dark, 9.4, [0, 0, 0], [side * 1.5, -12, 0], [side * 1, -24, 0]);
    leg.ball(dark, side * 1 - 3, -26, 3, 11.5, 5.4, 10);
    for (const toe of [-1, 0, 1]) leg.tuft(bone, side * 1 - 11 + toe * .6, -28, 5 + toe * 5.4, 2, 7, 1.35);
  }
  const top = joint(body, 0, 38, 0);
  hangs(top);
  const head = joint(top, -2, 44, 2);
  head.ball(sheet, 0, 0, 0, 14, 11, 11);
  for (const side of sides) head.cord(sheet, 3.2, [side * 8, 5, 0], [side * 13, 13, 0], [side * 12, 23, 1]);
  // The two holes, and what looks out of them.
  const eyes = ([[-6.6, 1.4, 4.7], [6.2, 3.6, 3.4]] as const).map(([x, y, r]) => {
    const eye = joint(head, x, y, 9.4);
    eye.ball(hole, 0, 0, 0, r * 1.3, r * 1.36, 1.8);
    eye.ball(white, 0, 0, .9, r * .84, r * .88, 1.8);
    eye.ball(hole, -r * .3, 0, 2.3, r * .36, r * .4, .9);
    return eye;
  });
  const arms = sides.map(side => {
    const arm = joint(top, side * 15, 33, 1);
    const elbow: Point = [side * 15, 1, 1], wrist: Point = [side * 21, 17, 2];
    arm.cord(sheet, 8, [0, 0, 0], elbow, wrist);
    arm.cord(sheet, 5.4, [side * 6, -8, 0], [side * 15, -6, 1], [side * 21, 8, 2]);
    for (let i = 0; i < 4; i++) {
      const way = (i - 1.5) * .42 - side * .16;
      arm.tuft(bone, wrist[0] + sin(way) * 9, wrist[1] + cos(way) * 9, 3, 2, 12, -way);
    }
    return { arm, side };
  });
  move((time, attack, hit) => {
    top.scale.y = 1 + .014 * sin(time * 1.7) - .06 * hit;
    top.rotation.z = .2 * attack;
    head.rotation.z = .05 * sin(time * 1.1) + .1 * attack - .12 * hit;
    head.rotation.y = .12 * sin(time * .7);
    for (const eye of eyes) eye.scale.y = Math.max(.12, 1 + .3 * hit - .9 * Number(time % 4.6 > 4.46));
    // Up and shaking a little, wide in a fright, and both of them at him as it hits.
    for (const { arm, side } of arms) {
      arm.rotation.z = side * (.05 * sin(time * 2.3 + side) - .3 * hit) + attack * (side < 0 ? 1.1 : 1.5);
      arm.position.x = side * 15 - 10 * attack * Number(side > 0);
    }
    tail.rotation.y = .3 * sin(time * 1.2);
  });
};

/** By kind, the key behind `enemy/` and `beast_`. */
export const SCP_2006_FIGURE: Readonly<Record<string, Build>> = { scp_2006: ghost };
