// Black Pearl: a crab with one great claw, side on and low, the claw shut before its face like a door. What it keeps shines
// from behind it, over its edge and through the slit between its fingers, and two eyes look round it. A blow heavy enough
// cracks the claw, and from there the light comes through the crack.

import type { Build, Finish, P3 } from "./kit.ts";
import { TAU, blink, bronze, clamp, fade, fire, gold, ink, ivory, lit, max, mix, ramp, sides, times, EYES } from "./kit.ts";

const { abs, sin, cos, sqrt, min, PI } = Math;
/** The lamps of the pearl and of the crack. */
const PEARL = 2, CRACK = 3;
/** What each hit does less while the claw is whole. */
const HIDE = 8;
/** Seconds from one look past the door to the next. */
const PEEKS = 6.5;

/** A number that runs through `stops`, each [where, how much], smooth between. */
const through = (t: number, stops: readonly (readonly [number, number])[]): number => {
  const i = max(1, stops.findIndex(([at]) => at >= t)), [a, x] = stops[i - 1]!, [b, y] = stops[i]!;
  return mix(x, y, ramp(t, a, b));
};

export const blackPearl: Build = (kit) => {
  const { body, joint, silk, light, three } = kit;
  kit.tall = 0.9;
  kit.wide = 1.42;
  kit.float = 0.01;
  kit.rest = { health: 1, hide: HIDE, next0: 1 };
  const plate: Finish = ["#5b30a0", 0.34, 0.24, 0.07], under: Finish = ["#1c1236", 0.32, 0.34, 0.04], dim: Finish = ["#2c1a58", 0.34, 0.3, 0.05];
  /** What the pearl's light falls on. */
  const washed: Finish = ["#e79bff", 0.12, 0.34, 0.5];
  const line = (points: readonly P3[]) => { const c = new three.CatmullRomCurve3(points.map((p) => new three.Vector3(...p))); return (t: number): P3 => { const p = c.getPoint(clamp(t)); return [p.x, p.y, p.z]; }; };

  // Its back, low and long, and its legs: the near ones bent up at the knee, the far ones in the dark.
  const trunk = joint(body, 30, -17, 0);
  trunk.skin(fade(washed, plate, -36, -16, "x"), 40, 14, (u, v) => { const a = -u * TAU, r = sin((v * PI) / 2), x = cos(a), z = sin(a); return [38 * r * x + 3 * (1 - r), 23 * cos((v * PI) / 2) ** 0.8 * (1 - 0.2 * r * x), 30 * r * z]; }, true);
  trunk.oval(fade(washed, under, -36, -22, "x"), 1, -2, 0, 36, 13, 28);
  trunk.tube(gold, 60, 7, (t) => [38.6 * cos(t * TAU), 0.4, 30.6 * sin(t * TAU)], (t) => 1.7 + 0.7 * max(0, sin(t * TAU * 11)));
  for (const [x, z, s] of [[-10, 14, 5], [4, 20, 7], [20, 16, 6], [10, 4, 7.6], [26, 2, 5]] as const) {
    const y = 23 * max(0, 1 - (x / 40) ** 2 - (z / 32) ** 2) ** 0.42;
    trunk.plume(gold, 1, [x, y - 1, z, s * 0.52], [x + s * 0.16, y + s * 0.3, z + 0.6, s * 0.42]);
    trunk.plume(plate, 1, [x, y - 1, z, s * 0.44], [x + s * 0.4, y + s * 0.62, z + 1, s * 0.34], [x + s * 1.1, y + s * 1.3, z + 1.4, 0]);
  }
  trunk.star(-13, 11.5, 22, 5.4, silk);
  const legs = sides.flatMap((side) => Array.from({ length: side === 1 ? 4 : 3 }, (_, i) => {
    const leg = joint(trunk, -10 + i * 13, -6, side * 20), far = side === -1, reach = i * 9.6 - 15, knee = 17 - abs(i - 1.5) * 2.4;
    leg.plume(far ? under : dim, 0.9, [0, 0, 0, 5.6], [reach * 0.6, knee * 0.8, side * 10, 5.8], [reach * 1.25, knee, side * 18, 4]);
    leg.oval(gold, reach * 1.25, knee, side * 18, 4.7);
    leg.plume(far ? under : plate, 0.9, [reach * 1.25, knee, side * 18, 3.8], [reach * 1.85, 0, side * 23, 4.4], [reach * 2.1, -13, side * 24, 2.4]);
    leg.plume(gold, 0.9, [reach * 2.1, -12, side * 24, 2.7], [reach * 2.2, -21, side * 24, 1.6], [reach * 2.1, -30, side * 23, 0]);
    return leg;
  }));

  // The pearl, in the crook of its little arm.
  const hoard = joint(body, -17, 6, 0);
  hoard.oval(fade(["#4a1c86", 0.36, 0.1, 0.34, PEARL], ["#ffc6f8", 0.2, 0.1, 0.92, PEARL], -17, 16), 0, 0, 0, 19);
  hoard.oval(["#ffffff", 0, 0.2, 0.7], 5, 10.4, 14.4, 3.6, 2.2, 1.4, -0.5);
  const little = joint(body, 4, -16, 18);
  little.plume(dim, 1, [2, 0, -4, 5], [-8, -7, 0, 4.4], [-16, -5, 1, 5]);
  little.oval(gold, -16, -5, 1, 4.8);
  little.plume(plate, 0.8, [-15, -5, 1, 5], [-25, 0, 0, 4], [-28, 11, -2, 0]);
  little.plume(plate, 0.8, [-15, -4, 1, 4.6], [-19, 4, 2, 3], [-24, 11, 0, 0]);

  // Two eyes on stalks, that look round the door.
  const eyes = ([[0, 1, 10, 33, 7.6], [15, 2, -4, 31, 7]] as const).map(([x, y, z, high, size], i) => {
    const stalk = joint(body, x, y, z), ball = joint(stalk, -3, high, 1), eye = joint(ball, -1.6, 0, size * 0.92);
    stalk.plume(fade(plate, dim, 0, 18), 1, [7, -5, -3, 5], [2, 9, 0, 3.1], [-3, high - 2, 1, 2.6]);
    stalk.ring(gold, -2.4, high - 6, 1, 2.4, 1, true);
    ball.oval(ink, 0, 0, 0, size * 1.22, size * 1.08, size);
    eye.oval(light, 0, 0, 0, size * 0.92, size * 0.72, size * 0.24, 0.2);
    eye.oval(ink, -size * 0.2, 0, size * 0.2, size * 0.19, size * 0.6, size * 0.1, 0.1);
    eye.oval(lit(fire, EYES), -size * 0.36, size * 0.26, size * 0.28, size * 0.13);
    ball.plume(gold, 0.8, [-size * 1.3, size * 0.16, size * 0.7, 0.4], [-size * 0.4, size * 0.72, size * 1.12, 1.5], [size * 1.1, size * 1.16, size * 0.6, 0.3]);
    return { stalk, ball, eye, i, y };
  });

  // The great claw on its arm: a hand as broad as its face, one finger that stands and one that turns on it.
  const arm = joint(body, 6, -20, 16), claw = joint(arm, -36, -13, 10), finger = joint(claw, 9, 27, 0);
  arm.plume(under, 1, [10, 4, -8, 9], [-6, -10, 0, 8.6], [-16, -13, 4, 7]);
  arm.oval(dim, -17, -13, 4.4, 8);
  arm.plume(dim, 1, [-17, -13, 4.4, 7], [-27, -15, 8, 7.6], [-36, -12, 10, 6.4]);
  const enamel = (dark: number, bright: number) => fade(["#2a1657", 0.36, 0.26, 0.05], ["#7d4bd0", 0.32, 0.22, 0.1], dark, bright);
  const hand = line([[0, -3, 0], [-1.6, 15, 0], [-8, 34, 0], [-13, 50, 0], [-1, 70, 0]]), wide = (t: number) => through(t, [[0, 7], [0.3, 19.6], [0.56, 11.4], [0.76, 8.6], [0.93, 3.6], [1, 0]]);
  claw.tube(enamel(0, 62), 40, 22, hand, (t, a) => wide(t) * (1 + 0.05 * cos(a * 2)), 0.66);
  const turns = line([[-4, -7, 0], [4, 5, 0], [6, 21, 0], [-9, 42, 0]]), thick = (t: number) => through(t, [[0, 6], [0.2, 11], [0.5, 9.6], [0.76, 6.8], [0.92, 3], [1, 0]]);
  finger.tube(enamel(-10, 36), 30, 20, turns, (t) => thick(t), 0.72);
  // Its cuff, its hinge, and a ridge of gold up each finger.
  claw.oval(gold, 0, 0.4, 0, 11.6, 3, 9.4);
  claw.ring(bronze, -0.4, 4.4, 0, 12, 1.1, true);
  finger.oval(gold, 0, 0, 8.4, 5, 5, 2.6);
  finger.oval(light, 0, 0, 10.4, 2.3, 2.3, 1.2);
  const ridge = (at: (t: number) => P3, r: (t: number) => number, from: number, to: number, off: number, flat: number) => (t: number): P3 => { const k = mix(from, to, t), [x, y] = at(k), w = r(k); return [x + off * w, y, flat * w * sqrt(max(0, 1 - off * off)) + 0.2]; };
  claw.tube(gold, 24, 6, ridge(hand, wide, 0.4, 0.985, -0.42, 0.66), (t) => 1.5 * sin(PI * min(1, 0.12 + t)) ** 0.6 + 0.1);
  finger.tube(gold, 20, 6, ridge(turns, thick, 0.36, 0.985, 0.4, 0.72), (t) => 1.4 * sin(PI * min(1, 0.12 + t)) ** 0.6 + 0.1);
  for (const [x, y, r] of [[-12, 10, 2.2], [-15.6, 16.6, 1.7], [-8, 5, 1.6]] as const) claw.oval(silk, x, y, 9.4, r, r, 1.2);
  // The teeth it shuts with, lit from behind.
  times(6, (i) => { const k = 0.52 + i * 0.07, [x, y] = hand(k), w = wide(k); claw.plume(ivory, 0.8, [x + w * 0.86, y - 1.4, 2, 2.3], [x + w + 3.6 - i * 0.3, y + 1, 2.4, 0]); });
  times(5, (i) => { const k = 0.46 + i * 0.09, [x, y] = turns(k), w = thick(k); finger.plume(ivory, 0.8, [x - w * 0.84, y - 1.6, 2, 2.2], [x - w - 3.4 + i * 0.3, y + 0.6, 2.4, 0]); });
  // Where it is cracked, when it is.
  const crack = joint(claw, 0, 0, 0), leak: Finish = ["#ff86d0", 0, 0.3, 1.5, CRACK];
  const on = (x: number, y: number): P3 => { const k = clamp((y + 3) / 72 * 1.02), [cx] = hand(k), w = wide(k); return [x, y, 0.66 * w * sqrt(max(0.06, 1 - ((x - cx) / w) ** 2)) + 0.5]; };
  crack.crack(leak, 1.9, on(14, 24), on(7, 21), on(3, 13), on(-4, 15.4), on(-9, 8), on(-15, 11));
  crack.crack(leak, 1.3, on(3, 13), on(5, 7), on(1, 3));
  crack.crack(leak, 1.3, on(-4, 15.4), on(-6, 23), on(-12, 27), on(-13, 35));

  kit.moves(({ time, wind, strike, hit, flares, move, tell }) => {
    const struck = clamp(hit * 8), fallen = tell("fallen"), nacre = move === 1 ? max(wind, strike) : 0, reach = move === 1 ? 0 : strike, winds = move === 1 ? 0 : wind;
    const whole = clamp(tell("hide") / HIDE), behind = max(nacre, clamp(tell("block") / 6)), calm = (1 - wind) * (1 - strike) * (1 - fallen);
    const own = time + 3.1 * tell("nth"), peek = sin(PI * ramp((own % PEEKS) / PEEKS, 0.62, 0.98)) * calm * (1 - behind), breath = sin(own * 1.7);
    // The door: ajar at rest, wide as the claw is drawn back, shut on you as it lands; shut tight behind its Block.
    const open = (0.05 + 0.03 * breath + 0.16 * peek + 0.2 * (1 - whole)) * (1 - behind) * (1 - reach) + 0.8 * winds + 2.4 * reach * (1 - reach) + 0.18 * struck + 0.6 * fallen;
    finger.rotation.z = 0.07 - open;
    arm.rotation.z = 0.02 * breath + 0.22 * winds - 0.66 * reach + 0.05 * behind + 0.06 * struck * sin(time * 40) + 0.3 * fallen;
    claw.rotation.z = 0.03 * breath + 0.16 * winds + 1.86 * reach - 0.06 * peek - 0.1 * struck + 1.1 * fallen - arm.rotation.z * (1 - reach) * 0.6;
    claw.rotation.y = 0.12 * peek - 0.1 * behind;
    arm.position.set(6 + 9 * winds - 8 * reach + 7 * behind + 3 * struck, -20 + 5 * winds + 3 * behind - 8 * fallen, 16);
    crack.scale.setScalar(whole > 0.5 ? 0.001 : 1);
    kit.lamps[CRACK] = (1 - whole) * (0.8 + 0.2 * sin(time * 5)) * (1 - 0.8 * fallen);
    // Its light swells as the door opens, and all but goes out under the nacre.
    kit.lamps[PEARL] = (0.72 + 0.1 * sin(own * 1.3) + 0.36 * peek + 0.4 * winds + 0.3 * reach + 0.5 * flares) * (1 - 0.55 * nacre) * (1 - 0.92 * fallen);
    hoard.position.set(-17 + 2 * winds, 6 + 0.8 * breath - 5 * behind - 6 * fallen, 2);
    hoard.scale.setScalar(1 + 0.05 * winds);
    for (const { stalk, ball, eye, i, y } of eyes) {
      const looks = sin(own * 0.9 + i * 0.6);
      stalk.rotation.z = (i ? -0.12 : 0.02) + 0.05 * looks * calm + 0.16 * peek - 0.3 * winds + 0.36 * reach - 0.7 * struck - 1.1 * fallen;
      stalk.position.y = y - 2.4 * struck - 11 * fallen;
      stalk.scale.y = 1 + 0.05 * breath * (i ? -1 : 1) + 0.14 * peek - 0.2 * behind - 0.3 * struck;
      ball.scale.y = 1 / stalk.scale.y;
      ball.rotation.z = -0.4 * stalk.rotation.z;
      eye.scale.y = max(0.06, (1 - 0.92 * blink(time, i * 0.12) * (1 - strike)) * (1 - 0.88 * struck) * (1 - 0.3 * behind) * (1 - 0.94 * fallen));
    }
    little.rotation.z = 0.04 * sin(own * 2.3) + 0.16 * struck - 0.2 * reach;
    legs.forEach((leg, i) => { leg.rotation.z = 0.05 * sin(own * 1.7 + i * 1.3) * calm + (i % 2 ? 1 : -1) * 0.24 * sin(strike * PI) - 0.2 * reach + (i % 4 - 1.5) * 0.24 * fallen; leg.rotation.x = 0.1 * struck + (i < 3 ? 1 : -1) * 0.34 * fallen; });
    trunk.position.y = -17 + 0.9 * breath - 3 * behind - 2.4 * struck - 9 * fallen;
    trunk.rotation.z = 0.05 * winds + 0.09 * reach - 0.05 * struck + 0.1 * fallen;
  });
  kit.stance = ({ time, wind, strike, hit, move, tell }) => {
    const reach = move === 1 ? 0 : strike, struck = clamp(hit * 8), fallen = tell("fallen");
    body.rotation.set(0.1, -0.24 + 0.03 * sin(time * 0.8) - 0.1 * reach, 0.012 * sin(time * 1.7) - 0.05 * struck);
    body.position.set((move === 1 ? 0 : 7 * wind) + 42 * reach + 3 * struck, -6 * fallen, 0);
  };
};
