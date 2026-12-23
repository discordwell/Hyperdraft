// The Mourner: a gown bowed over the water, and in the hood a silver moon in profile, weeping. Its beads hide its face until
// somebody dies; with each death they lift higher and the face burns brighter.

import type { Build, Finish, P2 } from "./kit.ts";
import { TAU, clamp, fade, ink, max, mix, ramp, sides, silver, times } from "./kit.ts";

const { sin, cos, abs, PI } = Math;
const FACE = 2, GAZE = 3;

export const mourner: Build = (kit) => {
  const { body, joint } = kit;
  kit.wide = 1.24;
  kit.rest = { health: 1, next0: 1 };
  const crape = fade(["#0b0718", 0.1, 0.6, 0.02], ["#3f2676", 0.14, 0.42, 0.08], 0, 1), sheer = fade(["#1d1040", 0.1, 0.5, 0.03], ["#7f52c8", 0.14, 0.38, 0.16], 0, 1), jet: Finish = ["#2a2140", 0.5, 0.14, 0.05], face: Finish = ["#cddaf6", 0.42, 0.2, 0.62, FACE];
  // A bell of a gown, in tiers, with a train.
  const gown = joint(body, 9, -48, 0);
  times(3, (k) => {
    const top = 62 - k * 17, foot = 34 - k * 17, r0 = 9 + k * 6.4, r1 = 19 + k * 7;
    gown.skin(k === 1 ? sheer : crape, 60, 9, (u, v) => {
      const a = u * TAU, r = mix(r0, r1, v ** 1.2) * (1 + 0.05 * v * sin(a * 9 + k)), train = k === 2 ? 15 * v * v * max(0, sin(a)) ** 2 : 0;
      return [r * sin(a) + train, mix(top, foot, v) + 1.6 * v * abs(sin(a * 4.5 + k / 2)), r * 0.8 * cos(a)];
    }, true, (u, v) => 0.72 - 0.35 * v + 0.35 * sin(u * TAU * 9 + k) * v);
    gown.tube(k === 1 ? silver : sheer.to, 72, 4, (t) => { const a = -t * TAU, r = r1 * (1 + 0.05 * sin(a * 9 + k)), train = k === 2 ? 15 * max(0, sin(a)) ** 2 : 0; return [r * sin(a) + train, foot + 1.6 * abs(sin(a * 4.5 + k / 2)), r * 0.8 * cos(a)]; }, () => 0.5);
  });
  const chest = joint(body, 8, 12, 0);
  chest.tube(crape, 12, 24, (t) => [-7 * t * t, -4 + 27 * t, 0], (t) => mix(10, 12.4, sin(t * 2.6)) * (t > 0.9 ? 0.8 : 1), 0.85, (_, a) => 0.6 + 0.3 * cos(a));
  // Shawl and jet beads.
  chest.skin(sheer, 48, 9, (u, v) => { const a = u * TAU, r = mix(8, 19.6, v ** 0.8); return [-6 + 5 * v + r * sin(a), 22 - 23 * v - 3 * abs(sin(a * 3)) * v, r * 0.84 * cos(a)]; }, true, (u, v) => 0.7 - 0.4 * v + 0.3 * sin(u * TAU * 6) * v);
  times(9, (i) => { const a = (i - 4) * 0.34 - 0.5; chest.oval(i === 4 ? silver : jet, -4 + 13 * sin(a), 11 - 7 * cos((i - 4) * 0.36), 12 * cos(a), i === 4 ? 2.6 : 1.7); });
  // The head hangs from the shoulders, a waning moon looking left.
  const neck = joint(chest, -7, 21, 0), head = joint(neck, -7, 10, 0);
  neck.plume(jet, 1, [2, -3, 0, 5], [-1, 4, 0, 3.6], [-6, 9, 0, 3.4]);
  const R = 21, N = 22;
  const profile: P2[] = [];
  for (let i = 0; i <= N; i++) { const a = PI * 0.56 - (i / N) * PI * 1.12; profile.push([R * cos(a), R * sin(a)]); }
  // Up the front of it: chin, lips, nose, brow.
  profile.push([-6.5, -18.6], [-7.6, -14.8], [-4.6, -12.2], [-6.8, -10], [-4.4, -8.4], [-6.4, -6.2], [-4.4, -4.6], [-10.6, -1.6], [-4.4, 5.6], [-3, 8.6], [-5.2, 12.4], [-6.2, 17]);
  head.slab(face, [...profile].reverse(), 5, 10, 2.6);
  head.crescent(["#8fa3d4", 0.4, 0.3, 0.3, FACE], 0.6, 0, 4.4, 18.6, 0.17, 0, 2);
  head.oval(ink, 1.6, 2.6, 5, 4.4, 2, 1);
  const eye = joint(head, 1, 2.4, 6);
  eye.oval(["#fff6cf", 0.1, 0.2, 1.8, GAZE], 0, 0, 0, 3.4, 1.7, 1);
  eye.oval(ink, -1.4, 0, 0.8, 0.8, 1.4, 0.4);
  const lid = joint(head, 1.4, 2.6, 6.2);
  lid.plume(["#8fa3d4", 0.4, 0.3, 0.3, FACE], 0.7, [-4.8, -0.4, 0, 0.5], [0, 1.4, 0.8, 1.7], [5, -0.6, 0, 0.5]);
  times(3, (i) => lid.plume(ink, 1, [-2.4 + i * 2, -0.6, 1, 0.35], [-3.4 + i * 2.2, -3.4, 1.4, 0]));
  head.plume(ink, 0.6, [-4.6, 7.6, 5.4, 0.3], [0.6, 9, 5.8, 0.8], [6, 6.6, 5.4, 0.2]);
  head.plume(ink, 0.6, [-5.6, -9.2, 5.4, 0.5], [-2, -9.8, 5.6, 0.5], [0.6, -11.2, 5.4, 0.1]);
  head.oval(["#8fe0ff", 0.2, 0.08, 0.9], 1.4, -3.8, 6.4, 1.3, 2.4, 1);
  const tear = joint(head, 1.6, -8, 6.4);
  tear.oval(["#8fe0ff", 0.2, 0.08, 0.9], 0, 0, 0, 1.1, 1.9, 0.9);
  // The hood and the veil down its back.
  head.skin(crape, 40, 12, (u, v) => { const a = (u - 0.5) * PI * 1.36 + 0.42, r = 24.4 + 1.2 * sin(u * 25) * v, z = (v - 0.5) * 2; return [r * sin(a) + 1, r * cos(a) + 1, z * 13 * (1 - 0.1 * z * z)]; }, false, (u, v) => 0.5 + 0.5 * v + 0.16 * sin(u * 25));
  head.skin(crape, 24, 8, (u, v) => { const a = (u - 0.5) * PI * 1.36 + 0.42, r = mix(24.4, 3, v); return [r * sin(a) + 1, r * cos(a) + 1, -12]; }, false, () => 0.2);
  head.tube(silver, 44, 6, (t) => { const a = (t - 0.5) * PI * 1.36 + 0.42; return [24.6 * sin(a) + 1, 24.6 * cos(a) + 1, 12]; }, () => 0.9);
  times(7, (i) => { const a = (i / 6 - 0.5) * PI * 1.1 + 0.24; head.star(27 * sin(a) + 1, 27 * cos(a) + 1, 11, i === 3 ? 7 : 4.6, i === 3 ? ["#fff3d4", 0.2, 0.2, 0.9, FACE] : silver); });
  const veil = joint(head, 15, 12, -4);
  veil.skin(sheer, 26, 18, (u, v) => { const k = (u - 0.5) * 2, w = mix(9, 21, v); return [6 + 20 * v ** 0.8 + k * w * 0.62 + 3 * sin(v * 5), 8 - 84 * v * (0.86 + 0.14 * abs(sin(u * PI * 3))), -6 + k * 7 + 2 * sin(u * 18) * v]; }, false, (u, v) => 0.5 - 0.35 * v + 0.35 * sin(u * 18) * (0.3 + v));
  // Beads before the face, hung from the edge of the hood.
  const beads = joint(head, -5, 20, 9);
  times(6, (i) => { const x = -9 + i * 4.4, long = 6 + (i % 2); times(long, (k) => beads.oval(k === long - 1 ? silver : k % 3 === 2 ? sheer.to : jet, x, -2 - k * 4.6 + 1.6 * abs(i - 2.5) * 0.5, 1.4 * sin(i * 2), k === long - 1 ? 1.9 : 1.25)); });
  beads.plume(silver, 0.7, [-12, 0, 0, 0.6], [0, 1.6, 1, 1], [15, 0, 0, 0.6]);
  // Sleeves that reach the water before its hands do anything.
  const arms = sides.map((side) => {
    const arm = joint(chest, -3 + (side === -1 ? -1 : 6), 15, side * 11), fore = joint(arm, -14, -15, side * 2), hand = joint(fore, -16, 3, 0);
    arm.plume(side === 1 ? crape.to : crape.from, 0.9, [2, 2, 0, 5.6], [-7, -6, 1, 5], [-14, -15, 2 * side, 4.8]);
    fore.plume(side === 1 ? crape.to : crape.from, 0.9, [0, 0, 0, 4.8], [-8, 0, 0, 4.6], [-14, 2, 0, 5]);
    const paint = side === 1 ? sheer : crape;
    fore.skin(paint, 18, 14, (u, v) => [mix(3, -15, u) + 4 * sin(v * 2.4) + 9 * v * v, mix(0, 2, u) - v * (46 + 9 * u) * (0.88 + 0.12 * abs(sin(u * PI * 2.5))), 3 * sin(u * 11 + v) * v], false, (u, v) => 0.8 - 0.55 * v + 0.25 * sin(u * 11 + v) * v);
    fore.tube(silver, 26, 5, (t) => [-15 + 4 * sin(t * 2.4) + 9 * t * t, 2 - t * 55 * 0.88 * 1.08, 3 * sin(11 + t) * t], () => 0.6);
    hand.plume(["#cddaf6", 0.42, 0.2, 0.16], 0.8, [3, -1, 0, 1.6], [-1, 0, 0, 2.6], [-4, -0.6, 0, 1.8]);
    times(4, (i) => hand.plume(["#cddaf6", 0.42, 0.2, 0.16], 1, [-3, 1.2 - i, (i - 1.5) * 1, 1], [-8, 1.6 - i * 1.7, (i - 1.5) * 1.3, 0.8], [-13 + i, -1 - i * 2.2, (i - 1.5) * 1.3, 0]));
    return { arm, fore, hand, side };
  });
  kit.moves(({ time, wind, strike, flares, hit, move, tell }) => {
    const grief = clamp(tell("flame") / 8), burning = ramp(tell("flame"), 0, 4), fallen = tell("fallen"), wail = move === 2 ? strike : 0, rock = sin(time * 0.95);
    const lift = clamp(0.62 * burning + 0.3 * grief + 0.8 * strike + 0.25 * wind);
    kit.lamps[FACE] = (0.55 + 0.7 * burning + 0.8 * grief + 0.5 * flares) * (1 + 0.05 * sin(time * 6) * burning) * (1 - 0.8 * fallen);
    kit.lamps[GAZE] = (0.35 + 0.65 * burning + 0.5 * flares) * (1 - fallen);
    beads.rotation.set(-0.5 * lift, 0, -0.5 * wail + 0.05 * sin(time * 1.4) + 0.12 * rock);
    beads.scale.y = 1 - 0.82 * lift;
    beads.position.y = 20 + 1.6 * lift;
    eye.scale.y = max(0.08, (0.3 + 0.8 * burning + 0.5 * strike) * (1 - 0.9 * hit) * (1 - 0.95 * fallen));
    lid.position.y = 2 + 2.2 * clamp(burning + strike);
    const drop = (time * 0.55) % 1;
    tear.position.set(1.6 - 1.6 * drop, -5 - 11 * drop * drop, 6.4);
    tear.scale.setScalar(sin(drop * PI) ** 0.5 * (1 - 0.8 * burning) + 0.01);
    chest.rotation.z = 0.12 + 0.07 * rock - 0.2 * grief - 0.3 * wind + 0.32 * strike * (move === 0 ? 0.4 : 1) - 0.18 * hit;
    neck.rotation.z = 0.14 + 0.05 * sin(time * 0.95 - 0.5) - 0.3 * burning - 0.24 * wind + 0.1 * strike;
    head.rotation.z = -0.45 * wail + 0.06 * sin(time * 0.95 - 0.9);
    veil.rotation.z = 0.05 * sin(time * 1.1) + 0.5 * lift * 0.5 - 0.3 * chest.rotation.z + 0.2 * hit;
    arms.forEach(({ arm, fore, hand, side }) => {
      const late = sin(time * 0.95 - 0.8 - side * 0.3);
      arm.rotation.set(0, 0, 0.05 * late - 0.8 * wind - 0.55 * wail - 0.7 * strike * (side === 1 ? 1 : 0.5) + 0.12 * hit);
      fore.rotation.z = -0.1 + 0.05 * late - 0.3 * wind + 0.5 * strike;
      hand.rotation.z = 0.1 * late + 0.5 * wind - 0.4 * strike;
    });
    gown.scale.x = 1 + 0.02 * rock;
  });
  kit.stance = ({ time, wind, strike, hit }) => {
    body.rotation.set(0.04, -0.26, 0.05 * sin(time * 0.95) - 0.06 * wind + 0.12 * strike - 0.1 * hit);
    body.position.set(-9 * strike + 4 * wind, 0, 0);
  };
};
