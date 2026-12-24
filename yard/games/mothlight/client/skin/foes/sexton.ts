// The Sexton: a horseshoe crab who digs the graves of the drowned church. His shell is his hat, and the churchyard grows on
// it; his tail is a crook with the passing-bell on it. For each card of yours he has buried a little grave lies beside him,
// a corner of the card standing out of it.

import type { Build, Finish, P2, P3 } from "./kit.ts";
import { EYES, TAU, blink, bronze, clamp, dice, fade, gold, ink, ivory, lit, max, mix, ramp, sides, thrownOver, times } from "./kit.ts";

const { sin, cos, exp, abs, PI } = Math;
/** What is written on the cards in the graves still shines a little. */
const KEPT = 2;
/** Where each lies, and how its card leans; and how high a card stands in one. */
const STANDS = 8;
/** Where a card of yours comes to him (outcome.tsx `MOUTHS`). */
const HANDED: P3 = [-80, 2, 22];
const GRAVES: readonly (readonly [...P3, number])[] = [[-54, -39, 36, 0.4], [-86, -31, 2, -0.5], [-93, -39, 36, 0.44], [57, -39, 38, -0.42], [77, -32, 10, 0.4], [-122, -31, 4, 0.46]];

/** The outline of the shell from above, a horseshoe: `a` round from its brow, its ends drawn out behind it. */
const rim = (a: number): P2 => {
  const b = abs(a), far = 1 + 0.34 * exp(-(((b - 2.42) / 0.26) ** 2)) - 0.36 * ramp(b, 2.6, PI);
  return [-cos(a) * (b < PI / 2 ? 41 : 33) * far, sin(a) * 37 * (1 + 0.1 * exp(-(((b - 2.42) / 0.3) ** 2)))];
};
/** How high the shell is `p` of the way out to its rim: a crown, and a brim. */
const dome = (p: number): number => 27 * cos((clamp(p) * PI) / 2) ** 1.25 + 3.4 * exp(-(((p - 0.98) / 0.16) ** 2));

