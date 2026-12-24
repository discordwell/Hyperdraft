// Beadle: the church's own officer, heron above and crab below. It stands and counts what you play on the five beads of its
// staff; the fifth comes down on you.

import type { Build, Finish } from "./kit.ts";
import { TAU, amber, bone, clamp, deep, fade, gold, ink, ivory, mix, ramp, sides, times } from "./kit.ts";

const { sin, cos, abs, max, PI } = Math;
const BEADS = 2;

export const beadle: Build = (kit) => {
  const { body, joint } = kit;
  kit.wide = 1;
  kit.rest = { health: 1, next0: 1, counts: 5 };
  const serge = fade(["#142258", 0.14, 0.6, 0.03], ["#2f62c0", 0.16, 0.42, 0.08], 0, 1), shell: Finish = ["#3a93d0", 0.3, 0.28, 0.08], shin: Finish = ["#d8a64e", 0.5, 0.36, 0.1];
  // Two wading legs, hocks turned back, on feet like a crab's.
  for (const side of sides) {
    const x = side * 6.5 + 3;
    body.plume(shin, 1, [x, -10, 0, 3], [x + 5.5, -27, -3, 1.9], [x + 0.5, -46, 0, 1.6]);
    body.oval(gold, x + 5.4, -27, -3, 2.7);
    times(3, (i) => body.plume(shell, 0.8, [x, -45.4, 0, 2.4], [x + (i - 1) * 6 - 2, -45, 5 + (i === 1 ? 4 : 0), 2], [x + (i - 1) * 9 - 3, -48, 8 + (i === 1 ? 5 : 0), 0]));
  }
  // A frock coat, tight above and tailed behind.
  const coat = joint(body, 3, -10, 0);
  coat.skin(serge, 48, 18, (u, v) => {
    const a = u * TAU, r = v < 0.62 ? mix(8.6, 12.4, sin((v / 0.62) * PI * 0.62)) : mix(11.6, 17.4, (v - 0.62) / 0.38), slit = v > 0.62 ? max(0, cos(a)) ** 10 * 10 * (v - 0.62) : 0;
    return [r * sin(a) * (1 + 0.05 * sin(a * 7) * v), 38 - 47 * v + (v > 0.62 ? 6 * max(0, cos(a)) * ((v - 0.62) / 0.38) : 0), r * 0.8 * cos(a) - slit];
  }, true, (u, v) => 0.78 + 0.25 * sin(u * TAU * 7) * v - 0.25 * v);
  for (const side of sides) {
    coat.plume(serge.from, 0.3, [side * 6, 0, -8, 6], [side * 9 + 5, -14, -13, 6], [side * 10 + 12, -28, -15, 0]);
    coat.plume(gold, 0.5, [side * 1.8, 37, 6.6, 0.7], [side * 6.4, 24, 10.6, 1.1], [side * 4, 9, 10.6, 1], [side * 9.4, -5, 12.4, 0.8]);
    coat.oval(gold, side * 11.5, 35, 0, 4.6, 2, 4.4, -side * 0.3);
    times(5, (i) => coat.plume(gold, 1, [side * (8.6 + i * 1.6), 34 - i * 0.5, 3.4 - abs(i - 2), 0.8], [side * (9.4 + i * 1.7), 28.6 - i * 0.4, 4 - abs(i - 2), 0.9]));
  }
  times(4, (i) => coat.oval(gold, -0.4, 31 - i * 6.6, 9.4 + 1.5 * sin(i * 0.8), 1.7, 1.7, 1.1));
  coat.vessel(ivory, 0, 0, 0, [[6.8, 35], [8.4, 37], [7.4, 40.6], [6, 41]], 18);
  times(3, (i) => coat.plume(ivory, 0.4, [-0.4, 37, 7, 2], [-0.4 + (i - 1) * 2.4, 31, 10, 2.4], [-0.4 + (i - 1) * 3.4, 25.6, 11, 0.4]));
  // Neck and head: a bare bone face behind a great deal of beak, under a cocked hat.
  const neck = joint(coat, 0, 38, 0);
  neck.plume(bone, 1, [0, -2, 0, 4.8], [3.4, 6, 0, 3.6], [1.4, 14, 0, 3.7], [-3, 20, 0, 5]);
  times(4, (i) => neck.ring(["#b9a98e", 0.05, 0.6, 0.04], 2.6 - 0.2 * i + (i === 0 ? -0.6 : 0), 3 + i * 3.5, 0, 3.7, 0.5, true));
  const head = joint(neck, -4, 24, 0);
  head.oval(bone, 0, 0, 0, 9.4, 8.4, 8);
  head.plume(fade(["#8f7a54", 0.1, 0.4, 0.04], bone, -46, -18, "x"), 0.72, [-3, -1, 0, 7], [-15, -2.6, 0, 4], [-30, -7, 0, 2.2], [-45, -13.6, 0, 0.2]);
  const bill = joint(head, -7, -5, 0);
  bill.plume(bone, 0.7, [0, 0, 0, 3.6], [-12, -2.4, 0, 2.2], [-31, -7.6, 0, 0.2]);
  for (const side of sides) head.oval(ink, -4.6, 0.6, side * 5.8, 5, 4.6, 3.6);
  const eye = joint(head, -5, 0.8, 8.6);
  eye.oval(kit.light, 0, 0, 0, 3.5, 3.2, 1.6);
  eye.oval(ink, -0.8, 0, 1.4, 0.8, 2.3, 0.6);
  head.plume(gold, 0.7, [-12, 2.4, 6, 0.2], [-6, 4.8, 9.2, 1.1], [2, 6.6, 7.4, 0.2]);
  const hat = joint(head, 1.6, 6.4, 0);
  hat.rotation.z = -0.1;
  hat.vessel(deep, 0, 0, 0, [[0, -2], [9.6, -1], [9.4, 4], [6.6, 8], [0, 9]], 24);
  // The brim is turned up fore and aft.
  for (const side of sides) {
    hat.skin(serge.from, 24, 6, (u, v) => { const x = (u * 2 - 1) * 24, s = side; return [s * x, -2.4 + (v * 15) * (1 - (x / 25) ** 2) ** 0.6 + 2.4 * (x / 24) ** 2, s * (9.4 * (1 - (x / 25) ** 2) + 2.4 * v)]; }, false);
    hat.tube(gold, 28, 6, (t) => { const x = (t * 2 - 1) * 24; return [x, -2.4 + 15 * (1 - (x / 25) ** 2) ** 0.6 + 2.4 * (x / 24) ** 2, side * (9.4 * (1 - (x / 25) ** 2) + 2.8)]; }, () => 1);
  }
  hat.star(-1, 5.4, 13.6, 6);
  // The staff, its little bell, and five beads to count on: glass, till a card is played.
  const arm = joint(coat, -9, 32, 5), staff = joint(arm, -15, -8, 8);
  arm.plume(serge.to, 0.95, [1, 1, 0, 5.4], [-6, -7, 3, 4.6], [-10, -11, 6, 4.8]);
  arm.ring(gold, -9.6, -10.6, 5.8, 4.5, 1, false, 0.7);
  staff.plume(["#5a3a2c", 0.2, 0.5, 0.03], 1, [0, -48, 0, 1.7], [0, 0, 0, 1.9], [0, 38, 0, 1.7]);
  staff.vessel(gold, 0, -50, 0, [[0, -1], [2.8, 0], [2.6, 5], [1.8, 6]], 14);
  staff.plume(shell, 0.8, [6, -4, -1, 5], [1, -4.6, 2.4, 6], [-4.6, -1.6, 2.6, 4.6], [-5, 5, 2, 0]);
  staff.plume(shell, 0.8, [1, -8, 3, 4], [-5, -8.6, 4, 3], [-7.4, -3, 3.4, 0]);
  times(5, (i) => {
    const y = 5.4 + i * 7.4;
    staff.oval(amber(BEADS + i), 0, y, 0.6, 4, 3.6, 3.8);
    staff.ring(gold, 0, y - 3.7, 0.4, 2.2, 0.8, true);
  });
  staff.vessel(gold, 0, 38.6, 0, [[2.4, 0], [3, 1.6], [1.4, 3.4], [1, 5]], 14);
  staff.plume(gold, 1, [0, 43, 0, 1.1], [-3, 48, 0, 1.1], [-8, 48, 0, 1], [-10, 44, 0, 0.9]);
  const bell = joint(staff, -10, 43.4, 0);
  kit.chime(bell, 0, -5.4, 0, 5);
  // The other hand is in the small of its back.
  coat.plume(serge.from, 0.95, [9, 33, -2, 5], [16, 23, -5, 4.6], [10, 15, -9, 4]);
  kit.moves(({ time, wind, strike, hit, move, tell }) => {
    const left = tell("counts") || 5, told = 5 - left, struck = move < 0 ? strike : 0;
    times(5, (i) => {
      const on = ramp(told, i + 0.1, i + 0.9), warn = i === 4 ? clamp(told - 3) * (0.35 + 0.3 * sin(time * 9)) : 0;
      kit.lamps[BEADS + i] = (on * (0.95 + 0.08 * sin(time * 4 + i)) + warn + 0.9 * struck) * (1 - tell("fallen"));
    });
    // It stands quite still, and taps.
    const beat = (time * 0.62) % 1, tap = ramp(beat, 0, 0.16) * (1 - ramp(beat, 0.2, 0.25)), rap = move === 1 || move < 0 ? 1 : 0, tut = move === 0 ? wind + strike : 0;
    arm.rotation.z = 0.045 * tap - 0.62 * wind * rap + 1.0 * strike * rap - 0.12 * hit;
    arm.rotation.x = -0.3 * wind * rap;
    arm.position.y = 32 + 2.2 * tap;
    staff.rotation.z = -arm.rotation.z * 0.35 + 0.52 * strike * rap;
    bell.rotation.z = 0.7 * sin(time * 3.9) * (0.25 + clamp(1.4 - beat * 2)) + 0.9 * strike;
    neck.rotation.z = 0.02 * sin(time * 0.9) - 0.16 * wind + 0.4 * strike * (move === 0 ? 1 : 0.6) - 0.3 * hit;
    head.rotation.z = -0.5 * neck.rotation.z + 0.06 * tap;
    head.rotation.y = 0.24 * sin(time * 26) * (move === 0 ? strike : 0) + 0.1 * tut;
    bill.rotation.z = 0.06 + 0.32 * max(tut, strike * 0.5) * (0.6 + 0.4 * sin(time * 30));
    eye.scale.y = max(0.06, (1 - 0.92 * max(0, sin(time * 1.3)) ** 180) * (1 - 0.9 * hit) * (1 - 0.9 * tell("fallen")));
  });
  kit.stance = ({ time, wind, strike, hit }) => {
    body.rotation.set(0.04, -0.34, 0.008 * sin(time * 1.1) - 0.07 * wind + 0.14 * strike - 0.15 * hit);
    body.position.set(-4 * strike, 0, 0);
  };
};
