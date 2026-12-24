// The Fallen Moon: worn stone, half under the sea, on its side, a piece broken out of its crown and hanging where it broke.
// Its face is made of what a moon has, two craters for eyes and a rille for a mouth. While it stands it pulls: the sea climbs
// its flanks, and what floats goes round it, two cards of yours among it and one of your lights.

import type { Build, Finish, P3 } from "./kit.ts";
import { EYES, TAU, blink, clamp, dice, fade, gold, ink, ivory, lit, max, mix, ramp, sides, thrownOver, times } from "./kit.ts";

const { sin, cos, exp, abs, min, sqrt, acos, atan2, PI } = Math;
/** Its bright side; the light in its cracks; what is written on your cards, and your light. */
const SHINE = 2, SPLITS = 3, YOURS = 4;
const R = 60;
/** Where the sea stands on it. */
const SEA = -21;
/** How far under that the foot of the sea about it goes, out of sight till a blow lifts them both. */
const FOOT = 25;

type Dir = P3;
const unit = ([x, y, z]: P3): Dir => { const l = sqrt(x * x + y * y + z * z); return [x / l, y / l, z / l]; };
const dot = (a: Dir, b: Dir): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const bump = (d: number, wide: number): number => exp(-((d / wide) ** 2));

/** A crater: where, how wide in radians, how deep. */
type Crater = readonly [at: Dir, wide: number, deep: number];
const roll = dice(73);
const SOCKETS: readonly Crater[] = [[unit([-0.35, 0.25, 0.9]), 0.24, 8], [unit([0.33, 0.28, 0.9]), 0.24, 8]];
/** On its far side one that has nothing in it but dark, and all it was ever struck by. */
const HOLLOW: Crater = [unit([0.12, 0.2, -1]), 0.5, 17];
const POCKS: readonly Crater[] = [
  [unit([-0.84, 0.42, 0.42]), 0.26, 9], [unit([-0.3, 0.86, 0.42]), 0.23, 8.4], [unit([0.86, 0.0, 0.5]), 0.24, 8], [unit([-0.72, -0.14, 0.66]), 0.13, 4], [unit([0.02, 0.62, 0.78]), 0.13, 4.6], [unit([0.74, 0.4, 0.58]), 0.12, 4.4],
  [unit([-0.98, -0.06, 0]), 0.2, 7], [unit([-0.62, 0.74, 0.2]), 0.13, 5],
  ...Array.from({ length: 16 }, (): Crater => { const a = roll() * TAU, y = mix(-0.35, 0.85, roll()), s = sqrt(1 - y * y), wide = 0.07 + 0.13 * roll() ** 2; return [[s * cos(a), y, s * sin(a) * (sin(a) > 0 ? 0.35 : 1)], wide, 14 * wide]; }).map(([at, w, d]): Crater => [unit(at), w, d]),
  ...Array.from({ length: 13 }, (): Crater => { const a = PI + roll() * PI, y = mix(-0.3, 0.8, roll()), s = sqrt(1 - y * y), wide = 0.1 + 0.16 * roll(); return [unit([s * cos(a), y, s * sin(a)]), wide, 18 * wide]; }),
];
/** The piece that broke out: the way it went, and how near the middle it broke. */
const BROKE = unit([0.36, 0.84, 0.4]), AT = 54.6;
/** How far out from the middle of the break it is, that way: 1 at its edge, which is ragged. */
const out = (d: Dir): number => acos(clamp(dot(d, BROKE))) / (0.42 + 0.03 * sin(d[0] * 19 + d[2] * 7) + 0.02 * sin(d[2] * 31 - d[0] * 11));

