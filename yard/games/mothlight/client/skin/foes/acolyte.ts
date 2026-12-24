// Wax Acolyte: a small chorister run down like a candle that never was lit. Hold any light at the end of your turn and it
// shrinks from it: the wax goes soft and bright, and a sleeve comes up over its face.

import type { Build, Finish } from "./kit.ts";
import { TAU, clamp, fade, gold, ink, mix, ramp, sides, times } from "./kit.ts";

const { sin, cos, abs, PI } = Math;
/** The lamp the light in the wax is, where yours falls on it. */
const WARM = 2;

export const acolyte: Build = (kit) => {
  const { body, joint } = kit;
  kit.tall = 0.94;
  kit.rest = { health: 1, next0: 1 };
  const wax: Finish = ["#f1ead9", 0.04, 0.3, 0.12], melt: Finish = ["#ffdf9a", 0.02, 0.24, 0.55, WARM], cold: Finish = ["#a9b4cf", 0.04, 0.42, 0.05];
  const candle = fade(cold, wax, 0, 1), robe = fade(["#101a44", 0.12, 0.6, 0.02], ["#2f56ad", 0.14, 0.42, 0.07], 0, 1);
  const drop = (part: typeof body, x: number, y: number, z: number, long: number, thick: number) => {
    part.plume(wax, 1, [x, y + 3, z, thick * 0.7], [x, y - long * 0.6, z + 0.6, thick * 0.62], [x, y - long, z + 0.8, thick]);
    part.oval(wax, x, y - long, z + 0.8, thick * 1.05, thick * 1.3, thick * 1.05);
  };
  // The robe, in deep folds, stands in a pool of its own wax.
  body.skin(robe, 66, 18, (u, v) => {
    const a = u * TAU, r = mix(10, 25, v ** 0.8) * (1 + 0.075 * v * sin(a * 11)) + (v > 0.9 ? 3 : 0);
    return [r * sin(a), 14 - 56 * v, r * 0.86 * cos(a)];
  }, true, (u, v) => 0.75 + 0.35 * sin(u * TAU * 11) * v - 0.35 * v);
  body.skin(candle, 44, 5, (u, v) => { const a = u * TAU, r = mix(24, 28.6 + 1.7 * sin(a * 5) + 1.1 * sin(a * 8 + 1), sin(v * 1.57)); return [r * sin(a), -38 - 7 * v ** 2.2, r * 0.84 * cos(a)]; }, true, (_, v) => 0.75 - 0.5 * v);
  times(9, (i) => { const a = -1.5 + i * 0.38; drop(body, sin(a) * 27.4, -39, cos(a) * 23, 3 + 3 * abs(sin(i * 2.1)), 2); });
  // A mantle of wax has run down over the shoulders.
  body.skin(candle, 60, 12, (u, v) => {
    const a = u * TAU, run = 0.5 + 0.5 * sin(a * 7) * sin(a * 3 + 1), r = mix(7, 19.4, v ** 0.6);
    return [r * sin(a), 22 - (13 + 10 * run) * v ** 1.3, r * 0.88 * cos(a)];
  }, true, (u, v) => 1 - 0.25 * v + 0.2 * sin(u * TAU * 7));
  times(7, (i) => { const a = -1.25 + i * 0.42; drop(body, sin(a) * 19.2, 8 - 4 * abs(sin(i * 2.4)), cos(a) * 17, 7 + 8 * abs(sin(i * 1.9)), 2.1); });
  // The cord.
  body.rope(fade(["#8a5426", 0.4, 0.5, 0.05], gold, 0, 1), (t) => [-sin(t * TAU) * 19.6, -9 - 2 * cos(t * TAU + PI), -cos(t * TAU) * 17.4], 2.1, 110, 60);
  for (const [x, long] of [[-5, 24], [-9, 17]] as const) {
    body.rope(fade(["#8a5426", 0.4, 0.5, 0.05], gold, 0, 1), (t) => [x + 1.5 * sin(t * 3), -11 - long * t, 18 + 5 * t], 1.7, long, 16);
    body.plume(gold, 1, [x, -10 - long, 23, 2.4], [x, -15 - long, 24, 3], [x, -20 - long, 24, 2.2]);
  }
  // The head: a cowl that has set in mid-drip, a wick no one lit, and two sorry eyes far back in the dark.
  const head = joint(body, -1, 24, 1);
  head.skin(candle, 44, 22, (u, v) => {
    const a = u * TAU, y = 27 - 38 * v, r = 17.6 * Math.sqrt(clamp(1 - (1 - v * 1.32) ** 2)) * (v > 0.76 ? 1 - 0.28 * ((v - 0.76) / 0.24) : 1) + 0.3, run = v > 0.3 ? 0.7 * sin(a * 9) * (v - 0.3) : 0;
    const open = Math.max(0, cos(a)) ** 6 * ramp(v, 0.2, 0.42) * (1 - ramp(v, 0.8, 0.98));
    return [(r + run) * sin(a), y, (r + run) * cos(a) * (1 - 0.42 * open)];
  }, true, (_, v) => 1.1 - 0.4 * v);
  head.oval(ink, 0, 5, 6.4, 12.4, 13.4, 10.6);
  head.tube(wax, 34, 9, (t) => { const a = t * TAU; return [13 * sin(a), 5.4 + 14.4 * cos(a), 12.4 + 1.6 * cos(a * 2)]; }, (t) => 2.7 + 0.8 * sin(t * TAU * 5));
  drop(head, -9, -4, 14, 9, 1.8); drop(head, 7.5, -5, 14.4, 13, 2); drop(head, 11.6, 0, 12.4, 6, 1.5); drop(head, -4, 18.6, 15.6, 5, 1.5);
  const wick = joint(head, 0, 26, 0);
  wick.plume(ink, 1, [0, -2, 0, 1.7], [0.6, 6, 0, 1.5], [4, 11, 0, 1.1]);
  wick.oval(melt, 0, -1, 0, 5, 2.4, 5);
  const eyes = joint(head, -1, 5.6, 15.4);
  for (const side of sides) {
    eyes.oval(kit.light, side * 5.4, 0, 0, 3.3, 4, 1.7, -side * 0.34);
    eyes.oval(ink, side * 5.4 - 0.9, -0.6, 1.5, 1, 2.2, 0.6);
    head.plume(cold, 0.8, [side * 1.6 - 1, 12.6, 16.4, 0.4], [side * 6 - 1, 11.4, 16.8, 1.5], [side * 10.6 - 1, 7.4, 15, 0.3]);
  }
  head.oval(["#3a3f63", 0.1, 0.5, 0.04], -1, -3.4, 15.6, 2.2, 1.5, 0.8);
  // What light does to it: the wax nearest yours glows through.
  head.oval(melt, -13.4, 9, 5, 6, 12, 8, 0.1);
  body.oval(melt, -16.8, 12, 5, 5.4, 6.4, 8, 0.6);
  // Two wide sleeves; the near one can hide it.
  const sleeve = (x: number, side: number) => {
    const arm = joint(body, x, 13, 6);
    arm.skin(robe, 34, 8, (u, v) => { const a = u * TAU, r = mix(5.6, 11.4, v) * (1 + 0.07 * v * sin(a * 6)); return [side * (22 * v) + r * 0.55 * cos(a), -13 * v + r * sin(a) * 0.9 - 4 * v * Math.max(0, -sin(a)), 7 * v + r * 0.5 * cos(a)]; }, true, (u, v) => 0.8 + 0.3 * sin(u * TAU * 6) * v);
    arm.oval(ink, side * 21, -12.6, 7, 3.4, 9, 4.8, side * 0.4);
    arm.plume(wax, 0.8, [side * 17, -11, 7, 4], [side * 25, -13, 8.6, 3.8], [side * 30, -13, 9, 2.6]);
    times(4, (i) => arm.plume(wax, 1, [side * 28, -12 - i * 1.6, 7 + i * 1.7, 1.8], [side * 33.4, -13 - i * 2, 8 + i * 2, 1.5], [side * (37 - i * 0.6), -16 - i * 2.4, 8 + i * 2, 0.7]));
    drop(arm, side * 26, -14, 10, 6, 1.4);
    return arm;
  };
  const near = sleeve(-11, -1), far = sleeve(11, 1);
  kit.moves(({ time, wind, strike, hit, move, tell }) => {
    const shy = clamp(tell("light")) * (1 - 0.6 * strike), drip = move === 1 ? strike : 0;
    kit.lamps[WARM] = 0.12 + 0.95 * shy * (1 + 0.1 * sin(time * 6));
    near.rotation.set(-0.1 * shy, 1.12 * shy, 0.1 * sin(time * 1.2) - 1.05 * shy - 0.5 * wind - (move === 0 ? 0.62 * strike : 0.2 * drip));
    near.position.set(-11 + 8 * shy, 13 + 1 * shy, 6 + 10 * shy);
    far.rotation.set(0, -0.3 - 0.4 * strike, -0.12 * sin(time * 1.2 + 1) - 0.3 * shy + 0.7 * wind + 0.5 * drip);
    head.rotation.set(0.1 + 0.22 * shy + 0.14 * strike + 0.25 * hit, 0.42 * shy + 0.06 * sin(time * 0.8), 0.05 * sin(time * 1.2) - 0.1 * shy);
    head.position.y = 24 - 5 * shy + 0.8 * sin(time * 1.2);
    eyes.scale.set(1, Math.max(0.08, (1 - 0.55 * shy + 0.35 * strike) * (1 - hit) * (1 - Math.max(0, sin(time * 1.1 + 1)) ** 120)), 1);
    wick.rotation.z = 0.1 * sin(time * 1.6) - 0.3 * strike;
  });
  // It glides; light makes it smaller and rounder, as wax goes.
  kit.stance = ({ time, wind, strike, hit, tell }) => {
    const shy = clamp(tell("light")) * (1 - 0.6 * strike);
    body.rotation.set(0.04, -0.3 + 0.05 * sin(time * 0.6), 0.03 * sin(time * 1.2) - 0.1 * shy - 0.08 * wind + 0.24 * strike - 0.16 * hit);
    body.position.set(3 * sin(time * 0.6) + 4 * shy, -6 * shy, 0);
    body.scale.set(1 + 0.06 * shy, 1 - 0.14 * shy + 0.03 * wind, 1 + 0.06 * shy);
  };
};
