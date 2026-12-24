import type { Build } from '../kit.ts';

// SCP-6409, a stand-in: the ball, and a pin of its own beside it as a second figure (`pin`), one of four.
const BLACK = 0x14161c, LINE = 0x2f7fe0, HOLE = 0x05060a, WHITE = 0xf2efe4, RED = 0xc4312e;
const { sin, PI } = Math;
export const king: Build = kit => {
  const ball = kit.joint(kit.body, 0, 20, 0);
  ball.ball(BLACK, 0, 0, 0, 20);
  for (const pitch of [.4, 1.3, 2.2]) ball.ring(LINE, 0, 0, 0, 19.6, .7, pitch);
  for (const [x, y] of [[-3, 9], [4, 9], [0, 3]] as const) ball.ball(HOLE, x, y, 17, 2, 2, 2);
  kit.move((time, attack, hit) => { ball.rotation.z = .1 * sin(time * 1.4) + 2 * PI * (attack + kit.mood.flees) + hit; });
};
export const pin: Build = kit => {
  const one = kit.joint(kit.body);
  one.ball(WHITE, 0, 13, 0, 7, 13, 7); one.cord(WHITE, 3.4, [0, 22, 0], [0, 34, 0]); one.ball(WHITE, 0, 37, 0, 4.6, 5.4, 4.6); one.ring(RED, 0, 29, 0, 3.6, .8, PI / 2);
  if (kit.who === 1) one.ring(0xb9b2a0, 0, 14, 0, 7, 1.4, PI / 2);
  kit.move((time, attack, hit) => { one.rotation.z = .4 * attack + .35 * hit * sin(time * 24); one.position.y = 9 * attack; });
};
