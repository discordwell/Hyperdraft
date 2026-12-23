// Bollard: a mooring post come alive. While the first card is still to be aimed it stands in the way with its rope arms
// flung wide; once it has taken it, the arms hang.

import type { Build, Finish } from "./kit.ts";
import { TAU, bronze, fade, gold, ink, ivory, mix, sides, times } from "./kit.ts";

const { sin, cos, abs } = Math;

export const bollard: Build = (kit) => {
  const { body, joint } = kit;
  kit.rest = { health: 1, next0: 1, guard: 1 };
  const rust: Finish = ["#94180a", 0.3, 0.36, 0.08], paint: Finish = ["#e02c0c", 0.2, 0.34, 0.16], post = fade(rust, paint, -42, 10), rope = fade(["#0f5358", 0.1, 0.6, 0.02], ["#86dccb", 0.1, 0.45, 0.12], 0, 1);
  // A flared iron foot with its bolts, a waist, and a cap wide enough to throw a hawser over.
  body.vessel(post, 0, 0, 0, [[0, -46], [38, -46], [40, -44], [40, -40], [37, -38], [30, -36], [25, -31], [22, -22], [21, -8], [22, 4], [24, 8], [0, 8]]);
  body.vessel(gold, 0, 0, 0, [[40.4, -45], [41.4, -43], [40.4, -41]]);
  body.vessel(gold, 0, 0, 0, [[25, -31], [27.6, -30.5], [27.4, -27.5], [23.6, -27]]);
  times(9, (i) => {
    const a = (i / 9) * TAU + 0.2;
    body.vessel(bronze, sin(a) * 34, -37, cos(a) * 34, [[3.6, -2], [3.6, 1.4], [2.6, 2.6], [0, 3]], 6);
  });
  // The face looks out of the shade between the post and its cap.
  body.vessel(ink, 0, 0, 0, [[23, 3], [26, 7], [27, 14], [27, 22], [25, 26]]);
  const cap = joint(body, 0, 25, 0);
  cap.vessel(fade(rust, paint, -6, 12), 0, 0, 0, [[0, -4], [27, -4], [35, -1], [38, 5], [37, 11], [31, 17], [19, 21.5], [0, 23]]);
  cap.vessel(gold, 0, 0, 0, [[35.4, -1.4], [38.6, 1.4], [39.6, 5], [38.4, 8.4]]);
  cap.vessel(gold, 0, 0, 0, [[13, 22], [12.4, 24.6], [9, 25.6], [0, 26]], 24);
  cap.star(0, 8, 38.6, 9);
  for (const side of sides) for (const k of [0.62, 1.05]) cap.oval(ivory, side * sin(k) * 37.5, 11, cos(k) * 37.5, 1.5);
  const eyes = kit.gaze(body, 13, 27, 11, 8.4);
  body.plume(gold, 0.6, [-7, 3.6, 27.6, 0.3], [0, 5, 28.6, 1], [7, 3.6, 27.6, 0.3]);
  // The rope is wound three times round, and its two ends are its arms.
  times(3, (i) => body.rope(rope, (t) => [-sin(t * TAU) * 26.5, -19 + i * 7.4 + 0.7 * sin(t * TAU * 2), -cos(t * TAU) * 26.5], 4.5, 160, 72));
  for (const side of sides) {
    const arm = joint(body, side * 23, -8, 7), hand = joint(arm, side * 33, 6, 6);
    arm.rope(rope, (t) => [side * t * 33, 9 * sin(t * 3.1) * (1 - t) + 6 * t, 6 * t + 5 * sin(t * 3.1)], 4.8, 42, 26);
    // A monkey's fist at the end of each: rope tied round and round itself.
    hand.oval(["#0f5358", 0.1, 0.6, 0.02], side * 7, 2, 0, 8.4);
    for (const k of [-5.4, 0, 5.4]) {
      const r = Math.sqrt(100 - k * k);
      hand.rope(rope, (t) => [side * 7 + r * sin(t * TAU), 2 + k, r * cos(t * TAU)], 2.9, 56, 36);
    }
    hand.rope(rope, (t) => [side * 7 + 2 * sin(t * TAU), 2 + 10.6 * cos(t * TAU), 10.6 * sin(t * TAU)], 2.9, 66, 40);
    hand.plume(gold, 1, [side * 14, 2, 0, 2.4], [side * 19, 3, 0, 1.2], [side * 21, 7, 0, 0]);
    kit.moves(({ time, wind, strike, hit, move, tell }) => {
      const up = tell("guard") * (1 - 0.7 * hit), bar = move === 1 ? wind + strike : 0;
      arm.rotation.z = side * (mix(-1.08, 0.3, up) + 0.07 * sin(time * 1.7 + side) + 0.5 * strike - 0.5 * hit);
      arm.rotation.y = side * (mix(0.1, -0.15, up) - 1.1 * bar - (move === 1 ? 0 : 0.7 * strike));
      hand.rotation.z = side * (0.5 * up + 0.14 * sin(time * 2.1 + side));
      arm.scale.setScalar(1 + 0.12 * up);
    });
  }
  kit.moves(({ time, tell }) => {
    eyes.position.x = -1.5 * abs(sin(time * 0.7));
    cap.position.y = 25 + 1.2 * tell("guard") + 0.5 * sin(time * 1.7);
    cap.rotation.z = 0.05 * sin(time * 1.3);
  });
  // It shuffles from foot to foot, and leans its whole weight into a blow.
  kit.stance = ({ time, wind, strike, hit }) => {
    body.rotation.set(0.06 - 0.1 * strike, -0.3 + 0.04 * sin(time * 1.1), 0.05 * sin(time * 1.3) - 0.2 * wind + 0.42 * strike - 0.24 * hit);
    body.position.set(4 * sin(time * 1.3) - 5 * strike, 1.6 * abs(cos(time * 1.3)), 0);
  };
};
