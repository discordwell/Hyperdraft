// Night Heron: a tall thing on one leg in the water, its wings shut about it like a cloak, its neck drawn back and its long
// bill pointing down at you. It stands quite still, and then the neck is straight. At half its health its crest is up and
// the cloak no longer shuts: from there it strikes twice.

import type { Build, Finish, Knot, P2, Paint } from "./kit.ts";
import { TAU, blink, bronze, clamp, fade, fire, gold, ink, ivory, lit, max, mix, ramp, sides, times, EYES } from "./kit.ts";

const { sin, cos, PI } = Math;
/** Seconds from one turn of its head to the next. */
const LOOKS = 3.4;

export const heron: Build = (kit) => {
  const { body, joint, silk, shell, dark, light } = kit;
  kit.tall = 1.1;
  kit.wide = 1.3;
  kit.wades = true;
  kit.float = -0.07;
  kit.rest = { health: 1, next0: 1 };
  const leg: Finish = ["#d89a48", 0.5, 0.34, 0.1], down: Finish = ["#cbb2ee", 0.12, 0.46, 0.14], black: Finish = ["#1d1340", 0.3, 0.32, 0.05];
  // One leg to stand on, its hock turned back; the other drawn up under it.
  const stands = joint(body, 6, -14, 0);
  stands.plume(leg, 1, [0, 4, 0, 3.8], [3.6, -10, 0, 1.9], [4.4, -16, 0, 1.7]);
  stands.plume(leg, 1, [4.4, -16, 0, 1.7], [2, -29, 0, 1.4], [0, -43, 0, 1.5]);
  stands.oval(gold, 4.4, -16, 0, 2.6);
  const tucked = joint(body, 0, -12, 7);
  tucked.plume(leg, 1, [2, 3, 0, 3.8], [-5, -4, 1, 2.2], [-10, -8, 1, 1.8]);
  tucked.oval(gold, -10, -8, 1, 2.5);
  tucked.plume(leg, 1, [-10, -8, 1, 1.7], [-3, -13, 1.4, 1.4], [2, -16, 1.6, 1.5]);
  times(3, (i) => tucked.plume(leg, 1, [2, -16, 1.6, 1.3], [0.4 - i * 1.4, -20.4 + i, 2 + i * 0.4, 1.1], [-3.4 - i * 1.6, -22 + i * 2.2, 2, 0.1]));
  // The body leans back out of the way of its breast.
  const chest = joint(body, 4, 0, 0);
  chest.oval(fade(black, dark, -14, 16), 4, -4, 0, 13, 19, 12, 0.36);
  chest.oval(dark, -3, 13, 0, 10.6, 10, 9.6, 0.3);
  times(3, (i) => chest.plume(i === 1 ? shell : black, 0.4, [9, -14, i * 3 - 3, 5], [16 + i, -28 - i * 2, i * 3 - 3, 4.4], [21 + i * 2, -44 - i * 2, i * 2 - 2, 0]));
  times(7, (i) => chest.plume(i % 2 ? down : silk, 0.5, [-7 + i * 0.7, 16 - (i % 3), 6 + i * 0.8, 2.2], [-14.5 + i * 2.1, 3 - (i % 2) * 2, 9 + i * 0.7, 2.6], [-14 + i * 2.5, -11 - 3 * sin(i * 1.4 + 0.6), 9 + i * 0.6, 0]));
  // The cloak: the longest feathers darkest, and lighter row on row up to the shoulder, each with a thin lit edge.
  const long = fade(["#1d1142", 0.34, 0.3, 0.05], ["#4a2a94", 0.3, 0.32, 0.07], -54, -20), under2: Finish = ["#4a2a94", 0.3, 0.32, 0.06], over: Finish = ["#7446c4", 0.28, 0.32, 0.08];
  const wings = sides.map((side) => {
    const wing = joint(chest, -2, 17, side * 9), near = side === 1;
    /** A feather from its root to its tip; `edge` shows past it all round. */
    const feather = (paint: Paint, edge: Paint, [x0, y0]: P2, [x1, y1]: P2, z: number, wide: number) => {
      const bow = 0.1 * (y0 - y1), x = mix(x0, x1, 0.66) + bow, y = mix(y0, y1, 0.66), long = Math.hypot(x1 - x0, y1 - y0) || 1, at = (more: number, lift: number): Knot[] => [[x0, y0, side * (z + lift), wide * 0.7 + more], [x, y, side * (z + 1.2 + lift), wide + more], [x1 + ((x1 - x0) / long) * more * 3, y1 + ((y1 - y0) / long) * more * 3, side * (z + lift - 0.4), 0]];
      wing.plume(paint, 0.26, ...at(0, 0));
      if (near) wing.plume(edge, 0.12, ...at(0.55, -0.35));
    };
    times(6, (i) => feather(long, gold, [8 - i * 1.6, -10], [29 - i * 5, -55 + i * 1.6 + max(0, i - 3) * 2], 1.6 + i * 0.5, 5));
    times(6, (i) => feather(under2, silk, [8 - i * 2.2, 0], [23 - i * 5.2, -35 + i * 1.4], 4.6 + i * 0.5, 5.4));
    if (near) times(6, (i) => feather(over, gold, [7 - i * 2, 7], [17 - i * 4.8, -19 + i * 1], 7.2 + i * 0.4, 5));
    wing.oval(fade(under2, over, -4, 12), 3.4, 1.4, side * 2.4, 10.4, 8, 6, -0.5);
    return wing;
  });
  // Its collar, of down, all round where the neck comes out of it.
  const collar = joint(chest, -4, 19, 0), tuft: Finish = ["#a886ea", 0.16, 0.44, 0.11];
  for (const [n, reach, fall, paint] of [[11, 1, -15, tuft], [10, 0.8, -8, down]] as const) times(n, (i) => {
    const a = ((i + (reach < 1 ? 0.5 : 0)) / n) * PI * 1.25 - PI * 0.72, x = sin(a), z = cos(a);
    collar.plume(paint, 0.45, [x * 4, 8, z * 4, 2.8], [x * 13.4 * reach, 2.6, z * 19 * reach, 5.6], [x * 16.6 * reach + 1.6, fall - 4 * max(0, -x), z * 25 * reach, 0]);
  });
  // A neck in three, drawn back on itself.
  const first = joint(chest, -6, 17, 0), second = joint(first, -9, 9, 0), third = joint(second, 14, 11, 0), head = joint(third, -6, 11, 0), nape = fade(black, dark, 0, 14);
  first.plume(nape, 1, [3, -7, 0, 9], [-6, 1, 0, 8], [-9, 9, 0, 6.8]);
  first.oval(black, -9, 9, 0, 6.8);
  second.plume(nape, 1, [0, 0, 0, 6.8], [7, 4.8, 0, 6.3], [14, 11, 0, 5.6]);
  second.oval(black, 14, 11, 0, 5.6);
  third.plume(nape, 1, [0, 0, 0, 5.6], [-1.6, 6.2, 0, 5.7], [-6, 11, 0, 6]);
  head.oval(black, -3, 1, 0, 10.6, 8.2, 8.4, 0.2);
  head.oval(silk, -5.4, -2.6, 0, 8, 4.6, 7.4, 0.5);
  head.oval(ink, -6.4, 1.6, 6.6, 6, 4.1, 2.6, 0.5);
  const eye = joint(head, -7, 1.7, 8.6);
  eye.oval(light, 0, 0, 0, 4.3, 3.5, 1.6, 0.2);
  eye.oval(ink, -0.9, -0.3, 1.4, 1, 2.7, 0.6, 0.2);
  eye.oval(lit(fire, EYES), -1.6, 1.2, 2, 0.8);
  head.plume(gold, 0.9, [-13.6, 1, 9, 0.3], [-7, 4.3, 11.2, 1.7], [2.6, 7.6, 8, 0.3]);
  head.plume(black, 0.9, [-12, 3.4, 8, 0.6], [-6.4, 6.2, 9.6, 2], [2.6, 8, 6.6, 0.4]);
  // The bill: as long as the neck, and it looks down along it.
  head.scale.setScalar(1.18);
  const horn = fade(["#ffd27e", 0.6, 0.26, 0.2], ["#a4552e", 0.55, 0.36, 0.06], -16, -46, "x");
  const upper = joint(head, -9, 0, 0), under = joint(head, -9, -2.4, 0);
  upper.plume({ ...horn, start: -44, end: -8, from: ["#b8642f", 0.55, 0.32, 0.08], to: ["#ffcf78", 0.6, 0.26, 0.2] }, 0.8, [2, 0.4, 0, 5], [-9, -6.6, 0, 3.5], [-22, -16, 0, 2.2], [-37, -27.4, 0, 0.1]);
  under.plume(bronze, 0.8, [2, -0.6, 0, 3.6], [-9, -7.4, 0, 2.4], [-33, -24.6, 0, 0.1]);
  // Its crest: two stiff ones and three that trail.
  const crest = joint(head, 3, 6, 0);
  crest.plume(shell, 0.6, [-6, 0, 1, 3.4], [6, 3, 1, 3], [19, 4, 0, 0]);
  crest.plume(gold, 0.6, [-5, 1.4, 2, 2], [5, 5.4, 2, 1.8], [15, 9, 1, 0]);
  const trail = [0, 1].map((i) => { const t = joint(crest, 2, 0.6 - i * 2, i * 1.5 - 0.7); t.plume(ivory, 0.6, [0, 0, 0, 1.5], [12, 1 - i * 3, 0, 1.4], [23, -7 - i * 5, 0, 1.1], [29 - i * 2, -20 - i * 6, 0, 0]); return t; });
  kit.moves(({ time, wind, strike, hit, move, tell }) => {
    const struck = clamp(hit * 8), fallen = tell("fallen"), way = move % 3, bank = way === 2 ? 1 : 0, snatch = way === 0 ? 1 : 0, cornered = ramp(1 - tell("health"), 0.47, 0.53);
    // It looks about in jerks, as birds do.
    const turn = Math.floor(time / LOOKS), into = (time % LOOKS) / LOOKS, jerk = ramp(into, 0, 0.045), look = (n: number) => sin(n * 2.4) * 0.5 + sin(n * 5.1) * 0.5, looks = mix(look(turn), look(turn + 1), jerk) * (1 - max(wind, strike)) * (1 - fallen);
    const breath = sin(time * 1.5), out = strike * (snatch ? 0.62 : 1);
    first.rotation.z = 0.02 * breath - 0.2 * wind + 0.5 * out - 0.16 * struck + 0.9 * fallen;
    second.rotation.z = -0.03 * breath - 0.16 * wind + 1.6 * out - 0.12 * struck + 0.5 * fallen;
    third.rotation.z = 0.02 * breath + 0.3 * wind - 1.2 * out + 0.2 * struck - 0.6 * fallen;
    head.rotation.z = 0.07 * looks + 0.1 * wind - 1.2 * out - 0.24 * struck - 0.3 * fallen;
    head.rotation.y = 0.16 * looks;
    under.rotation.z = 0.02 + 0.34 * max(snatch * strike * (1 - tell("flares")), 0.35 * wind, 0.6 * struck, 0.5 * fallen) + 0.02 * cornered * sin(time * 9);
    eye.scale.y = max(0.06, (1 - 0.94 * blink(time, 2)) * (1 - 0.88 * struck) * (1 - 0.94 * fallen) * (1 + 0.12 * strike));
    crest.rotation.z = 0.06 * breath * 0.3 + 0.5 * cornered + 0.35 * wind - 0.2 * strike + 0.3 * struck - 0.5 * fallen;
    trail.forEach((t, i) => { t.rotation.z = 0.07 * sin(time * 1.5 - 0.9 - i * 0.5) + 0.1 * sin(time * 3.2 + i) * cornered + 0.4 * strike - 0.2 * wind - head.rotation.z * 0.3; });
    chest.rotation.z = 0.012 * breath - 0.1 * wind + 0.2 * strike - 0.08 * struck + 0.5 * fallen;
    chest.scale.z = 1 + 0.02 * breath;
    wings.forEach((wing, i) => {
      const side = i === 0 ? -1 : 1, open = 0.14 * cornered * (1 + 0.3 * sin(time * 5 + i)) + 0.12 * struck + bank * (0.75 * wind + 1.25 * strike) + 0.16 * strike + 0.35 * fallen;
      wing.rotation.set(side * (-0.14 * breath * 0.12 - 0.5 * open), side * 0.25 * open, 0.1 * cornered + (side === 1 ? 1.25 : 1.75) * open - 0.1 * wind);
    });
    tucked.rotation.z = 0.04 * sin(time * 0.8) + 0.2 * wind - 0.5 * strike + 0.3 * struck;
    stands.rotation.z = 0.16 * strike - 0.5 * fallen;
  });
  kit.stance = ({ time, wind, strike, hit, tell }) => {
    const struck = clamp(hit * 8), fallen = tell("fallen");
    body.rotation.set(0.03, -0.26 + 0.02 * sin(time * 0.7), 0.01 * sin(time * 1.5 - 0.6) - 0.05 * wind + 0.12 * strike - 0.06 * struck);
    body.position.set(4 * wind + 12 * strike, -14 * fallen, 0);
  };
};
