// Angler: mostly jaw. It hangs still behind its lure and waits for you to follow: the lure burns up and the mouth comes
// open with each Firefly you spend on it.

import type { Build, Finish, Part } from "./kit.ts";
import { TAU, amber, clamp, dice, fade, fire, gold, ink, max, mix, moon, sides, silver, times } from "./kit.ts";

const { sin, cos, abs, PI } = Math;
const LURE = 2, THROAT = 3, SPOTS = 4;

export const angler: Build = (kit) => {
  const { body, joint } = kit;
  kit.wide = 1.42;
  kit.float = 0.04;
  kit.rest = { health: 1, next0: 1, flame: 3 };
  const hide = fade(["#150e2c", 0.3, 0.34, 0.03], ["#6d3fb4", 0.3, 0.26, 0.1], 0, 1), web = fade(["#2a1650", 0.2, 0.4, 0.05], ["#a565e6", 0.2, 0.3, 0.16], 0, 1);
  const gum: Finish = ["#7e2f8e", 0.1, 0.3, 0.1], gullet = fade(["#170a24", 0.05, 0.6, 0.03], ["#c2436f", 0.05, 0.4, 2, THROAT], 0, 1), spot: Finish = ["#ff8fd0", 0.1, 0.2, 1.1, SPOTS];
  const roll = dice(23);
  // The head is a lid on a basin, hung at the back.
  const head = joint(body, 0, 4, 0), jaw = joint(body, 24, 2, 0);
  const X = 42, Z = 32;
  /** The rim both halves share, the front of it at `a` = -90°. */
  const rim = (a: number, k = 1): readonly [number, number] => [X * sin(a) * k * (1 - 0.06 * cos(2 * a)), Z * cos(a) * k];
  const half = (part: Part, dx: number, way: 1 | -1, high: number, k: number, paint: typeof hide, tone: (u: number, v: number) => number) => part.skin(paint, 52, 13, (u, v) => {
    const p = way === 1 ? (v * PI) / 2 : ((1 + v) * PI) / 2, a = u * TAU, [x, z] = rim(a, sin(p) ** 0.8 * k), front = max(0, -sin(a));
    return [x + dx, high * cos(p) * (1 + (way === 1 ? -0.18 : 0.1) * front * sin(p)) * k * (1 + 0.035 * sin(a * 6) * sin(p)), z];
  }, true, tone);
  half(head, 0, 1, 35, 1, hide, (u, v) => 0.86 - 0.8 * v + 0.12 * sin(u * TAU * 6));
  half(jaw, -24, -1, 27, 1.05, hide, (u, v) => 0.1 + 0.5 * v * v + 0.1 * sin(u * TAU * 6));
  half(head, 0, 1, 28, 0.9, gullet, () => 0.12);
  half(jaw, -24, -1, 21, 0.94, gullet, (_, v) => 0.15 + 0.75 * v);
  const lip = (part: Part, dx: number, k: number, y: number, wire: number) => part.tube(gum, 56, 8, (t) => { const a = -t * TAU, [x, z] = rim(a, k); return [x + dx, y + 0.7 * sin(a * 9), z]; }, () => wire);
  lip(head, 0, 0.97, 0.4, 3); lip(jaw, -24, 1.02, -0.4, 3.6);
  // Teeth like a row of needles, no two of a length.
  const fangs = (part: Part, dx: number, way: 1 | -1, k: number, n: number, long: number) => times(n, (i) => {
    const a = -PI / 2 + ((i + 0.5) / n - 0.5) * 3.7, [x, z] = rim(a, k), h = way * long * (0.62 + 0.6 * roll()) * (0.56 + 0.56 * cos(a + PI / 2)), lean = 0.14 * way * h;
    part.plume(fade(["#6f7fa6", 0.6, 0.3, 0.06], silver, 0, way * h * 0.5), 1, [x + dx, 0, z, 2.2], [x + dx - sin(a) * 1.6, h * 0.55, z - cos(a) * 1.6, 1.5], [x + dx + sin(a) * lean, h, z + cos(a) * lean, 0]);
  });
  fangs(jaw, -24, 1, 1, 15, 24);
  fangs(head, 0, -1, 0.93, 14, 15);
  // A small mean eye, high up, and a brow that hides it.
  for (const side of sides) head.oval(ink, -15, 19, side * 22.6, 8.4, 7.4, 6, 0.2, -side * 0.5);
  const eyes = joint(head, -15.6, 19.4, 0);
  for (const side of sides) {
    eyes.oval(moon, 0, 0, side * 27, 5, 4.4, 2.6);
    eyes.oval(ink, -1.2, 0, side * 29.4, 1.3, 3.2, 0.8);
    head.plume(hide.to, 0.8, [-25, 21, side * 23, 1], [-16, 27.4, side * 25, 3.6], [-3, 27, side * 22, 1]);
  }
  // Behind the jaw there is not much of it.
  const hull = joint(body, 24, 4, 0);
  hull.tube(hide, 16, 28, (t) => [mix(-14, 38, t), 1 + 3 * sin(t * PI), 0], (t, a) => mix(27, 4.5, t ** 0.75) * (1 + 0.04 * sin(a * 7)), 0.84, (t, a) => 0.42 + 0.45 * cos(a) - 0.2 * t);
  const tail = joint(hull, 36, 1, 0);
  tail.oval(hide.to, 0, 0, 0, 5.4, 6, 4.6);
  for (let i = -2; i <= 2; i++) tail.plume(web.to, 0.6, [0, i * 1.4, 0, 1.6], [12, i * 6, 0, 1.2], [25 - abs(i) * 2, i * 10.6, 0, 0.2]);
  tail.skin(web, 12, 6, (u, v) => { const k = (v - 0.5) * 2; return [2 + 21 * u * (1 - 0.16 * k * k) - 2.4 * abs(sin(k * PI * 2)) * u, k * (3 + 18 * u), 0.7 * sin(k * 9) * u]; }, false, (u) => 0.75 - 0.6 * u);
  const crest = joint(body, 10, 34, 0);
  times(5, (i) => crest.plume(web.to, 0.7, [i * 8 - 4, -4 - i * i * 0.7, 0, 1.6], [i * 9 + 3, 8 - i * 2.6, 0, 1], [i * 10 + 9, 17 - i * 4.6, 0, 0]));
  crest.skin(web, 16, 4, (u, v) => { const i = u * 4, foot = -4 - i * i * 0.7, tip = 13 - i * 4 - 4 * abs(sin(i * PI)); return [i * 8 - 4 + (1 - v) * (i + 11), mix(tip, foot, v), 0.4 * sin(u * 20)]; }, false, (_, v) => 0.2 + 0.7 * v);
  const fins = sides.map((side) => {
    const fin = joint(body, 26, -8, side * 21);
    times(4, (i) => fin.plume(web.to, 0.6, [0, 2 - i * 2, 0, 1.6], [10, 1 - i * 5, side * 4, 1.1], [21 - i, 3 - i * 8, side * 7, 0.1]));
    fin.skin(web, 9, 5, (u, v) => { const i = u * 3; return [v * (19 - i - 2.6 * abs(sin(i * PI))), 2 - i * 2 + v * (1 - i * 6), side * 7 * v]; }, false, (_, v) => 0.8 - 0.7 * v);
    return fin;
  });
  // Lights down its flank, too few to warn anybody.
  times(7, (i) => { const x = 14 + i * 7; body.oval(spot, x, 2 - 4 * sin(i * 0.9), 27.5 - i * 3.4, 1.9 - i * 0.14); });
  times(4, (i) => head.oval(spot, 6 + i * 6, 25 - i * 3.6, 19 - i, 1.5));
  // The lure, on a stalk that bends to where you are.
  const stalk = joint(head, -6, 32, 0), rod = joint(stalk, -22, 22, 0), lamp = joint(rod, -30, -8, 0);
  stalk.plume(gold, 1, [2, -4, 0, 2.6], [-6, 12, 0, 1.8], [-22, 22, 0, 1.4]);
  rod.plume(gold, 1, [0, 0, 0, 1.4], [-17, 4, 0, 1.2], [-30, -8, 0, 0.9]);
  lamp.vessel(gold, 0, -4, 0, [[5.4, -1], [6, 0.8], [2.4, 4], [1.2, 6], [0, 6.4]], 18);
  lamp.oval(amber(LURE), 0, -11, 0, 7.6, 8.4, 7.6);
  times(4, (i) => { const a = (i / 4) * TAU + 0.6; lamp.plume(gold, 1, [sin(a) * 5.6, -5, cos(a) * 5.6, 0.8], [sin(a) * 8.2, -11, cos(a) * 8.2, 0.7], [sin(a) * 4, -18.6, cos(a) * 4, 0.7]); });
  lamp.oval(gold, 0, -19.4, 0, 4.6, 1.6, 4.6);
  lamp.plume(fire, 1, [0, -20, 0, 1.4], [0, -25, 0, 0]);
  kit.moves(({ time, wind, strike, hit, move, tell }) => {
    const held = clamp(tell("flame") / 12, 0, 1.3), fallen = tell("fallen"), flicker = 1 + 0.08 * sin(time * 7) + 0.05 * sin(time * 17), beckon = move === 0 ? wind + 0.6 * strike : 0, bite = move === 0 ? 0 : strike;
    kit.lamps[LURE] = (0.34 + 0.75 * held + 0.7 * beckon + 0.3 * wind) * flicker * (1 - fallen);
    kit.lamps[THROAT] = (0.05 + 0.24 * held + 0.3 * wind) * (1 - fallen);
    kit.lamps[SPOTS] = (0.55 + 0.4 * sin(time * 1.6)) * (1 - fallen);
    const gape = (0.24 + 0.05 * sin(time * 1.1) + 0.42 * held + 0.45 * wind + 0.3 * (strike - bite)) * (1 - bite) - 0.16 * hit;
    jaw.rotation.z = 0.78 * max(0, gape);
    head.rotation.z = -0.3 * max(0, gape) + 0.1 * bite;
    stalk.rotation.z = 0.09 * sin(time * 1.05) + 0.22 * beckon + 0.35 * bite - 0.25 * hit;
    rod.rotation.z = 0.13 * sin(time * 1.05 - 0.9) + 0.24 * beckon - 0.2 * hit;
    lamp.rotation.z = -(stalk.rotation.z + rod.rotation.z + head.rotation.z) + 0.16 * sin(time * 1.05 - 1.7);
    eyes.scale.y = max(0.08, (1 - 0.9 * max(0, sin(time * 0.8)) ** 160) * (1 - 0.88 * hit) * (0.72 + 0.28 * clamp(held + wind)) * (1 - 0.95 * fallen));
    tail.rotation.y = 0.45 * sin(time * 1.7) + 0.7 * sin(time * 16) * strike;
    hull.rotation.y = 0.07 * sin(time * 1.7 + 0.8);
    fins.forEach((fin, i) => { fin.rotation.set(0.2 * sin(time * 2.2 + i), (i ? -1 : 1) * (0.35 + 0.25 * sin(time * 2.2)), 0.2 * strike); });
    crest.rotation.z = 0.05 * sin(time * 1.4) - 0.2 * wind;
  });
  // Still, then all at once.
  kit.stance = ({ time, wind, strike, hit }) => {
    body.rotation.set(0.06, 0.46 + 0.04 * sin(time * 0.6), 0.025 * sin(time * 0.9) - 0.12 * wind + 0.12 * strike - 0.14 * hit);
    body.position.set(12 * wind - 30 * strike + 6 * hit, 2.4 * sin(time * 0.9), 0);
  };
};
