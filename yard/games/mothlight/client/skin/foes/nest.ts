// Gulls' Roost. Old Blackback: a great black-backed gull, white under a black cloak, who sits broad on her nest on three
// lashed piles and leaves it only to strike. And her eggs, each on a post of its own: whole while it has two turns yet,
// split at the last one with the thief looking out of it, and open as the turn comes.

import type { Build, Finish, Kit, Knot, P2, Paint, Part } from "./kit.ts";
import { EYES, TAU, blink, clamp, dice, fade, fire, gold, ink, ivory, lit, max, mix, ramp, red, sides, silver, times } from "./kit.ts";

const { sin, cos, abs, floor, PI } = Math;

const black: Finish = ["#141626", 0.3, 0.3, 0.04], slate: Finish = ["#39405c", 0.26, 0.34, 0.06], white: Finish = ["#f8f6ee", 0.08, 0.4, 0.14], shadow: Finish = ["#a9b4c6", 0.1, 0.45, 0.07];
const horn: Finish = ["#ffc02e", 0.3, 0.26, 0.2], horn2: Finish = ["#d6860f", 0.35, 0.34, 0.08], spot: Finish = ["#e2231a", 0.2, 0.3, 0.3];
const wet: Finish = ["#14100f", 0.15, 0.4, 0.02], wood: Finish = ["#6a4a30", 0.1, 0.7, 0.05];
const weeds: readonly Finish[] = [["#58682c", 0.12, 0.45, 0.06], ["#2c5a45", 0.14, 0.42, 0.06], ["#8a7a35", 0.12, 0.5, 0.07], ["#3a3f22", 0.12, 0.5, 0.04]];
const hemp = fade(["#5b3a1e", 0.05, 0.8, 0.02], ["#d9b173", 0.05, 0.75, 0.07], 0, 1);

/** A pile driven into the harbour bed: tarred at its foot, barnacled where the water stands, an iron band about its head. */
function pile(part: Part, x: number, z: number, top: number, wide: number, seed: number): void {
  const roll = dice(seed);
  part.skin(fade(wet, wood, 0, 1), 22, 10, (u, v) => { const a = u * TAU, r = wide * (1 + 0.06 * cos(a * 5 + seed) + 0.04 * v); return [x + r * sin(a), mix(top, -60, v), z + r * cos(a)]; }, true, (u, v) => (1 - v) * 0.75 + 0.3 * max(0, sin(u * TAU * 5 + seed)) - 0.1);
  part.vessel(["#8d6a48", 0.08, 0.75, 0.06], x, top, z, [[wide * 1.02, -0.4], [wide * 0.9, 1], [0, 1.2]], 22);
  times(9, () => { const a = (roll() - 0.5) * PI, r = 0.8 + 1.1 * roll(), y = -50 + 13 * roll() ** 1.6; part.vessel(["#b9c6c4", 0.05, 0.75, 0.07], x + wide * 1.04 * sin(a), y, z + wide * 1.04 * cos(a), [[r * 1.2, -r * 0.5], [r, r * 0.4], [r * 0.45, r], [0, r * 0.4]], 6); });
}

/** The sea, white where it goes round them. */
const froth = (part: Part, x: number, z: number, wide: number, deep: number): void => part.tube(["#eaf8f6", 0.04, 0.5, 0.2], 60, 6, (t) => [x + wide * sin(t * TAU), -55.4 + 0.5 * sin(t * TAU * 6), z + deep * cos(t * TAU)], (t) => 0.8 + 0.4 * sin(t * TAU * 9));

