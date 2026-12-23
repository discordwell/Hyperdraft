// Old Snuffer: a candle snuffer grown old and hungry. Its head is the brass bell at the end of its own crooked handle; the
// more light you hold, the nearer it leans, and the brighter the holes in the bell burn.

import type { Build, Finish } from "./kit.ts";
import { TAU, bronze, clamp, fade, gold, ink, lit, mix, red, silver, teal, times } from "./kit.ts";

const { sin, cos, abs, PI } = Math;
const DRUNK = 2;

export const snuffer: Build = (kit) => {
  const { body, joint } = kit;
  kit.wide = 1.1;
  kit.rest = { health: 1, next0: 1 };
  const old: Finish = ["#6e4a34", 0.6, 0.46, 0.03], brass: Finish = ["#e0a95a", 0.7, 0.26, 0.1], coat = fade(["#4a1016", 0.1, 0.6, 0.02], ["#c93a28", 0.14, 0.42, 0.08], 0, 1);
  // The coat, long and worn at the hem, buttoned crooked.
  const cloak = joint(body, 8, -48, 0);
  const lean = (v: number) => 5 * (1 - v) ** 2;
  cloak.skin(coat, 72, 22, (u, v) => {
    const a = u * TAU, folds = 0.09 * v * sin(a * 9) + 0.04 * v * sin(a * 4 + 1), r = mix(11, 27, v ** 1.15) * (1 + folds);
    return [r * sin(a) + lean(v) + 4 * v * v, 58 - 58 * v + (v > 0.95 ? 2.6 * sin(a * 9) + 2 * sin(a * 13 + 2) : 0), r * 0.82 * cos(a)];
  }, true, (u, v) => 0.62 + 0.38 * sin(u * TAU * 9) * v - 0.2 * v);
  cloak.skin(["#2a0a12", 0, 0.9, 0.01], 36, 1, (u, v) => { const a = -u * TAU, r = 25 * (1 - v); return [r * sin(a) + 4, 3 + 10 * v, r * 0.8 * cos(a)]; }, true);
  cloak.plume(["#7d1a1c", 0.1, 0.5, 0.04], 0.4, [-1, 56, 9.5, 2], [-4, 34, 15, 2.6], [-3, 14, 20, 3], [0, 1, 23, 3.4]);
  times(4, (i) => cloak.oval(gold, -5.4 + 0.5 * i, 45 - i * 11, 13.6 + i * 2.8, 1.9, 1.9, 1.2));
  // Its shoulders are humped under a caped collar.
  cloak.vessel(fade(["#5e1418", 0.1, 0.5, 0.04], red, 42, 62), lean(0) - 0.5, 0, 0, [[22, 40], [23, 42], [21, 48], [16, 55], [11, 60], [9, 60]], 26);
  cloak.vessel(gold, lean(0) - 0.5, 0, 0, [[22.4, 39.4], [23.6, 41], [23, 42.6]], 26);
  // The handle: up out of the collar, over, and down to the bell.
  const crook = joint(body, 13, 8, 0);
  crook.tube(fade(old, brass, 0, 1), 30, 10, (t) => { const a = -0.5 + t * 3.5; return t < 0.35 ? [mix(0, 4, t / 0.35), t * 74, 0] : [-15 + 19 * cos((t - 0.35) * 4.3), 26 + 22 * sin((t - 0.35) * 4.3) + 0 * a, 0]; }, (t) => 3.6 - 0.8 * t, 1, (t) => t);
  for (const y of [4, 12]) crook.ring(brass, 1.2, y, 0, 4, 1.4, true);
  const hood = joint(crook, -32.5, 32, 0);
  hood.ring(gold, 0, -1, 0, 4, 1.5);
  hood.vessel(fade(old, brass, -44, -8), 0, 0, 0, [[20, -47], [24, -46.4], [24.6, -44], [22, -40], [18.4, -30], [14.6, -18], [9, -9], [5, -5.4], [4, -3], [0, -2.4]]);
  hood.vessel(["#1a0d14", 0.2, 0.7, 0], 0, 0, 0, [[4, -8], [14, -22], [21, -46.6]].reverse() as [number, number][]);
  hood.ring(gold, 0, -45.6, 0, 23.6, 1.7, true);
  hood.ring(bronze, 0, -28, 0, 17.4, 1.1, true);
  // Holes punched in the brass: dark till there is light to be had.
  const spill = lit(["#ffe9a0", 0, 0.3, 1.5], DRUNK);
  times(7, (i) => {
    const a = (i - 3) * 0.72 - 0.1, r = 20.4, y = -36;
    hood.oval(ink, sin(a) * (r - 0.6), y, cos(a) * (r - 0.6), 2.9, 4.2, 1.6, 0.2 * sin(a));
    hood.oval(spill, sin(a) * r, y, cos(a) * r, 1.9, 3.1, 1.8, 0.2 * sin(a));
  });
  hood.star(-1, -17, 15.4, 5.4, spill);
  hood.star(-1, -17, 14.7, 6, ["#8a5a30", 0.5, 0.4, 0.05]);
  // Under the rim it has a face, and the light it has drunk lies on it.
  const face = joint(hood, 0, -49, 1);
  face.oval(ink, 0, 0, 0, 15, 14, 14);
  face.vessel(lit(["#ff9c3c", 0.1, 0.4, 0.75], DRUNK), 0, 0, 0, [[14.4, 1], [18.4, 4], [18, 5]], 30);
  kit.gaze(face, -1.6, 12.6, 7.6, 6.4, { lid: bronze });
  face.plume(bronze, 0.6, [-5, -9.6, 11.6, 0], [0, -8.4, 13, 0.8], [5, -9.6, 11.6, 0]);
  times(5, (i) => face.plume(i % 2 ? silver : ["#9fb0c4", 0.2, 0.5, 0.06], 0.7, [-6 + i * 3, -9, 8, 2.2], [-7 + i * 3.4, -17, 7, 1.9], [-4 + i * 2.2, -25 - 4 * sin(i * 1.3), 5, 0]));
  // One long thin arm, always out toward the lantern, and one that keeps the coat shut.
  const arm = joint(body, 0, 2, 9), fore = joint(arm, -20, -10, 6), hand = joint(fore, -17, 9, 4);
  arm.plume(coat.to, 0.9, [7, 3, -3, 7], [-6, -2, 2, 6.2], [-17, -8, 5, 7.4]);
  arm.ring(gold, -18.6, -9, 5.4, 6, 1.1, false, 0.4);
  fore.plume(teal, 1, [2, 0, 0, 2.8], [-8, 3, 2, 2.3], [-17, 9, 4, 2.1]);
  const fingers = [0, 1, 2, 3].map((i) => {
    const finger = joint(hand, 0, 0, (i - 1.5) * 2.2);
    finger.plume(teal, 1, [0, 0, 0, 1.9], [-7, 4 - i * 2.6, 0, 1.5], [-13, 4 - i * 4.2, 1, 1.2], [-18 + i, -1 - i * 4, 1, 0]);
    return finger;
  });
  hand.oval(teal, 0, 0, 0, 3.4, 3, 4);
  body.plume(coat.to, 0.8, [22, 0, 4, 7], [25, -16, 9, 6.4], [14, -26, 17, 6]);
  body.oval(teal, 10, -26, 19, 4, 3, 3);
  times(3, (i) => body.plume(teal, 1, [10, -25 - i * 2, 20, 1.5], [4, -25 - i * 2.4, 22, 1.2], [0, -27 - i * 2.4, 21, 0]));
  kit.moves(({ time, wind, strike, flares, hit, move, tell }) => {
    const held = clamp(tell("light") / 3), near = Math.max(held, 0.0), creep = sin(time * 0.9), down = move === 0 ? 0.35 : 1;
    kit.lamps[DRUNK] = clamp(0.06 + 0.42 * tell("light") + (tell("light") > 0.02 ? 0.12 * sin(time * 7) : 0) + 0.9 * flares, 0, 1.7) * (1 - tell("fallen"));
    crook.rotation.z = 0.04 * creep + 0.3 * near - 0.24 * wind + 0.62 * strike * down - 0.34 * hit;
    crook.scale.set(1 + 0.2 * near + 0.16 * strike * down, 1 - 0.06 * near, 1);
    hood.rotation.z = -0.7 * crook.rotation.z + 0.1 * sin(time * 1.3) - 0.42 * near - 0.5 * strike * down + 0.3 * wind;
    hood.rotation.x = -0.12 + 0.05 * creep;
    hood.scale.set(1 / crook.scale.x, 1 / crook.scale.y, 1);
    face.position.y = -49 - 2 * near + 4 * hit;
    arm.rotation.z = 0.1 * sin(time * 1.1) - 0.24 * near + (move === 0 ? -0.5 * strike + 0.4 * wind : 0.4 * wind);
    fore.rotation.z = -0.1 * sin(time * 1.1 + 1) - 0.18 * near + (move === 0 ? 0.5 * wind : 0);
    const shut = move === 0 ? strike : 0;
    fingers.forEach((finger, i) => { finger.rotation.z = (i - 1.5) * (0.09 + 0.12 * wind - 0.3 * shut) + 0.13 * sin(time * 2.4 + i * 0.9) * (1 - shut); });
    cloak.rotation.z = 0.03 * creep + 0.05 * near;
  });
  kit.stance = ({ time, wind, strike, hit, tell }) => {
    const step = sin(time * 0.9), held = clamp(tell("light") / 3);
    body.rotation.set(0.03, -0.3 + 0.03 * step, 0.02 * step + 0.05 * held + 0.12 * strike - 0.06 * wind - 0.12 * hit);
    body.position.set(-3 * step - 5 * held, abs(sin(time * 0.9 + PI / 4)) * 1.2, 0);
  };
};
