// Deadweight: a great anchor that hauls itself up its own chain, hangs there, and lets go. It shuts its eye once no more hits reach it.

import type { Build, Finish, P2 } from "./kit.ts";
import { EYES, clamp, dice, fade, ink, max, mix, sides, times } from "./kit.ts";

const { sin, cos, abs, PI } = Math;

export const deadweight: Build = (kit) => {
  const { body, joint } = kit;
  kit.wide = 1.36;
  kit.tall = 0.9;
  kit.tough = 0.7;
  kit.rest = { health: 1, next0: 1, heavy: 1 };
  const iron = fade(["#0e0b1e", 0.55, 0.42, 0.02], ["#56507e", 0.62, 0.3, 0.07], 0, 1), link: Finish = ["#6f6a98", 0.66, 0.28, 0.08], rust: Finish = ["#7b3d3a", 0.3, 0.6, 0.04], grown: Finish = ["#8f9cc4", 0.35, 0.4, 0.07], weed = fade(["#2c1152", 0.1, 0.5, 0.04], ["#a457d8", 0.14, 0.36, 0.17], 0, 1);
  const hull = joint(body, 0, 0, 0), roll = dice(41);
  // Shank, crown and arms, forged thick.
  hull.tube(iron, 14, 16, (t) => [0, 26 - 64 * t, 0], (t, a) => (6.8 + 4 * t * t) * (1 + 0.07 * cos(a * 4)), 1.05, (_, a) => 0.45 + 0.5 * cos(a));
  const arc = (t: number): readonly [number, number, number] => [49 * sin(t * 1.32), -2 - 40 * cos(t * 1.32) + (1 - abs(t)) * 2, 0];
  hull.tube(iron, 34, 16, (t) => arc(t * 2 - 1), (t) => mix(13, 5.8, abs(t * 2 - 1) ** 1.2), 0.95, (_, a) => 0.42 + 0.5 * cos(a));
  hull.plume(iron.to, 1, [-6, -44, 0, 6], [0, -49, 0, 5], [0, -57, 0, 0]);
  for (const side of sides) {
    const [x, y] = arc(side);
    const leaf: P2[] = [[0, 25], [-7, 13], [-14.5, 0], [-9, -7], [0, -3.4], [9, -7], [14.5, 0], [7, 13]], turn = side * -0.3;
    const spun = leaf.map(([lx, ly]) => [x + lx * cos(turn) - ly * sin(turn), y + lx * sin(turn) + ly * cos(turn)] as const);
    hull.slab(iron.to, spun, 5, 7, 2.2);
    hull.plume(ink, 0.5, [x - sin(turn) * 16, y + 15, 5, 0.3], [x, y + 3, 5.6, 1.2], [x + side * -1, y - 6, 5.6, 0.4]);
    // The stock stands across its shoulders, balled at the ends.
    hull.tube(iron, 10, 14, (t) => [side * mix(2, 36, t), 17 - 2 * t * t, 0], (t) => 5.2 - 1.6 * t, 1, (_, a) => 0.5 + 0.5 * cos(a));
    hull.oval(link, side * 38, 15, 0, 6.2);
    hull.ring(rust, side * 14, 16.4, 0, 5.6, 1.2);
  }
  hull.block(iron.to, 0, 17, 0, 17, 14, 17, 2.4);
  hull.ring(link, 0, 26, 0, 6, 2.2);
  for (const s of sides) for (const t of sides) hull.oval(link, s * 5, 17 + t * 4, 8.6, 1.5);
  // Barnacles where it lay longest.
  const barnacle = (part: typeof hull, x: number, y: number, z: number, size: number) => {
    part.vessel(grown, x, y, z, [[size * 1.25, -size * 0.5], [size * 1.05, size * 0.4], [size * 0.62, size], [size * 0.5, size], [size * 0.42, size * 0.4]], 11);
    part.oval(ink, x, y + size * 0.55, z, size * 0.48, size * 0.2);
  };
  times(24, (i) => {
    const t = (roll() + roll() - 1) * 0.86, [x, y] = arc(t), a = roll() * 1.5 - 0.35, r = mix(13, 5.8, abs(t) ** 1.2);
    if (i < 19) barnacle(hull, x - r * sin(t * 1.32) * cos(a) * 0.9, y + r * cos(t * 1.32) * cos(a) * 0.9, r * sin(a) * 0.95, 1 + roll() * 1.5);
    else barnacle(hull, sin(a * 2) * 5, 4 - (i - 19) * 5, 7.4, 1 + roll());
  });
  // Weed for a beard and a shawl.
  const weeds = [-22, 0, 24].map((x) => joint(hull, x, 13, 5));
  times(16, (i) => {
    const part = weeds[i % 3]!, x = roll() * 26 - 13, long = 12 + roll() * 22, bend = roll() * 9;
    part.tube(i % 2 ? weed.to : weed.from, 14, 8, (t) => [x + (1 + 2.4 * t) * sin(bend + t * long * 0.2), 4 - t * long, (t < 0.15 ? -5 + t * 34 : 0) + (i % 4)], (t) => (1.4 + 0.5 * sin(t * long * 0.7 + bend)) * (1 - t ** 4) + 0.04, 0.3);
  });
  // Three links of neck, and the ring with an eye in it.
  const neck = joint(hull, 0, 28, 0), nape = joint(neck, -5, 11, 0), head = joint(nape, -9, 14, 0);
  kit.chain(neck, link, (t) => [-5 * t, 12 * t, 0], 2, 5.4, 1.7);
  kit.chain(nape, link, (t) => [-7 * t, 8 * t, 0], 1, 5.4, 1.7);
  head.ring(iron.to, 0, 6, 0, 16.4, 4.6);
  head.ring(link, 0, 6, 3.6, 16.4, 1.4);
  head.oval(ink, 0, 6, 0, 13.6, 13.6, 4);
  times(7, (i) => { const a = 0.5 + i * 0.42; barnacle(head, 16.4 * cos(a), 6 + 16.4 * sin(a), 4, 1.1 + (i % 3) * 0.5); });
  const eye = kit.orb(head, 0, 6, 3, 9.6, { light: ["#ffc24a", 0.2, 0.16, 0.86, EYES], slit: 0.3, shut: (now) => 0.96 * max(now.tell("stops"), 1 - clamp(now.tell("heavy"))) });
  const lid = joint(head, 0, 6, 5);
  lid.skin(iron, 24, 7, (u, v) => { const a = (u - 0.5) * PI, b = v * PI * 0.42; return [13.4 * sin(a), 12.6 * cos(b) * cos(a) ** 0.35, 6.4 * sin(b + 0.12) * cos(a) ** 0.5]; }, false, (_, v) => 0.9 - 0.4 * v);
  // The chain it goes up by, out of sight overhead.
  const hoist = kit.reach(hull, 0, 26, -4);
  kit.chain(hoist, link, (t) => [3 * sin(t * 2), 130 * t, 0], 13, 6, 1.9);
  const drips = joint(hull, 0, -50, 0);
  times(5, (i) => drips.oval(["#b9d4ff", 0.4, 0.1, 0.4], (i - 2) * 15, -4 - (i % 2) * 7, 2, 1, 2.2, 1));
  let up = 0;
  kit.moves(({ time, wind, strike, move, hit, tell }) => {
    const down = tell("stops"), fallen = tell("fallen"), drop = move === 1 ? strike : 0;
    up = clamp(tell("next1") * (1 - down) * (1 - drop) + (move === 0 ? strike : 0)) * (1 - fallen);
    const swing = up * 0.07 * sin(time * 1.35), slump = max(down, fallen);
    neck.rotation.z = 0.1 * sin(time * 0.8) + 0.3 * up - 0.2 * wind + 0.7 * slump;
    nape.rotation.z = 0.12 * sin(time * 0.8 - 0.6) - 0.5 * neck.rotation.z + 0.5 * slump;
    head.rotation.set(0, 0, -(neck.rotation.z + nape.rotation.z) * 0.6 + 0.1 * sin(time * 0.55) + 0.22 * hit);
    hull.rotation.z = swing * 1.2;
    lid.rotation.x = -0.1 + 0.55 * clamp(0.35 + 0.65 * slump - 0.45 * up - 0.5 * strike + 0.7 * hit);
    lid.position.y = 6 - 3 * slump;
    eye.scale.x = 1 - 0.12 * up;
    hoist.scale.set(1, max(0.001, up), 1);
    hoist.visible = up > 0.02;
    hoist.position.y = 26 + 40 * (1 - up);
    weeds.forEach((w, i) => { w.rotation.z = 0.06 * sin(time * 1.1 + i) - 1.6 * swing + 0.2 * drop * (i - 1); });
    drips.visible = up > 0.3;
    drips.position.y = -46 - 26 * ((time * 0.9) % 1);
    drips.scale.y = 1 + ((time * 0.9) % 1);
  });
  // Heavy: up hand over hand, down all at once.
  kit.stance = ({ time, wind, strike, hit, move, tell }) => {
    const drop = move === 1 ? strike : 0, high = clamp(tell("next1") * (1 - tell("stops")) + (move === 0 ? strike : 0)), slump = max(tell("stops"), tell("fallen")), shiver = high * (0.35 * sin(time * 23) * (0.3 + wind));
    body.rotation.set(0.05, -0.3 + 0.1 * high * sin(time * 0.7), 0.045 * sin(time * 0.62) * (1 - high) + 0.34 * slump - 0.05 * hit + 0.08 * drop);
    body.position.set(-9 * strike + shiver, 17 * high * (1 - drop) + 7 * wind * high - 5 * drop - 6 * slump + 1.2 * sin(time * 0.62), 0);
    body.scale.set(1 + 0.05 * drop, 1 - 0.07 * drop, 1);
  };
};
