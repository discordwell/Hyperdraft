import type { Build } from '../kit.ts';
import { sides } from '../kit.ts';

// SCP-1568, a stand-in: a blue-green hermit crab under a white fishing boat, its claws too long and its eyes on the cage.
const SHELL = 0x2f8a86, DARK = 0x1f5f63, HULL = 0xe8e3d4, STRIPE = 0xb23a2e, WOOD = 0x86623d, WEED = 0x55703c, EYE = 0x0d0f12;
const { sin } = Math;
export const crab: Build = kit => {
  const boat = kit.joint(kit.body, 20, 46, -4);
  boat.ball(HULL, 0, 0, 0, 44, 21, 21, .16); boat.ball(STRIPE, 0, -5, 0, 44.6, 3.4, 21.6, .16); boat.box(WOOD, 8, 20, 0, 58, 3, 4, .16); boat.box(WOOD, 34, 22, 0, 12, 14, 2, .16);
  for (const [x, y] of [[-20, 6], [-6, -9], [12, 9], [24, -4], [4, 12]] as const) boat.ball(WEED, x, y, 19 - Math.abs(x) * .2, 4, 2, 2);
  const it = kit.joint(kit.body, -16, 24, 4);
  it.ball(SHELL, 0, 0, 0, 16, 11, 14); it.ball(DARK, 4, -4, 0, 15, 9, 13);
  for (const side of sides) {
    for (const k of [0, 1, 2]) it.cord(DARK, 2.8, [2 + k * 9, -2, side * 9], [-1 + k * 13, 4, side * 19], [-5 + k * 16, -22, side * 22]);
    it.cord(SHELL, 1.2, [-9, 8, side * 4], [-12, 20, side * 6]); it.ball(EYE, -12, 21, side * 6, 2.8);
    const claw = kit.joint(it, -10, 1, side * 10);
    claw.cord(SHELL, 3.6, [0, 0, 0], [-12, 15, side * 5], [-25, 4, side * 6]); claw.ball(SHELL, -30, 1, side * 6, 8, 6, 5, .5);
    for (const jaw of sides) claw.cord(DARK, 2, [-34, 0, side * 6], [-41, jaw * 6 - 1, side * 6], [-47, jaw * 2 - 4, side * 6]);
    kit.move((time, attack, hit) => { claw.rotation.z = .1 * sin(time * 1.6 + side) - (side < 0 ? .8 : .4) * attack + .5 * hit; });
  }
  kit.face(it);
  kit.move((time, attack, hit) => { boat.position.y = 46 + sin(time * 1.6) - 16 * hit - 22 * kit.mood.down; it.position.x = -16 - 6 * attack + 14 * hit + 14 * kit.mood.down; });
};