function sunk(d: Dir, [at, wide, deep]: Crater): number {
  const t = acos(clamp(dot(d, at))) / wide;
  return t > 1.7 ? 0 : (t < 1 ? -deep * (1 - t * t) ** 0.8 : 0) + 0.42 * deep * bump(t - 1.04, 0.22);
}
/** How far from its middle it goes, the way `d`. */
function reachOf(d: Dir): number {
  const [x0, y0, z] = d, faces = ramp(z, 0.3, 0.62), x = x0 * 1.15, y = (y0 + 0.02) * 1.17;
  let r = R + 0.8 * sin(x * 7 + 1) * cos(y * 6) + 0.4 * sin(y * 13 + z * 9) * sin(x * 11);
  for (const c of POCKS) r += sunk(d, c) * (1 - 0.75 * faces * bump(x, 0.5) * bump(y - 0.1, 0.32));
  for (const c of SOCKETS) r += sunk(d, c);
  r += sunk(d, HOLLOW);
  if (faces > 0) {
    const side = abs(x + 0.01);
    // A brow over both, heavier inward; a long nose, broken once; cheeks; and the lips either side of the rille.
    r += faces * (4.6 * bump(y - (0.61 - 0.24 * (side - 0.1)), 0.075) * ramp(side, 0.03, 0.14) * (1 - ramp(side, 0.52, 0.72))
      + (4 + 6.5 * ramp(0.5 - y, 0, 0.42)) * bump(x + 0.02 + 0.03 * sin(y * 9), 0.05 + 0.06 * ramp(0.46 - y, 0, 0.42)) * ramp(y, 0.0, 0.06) * (1 - ramp(y, 0.42, 0.6))
      + 2.6 * bump(side - 0.46, 0.14) * bump(y - 0.02, 0.13)
      + 3.4 * bump(y - (-0.05 - 0.5 * x * x), 0.035) * (1 - ramp(side, 0.26, 0.4)) + 3.2 * bump(y - (-0.21 - 0.35 * x * x), 0.045) * (1 - ramp(side, 0.2, 0.34))
      - 4.4 * bump(y - (-0.12 - 0.62 * x * x), 0.036) * (1 - ramp(side, 0.3, 0.44)));
  }
  const rim = out(d);
  if (rim < 1) r = min(r, AT / dot(d, BROKE) - 9 * (1 - rim * rim));
  return r;
}
const onIt = (d: Dir, over = 0): P3 => { const r = reachOf(d) + over; return [d[0] * r, d[1] * r, d[2] * r]; };
/** 1 on the side the sun last had, 0 on the other. */
const day = ([x, y, z]: Dir): number => ramp(-0.62 * x + 0.5 * z + 0.14 * y + 0.05 * sin(y * 11) + 0.04 * sin(y * 23 + 2), -0.12, 0.42);

