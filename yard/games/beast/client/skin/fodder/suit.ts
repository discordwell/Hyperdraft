import type { Build } from '../kit.ts';
import { sides } from '../kit.ts';

// SCP-4723, a stand-in: a man in a suit, and a cat at his shins; the suit is the colour of the cat, one of three.
const COATS = [0x6f7680, 0x5d7590, 0xd9c7a0] as const, SKIN = 0xd9ae8e, GUN = 0x17181c;
const { sin } = Math;
export const suit: Build = kit => {
  const cloth = COATS[kit.who % 3]!;
  const man = kit.joint(kit.body, 5, 0, -5);
  for (const side of sides) man.cord(cloth, 4.4, [side * 5, 46, 0], [side * 6, 24, 0], [side * 6, 2, 1]);
  man.ball(cloth, 0, 62, 0, 13, 20, 8); man.box(0xf4f1e8, 0, 68, 6.4, 5, 14, 2);
  const head = kit.joint(man, 0, 88, 1);
  head.ball(SKIN, 0, 0, 0, 6.6, 8.4, 7); head.ball(0x3a2c24, 0, 4.6, -1.4, 7, 5.6, 7);
  kit.face(head);
  for (const side of sides) {
    const arm = kit.joint(man, side * 13, 74, 0);
    arm.cord(cloth, 3.6, [0, 0, 0], [side * 3, -15, 3], [side * -4, -28, 9]); arm.ball(SKIN, side * -5, -29, 10, 3);
    kit.move((_, attack) => { arm.rotation.x = side < 0 ? -1.1 * attack : 0; });
  }
  const cat = kit.joint(kit.body, -9, 9, 10);
  cat.ball(cloth, 0, 0, 0, 10, 5.4, 5); cat.ball(cloth, -10, 5, 0, 4.8, 4.6, 4.6); cat.cord(cloth, 1.4, [9, 2, 0], [15, 8, 0], [14, 15, 0]);
  for (const side of sides) { cat.cord(cloth, 1.8, [-10, 7, side * 2.6], [-10.5, 11, side * 3.2]); cat.cord(cloth, 1.4, [-6, -3, side * 3], [-6, -9, side * 3]); cat.cord(cloth, 1.4, [6, -3, side * 3], [6, -9, side * 3]); }
  cat.box(GUN, -15, 4, 0, 7, 2, 1.6);
  kit.move((time, attack, hit) => { cat.position.x = -9 - 9 * attack; cat.position.y = 9 + 6 * hit; man.rotation.z = .02 * sin(time * 1.2) + .1 * attack; });
};
