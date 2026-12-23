// Star Dial: a compass and a sundial in one, hung over the water. The needle stands at the move that is coming, and every
// card you play clicks it round to the next.

import type { Build, Finish, P2 } from "./kit.ts";
import { TAU, amber, bronze, clamp, fade, gold, ink, ivory, max, moon, silver, sides, times } from "./kit.ts";

const { sin, cos, abs, atan2, PI } = Math;
const POINTS = 2, RIM = 6;

export const dial: Build = (kit) => {
  const { body, joint } = kit;
  kit.wide = 1.2;
  kit.float = 0.03;
  kit.rest = { health: 1, next0: 1 };
  const black = fade(["#0a0818", 0.4, 0.3, 0.02], ["#2f2058", 0.4, 0.2, 0.06], 0, 1), glint: Finish = ["#e9efff", 0.3, 0.12, 0.9], cool: Finish = ["#5d6a90", 0.7, 0.3, 0.05];
  const stood = joint(body, 0, 0, 0);
  stood.ring(silver, 0, 0, 1, 37.5, 3.6);
  stood.ring(gold, 0, 0, 4.4, 33.4, 0.8);
  stood.ring(cool, 0, 0, 5, 24, 0.5);
  stood.oval(black, 0, 0, 0, 34.6, 34.6, 4.6);
  times(60, (i) => { const a = (i / 60) * TAU, big = i % 5 === 0, r0 = big ? 28.6 : 30.4; if (i % 15) stood.plume(big ? gold : cool, 0.6, [r0 * sin(a), r0 * cos(a), 4.6 - r0 * 0.05, big ? 0.7 : 0.35], [32 * sin(a), 32 * cos(a), 4.4, big ? 0.7 : 0.35]); });
  // The night as it stood when it was made.
  const sky: readonly P2[] = [[-17, 12], [-11, 18], [-7, 14.6], [13, 17], [18, 10], [15, 4], [-19, -6], [-13, -13], [-16, -18], [9, -15], [16, -9], [18, -16]];
  sky.forEach(([x, y], i) => stood.glint(x, y, 5, i % 3 ? 2 : 3.4, glint));
  for (const [a, b] of [[0, 1], [1, 2], [3, 4], [4, 5], [6, 7], [7, 8], [9, 10], [10, 11]] as const) stood.plume(cool, 0.5, [...sky[a]!, 4.2, 0.26], [...sky[b]!, 4.2, 0.26]);
  // Four points, each with its own sign: a great star, a shield, three prongs, a moon gone dark.
  times(4, (i) => {
    const a = -i * (PI / 2), point = joint(stood, 0, 0, 0);
    point.rotation.z = a;
    for (const s of sides) point.slab(s === 1 ? silver : cool, s === 1 ? [[0, 37], [8.4, 38], [0, 62]] : [[0, 62], [-8.4, 38], [0, 37]], 4, 5, 0.8);
    point.oval(amber(POINTS + i), 0, 43.4, 4.6, 3.4, 5, 2);
    for (const s of sides) point.plume(silver, 0.8, [s * 8, 37.6, 2, 2], [s * 14, 40, 2, 1.7], [s * 16.6, 45, 2, 0.2]);
  });
  times(4, (i) => { const a = (i + 0.5) * (PI / 2), p = joint(stood, 0, 0, 0); p.rotation.z = a; p.plume(gold, 0.6, [0, 38, 1, 4], [0, 45, 1, 2.6], [0, 51, 1, 0]); });
  stood.star(0, 24.4, 6, 6.6, amber(POINTS));
  stood.slab(amber(POINTS + 1), [[20.6, 3.6], [20.8, -0.6], [24.4, -4.6], [28, -0.6], [28.2, 3.6], [24.4, 4.8]], 6.4, 1.6, 0.4);
  for (const x of [-3.4, 0, 3.4]) stood.plume(amber(POINTS + 2), 0.6, [x, -20.6, 6, 1.4], [x * 1.2, -24, 6, 1.1], [x * 1.4, -28.6, 6, 0]);
  stood.crescent(amber(POINTS + 3), -24.4, 0, 5.6, 5, 0.38, 0.2, 1.8);
  // The sun's half of it: a fin that throws a shadow when there is anything to throw it.
  stood.slab(bronze, [[-0.8, 6], [-0.8, 21], [0.8, 21], [0.8, 6]], 9, 5, 0.3);
  const needle = joint(stood, 0, 0, 9);
  for (const s of sides) needle.slab(s === 1 ? gold : ["#c07a30", 0.7, 0.3, 0.1], s === 1 ? [[0, 6], [4.8, 13], [0, 35]] : [[0, 35], [-4.8, 13], [0, 6]], 2.6, 2.6, 0.5);
  needle.plume(gold, 0.6, [0, -8, 1, 2.6], [0, -17, 1, 1.6], [0, -21, 1, 1.4]);
  needle.crescent(gold, 0, -24, 1, 4.6, 0.36, PI / 2, 2);
  needle.oval(["#fff0a8", 0.1, 0.2, 1.2, RIM], 0, 33, 1.6, 1.6);
  const boss = joint(stood, 0, 0, 9);
  boss.oval(gold, 0, 0, 0, 13, 13, 3.6);
  boss.oval(ink, 0, 0, 1, 11.4, 11.4, 4);
  const eye = joint(boss, 0, 0, 3);
  eye.oval(moon, 0, 0, 0, 9, 7.2, 3);
  eye.ring(["#8a62d8", 0.3, 0.2, 0.5], 0, 0, 2.6, 4.2, 0.9);
  eye.oval(ink, 0, 0, 2.4, 3.1, 3.1, 1);
  eye.oval(ivory, -1.6, 2, 3.4, 1);
  // Lids that are never in a hurry.
  const lids = sides.map((s) => { const lid = joint(boss, 0, 0, 3); lid.skin(black, 20, 6, (u, v) => { const a = (u - 0.5) * PI, b = v * PI * 0.5; return [11 * sin(a), s * 11 * cos(b * 0.72) * max(0.001, cos(a)), 1.2 + 4.4 * sin(b) * max(0, cos(a)) ** 0.7]; }, false, () => 0.8); lid.tube(gold, 18, 5, (t) => { const a = (t - 0.5) * PI; return [11 * sin(a), s * 11 * cos(PI * 0.36) * max(0.001, cos(a)), 5.6 * max(0, cos(a)) ** 0.7 + 0.8]; }, () => 0.55); return lid; });
  let stands = PI / 2;
  kit.moves(({ time, wind, strike, flares, hit, move, tell }) => {
    const n = [0, 1, 2, 3].map((i) => tell(`next${i}`)), x = n[1]! - n[3]!, y = n[0]! - n[2]!, fallen = tell("fallen");
    if (abs(x) + abs(y) > 0.05) stands = atan2(y, x);
    // It ticks: a small start each second, and dead still between.
    const second = time % 1, tick = Math.exp(-second * 9) * sin(second * 42);
    needle.rotation.z = stands - PI / 2 + 0.035 * tick - 0.3 * wind + 0.12 * strike * sin(time * 40) + 2.4 * fallen + 0.2 * hit * sin(time * 30);
    needle.scale.set(1 + 0.2 * strike, 1 + 0.3 * strike, 1);
    times(4, (i) => { kit.lamps[POINTS + i] = (0.03 + n[i]! * (0.85 + 0.12 * sin(time * 3) + 0.5 * wind) + (move === i ? 1.1 * flares : 0)) * (1 - fallen); });
    stood.rotation.z = 0.02 * sin(time * 0.6) + 0.12 * strike * (move === 2 ? sin(time * 18) : 1);
    const shut = clamp(0.24 + max(0, sin(time * 0.62)) ** 120 + hit + fallen - 0.2 * strike);
    lids.forEach((lid, i) => { const s = i ? 1 : -1; lid.position.y = s * (3.4 - 6.4 * shut * (s === 1 ? 1 : 0.55)); });
    eye.position.set(1.6 * cos(stands) - 1, 1.2 * sin(stands), 3);
  });
  kit.stance = ({ time, wind, strike, hit, tell }) => {
    body.rotation.set(-0.1 - 0.16 * wind + 0.42 * strike, -0.34 + 0.12 * sin(time * 0.5), 0.02 * sin(time * 0.8) - 0.12 * hit + 0.5 * tell("fallen"));
    body.position.set(6 * wind - 15 * strike, 2 * sin(time * 0.95) + 3 * wind, 0);
  };
};