export const fallen: Build = (kit) => {
  const { body, joint, reach, lamps } = kit;
  kit.wades = true;
  kit.tall = 1.3;
  kit.wide = 1.62;
  kit.float = -0.28;
  kit.halos = 3;
  kit.tough = 0.7;
  kit.rest = { health: 1, next0: 1, pulls: 1 };
  const bright: Finish = ["#c6d6f4", 0.04, 0.62, 0.36, SHINE], night: Finish = ["#343b66", 0.05, 0.74, 0.035, SHINE];
  const stone = { from: night, to: bright, start: 0, end: 1, along: "y" } as const;

  // ---- The moon, lying over on its cheek ----
  const lies = joint(body, 0, 0, 0), ball = joint(lies, 0, 0, 0);
  const at = (u: number, v: number): Dir => { const a = u * TAU, b = max(0.002, v * 2.4); return [sin(b) * sin(a), cos(b), sin(b) * cos(a)]; };
  // Its columns lie closer where its face is.
  ball.skin(stone, 132, 88, (u, v) => onIt(at(u - 0.05 * sin(u * TAU), v)), true, (u, v) => {
    const d = at(u - 0.05 * sin(u * TAU), v), r = reachOf(d), low = clamp((R - r) / 9), high = clamp((r - R) / 6), seas = 0.5 + 0.5 * sin(d[0] * 5.2 + 2) * sin(d[1] * 4.4 + d[2] * 3 + 0.6);
    // Broken open it is a pale crust, a dark rock under that, and a cold light at the heart.
    const rim = out(d);
    if (rim < 1.02) return rim > 0.84 ? 0.95 : rim > 0.8 ? mix(0.05, 0.95, (rim - 0.8) / 0.04) : 0.05 + 0.95 * ramp(0.52 - rim, 0, 0.3);
    return day(d) * (1 - 0.5 * low - 0.24 * ramp(seas, 0.5, 0.9) + 0.2 * high) + 0.16 * high;
  });
  // It is cracked from where it broke, and what is in it shows as it is worn down.
  const splits = joint(ball, 0, 0, 0), seam: Finish = ["#9db9ff", 0.1, 0.4, 0.86, SPLITS];
  const crack = (...points: readonly P3[]) => splits.crack(seam, 0.8, ...points.map((p) => onIt(unit(p), -0.2)));
  crack([0.42, 0.66, 0.62], [0.33, 0.6, 0.73], [0.36, 0.52, 0.78], [0.25, 0.47, 0.85], [0.2, 0.34, 0.92], [0.23, 0.22, 0.95], [0.17, 0.1, 0.98]);
  crack([0.1, 0.8, 0.6], [0.02, 0.72, 0.7], [-0.08, 0.7, 0.72], [-0.12, 0.6, 0.8], [-0.24, 0.58, 0.8]);
  crack([0.78, 0.5, 0.4], [0.76, 0.36, 0.52], [0.68, 0.24, 0.7], [0.72, 0.08, 0.68], [0.64, -0.06, 0.76]);

  // ---- Its eyes, down in their craters, and the lids over them ----
  const eyes = joint(ball, 0, 0, 0), lids = SOCKETS.map(([d], i) => {
    const deep = R - 7.4, [x, y, z] = [d[0] * deep, d[1] * deep, d[2] * deep], turn = atan2(d[0], d[2]);
    const eye = joint(eyes, x, y, z);
    eye.rotation.set(-0.3, turn, 0, "YXZ");
    eye.oval(ink, 0, 0, -1, 12, 9.4, 3.6);
    eye.oval(["#e4efff", 0.05, 0.2, 0.86, EYES], -0.8, -1, 1.6, 4.9, 5.1, 2);
    eye.oval(ink, -1, -1, 3.2, 1.7, 3, 0.8);
    const lid = joint(eye, 0, 0, 0);
    lid.shape(new kit.three.SphereGeometry(1, 22, 10, 0, TAU, 0, PI / 2).scale(12.6, 10.2, 6).rotateX(0.24), i === 0 ? ["#bccdee", 0.04, 0.6, 0.3, SHINE] : ["#8c9bc8", 0.05, 0.7, 0.14, SHINE]);
    return lid;
  });
  // What has run from them, for a long time.
  const wet: Finish = ["#dcebff", 0.4, 0.1, 0.4, SHINE];
  ball.plume(wet, 0.4, [...onIt(unit([-0.42, 0.16, 0.88]), -0.2), 0.9], [...onIt(unit([-0.45, 0.04, 0.88]), -0.1), 0.6], [...onIt(unit([-0.42, -0.1, 0.88]), -0.1), 0.8], [...onIt(unit([-0.44, -0.26, 0.88]), -0.1), 0.3]);
  // ---- Its mouth ----
  const mouth = joint(ball, ...onIt(unit([0, -0.127, 0.99]), -0.4));
  mouth.rotation.x = 0.12;
  mouth.skin(ink, 24, 6, (u, v) => { const x = mix(-13, 13, u); return [x, -0.045 * x * x * 0.62 + 5 * (0.5 - v) * sqrt(max(0, 1 - (x / 13.4) ** 2)), 0.9 - 0.012 * x * x]; });

  // ---- The piece out of its crown, and the crumbs of it ----
  const piece = joint(lies, 0, 0, 0), crumbs = joint(lies, 0, 0, 0);
  piece.skin({ from: night, to: bright, start: 0, end: 1, along: "y" }, 40, 14, (u, v) => {
    // A cap of the same ball, thick, and rough underneath.
    const a = u * TAU, top = v < 0.55, t = top ? v / 0.55 : 1 - ((v - 0.55) / 0.45) ** 1.2, far = 0.46 * t * (1 + 0.16 * sin(a * 2 + 0.4) + 0.12 * sin(a * 3 + 2) + 0.07 * sin(a * 7)), hill = 26 * cos(far * 1.7) - 26, dent = 3 * bump(Math.hypot(t * cos(a) - 0.3, t * sin(a) + 0.2), 0.3);
    return [46 * sin(far) * cos(a), top ? hill - dent + 4 : hill + 4 - (1 - t) * 12 - 4.6 * ramp(v, 0.55, 0.62) - 3.2 * abs(sin(a * 2.5 + 1)) * ramp(v, 0.55, 0.72), 46 * sin(far) * sin(a)];
  }, true, (u, v) => (v < 0.55 ? 0.7 + 0.36 * cos(u * TAU - PI) - 0.25 * bump(Math.hypot((v / 0.55) * cos(u * TAU) - 0.3, (v / 0.55) * sin(u * TAU) + 0.2), 0.26) : 0.3 + 0.3 * abs(sin(u * TAU * 2.5 + 1))));
  times(7, (i) => { const a = i * 2.4, r = 12 + 5 * (i % 3); crumbs.rock(i % 2 ? bright : night, r * cos(a), 3 * sin(i * 1.9), r * sin(a) * 0.8, 1.6 + 1.6 * roll(), 1.4 + 1.2 * roll(), 1.6 + roll(), 30 + i, 0.3); });

  // ---- The sea that stands up to it: low before its mouth, and in long tongues up its flanks ----
  const tide = reach(body, 0, SEA, 0), falls = [0, 1, 2].map(() => reach(body, 0, SEA, 0));
  const TONGUES = [[-0.72, 0.1, 9], [-1.12, 0.15, 25], [-1.62, 0.12, 17], [-2.1, 0.17, 30], [-2.75, 0.14, 22], [0.78, 0.1, 8], [1.12, 0.14, 21], [1.5, 0.12, 14], [1.92, 0.17, 31], [2.55, 0.15, 23]] as const;
  const climbs = (a: number): number => 3 + 0.7 * sin(a * 9) + TONGUES.reduce((h, [at, wide, high]) => h + high * bump(atan2(sin(a - at), cos(a - at)), wide), 0);
  const girth = (y: number): number => sqrt(max(0, 1 - ((y + SEA) / R) ** 2)) * R;
  tide.skin({ from: ["#0a1338", 0.12, 0.3, 0.02], to: ["#dcefff", 0.1, 0.36, 0.4], start: 0, end: 1, along: "y" }, 200, 16, (u, v) => {
    const a = u * TAU, high = climbs(a), y = mix(-FOOT, high, v ** 1.1), r = girth(max(y, -5)) + 1.8 + 30 * clamp(-y / 18) ** 1.7 - 34 * clamp((-y - 18) / (FOOT - 18)) ** 2.4 + (v > 0.97 ? -3 : 0);
    return [r * sin(a), y, r * cos(a)];
  }, true, (u, v) => ramp(v + 0.04 * sin(u * TAU * 23), 0.84, 0.95) + 0.3 * ramp(v, 0.45, 0.8) * (0.5 + 0.5 * sin(u * TAU * 34 + v * 3)) ** 3);
  falls.forEach((drops, k) => times(11, (i) => { const a = 0.95 + ((i + k / 3) / 11) * (TAU - 1.9), r = 66 + 12 * roll(), size = 0.5 + 0.9 * roll() ** 2; drops.vessel(["#cfeaff", 0.3, 0.12, 0.4], r * sin(a), 9 * roll(), r * cos(a), [[0, 0], [size, 0.5 * size], [size * 0.9, 1.5 * size], [0, 4 * size]], 8); }));

  // ---- What goes round it: a spar, a bottle, stones, two of your cards and one of your lights ----
  const ring = Array.from({ length: 6 }, () => reach(body, 0, 0, 0)), [spar, bottle, stones, card, other, light] = ring as [typeof body, typeof body, typeof body, typeof body, typeof body, typeof body];
  spar.plume(["#7a5a58", 0.04, 0.7, 0.05], 1, [-11, 0, 0, 1.8], [0, 0.6, 0, 2.1], [11, -0.4, 0, 1.5]);
  spar.plume(["#5b4250", 0.04, 0.7, 0.04], 1, [3, 0, 0, 1.2], [5, 5, 1, 0.9], [5.6, 8, 1, 0.3]);
  spar.ring(gold, -5, 0.4, 0, 2.4, 0.5);
  bottle.vessel(["#5fd0b0", 0.3, 0.1, 0.22], 0, -6, 0, [[0, 0], [3.4, 0.2], [3.6, 6], [1.3, 8.8], [1.2, 12], [1.6, 12.4]], 16);
  bottle.vessel(ivory, 0, -4.6, 0, [[1.8, 0], [1.8, 5]], 8);
  stones.rock(bright, -4, 1, 0, 4, 3.2, 3.4, 81, 0.24);
  stones.rock(night, 4.4, -2, 2, 2.6, 2.4, 2.4, 82, 0.24);
  stones.rock(bright, 2, 5, -2, 1.5, 1.3, 1.4, 83, 0.24);
  for (const at of [card, other]) {
    for (const s of sides) at.block(["#26479c", 0, 0.85, 0.12], 0, 1, s * 0.6, 10.2, 9.4, 0.5, 0.1);
    at.block(["#fff3d4", 0.04, 0.4, 0.34, YOURS], 0, 0, 0, 12.4, 16, 0.9, 0.3);
    for (const s of sides) at.oval(["#ffd98a", 0.05, 0.3, 0.88, YOURS], 1.4 * s, 2.4, s * 1.1, 2.2, 2.2, 0.4);
  }
  light.vessel(["#c98a55", 0.5, 0.36, 0.1], 0, -6, 0, [[0, 0], [5.4, 0.4], [6.4, 2.2], [5.8, 2.4], [4.6, 1.2]], 20);
  light.vessel(ivory, 0, -5, 0, [[3, 0], [3, 5], [0, 5.4]], 16);
  light.plume(["#ffc058", 0.05, 0.3, 0.88, YOURS], 1, [0, 0.4, 0, 0.6], [0, 3, 0, 2], [0.2, 6, 0, 1.2], [0, 9.6, 0, 0.1]);
  light.oval(["#fffaf0", 0.05, 0.3, 1.2, YOURS], 0, 3, 1.5, 0.9, 1.6, 0.7);

  kit.moves((now) => {
    const { time, wind, strike, hit, move, tell, flares } = now, down = tell("fallen"), pulls = tell("pulls") * (1 - down), health = tell("health"), waned = clamp(tell("block") / 18) * (1 - down);
    const surges = move === 0, stares = move === 1, wanes = move === 2, turns = move === 3, breath = sin(time * 0.62);

    // It rides the swell, low; a blow of the sea lifts it with the sea.
    lies.position.set(0, 1.3 * breath + (surges ? 9 * strike - 6 * wind : 3 * strike) - 3 * hit - 30 * down, 0);
    lies.rotation.set(0.05 + 0.02 * breath - 0.06 * strike + (stares ? 0.12 * wind : 0), 0, -0.2 + 0.018 * sin(time * 0.47) - 0.1 * hit + 0.1 * strike * +!turns - 0.25 * down);
    // Its face to Pip; away and full round for the cold look; to a sickle as it wanes; and all the way over to its far side.
    const looks = -0.34 + 0.05 * sin(time * 0.31) + (stares ? 0.8 * wind - 0.16 * strike : 0) - 0.78 * max(waned, wanes ? max(wind, strike) : 0);
    ball.rotation.y = turns ? mix(looks, looks + PI + 0.5, max(wind * 0.8, ramp(strike, 0, 0.6))) : looks;
    lamps[SHINE] = (1 + 0.1 * breath) * (1 - 0.72 * down) * (1 - 0.3 * waned) * (stares ? 1 - 0.65 * wind + 0.7 * strike + 0.8 * flares : turns || wanes ? 1 - 0.4 * strike : 1 + 0.15 * strike) + 0.25 * flares;
    splits.visible = health < 0.97;
    lamps[SPLITS] = (0.2 + 0.9 * (1 - health) + 0.12 * sin(time * 1.3)) * (1 - 0.8 * down) + 0.5 * hit + 0.3 * flares;
    lamps[YOURS] = 0.8 + 0.12 * sin(time * 5.1) * sin(time * 3.3) - 0.5 * down;

    // Heavy lids: it hardly troubles to look, till it does.
    const shut = max(blink(time * 0.8, 1), down, hit * 0.8, stares ? wind : 0), open = mix(0.46, stares ? 1.05 : 0.72, strike) - 0.1 * wind;
    lids.forEach((lid, i) => { lid.rotation.set(mix(mix(1.02, -0.5, open), 1.5, shut), 0, sides[i]! * -(0.2 + 0.16 * strike) - 0.1); });
    mouth.scale.set(1 - 0.24 * strike, 0.5 + 0.05 * breath + (stares ? 1.5 : 0.9) * strike + 0.7 * hit, 1);

    // The piece hangs where it broke, and further off the worse it is hurt.
    const gap = 17 + 9 * (1 - health) + 1.2 * sin(time * 0.8) + 7 * hit + 4 * wind - 34 * down;
    piece.position.set(BROKE[0] * (AT + gap), BROKE[1] * (AT + gap) + 5, BROKE[2] * (AT + gap));
    piece.rotation.set(0.24 + 0.05 * sin(time * 0.5), 0.1 * time * 0.5, -0.52 + 0.07 * sin(time * 0.7) - 0.4 * hit);
    crumbs.position.set(BROKE[0] * (AT + gap * 0.55), BROKE[1] * (AT + gap * 0.55), BROKE[2] * (AT + gap * 0.55));
    crumbs.rotation.set(0.3, time * 0.22, -0.54);

    // The sea stands up to it, sinks before a blow of its own, and lies flat once nothing pulls.
    const high = pulls * (1.15 + 0.1 * sin(time * 1.1) + (surges ? 1.25 * strike - 0.62 * wind : 0.25 * strike));
    tide.visible = high > 0.02;
    const drawn = 34 * max(0, 1 - high), round = (girth(-drawn) / girth(0)) * (1 + 0.14 * max(0, high - 1));
    tide.position.y = SEA - drawn;
    tide.scale.set(round, max(1, high), round);
    tide.rotation.set(0.012 * sin(time * 0.9), 0.05 * sin(time * 0.5), 0.02 * sin(time * 0.74) - thrownOver(tide));
    falls.forEach((drops, k) => {
      const t = (time * 0.22 + k / 3) % 1;
      drops.visible = pulls > 0.05;
      drops.position.y = SEA + mix(2, 40, t) * pulls;
      drops.rotation.y = 0.14 * time + k * 0.5;
      drops.scale.set(mix(1, 0.9, t), max(0.01, sin(PI * t)), mix(1, 0.9, t));
    });
    // Low in front of it and high behind; adrift on the water, once nothing pulls.
    ring.forEach((it, i) => {
      const a = time * 0.2 + [0.2, 1.35, 2.3, 3.25, 4.1, 5.1][i]!, r = (i % 2 ? 84 : 78) - 8 * wind + 7 * strike, afloat = SEA + 2 + 1.2 * sin(time * 1.1 + i * 2);
      it.position.set(r * sin(a), mix(afloat, 25 - 40 * cos(a) + 2 * sin(time * 0.9 + i * 1.7), pulls) - 24 * down, r * cos(a) * 0.95);
      const tumble = pulls * (1 - down);
      it.rotation.set(i > 2 ? 0.2 * sin(time * 0.7 + i) : tumble * time * 0.4 + i, i > 2 ? 0.5 * sin(time * 0.43 + i * 2) : tumble * time * 0.3, (i === 5 ? 0.12 : 0.35) * sin(time * 0.6 + i * 1.3) + (i === 5 ? 0 : (1 - pulls) * 1.2));
    });
  });
  kit.stance = ({ time, strike, hit, move }) => {
    body.rotation.set(0.05, -0.28 + 0.02 * sin(time * 0.4), 0.01 * sin(time * 0.62));
    body.position.set(5 * hit - (move === 1 ? 9 : 4) * strike, 0, 0);
  };
};
