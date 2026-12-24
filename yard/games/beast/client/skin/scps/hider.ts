import type { Build } from '../kit.ts';
import { sides } from '../kit.ts';

// SCP-9404, a stand-in: brown-black fur higher than the ceiling, two arms with long claws and a row of teeth, and no face.
const FUR = 0x2b211b, LOCK = 0x3d2f26, CLAW = 0xd9cfb8, TOOTH = 0xeee6d2;
const { sin, cos } = Math;
export const hider: Build = kit => {
  const it = kit.joint(kit.body, 0, 0, -8);
  it.ball(FUR, 4, 44, 0, 26, 44, 20); it.ball(FUR, -3, 84, 0, 21, 26, 17);
  for (let k = 0; k < 34; k++) { const y = 6 + k * 3, a = k * 2.4, w = 25 - Math.abs(y - 42) * .12; it.tuft(k % 3 === 0 ? LOCK : FUR, 2 + w * cos(a), y, 17 * sin(a), 5, 19, cos(a) * -.35 + 3.1); }
  for (let k = 0; k < 7; k++) it.tuft(TOOTH, -17 + k * 3.4, 76 - Math.abs(k - 3) * .8, 16, 1.3, 6.5, 3.14);
  for (const side of sides) {
    const arm = kit.joint(it, side * 21, 72, 4);
    arm.cord(FUR, 6.4, [0, 0, 0], [side * 8 - 6, -20, 9], [side * 4 - 15, -40, 14]);
    for (const k of [-1, 0, 1]) arm.cord(CLAW, 1.2, [side * 4 - 15 + k * 3, -43, 16], [side * 4 - 19 + k * 3, -52, 19], [side * 4 - 17 + k * 3, -59, 18]);
    kit.move((time, attack, hit) => { arm.rotation.z = .05 * sin(time * 1.3 + side) - (side < 0 ? 1.1 : .5) * attack + .3 * hit; });
  }
  kit.move((time, attack) => { it.position.x = 3 * sin(time * .7) - 8 * attack; it.scale.y = 1 + .02 * sin(time * 1.9) - .5 * kit.mood.down; });
};
