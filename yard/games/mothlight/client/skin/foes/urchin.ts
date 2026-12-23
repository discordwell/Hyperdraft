// Black Urchin: spines first, and somewhere behind them a star of a mouth. Touch it and they jab.

import type { Build, Finish } from "./kit.ts";
import { TAU, bronze, clamp, dice, fade, gold, ink, max, sides, times } from "./kit.ts";

const { sin, cos, abs, sqrt, PI } = Math;
const GLOW = 2;

export const urchin: Build = (kit) => {
  const { body, joint } = kit;
  kit.wide = 1.2;
  kit.rest = { health: 1, next0: 1, spines: 3 };
  const black: Finish = ["#0f0b20", 0.4, 0.22, 0.02], spine = fade(["#2b1a5c", 0.42, 0.26, 0.05], ["#d6e2f7", 0.6, 0.2, 0.3], 0, 1), light: Finish = ["#a34dff", 0.1, 0.2, 1.7, GLOW];
  const ball = joint(body, 0, 0, 0), shell = joint(ball, 0, 0, 0), roll = dice(5);
  shell.oval(black, 0, 0, 0, 23, 22, 21);
  // Spines all round but where it looks out, long ones between short ones, in two sets that never move quite together.
  const sets = [joint(ball, 0, 0, 0), joint(ball, 0, 0, 0)], N = 150;
  times(N, (i) => {
    const h = 1 - ((i + 0.5) / N) * 2, a = i * 2.39996, r = sqrt(1 - h * h), x = r * cos(a), y = r * sin(a), z = h;
    if (z > 0.72 || z < -0.72) return;
    const long = (i % 3 === 0 ? 48 : i % 3 === 1 ? 40 : 31) + roll() * 4, out = 1 + 0.12 * (0.5 - abs(z)), wire = i % 3 === 0 ? 2.3 : 1.8;
    sets[i % 2]!.tube(spine, 7, 6, (t) => { const d = 17 + (long - 17) * t; return [x * d * out, y * d * out, z * d * (z > 0 ? 0.92 : 0.8)]; }, (t) => wire * (1 - t) ** 0.8 + 0.02, 1, (t) => clamp((t - 0.42) * 2.6));
  });
  times(34, (i) => {
    const h = 0.86 - ((i + 0.5) / 34) * 1.5, a = i * 2.39996 + 0.7, r = sqrt(1 - h * h);
    shell.oval(light, 22.6 * r * cos(a), 21.6 * r * sin(a), 20.6 * h, 2.2, 2.2, 1.6);
  });
  // The face it keeps toward you as the rest of it rolls.
  const face = joint(body, 0, 0, 0);
  face.oval(black, 0, 0, 9, 17, 16.4, 14);
  const eyes = kit.gaze(face, 7, 20, 7.6, 5.4, { brow: 1.2, lid: bronze });
  eyes.position.x = 0;
  const petals = Array.from({ length: 5 }, (_, i) => {
    const a = (i / 5) * TAU + PI / 2, p = joint(face, 0, -6, 21.4);
    p.rotation.z = a;
    p.plume(gold, 0.5, [0.6, 0, 1.6, 2.4], [5, 0, 1.4, 2.5], [10.6, 0, -1.4, 0]);
    p.plume(["#fff3d4", 0.2, 0.2, 0.4], 0.7, [3, 0, 2.6, 1.1], [0.2, 0, 3.4, 0]);
    return p;
  });
  face.oval(ink, 0, -6, 20.6, 5.4, 5.4, 1.4);
  face.oval(light, 0, -6, 21.4, 2.4, 2.4, 0.8);
  for (const side of sides) face.oval(light, side * 14.4, -4, 16, 1.6);
  kit.moves(({ time, wind, strike, flares, hit, move, tell }) => {
    const roller = move === 1 ? 0 : strike, bristle = move === 1 ? strike + 0.5 * wind : 0, fallen = tell("fallen"), out = max(hit, bristle);
    // It rocks on its points; to strike, it comes over and over.
    ball.rotation.z = 0.42 * sin(time * 0.8) - 0.5 * wind + 3.4 * roller;
    ball.rotation.x = 0.1 * sin(time * 1.1);
    sets.forEach((set, i) => {
      const alive = 0.025 * sin(time * (2.3 + i) + i * 2);
      set.scale.setScalar(clamp(0.94 + alive - 0.13 * wind * (move === 1 ? 1 : 0.6) + (i ? 0.3 : 0.36) * out - 0.35 * fallen, 0.3, 1.36));
      set.rotation.z = (i ? 1 : -1) * (0.04 * sin(time * 1.7) + 0.05 * out);
    });
    kit.lamps[GLOW] = (0.5 + 0.18 * sin(time * 2) + 0.9 * out + 0.6 * flares) * (1 - fallen);
    petals.forEach((p, i) => {
      const a = (i / 5) * TAU + PI / 2, open = 0.5 + 0.5 * sin(time * 2.4 + i * 0.4) + 3 * max(strike, hit) + 1.2 * wind;
      p.position.set(cos(a) * open, -6 + sin(a) * open, 21.4);
    });
    face.position.set(-2 - 3 * strike, 1.4 * sin(time * 1.6), 2);
    face.rotation.z = 0.1 * sin(time * 0.8) + 0.2 * strike;
  });
  kit.stance = ({ time, wind, strike, hit }) => {
    body.rotation.set(0.05, -0.24 + 0.05 * sin(time * 0.7), 0);
    body.position.set(4 * sin(time * 0.8 + PI) + 9 * wind - 22 * strike + 4 * hit, 2 * abs(sin(time * 1.6)) + 7 * sin(clamp(strike) * PI), 0);
  };
};
