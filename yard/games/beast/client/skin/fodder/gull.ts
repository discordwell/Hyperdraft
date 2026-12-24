import type { Build } from '../kit.ts';
import { sides } from '../kit.ts';

// SCP-3586, a stand-in: a common gull; the first has a tag round its ankle and the others have none.
const WHITE = 0xf5f3ea, GREY = 0x9aa5b1, TIP = 0x17181c, YELLOW = 0xc9b84a;
const { sin } = Math;
export const gull: Build = kit => {
  const it = kit.joint(kit.body, 0, 20, 0);
  it.ball(WHITE, 0, 0, 0, 17, 9, 9, -.2); it.cord(WHITE, 4, [-12, 3, 0], [-16, 12, 0]);
  const head = kit.joint(it, -17, 14, 0);
  head.ball(WHITE, 0, 0, 0, 6, 5.6, 5.6); head.cord(YELLOW, 1.3, [-5, 0, 0], [-13, -1, 0]);
  for (const side of sides) head.ball(TIP, -2.6, 1.4, side * 4.6, 1);
  for (const side of sides) {
    const wing = kit.joint(it, -2, 4, side * 7);
    wing.ball(GREY, 7, 0, side * 1.5, 16, 5.6, 2); wing.ball(TIP, 22, -1, side * 1.5, 7, 3, 1.6);
    it.cord(YELLOW, .9, [1, -8, side * 3], [1, -20, side * 3]);
    kit.move((time, attack, hit) => { wing.rotation.x = side * -(.9 * Math.max(attack * Math.abs(sin(time * 18)), hit, kit.mood.flees)); });
  }
  if (kit.who === 0) it.ring(0xd6542c, 1, -16, 3, 1.6, .9, Math.PI / 2);
  kit.move((time, attack, hit) => { head.position.set(-17 - 8 * attack, 14 - 4 * attack + sin(time * 2), 0); it.rotation.z = .1 * hit; });
};
