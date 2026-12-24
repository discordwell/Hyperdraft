import * as THREE from 'three';
import type { Build } from '../kit.ts';
import { coat, sides } from '../kit.ts';

// SCP-1175, a stand-in: a skeleton welded out of scrap with a goat's skull, one foot still in its concrete. Its weapon tells which it is.
const RUST = coat(0x8a4b2c, .3, 0), DULL = coat(0x7e868c, .55, 0), BRASS = coat(0xa8823c, .55, 0), HOLE = 0x0c1016, CONCRETE = 0x9b978c;
const { sin, PI } = Math;
/** One rib, open at the back. */
const ribs = (r: number): THREE.BufferGeometry => new THREE.TorusGeometry(r, 1.1, 6, 24, PI * 1.6).rotateZ(-PI * .3).rotateX(PI / 2);
export const goat: Build = kit => {
  const it = kit.joint(kit.body, 0, 0, 0);
  it.box(CONCRETE, 9, 3, 2, 18, 6, 15, .05);
  for (const side of sides) { it.cord(side < 0 ? RUST : DULL, 2.6, [side * 5, 47, 0], [side * 8, 27, 3]); it.ball(BRASS, side * 8, 27, 3, 3.6); it.cord(DULL, 2.2, [side * 8, 27, 3], [side * 8.5, 5, 2]); }
  it.box(RUST, -8.5, 2.6, 5, 7, 5, 12);
  it.ball(RUST, 0, 48, 0, 9, 5, 6); it.cord(DULL, 2.4, [0, 48, -2], [1, 64, -4], [0, 80, -1]);
  for (const k of [0, 1, 2, 3]) it.shape(k % 2 === 0 ? RUST : DULL, ribs(10.6 - k * .8), 0, 60 + k * 5, 1);
  const head = kit.joint(it, -3, 88, 3);
  head.ball(DULL, 0, 0, 0, 6.6, 7, 8); head.ball(DULL, -6, -5, 4, 5, 9, 5, -.5); head.ball(BRASS, -7, -11, 4, 3.6, 5, 4, -.5);
  for (const side of sides) { head.ball(HOLE, side * 3.6 - 3, .6, 6.4, 2.1, 2.4, 1.6); head.cord(RUST, 2.1, [side * 4, 6, -1], [side * 10, 14, -4], [side * 17, 11, -7], [side * 18, 3, -5]); }
  kit.face(head);
  for (const side of sides) {
    const arm = kit.joint(it, side * 14, 76, 0);
    arm.ball(BRASS, 0, 0, 0, 4); arm.cord(DULL, 2, [0, 0, 0], [side * 5, -17, 4], [side * 2 - 5, -31, 10]);
    if (side < 0 || kit.who % 4 > 1) { arm.cord(RUST, 1.3, [side * 2 - 5, -58, 10], [side * 2 - 5, 18, 10]); if (kit.who % 4 !== 0) arm.box(DULL, side * 2 - 10, 14, 10, 13, 7, 1.4, .5); }
    kit.move((time, attack, hit) => { arm.rotation.z = (side < 0 ? -1 : -.4) * attack + .5 * hit * side; });
  }
  kit.move((time, attack, hit) => { head.rotation.z = .5 * attack; head.rotation.y = .2 * sin(time * .5); it.rotation.z = .12 * attack - .08 * hit; });
};
