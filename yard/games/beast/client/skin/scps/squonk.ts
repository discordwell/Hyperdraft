import type { Build } from '../kit.ts';
import { sides } from '../kit.ts';

// SCP-9192, a stand-in: a small grey-pink pig in a skin two sizes too big, in the puddle it has cried.
const SKIN = 0xb98f8c, FOLD = 0x9a716f, WART = 0x7d5a55, WEB = 0xc99a5e, EYE = 0x8f2f2a, WATER = 0x7fa3b4;
const { sin } = Math;
export const squonk: Build = kit => {
  kit.body.ball(WATER, 0, .6, 2, 30, .8, 17);
  const trunk = kit.joint(kit.body, 2, 20, 0);
  trunk.ball(SKIN, 0, 0, 0, 19, 13, 13);
  for (const [x, y] of [[-10, -7], [0, -9], [10, -7]] as const) trunk.ball(FOLD, x, y, 4, 7.5, 6, 10);
  for (const [x, y] of [[4, 8], [-5, 5], [11, 3], [1, -2]] as const) trunk.ball(WART, x, y, 11, 1.5);
  for (const side of sides) for (const x of [-10, 11]) { trunk.cord(FOLD, 4.2, [x, -7, side * 7], [x, -17, side * 7]); trunk.ball(side < 0 ? WEB : WART, x - 2, -19, side * 7, side < 0 ? 6 : 3.6, 1.8, 4); }
  const head = kit.joint(trunk, -17, 7, 5);
  head.ball(SKIN, 0, 0, 0, 9.5, 9, 9); head.ball(FOLD, -1, 6, 3, 8, 3, 7); head.ball(WART, -8, -2, 5, 4, 4.6, 4.4);
  for (const side of sides) { head.ball(EYE, side * 3.4 - 2, 1.6, 8, 1.4); head.ball(FOLD, side * 7.5, 3, -1, 2.6, 6.5, 3.4, side * .5); }
  kit.face(head);
  kit.move((time, attack, hit) => { head.rotation.z = .12 + .06 * sin(time * 5) - .5 * attack; trunk.position.y = 20 + .8 * sin(time * 5) - 6 * hit - 14 * kit.mood.down; });
};
