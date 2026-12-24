import type { Build } from '../kit.ts';
import { coat, sides } from '../kit.ts';

// SCP-531, a stand-in: a seated cat of solid brass, bolt upright, the floor cracked under it. The second of a pair looks the other way.
const BRASS = coat(0xb98a3a, .62, 0), WORN = coat(0xd8b160, .62, 0), STONE = 0xc9741c, CRACK = 0x23262a;
export const brass: Build = kit => {
  for (const [x, z, a] of [[-13, 9, .5], [12, 10, -.5], [3, 14, .1]] as const) kit.body.box(CRACK, x, .2, z, 17, .5, 1.2, a * .06);
  const cat = kit.joint(kit.body, 0, 0, 0);
  cat.ball(BRASS, 1, 14, -2, 13, 14, 12); cat.ball(BRASS, 0, 30, 0, 9, 17, 8.4); cat.ball(WORN, 0, 27, 5, 5, 12, 4.4);
  for (const side of sides) { cat.cord(BRASS, 3.2, [side * 4, 28, 5], [side * 4.4, 4, 9]); cat.ball(WORN, side * 4.4, 2.6, 11, 3.6, 2.6, 4.6); }
  cat.cord(BRASS, 2, [11, 4, -4], [16, 5, 5], [9, 3, 13]);
  const head = kit.joint(cat, 0, 52, 2);
  head.ball(BRASS, 0, 0, 0, 8.6, 8.2, 8); head.ball(WORN, 0, -2.4, 6.4, 3.6, 2.8, 3);
  for (const side of sides) { head.ball(STONE, side * 3.6, 1.6, 6.8, 1.7, 1.9, 1.2); head.ball(CRACK, side * 3.6, 1.6, 8, .5, 1.6, .4); head.tuft(BRASS, side * 5.6, 10, -.6, 3.2, 9, -side * .16); }
  head.rotation.y = kit.who % 2 === 0 ? .7 : -.7;
  kit.face(head);
  kit.move((_, attack) => { cat.position.x = -10 * attack; });
};
