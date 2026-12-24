import * as THREE from 'three';
import type { Build } from '../kit.ts';
import { sides } from '../kit.ts';

// SCP-3198, a stand-in: a tiny armoured car, four tiny men beside it and a wall of toy blocks before them; a gun on its roof
// or a whip aerial by which of the two it is.
const CAR = 0x3b4148, DARK = 0x16181c, LAMP = 0xffd25a, WOOD = 0xb98a55;
const { sin } = Math;
export const scout: Build = kit => {
  const car = kit.joint(kit.body, 6, 8, 0);
  car.box(CAR, 0, 4, 0, 34, 9, 16); car.box(CAR, 3, 11, 0, 18, 7, 13);
  for (const x of [-11, 11]) for (const side of sides) car.shape(DARK, new THREE.CylinderGeometry(4.6, 4.6, 3, 16).rotateX(Math.PI / 2), x, -2, side * 8);
  for (const side of sides) car.ball(LAMP, -17, 5, side * 5, 1.6);
  if (kit.who % 2 === 0) { car.cord(DARK, 1.5, [2, 17, 0], [-15, 18, 0]); car.box(DARK, 3, 17, 0, 6, 4, 6); } else car.cord(DARK, .5, [10, 14, 0], [13, 34, 0]);
  for (let k = 0; k < 4; k++) {
    const man = kit.joint(kit.body, -16 - 7 * (k % 2) + 2 * k, 0, k < 2 ? 14 : -6);
    man.cord(CAR, 1.8, [0, 1, 0], [0, 9, 0]); man.ball(DARK, 0, 12, 0, 2.4);
    kit.move((time, attack, hit) => { man.position.y = 2 * hit * (k % 2) + .6 * Math.max(0, sin(time * 2 + k)); });
  }
  for (let k = 0; k < 7; k++) kit.body.box(WOOD, -28 + (k % 2) * 2, 2 + 4 * (k % 3), -14 + 5 * k, 5, 4, 5);
  kit.move((time, attack, hit) => { car.position.set(6 - 6 * attack, 8 + 6 * hit, 0); });
};