/** A nest of weed: wound round and round, and hanging down over the edge. */
function nest(part: Part, y: number, wide: number, high: number, seed: number, wisps: number): void {
  const roll = dice(seed);
  part.vessel(["#1c2115", 0.1, 0.7, 0.02], 0, y, 0, [[wide * 0.5, -high * 0.5], [wide * 0.92, 0], [wide * 0.86, high * 0.42], [wide * 0.6, high * 0.3], [0, 0]], 28);
  times(46, (i) => {
    const a = (i * 2.4) % TAU, turn = 0.7 + 0.5 * roll(), layer = roll(), r = wide * (0.98 - 0.1 * layer), h = y + mix(-0.42, 0.6, layer) * high, tilt = (roll() - 0.5) * high * 0.6, fat = high * (0.13 + 0.09 * roll());
    part.plume(weeds[i % 4]!, 0.7, ...[-1, -0.4, 0.3, 1].map((k): Knot => { const b = a + k * turn * 0.5; return [r * sin(b), h + tilt * k - abs(k) * 0.6, r * cos(b), abs(k) === 1 ? 0.15 : fat]; }));
  });
  times(wisps, (i) => {
    const a = mix(-1.35, 1.35, (i + 0.5 * roll()) / (wisps - 0.5)), x = wide * 0.98 * sin(a), z = wide * 0.98 * cos(a), long = high * (0.7 + 1.1 * roll()), w = high * (0.13 + 0.1 * roll());
    part.plume(weeds[(i * 3 + 1) % 4]!, 0.3, [x * 0.92, y + high * 0.2, z * 0.92, w], [x * 1.05, y - long * 0.4, z * 1.06, w * 1.3], [x * 1.02 + (roll() - 0.5) * 5, y - long, z * 1.05, 0.1]);
  });
}