export const sexton: Build = (kit) => {
  const { body, joint, reach, lamps } = kit;
  kit.tall = 0.94;
  kit.wide = 1.36;
  kit.rest = { health: 1, next0: 1, buries: 0 };
  const shell = fade(["#4a2622", 0.08, 0.5, 0.04], ["#c27a45", 0.12, 0.44, 0.12], 0, 1), under: Finish = ["#1a1026", 0.1, 0.6, 0.01], limb = fade(["#3a2846", 0.14, 0.42, 0.04], ["#8a6d8f", 0.14, 0.36, 0.08], -46, -4);
  const earth = fade(["#241722", 0.02, 0.9, 0.01], ["#86583c", 0.02, 0.9, 0.08], 0, 1), clod: Finish = ["#5f3d2e", 0.02, 0.92, 0.05], stone: Finish = ["#9fa9c4", 0.04, 0.62, 0.08], cut: Finish = ["#4b5578", 0.04, 0.7, 0.02];
  const weed = fade(["#1c5a50", 0.08, 0.5, 0.05], ["#7fd08a", 0.06, 0.4, 0.14], 0, 1), iron = fade(["#39415e", 0.7, 0.42, 0.04], ["#dfe9f7", 0.8, 0.22, 0.16], 0, 1), ash = fade(["#5a3a2c", 0.08, 0.6, 0.03], ["#b98552", 0.1, 0.5, 0.08], 0, 1);
  const roll = dice(41);

  // He looks along his own -x, which the joint he stands in turns to you and to Pip.
  const crab = joint(body, 4, 0, 0), hat = joint(crab, 0, -12, 0);
  crab.rotation.y = 0.98;
  // ---- The shell: crown, brim and the dark under it ----
  hat.skin(shell, 96, 30, (u, v) => {
    const a = ((u + 0.5) % 1) * TAU - PI, [rx, rz] = rim(a), p = v < 0.76 ? v / 0.76 : v < 0.84 ? 1 : mix(1, 0.55, (v - 0.84) / 0.16), x = rx * p, z = rz * p;
    // Three keels run back over it.
    const keel = 1.9 * exp(-((z / 2.6) ** 2)) * ramp(p, 0.1, 0.4) * (1 - ramp(p, 0.8, 1)) + 1.5 * (exp(-(((z - 17) / 2.4) ** 2)) + exp(-(((z + 17) / 2.4) ** 2))) * (1 - ramp(p, 0.75, 0.98));
    return [x, v < 0.76 ? dome(p) + keel : v < 0.84 ? 3.4 - 3 * ((v - 0.76) / 0.08) : mix(0.4, 6, (v - 0.84) / 0.16), z];
  }, true, (u, v) => (v > 0.84 ? 0 : 0.36 + 0.5 * ramp(v, 0.42, 0.76) + 0.14 * sin(u * TAU * 22) * ramp(v, 0.5, 0.7) - 0.3 * ramp(v, 0.76, 0.84)));
  // The brim's edge, worn bright, and rivets of barnacle.
  hat.tube(["#e0b27a", 0.3, 0.28, 0.12], 84, 6, (t) => { const [x, z] = rim(t * TAU - PI); return [x * 1.005, 2.6, z * 1.005]; }, () => 1.25);
  times(13, (i) => { const a = -1.9 + 3.8 * roll(), p = 0.72 + 0.18 * roll(), [x, z] = rim(a), r = 1.2 + 1.5 * roll(); hat.vessel(ivory, x * p, dome(p) - 0.4, z * p, [[r, 0], [r * 0.62, r * 0.9], [r * 0.34, r * 0.86]], 9); });
  hat.oval(under, -4, 1, 0, 26, 9, 24);

  // ---- The churchyard on it: earth, weed, and two stones nobody reads ----
  const yard = joint(hat, 0, 0, 0);
  yard.skin(earth, 60, 12, (u, v) => {
    const a = ((u + 0.5) % 1) * TAU - PI, p = v * (0.66 + 0.1 * sin(a * 3 + 1) + 0.07 * sin(a * 7)), [x, z] = rim(a);
    return [x * p, dome(p) + (v > 0.94 ? -0.6 : 3.4 - 1.6 * v + 0.9 * sin(x * p * 0.5) * cos(z * p * 0.45)), z * p];
  }, true, (u, v) => 0.75 + 0.3 * sin(u * TAU * 5 + v * 9) - 0.5 * v);
  const slab = (x: number, y: number, z: number, wide: number, high: number, lean: number, turn: number) => {
    const at = joint(yard, x, y, z), top: P2[] = [[-wide, 0], [wide, 0], [wide, high - wide * 0.9], ...Array.from({ length: 9 }, (_, i): P2 => { const a = (i * PI) / 8; return [wide * cos(a), high - wide * 0.9 + wide * 0.9 * sin(a)]; }).slice(1, -1), [-wide, high - wide * 0.9]];
    at.rotation.set(0, turn, lean);
    at.slab(stone, top, 2, 4, 0.7);
    // A moth, and the lines under it worn away.
    for (const side of sides) at.plume(cut, 0.4, [0, high * 0.66, 2.2, 0.5], [side * wide * 0.34, high * 0.78, 2.2, wide * 0.17], [side * wide * 0.6, high * 0.7, 2.2, 0.3]);
    for (const k of [0.46, 0.34, 0.22]) at.block(cut, (k - 0.34) * 3, high * k, 2.1, wide * (1.2 - abs(k - 0.34) * 3), 0.9, 0.4, 0.1);
    return at;
  };
  slab(3, 27, -4, 7.4, 21, 0.13, -1.1);
  slab(13, 20, 15, 5, 13, -0.24, -0.9);
  times(26, (i) => {
    const a = -PI + (i / 26) * TAU + 0.2 * roll(), p = 0.24 + 0.4 * roll(), [rx, rz] = rim(a), x = rx * p, z = rz * p, y = dome(p) + 2, tall = 5 + 7 * roll(), way = roll() - 0.5;
    yard.plume({ ...weed, start: y, end: y + tall }, 0.4, [x, y, z, 0.9], [x + 1.4 * way, y + tall * 0.55, z, 0.8], [x + 6 * way, y + tall, z + 1.6 * way, 0.1]);
  });
  // Weed hangs off the brim.
  const strands = [[-0.86, 15, 0], [-1.25, 22, 1], [0.75, 11, 0], [1.6, 17, 1], [-2.2, 12, 1]].map(([a, long, k]) => {
    const [x, z] = rim(a!), at = joint(hat, x * 0.99, 2.6, z * 0.99);
    at.plume({ ...weed, start: -long!, end: 6 }, 0.35, [-x * 0.2, 6.4, -z * 0.2, 1.4], [0, 1.4, 0, 1.9], [0.6, -long! * 0.5, 0, 2.2 - 0.5 * k!], [-1.4, -long!, 0, 0.3]);
    at.plume({ ...weed, start: -long!, end: 6 }, 0.35, [-x * 0.1 + 2, 4, -z * 0.1, 0.8], [2.4, 0.6, 0.4, 1.2], [3, -long! * 0.36, 0.6, 1.5], [2, -long! * 0.7, 0.4, 0.2]);
    return at;
  });

  // ---- The hind shell with its thorns, and the tail, bent over to a crook ----
  const hind = joint(crab, 24, -9, 0), tail = joint(hind, 25, 3, 0), crook = joint(tail, 17, 27, 0), bell = joint(crook, -15.4, 7.6, 0);
  hind.skin(shell, 48, 14, (u, v) => { const a = u * TAU, p = sin((v * PI) / 2), wide = 1 - 0.2 * cos(a); return [27 * p * cos(a), 13.5 * cos((v * PI) / 2) ** 1.1 - 2, 23 * p * sin(a) * wide]; }, true, (_, v) => 0.3 + 0.5 * v);
  for (const side of sides) times(5, (i) => { const a = 0.5 + i * 0.42, x = 25 * cos(a), z = side * 24 * sin(a); hind.plume(["#e0b27a", 0.2, 0.34, 0.1], 0.8, [x, -1, z, 1.9], [x + 5, 0.4, z * 1.2, 1.2], [x + 11, 2.4, z * 1.3, 0.1]); });
  tail.plume(shell.to, 1, [-6, -1, 0, 4.4], [5, 2, 0, 3.6], [14, 13, 0, 3], [17, 27, 0, 2.6]);
  crook.plume(shell.to, 1, [0, -1, 0, 2.6], [-1.6, 9, 0, 2.2], [-8, 14, 0, 1.8], [-14, 11.6, 0, 1.3], [-15.6, 8, 0, 0.9]);
  times(4, (i) => tail.ring(["#6b4650", 0.2, 0.4, 0.04], mix(3, 16.6, i / 3), mix(1, 25, (i / 3) ** 1.4), 0, 3.5 - 0.25 * i, 0.5, true, mix(-1.1, -0.14, i / 3)));
  bell.ring(gold, 0, -1.4, 0, 1.5, 0.5);
  bell.vessel(fade(["#7a4a2c", 0.6, 0.4, 0.05], ["#f0b765", 0.7, 0.26, 0.16], -14, -2), 0, -14.6, 0, [[7.2, 0], [7.6, 0.7], [6.6, 2.2], [5.2, 5.4], [4.7, 9], [3.4, 11.4], [0, 12]], 26);
  bell.vessel(ink, 0, -14.2, 0, [[6.6, 0], [4.4, 5], [0, 6]], 20);
  bell.ring(gold, 0, -11.8, 0, 6.1, 0.4, true);
  const clapper = joint(bell, 0, -5, 0);
  clapper.plume(bronze, 1, [0, 0, 0, 0.6], [0, -8, 0, 0.7]);
  clapper.oval(gold, 0, -10, 0, 1.9);

  // ---- His face, back in the shade of the brim ----
  const face = joint(crab, -17, -16, 0);
  face.rotation.y = -PI / 2;
  const skin = fade(["#45304f", 0.08, 0.5, 0.03], ["#a78aa0", 0.08, 0.44, 0.1], -13, 9);
  face.oval(skin, 0, -2, 1, 15.6, 11, 9);
  face.oval(skin, 0, -8, 5, 10, 6.4, 7);
  const eyes = joint(face, 0, 1, 9.4), lids = sides.map((side) => joint(face, side * 6.6, 1.4, 9.8));
  sides.forEach((side, i) => {
    face.oval(ink, side * 6.6, 1, 8.4, 5.6, 4.6, 2.4, side * 0.16);
    eyes.oval(lit(kit.light, EYES, 0.86), side * 6.6, 0, 0.6, 3.8, 3.4, 1.5);
    eyes.oval(ink, side * 6.6 + 0.2, -0.3, 1.9, 1.2, 2, 0.6);
    eyes.oval(lit(ivory, EYES, 1.4), side * 6.6 - 1.2, 1, 2.3, 0.6);
    lids[i]!.shape(new kit.three.SphereGeometry(1, 18, 8, 0, TAU, 0, PI / 2).scale(6, 5.2, 3).rotateX(0.2), skin.to);
    // Bags under them; he has not slept either.
    face.plume(skin.from, 0.7, [side * 2.4, -3, 10.4, 0.5], [side * 6.6, -4.8, 10.6, 1.1], [side * 11, -2.4, 8.4, 0.4]);
  });
  // Feelers that are always at work, under a long upper lip.
  const jaws = sides.map((side) => {
    const jaw = joint(face, side * 3.4, -8.6, 11);
    jaw.plume(["#d9b48c", 0.12, 0.36, 0.1], 0.8, [0, 1, 0, 1.9], [side * 3.6, -2.6, 1.6, 2.1], [side * 2.4, -7.4, 2.4, 1.3], [-side * 1.4, -9.4, 2.2, 0.2]);
    jaw.plume(["#b98a78", 0.12, 0.4, 0.08], 0.8, [side * 2.6, 1.4, -1, 1.4], [side * 8, -1.4, 0, 1.6], [side * 9, -7, 1, 0.9], [side * 6, -10, 1.4, 0.1]);
    return jaw;
  });

  // ---- Legs, bowed out from under the brim ----
  const legs = sides.map((side) => {
    const at = joint(crab, 0, -12, side * 12);
    for (const [x, out, k] of [[-10, 25, 1], [4, 30, 1.08], [18, 25, 1]] as const) {
      at.plume({ ...limb, start: -27, end: 6 }, 0.9, [x * 0.7, 0, 0, 4.4], [x * 1.1, 1, side * out * 0.55, 4 * k], [x * 1.3, -8, side * out * 0.95, 3.4 * k], [x * 1.45, -17, side * out, 2.9 * k], [x * 1.55, -25.4, side * (out + 1), 1.9]);
      at.oval(["#a98aa4", 0.14, 0.36, 0.08], x * 1.28, -7, side * out * 0.93, 3.9 * k);
      for (const s of sides) at.plume(["#d9b48c", 0.12, 0.36, 0.1], 0.8, [x * 1.55, -24, side * (out + 1), 1.5], [x * 1.55 - 3 + s * 1.6, -26, side * (out + 2) + s * 1.6, 1], [x * 1.55 - 6 + s, -26.4, side * (out + 2.4) + s * 1.2, 0.1]);
    }
    return at;
  });

  // ---- The arm he digs with, and the spade, taller than he is ----
  const arm = joint(crab, -15, -15, 21), hand = joint(arm, -20, 3, 13), spade = joint(hand, -2, 0, 1), far = joint(crab, -18, -16, -20);
  const claw = (at: typeof body, side: number) => { for (const k of sides) at.plume(["#d9b48c", 0.12, 0.34, 0.1], 0.85, [1.4, k * 3, side * 1.4, 2.6], [-2.6, k * 4.4, side * 3.4, 2.2], [-6, k * 1.6, side * 3.6, 0.4]); at.oval(limb.to, 2, 0, 0, 5.4, 5, 4.8); };
  arm.plume(limb.to, 0.95, [4, 2, -8, 5], [-3, -6, 3, 5.4], [-12, -5, 11, 4.6], [-19, 2, 13, 4.4]);
  arm.oval(["#a98aa4", 0.14, 0.36, 0.08], -8, -6.4, 8, 5.6);
  claw(hand, 1);
  far.plume(limb.to, 0.95, [4, 2, 6, 4.6], [-6, -8, -2, 4.8], [-14, -12, -3, 4], [-18, -13, -1, 3.4]);
  const palm = joint(far, -19.4, -13, -1);
  claw(palm, -1);
  palm.rotation.z = 0.7;
  spade.plume({ ...ash, start: -14, end: 30 }, 1, [0, -14, 0, 1.9], [0.3, 4, 0, 1.75], [-0.2, 33, 0, 1.6]);
  spade.plume(ash.to, 1, [0, 33, -6.4, 1.5], [0, 34, 0, 2], [0, 33, 6.4, 1.5]);
  spade.vessel(iron, 0, -15.6, 0, [[2.5, 0], [2.7, 4], [2.2, 8]], 14);
  // The blade: a church's spade, its foot worn round, clay on it.
  const blade = joint(spade, 0, -12.4, 0), edge: P2[] = [[-8.4, 0], [-3, 2], [3, 2], [8.4, 0], [9, -11], [6.6, -17], [0, -20.6], [-6.6, -17], [-9, -11]];
  blade.rotation.y = -0.55;
  blade.slab({ ...iron, start: 0, end: -20 }, [...edge].reverse(), 1, 2, 0.7);
  blade.plume(iron.to, 0.5, [0, 1.4, 1, 1.2], [0, -9, 1.2, 0.8], [0, -14, 1, 0.2]);
  blade.skin(clod, 12, 5, (u, v) => { const x = mix(-7, 7, u), y = mix(-12 + 2.4 * sin(u * 9), -18.4 + 0.1 * x * x * 0.9, v); return [x, y, 1.3 + 1.3 * sin(v * PI) * sin(u * PI)]; });
  const load = joint(blade, 0, -8, 1.4);
  load.rock(clod, 0, 0, 3, 7, 6, 4.4, 5, 0.3);
  load.rock(earth.from, 3, 4, 4, 3.6, 3, 3, 9, 0.3);

  // ---- What he throws up before him, and the graves ----
  const bank = reach(body, -48, -37, 12);
  bank.skin({ ...earth, start: -1, end: 15 }, 44, 8, (u, v) => { const a = u * TAU, r = v * (1 + 0.1 * sin(a * 5) + 0.05 * sin(a * 9 + 2)); return [23 * r * sin(a), 17 * (1 - v * v) * (1 + 0.16 * sin(a * 3 + v * 5)) - 0.5, 15 * r * cos(a)]; }, true);
  times(9, (i) => bank.rock(i % 3 ? clod : stone, -17 + 4.4 * i + 2 * roll(), 5 + 9 * sin((i / 8) * PI) * roll(), 9 + 4 * roll(), 2.2 + 1.8 * roll(), 2 + roll(), 2, 60 + i, 0.3));
  // Its corner stands out: the pale stock, the dark frame, and the light that is painted there.
  const cardIn = (at: typeof body, y: number) => {
    at.block(["#fff3d4", 0.04, 0.4, 0.34, KEPT], 0, y, 0, 12.4, 14.4, 1, 0.4);
    at.block(["#26479c", 0, 0.85, 0.12], 0, y + 1.1, 0.9, 10, 9.4, 0.5, 0.1);
    at.oval(["#ffd98a", 0.05, 0.3, 0.95, KEPT], 1.2, y + 1.9, 1.5, 2.3, 2.3, 0.5);
  };
  const graves = GRAVES.map(([x, y, z, lean], i) => {
    // It leans as its card does, and the earth lies level in it.
    const grave = reach(body, x, y, z), k = i % 2 ? 0.94 : 1.04, c = cos(lean), d = sin(lean), level = (a: number, b: number, far: number): P3 => [a * c + b * d, b * c - a * d, far];
    cardIn(grave, STANDS);
    grave.skin({ ...earth, start: -1, end: 6.5 }, 32, 6, (u, v) => { const a = u * TAU, r = v * (1 + 0.09 * sin(a * 4 + i) + 0.05 * sin(a * 9)); return level(11.8 * k * r * sin(a), 7.4 * (1 - v * v) - 0.6, 1 + 7.4 * k * r * cos(a)); }, true);
    times(4, (j) => grave.rock(j % 2 ? clod : earth.to, ...level(-8 + 5 * j + roll(), 1.4 + roll(), 5 + 2 * roll()), 1.8, 1.5, 1.5, i * 9 + j, 0.3));
    return { grave, x, y, lean };
  });
  // The one that goes under now; and what comes off the spade with it.
  const going = reach(body, 0, 0, 0), thrown = reach(body, 0, 0, 0);
  cardIn(going, 0);
  times(4, (i) => thrown.rock(i % 2 ? clod : earth.to, -4 + 3.4 * i, 3 * sin(i * 2.2), 2 * cos(i * 3), 2.6 - 0.3 * i, 2.1, 2.2, 90 + i, 0.3));

  kit.moves((now) => {
    const { time, wind, strike, hit, move, blow, tell } = now, down = tell("fallen"), buried = tell("buries");
    const digs = move === 0, fills = move === 1, tolls = move === 2, whole = Math.floor(buried + 1e-3), some = buried - whole > 2e-3 ? buried - whole : 0;
    // While a card goes under, the count is on its way from one to the next, and he is at it.
    const dig = sin(PI * some) * (1 - down), breath = sin(time * 1.1);

    // Struck, he claps his hat down over himself; under it he looks up to strike.
    const tuck = max(clamp(hit * 1.2), down);
    hat.position.set(-3 * strike * +digs, -12 + 0.7 * breath - 7 * tuck + 3 * wind + 1.4 * dig, 0);
    hat.rotation.set(0.02 * breath, 0, -0.03 + 0.02 * sin(time * 0.8) + 0.16 * tuck - 0.17 * wind + 0.1 * strike * +!tolls + 0.06 * dig);
    face.position.set(-17 - 3 * strike + 6 * tuck, -16 + 0.5 * breath - 2 * tuck, 0);
    face.rotation.x = 0.1 + 0.07 * sin(time * 0.7) - 0.12 * wind + 0.12 * dig;
    const shut = max(blink(time, 0.4) * (1 - strike), tuck), open = mix(0.62, 0.95, max(wind, strike)) * (1 - shut);
    eyes.scale.y = max(0.05, (0.7 + 0.35 * max(wind, strike)) * (1 - shut));
    lids.forEach((lid, i) => lid.rotation.set(mix(1.05, -0.3, open), 0, sides[i]! * (-0.24 + 0.5 * max(wind, strike))));
    jaws.forEach((jaw, i) => { jaw.rotation.set(0.12 * sin(time * 5.2 + i * 2) - 0.5 * strike, 0, sides[i]! * (0.12 * sin(time * 3.7 + i * 1.7) + 0.4 * strike)); });
    legs.forEach((leg, i) => { leg.position.y = -12 + 0.4 * breath; leg.scale.set(1, (1 - 0.3 * tuck) * (1 + 0.025 * breath), 1 + 0.12 * tuck); leg.rotation.y = 0.06 * sides[i]! * strike; });
    yard.rotation.z = -0.02 * tuck;
    strands.forEach((s, i) => (s.rotation.z = 0.1 * sin(time * 1.4 + i * 1.3) + 0.3 * strike - 0.3 * wind + 0.4 * hit));

    // He leans on it; it goes up over his hat and comes down, or under and up with earth on it.
    const over = digs ? wind : 0, chop = digs ? strike : 0, scoop = fills ? wind : 0, fling = fills ? strike : 0, prop = 1 - clamp(max(over, chop, scoop, fling, dig, down));
    // Up in front of him, and down on you; or low and back for a load, and that thrown.
    arm.rotation.set(0.12 * over, -0.2 * chop - 0.25 * fling, 0.04 * breath * (1 - prop) - 0.85 * over + 0.2 * chop + 0.3 * scoop - 0.6 * fling + 0.1 * dig - 0.2 * hit);
    arm.position.set(-15 - 13 * chop - 5 * fling - 4 * dig, -15 + 5 * over + 0.6 * breath, 21);
    spade.rotation.set(0.05 * prop, 0, -0.07 * prop - 1.7 * over - 1.15 * chop + 0.75 * scoop - 1.5 * fling - 0.45 * dig + 0.7 * sin(TAU * some) * dig + 1.25 * down);
    spade.position.y = -4 * dig * (1 - some) + (tolls ? 3 * abs(sin(time * 9)) * strike * 0.6 : 0);
    blade.rotation.y = -0.55 - 0.9 * over;
    load.scale.setScalar(max(0.01, max(scoop * ramp(scoop, 0.5, 1), fling * (1 - ramp(fling, 0.5, 0.9)), ramp(some, 0.25, 0.5) * (1 - ramp(some, 0.62, 0.8)))));
    far.rotation.z = 0.05 * breath - 0.4 * wind + 0.4 * strike;

    // The bell hangs plumb, and swings by itself when nobody looks; at a knell the whole tail throws it.
    const throws = tolls ? 0.5 * wind - 0.16 * strike : 0.12 * wind - 0.12 * strike, sway = 0.09 * sin(time * 1.5);
    hind.rotation.z = 0.02 * breath + 0.06 * tuck;
    tail.rotation.z = 0.03 * sin(time * 0.9) - throws - 0.4 * down;
    crook.rotation.z = 0.04 * sin(time * 0.9 - 0.6) - 0.8 * throws + 0.2 * hit;
    const rung = tolls ? 0.8 * wind - 1.25 * strike * (blow % 2 ? -0.85 : 1) : 0;
    bell.rotation.z = sway + rung + 0.6 * hit - tail.rotation.z - crook.rotation.z;
    clapper.rotation.z = -1.2 * sway - 0.75 * rung + 0.3 * sin(time * 1.5 - 1.2);

    const wall = ramp(tell("block"), 0, 14) * (1 - down);
    bank.visible = wall > 0.01;
    bank.scale.set(0.5 + 0.5 * wall, max(0.01, wall), 0.5 + 0.5 * wall);
    // The earth comes up round it as the card goes in, and it is one of the graves.
    const tilt = thrownOver(bank), c = cos(tilt), d = sin(tilt);
    graves.forEach(({ grave, x, y, lean }, i) => {
      const k = ramp(clamp(buried - i), 0.42, 0.95);
      grave.visible = k > 0.01;
      grave.scale.setScalar(0.12 + 0.88 * k);
      const up = y - 4 * (1 - k);
      grave.position.set(x * c + up * d, up * c - x * d, grave.position.z);
      grave.rotation.z = lean - tilt;
    });
    going.visible = some > 0.01 && whole < GRAVES.length && down < 0.1;
    if (going.visible) {
      const [x, y, z, lean] = GRAVES[whole]!, high = STANDS + 22 * (1 - ramp(some, 0.2, 0.85)), turned = lean * ramp(some, 0, 0.6), k = ramp(some, 0, 0.45);
      going.position.set(mix(HANDED[0], x - high * sin(turned), k), mix(HANDED[1], y + high * cos(turned), k), mix(HANDED[2], z + 1.4, k));
      going.rotation.z = turned;
    }
    lamps[KEPT] = 0.72 + 0.24 * sin(time * 1.7);
    const t = fills ? clamp((strike - 0.15) / 0.75) : clamp((some - 0.4) / 0.5);
    thrown.visible = t > 0.01 && t < 0.99;
    thrown.position.set(-52 - (fills ? 48 : 16) * t, -31 + 34 * sin(PI * t), 28);
    thrown.scale.setScalar(1 + 0.5 * t);
    thrown.rotation.set(t * 5, t * 3, 0);
  });
  kit.stance = ({ time, wind, strike, hit, move, tell }) => {
    const down = tell("fallen");
    body.rotation.set(0.1, -0.3 + 0.025 * sin(time * 0.6) - 0.06 * strike, 0.012 * sin(time * 1.1) - 0.03 * wind + (move === 0 ? 0.09 : 0.03) * strike - 0.05 * hit);
    body.position.set(4 * hit - (move === 0 ? 8 : 3) * strike + 2 * wind, -3 * down, 0);
  };
};
