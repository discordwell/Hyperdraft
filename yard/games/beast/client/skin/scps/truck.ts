import * as THREE from 'three';
import type { Build } from '../kit.ts';
import { coat, sides } from '../kit.ts';

// SCP-3899, a stand-in: a black long-nosed truck out of black smoke, two lamps too bright, a man in a cap behind the glass.
const BLACK = coat(0x14161a, .35, 0), CHROME = coat(0x8d9499, .6, 0), LAMP = coat(0xfff0c0, 0, .9), GLASS = 0x2f3b40, MAN = 0x050507, TYRE = 0x1d1d1f, SMOKE = 0x1c1c22;
const { sin, PI } = Math;
export const truck: Build = kit => {
  const it = kit.joint(kit.body, 0, 0, 0);
  it.box(BLACK, 34, 52, -14, 56, 62, 40); it.box(BLACK, 4, 56, -4, 26, 50, 42); it.box(GLASS, -9.6, 66, 1, 2, 17, 33); it.ball(MAN, -7, 64, 5, 5, 8, 6); it.box(MAN, -8, 72, 5, 10, 3, 11);
  it.box(BLACK, -24, 38, 2, 34, 27, 33); it.box(CHROME, -42, 37, 2, 3, 28, 24); it.box(CHROME, -44, 17, 2, 5, 9, 44);
  for (let k = 0; k < 6; k++) it.box(BLACK, -44, 37, -7 + k * 3.7, 1.4, 25, 1.4);
  for (const side of sides) { it.ball(LAMP, -42, 34, 2 + side * 18, 4.4, 5.6, 5.6); it.cord(CHROME, 2.2, [15, 30, side * 22 - 3], [15, 98, side * 22 - 3]); for (const x of [-26, 10, 48]) it.shape(TYRE, new THREE.CylinderGeometry(13, 13, 9, 24).rotateX(PI / 2), x, 13, side * 18); }
  kit.face(it, .5);
  for (const [k, x, y] of [[0, 18, 103], [1, 30, 99], [2, 44, 96], [3, 58, 88]] as const) {
    const puff = kit.joint(kit.body, x, y, -10);
    puff.ball(SMOKE, 0, 0, 0, 9 + k * 2, 7 + k, 9);
    kit.move(time => { puff.position.x = x + 2 * sin(time * 1.2 + k); });
  }
  kit.turn(.75);
  kit.move((time, attack, hit) => { it.position.y = .5 * Math.abs(sin(time * 16)); it.rotation.z = .05 * attack - .05 * hit - .16 * kit.mood.down; });
};
