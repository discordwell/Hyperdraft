// Bellows: a puffer fish made like a fireplace bellows. Two boards are joined at its brass nozzle, with red leather in
// pleats between, and its face is on the leather. Every hit pumps it fuller: the boards swing apart, the pleats pull
// tight and its spines stand out.

import type { Build, Finish } from "./kit.ts";
import { TAU, bronze, clamp, fade, gold, ink, ivory, mix, sides, teal, times } from "./kit.ts";

const { sin, cos, atan, abs, PI, sqrt } = Math;
/** How high the bag stands at its middle, how much more toward the tail, and the pleats in it. */
const HIGH = 21, SLOPE = 0.24, PLEATS = 6;
/** How much of its swell a hit's worth of `swells` is: full at four hits. */
const FULL = 12;

export const bellows: Build = (kit) => {
  const { body, joint } = kit;
  kit.float = 0.05;
  kit.tall = 0.86;
  kit.rest = { health: 1, next0: 1 };
  const leather = fade(["#5d1310", 0.06, 0.55, 0.02], ["#ee4a2a", 0.14, 0.34, 0.1], 0, 1), wood: Finish = ["#1c4c66", 0.1, 0.72, 0.05];
  const bag = joint(body, 0, 0, 0), spines = joint(body, 0, 0, 0), face = joint(body, -7, -1, 24);
  const full = { now: 1 };
  // The pump comes first: all else is set by how full it is.
  kit.moves(({ time, wind, strike, hit, move, tell }) => {
    const breath = 0.5 + 0.5 * sin(time * 1.6), swell = clamp(tell("swells") / FULL, 0, 1.25), blow = move === 0 ? strike : move === 2 ? 1.35 * strike : 0, gulp = move === 1 ? strike : 0;
    full.now = Math.max(0.3, 0.86 + 0.08 * breath + 0.7 * swell + 0.18 * wind + 0.22 * gulp + 0.12 * hit - 0.55 * blow);
    bag.scale.set(1 + 0.12 * swell, full.now, 1 + 0.3 * swell + 0.06 * breath + 0.1 * wind - 0.16 * blow);
    spines.scale.set(bag.scale.x, full.now, bag.scale.z * mix(0.8, 1.14, clamp(swell * 1.5 + hit)));
    face.position.z = 24 * bag.scale.z - 1;
  });
  /** The boards' shape from above: drawn to a point at the nozzle, round at the tail. */
  const plan = (a: number): readonly [x: number, z: number] => { const x = sin(a); return [4 + 35 * x, 25 * cos(a) * (0.7 + 0.3 * x) * (1 - 0.12 * x * x)]; };
  const fold = (v: number) => abs(((v * PLEATS + 0.5) % 1) * 2 - 1);
  /** A point of the leather: `a` round it, `v` from its top board to its bottom one. */
  const leaf = (a: number, v: number): readonly [number, number, number] => {
    const [x, z] = plan(a), r = 0.86 + 0.16 * sin(v * PI) + 0.085 * fold(v);
    return [4 + (x - 4) * r, (1 - 2 * v) * (HIGH + SLOPE * x), z * r];
  };
  bag.skin(leather, 60, PLEATS * 6, (u, v) => leaf(u * TAU, v), true, (_, v) => fold(v) ** 0.8);
  times(PLEATS - 1, (i) => times(9, (k) => {
    const a = -1.25 + (k + (i % 2) * 0.5) * 0.32, v = (i + 1) / PLEATS, [x, y, z] = leaf(a, v), far = Math.hypot(x - 4, z);
    // Not on its face.
    if (abs(x + 7) < 21 && abs(y + 1) < 9) return;
    const [ox, oz] = [(x - 4) / far, z / far];
    spines.plume(k % 2 ? gold : ivory, 1, [x - ox, y, z - oz * 3, 1.7], [x + ox * 4, y * 1.04, z + oz * 4, 1.1], [x + ox * 10, y * 1.12, z + oz * 9, 0]);
  }));
  for (const side of sides) {
    const board = joint(body, 0, 0, 0);
    const plate = (grow: number, lift: number) => (u: number, v: number): readonly [number, number, number] => {
      const [x, z] = plan(PI * (v - 0.5)), w = (u * 2 - 1) * z * grow;
      return [4 + (x - 4) * grow, side * (lift - 3 * (w / 25) ** 2), side * w];
    };
    board.skin(wood, 14, 24, plate(1.1, 6));
    board.skin(ink, 14, 24, (u, v) => { const [x, y, z] = plate(1.1, 1.4)(1 - u, v); return [x, y, z]; });
    board.tube(gold, 52, 7, (t) => { const [x, z] = plan(t * TAU); return [4 + (x - 4) * 1.1, side * (3.4 - 2.6 * (z / 25) ** 2), z * 1.12]; }, () => 2.2);
    times(5, (i) => { const [x, z] = plan(-0.9 + i * 0.45); board.oval(gold, 4 + (x - 4) * 0.94, side * (5.4 - 2.4 * (z / 25) ** 2), z * 0.94, 1.7, 1.2, 1.7); });
    // The handles are its tail.
    board.plume(wood, 0.8, [36, side * 2, 0, 6], [46, side * 3, 0, 3.4], [54, side * 4, 0, 4.4]);
    board.oval(gold, 55, side * 4, 0, 4);
    times(3, (i) => board.plume(i % 2 ? gold : teal, 0.3, [44, side * 4, 0, 2.6], [54 + i * 2, side * (11 + i * 2) - i * 3, 0, 4], [64 - i * 3, side * (22 - i * 7), 0, 0]));
    // A comb of fins on its back.
    if (side === 1) times(4, (i) => board.plume(i % 2 ? gold : teal, 0.3, [-6 + i * 8, 5, 0, 3], [-3 + i * 9, 14 - abs(i - 1), 0, 3.4], [5 + i * 10, 23 - abs(i - 1) * 3, 0, 0]));
    kit.moves(({ time, move, strike }) => {
      const gulp = move === 1 ? strike : 0;
      board.position.y = side * HIGH * full.now;
      board.rotation.z = side * (atan(SLOPE * full.now) + 0.02 * sin(time * 1.6) + 0.1 * gulp);
      board.scale.set(bag.scale.x, 1, bag.scale.z);
    });
  }
  // Its face, on the leather between the boards: it narrows its eyes the fuller it is.
  face.oval(ink, 0, 0, 0, 19, 8.6, 4);
  kit.gaze(face, 0.4, 3, 8.6, 6.4, { shut: (now) => 0.34 * clamp(now.tell("swells") / FULL) });
  for (const side of sides) {
    const wing = joint(body, 14, -6, side * 22);
    times(4, (i) => wing.plume(i % 2 ? gold : teal, 0.3, [0, 0, 0, 3.4], [11, 5 - i * 6, side * 5, 5], [27 - i * 3, 14 - i * 10, side * 7, 0]));
    kit.moves(({ time, strike }) => { wing.rotation.y = side * (-0.2 + 0.35 * sin(time * 6)); wing.rotation.z = 0.2 * sin(time * 6 + 1) - 0.5 * strike; wing.position.z = side * 22 * bag.scale.z; });
  }
  // The nozzle, pursed, and the breath in its mouth.
  const nozzle = joint(body, -28, -1, 0);
  nozzle.rotation.z = PI / 2;
  nozzle.vessel(gold, 0, 0, 0, [[13, -4], [14, -1], [11, 3], [7, 8], [5.4, 14], [5.8, 18], [8.6, 21.4], [8.8, 23.6], [7, 24], [5, 21.6]], 26);
  nozzle.vessel(ink, 0, 0, 0, [[0, 20], [5.6, 20.8]], 16);
  nozzle.ring(bronze, 0, 8, 0, 7.4, 1.2, true);
  nozzle.ring(bronze, 0, -1, 0, 14, 1.5, true);
  kit.moves(({ time, strike, move, tell }) => {
    const swell = clamp(tell("swells") / FULL, 0, 1.25), blow = move === 0 ? strike : move === 2 ? 1.35 * strike : 0;
    nozzle.scale.set(1 + 0.12 * swell, 1 + 0.35 * blow, 1 + 0.12 * swell);
    nozzle.rotation.x = 0.03 * swell * sin(time * 37);
    nozzle.position.x = -28 * bag.scale.x;
  });
  kit.stance = ({ time, wind, strike, hit, tell }) => {
    const tight = clamp(tell("swells") / FULL);
    body.rotation.set(0.12 + 0.04 * sin(time * 1.3), -0.3 + 0.06 * sin(time * 1.1), 0.05 * sin(time * 1.6) - 0.1 * wind + 0.12 * strike - 0.2 * hit + 0.018 * tight * sin(time * 33));
    body.position.set(9 * strike + 2 * sqrt(tight), 4 * sin(time * 1.6), 0);
  };
};
