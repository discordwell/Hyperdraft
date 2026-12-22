// Lamprey: a long coil with a round mouth on the end of it. Along its neck are seven gold lights, one behind another; they
// fill as it feeds, and stay dark if it goes hungry.

import type { Build, Finish, Part } from "./kit.ts";
import { TAU, amber, clamp, fade, gold, ink, max, mix, moon, ramp, sides, silver, times } from "./kit.ts";

const { sin, cos, abs, PI } = Math;
const GILLS = 2, JOINTS = 6;
/** The neck's own bend, joint by joint, from the coil up. */
const BEND = [0.3, 0.12, -0.18, -0.4, -0.52, -0.42] as const;

export const lamprey: Build = (kit) => {
  const { body, joint } = kit;
  kit.wide = 1.24;
  kit.rest = { health: 1, next0: 1 };
  const slick = fade(["#140c2c", 0.36, 0.22, 0.03], ["#6f45c4", 0.34, 0.16, 0.11], 0, 1), belly: Finish = ["#b9a3dc", 0.16, 0.26, 0.13], fin = fade(["#2a1454", 0.16, 0.36, 0.05], ["#b46cf0", 0.18, 0.26, 0.2], 0, 1);
  const coat = (t: number, a: number) => 0.42 + 0.5 * cos(a) + 0.1 * sin(t * 40 + sin(a * 3) * 2);
  // One and a half turns of it lie on the water.
  const coil = joint(body, 6, -38, 0);
  const lie = (t: number): readonly [number, number, number] => { const a = -0.5 - t * TAU * 1.42, r = mix(17, 36, t); return [r * cos(a) + 4 * t, 12 * (1 - t) ** 1.6 - 2 + 15 * ramp(t, 0.86, 1.02), r * 0.52 * sin(a)]; };
  coil.tube(slick, 76, 16, lie, (t) => mix(10.6, 1, t ** 1.7), 1, coat);
  coil.tube(fin, 60, 4, (t) => { const [x, y, z] = lie(0.12 + 0.88 * t); return [x, y + mix(10.6, 1, (0.12 + 0.88 * t) ** 1.7) + 1.6, z]; }, (t) => 2.2 + 1 * sin(t * 60) - 1.2 * t, 0.4, (t) => 0.5 + 0.5 * sin(t * 60));
  const tip = lie(1);
  coil.plume(fin.to, 0.24, [tip[0] - 1, tip[1] - 2, tip[2], 1.4], [tip[0] + 3, tip[1] + 6, tip[2], 4], [tip[0] - 1, tip[1] + 15, tip[2], 0]);
  // The neck stands up out of the middle of the coil.
  const neck: Part[] = [];
  let last = joint(body, 7, -30, 6);
  times(JOINTS, (i) => {
    const r0 = 10.6 - i * 0.42, r1 = 10.6 - (i + 1) * 0.42;
    last.tube(slick, 6, 18, (t) => [0, 11.6 * t, 0], (t) => mix(r0, r1, t), 0.96, (t, a) => 0.5 + 0.4 * sin(a) + 0.1 * sin(t * 11));
    last.oval(["#3f2780", 0.35, 0.2, 0.07], 0, 11.6, 0, r1 * 0.985, r1 * 0.985, r1 * 0.94);
    // Paler down its front, ribbed.
    times(3, (k) => last.oval(belly, -r0 * 0.72, 2 + k * 3.8, 1.5, r0 * 0.36, 1.9, r0 * 0.62, -0.1));
    last.skin(fin, 5, 3, (u, v) => [r0 * 0.86 + v * (5 + 1.8 * sin(u * PI)), 11.8 * u, 0.8 * sin(u * 8) * v], false, (u, v) => 0.2 + 0.7 * v);
    neck.push(last);
    last = joint(last, 0, 11.6, 0);
  });
  times(7, (i) => {
    const part = neck[Math.min(5, 1 + ((i * 0.72) | 0))]!, y = 1.6 + ((i * 0.72) % 1) * 11.6;
    part.oval(ink, 1.8, y, 9, 3.3, 3.5, 1.6);
    part.oval(amber(GILLS + i), 1.8, y, 10, 2.4, 2.6, 1.6);
    part.ring(gold, 1.8, y, 10, 2.9, 0.55);
  });
  // A head that is only a mouth: a funnel, and teeth in rings all the way in.
  const head = joint(last, 0, 2, 0);
  head.skin(slick, 40, 14, (u, v) => { const a = -u * TAU, r = mix(8, 17.6, v ** 1.8); return [7 - 25 * v, r * cos(a) * (1 + 0.04 * cos(a * 9) * v), r * sin(a)]; }, true, (u, v) => 0.5 + 0.46 * cos(u * TAU) - 0.1 * v);
  head.oval(slick.to, 6, 0, 0, 8.6, 8.4, 8);
  head.tube(["#c069a8", 0.1, 0.24, 0.16], 44, 9, (t) => [-18.4 + 0.8 * sin(t * TAU * 9), 17.4 * cos(t * TAU), 17.4 * sin(t * TAU)], (t) => 2.7 + 0.5 * sin(t * TAU * 9));
  const gullet = joint(head, -17, 0, 0);
  gullet.skin(fade(["#1a0716", 0.05, 0.6, 0.02], ["#a33a68", 0.05, 0.3, 0.14], 0, 1), 36, 8, (u, v) => { const a = u * TAU, r = mix(16.4, 3, v); return [13 * v ** 1.3, r * cos(a), r * sin(a)]; }, true, (_, v) => 1 - v * 1.1);
  gullet.oval(ink, 12, 0, 0, 2, 4, 4);
  const rows = ([[14.8, 0.4, 16, 6.4], [10.6, 3.4, 12, 5.2], [6.6, 7, 8, 4]] as const).map(([r, x, n, long], k) => {
    const row = joint(gullet, x, 0, 0);
    times(n, (i) => { const a = ((i + k * 0.5) / n) * TAU, y = cos(a), z = sin(a); row.plume(silver, 1, [0.6, r * y, r * z, 1.5], [-2.4, (r - long * 0.3) * y, (r - long * 0.3) * z, 1.1], [-3.4, (r - long) * y, (r - long) * z, 0]); });
    return row;
  });
  const eyes = joint(head, 0, 6.4, 0);
  for (const side of sides) {
    head.oval(ink, 0, 6.2, side * 7.4, 4.6, 4.2, 3.4);
    eyes.oval(moon, -0.4, 0, side * 9.4, 3, 2.7, 1.9);
    eyes.oval(ink, -1.2, 0, side * 11, 0.8, 2, 0.5);
    head.plume(fin.to, 0.6, [-7, 9.6, side * 8, 0.6], [0, 11.6, side * 8.6, 2], [7, 9.6, side * 6.6, 0.6]);
  }
  kit.moves(({ time, wind, strike, hit, move, tell }) => {
    const fed = tell("fed"), fallen = tell("fallen"), gnaw = move === 1 ? strike : 0;
    times(7, (i) => {
      const swallow = max(0, sin(fed * PI - i * 0.12));
      kit.lamps[GILLS + i] = (0.06 + 0.05 * sin(time * 2 - i * 0.7) + 1.15 * ramp(fed * 1.35, (6 - i) / 9, (6 - i) / 9 + 0.3) * (0.85 + 0.15 * sin(time * 8 - i)) + 0.12 * swallow * fed) * (1 - fallen);
    });
    neck.forEach((part, i) => {
      const k = i / (JOINTS - 1), wave = 0.07 * sin(time * 1.5 - i * 0.8), rear = [-0.24, -0.26, -0.12, 0.1, 0.24, 0.3][i]!, reach = [0.52, 0.34, 0.2, 0, -0.06, 0.02][i]!;
      part.rotation.set(0.05 * cos(time * 1.1 - i * 0.6), 0, -BEND[i]! + wave + rear * wind + reach * strike - 0.1 * hit * (1 + k) + 0.16 * fallen + 0.05 * gnaw * sin(time * 26 - i));
      // What it takes goes down it in a lump.
      const lump = max(0, 1 - abs(k - fed) * 4) * (fed > 0.02 ? 1 : 0);
      part.scale.set(1 + 0.16 * lump, 1, 1 + 0.16 * lump);
    });
    head.rotation.set(0, 0.62 - 0.4 * strike, 0.1 * sin(time * 1.5 - 5) + 0.1 * wind);
    head.scale.setScalar(1 + 0.12 * wind + 0.1 * strike - 0.1 * hit);
    const chew = 0.5 + 0.5 * sin(time * (2.2 + 14 * gnaw));
    gullet.scale.set(1, 0.92 + 0.08 * chew + 0.06 * wind, 0.92 + 0.08 * chew + 0.06 * wind);
    rows.forEach((row, i) => { row.rotation.x = (i % 2 ? -1 : 1) * (time * 0.35 + 5 * strike); row.position.x = [0.4, 3.4, 7][i]! - 3 * strike - 1.4 * chew * (i + 1) * 0.5; });
    eyes.scale.y = max(0.08, (1 - 0.92 * max(0, sin(time * 1.1)) ** 160) * (1 - 0.88 * hit) * (1 - 0.95 * fallen));
    coil.rotation.y = 0.06 * sin(time * 0.75);
  });
  kit.stance = ({ time, wind, strike, hit }) => {
    body.rotation.set(0.24, -0.1 + 0.05 * sin(time * 0.7), 0);
    body.position.set(6 * wind - 14 * strike + 3 * hit, 0, 0);
    body.scale.set(1, 1 + 0.015 * sin(time * 1.5), 1);
  };
};
