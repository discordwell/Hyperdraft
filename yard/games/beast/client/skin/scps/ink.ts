import type { Build } from '../kit.ts';
import { coat } from '../kit.ts';

// SCP-2303, a stand-in: four press inks that stood up and do not mix, one half of the blot the mirror of the other.
const INKS = [coat(0x1597c4, .2, .12), coat(0xc4237e, .2, .12), coat(0xe4c21c, .2, .12), coat(0x17171c, .3, 0)] as const;
const { sin } = Math;
export const ink: Build = kit => {
  kit.body.ball(INKS[3], 0, 1, 0, 30, 1.4, 15); kit.body.ball(INKS[0], -14, 1.4, 5, 13, 1.4, 7); kit.body.ball(INKS[1], 15, 1.4, 4, 11, 1.4, 6);
  for (const [k, x, y, w, h] of [[3, 0, 40, 9, 38], [0, 9, 62, 9, 15], [1, 12, 40, 11, 12], [2, 8, 22, 8, 10], [3, 17, 74, 5, 11], [0, 15, 24, 5, 8], [2, 5, 84, 5, 8]] as const) for (const side of [-1, 1]) {
    if (x === 0 && side > 0) continue;
    const blot = kit.joint(kit.body, side * x, y, k === 3 ? 0 : 2);
    blot.ball(INKS[k], 0, 0, 0, w, h, 3.4, -side * .24);
    kit.move((time, attack, hit) => { blot.position.x = side * x * (1 + .1 * sin(time * 1.4 + y) + .8 * hit) - 16 * attack * (y / 90); blot.position.y = y * (1 - .85 * kit.mood.down); });
  }
  for (const [x, y] of [[-11, 53], [11, 53], [-19, 60], [19, 60]] as const) kit.body.cord(INKS[3], .9, [x, y, 1], [x * 1.02, y - 18, 1]);
};
