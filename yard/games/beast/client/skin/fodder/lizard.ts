import type { Build } from '../kit.ts';
import { sides } from '../kit.ts';

// SCP-1779, a stand-in: a long low lizard with a ruff, small, middle or large by which of the three it is.
const COPPER = 0x5f8f79, BELLY = 0xb7a26a, RUFF = 0xe08a3c, EYE = 0x101010;
const { sin } = Math;
export const lizard: Build = kit => {
  const long = [1, .82, .66][kit.who % 3]!;
  const trunk = kit.joint(kit.body, 0, 10 * long, 0);
  trunk.ball(COPPER, 0, 0, 0, 22 * long, 7 * long, 9 * long); trunk.ball(BELLY, 0, -3 * long, 0, 17 * long, 5 * long, 7 * long);
  const head = kit.joint(trunk, -24 * long, 4 * long, 2);
  head.ball(COPPER, -5 * long, 0, 0, 10 * long, 5.4 * long, 6 * long); head.ring(RUFF, 5 * long, 0, 0, 7 * long, 2.4 * long, 0);
  for (const side of sides) head.ball(EYE, -8 * long, 3.6 * long, side * 4 * long, 1.3 * long);
  const tail = kit.joint(trunk, 18 * long, 0, 0);
  tail.cord(COPPER, 3.4 * long, [0, 0, 0], [18 * long, -4 * long, 4], [38 * long, -7 * long, 0]);
  for (const x of [-14, 13]) for (const side of sides) trunk.cord(COPPER, 2.4 * long, [x * long, -2 * long, side * 6 * long], [(x - 3) * long, -10 * long, side * 10 * long]);
  kit.move((time, attack, hit) => { head.position.x = -24 * long - 12 * attack; head.rotation.z = .12 * sin(time * 1.3) + .4 * hit; tail.rotation.y = .3 * sin(time * 1.1); });
};
