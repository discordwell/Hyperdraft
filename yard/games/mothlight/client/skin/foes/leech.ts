// Font Leech: grown fat in a cracked font. Its belly is clear, and what light you leave at the end of a turn is what
// fills it: empty, it is dark glass; with three energy in it, it can hardly hold its head up.

import type { Build, Finish, P3 } from "./kit.ts";
import { TAU, amber, clamp, fade, gold, ink, ivory, mix, times } from "./kit.ts";

const { sin, cos, PI } = Math;
const FULL = 2;

export const leech: Build = (kit) => {
  const { body, joint } = kit;
  kit.rest = { health: 1, next0: 1 };
  const stone: Finish = ["#8494b4", 0.05, 0.8, 0.05], shade: Finish = ["#36435f", 0.05, 0.9, 0.02], slab = fade(shade, stone, -48, -6);
  const hide = fade(["#142a6c", 0.34, 0.2, 0.06], ["#4d8fd8", 0.3, 0.2, 0.1], 0, 1), glass = amber(FULL);
  // The font: eight-sided, chipped, and mended with gold by someone who cared once.
  const font = joint(body, 4, 0, 0);
  font.vessel(slab, 0, 0, 0, [[0, -48], [23, -48], [23, -44], [17, -40], [10, -36], [9, -24], [13, -20], [26, -15], [30, -10], [30, -3], [27, -1], [24, -1], [22, -4], [0, -5]], 8);
  font.vessel(gold, 0, 0, 0, [[29.6, -9.6], [31, -8.6], [31, -6.8], [29.8, -5.8]], 8);
  font.vessel(["#0d1a48", 0.5, 0.08, 0.1], 0, 0, 0, [[24.6, -3.6], [0, -3.4]], 24);
  font.crack(gold, 1, [-12, -2, 25.6], [-9, -7, 28], [-13, -11, 26], [-8, -16, 20.4], [-9.5, -20, 13]);
  font.crack(gold, 0.8, [16, -10, 24.6], [19, -14, 20.4], [15, -17.6, 17]);
  times(8, (i) => { const a = (i / 8) * TAU + PI / 8; font.star(sin(a) * 28.4, -12.4, cos(a) * 28.4, i === 7 || i === 0 ? 4.4 : 0.6, gold); });
  times(5, (i) => { const x = -17 + i * 1.8, y = -46 + (i % 2) * 3; font.vessel(ivory, x + i * 7, y, 21 - Math.abs(i - 2) * 2, [[2.6, 0], [1.9, 2.6], [1.2, 3], [0.8, 1.6]], 9); });
  // The loops it lies in, spilling over the lip.
  const ringed = (t: number, count: number) => 1 + 0.055 * sin(t * count * TAU);
  body.tube(hide, 58, 14, (t) => { const a = 0.4 + t * 5.4; return [4 + 19 * cos(a) * (1 - 0.18 * t), 0 + 9 * t, 17 * sin(a) * (1 - 0.18 * t)]; }, (t) => mix(5, 11.5, t) * ringed(t, 15), 1, (t, a) => 0.35 + 0.3 * sin(t * 15 * TAU) + 0.3 * sin(a));
  body.plume(hide.from, 1, [24, 2, 11, 5.4], [33, -3, 13, 4.6], [35, -14, 12, 3.4], [31, -23, 12, 2.4], [35, -30, 12, 0.6]);
  // The clear belly, and the neck that sways over it.
  const belly = joint(body, 7, 21, 2);
  belly.oval(glass, 0, 0, 0, 17, 15.6, 15.6, 0.3);
  belly.oval(["#dff3ff", 0.4, 0.06, 0.45], -7, 7.4, 12.2, 2.6, 4.6, 1.2, -0.7);
  belly.oval(["#dff3ff", 0.4, 0.06, 0.4], -11.6, 0.6, 10.6, 1.2, 1.7, 0.8, -0.4);
  const neck = joint(belly, 5, 9, 0);
  const bend = (t: number): P3 => [9 * sin(t * PI * 0.95) - 13 * t, 33 * t, 5 * t];
  neck.tube(hide, 34, 16, bend, (t) => mix(14, 10.4, t ** 0.7) * ringed(t, 8), 1, (t, a) => 0.42 + 0.3 * sin(t * 8 * TAU) + 0.28 * sin(a));
  times(5, (i) => { const [x, y, z] = bend(0.16 + i * 0.17); neck.oval(["#8fd8ff", 0.2, 0.2, 0.55], x - 3 - i * 0.4, y, z + 11.4 - i * 0.9, 1.5 - i * 0.13); });
  const head = joint(neck, ...bend(1));
  head.scale.setScalar(1.34);
  head.oval(hide, 0, 2, 0, 11.6, 10.4, 10.4, 0.3);
  // The mouth: a gold ring with teeth all the way round, and nothing behind it.
  const mouth = joint(head, -4, -0.6, 6);
  mouth.rotation.set(0.16, -0.5, 0);
  mouth.oval(ink, 0, 0, 1.4, 9, 9, 3.2);
  mouth.ring(gold, 0, 0, 3, 9.6, 2.3);
  mouth.oval(["#c23a4e", 0.05, 0.4, 0.15], 0, 0, 3.6, 3.6, 3.6, 1);
  times(12, (i) => { const a = (i / 12) * TAU; mouth.plume(ivory, 1, [8.6 * sin(a), 8.6 * cos(a), 4, 1.6], [6.4 * sin(a), 6.4 * cos(a), 5.4, 1.1], [4 * sin(a), 4 * cos(a), 4.6, 0]); });
  kit.gaze(head, 10.4, 6.4, 6.4, 4.6, { x: -3 });
  kit.moves(({ time, wind, strike, flares, hit, move, tell }) => {
    const held = tell("light"), full = clamp(held / 3), beat = 0.5 + 0.5 * sin(time * 2.2), gulp = move === 1 ? strike : 0;
    kit.lamps[FULL] = (held < 0.02 ? 0 : 0.3 + 0.24 * Math.min(3.4, held)) * (0.94 + 0.08 * sin(time * 4.4)) + 0.75 * flares;
    const swell = 1 + 0.03 * beat + 0.24 * full + 0.14 * gulp + 0.1 * wind;
    belly.scale.set(swell, swell * (1 - 0.04 * full), swell);
    belly.rotation.z = 0.05 * sin(time * 1.1) - 0.1 * wind;
    neck.scale.setScalar(1 / swell);
    neck.rotation.set(0.12 * full, 0, 0.13 * sin(time * 1.1 + 0.6) - 0.42 * wind + 1.0 * strike - 0.45 * hit + 0.14 * full);
    head.rotation.z = -0.1 * sin(time * 1.1 + 1.4) + 0.3 * wind - 0.35 * strike;
    mouth.scale.setScalar(1 + 0.07 * sin(time * 2.2 + 1) + 0.34 * wind + 0.2 * strike);
  });
  kit.stance = ({ time, strike, hit }) => {
    body.rotation.set(0.12, -0.24 + 0.03 * sin(time * 0.9), 0.012 * sin(time * 2.2) + 0.05 * strike - 0.09 * hit);
    body.position.set(-3 * strike, 0, 0);
  };
};
