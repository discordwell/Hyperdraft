import type { Build } from '../kit.ts';

// SCP-4743, a stand-in: a cloud of balloons, blue, orange or green by which of the three it is.
const COLOURS = [[0x3f78c9, 0x79aee8, 0x24509a], [0xe07a2c, 0xa3322a, 0xf0a63d], [0x4d9a55, 0xe3c842, 0x2f6f50]] as const;
const { sin, cos, sqrt } = Math;
export const balloons: Build = kit => {
  const colours = COLOURS[kit.who % 3]!;
  for (let k = 0; k < 30; k++) {
    const up = 1 - (k + .5) / 15, a = k * 2.4, wide = sqrt(1 - up * up);
    const one = kit.joint(kit.body, 24 * wide * cos(a), 34 + 20 * up, 14 * wide * sin(a));
    one.ball(colours[k % 3]!, 0, 0, 0, 6, 7.2, 6);
    const [x, y] = [one.position.x, one.position.y];
    kit.move((time, attack, hit) => {
      const out = 1 + .5 * hit + .4 * kit.mood.flees;
      one.position.set(x * out - 14 * attack, y * (1 + .1 * hit) + 1.6 * sin(time * 1.7 + k * .7), one.position.z);
    });
  }
};
