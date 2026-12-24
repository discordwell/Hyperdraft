import type { Build } from '../kit.ts';
import { sides } from '../kit.ts';

// SCP-7598, a stand-in: an ordinary Magellanic penguin.
const BLACK = 0x1c1f27, WHITE = 0xf4f1e6, PINK = 0xe59a94, BEAK = 0x2a2a2e;
const { sin } = Math;
export const penguin: Build = kit => {
  const it = kit.joint(kit.body, 0, 0, 0);
  it.ball(BLACK, 0, 22, -2, 12, 20, 11); it.ball(WHITE, 0, 20, 3, 9.6, 17, 8.4);
  it.ring(BLACK, 0, 30, 1.4, 9, 1.2, 1.4); it.ring(BLACK, 0, 25, 1.4, 10, 1, 1.4);
  const head = kit.joint(it, 0, 43, 1);
  head.ball(BLACK, 0, 0, 0, 7.4, 7.8, 7.4); head.cord(BEAK, 1.5, [0, 0, 6], [0, -1, 13]);
  for (const side of sides) { head.ball(PINK, side * 3.4, 2, 5.2, 1.8, 1.4, 1.4); head.ball(0x0a0a0c, side * 3.6, 1.4, 6.2, 1.1); it.ball(0x33343a, side * 5, 1.5, 4, 4, 1.6, 6); }
  kit.face(head);
  for (const side of sides) {
    const wing = kit.joint(it, side * 11, 34, 0);
    wing.ball(BLACK, side * 2, -9, 0, 2.4, 11, 5);
    kit.move((time, attack, hit) => { wing.rotation.z = side * (.12 + .9 * attack + .5 * hit + .9 * kit.mood.flees); });
  }
  kit.move((time, attack) => { it.rotation.z = .06 * sin(time * 2.6); head.rotation.z = .16 * sin(time * .9); it.scale.setScalar(1 + .12 * attack); });
};
