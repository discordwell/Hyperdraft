import type { Build } from '../kit.ts';
import { sides } from '../kit.ts';

// SCP-3579, a stand-in: an alligator that comes up out of a puddle a finger deep. Every one is the same one, the scar and the chipped tooth too.
const HIDE = 0x3f4a33, SCUTE = 0x2c3526, BELLY = 0xb7ab7c, TOOTH = 0xefe6cc, EYE = 0xcaa53a, SCAR = 0xa87f6a, WATER = 0x58727c;
const { sin } = Math;
export const gator: Build = kit => {
  kit.body.ball(WATER, 32, .5, 0, 33, .8, 17);
  const it = kit.joint(kit.body, 0, 11, 0);
  it.ball(HIDE, 8, 0, 0, 30, 9.4, 13); it.ball(BELLY, 2, -4, 0, 26, 6, 11); it.ball(HIDE, 36, -5, 0, 20, 6.4, 10);
  for (let k = 0; k < 9; k++) for (const side of sides) it.tuft(SCUTE, -16 + k * 6.4, 8.6 - Math.abs(k - 3) * .5, side * 4, 2.2, 5, 0);
  for (const side of sides) for (const x of [-10, 20]) { it.cord(HIDE, 3.6, [x, -2, side * 11], [x - 3, -6, side * 17], [x - 6, -10, side * 16]); it.ball(SCUTE, x - 9, -10, side * 16, 5, 1.6, 3.6); }
  const head = kit.joint(it, -22, 3, 0), jaw = kit.joint(head, 2, -3, 0);
  head.ball(HIDE, 0, 1, 0, 11, 7, 10); head.box(HIDE, -21, 0, 0, 34, 5, 13); head.ball(HIDE, -37, 1.6, 0, 4.4, 3.4, 5);
  jaw.box(BELLY, -20, -3, 0, 34, 3.4, 11);
  for (const side of sides) {
    head.ball(HIDE, -3, 7, side * 6, 4, 3.6, 3.4); head.ball(EYE, -5, 7.4, side * 6 + 2.4, 1.8);
    for (let k = 0; k < 8; k++) if (!(k === 3 && side > 0)) head.tuft(TOOTH, -9 - k * 3.6, -3.4, side * 6, .9, 3.6, 3.14);
  }
  head.cord(SCAR, .7, [-1, 11, 7], [-6, 6, 10], [-9, 3, 8]);
  kit.face(head);
  kit.move((time, attack, hit) => { jaw.rotation.z = .06 + .5 * attack; head.rotation.z = -.35 * attack + .15 * hit + .02 * sin(time * .8); it.position.y = 11 - 9 * kit.mood.down; });
};
