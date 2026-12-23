// The Great Bell: hung from nothing over the water, cracked, with a tongue for a clapper and eyes in the dark of its
// mouth. Every hit sets it ringing harder: it shakes, and what is inside it shows brighter through the crack.

import type { Build, Finish } from "./kit.ts";
import { TAU, bronze, clamp, fade, gold, ink, max, mix, sides, times } from "./kit.ts";

const { sin, cos, abs, PI } = Math;
const INSIDE = 2, FULL = 12;

export const greatBell: Build = (kit) => {
  const { body, joint } = kit;
  kit.wide = 1.3;
  kit.float = 0.02;
  kit.rest = { health: 1, next0: 1 };
  const cast = fade(["#6d3522", 0.7, 0.34, 0.03], ["#f2b04c", 0.74, 0.22, 0.12], 0, 1), blue: Finish = ["#101c58", 0.3, 0.4, 0.09];
  // It turns about its own yoke.
  const yoke = joint(body, 0, 50, 0), bell = joint(yoke, 0, -50, 0);
  const wall = (v: number) => (v < 0.12 ? mix(3, 14, (v / 0.12) ** 0.6) : v < 0.8 ? 14 + 13.4 * ((v - 0.12) / 0.68) ** 1.5 : 27.4 + 16.6 * ((v - 0.8) / 0.2) ** 1.7);
  const high = (v: number) => 40 - 78 * v ** 1.06;
  bell.skin(cast, 72, 40, (u, v) => { const a = u * TAU, r = wall(v); return [r * sin(a), high(v), r * cos(a)]; }, true, (u, v) => 0.45 + 0.4 * v + 0.25 * cos(u * TAU + 0.8) - (v > 0.93 ? 0.3 : 0));
  bell.skin(blue, 60, 14, (u, v) => { const a = -u * TAU, r = wall(0.2 + v * 0.8) * 0.94; return [r * sin(a), high(0.2 + v * 0.8) - 0.4, r * cos(a)]; }, true);
  bell.tube(gold, 64, 8, (t) => [-sin(t * TAU) * 43.4, -38, -cos(t * TAU) * 43.4], () => 2.6);
  for (const [v, r] of [[0.14, 1.3], [0.2, 0.9], [0.7, 1.1], [0.76, 1.5]] as const) bell.tube(v === 0.7 ? bronze : gold, 56, 6, (t) => [-sin(t * TAU) * (wall(v) + 0.6), high(v), -cos(t * TAU) * (wall(v) + 0.6)], () => r);
  // Between the bands, a ring of stars.
  times(12, (i) => { const a = (i / 12) * TAU, r = wall(0.45) + 0.8; if (cos(a) < -0.3) return; const f = joint(bell, sin(a) * r, high(0.45), cos(a) * r); f.rotation.y = a; f.star(0, 0, 0.4, i % 2 ? 5 : 7.4, i % 2 ? bronze : gold); });
  // The crown it was lifted by.
  bell.oval(cast, 0, 41, 0, 9, 4, 9);
  for (const a of [-0.9, 0, 0.9]) bell.plume(gold, 1, [sin(a) * 6, 40, cos(a) * 3, 2.6], [sin(a) * 11, 49, 0, 2.4], [sin(a) * 4, 56, 0, 2.2], [0, 53, 0, 2.4]);
  bell.ring(gold, 0, 56, 0, 5.4, 2.2);
  // The crack, from the lip most of the way up.
  const split: readonly (readonly [number, number])[] = [[0.99, 0.42], [0.88, 0.32], [0.79, 0.46], [0.66, 0.3], [0.56, 0.41], [0.42, 0.27], [0.33, 0.36]];
  const along = (lift: number) => split.map(([v, a]) => [sin(a) * (wall(v) + lift), high(v), cos(a) * (wall(v) + lift)] as const);
  bell.crack(ink, 2.5, ...along(0.1));
  bell.crack(["#174a8c", 0.2, 0.2, 5, INSIDE], 1.3, ...along(1.6));
  // In the dark of its mouth.
  const face = joint(bell, 0, -30, 0);
  face.oval(ink, 0, 2, 0, 30, 6, 30);
  const eyes = joint(face, 0, -5, 12);
  for (const side of sides) {
    eyes.oval(kit.light, side * 13, 0, 4, 7.6, 3.6, 6, side * 0.22);
    eyes.oval(ink, side * 13 - 1.6, -1.8, 7, 1.5, 3.4, 4);
  }
  const clapper = joint(face, 0, 0, 0);
  clapper.plume(bronze, 1, [0, 4, 0, 3], [0, -10, 2, 3.4], [0, -20, 4, 4]);
  const tongue = fade(["#e2566a", 0.1, 0.28, 0.12], ["#8c2440", 0.1, 0.4, 0.05], -30, -4);
  clapper.tube(tongue, 16, 22, (t) => [-2.2 * t * t, -4 - 31 * t, 8 + 8 * sin(t * 1.9)], (t) => 8.6 * sin(0.7 + t * 2.42) ** 0.7 + 0.05, 0.42);
  clapper.plume(["#8c2440", 0.1, 0.4, 0.05], 0.4, [0, -8, 13.6, 0.3], [0, -17, 18.4, 0.9], [-1.4, -28, 18.8, 0.2]);
  clapper.oval(gold, 0, -26, 5, 8.4);
  
  // The sound itself, for as long as it rings.
  const rings = [0, 1, 2].map((i) => {
    const ring = joint(bell, 0, -36, 0);
    ring.tube([i % 2 ? "#50401e" : "#174a8c", 0.3, 0.2, 9, INSIDE], 64, 5, (t) => [-sin(t * TAU) * 44, 0, -cos(t * TAU) * 44], () => 0.6);
    return ring;
  });
  kit.moves(({ time, wind, strike, flares, hit, tell }) => {
    const ringing = clamp(tell("swells") / FULL, 0, 1.3), loud = max(ringing, hit * 0.8, strike), shake = loud * sin(time * 47);
    // Slow between blows: a long swing that hangs at each end.
    const swing = sin(time * 1.15) * (0.13 + 0.1 * ringing);
    yoke.rotation.set(-0.44 - 0.1 * wind + 0.05 * sin(time * 0.57), 0, swing - 0.4 * wind + 0.8 * strike - 0.16 * hit + 0.022 * shake);
    clapper.rotation.set(0.1, 0, -1.7 * (yoke.rotation.z - 0.4 * swing) + 0.5 * sin(time * 1.15 - 1) * (0.5 + ringing) - 0.08 * shake);
    kit.lamps[INSIDE] = (0.1 + 0.9 * ringing + 0.6 * flares + 0.4 * hit) * (1 + 0.15 * sin(time * 9)) * (1 - tell("fallen"));
    eyes.scale.y = max(0.08, (1 - 0.94 * max(0, sin(time * 0.9)) ** 140) * (1 - 0.8 * hit) * (1 + 0.2 * ringing) * (1 - 0.92 * tell("fallen")));
    rings.forEach((ring, i) => {
      const go = (time * (0.9 + 0.5 * ringing) + i / 3) % 1;
      ring.visible = loud > 0.06;
      ring.scale.setScalar(1.02 + go * 0.34 * clamp(loud + 0.2));
      ring.position.y = -36 + (go - 0.3) * 13;
    });
  });
  kit.stance = ({ time, strike, hit }) => {
    body.rotation.set(0, -0.2, 0);
    body.position.set(-6 * strike + 3 * hit, 1.6 * sin(time * 1.15 + PI / 2) - 3 * abs(strike), 0);
  };
};
