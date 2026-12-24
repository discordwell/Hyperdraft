import * as THREE from 'three';
import type { Build } from '../kit.ts';
import { sides } from '../kit.ts';

// SCP-3168, a stand-in: a small house on two hen's legs: a ranch house, a lodge or a cathedral by which of the three it is.
const { sin, max } = Math;
export const hut: Build = kit => {
  const wall = [0xd9c9a6, 0x7c5232, 0xd8d6cf][kit.who % 3]!, roof = [0x9a4f3b, 0x4b3a2c, 0x7d8b92][kit.who % 3]!;
  const house = kit.joint(kit.body, 0, 30, 0);
  house.box(wall, 0, 10, 0, 34, 20, 22);
  if (kit.who % 3 === 2) house.ball(roof, 0, 24, 0, 9, 11, 9);
  else house.shape(roof, new THREE.ConeGeometry(27, 14, 4).rotateY(Math.PI / 4).scale(1, 1, .72), 0, 26, 0);
  house.box(0xffd487, -9, 11, 11, 6, 6, 1); house.box(0xffd487, 9, 11, 11, 6, 6, 1); house.box(0x4a2f22, 0, 6, 11, 6, 12, 1.4);
  kit.move((time, attack, hit) => { house.position.y = 30 + 7 * hit + 1.2 * max(0, sin(time * 3)); house.rotation.z = .3 * attack; });
  for (const side of sides) {
    const leg = kit.joint(kit.body, side * 8, 30, 0);
    leg.cord(0xe0a63a, 1.8, [0, 0, 0], [0, -14, -4], [0, -28, 0]);
    for (const toe of [-1, 0, 1]) leg.cord(0xe0a63a, 1.2, [0, -28, 0], [toe * 5, -30, 7]);
    kit.move((time, attack) => { leg.rotation.x = -.5 * max(0, sin(time * 3 + side)) * .3 - (side < 0 ? 1.1 * attack : 0); });
  }
};
