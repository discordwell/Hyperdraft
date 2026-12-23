// The Verger: a seahorse in a verger's gown, too tall for the door he keeps and stooped over it. Two bolts hold the door shut,
// each with a padlock: one springs for each card you play while your hand is locked, and with the second the door stands open.

import type { Build, Finish, P2, P3 } from "./kit.ts";
import { EYES, TAU, amber, blink, bone, bronze, clamp, fade, gold, ink, ivory, lit, max, mix, ramp, sides, times } from "./kit.ts";

const { sin, cos, abs, PI } = Math;
/** The lamps behind the keyholes, the light that is kept behind the door, and the two candles on it. */
const KEYHOLE = [2, 3] as const, BEYOND = 4, CANDLE = [5, 6] as const;

/** Half of a pointed arch from its spring to its point, `wide` to the side and `high` over the spring. */
const arch = (wide: number, high: number, side: 1 | -1, n = 9): P2[] => {
  // Struck from a centre on the spring line, on the far side.
  const r = (wide * wide + high * high) / (2 * wide), c = r - wide, end = Math.acos(c / r);
  return Array.from({ length: n + 1 }, (_, i) => { const a = (end * i) / n; return [side * (r * cos(a) - c), r * sin(a)]; });
};

export const verger: Build = (kit) => {
  const { body, joint, lamps, three } = kit;
  kit.wide = 1.12;
  kit.rest = { health: 1, next0: 1, locks: 2 };
  kit.halos = 5;
  const stone = fade(["#1a2550", 0.12, 0.62, 0.02], ["#5b74b4", 0.16, 0.5, 0.07], -6, 100), oak = fade(["#2b1a2c", 0.1, 0.56, 0.03], ["#6b3b34", 0.12, 0.48, 0.06], 0, 92);
  const gown = fade(["#0e1236", 0.16, 0.5, 0.02], ["#3b4bb0", 0.22, 0.34, 0.09], 0, 1), facing: Finish = ["#8fd3f2", 0.14, 0.4, 0.16];
  const hide = fade(["#2f8f97", 0.2, 0.36, 0.08], ["#c9efd9", 0.12, 0.34, 0.16], 0, 1), ridge: Finish = ["#e8c98a", 0.4, 0.3, 0.14];

  // ---- The door: a pointed arch of stone, two leaves of oak in it, and the light it keeps ----
  const W = 23, SPRING = 52, RISE = 34, DEEP = 17, door = joint(body, 13, -48, -13);
  const opening: P2[] = [[W, 0], ...arch(W, RISE, 1).map(([x, y]): P2 => [x, y + SPRING]), ...arch(W, RISE, -1).reverse().slice(1).map(([x, y]): P2 => [x, y + SPRING]), [-W, 0]];
  const outside: P2[] = [[W + 6.5, 0], ...arch(W + 6.5, RISE + 9, 1).map(([x, y]): P2 => [x, y + SPRING]), ...arch(W + 6.5, RISE + 9, -1).reverse().slice(1).map(([x, y]): P2 => [x, y + SPRING]), [-W - 6.5, 0]];
  door.slab(stone, [...outside, [-W, 0], ...[...opening].reverse().slice(1)], 5, 9, 1);
  const along = (path: readonly P2[], t: number): P2 => { const k = clamp(t) * (path.length - 1), i = Math.min(path.length - 2, Math.floor(k)), [a, b] = [path[i]!, path[i + 1]!]; return [mix(a[0], b[0], k - i), mix(a[1], b[1], k - i)]; };
  door.tube(gold, 60, 6, (t) => { const [x, y] = along(opening, t); return [x * 1.05, y + 0.6, 5.2]; }, () => 1.1);
  door.tube(bronze, 60, 6, (t) => { const [x, y] = along(outside, t); return [x * 0.93, y - 1.6, 5]; }, () => 0.7);
  for (const side of sides) {
    // A shaft at each jamb with its capital, and leaves of stone up the back of the arch.
    door.vessel(stone, side * (W + 3.4), 0, 5.4, [[3.6, 0], [3.6, 3], [2.4, 4.6], [2.1, 26], [2.1, SPRING - 5], [3.4, SPRING - 1], [3.8, SPRING + 1.4], [0, SPRING + 1.6]], 12);
    door.ring(gold, side * (W + 3.4), SPRING - 5, 5.4, 2.4, 0.6, true);
    door.ring(gold, side * (W + 3.4), 4.8, 5.4, 2.7, 0.6, true);
    times(3, (i) => { const [x, y] = along(arch(W + 7.4, RISE + 10.4, side), 0.24 + i * 0.24); door.plume(stone, 0.8, [x - side * 1.4, y + SPRING - 2.4, 0.6, 2.4], [x + side * 1.8, y + SPRING + 0.4, 0.6, 2], [x + side * 2.2, y + SPRING + 3.8, 0.6, 1.1], [x + side * 0.6, y + SPRING + 4.6, 0.6, 0.3]); });
  }
  door.vessel(gold, 0, SPRING + RISE + 8, 0.6, [[1.8, 0], [2.6, 1.2], [1.1, 2.6], [2.9, 5], [1.5, 7.4], [0, 11]], 14);
  // The way through: walls that go back, and moonlight on the water of the nave at the end of it.
  const way = joint(door, 0, 0, 0);
  way.skin(["#16204a", 0.1, 0.6, 0.5, BEYOND], 44, 1, (u, v) => { const [x, y] = along(opening, u); return [x, y, 0.5 - v * (DEEP + 3)]; });
  way.slab(fade(["#7fd6ff", 0.05, 0.4, 1.35, BEYOND], ["#1b3f96", 0.05, 0.5, 0.85, BEYOND], 6, 82), opening, -DEEP - 2.4, 0.4, 0);
  // Two rows of pillars go away from you to a round window with the moon in it, and its light comes back along the floor.
  const back = -DEEP - 2.1, pale: Finish = ["#e9f9ff", 0.05, 0.4, 1.7, BEYOND];
  way.slab(fade(["#8fd2f7", 0.05, 0.4, 0.55, BEYOND], pale, 0, 34), [[-15, 0], [19, 0], [3.6, 33], [0.6, 33]], back + 0.1, 0.3, 0);
  way.oval(pale, 2, 47, back, 6.4, 6.4, 0.5);
  times(4, (i) => way.block(["#2f63c4", 0.05, 0.5, 0.6, BEYOND], 2, 47, back + 0.5, 13, 0.7, 0.3, 0.05, (i * PI) / 4));
  [0.3, 0.46, 0.72, 1.1].forEach((k, i) => {
    const row: Finish = [["#5fa4ec", "#3f7dda", "#2856b4", "#173680"][i]!, 0.05, 0.5, 0.7, BEYOND], foot = 34 - 33 * k, top = 34 + 24 * k, z = back + 0.6 + i * 0.5;
    for (const side of sides) way.block(row, 2 + side * 17 * k, (foot + top) / 2, z, 5 * k, top - foot, 0.4, 0.05);
    way.tube(row, 22, 4, (t) => { const [x, y] = along([...arch(17 * k, 20 * k, 1), ...arch(17 * k, 20 * k, -1).reverse().slice(1)], t); return [2 + x, top + y, z]; }, () => 1.7 * k, 0.3);
  });
  const leaves = sides.map((side) => {
    const hinge = joint(door, side * W, 0, -0.6), half: P2[] = [[0, 0], [0, SPRING], ...arch(W, RISE, side).slice(1).map(([x, y]): P2 => [x - side * W, y + SPRING]), [-side * W, 0]];
    hinge.slab(oak, side > 0 ? half.map((_, i) => half[half.length - 1 - i]!).reverse() : [...half].reverse(), 1.6, 3.4, 0.5);
    // Planks, a stud at each strap, and the straps themselves, curled at the end.
    times(3, (i) => { const x = -side * (5.6 + i * 5.8); hinge.block(["#170d1c", 0.1, 0.7, 0], x, 32 + i * 3, 1.7, 0.7, 60 + i * 6, 0.5, 0.1); });
    for (const y of [11, 60]) {
      hinge.plume(bronze, 0.5, [0, y, 2, 2.1], [-side * 9, y, 2.2, 1.6], [-side * 17, y, 2.2, 1.1]);
      for (const up of sides) hinge.plume(bronze, 0.5, [-side * 9, y, 2.2, 1.1], [-side * 13, y + up * 3, 2.2, 0.9], [-side * 11.4, y + up * 5.4, 2.2, 0.5]);
      times(3, (i) => hinge.oval(gold, -side * (3 + i * 5.4), y, 3.2, 0.9));
    }
    return hinge;
  });
  // The two bolts ride on the right leaf and reach across to the left one, and a padlock holds each of them there.
  const bolts = [44, 25].map((y, i) => {
    const leaf = leaves[1]!, bolt = joint(leaf, 0, y, 4), lock = joint(bolt, -11.6, -3.4, 3.2), shackle = joint(lock, 3.1, 1.6, 0);
    bolt.plume(bronze, 1, [-31, 0, 0, 1.7], [-16, 0, 0, 1.7], [-3, 0, 0, 1.7]);
    bolt.oval(gold, -31.4, 0, 0, 2.3);
    bolt.oval(gold, -2.6, 0, 0, 2.6);
    for (const x of [-18.4, -5.4]) leaf.block(gold, x, y, 3.4, 3, 6.6, 3.6, 0.6);
    leaves[0]!.block(gold, 18.4, y, 3.4, 3, 6.6, 3.6, 0.6);
    shackle.tube(["#c3d2ea", 0.75, 0.2, 0.16], 16, 8, (t) => { const a = PI * t; return [-3.1 + 3.1 * cos(a), t === 0 || t === 1 ? -1.6 : 2.4 + 3.6 * sin(a), 0]; }, () => 1);
    lock.block(gold, 0, -4, 0, 12, 10.4, 5, 1.2);
    lock.block(bronze, 0, -4, 1.4, 9.2, 7.6, 3.6, 0.7);
    lock.oval(amber(KEYHOLE[i]!), 0, -2.8, 3.4, 1.9, 1.9, 0.9);
    lock.plume(amber(KEYHOLE[i]!), 0.6, [0, -3.4, 3.4, 0.7], [0, -7, 3.3, 1.4]);
    return { bolt, lock, shackle };
  });
  // A candle on a bracket either side: what is left of the light in here is his to put out.
  const flames = sides.map((side, i) => {
    const x = side * (W + 9.4), y = SPRING + 2;
    door.plume(bronze, 1, [side * (W + 4), y - 9, 5, 1], [x + side, y - 8, 6, 1], [x, y - 2, 6, 0.9]);
    door.vessel(gold, x, y - 2, 6, [[0.8, 0], [3.4, 1], [3.7, 2.2], [0, 2]], 16);
    door.vessel(ivory, x, y, 6, [[1.9, 0], [1.8, 6], [1.3, 7], [0, 6.6]], 12);
    const flame = joint(door, x, y + 7.4, 6);
    flame.plume(["#ffe6a0", 0.05, 0.3, 3.4, CANDLE[i]!], 1, [0, 0, 0, 0.7], [0.2, 2, 0, 1.4], [0, 5.6, 0, 0]);
    return flame;
  });

  // ---- The keeper ----
  const keeper = joint(body, -9, -48, 5), robe = joint(keeper, 0, 0, 0);
  robe.skin(gown, 64, 20, (u, v) => {
    const a = u * TAU, r = mix(8.6, 19, v ** 1.4) * (1 + 0.09 * v * sin(a * 9)), trail = 9 * v ** 3 * max(0, sin(a)) ** 2;
    return [r * sin(a) + trail + 3 * (1 - v), 58 - 58 * v, r * 0.82 * cos(a)];
  }, true, (u, v) => 0.68 + 0.4 * sin(u * TAU * 9) * (0.3 + v) - 0.36 * v);
  // Open down the front: the plates of his belly, ring over ring, between two facings of pale silk.
  robe.skin(hide, 10, 26, (u, v) => { const w = (u * 2 - 1) * mix(3.4, 5.6, v), rib = abs(sin(v * PI * 9)); return [w - 2.4 + 2.4 * (1 - v), 54 - 50 * v, mix(8, 16.4, v ** 1.4) + 0.5 + 1.1 * rib - 0.06 * w * w]; }, false, (_, v) => 0.25 + 0.75 * abs(sin(v * PI * 9)));
  for (const side of sides) robe.plume(facing, 0.5, [side * 3.4, 56, 7.6, 1.2], [side * 4.6 - 1.4, 30, 11.6, 1.7], [side * 7 - 2.4, 1, 16.4, 2.2]);
  robe.tube(gold, 48, 5, (t) => { const a = t * TAU, r = 19.4 * (1 + 0.09 * sin(a * 9)); return [r * sin(a) + 9 * max(0, sin(a)) ** 2, 0.8, r * 0.82 * cos(a)]; }, () => 0.9);
  // The tail comes out from under the hem and holds on to nothing.
  const tail = joint(keeper, -12, 3.4, 10);
  const curl = (t: number): P3 => { const a = -PI / 2 - t * TAU * 1.42, r = mix(7.6, 1, t ** 0.8); return [-9 + r * cos(a), 7.6 + r * sin(a), 1.4 * t]; };
  tail.tube(hide, 60, 9, (t) => (t < 0.16 ? [mix(8, -9, t / 0.16), mix(1, 0, t / 0.16), mix(-4, 0, t / 0.16)] : curl((t - 0.16) / 0.84)), (t) => mix(3.5, 1, t) * (1 + 0.13 * abs(sin(t * PI * 22))), 1, (t) => 0.15 + 0.8 * abs(sin(t * PI * 22)));

  // The stoop: a back like the crook of a staff, ringed all the way up, and a fin down it.
  const neck = joint(keeper, 2, 55, 0), over = joint(neck, 5.6, 21, 0), head = joint(over, -16, 7.6, 0);
  const ringed = (part: typeof neck, path: (t: number) => P3, from: number, to: number, rings: number) => {
    part.tube(hide, rings * 6, 14, path, (t, a) => mix(from, to, t) * (1 + 0.1 * abs(sin(t * PI * rings)) + 0.05 * cos(a * 6)), 1, (t, a) => 0.12 + 0.62 * abs(sin(t * PI * rings)) - 0.2 * cos(a));
    times(rings, (i) => { const [x, y] = path((i + 0.5) / rings), [p, q] = path(Math.min(1, (i + 0.6) / rings)), k = Math.hypot(p - x, q - y) || 1, r = mix(from, to, (i + 0.5) / rings) + 0.8; part.oval(ridge, x + ((q - y) / k) * r, y - ((p - x) / k) * r, 0, 1.5, 1.5, 1.3); });
  };
  const bend = (a: P3, b: P3, c: P3, d: P3) => (t: number): P3 => { const s = 1 - t, at = (i: 0 | 1 | 2) => s * s * s * a[i] + 3 * s * s * t * b[i] + 3 * s * t * t * c[i] + t * t * t * d[i]; return [at(0), at(1), at(2)]; };
  ringed(neck, bend([-1, -5, 0], [2, 4, 0], [7.4, 12, 0], [5.6, 22, 0]), 8.8, 6.6, 5);
  ringed(over, bend([0.4, -2, 0], [-1, 9, 0], [-8, 14, 0], [-17, 8, 0]), 6.7, 5.6, 5);
  const fin = joint(neck, 9, 6, 0);
  fin.skin(fade(["#3f78d8", 0.14, 0.3, 0.2], ["#aef0ff", 0.1, 0.25, 0.5], 0, 1), 14, 3, (u, v) => { const [x, y] = bend([1, -8, 0], [5, 0, 0], [6, 8, 0], [2.6, 17, 0])(u); return [x + v * (9 + 1.6 * abs(sin(u * PI * 5))) * sin(PI * (0.12 + 0.8 * u)), y + v * 2, 0.5 * sin(u * 20) * v]; }, false, (_, v) => v);
  times(5, (i) => { const u = 0.1 + i * 0.2, [x, y] = bend([1, -8, 0], [5, 0, 0], [6, 8, 0], [2.6, 17, 0])(u); fin.plume(gold, 0.8, [x, y, 0.4, 0.8], [x + 10.4 * sin(PI * (0.12 + 0.8 * u)), y + 2, 0.4, 0.4]); });
  // A ruff, and the two white bands of his office.
  const ruff = joint(keeper, 2.4, 57, 0);
  ruff.skin(ivory, 72, 3, (u, v) => { const a = u * TAU, r = mix(7.6, 14.4, v); return [r * sin(a), -2.4 * v + 1.3 * v * sin(a * 14), r * 0.86 * cos(a)]; }, true);
  for (const side of sides) ruff.plume(ivory, 0.3, [-3 + side * 1.6, -2, 11, 1.4], [-3.6 + side * 2.4, -8, 12.4, 1.8], [-4 + side * 3, -14, 13, 2.2]);

  // The head hangs from it: a long pipe of a snout, a heavy lid, and a crown of bone.
  head.oval(hide.to, 0, 0, 0, 8.8, 8, 6.8, 0.5);
  head.oval(hide.to, 2.6, -2.8, 0, 7, 6.4, 6.2);
  head.plume(fade(["#5fb6ac", 0.14, 0.36, 0.1], hide.to, -26, -4, "y"), 0.86, [-3, -2, 0, 6], [-9, -9, 0, 3.5], [-15.4, -18, 0, 2.7], [-19.4, -24, 0, 3.1], [-21.4, -27, 0, 4]);
  const lips = joint(head, -21.6, -27.2, 0);
  lips.oval(ridge, 0, 0, 0, 4.4, 1.5, 3.9, -0.64);
  lips.oval(ink, -0.6, -0.9, 0, 3.2, 1, 2.8, -0.64);
  for (const [i, t] of [0.34, 0.52, 0.7].entries()) head.ring(ridge, mix(-3, -19.6, t), mix(-2, -24.6, t), 0, 4.5 - i * 0.7, 0.55, true, -0.64);
  for (const side of sides) {
    // The gill he has for an ear.
    head.plume(facing, 0.4, [5, -1, side * 5.6, 1.8], [10, 1.6, side * 7.6, 3], [15, 5, side * 8.4, 0.3]);
    head.oval(ink, -3, 1.4, side * 5, 4.7, 4.3, 2.8);
    head.ring(gold, -3, 1.4, side * 7.2, 4.6, 0.7);
  }
  const eye = joint(head, -3, 1.4, 7.4), lid = joint(head, -3, 1.6, 7.9);
  eye.oval(kit.light, 0, 0, 0, 3.7, 3.5, 1.2);
  eye.oval(ink, -0.9, -0.7, 1, 1.1, 2.3, 0.5);
  eye.oval(lit(ivory, EYES, 1.4), -1.7, 0.7, 1.5, 0.6);
  lid.shape(new three.SphereGeometry(1, 20, 8, 0, TAU, 0, PI / 2).scale(4.2, 4.1, 1.5).rotateZ(0.26), hide.from);
  head.plume(gold, 0.7, [-9.4, 3, 6.6, 0.4], [-4, 7, 8.2, 1.3], [3.4, 7.6, 7, 0.5]);
  const crown = joint(head, 2.6, 7, 0);
  crown.vessel(gold, 0, -1.6, 0, [[5.4, 0], [6.2, 1], [5.6, 2.2], [6, 3.4], [0, 3.6]], 20);
  times(5, (i) => { const a = (i - 2) * 0.62, tall = i === 2 ? 11 : i % 2 ? 9 : 6.4; crown.plume(bone, 0.8, [4.4 * sin(a), 1, 1.6 * cos(a), 1.6], [7 * sin(a), tall * 0.6, 1.6 * cos(a), 1.1], [10 * sin(a), tall, 1.4 * cos(a), 0]); crown.oval(gold, 5 * sin(a), 0.8, 5 * cos(a), 1); });

  // His arms: one holds the keys out before him, one is never far from the bolt.
  const sleeve = (x: number, y: number, z: number, way: P3, length: number) => {
    const arm = joint(keeper, x, y, z), [dx, dy, dz] = way, tip: P3 = [dx * length, dy * length, dz * length];
    arm.plume(gown.to, 0.9, [0, 0, 0, 5.6], [tip[0] * 0.5, tip[1] * 0.5 - 1, tip[2] * 0.5, 4.8], [...tip, 5.4]);
    arm.skin(gown, 16, 6, (u, v) => { const k = u, drop = mix(4, 19, k * k) * v; return [tip[0] * k + 1.5 * v, tip[1] * k - drop, tip[2] * k + 1.2 * sin(u * 14) * v]; }, false, (u, v) => 0.95 - 0.55 * v + 0.2 * sin(u * 20) * v);
    arm.oval(gold, ...tip, 2.4, 6.2, 5.6, Math.atan2(dy, dx));
    arm.oval(ivory, tip[0] + dx * 1.8, tip[1] + dy * 1.8, tip[2] + dz * 1.8, 1.6, 5, 4.6, Math.atan2(dy, dx));
    const hand = joint(arm, tip[0] + dx * 5, tip[1] + dy * 5, tip[2] + dz * 5);
    hand.oval(hide.to, 0, 0, 0, 3.7, 3.2, 3);
    return { arm, hand };
  };
  const near = sleeve(-4, 47, 8, [-0.88, 0.1, 0.46], 19), far = sleeve(7, 46, 1, [0.82, -0.3, 0.2], 15);
  times(3, (i) => { near.hand.plume(hide.to, 1, [-1, 1.6 - i * 1.8, 1.6, 1.6], [-4.6, 0.6 - i * 1.7, 2.8, 1.3], [-4.8, -2.6 - i * 0.9, 2.4, 0.8]); far.hand.plume(hide.to, 1, [1, 1.6 - i * 1.8, 1, 1.5], [5, 1.2 - i * 1.7, 1.4, 1.2], [6.6, -0.8 - i * 1.4, 1, 0.5]); });
  // The ring of keys: one for every door there was.
  const hoop = joint(near.hand, -2.4, -1.6, 1.4), R = 10.6;
  hoop.ring(gold, 0, -R, 0, R, 1.3);
  const keys = [-0.95, -0.48, 0, 0.5, 0.98].map((a, i) => {
    const long = [14, 17, 22, 16, 13][i]!, wire = i === 2 ? 1.5 : 1.1, metal = i === 2 ? gold : i % 2 ? bronze : (["#c3d2ea", 0.7, 0.24, 0.14] as const), key = joint(hoop, R * sin(a), -R - R * cos(a), 0), bow = i === 2 ? 3.6 : 2.7;
    if (i === 2) for (const [x, y] of [[-2.6, -bow], [2.6, -bow], [0, -bow - 2.6], [0, -bow + 2.6]] as const) key.ring(metal, x, y, 0, 2, 0.8);
    else key.ring(metal, 0, -bow, 0, bow, wire * 0.8);
    key.plume(metal, 1, [0, -bow * 1.9, 0, wire], [0, -long, 0, wire]);
    key.oval(metal, 0, -bow * 2.2, 0, wire * 1.7, wire, wire * 1.7);
    // Its bit, notched.
    const s = i % 2 ? 1 : -1;
    key.block(metal, s * wire * 2, -long + 1.6, 0, wire * 3.4, 2, 1.6, 0.3);
    key.block(metal, s * wire * 2.3, -long + 4.8, 0, wire * 4, 2, 1.6, 0.3);
    return key;
  });

  kit.moves((now) => {
    const { time, wind, strike, hit, move, blow, tell } = now, down = tell("fallen");
    const rattle = move === 0, slam = move === 1, shoot = move === 2, snuff = move === 3;
    // How far each lock has sprung: all the way for all, as he falls. He shoots both bolts himself.
    const left = tell("locks"), shutNow = shoot ? max(wind, strike) : 0;
    const sprung = [clamp(2 - left), clamp(1 - left)].map((k) => max(k, down) * (1 - shutNow));
    const wide = max(ramp(sprung[1]!, 0.35, 1), slam ? ramp(wind, 0, 0.8) : 0) * (slam ? 1 - ramp(strike, 0, 0.5) : 1);
    bolts.forEach(({ bolt, lock, shackle }, i) => {
      const k = slam && wide > 0 ? max(sprung[i]!, wide) : sprung[i]!, free = ramp(k, 0, 0.45), drawn = shoot ? max(wind, ramp(k, 0.4, 1)) * (1 - ramp(strike, 0, 0.4)) : ramp(k, 0.4, 1);
      bolt.position.x = 10 * drawn;
      lock.rotation.z = 0.5 * free + 0.07 * sin(time * 1.6 + i) + (rattle ? 0.16 * strike * sin(time * 40) : 0);
      lock.position.y = -3.4 - 2.6 * free;
      shackle.position.y = 1.6 + 3 * free;
      shackle.rotation.y = -1.9 * free;
      lamps[KEYHOLE[i]!] = (1 - free) * (0.8 + 0.12 * sin(time * 2.2 + i * 2) + 0.5 * shutNow);
    });
    leaves.forEach((leaf, i) => (leaf.rotation.y = (i ? -1 : 1) * (1.12 * wide + 0.02 * sin(time * 1.1 + i) * wide)));
    lamps[BEYOND] = 0.04 + wide * (0.92 + 0.08 * sin(time * 1.3));
    door.rotation.z = slam ? 0.05 * strike * sin(time * 34) * (1 - strike) - 0.03 * wind : 0;
    door.position.x = 13 + (slam ? -3 * strike : 0);
    flames.forEach((flame, i) => {
      const alight = (snuff ? 1 - ramp(wind + strike, 0.7, 1) : 1) * (1 - down), waver = 1 + 0.12 * sin(time * 9 + i * 2) + 0.07 * sin(time * 23 + i);
      flame.scale.set(0.2 + 0.8 * alight, max(0.02, alight * waver), 0.2 + 0.8 * alight);
      flame.rotation.z = 0.1 * sin(time * 5 + i) - (snuff ? 0.8 * strike : 0);
      lamps[CANDLE[i]!] = alight * waver;
    });

    // He looks down at you, and comes further down for a blow; through that snout he blows out a candle.
    const nod = 0.045 * sin(time * 0.9), shake = rattle ? strike : 0;
    keeper.position.set(-9 - (rattle ? 8 : 6) * strike + (slam ? 3 * wind : 0), -48, 5);
    keeper.rotation.z = -0.05 * wind + 0.1 * strike - 0.08 * hit;
    neck.rotation.z = 0.35 * nod - 0.14 * wind + (snuff ? 0.3 : 0.2) * strike - 0.2 * hit;
    over.rotation.z = 0.6 * nod - (snuff ? 0.34 : 0.16) * wind + (snuff ? 0.34 : 0.18) * strike - 0.2 * hit + 0.22 * down;
    head.rotation.z = nod - (snuff ? 0.75 : 0.22) * wind - (snuff ? 1.3 : 0.24) * strike - 0.34 * hit + 0.3 * down;
    lips.scale.setScalar(1 + (snuff ? 0.6 * strike : 0.06 * sin(time * 2)));
    fin.rotation.y = 0.24 * sin(time * 3.1);
    crown.rotation.z = -0.1 * hit;
    tail.rotation.z = 0.05 * sin(time * 1.3) - 0.2 * strike + 0.2 * hit;
    near.arm.rotation.set(0, 0, 0.04 * sin(time * 1.1) - (rattle ? 0.62 : 0.3) * wind + (rattle ? 0.05 : 0.12) * strike - 0.3 * hit + 0.25 * down);
    far.arm.rotation.set(0, 0, 0.05 * sin(time * 1.1 + 1) + (slam ? 0.7 * wind - 0.5 * strike : 0.12 * wind) + (shoot ? -0.3 * strike : 0) + 0.2 * hit);
    // The keys hang plumb, and are late for everything.
    const swing = 0.1 * sin(time * 1.6) + (rattle ? 0.9 * wind - 1.05 * strike : 0.3 * wind - 0.3 * strike) + 0.5 * hit;
    hoop.rotation.z = swing - near.arm.rotation.z - keeper.rotation.z;
    keys.forEach((key, i) => (key.rotation.z = 0.12 * sin(time * 1.6 - 0.9 - i * 0.35) - 0.6 * swing + shake * (0.5 * sin(time * 38 + i * 2.1) + (i - 2) * 0.24) + (blow % 2 ? 0.1 : -0.1) * shake));
    // The lid is never all the way up; anger lifts it.
    const open = (1 - 0.95 * blink(time, 2)) * (1 - 0.9 * clamp(hit * 1.4)) * (1 - down);
    lid.position.y = 1.6 + 2.2 * strike * open;
    lid.scale.y = 1 + 1.1 * (1 - open) * 0.5;
    eye.scale.y = max(0.05, open);
  });
  kit.stance = ({ time, wind, strike, hit }) => {
    body.rotation.set(0.03, -0.3 + 0.03 * sin(time * 0.8) - 0.05 * strike, 0.01 * sin(time * 1.1) + 0.03 * strike - 0.06 * hit - 0.02 * wind);
    body.position.set(3 * hit, 0, 0);
  };
};
