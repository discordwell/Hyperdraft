// Bellows: a puffer fish made like a fireplace bellows. Two boards hinge at its brass nozzle, with red leather in pleats
// between. Every hit pumps it fuller: the boards swing apart, the pleats pull tight and its studs stand out.

import type { Build, Finish } from "./kit.ts";
import { bronze, clamp, fade, gold, ink, ivory, mix, sides, teal, times } from "./kit.ts";

const { sin, cos, tan, atan, abs, PI, sqrt } = Math;
/** How far each board stands from the middle at rest, and the pleats between them. */
const REST = 0.54, PLEATS = 7;
/** How much of its swell a hit's worth of `swells` is: full at four hits. */
const FULL = 12;

export const bellows: Build = (kit) => {
  const { body, joint } = kit;
  kit.float = 0.06;
  kit.tall = 0.88;
  kit.rest = { health: 1, next0: 1 };
  const leather = fade(["#6b1712", 0.06, 0.55, 0.02], ["#ee4a2a", 0.14, 0.34, 0.1], 0, 1), wood: Finish = ["#1c4c66", 0.1, 0.72, 0.05];
  // Everything turns about the hinge, at the nozzle.
  const hinge = joint(body, -34, 0, 0), bag = joint(hinge, 0, 0, 0), studs = joint(hinge, 0, 0, 0);
  // The pump comes first: all else is set by how full it is.
  kit.moves(({ time, wind, strike, hit, move, tell }) => {
    const breath = 0.5 + 0.5 * sin(time * 1.6), swell = clamp(tell("swells") / FULL, 0, 1.25), blow = move === 0 ? strike : 0, gulp = move === 1 ? strike : 0;
    const full = 0.95 + 0.1 * breath + 0.72 * swell + 0.2 * wind + 0.25 * gulp + 0.16 * hit - 0.62 * blow;
    bag.scale.set(1 + 0.12 * swell, Math.max(0.25, full), 1 + 0.3 * swell + 0.08 * breath + 0.1 * wind - 0.2 * blow);
    studs.scale.set(bag.scale.x * 1.01, bag.scale.y, bag.scale.z * mix(0.84, 1.12, clamp(swell * 1.4 + hit)));
  });
  /** The boards' shape seen from above, from the hinge round the near side to the handle. */
  const rim = (s: number): readonly [number, number] => [33 - 33 * cos(s * PI), 27 * sin(s * PI) ** 0.75 * (0.62 + 0.38 * s)];
  const fold = (h: number) => abs(((h * PLEATS + 0.5) % 1) * 2 - 1);
  const leaf = (s: number, h: number): readonly [number, number, number] => {
    const a = (h * 2 - 1) * REST, [x, z] = rim(s), full = 1 + 0.2 * cos((h - 0.5) * PI), r = full * (0.9 + 0.13 * fold(h));
    return [x * (0.84 + 0.2 * cos((h - 0.5) * PI) + 0.035 * fold(h)) * cos(a * 0.4), tan(a) * x, z * r];
  };
  bag.skin(leather, 26, PLEATS * 6, (u, v) => leaf(u, 1 - v), false, (_, v) => fold(1 - v));
  bag.skin(leather, 14, PLEATS * 2, (u, v) => { const [x, y, z] = leaf(1 - u, 1 - v); return [x, y, -z]; }, false, (_, v) => fold(1 - v));
  times(PLEATS, (i) => times(4, (k) => {
    const h = (i + 0.0) / PLEATS + 0.0714, [x, y, z] = leaf(0.4 + k * 0.17, h);
    if (abs(y) > 30) return;
    studs.plume(k % 2 ? gold : ivory, 1, [x * 0.97, y, z - 2, 1.9], [x * 1.03, y * 1.03, z + 3, 1.3], [x * 1.1, y * 1.1, z + 9, 0]);
  }));
  for (const side of sides) {
    const board = joint(hinge, 0, 0, 0);
    const plate = (grow: number, lift: number) => (u: number, v: number): readonly [number, number, number] => {
      const [x, z] = rim(v), w = (u * 2 - 1) * z * grow;
      return [x * (0.98 + 0.02 * grow), side * (lift - 2.4 * (w / 27) ** 2), side * w];
    };
    board.skin(wood, 12, 22, plate(1.04, 4.6));
    board.skin(ink, 12, 22, (u, v) => { const [x, y, z] = plate(1.04, 0.6)(1 - u, v); return [x, y, z]; });
    board.tube(gold, 40, 7, (t) => { const s = t < 0.5 ? t * 2 : 2 - t * 2, [x, z] = rim(s); return [x * 1.01, side * (2.6 - 2.2 * (z / 27) ** 2), (t < 0.5 ? 1 : -1) * z * 1.05]; }, () => 2.1);
    // The handles are its tail.
    board.plume(wood, 0.8, [60, side * 2, 0, 6], [70, side * 2.5, 0, 3.4], [78, side * 3, 0, 4.4]);
    board.oval(gold, 79, side * 3, 0, 4);
    times(3, (i) => board.plume(i % 2 ? gold : teal, 0.3, [68, side * 3, 0, 2.6], [78 + i * 2, side * (10 + i * 2) - i * 3, 0, 4], [88 - i * 3, side * (21 - i * 7), 0, 0]));
    if (side === 1) {
      // Its eyes sit on the top board, close by the nozzle.
      for (const z of [-11, 10]) {
        board.oval(wood, 19, 8, z, 10, 9, 9);
        kit.orb(board, 17, 11, z + 5, 8.2, { slit: 0.38, shut: (now) => 0.25 * clamp(now.tell("swells") / FULL) });
        board.plume(gold, 0.6, [6, 14, z + 9, 0], [15, 20, z + 10, 1.6], [27, 21, z + 8, 0]);
      }
      times(3, (i) => board.plume(i === 1 ? gold : teal, 0.3, [36 + i * 6, 4, 0, 3], [40 + i * 7, 15 - i, 0, 3.6], [49 + i * 8, 23 - i * 5, 0, 0]));
    }
    kit.moves(() => { board.rotation.z = side * atan(tan(REST) * bag.scale.y); });
  }
  for (const side of sides) {
    const wing = joint(hinge, 27, -9, side * 26);
    times(4, (i) => wing.plume(i % 2 ? gold : teal, 0.3, [0, 0, 0, 3], [9, 2 - i * 4, side * 5, 4], [21 - i * 2, 9 - i * 8, side * 7, 0]));
    kit.moves(({ time, strike }) => { wing.rotation.y = side * (-0.2 + 0.35 * sin(time * 6)); wing.rotation.z = 0.2 * sin(time * 6 + 1) - 0.5 * strike; wing.position.z = side * 27 * bag.scale.z; });
  }
  const boss = joint(hinge, 44, 3, 30);
  boss.star(0, 0, 3, 11);
  // The nozzle, and the breath in its mouth.
  const nozzle = joint(hinge, 3, 0, 0);
  nozzle.rotation.z = PI / 2;
  nozzle.vessel(gold, 0, 0, 0, [[9, -6], [10, -3], [8.4, 1], [5.6, 6], [4.6, 13], [5, 17], [7.4, 20], [7.6, 22], [6, 22.4], [4.4, 20]], 26);
  nozzle.vessel(ink, 0, 0, 0, [[0, 19], [5, 19.6]], 16);
  nozzle.ring(bronze, 0, 6, 0, 6, 1.1, true);
  nozzle.ring(bronze, 0, -2, 0, 10, 1.4, true);
  kit.moves(({ time, strike, move, tell }) => {
    const swell = clamp(tell("swells") / FULL, 0, 1.25), blow = move === 0 ? strike : 0;
    boss.position.z = 29.5 * bag.scale.z;
    nozzle.scale.set(1 + 0.12 * swell, 1 + 0.35 * blow, 1 + 0.12 * swell);
    nozzle.rotation.x = 0.03 * swell * sin(time * 37);
  });
  kit.stance = ({ time, wind, strike, hit, tell }) => {
    const tight = clamp(tell("swells") / FULL);
    body.rotation.set(0.24 + 0.05 * sin(time * 1.3), 0.3 + 0.06 * sin(time * 1.1), 0.05 * sin(time * 1.6) - 0.1 * wind + 0.12 * strike - 0.2 * hit + 0.018 * tight * sin(time * 33));
    body.position.set(9 * strike + 2 * sqrt(tight), 4 * sin(time * 1.6), 0);
  };
};
