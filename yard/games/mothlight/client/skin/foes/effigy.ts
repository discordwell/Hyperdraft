// Effigy: a knight carved asleep on the lid of a tomb. Till something wakes it, it lies with its hands on its sword and
// only breathes. Awake it gets to its feet, and falls on you.

import type { Build, Finish } from "./kit.ts";
import { EYES, TAU, clamp, fade, gold, ink, mix, ramp, sides, times } from "./kit.ts";

const { sin, cos, abs, PI } = Math;

export const effigy: Build = (kit) => {
  const { body, joint } = kit;
  kit.wide = 1.3;
  kit.rest = { health: 1, next0: 1 };
  const marble: Finish = ["#dcd8cf", 0.06, 0.5, 0.08], shade: Finish = ["#5c6a8c", 0.06, 0.66, 0.03], mail: Finish = ["#8ea0c4", 0.4, 0.42, 0.05], cloth = fade(["#1a2c6e", 0.12, 0.5, 0.03], ["#3b6fd0", 0.14, 0.42, 0.08], 0, 1), tomb = fade(["#1c2540", 0.05, 0.8, 0.02], ["#56678f", 0.05, 0.7, 0.05], -50, -34);
  body.block(tomb, 0, -44, 0, 96, 11, 38, 2);
  body.block(["#39466a", 0.05, 0.85, 0.03], 0, -37, 0, 102, 5, 43, 1.8);
  body.block(gold, 0, -39.6, 21.6, 99, 1.3, 1, 0.3);
  times(7, (i) => { body.block(["#141b33", 0.05, 0.8, 0.02], -39 + i * 13, -45, 18.6, 8, 6.4, 1.4, 0.4); body.star(-39 + i * 13, -45, 19.6, i % 2 ? 2.4 : 3.2, gold); });
  // He turns on his heels: up from lying along the lid to standing in the middle of it.
  const heels = joint(body, 0, -34, 0), knight = joint(heels, 0, 0, 0);
  for (const side of sides) {
    knight.plume(mail, 0.9, [side * 6, 26, 0, 5.4], [side * 6.6, 13, 1, 4.6], [side * 6.4, 3, 0, 4]);
    knight.oval(marble, side * 6.6, 13.6, 3.6, 3.8, 4.2, 3);
    knight.plume(marble, 0.7, [side * 6.4, 2.6, -2, 3.8], [side * 7.4, 2.2, 6, 3.4], [side * 8.4, 1.4, 14, 0.3]);
  }
  // Mail under a surcoat, belted, a star on the breast.
  knight.skin(cloth, 48, 16, (u, v) => {
    const a = u * TAU, r = v < 0.55 ? mix(11, 12.4, sin((v / 0.55) * PI)) - 2.2 * ramp(v, 0.36, 0.55) : mix(9.6, 16, (v - 0.55) / 0.45), split = v > 0.7 ? Math.max(0, cos(a)) ** 14 * 9 * (v - 0.7) : 0;
    return [r * 1.12 * sin(a) * (1 + 0.05 * sin(a * 8) * Math.max(0, v - 0.5) * 2), 66 - 50 * v, r * 0.78 * cos(a) - split];
  }, true, (u, v) => 0.86 + 0.3 * sin(u * TAU * 8) * Math.max(0, v - 0.5) - 0.3 * v);
  knight.tube(gold, 40, 7, (t) => [-sin(t * TAU) * 11.4, 38.4 - 0.8 * cos(t * TAU), -cos(t * TAU) * 8.4], () => 1.5);
  knight.oval(mail, 0, 66, 0, 13, 5.4, 9);
  for (const side of sides) {
    knight.oval(marble, side * 13.4, 63.6, 0, 7, 6.2, 7);
    knight.ring(gold, side * 13.4, 60.4, 0, 6.4, 0.9, true, side * 0.3);
  }
  knight.star(0, 53, 9.6, 8, gold);
  // The face the mason gave him, in a mail hood, with a gold circlet.
  const head = joint(knight, 0, 71, 0);
  head.oval(mail, 0, 7, -1, 12.6, 13.6, 12);
  head.vessel(mail, 0, -5, 0, [[14.6, -3], [13.4, 1], [10.4, 5]], 28);
  head.oval(marble, 0, 5.4, 4, 9.4, 11, 9);
  head.oval(shade, 0, 7.8, 11.4, 8.6, 3.4, 2.4);
  head.plume(marble, 0.9, [0, 10, 12.4, 1.2], [0, 5, 14.4, 1.7], [0, 2.6, 13.6, 1.4]);
  head.plume(marble, 0.7, [-7.4, 10.6, 10.4, 0.6], [-3.6, 11.6, 13, 1.3], [0, 10.6, 13.6, 0.9], [3.6, 11.6, 13, 1.3], [7.4, 10.6, 10.4, 0.6]);
  head.plume(shade, 0.6, [-3.4, -1, 12.6, 0.2], [0, -0.4, 13.4, 0.8], [3.4, -1, 12.6, 0.2]);
  for (const side of sides) head.plume(["#c3beb4", 0.06, 0.55, 0.06], 0.6, [0, 1.2, 13.4, 0.8], [side * 4, -1, 12.4, 1.3], [side * 7.4, -5.4, 9.4, 0.2]);
  head.tube(gold, 44, 7, (t) => [-sin(t * TAU) * 12.8, 14.6, -1 - cos(t * TAU) * 12.6], () => 1.5);
  times(7, (i) => { const a = (i - 3) * 0.42; head.plume(gold, 0.7, [sin(a) * 12.8, 15, -1 + cos(a) * 12.6, 1.7], [sin(a) * 13.2, 19.4 + (i === 3 ? 3 : 0), -1 + cos(a) * 13, 0]); });
  head.oval(["#7fe6ff", 0.1, 0.2, 0.8], 0, 15, 12.4, 2, 2.4, 1.2);
  const eyes = joint(head, 0, 7.6, 13);
  for (const side of sides) {
    eyes.oval(kit.light, side * 4.3, 0, 0, 3.2, 2.5, 1.2);
    eyes.oval(ink, side * 4.3 - 0.8, 0, 1, 0.7, 1.8, 0.5);
  }
  const lids = joint(head, 0, 8, 12.4);
  for (const side of sides) {
    lids.oval(marble, side * 4.3, 0, 0, 3.6, 2.6, 2.2);
    lids.plume(ink, 0.7, [side * 1.4, -1, 2, 0.2], [side * 4.4, -2, 2.4, 0.6], [side * 7.4, -0.6, 1.2, 0.2]);
  }
  // The sword he was given to hold, and the hands folded over it.
  const sword = joint(knight, 0, 46, 11);
  sword.plume(mail, 0.35, [0, 0, 0, 2.6], [0, -20, 1, 2.4], [0, -36, 1, 0.1]);
  sword.block(gold, 0, 1, 0, 17, 2.4, 2.6, 0.6);
  sword.plume(["#26345f", 0.1, 0.5, 0.03], 1, [0, 1, 0, 1.4], [0, 10, 0, 1.4]);
  sword.oval(gold, 0, 11.6, 0, 2.6);
  const arms = sides.map((side) => {
    const arm = joint(knight, side * 14, 62, 0), fore = joint(arm, side * 3, -14, 1);
    arm.plume(mail, 1, [0, 0, 0, 5.4], [side * 2.4, -7, 0, 4.4], [side * 3, -14, 1, 4]);
    fore.plume(marble, 1, [0, 1, 0, 4.4], [0, -7, 0, 3.8], [0, -13, 0, 3]);
    fore.ring(gold, 0, -3, 0, 4, 0.8, true);
    fore.oval(marble, 0, -15.6, 0, 3.4, 3.8, 3);
    times(4, (i) => fore.plume(marble, 1, [(i - 1.5) * 1.7, -17.6, 0.6, 1.2], [(i - 1.5) * 2, -21, 1.6, 1], [(i - 1.5) * 2.2, -23.4, 3, 0.4]));
    return { arm, fore, side };
  });
  knight.crack(gold, 0.8, [9, 60, 8], [6.6, 55, 9.6], [9.4, 51, 8.2], [7.4, 46, 8.4]);
  head.crack(gold, 0.7, [7.4, 13, 9.6], [5.4, 9.8, 12.6], [7.6, 5, 10.8]);
  kit.moves(({ time, wind, strike, hit, move, tell }) => {
    // Sleep lets go of him all at once; he rises like a drawbridge.
    const sleep = clamp(tell("asleep")), up = 1 - ramp(sleep, 0.06, 0.94), lies = 1 - up, breath = sin(time * 1.1), topple = move === 0 || move < 0 ? strike : 0, grope = move === 1 ? strike : 0;
    heels.position.set(mix(-43, 0, up) - 8 * topple, mix(-26, -34, up) + 1.5 * sin(up * PI), mix(4, 0, up));
    heels.rotation.z = -PI / 2 * lies - 0.13 * wind * up + 1.02 * topple + 0.02 * sin(time * 1.3) * up - 0.17 * hit * up;
    knight.rotation.y = -0.86 * lies;
    knight.scale.set(1 + 0.014 * breath * lies, 1, 1 + 0.05 * breath * lies);
    head.rotation.set(0.12 * up * (1 - topple) + 0.2 * hit, 0.12 * sin(time * 0.6) * up, 0.05 * sin(time * 1.3 + 1) * up);
    lids.scale.y = mix(0.08, 1, Math.max(lies, hit * 1.2, tell("fallen")));
    lids.position.y = mix(10.8, 8, Math.max(lies, hit * 1.2, tell("fallen")));
    eyes.visible = lies < 0.6;
    kit.lamps[EYES]! *= up;
    sword.rotation.set(0, 0, 0.1 * up * sin(time * 1.3));
    for (const { arm, fore, side } of arms) {
      const near = side < 0 ? 1 : 0.72, reach = up * (0.42 + 0.1 * sin(time * 1.3 + side)) + 0.35 * wind + 0.5 * grope;
      arm.rotation.set(-1.25 * reach * near - 0.12, 0, mix(side * 0.12, -0.75, up * near * 0.8) - 0.35 * grope * near);
      fore.rotation.set(mix(-0.75, -0.3 - 0.25 * sin(time * 1.7 + side * 2) * up, up), 0, side * mix(-1.42, -0.16, up));
    }
  });
  kit.stance = ({ time, strike, hit, tell }) => {
    const up = 1 - clamp(tell("asleep"));
    body.rotation.set(0.14 * (1 - up) + 0.04, -0.27, -0.03 * hit * abs(sin(time * 30)));
    body.position.set(-4 * strike * up, 0, 0);
  };
};
