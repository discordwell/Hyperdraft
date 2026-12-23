// Sprat: small, silver, and brave in company. With others about, its fin stands up and it swims hard; the last one left
// folds its fin and shakes.

import type { Build } from "./kit.ts";
import { TAU, clamp, fade, gold, ink, ivory, mix, red, sides, silver, times, wine } from "./kit.ts";

const { sin, cos, sqrt, abs, PI } = Math;

export const sprat: Build = (kit) => {
  const { body, joint } = kit;
  kit.tall = 0.62;
  kit.wide = 0.95;
  kit.float = 0.2;
  kit.rest = { health: 1, next0: 1, shoal: 2, company: 2 };
  const back = fade(["#e6f1f6", 0.5, 0.24, 0.16], ["#1f8f98", 0.4, 0.26, 0.08], -9, 11);
  // Head and flank, nose to the left; the tail beats behind a hinge of its own.
  const deep = (t: number) => 19 * sqrt(Math.max(0, 1 - (1 - t * 1.52) ** 2)) * (t < 0.66 ? 1 : 1 - 0.55 * ((t - 0.66) / 0.34) ** 1.4) + 0.2;
  body.skin(back, 28, 24, (u, v) => { const t = v * 0.94, r = deep(t), a = -u * TAU; return [-34 + t * 60, r * sin(a) + 2 * sin(t * 3), r * 0.62 * cos(a)]; }, true);
  body.oval(silver, 22, 2, 0, 5.5, 7, 4);
  const tail = joint(body, 23, 2, 0);
  tail.plume(back, 0.6, [-4, 0, 0, 7.5], [5, 0, 0, 4.6], [10, 0, 0, 3.6]);
  for (const side of sides) {
    tail.plume(fade(red, wine, 10, 32, "x"), 0.3, [7, 0, 0, 3], [17, side * 11, 0, 6.4], [31, side * 23, 0, 0]);
    tail.plume(gold, 0.5, [9, side * 2, 1.4, 0.4], [18, side * 11, 2.2, 0.9], [29, side * 21, 0.6, 0]);
  }
  const fin = joint(body, 2, 17, 0);
  times(5, (i) => fin.plume(i % 2 ? wine : red, 0.3, [-10 + i * 5, -4, 0, 3.4], [-6 + i * 6, 6 + 3 * sin(i * 0.9), 0, 3.2], [2 + i * 6.5, 15 - i * 1.7, 0, 0]));
  fin.plume(gold, 0.6, [-13, -3, 1.4, 0.6], [0, 0, 1.8, 1], [15, -4, 1.4, 0.5]);
  for (const side of sides) {
    const wing = joint(body, -4, -8, side * 11.5);
    times(3, (i) => wing.plume(i === 1 ? gold : red, 0.3, [0, 0, 0, 2.6], [8, -4 - i * 3, side * 3, 3], [17 - i * 2, -5 - i * 6, side * 4, 0]));
    kit.moves(({ time, strike }) => { wing.rotation.z = -0.2 + 0.4 * sin(time * 7 + 1) - 0.7 * strike; wing.rotation.x = side * 0.5; });
  }
  // The gill's brass edge, scales in rows, and the eye, far too big for it.
  body.tube(gold, 14, 6, (t) => [-10 + 5 * sin(t * PI), 2 + 15 * cos(t * PI), 0.8 + 11 * sin(t * PI)], () => 1.05);
  times(12, (i) => { const x = 0 + (i % 4) * 5.4 + (Math.floor(i / 4) % 2) * 2.7, y = 8 - Math.floor(i / 4) * 6.4; body.oval(i % 2 ? silver : ivory, x, y, 11.2 - abs(y) * 0.32 - x * 0.12, 2, 1.5, 0.7); });
  body.star(3, 1, 12.6, 6.4);
  const eye = kit.orb(body, -20, 5.5, 8.6, 9, { slit: 0.42 });
  body.ring(gold, -20, 5.5, 9.4, 10.6, 1.1);
  const jaw = joint(body, -30, -5, 0);
  jaw.plume(silver, 1.3, [6, -1, 0, 4.6], [0, -2, 0, 3.8], [-6, 0, 0, 1.6]);
  body.plume(ink, 1.4, [-24, -5.4, 5, 0.3], [-30, -4.8, 3, 1.1], [-34.6, -3, 0, 0.7]);
  kit.moves(({ time, wind, strike, hit, tell }) => {
    const brave = clamp(tell("shoal") / 2), afraid = 1 - brave, beat = 6 + 3 * brave;
    tail.rotation.y = (0.34 + 0.2 * brave + 0.4 * strike) * sin(time * beat);
    fin.scale.y = mix(0.42, 1.12, brave) + 0.3 * strike - 0.3 * hit;
    fin.rotation.z = -0.36 * afraid;
    jaw.rotation.z = 0.1 + 0.08 * sin(time * 3) + 0.62 * wind - 0.1 * strike;
    eye.scale.setScalar(1 + 0.1 * afraid);
  });
  // They turn as one: every sprat swims to the same clock, the next a breath behind the last.
  kit.stance = ({ time, wind, strike, hit, tell }) => {
    const t = time - 0.13 * tell("nth"), lone = 1 - clamp(tell("shoal") / 2);
    const dart = Math.max(0, sin(t * 0.9)) ** 12, wheel = sin(t * 0.9 + 0.5);
    body.rotation.set(0.12 * sin(t * 1.8), -0.34 + 0.34 * wheel + 0.05 * sin(time * 7), 0.1 * cos(t * 1.8) + 0.18 * strike - 0.3 * wind - 0.4 * hit + 0.035 * lone * sin(time * 31));
    body.position.set(-9 * dart + 8 * wind - 6 * strike, 5 * sin(t * 1.8), 0);
  };
};
