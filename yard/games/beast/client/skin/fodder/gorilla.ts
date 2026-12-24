import type { Build } from '../kit.ts';
import { sides } from '../kit.ts';

// SCP-3092, a stand-in: a stuffed gorilla on all fours, with a slingshot or a bucket by which of the two it is.
const FELT = 0x786c60, PALE = 0xa08f7e, BUTTON = 0x15151a;
const { sin } = Math;
export const gorilla: Build = kit => {
  const trunk = kit.joint(kit.body, 0, 24, 0);
  trunk.ball(FELT, 4, 0, 0, 18, 13, 13, .3); trunk.ball(PALE, 0, 2, 8, 9, 7, 6);
  const head = kit.joint(trunk, -13, 9, 6);
  head.ball(FELT, 0, 0, 0, 9, 10, 9); head.ball(PALE, 0, -3, 6, 6, 5, 4);
  for (const side of sides) { head.ball(BUTTON, side * 3, 2, 8, 1.4); head.ball(FELT, side * 8, 1, -1, 2.4, 3, 1.6); }
  for (const side of sides) for (const [x, long] of [[-13, 24], [14, 16]] as const) {
    const limb = kit.joint(trunk, x, x < 0 ? 0 : -6, side * 7);
    limb.cord(FELT, 4.4, [0, 0, 0], [x < 0 ? -3 : 2, -long / 2, 0], [0, 4 - long, 1]);
    limb.ball(FELT, 0, 3 - long, 1, 5, 4, 6);
    kit.move((time, attack, hit) => { limb.rotation.z = (x < 0 && side > 0 ? -1.2 * attack : 0) + .3 * hit * side + .05 * sin(time * 2 + x); });
  }
  if (kit.who % 2 === 0) { head.cord(0x7a4b26, .9, [-7, -12, 8], [-7, -4, 8]); head.cord(0x7a4b26, .8, [-10, 1, 8], [-7, -4, 8], [-4, 1, 8]); }
  else trunk.box(0xc4312e, 18, -15, 12, 9, 10, 9);
  kit.face(head);
  kit.move((time, attack, hit) => { head.rotation.z = .06 * sin(time * 1.6) - .3 * hit; trunk.position.y = 24 + .6 * sin(time * 2) - 5 * kit.mood.down; });
};
