// Droplet: what is left of a Moon Drop, twice. A bead of moonlight, silver where it faces you and purple round the rim, that
// cannot hold still.

import type { Build, Finish } from "./kit.ts";
import { TAU, blink, clamp, fade, fire, ink, ivory, max, mix, moon, sides, times, violet } from "./kit.ts";

const { sin, cos, abs, PI } = Math;

export const droplet: Build = (kit) => {
  const { body, joint } = kit;
  kit.tall = 0.68;
  kit.rest = { health: 1, next0: 1 };
  const water = fade(["#6a2fc0", 0.4, 0.14, 0.14], ["#d3dff8", 0.55, 0.1, 0.16], 0, 1);
  const bead = joint(body, 0, -40, 0);
  // Round below, drawn up to a point that lags behind it.
  bead.skin(water, 48, 26, (u, v) => {
    const a = u * TAU, p = v * PI, r = 33 * sin(p) ** (v < 0.5 ? 1.5 : 0.92), up = v < 0.5 ? mix(33, 78, cos(p) ** 1.25) : 33 + 33 * cos(p);
    return [r * sin(a) + 9 * max(0, cos(p)) ** 3, up, r * cos(a)];
  }, true, (u, v) => 1.32 * max(0, cos(u * TAU + 0.34)) ** 1.5 * sin(v * PI) ** 0.7 - 0.05 - 0.4 * v ** 4);
  bead.oval(fire, -15, 47, 23, 3.6, 5.4, 1.6, -0.5);
  bead.oval(fire, -20, 38, 24, 1.4, 1.9, 1);
  // The moon it came out of had one like this.
  bead.crescent(ivory, 11, 84, 0, 9, 0.36, -0.4, 5);
  const face = joint(bead, -2, 30, 28);
  const eyes = joint(face, 0, 3, 0);
  for (const side of sides) {
    face.oval(ink, side * 11.4, 3, 1.6, 7.4, 8.6, 3.4, side * 0.12);
    eyes.oval(moon, side * 11.4, 0.4, 4, 5.2, 6.2, 2.4, side * 0.12);
    eyes.oval(ink, side * 11.4 - 1, -0.4, 6.2, 2, 3.4, 0.8);
    eyes.oval(fire, side * 11.4 - 2, 2.6, 6.8, 1.1);
    face.plume(violet, 0.6, [side * 4.6, 14.6, 1.6, 0.3], [side * 10.6, 14.4, 3, 1.3], [side * 18, 10.6, 0, 0.3]);
  }
  const mouth = joint(face, -1, -8.6, 4);
  mouth.oval(ink, 0, 0, 0, 3.6, 2.6, 1.4);
  mouth.oval(["#c04a92", 0.05, 0.3, 0.2], 0, -1, 0.8, 2, 1.1, 0.9);
  const beads = [0, 1, 2].map((i) => { const b = joint(body, 0, 0, 0); b.oval(["#cfdcfa", 0.5, 0.12, 0.3], 0, 0, 0, 4.2 - i); b.oval(fire, -1.2, 1.4, 3 - i * 0.7, 0.8); return b; });
  kit.moves(({ time, wind, strike, hit, move, tell }) => {
    const nth = tell("nth"), t = time * 1.15 + nth * 0.5, hop = abs(sin(t * PI)), land = (1 - hop) ** 4, burst = move === 1 ? strike : 0, fallen = tell("fallen"), fresh = tell("fresh");
    // It lands flat, springs up long, and shivers all the while.
    const shake = 0.012 * sin(time * 31) * (1 + 3 * hit + 2 * wind), tall = 1 - 0.2 * land + 0.09 * hop - 0.26 * wind + 0.2 * strike - 0.22 * hit - 0.8 * fallen + 0.3 * fresh + shake;
    bead.scale.set((1 / tall ** 0.6) * (1 + 0.12 * burst), tall, (1 / tall ** 0.6) * (1 + 0.12 * burst));
    bead.position.set(0, -40 + 13 * hop * (1 - wind) + 8 * strike, 0);
    bead.rotation.z = 0.07 * sin(t * TAU) + 0.1 * wind + 0.2 * strike - 0.2 * hit;
    face.position.set(-3 - 2 * strike, 30 + 2 * hop - 2 * wind, 28);
    eyes.scale.y = max(0.07, (1 - 0.92 * blink(time * 1.3, nth)) * (1 - 0.85 * hit) * (1 - 0.95 * fallen) * (1 + 0.14 * wind));
    mouth.scale.set(1 + 0.8 * strike, 0.6 + 0.35 * abs(sin(time * 6)) + 1.6 * strike + 0.8 * hit, 1);
    times(3, (i) => {
      const a = time * (0.9 + 0.2 * i) + i * 2.1, out = 36 + 4 * sin(time * 2 + i) + 26 * max(burst, 0.7 * hit, fallen);
      beads[i]!.position.set(cos(a) * out, -14 + 16 * i + 6 * sin(a * 1.4) + 9 * hop, sin(a) * 18);
      beads[i]!.scale.setScalar(clamp(1 - 0.6 * fallen));
    });
  });
  kit.stance = ({ time, strike, hit }) => {
    body.rotation.set(0.04, -0.3 + 0.06 * sin(time * 0.9), 0);
    body.position.set(-13 * strike + 5 * hit, 0, 0);
  };
};
