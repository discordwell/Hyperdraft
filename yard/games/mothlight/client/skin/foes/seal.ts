// Harbour Seal: heavy, slow and official. Before it drops on you it rears to its whole height; hurt enough, it curls up
// over its own collar and lets the moment go.

import type { Build, Finish } from "./kit.ts";
import { TAU, clamp, fade, gold, ink, ivory, mix, red, sides, silver, times } from "./kit.ts";

const { sin, cos, abs, PI } = Math;

export const seal: Build = (kit) => {
  const { body, joint } = kit;
  kit.wide = 1.3;
  kit.rest = { health: 1, next0: 1 };
  const wet: Finish = ["#2f7f86", 0.36, 0.22, 0.07], shade: Finish = ["#0d3444", 0.34, 0.3, 0.04], pale: Finish = ["#8fd0c5", 0.16, 0.34, 0.1];
  const coat = fade(shade, wet, -46, 6), cloth: Finish = ["#152a4a", 0.12, 0.5, 0.05];
  // The haunches lie along the water and end in a pair of tail flippers.
  const hips = joint(body, 14, -22, -4);
  hips.plume(coat, 0.92, [-20, -2, 4, 21], [0, -3, 0, 23.5], [20, -9, -4, 16], [38, -14, -6, 8], [48, -13, -6, 5]);
  const tail = joint(hips, 48, -13, -6);
  for (const side of sides) tail.plume(fade(wet, shade, 0, 26, "x"), 0.34, [-4, 0, 0, 4.6], [8, 5 + side * 4, side * 4, 6.4], [19, 11 + side * 8, side * 7, 5], [27, 17 + side * 9, side * 8, 0]);
  times(5, (i) => hips.oval(shade, 4 + i * 6.4, 12 - i * 2.2, 12 - i * 0.8, 1.9 - i * 0.16, 1.3, 0.9, -0.3));
  // The chest it rears up on, with its pale front.
  const chest = joint(body, -4, -26, 0);
  chest.plume(coat, 0.96, [6, -8, 0, 22], [2, 8, 0, 25.5], [-2, 26, 0, 20], [-4, 42, 0, 14.4], [-4, 50, 0, 12]);
  chest.oval(pale, -4, 4, 13.4, 15.5, 21, 13.5, 0.08, -0.12);
  chest.oval(pale, -5.4, 25, 9.4, 11.6, 17, 11.6, 0.05, -0.12);
  const paws = sides.map((side) => {
    const paw = joint(chest, side * 20, 6, 7);
    paw.plume(fade(shade, wet, -30, 4), 0.42, [-side * 4, 4, -2, 7], [side * 8, -9, 3, 8.4], [side * 17, -22, 6, 7.6], [side * 24, -31, 7, 1.4]);
    times(4, (i) => paw.plume(ivory, 0.9, [side * (15 + i * 3), -27 + i * 1.4, 9.4, 1.3], [side * (17.4 + i * 3.4), -34 + i * 2.2, 10, 0]));
    return paw;
  });
  // Collar, tag and star, and above them the face with a harbour master's cap square on it.
  const head = joint(chest, -4, 48, 1);
  head.vessel(red, 0, -7, 0, [[13.4, -3.4], [16, -3], [16.6, 0], [15.8, 3], [12.6, 3.6]], 30);
  head.ring(gold, 0, -9.8, 0, 15.6, 0.9, true);
  head.vessel(gold, 0, -17.6, 16.6, [[0, -1], [5.4, -0.8], [5.6, 0], [0, 0.4]], 20);
  const tag = joint(head, 0, -11, 17);
  tag.oval(gold, 0, -5.4, 0, 6.6, 7.2, 1.8);
  tag.ring(gold, 0, 2, 0, 2.2, 0.8);
  tag.star(0, -5.4, 2.2, 5.6);
  head.oval(coat, 0, 8, 0, 18.4, 16.6, 16.6);
  head.oval(wet, 0, 8, 0, 18.4, 16.6, 16.6);
  for (const side of sides) {
    head.oval(pale, side * 5.4, 2, 14.4, 7.2, 5.6, 6);
    times(3, (i) => head.plume(ivory, 1, [side * 9, 2.4 - i * 1.8, 18, 0.5], [side * 19, 4 - i * 4, 18, 0.42], [side * 28, 2 - i * 6.4, 13, 0.1]));
    times(3, (i) => head.oval(ink, side * (6 + (i % 2) * 2.6), 3.4 - i * 1.7, 19.6, 0.7));
  }
  head.oval(ink, 0, 6.4, 18.6, 4.4, 3, 2.6);
  head.oval(silver, -1.4, 7.6, 20.6, 1.1, 0.6, 0.5);
  const jaw = joint(head, 0, -1.6, 11);
  jaw.oval(["#a83242", 0.05, 0.4, 0.1], 0, -0.6, 3.6, 5, 2.4, 4);
  jaw.oval(pale, 0, -2.6, 3, 6.4, 3, 5);
  kit.gaze(head, 13, 13, 9.4, 6.4, { shut: (now) => clamp(now.tell("stops")) });
  const cap = joint(head, 1, 20.5, -1);
  cap.rotation.set(-0.06, 0, -0.13);
  cap.vessel(cloth, 0, 0, 0, [[14.6, -3], [15, 2.4], [19.4, 7], [20, 9.4], [17, 11.6], [0, 12.6]], 32);
  cap.vessel(red, 0, 0, 0, [[14.9, -2.6], [15.7, -2], [15.7, 1.6], [15.2, 2.4]], 32);
  cap.skin(ink, 20, 5, (u, v) => { const a = (u - 0.5) * 2.1; return [sin(a) * (14 + v * 7), -2 - v * 3.4 + 1.2 * cos(a) * v, cos(a) * (14 + v * 9)]; });
  cap.skin(ink, 20, 5, (u, v) => { const a = (0.5 - u) * 2.1; return [sin(a) * (14 + v * 7), -3 - v * 3.4 + 1.2 * cos(a) * v, cos(a) * (14 + v * 9)]; });
  cap.tube(gold, 20, 5, (t) => { const a = (t - 0.5) * 2.1; return [sin(a) * 21, -5.7 + 1.2 * cos(a), cos(a) * 23]; }, () => 0.75);
  cap.star(0, 5, 18.6, 6.4);
  kit.moves(({ time, wind, strike, hit, move, tell }) => {
    // Two moves are its weight: the flop, and the rearing up that shows it is coming.
    const beaten = clamp(tell("stops")), rear = clamp(tell("next1") * (1 - beaten) + (move === 1 ? wind : 0)) * (1 - (move === 1 ? strike : 0)), flop = move === 1 ? strike : 0, slap = move === 0 ? strike : 0, bark = move === 2 ? wind + strike : 0;
    const curl = Math.max(beaten, hit * 1.1), breath = sin(time * 1.5);
    chest.rotation.set(0.12 * rear + 0.42 * curl, 0, 0.03 * breath - 0.2 * rear + 0.9 * flop + 0.3 * slap - 0.1 * wind - 0.16 * curl);
    chest.scale.set(1 - 0.05 * rear + 0.08 * curl, 1 + 0.26 * rear - 0.3 * curl + 0.012 * breath, 1);
    chest.position.set(-4 + 6 * flop, -26 + 5 * rear - 5 * flop, 0);
    head.rotation.set(0.34 * rear + 0.62 * curl - 0.4 * bark, 0.1 * sin(time * 0.7), 0.1 * rear - 0.7 * flop + 0.14 * bark - 0.2 * curl);
    head.scale.set(1, 1 / chest.scale.y, 1);
    head.position.y = 48 - 8 * curl;
    jaw.rotation.x = 0.1 + 0.5 * Math.max(bark, flop, 0.75 * rear) + 0.05 * breath;
    tag.rotation.z = 0.16 * sin(time * 2.4) + 0.5 * strike;
    tail.rotation.z = 0.16 * sin(time * 1.5) + 0.5 * rear + 0.7 * flop - 0.3 * curl;
    paws.forEach((paw, i) => {
      const side = i === 0 ? -1 : 1;
      paw.rotation.z = side * (0.1 * breath + 1.75 * rear + 0.5 * flop - 0.35 * curl) + (side < 0 ? -1.5 * slap - 0.8 * wind * (move === 0 ? 1 : 0) : 0);
      paw.rotation.x = -0.3 * rear - (side < 0 ? 1.1 * slap : 0);
    });
    cap.rotation.z = -0.13 + 0.3 * curl;
    cap.position.y = 20.5 + 3 * flop;
  });
  kit.stance = ({ time, strike, hit, tell }) => {
    const rear = tell("next1") * (1 - clamp(tell("stops")));
    body.rotation.set(0.05, -0.34 + 0.04 * sin(time * 0.8), 0.012 * sin(time * 1.5) - 0.1 * hit);
    body.position.set(-7 * strike, 1.1 * abs(sin(time * 1.5)) + 0.6 * rear * sin(time * TAU * 1.5), 0);
    body.scale.set(1 + 0.02 * sin(time * 1.5 + PI), 1, 1 + mix(0, 0.04, rear));
  };
};
