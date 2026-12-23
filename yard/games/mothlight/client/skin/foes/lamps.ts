// Port and Starboard: a ship's two side lamps, one red and one green, the mirror of each other and swung on one chain.
// Whichever is left raises the other: the lamp that comes back gutters before it burns.

import type { Build, Finish, P2 } from "./kit.ts";
import { SAG, TAU, bronze, clamp, fade, gold, ink, lit, mix, sides, silver, times } from "./kit.ts";

const { sin, cos, abs, max, PI } = Math;
/** The lamp of the kit its glass is lit by. */
const FLAME = 2;

const sideLamp = (way: 1 | -1, glass: string, core: string, shade: string, fin: string): Build => (kit) => {
  const { body, joint } = kit;
  kit.float = 0.02;
  kit.rest = { health: 1, next0: 1, company: 1 };
  const glow: Finish = [core, 0.05, 0.25, 1.15, FLAME], pane: Finish = [glass, 0.1, 0.18, 0.55, FLAME], dark: Finish = [shade, 0.3, 0.32, 0.05], board: Finish = [fin, 0.22, 0.3, 0.1];
  const lamp = joint(body, 0, 0, 0);
  // The screen it is bolted to, painted its own colour, stands on the side away from its twin.
  lamp.slab(fade(dark, board, 0, 30), ([[8, -30], [27, -33], [33, -20], [34, 6], [31, 26], [22, 37], [8, 30]] as const).map(([x, y]): P2 => [-way * x, y]).slice()[way === 1 ? "reverse" : "slice"]() as P2[], -6, 5, 1.6);
  times(4, (i) => lamp.oval(gold, -way * 28.5, -22 + i * 14, -5, 1.7));
  lamp.vessel(fade(["#7a3c2a", 0.6, 0.4, 0.04], gold, -44, -22), 0, 0, 0, [[0, -45], [7, -44], [10, -40], [9, -37], [16, -34], [25, -31], [26, -27], [23, -24], [0, -24]]);
  // A lens of ridged glass, burning from within.
  lamp.skin(fade(lit(dark, FLAME, 0.25), pane, 0, 1), 40, 26, (u, v) => { const r = 18.6 + 1.1 * abs(sin(v * PI * 7)), a = u * TAU; return [r * sin(a), 25 - 50 * v, r * cos(a)]; }, true, (u, v) => (0.35 + 0.65 * sin(v * PI)) * (0.55 + 0.45 * cos(u * TAU)) + 0.1);
  times(8, (i) => {
    const a = (i / 8) * TAU + PI / 8 + 0.31, x = sin(a), z = cos(a);
    lamp.plume(gold, 1, [x * 21, -26, z * 21, 1.3], [x * 24.4, -12, z * 24.4, 1.2], [x * 24.4, 12, z * 24.4, 1.2], [x * 20, 27, z * 20, 1.3]);
  });
  lamp.ring(gold, 0, 1, 0, 24.6, 1.2, true);
  lamp.vessel(fade(bronze, gold, 24, 42), 0, 0, 0, [[0, 24], [24, 24], [27, 26], [26.4, 29], [19, 34], [12, 37], [11, 41], [14, 43], [13, 46], [6, 49], [0, 50]]);
  times(6, (i) => { const a = (i / 6) * TAU; lamp.oval(ink, sin(a) * 11.6, 39, cos(a) * 11.6, 1.6, 1.4, 1); });
  lamp.star(0, 31, 24.5, 7);
  const handle = joint(lamp, 0, 48, 0);
  handle.ring(gold, 0, 7, 0, 7.4, 1.9);
  // The flame is an eye.
  const eye = joint(lamp, -7, 0, 22);
  eye.oval(ink, 0, 0, 1, 15.4, 12.6, 4.4);
  eye.ring(gold, 0, 0, 2.4, 14.2, 1.3);
  const iris = joint(eye, 0, 0, 5);
  iris.oval(glow, 0, 0, 0, 12, 9.8, 3.4);
  iris.plume(["#fffbe0", 0, 0.2, 1.5, FLAME], 0.5, [-1, -7.4, 2.6, 0], [-2.4, -3, 3.2, 3.6], [-1, 2, 3.4, 2.5], [-3, 8, 2.6, 0]);
  iris.oval(ink, -1.6, -1.4, 5.2, 1.2, 4.2, 1);
  const brow = joint(lamp, -7, 12, 27);
  brow.plume(gold, 0.8, [-17, 4, -2, 0], [-8, 1.4, 1, 2.4], [6, -1.8, 2, 2.6], [17, -1, -2, 0]);
  // A fish's fins and tail, where a lamp would have brackets.
  for (const side of sides) {
    const wing = joint(lamp, side * 25, -4, 2);
    times(4, (i) => wing.plume(i % 2 ? gold : board, 0.3, [0, 0, 0, 3], [side * 8, 6 - i * 4, 1, 4.4], [side * (19 - i * 1.6), 13 - i * 9.5, 1, 0]));
    kit.moves(({ time, strike }) => { wing.rotation.z = side * (0.24 * sin(time * 2.6) + 0.5 * strike); wing.rotation.y = -side * 0.3; });
  }
  const tail = joint(lamp, 0, -43, 0);
  for (const side of sides) tail.plume(board, 0.35, [0, 3, 0, 3], [side * 5, -5, 0, 4.4], [side * 13, -14, 0, 0]);
  tail.plume(gold, 0.35, [0, 3, 0, 2.4], [0, -5, 0, 2.6], [0, -12, 0, 0]);
  // Half the chain that joins the two; its twin has the other half.
  const link = kit.reach(lamp, way * 24, 27, -3), sag = (t: number) => -SAG * (1 - (1 - t) ** 2), tie = (kit.tie = { part: link, way, hold: 0 });
  lamp.ring(silver, way * 25, 27, -3, 3.6, 1.2);
  kit.chain(link, silver, (t) => [way * t * 100, sag(t), 0], 17, 3.6, 1);
  kit.moves(({ time, wind, strike, flares, hit, move, tell }) => {
    const gone = tell("fallen"), waking = tell("fresh"), gutter = waking > 0 ? clamp(1.25 - waking * 1.4) * (0.55 + 0.45 * sin(time * 41) * sin(time * 17)) + (1 - waking) * 0.45 : 1;
    const weak = 1 - 0.35 * clamp(1 - tell("health") * 2);
    kit.lamps[FLAME] = max(0, gutter * weak * (0.88 + 0.09 * sin(time * 5.3) + 0.06 * sin(time * 13)) * (1 - gone) + 0.9 * wind + 1.3 * flares - 0.4 * hit) * (1 - gone);
    iris.scale.set(1, max(0.06, (1 - 0.86 * clamp(hit * 1.3)) * (1 - 0.94 * max(gone, clamp(waking * 2 - 1))) + 0.25 * strike), 1);
    iris.position.x = -1.5 + 1.2 * sin(time * 0.9);
    brow.rotation.z = 0.05 * sin(time * 1.3);
    brow.position.y = 12 - 3 * strike + 2.5 * hit;
    handle.rotation.z = way * 0.5 * sin(time * 1.4 + 0.6);
    // With no twin beside it the chain hangs straight down.
    const both = clamp(tell("company"));
    link.matrixAutoUpdate = true;
    link.scale.x = mix(0.62, 1, both);
    link.rotation.z = way * (mix(-1.42, 0, both) + 0.03 * sin(time * 1.4));
    tie.hold = both * (1 - gone);
  });
  // Both swing to one beat, toward each other and apart.
  kit.stance = ({ time, wind, strike, hit, tell }) => {
    const beat = sin(time * 1.4);
    body.rotation.set(0.1, -0.26 + 0.05 * sin(time * 0.7), way * 0.11 * beat - 0.16 * wind + 0.4 * strike - 0.26 * hit + 0.5 * way * tell("fallen"));
    body.position.set(way * 3 * beat, 2.4 * abs(cos(time * 1.4)), 0);
  };
};

export const port = sideLamp(1, "#ff3b2a", "#ff6a3c", "#4a1220", "#c43a30");
export const starboard = sideLamp(-1, "#24d67c", "#59ff9c", "#0c3a33", "#2b8f66");