export const blackback: Build = (kit) => {
  const { body, joint } = kit;
  kit.tall = 1.34;
  kit.wide = 1.62;
  kit.float = -0.1;
  kit.wades = true;
  kit.halos = 4;
  kit.rest = { health: 1, next0: 1 };
  // What she sits on stays where it is.
  const seat = joint(body, 0, 0, 0);
  pile(seat, -13, 5, -28, 8.4, 1);
  pile(seat, 14, 6, -30, 8, 2);
  pile(seat, 2, -9, -26, 8.6, 3);
  froth(seat, 0.5, 0, 25, 19);
  for (const [y, tilt] of [[-36.5, 0.05], [-38.6, 0.03], [-40.7, 0.06]] as const) seat.rope(hemp, (t) => { const a = t * TAU; return [0.5 + 23.6 * sin(a), y + 23 * tilt * sin(a), 1 + 17.4 * cos(a)]; }, 1.25, 122, 60);
  seat.plume(["#d9b173", 0.05, 0.75, 0.07], 1, [9, -38, 17.6, 1.1], [11.6, -42, 18.6, 1.2], [10, -47, 18, 0.9]);
  seat.ring(["#6d6f86", 0.7, 0.35, 0.06], -14, -44, 14.6, 3.6, 0.9);
  nest(seat, -23, 31, 13, 77, 9);
  // Things she has taken a liking to.
  seat.oval(gold, 23, -16.4, 20.4, 3.3, 3.3, 1); times(4, (i) => seat.oval(ink, 23 + (i % 2 ? 1 : -1), -16.4 + (i < 2 ? 1 : -1), 21.5, 0.42));
  seat.plume(silver, 0.6, [-12, -18.6, 27, 0.6], [-19, -14.4, 25.6, 0.6], [-25, -10.2, 23.6, 0.7]); seat.oval(silver, -27.4, -8.4, 22.6, 3.6, 2.5, 1, 2.6);

  const bird = joint(body, 2, -18, 0), trunk = joint(bird, 0, 0, 0);
  // Breast and belly, white; the cloak of her back over it.
  trunk.skin(fade(shadow, white, 0, 1), 30, 26, (u, v) => {
    const a = u * TAU, t = v * PI, r = sin(t) ** 0.86, x = -cos(t) * 33 + 3, puff = 1 + 0.16 * ramp(-x, 0, 24);
    return [x, 15.5 - 0.16 * x + (cos(a) > 0 ? 17.5 : 16 * puff) * r * cos(a), 20 * r * puff * sin(a)];
  }, true, (u, v) => 0.72 + 0.35 * cos(u * TAU) - 0.25 * v + 0.12 * sin(u * 50 + v * 14) * sin(v * 44));
  trunk.oval(fade(slate, black, 38, 18), 12, 20.6, 0, 27, 14.6, 20.4, -0.2);
  const tail = joint(trunk, 32, 9, 0);
  times(5, (i) => tail.plume(fade(white, shadow, 0, 24, "x"), 0.3, [-6, 0, i * 3 - 6, 3.4], [8, -2.6 + i * 0.5, i * 4 - 8, 5], [21 - abs(i - 2) * 1.4, -6 + i * 0.7, i * 5 - 10, 0.6]));

  // A wing: the flight feathers under, then the long inner ones with the white along their ends, then the black of the shoulder.
  const wings = sides.map((side) => {
    const wing = joint(trunk, -3, 27, side * 14), hand = joint(wing, 15, -4, side * 2.4), near = side === 1;
    const feather = (part: Part, [x0, y0]: P2, [x1, y1]: P2, z: number, wide: number, tip: number) => {
      const long = Math.hypot(x1 - x0, y1 - y0), bow = 0.07 * long, xm = mix(x0, x1, 0.62), ym = mix(y0, y1, 0.62) + bow * 0.6;
      const paint = tip === 0 ? black : fade(black, white, x1 - tip * long * 1.15, x1 - tip * long * 0.8, "x");
      part.plume(paint, 0.24, [x0, y0, side * z, wide * 0.72], [xm, ym, side * (z + 1), wide], [x1, y1, side * (z - 0.6), wide * 0.2]);
      if (near && tip > 0) part.plume(slate, 0.1, [x0, y0, side * (z - 0.3), wide * 0.72 + 0.5], [xm, ym, side * (z + 0.6), wide + 0.5], [x1 - 1, y1, side * (z - 0.9), wide * 0.2]);
    };
    times(6, (i) => feather(hand, [-3 - i, 2.4 - i * 0.6], [42 - i * 4.6, 1.5 - i * 4.4], 0.4 + i * 0.6, 4.4, 0.13));
    times(7, (i) => feather(wing, [2 - i * 0.4, 1 - i * 0.8], [38 - i * 5, -7 - i * 3.3 - i * i * 0.12], 4.2 + i * 0.55, 5.4, 0.2));
    times(7, (i) => feather(wing, [-3, 3 - i * 0.8], [25 - i * 4.2, 1.6 - i * 3.7], 7.2 + i * 0.3, 5.2, 0));
    wing.oval(fade(slate, black, 9, -6), 2, 1.4, side * 5, 13, 8.6, 5.6, -0.5);
    return { wing, hand, side };
  });
  // A bull's neck, and a flat hard head.
  const neck = joint(bird, -16, 24, 0), head = joint(neck, -8, 21, 0), jaw = joint(head, -9, -2.6, 0);
  neck.tube(fade(shadow, white, 0, 1), 12, 20, (t) => [mix(9, -7.4, t ** 0.8), mix(-13, 20, t), 0], (t, a) => (t < 0.25 ? (1 - (1 - t / 0.25) ** 2) ** 0.5 : 1) * mix(18, 9.6, t ** 0.72) * (1 + 0.03 * sin(a * 9 + t * 8)), 0.98, (t, a) => 0.62 + 0.35 * cos(a - 0.7) + 0.2 * t);
  const ruff = joint(neck, 3, 9, 0);
  times(9, (i) => { const s = (i % 3) - 1, r = floor(i / 3); ruff.plume(fade(white, shadow, 0, 16, "x"), 0.42, [-4 - r * 3, -3 + r * 7, s * 5, 0.2], [0 - r * 2.8, -4.6 + r * 7, s * 7.4, 3], [6 - r * 2.4, -8 + r * 6.8, s * 8.6, 2.7], [13 - r * 2.2, -14 + r * 6.4, s * 8.4, 0.1]); });
  head.oval(fade(shadow, white, -8, 2), 0, 0, 0, 12.4, 9.6, 9.6, -0.06);
  head.oval(white, -5.4, -1.8, 0, 8.6, 7.4, 8.2, 0.1);
  // The bill, deep and hooked; the red spot is on the under half, near the end.
  const beak = (part: Part, knots: readonly Knot[], paint: Paint) => part.tube(paint, 16, 14, (t) => { const s = t * (knots.length - 1), i = Math.min(knots.length - 2, floor(s)), f = s - i, a = knots[i]!, b = knots[i + 1]!; return [mix(a[0], b[0], f), mix(a[1], b[1], f), 0]; }, (t) => { const s = t * (knots.length - 1), i = Math.min(knots.length - 2, floor(s)); return mix(knots[i]![3], knots[i + 1]![3], s - i); }, 0.74);
  beak(head, [[-7, 0.4, 0, 6], [-14, 1, 0, 5.3], [-21, 1.2, 0, 4.5], [-27, 0.8, 0, 4.2], [-31, -1.4, 0, 3.4], [-33.2, -5, 0, 1.9], [-33.4, -8.4, 0, 0.1]], fade(horn, horn2, 4, -6));
  head.plume(ink, 0.5, [-15, 2.4, 3.7, 0.2], [-18.4, 2.2, 3.7, 0.8], [-21.4, 1.8, 3.4, 0.2]);
  beak(jaw, [[2, -1.6, 0, 4.4], [-6, -1.6, 0, 3.7], [-13, -2, 0, 3.6], [-17, -2.4, 0, 3.5], [-21, -1.2, 0, 1.8], [-22.6, 0, 0, 0.1]], fade(horn, horn2, 1, -6));
  jaw.oval(spot, -16.4, -3, 1.5, 2.9, 2.2, 1.9);
  jaw.plume(["#c4453d", 0.1, 0.4, 0.12], 0.4, [1, 1.4, 0, 1.6], [-8, 1.5, 0, 1.8], [-16, 1.2, 0, 0.1]);
  // Her eye: small, round, yellow, ringed in red, under a brow like a shelf.
  const eyes = sides.map((s) => {
    const socket = joint(head, -5.6, 2.8, s * 8.5);
    socket.rotation.y = s > 0 ? -0.16 : PI + 0.16;
    socket.oval(ink, 0, 0, -0.5, 4.9, 4.5, 1.4);
    socket.ring(spot, 0, 0, 0.6, 3.9, 0.55);
    const globe = joint(socket, 0, 0, 0.6), lid = joint(socket, 0, 1.2, 0.6);
    globe.oval(["#ffd21f", 0.05, 0.2, 1.3, EYES], 0, 0, 0, 3.6, 3.6, 1.2);
    globe.oval(ink, -0.6, 0, 1.05, 1.25, 1.25, 0.4);
    globe.oval(lit(fire, EYES), -1.2, 0.9, 1.4, 0.5);
    lid.skin(fade(shadow, white, 0, 1), 14, 6, (u, v) => { const a = (u - 0.5) * PI, t = v * PI * 0.5; return [6.2 * sin(a) * sin(t), 4.4 * cos(t) - 0.6, 3.4 * cos(a) * sin(t)]; }, false, (_u, v) => 1 - 0.8 * v);
    lid.plume(slate, 0.8, [-6.6, -0.8, 1.6, 0.2], [-2.6, 0.3, 3.4, 1.1], [3, 0.9, 3, 1], [6.4, 0.6, 0.8, 0.1]);
    return { globe, lid };
  });
  // Her feet hold the edge of the nest.
  const feet = joint(bird, -8, 1, 15);
  for (const x of [-8, 9]) times(3, (i) => feet.plume(["#e79a9c", 0.1, 0.42, 0.1], 0.8, [x, 1, 0, 2.4], [x - 2.6 + i * 2.6, -0.4, 7, 1.7], [x - 5 + i * 5, -5.4, 10.4, 0.5]));

  kit.moves(({ time, wind, strike, hit, blow, move, tell, to }) => {
    const struck = clamp(hit * 8), fallen = tell("fallen"), is = (n: number, x: number): number => (move === n ? x : 0), mad = clamp(tell("flame") / 4), low = 1 - tell("health");
    const mob = is(0, 1), shriek = is(1, 1), swoop = is(2, 1), flies = (mob + swoop) * max(ramp(wind, 0.1, 0.9), strike);
    // She goes for Pip and is back on the nest before it is cold.
    const way = strike * (mob + swoop), reach = to[0] + 52, side = blow % 2 ? -1 : 1;
    bird.position.set(2 + reach * way + 8 * wind * (mob + swoop), -18 + flies * 6 + mob * (16 * wind + 26 * sin(way * PI) + 8 * side * way) + swoop * (40 * wind + (to[1] + 14) * way * way + 12 * sin(way * PI)) - 16 * fallen, 0);
    bird.rotation.z = -0.015 * sin(time * 1.3) - 0.12 * shriek * wind + 0.06 * mad - swoop * (0.34 * wind - 0.62 * strike) - mob * (0.24 * wind - 0.2 * strike) - 0.1 * struck + 0.42 * fallen;
    const breath = sin(time * 1.3);
    trunk.scale.set(1, 1 + 0.018 * breath + 0.03 * mad, 1 + 0.025 * breath);
    tail.rotation.z = 0.04 * breath + 0.35 * flies + 0.2 * struck - 0.3 * fallen;
    // The cloak lies shut; it comes off her shoulders the angrier she is.
    const beat = sin(time * 17) * flies, shrug = mad * (0.42 + 0.05 * sin(time * 3.1)) + 0.05 * breath * (1 - flies) + 0.5 * struck + shriek * (0.5 * wind + 0.95 * strike) + 0.4 * fallen;
    wings.forEach(({ wing, hand, side: s }) => {
      const open = max(shrug, flies * (1.2 + 0.62 * beat + 0.4 * swoop * wind - 0.35 * swoop * strike)) + (s < 0 ? 0.12 + 0.2 * clamp(shrug + flies) : 0);
      wing.rotation.set(-s * 0.32 * open, s * -0.24 * open, open);
      hand.rotation.z = -0.1 + 0.42 * open + 0.26 * beat;
    });
    ruff.rotation.z = 0.05 * breath + 0.75 * mad + 0.4 * wind + 0.35 * struck;
    ruff.scale.setScalar(0.96 + 0.34 * mad + 0.12 * struck);
    // She turns her head in jerks; at a shriek it goes down on her breast, and then up at the sky.
    const LOOKS = 2.7, n = floor(time / LOOKS), glance = (k: number) => 0.5 * sin(k * 2.4) + 0.5 * sin(k * 5.1), looks = mix(glance(n), glance(n + 1), ramp((time % LOOKS) / LOOKS, 0, 0.05)) * (1 - max(wind, strike));
    neck.rotation.z = 0.02 * breath + 0.06 * looks + 0.14 * mad + shriek * (0.62 * wind - 0.5 * strike) - mob * (0.36 * wind - 0.62 * strike) - swoop * (0.12 * wind - 0.36 * strike) - 0.2 * struck + 0.4 * fallen;
    neck.scale.y = 1 + 0.05 * mad + 0.12 * shriek * strike + 0.1 * mob * strike;
    head.rotation.z = -0.02 + 0.05 * looks - 0.05 * mad + shriek * (0.3 * wind - 0.42 * strike) + mob * 0.24 * strike - 0.24 * struck + 0.3 * fallen;
    head.rotation.y = 0.2 + 0.26 * looks;
    const gape = clamp(0.1 * mad * (1 + 0.4 * sin(time * 5)) + shriek * (0.1 * wind + strike * (0.92 + 0.08 * sin(time * 40))) + mob * 0.7 * wind + mob * 0.35 * strike + swoop * 0.5 * strike + 0.7 * struck + 0.5 * fallen + 0.2 * low);
    jaw.rotation.z = 0.02 + 0.62 * gape;
    kit.lamps[EYES]! *= 1 + 0.6 * mad;
    for (const { globe, lid } of eyes) {
      globe.scale.set(1 + 0.08 * mad, max(0.06, (1 - 0.94 * blink(time, 1)) * (1 - 0.85 * struck) * (1 - 0.92 * fallen) * (1 + 0.1 * strike)), 1);
      lid.position.y = 1.6 - 0.9 * mad - 1.1 * struck - 1.6 * fallen + 0.7 * shriek * strike;
      lid.rotation.z = 0.16 + 0.2 * mad;
    }
    feet.visible = true;
    feet.position.y = 1 + 6 * flies;
    seat.rotation.z = 0.006 * sin(time * 0.9);
  });
  kit.stance = ({ time, hit, tell }) => {
    body.rotation.set(0.05, 0.2, 0);
    body.position.set(2 * hit, 0.4 * sin(time * 0.9) - 26 * tell("fallen"), 0);
  };
};

