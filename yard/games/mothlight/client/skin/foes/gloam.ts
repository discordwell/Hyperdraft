// Gloam: a patch of dusk with nobody in it. It draws open and closes like a curtain. The light you hold wears holes in it
// and keeps it off.

import type { Build, Finish } from "./kit.ts";
import { TAU, clamp, dice, dusk, fade, ink, max, mix, moon, sides, times } from "./kit.ts";

const { sin, cos, abs, PI } = Math;

export const gloam: Build = (kit) => {
  const { body, joint } = kit;
  kit.wide = 1.2;
  kit.float = 0.03;
  kit.rest = { health: 1, next0: 1 };
  const dark = fade(["#130a30", 0.06, 0.66, 0.03], ["#6e3fc0", 0.1, 0.46, 0.17], 0, 1), sheer = fade(["#231250", 0.06, 0.6, 0.04], ["#a26be8", 0.1, 0.42, 0.24], 0, 1), hemmed: Finish = ["#b9b2ea", 0.4, 0.3, 0.3];
  // Within the curtain there is only more night, a long way down.
  const night: Finish = ["#07051a", 0, 0.9, 0.03], back = joint(body, 0, 0, -6), hood = joint(body, 0, 36, 4), roll = dice(9);
  const hem = (u: number, seed: number) => 0.84 + 0.16 * abs(sin(u * PI * 3 + seed)) ** 0.7 + 0.04 * sin(u * 29 + seed);
  back.skin(night, 40, 10, (u, v) => { const k = (u - 0.5) * 2, down = v * hem(u, 1.3); return [k * mix(14, 33, v ** 0.8), 41 - 84 * down - (1 - v) * 9 * k * k, -4 * k * k + 2 * v * sin(u * 14)]; });
  times(13, (i) => back.glint(roll() * 32 - 16, 24 - i * 4.4, 3, 1.4 + roll() * 2.4, i % 3 ? ["#b7a3ff", 0.1, 0.2, 0.7] : ["#eef2ff", 0.1, 0.2, 1]));
  /** Half of the curtain, hung from the shoulder: `x` 0 is its outer edge. */
  const drapes = sides.map((side) => {
    const drape = joint(body, side * 19, 0, 0), deepness = (u: number, v: number) => 9 * (1 - u * u) + (0.7 + 2.2 * v) * sin(u * PI * 5 + side);
    drape.skin(dark, 40, 18, (u, v) => {
      const w = mix(17, 33, v ** 0.7), k = side === 1 ? 1 - u : u, x = (1 - k) * -w + 14 * v ** 0.8;
      return [side * x, 42 - 9 * (1 - v) * k ** 2.4 - 88 * v * hem(k, side), deepness(k, v) + 2];
    }, false, (u, v) => { const k = side === 1 ? 1 - u : u; return 0.66 - 0.5 * v ** 1.4 + 0.3 * sin(k * PI * 5 + side + 0.9) + (k < 0.06 ? 0.5 : 0); });
    drape.tube(hemmed, 40, 5, (t) => [side * (14 * t ** 0.8 - mix(17, 33, t ** 0.7)), 42 - 88 * t * hem(0, side), deepness(0, t) + 2.4], (t) => 0.75 * (1 - 0.5 * t));
    // A second, thinner veil over the shoulder.
    drape.skin(sheer, 24, 9, (u, v) => { const k = side === 1 ? 1 - u : u, x = mix(-13, 5, k); return [side * (x + 9 * v * k), 40 - 8 * k * k - (26 + 9 * abs(sin(k * PI * 2.5 + 1))) * v, 12 - 7 * k * k + 1.4 * sin(k * 15) * v]; }, false, (u, v) => 0.75 - 0.8 * v + 0.2 * sin(u * 15));
    return { drape, side };
  });
  // Where a head would be there is a fold, dark inside, with two eyes hung in it.
  hood.skin(dark, 40, 18, (u, v) => {
    const a = u * TAU, p = v * PI * 0.8, front = max(0, cos(a)), r = 16.5 * sin(p + 0.05) ** 0.75 * (1 + 0.2 * v);
    return [r * sin(a) + 5 * max(0, cos(p)) ** 3, 15 * cos(p) + (v < 0.2 ? 6 * (1 - v * 5) : 0), r * cos(a) * (1 - 0.6 * front ** 3 * sin(p) ** 4)];
  }, true, (u, v) => 0.8 - 0.4 * v - 0.55 * max(0, cos(u * TAU)) ** 4 * (v > 0.25 ? 1 : 0));
  hood.oval(ink, -0.6, -1, 5.6, 11.6, 11, 4);
  hood.tube(sheer, 44, 6, (t) => { const a = t * TAU; return [-0.6 - 12.6 * sin(a), -1 + 12.4 * cos(a), 8.6 - 2.4 * cos(a) ** 2]; }, (t) => 1.9 + 0.7 * sin(t * TAU * 3), 1, (t) => 0.6 + 0.4 * sin(t * TAU + 1));
  const eyes = joint(hood, -1, 0, 9.4);
  for (const side of sides) {
    eyes.oval(moon, side * 5.4, 0, 0.6, 3.7, 1.9, 1, side * 0.3);
    eyes.oval(ink, side * 5.4 - 0.7, -0.2, 1.7, 0.7, 1.4, 0.4);
  }
  const trail = [0, 1, 2, 3].map((i) => {
    const t = joint(body, (i - 1.5) * 13, -38, 2 - i);
    t.plume(i % 2 ? dusk : sheer.to, 0.3, [0, 6, 0, 3], [2, -4, 0, 2.4], [-2, -11, 0, 1.6], [1, -17 - i, 0, 0]);
    return t;
  });
  // Arms with no bones, longer than it is, and veil hanging off them.
  const arms = sides.map((side) => {
    const upper = joint(body, side * 13, 27, 9), lower = joint(upper, side * 20, -11, 3), hand = joint(lower, side * 5, -33, 6);
    upper.tube(dark, 12, 12, (t) => [side * 20 * t, 4 * sin(t * PI) - 11 * t * t, 3 * t], (t) => 5.4 - 2 * t, 0.8, (t, a) => 0.4 + 0.5 * cos(a) + 0.1 * t);
    lower.tube(dark, 14, 12, (t) => [side * (5 * t + 5 * sin(t * PI)), -33 * t, 6 * t], (t) => 3.5 - 1.3 * t, 0.8, (t, a) => 0.55 + 0.4 * cos(a) + 0.2 * t);
    upper.skin(sheer, 20, 7, (u, v) => { const long = 10 + 22 * u + 7 * abs(sin(u * PI * 3)); return [side * (20 * u + 2 * v), 4 * sin(u * PI) - 11 * u * u - v * long, 3 * u + 1.6 * sin(u * 16) * v]; }, false, (u, v) => 0.85 - 0.85 * v + 0.2 * sin(u * 16));
    lower.skin(sheer, 6, 12, (u, v) => { const x = 5 * v + 5 * sin(v * PI); return [side * (x + u * 9 * sin(v * PI) ** 0.7 * (0.8 + 0.4 * sin(v * 17))), -33 * v - 3 * u, 6 * v - 1.5 * u]; }, false, (u) => 0.7 - 0.6 * u);
    hand.oval(sheer.to, 0, 0, 0, 3, 3.8, 2.2);
    times(5, (i) => { const k = i - 2; hand.plume(sheer.to, 0.8, [k * 1.1, -2, 0, 1.25], [k * 3.2, -9, 2.4, 0.95], [k * 3.6, -17 + abs(k) * 1.5, 4.4, 0.7], [k * 2.6, -25 + abs(k) * 2.5, 4, 0]); });
    return { upper, lower, hand, side };
  });
  kit.moves(({ time, wind, strike, hit, tell }) => {
    const held = clamp(tell("light") / 3), fallen = tell("fallen"), draw = 0.5 + 0.5 * sin(time * 0.85), wide = clamp(draw * 0.7 + wind * 0.8 - strike * 0.9 - 0.3 * held);
    kit.thin.value = clamp(0.36 * held + 0.12 * hit + 0.9 * fallen + 0.18 * tell("down"), 0, 0.98);
    drapes.forEach(({ drape, side }) => {
      drape.scale.set(1 - 0.5 * wide + 0.1 * strike - 0.12 * held, 1 + 0.02 * sin(time * 0.85), 1);
      drape.position.x = side * (19 + 5 * wide - 3 * held);
      drape.rotation.set(0.03 * sin(time * 0.9 + side), 0, side * (0.02 + 0.09 * wide) + 0.025 * sin(time * 1.3 + side));
    });
    back.scale.x = 1 + 0.12 * wide - 0.15 * held;
    hood.position.y = 36 + 1.6 * sin(time * 0.85) - 5 * wind + 2 * strike;
    hood.rotation.set(0.1 + 0.2 * strike - 0.2 * held, 0, 0.08 * sin(time * 0.7) + 0.16 * strike + 0.2 * hit);
    eyes.scale.y = max(0.07, (1 - 0.94 * max(0, sin(time * 0.75)) ** 140) * (1 - 0.9 * hit) * (1 - 0.5 * held) * (1 + 0.5 * strike));
    // Held light goes up before its face: it hides behind its own hands.
    arms.forEach(({ upper, lower, hand, side }) => {
      const sway = sin(time * 0.85 + side);
      upper.rotation.set(-0.2 * wind, -side * (0.2 + 0.6 * strike + 0.7 * held), side * (0.12 + 0.34 * wide + 0.5 * wind - 0.3 * strike + 0.35 * held) + 0.05 * sway);
      lower.rotation.set(-0.4 * strike - 0.3 * held, 0, side * (0.1 + 0.2 * wide + 0.5 * wind - 0.45 * strike + 2.1 * held) + 0.08 * sway);
      hand.rotation.set(-0.3 * strike, 0, side * (0.2 * sin(time * 1.2) + 0.3 * wind) + 0.1 * sway);
      hand.scale.x = 1 + 0.4 * wind + 0.25 * held;
    });
    trail.forEach((t, i) => { t.rotation.z = 0.3 * sin(time * 1.4 + i * 1.7); });
  });
  kit.stance = ({ time, wind, strike, hit, tell }) => {
    const held = clamp(tell("light") / 3);
    body.rotation.set(0.04 + 0.1 * strike, -0.24 + 0.05 * sin(time * 0.5), 0.02 * sin(time * 0.85) - 0.05 * wind + 0.12 * strike - 0.1 * hit - 0.08 * held);
    body.position.set(-13 * strike + 12 * held + 4 * hit, 2 * sin(time * 1.1), 0);
    body.scale.set(1 - 0.12 * held, 1 - 0.05 * held, 1);
  };
};
