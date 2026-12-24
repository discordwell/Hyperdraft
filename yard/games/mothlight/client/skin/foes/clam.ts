// Penny Clam: a brass shell milled like a coin. Shut, there is only an eye in the dark of the gap; two cards into a turn it
// gapes, and what is inside is soft and red.

import type { Build, Finish, P3 } from "./kit.ts";
import { blink, bronze, clamp, fade, fire, gold, ink, mix, red, silver, times, wine } from "./kit.ts";

const { sin, cos, abs, PI } = Math;
const BACK = -30, FAN = 1.42, FOLDS = 5.5;
const fan = (u: number): number => (u * 2 - 1) * FAN;
/** How far the lip is folded up or down at `u` across. Both halves fold alike, so they close on each other. */
const fold = (u: number): number => cos(fan(u) * FOLDS);

export const clam: Build = (kit) => {
  const { body, joint } = kit;
  kit.rest = { health: 1, next0: 1, shut: 2 };
  /** Half a shell from its hinge (`v` 0) to its lip (1), `u` across: `way` 1 the lid, -1 the bowl; `k` 1 its outside, less a lining. */
  const half = (u: number, v: number, high: number, way: number, k = 1): P3 => {
    const a = fan(u), out = (1 + 0.03 * fold(u) * v) * (0.9 + 0.1 * k);
    const dome = high * sin(PI * Math.min(1, v) ** 0.72) ** 0.66 * (1 - 0.2 * a * a) * (1 + 0.1 * fold(u) * v), reeds = 0.45 * sin(a * 48) * clamp((v - 0.78) * 6);
    return [sin(a) * 48 * v ** 0.75 * out, way * (dome * k + reeds * k) + 5 * fold(u) * v ** 3, cos(a) * 60 * v * out];
  };
  const brass = fade(["#7d3f28", 0.6, 0.4, 0.03], ["#ffc56b", 0.66, 0.24, 0.15], 0, 1), under = fade(["#5a2430", 0.5, 0.42, 0.02], ["#d07a46", 0.62, 0.32, 0.08], 0, 1);
  const lining: Finish = ["#ff6454", 0.05, 0.36, 0.2], throat: Finish = ["#7a1d2c", 0.05, 0.5, 0.06];
  const upper = joint(body, 0, 1, BACK), lower = joint(body, 0, -1, BACK);
  for (const [valve, high, way, paint] of [[upper, 30, 1, brass], [lower, 24, -1, under]] as const) {
    const side = (u: number) => (way === 1 ? u : 1 - u), within = (u: number) => side(1 - u);
    valve.skin(paint, 96, 18, (u, v) => half(side(u), 0.02 + v * 0.98, high, way), false, (u, v) => 0.5 + 0.42 * fold(side(u)) + 0.25 * v);
    // A dark edge, then the lining, soft and red, with a frill that lies along the lip.
    valve.skin(ink, 60, 5, (u, v) => half(within(u), 0.55 + v * 0.45, high, way, 0.9));
    valve.skin(fade(throat, lining, 0, 1), 60, 8, (u, v) => half(within(u), 0.06 + v * 0.8, high, way, 0.6), false, (_, v) => v * v * 1.1);
    valve.tube(fade(["#c8323c", 0.05, 0.4, 0.12], ["#ff9a86", 0.05, 0.36, 0.3], 0, 1), 72, 7, (t) => { const [x, y, z] = half(0.04 + 0.92 * t, 0.87, high, way, 0.6); return [x, y + way * -1 + 1.3 * sin(t * 66), z]; }, (t) => 2.7 + 0.9 * sin(t * 66 + 1), 1, (t) => 0.5 + 0.5 * sin(t * 66));
  }
  for (const v of [0.7, 0.86]) upper.tube(bronze, 60, 5, (t) => { const [x, y, z] = half(0.03 + 0.94 * t, v, 30, 1); return [x, y + 0.3, z + 0.3]; }, () => 0.7);
  // A penny's face on the top of the lid.
  const coin = joint(upper, 0, 30, 30);
  coin.rotation.x = 0.36;
  coin.vessel(gold, 0, 0, 0, [[0, -3], [15.4, -3], [16.4, 0], [16, 2.6], [13, 2.6], [12.4, 1], [0, 1]], 40);
  times(28, (i) => coin.oval(bronze, sin((i / 14) * PI) * 14.4, 2.7, cos((i / 14) * PI) * 14.4, 0.75));
  const mark = joint(coin, 0, 2, 0);
  mark.rotation.x = -PI / 2;
  mark.star(0, 0, 0, 10.4, fire);
  body.oval(["#64182a", 0, 0.95, 0.05], 0, 1, BACK + 4, 30, 15, 6);
  for (const x of [-15, 0, 15]) body.plume(bronze, 1, [x - 6, 2, BACK - 1, 2], [x, 3, BACK - 3, 5], [x + 6, 2, BACK - 1, 2]);
  // One eye, on its own soft stalk, and a pearl it will not have looked at.
  const head = joint(body, 0, -3, 4);
  head.plume(red, 1, [0, -12, -14, 13], [0, -6, -8, 12], [0, 0, -2, 10]);
  const eye = kit.orb(head, 0, 1, 4, 11.5);
  const lid = joint(head, 0, 6, 4);
  lid.plume(red, 0.8, [-15, 0, 4, 0], [-7, 6, 8, 3.4], [7, 6, 8, 3.4], [15, 0, 4, 0]);
  lower.oval(silver, 22, -4, 43, 5);
  kit.moves(({ time, wind, strike, hit, move, tell }) => {
    const open = 1 - clamp(tell("shut")), snap = move === 0 || move === 2 ? strike : 0, spit = move === 1 ? strike : 0, breath = 0.5 + 0.5 * sin(time * 2.1);
    const gape = (mix(0.1 + 0.03 * breath, 0.98 + 0.07 * breath, open) + wind * 0.75 + spit * 0.35) * (1 - 0.97 * snap) - hit * 0.1;
    upper.rotation.x = -Math.max(0, gape * 0.74);
    lower.rotation.x = Math.max(0, gape * 0.26);
    head.position.set(-1, mix(-2, 5, open) + 3 * wind, mix(0, 12, open));
    head.scale.setScalar(mix(0.8, 1.1, open));
    lid.rotation.x = mix(0.25, -0.35, open) + 0.7 * blink(time, 3);
    lid.position.y = mix(4, 8.5, open);
    eye.rotation.z = 0.05 * sin(time);
  });
  // It tips its lid to you, and hops on its hinge.
  kit.stance = ({ time, wind, strike, hit, tell }) => {
    const hop = abs(sin(time * 1.55)) ** 0.7, open = 1 - clamp(tell("shut"));
    body.rotation.set(0.34 - 0.12 * hop - 0.24 * wind + 0.1 * strike - 0.1 * open, -0.26 + 0.07 * sin(time * 1.55), 0.05 * sin(time * 1.55) + 0.2 * strike - 0.18 * hit);
    body.position.set(-12 * strike, (5 - 3 * open) * hop + 7 * strike, 0);
    body.scale.set(1 + 0.05 * (1 - hop), 1 - 0.06 * (1 - hop), 1);
  };
};
