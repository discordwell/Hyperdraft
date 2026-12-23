// Gargoyle: off a roof that is under the sea now. Hewn, not turned: flat faces, gold in its old breaks. It does not stir,
// and then the whole of it grinds round at once. A small hit knocks dust out of it and nothing more.

import type { Build, Finish } from "./kit.ts";
import { TAU, clamp, dice, fade, gold, ink, ivory, ramp, sides, times } from "./kit.ts";

const { sin, cos, max } = Math;
/** Seconds from one turn of its head to the next. */
const WAIT = 5.2;

export const gargoyle: Build = (kit) => {
  const { body, joint } = kit;
  kit.tough = 0.3;
  kit.rest = { health: 1, next0: 1, hide: 4 };
  const stone: Finish = ["#7489ad", 0.06, 0.78, 0.05], shade: Finish = ["#2b3650", 0.05, 0.9, 0.02], pale: Finish = ["#a9bad2", 0.06, 0.74, 0.06], rock = fade(shade, stone, -44, 6);
  const eyes: Finish = ["#dff4ff", 0.05, 0.2, 1.1, 1];
  // What it grips: the corner of the roof it came with.
  body.block(fade(shade, stone, -50, -34), 2, -43, 0, 74, 12, 40, 2.4);
  body.block(shade, 2, -35.4, 0, 80, 5, 45, 1.6);
  body.block(stone, 2, -36, 22.6, 80, 2.4, 1.6, 0.4);
  body.crack(gold, 1, [-20, -33.4, 21], [-16, -38, 22.6], [-21, -42, 20.6], [-17, -48, 20.6]);
  const beast = joint(body, 2, -33, 0);
  // Haunches, back and shoulders.
  for (const side of sides) {
    beast.rock(rock, 12 + side * 2, 11, side * 13, 16, 14, 11, 7 + side, 0.12, 2);
    beast.rock(rock, 2, 3.4, side * 16, 13, 5, 7, 11 + side, 0.14, 1);
    times(3, (i) => beast.plume(pale, 1, [-8, 3, side * (12 + i * 4), 2.8], [-13, 1.6, side * (12 + i * 4), 2], [-15.6, -2.4, side * (12 + i * 4), 0]));
  }
  beast.rock(rock, 6, 23, 0, 21, 17, 18, 3, 0.1, 2, 0.5);
  beast.rock(fade(shade, stone, 14, 44), -7, 33, 0, 17.5, 15, 19, 5, 0.1, 2, 0.2);
  times(5, (i) => beast.rock(pale, 21 - i * 6.2, 32 + i * 4.2 - (i > 3 ? 1 : 0), 0, 3, 5.6, 2.6, 20 + i, 0.2, 1, -0.6));
  // Arms like piers, set down in front of it.
  const arms = sides.map((side) => {
    const arm = joint(beast, -12, 32, side * 15);
    arm.rock(rock, -1, -8, side * 1, 8.6, 13, 8, 31 + side, 0.12, 2, 0.12);
    arm.rock(fade(shade, stone, -34, -10), -4.6, -21, side * 1, 7.2, 12, 7, 35 + side, 0.12, 2, -0.08);
    times(4, (i) => arm.plume(pale, 1, [-6, -29, side * 1 + (i - 1.5) * 4, 3.2], [-13, -30.4, side * 1 + (i - 1.5) * 4.4, 2.4], [-16, -35, side * 1 + (i - 1.5) * 4.4, 0]));
    arm.crack(gold, 0.9, [-6, -4, side * 1 + 8], [-2.6, -9, side * 1 + 8.8], [-6.4, -13, side * 1 + 7.8], [-3, -18, side * 1 + 7.2]);
    return arm;
  });
  // Folded stone wings: ribs, and slabs hung between.
  const wings = sides.map((side) => {
    const wing = joint(beast, 6, 40, side * 11);
    const tips = [[17, 40], [31, 27], [36, 9], [31, -9]] as const;
    tips.forEach(([x, y], i) => {
      wing.plume(pale, 1, [0, 0, 0, 3.4 - i * 0.3], [x * 0.5 - 2, y * 0.62 + 3, side * 3, 2.4], [x, y, side * 7, 0.2]);
      const next = tips[i + 1];
      if (next !== undefined) wing.skin(fade(shade, stone, -10, 34), 4, 4, (u, v) => {
        const k = side === 1 ? u : 1 - u, far = v * (1 - 0.2 * sin(k * 3.14));
        return [(x + (next[0] - x) * k) * far, (y + (next[1] - y) * k) * far + 2 * (1 - v), side * 7 * far];
      });
    });
    wing.oval(gold, 0, 0, side * 1, 3.4);
    return wing;
  });
  // The head: more brow than face.
  const head = joint(beast, -21, 41, 0);
  head.rock(fade(shade, stone, -12, 6), -1, 0, 0, 14.6, 12.6, 14, 41, 0.08, 2);
  head.rock(pale, -7.6, 6.4, 0, 9.6, 4.4, 14.6, 43, 0.14, 1, 0.24);
  head.rock(stone, -12, -3.6, 0, 7.6, 5, 9, 45, 0.12, 1, 0.1);
  head.oval(ink, -17.6, -1.6, 2.6, 1.6, 1.3, 1.3);
  head.oval(ink, -17.6, -1.6, -2.6, 1.6, 1.3, 1.3);
  const jaw = joint(head, -4, -8, 0);
  jaw.rock(shade, -6, -2, 0, 9.6, 3.8, 9.6, 47, 0.12, 1, 0.06);
  for (const side of sides) {
    jaw.plume(ivory, 1, [-12.6, -1, side * 6, 2], [-14, 3, side * 6.6, 1.5], [-14, 7.6, side * 6.6, 0]);
    head.oval(ink, -10, 1.6, side * 8.6, 5.4, 3.7, 4.4);
    head.oval(eyes, -13.4, 1.5, side * 9.6, 3.2, 2.3, 3.2, 0.24);
    head.oval(ink, -16, 1.5, side * 10.4, 0.8, 1.9, 0.9);
    head.plume(pale, 1, [2, 8, side * 9, 4], [9, 15, side * 13, 3], [5, 25, side * 15, 0]);
    head.plume(rock, 0.4, [4, 1, side * 11, 4], [11, 4, side * 18, 4], [16, 9, side * 22, 0]);
  }
  // Half-face to you, so both eyes are seen.
  head.rotation.y = 0.5;
  head.crack(gold, 0.9, [-3, 11, 9], [-5, 7, 13], [-1, 3, 14.4], [-4, -2, 13.6]);
  const limpet = (part: typeof body, x: number, y: number, z: number, s: number, turn = 0) => {
    part.vessel(ivory, x, y, z, [[2.8 * s, 0], [2.1 * s, 2.6 * s], [1.3 * s, 3.1 * s], [0.9 * s, 1.8 * s], [0, 1.6 * s]], 9);
    part.oval(ink, x + turn, y + 2.4 * s, z, 0.9 * s, 0.5 * s, 0.9 * s);
  };
  limpet(beast, 14, 38, 8, 1.1); limpet(beast, 19, 33.6, 10, 0.8); limpet(beast, 9, 41, 11, 0.7);
  limpet(body, 28, -33, 16, 1.2); limpet(body, 33, -33, 11, 0.8); limpet(body, 23, -33, 19, 0.7);
  // The dust a hit knocks out of it.
  const roll = dice(97), chips = Array.from({ length: 6 }, () => {
    const chip = joint(beast, 0, 0, 0), a = roll() * TAU, from = [-6 + 22 * cos(a), 26 + 17 * sin(a)] as const;
    times(2, (k) => chip.rock(k === 0 ? pale : stone, 3 * k, 2 * k, 0, 1.5 + roll() * 1.7, 1.3 + roll() * 1.3, 1.5, 60 + k, 0.3, 0));
    return { chip, from, way: [cos(a) * (0.6 + roll()), 0.5 + sin(a) * 0.5 + roll() * 0.5] as const };
  });
  kit.moves(({ time, wind, strike, hit, move, tell }) => {
    // All at once, and with a shudder while it lasts.
    const turn = Math.floor(time / WAIT), into = (time % WAIT) / WAIT, going = ramp(into, 0, 0.07), way = turn % 2 === 0 ? 1 : -1, grind = into < 0.08 ? 1 : 0;
    const look = way * (2 * going - 1), shudder = max(grind, wind) * sin(time * 61);
    beast.rotation.set(0, 0.13 * look + 0.008 * shudder, -0.14 * wind + 0.3 * strike);
    beast.position.set(2 - 9 * strike, -33 + 5 * wind + 0.25 * shudder, 0);
    head.rotation.set(0, 0.5 + 0.2 * look, 0.1 * strike - 0.08 * hit);
    jaw.rotation.z = 0.06 + 0.4 * strike + 0.12 * wind;
    arms.forEach((arm, i) => { arm.rotation.z = i === 1 ? -1.25 * wind + 0.6 * strike : -0.3 * wind + 0.3 * strike; });
    const perch = clamp(tell("next1") * 0.7 + (move === 1 ? strike : 0));
    wings.forEach((wing, i) => { const side = i === 0 ? -1 : 1; wing.rotation.set(side * (0.28 * wind + 0.14 * strike), side * (0.1 + 0.42 * perch), 0.18 * wind - 0.12 * strike + 0.5 * perch); });
    const out = 1 - clamp(hit / 0.7);
    for (const { chip, from, way: [x, y] } of chips) {
      chip.visible = hit > 0.02;
      chip.position.set(from[0] + x * 26 * out, from[1] + y * 26 * out - 22 * out * out, 16 + 6 * out);
      chip.rotation.z = 5 * out * x;
      chip.scale.setScalar(1 - 0.6 * out);
    }
  });
  kit.stance = ({ strike, hit, time }) => {
    body.rotation.set(0.1, -0.2, 0.03 * strike - 0.02 * hit * sin(time * 50));
    body.position.set(0, 0, 0);
  };
};