/** The shell: how wide it is at `v` from its top, and how high there. */
const OVAL = (v: number): P2 => { const t = v * PI; return [16.6 * sin(t) * (1 - 0.14 * cos(t)), 22.5 * cos(t)]; };

export const egg: Build = (kit: Kit) => {
  const { body, joint } = kit;
  kit.tall = 0.89;
  kit.wide = 1.1;
  kit.float = -0.09;
  kit.wades = true;
  kit.halos = 2;
  kit.rest = { health: 1, next0: 1, hatches: 2 };
  const seat = joint(body, 0, 0, 0);
  pile(seat, 0, 0, -17, 12.4, 5);
  froth(seat, 0, 0, 14.6, 14.6);
  for (const y of [-26, -28.5, -31]) seat.rope(hemp, (t) => { const a = t * TAU; return [13.6 * sin(a), y + 0.6 * sin(a), 13.6 * cos(a)]; }, 1.35, 86, 48);
  nest(seat, -13, 25, 12, 31, 7);

  const whole = joint(body, 0, -10, 0), cup = joint(whole, 0, 20, 0), cap = joint(whole, 0, 20, 0), chick = joint(whole, 0, 17, 0);
  const roll = dice(4242), blots = Array.from({ length: 46 }, () => [roll(), 0.06 + 0.9 * roll(), 0.35 + 1.3 * roll() ** 2] as const);
  const freckled = (u: number, v: number) => blots.reduce((n, [bu, bv, big]) => { const du = abs(u - bu), d = Math.hypot(Math.min(du, 1 - du) * sin(v * PI) * 6.2, (v - bv) * 3.1); return max(n, ramp(0.2 * big + 0.05 * sin(u * 60) - d, -0.03, 0.05) * (0.55 + 0.45 * (big / 1.6))); }, 0);
  const shell = fade(["#d8c795", 0.1, 0.3, 0.12], ["#4b2f1f", 0.12, 0.4, 0.03], 0, 1), inner: Finish = ["#f1e6c4", 0.05, 0.6, 0.1];
  /** Where it splits, jagged. */
  const crack = (u: number) => 0.44 + 0.075 * (2 * abs(((u * 8 + 0.12) % 1) - 0.5) - 0.5) + 0.02 * sin(u * 34);
  const half = (part: Part, top: boolean) => {
    const at = (k: number) => (u: number, v: number) => { const edge = crack(u), w = top ? mix(0, edge, v) : mix(edge, 1, v), [r, y] = OVAL(w), a = u * TAU; return [r * k * sin(a), y * k, r * k * cos(a)] as const; };
    part.skin(shell, 64, 16, at(1), true, (u, v) => { const edge = crack(u); return freckled(u, top ? mix(0, edge, v) : mix(edge, 1, v)); });
    part.skin(inner, 64, 8, at(0.94), true);
  };
  half(cup, false);
  half(cap, true);
  // The one inside: all bill and eye, as they are.
  chick.oval(fade(["#d9c8a8", 0.05, 0.6, 0.06], ivory, -4, 8), 0, 0, 0, 12.6, 13, 12);
  chick.oval(ink, -3.4, 5, 8.6, 8.4, 4.4, 4, 0.12);
  const peep = joint(chick, -4, 5.2, 12.4);
  for (const x of [-3.6, 3.4]) { peep.oval(kit.light, x, 0, 0, 2.7, 2.7, 1); peep.oval(ink, x - 0.7, 0, 0.9, 0.9, 1.8, 0.4); }
  const bill = joint(chick, -4, 1.2, 12);
  bill.plume(gold, 0.9, [0, 0, 0, 3], [-1.4, -0.8, 5, 2.2], [-2.6, -3, 9, 0.2]);
  times(3, (i) => chick.plume(red, 0.6, [2 + i * 2, 11, 2, 1.4], [3 + i * 3, 16 - i, 2, 1.5], [6 + i * 4, 19 - i * 2.4, 1, 0.1]));
  // Bits of it that fly.
  const bits = Array.from({ length: 6 }, (_, i) => { const p = joint(whole, 0, 22, 8), w = 1.6 + 1.6 * roll(); p.slab(i % 2 ? inner : ["#d8c795", 0.1, 0.3, 0.12], [[-w, -w * 0.7], [w * 0.9, -w], [w * 0.3, w]], 0.4, 0.8, 0.1); p.rotation.z = i * 1.7; return p; });

  kit.moves(({ time, wind, strike, hit, tell, hatch }) => {
    const struck = clamp(hit * 8), fallen = tell("fallen"), split = 1 - clamp(tell("hatches") - 1), open = ramp(hatch, 0, 0.55);
    // It knocks from within: now and then while it has time, harder and harder once it has none.
    const knock = max(0, sin(time * mix(0.9, 2.1, split))) ** mix(40, 8, split), shake = sin(time * 34) * knock;
    whole.rotation.z = 0.02 * sin(time * 1.1) + shake * mix(0.05, 0.075, split) + 0.2 * wind - 0.26 * strike - 0.2 * struck;
    whole.position.x = -2 * strike + 1.5 * struck;
    const lift = split * (0.5 + 0.24 * sin(time * 2.3) + 0.5 * knock);
    cap.position.set(3.4 * lift + 30 * open + 14 * fallen, 20 + 5.4 * lift + 20 * sin(open * PI) - 44 * open * open - 16 * fallen, 2 * open);
    cap.rotation.z = -0.34 * lift - 2.6 * open - 1.2 * fallen;
    cup.position.set(-22 * open - 4 * fallen, 20 - 32 * open * open - 6 * fallen, 0);
    cup.rotation.z = 1.5 * open + 0.4 * fallen;
    chick.visible = split > 0.02 && fallen < 0.5 && open < 0.5;
    chick.position.set(-0.6 * split, 15 + 5 * lift + 8 * open, 0);
    chick.rotation.set(0.05, 0.34 * sin(time * 0.9) * split, 0.05 * sin(time * 2.3));
    peep.scale.y = max(0.06, (1 - 0.94 * blink(time, 3)) * (1 - 0.9 * struck) * (1 - fallen));
    bill.scale.setScalar(0.7 + 0.5 * knock);
    bits.forEach((p, i) => {
      const fly = max(open, ramp(fallen, 0, 0.8)), a = (i / 6) * TAU + 0.4;
      p.visible = fly > 0.01 && fly < 0.99;
      p.position.set(34 * fly * cos(a), 24 + 30 * fly * abs(sin(a)) - 50 * fly * fly, 9);
      p.rotation.z = i * 1.7 + 6 * fly;
    });
  });
  kit.stance = ({ time, tell, hatch }) => {
    // Its post goes down into the harbour once there is nobody on it.
    body.rotation.set(0.06, 0.12, 0);
    body.position.set(0, 0.3 * sin(time * 0.9 + 1) - 20 * tell("fallen") - 60 * ramp(hatch, 0.5, 1), 0);
  };
};
