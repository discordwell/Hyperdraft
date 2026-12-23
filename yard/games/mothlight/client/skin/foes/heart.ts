// The Whale's Heart: it hangs in the dark behind the Ribs, and what the Whale swallowed last lies against it, grown in up to
// the glass. The lamp is all the eye it has. Each Rib that falls it beats harder.

import type { Build, Finish, P3 } from "./kit.ts";
import { EYES, TAU, clamp, dice, fade, mix, ramp, sides, times } from "./kit.ts";

const { sin, cos, abs, exp, max, PI } = Math;
const LAMP = 2, VEINS = 3, RUN = 6;
const dark: Finish = ["#1b1433", 0.16, 0.34, 0.03], red: Finish = ["#6d3a74", 0.14, 0.26, 0.08], pale: Finish = ["#8f83b4", 0.1, 0.36, 0.08];
const brass: Finish = ["#8f7040", 0.6, 0.34, 0.08];
const warm = "#4a3312";
const at = (k: number): number => VEINS + clamp(k) * (RUN - 1);

/** One beat out of `x`, which runs 0 to 1: the first stroke and the second. */
const lub = (x: number): number => exp(-(((x - 0.08) / 0.045) ** 2)) + 0.62 * exp(-(((x - 0.3) / 0.055) ** 2));

export const heart: Build = (kit) => {
  const { body, joint } = kit;
  kit.tall = 1.14;
  kit.wide = 1.3;
  kit.float = 0.14;
  kit.halos = 2;
  kit.tough = 0.8;
  kit.rest = { health: 1, next0: 1, caged: 3 };
  const roll = dice(311);
  // Two halves of it, the great one low and to the left, a groove slantwise between them.
  const meat = joint(body, 0, 6, 0);
  const seam = (v: number) => 0.62 + 0.9 * v;
  const on = (u: number, v: number, out = 0): P3 => {
    const a = u * TAU, p = v * PI, wide = 30 * sin(p) ** 0.82 * (1 + 0.1 * cos(p) - 0.12 * ramp(v, 0.55, 1)), lean = -11 * ramp(v, 0.35, 1);
    const cleft = -3.4 * exp(-(((a - seam(v)) / 0.17) ** 2)) * sin(p) - 3 * exp(-(((a - seam(v) - PI) / 0.2) ** 2)) * sin(p), lobe = 2.4 * exp(-(((v - 0.2) / 0.1) ** 2)) * abs(sin(a * 1.5 + 0.4));
    const r = wide + cleft + lobe + out;
    return [r * sin(a) + lean, 35 * cos(p) + (cos(p) < 0 ? -9 * ramp(v, 0.5, 1) : 0), r * 0.86 * cos(a)];
  };
  meat.skin(fade(dark, red, 0, 1), 72, 44, (u, v) => on(u, v), true, (u, v) => {
    const a = u * TAU, groove = exp(-(((a - seam(v)) / 0.14) ** 2));
    return clamp(0.42 + 0.26 * cos(a + 0.9) + 0.2 * cos(v * PI) - 0.5 * groove + 0.09 * sin(a * 13 + v * 21) * sin(v * 34));
  });
  // The veins over it carry the lamp's light round, from the lamp to the farthest twig, a beat's length behind it.
  const vein = (thick: number, from: number, to: number, ...line: readonly (readonly [u: number, v: number])[]) => {
    const n = (line.length - 1) * 6, spot = (t: number): P3 => { const s = clamp(t) * (line.length - 1), i = Math.min(line.length - 2, Math.floor(s)), k = s - i, [a, b] = [line[i]!, line[i + 1]!]; return on(mix(a[0], b[0], k) + 0.006 * sin(s * 5), mix(a[1], b[1], k) + 0.008 * sin(s * 4 + 1), 0.25); };
    meat.tube(fade([warm, 0.12, 0.3, 26, at(from)], [warm, 0.12, 0.3, 7, at(to)], 0, 1), n, 7, spot, (t) => thick * (1 - 0.72 * t), 1, (t) => t);
  };
  vein(1.9, 0, 0.6, [0.86, 0.42], [0.95, 0.5], [1.02, 0.62], [1.09, 0.74], [1.13, 0.86]);
  vein(1.3, 0.2, 0.7, [0.95, 0.5], [0.965, 0.62], [0.94, 0.74], [0.96, 0.85]);
  vein(1.1, 0.35, 0.9, [1.03, 0.64], [1.1, 0.6], [1.17, 0.63], [1.23, 0.7]);
  vein(1.7, 0.1, 0.8, [0.88, 0.36], [0.97, 0.31], [1.06, 0.33], [1.14, 0.42], [1.2, 0.5]);
  vein(1.1, 0.4, 1, [1.06, 0.33], [1.12, 0.27], [1.2, 0.28]);
  vein(1.2, 0.3, 0.9, [0.84, 0.5], [0.83, 0.62], [0.87, 0.74], [0.9, 0.84]);

  // What it hangs by: great pipes, ringed like the throat of an organ, up out of sight.
  const pipe = (x: number, z: number, wide: number, ...line: readonly P3[]) => {
    const part = joint(body, x, 32, z), curve = new kit.three.CatmullRomCurve3(line.map((p) => new kit.three.Vector3(...p)));
    part.tube(fade(dark, pale, 0, 1), 40, 18, (t) => { const p = curve.getPoint(t); return [p.x, p.y, p.z]; }, (t) => wide * (1 - 0.2 * t) * (1 + 0.075 * cos(t * 90)) + 3 * exp(-((t / 0.08) ** 2)), 1, (t, a) => 0.3 + 0.32 * sin(a) + 0.16 * cos(t * 90) - 0.1 * t);
    return part;
  };
  const pipes = [
    pipe(3, 2, 10.5, [0, -8, 0], [-2, 12, 2], [3, 26, 1], [15, 32, -4], [25, 25, -12], [25, 6, -22]),
    pipe(-13, 5, 7.6, [0, -9, 0], [-4, 8, 2], [-13, 19, 0], [-17, 33, -2]),
    pipe(15, -3, 6, [0, -8, 0], [5, 6, 2], [4, 18, 3], [11, 34, 0]),
    pipe(-4, -8, 5.4, [0, -8, 0], [-2, 14, 0], [-3, 36, 0]),
  ];
  const cords = [[-30, 62, -2, 6.4], [26, 63, -3, 5.4], [-7, 65, -8, 4.8], [12, 62, -6, 8.4]].map(([x, y, z, wide], i) => {
    const cord = kit.reach(body, x!, y!, z!);
    cord.tube(fade(pale, dark, 0, 1), 36, 14, (t) => [(i % 2 ? 1 : -1) * 16 * t * t, 118 * t, -14 * t], (t) => wide! * (0.86 + 0.5 * t) * (1 + 0.075 * cos(t * 100)), 1, (t, a) => clamp(0.55 - 0.3 * sin(a) + 1.1 * t));
    return cord;
  });

  // The lamp: brass, glass ring over ring, a flame that has not gone out. Flesh has closed round it above and below.
  const held = joint(body, -27, 7, 21);
  held.rotation.set(0.04, -0.5, 0.06);
  held.oval(dark, 0, 0, -6, 20, 19.4, 9);
  held.ring(brass, 0, 0, 1.6, 15.4, 1.7);
  held.ring(brass, 0, 0, 2.6, 13.6, 0.7);
  const lens = joint(held, 0, 0, 1.4), glass = (glow: number): Finish => ["#5a4316", 0.3, 0.1, glow, LAMP];
  lens.oval(glass(2.6), 0, 0, -1, 13.4, 13.4, 4.4);
  for (const [r, w, g] of [[12, 1, 5], [9.6, 1.15, 7], [7.1, 1.2, 10]] as const) lens.ring(glass(g), 0, 0, 3.4 + (12 - r) * 0.28, r, w);
  const flame = joint(lens, 0, -4, 5);
  flame.plume(["#fff0b4", 0, 0.2, 2.6, LAMP], 0.6, [0, -1, 0, 1], [0, 2.6, 0.4, 3], [0.3, 7, 0.4, 1.9], [0, 12.4, 0, 0.1]);
  for (const s of sides) held.plume(brass, 0.8, [s * 15.6, -5, 0, 1.4], [s * 17.6, 0, 1.5, 2], [s * 15.6, 5, 0, 1.4]);
  const over = (part: typeof held, way: number) => part.skin(fade(dark, red, 0, 1), 26, 10, (u, v) => { const a = (u - 0.5) * PI * 1.08, t = v * PI * 0.5, fold = 1 + 0.045 * sin(v * 19); return [18.2 * sin(a) * sin(t) * fold, way * 17 * cos(t) * fold, 10.5 * cos(a) * sin(t) * fold]; }, false, (u, v) => 0.24 + 0.4 * v + 0.12 * sin(v * 19) + 0.1 * cos(u * TAU));
  const lid = joint(held, 0, 0, 0), bag = joint(held, 0, 0, -0.6);
  over(lid, 1);
  over(bag, -1);
  times(7, (i) => { const a = -0.9 + i * 0.3, b = i % 2 ? 1 : -1; held.plume(fade(red, dark, 0, 1, "z"), 0.7, [17 * sin(a + 0.1) , b * 17 * cos(a), -3, 2.4], [14.6 * sin(a), b * 15.4 * cos(a), 2.4, 1.6], [11.6 * sin(a - 0.05), b * 12.6 * cos(a), 4, 0.1]); });
  // Old hooks and shells, healed over.
  times(8, () => { const [x, y, z] = on(0.98 + roll() * 0.26, 0.18 + roll() * 0.6, -0.3), r = 0.8 + roll(); meat.vessel(["#a9b9bd", 0.05, 0.75, 0.06], x, y, z, [[r * 1.1, -0.5 * r], [r, 0], [r * 0.6, r * 0.8], [0, r * 0.3]], 7); });

  // Its own time: it can change its pace without missing a beat.
  let last = 0, count = 0;
  kit.moves(({ time, wind, strike, flares, blow, hit, move, tell }) => {
    const is = (n: number, x: number): number => (move === n ? x : 0), fallen = tell("fallen"), bare = 1 - clamp(tell("caged") / 3), low = 1 - tell("health");
    count += clamp(time - last, 0, 0.1) * (0.62 + 0.3 * bare + 0.34 * low + is(2, 0.9 * (wind + strike))) * (1 - fallen);
    last = time;
    const x = count - Math.floor(count), beat = (0.6 + 0.4 * bare) * lub(x) * (1 - fallen), flutter = is(1, strike + 0.5 * wind) * sin(time * 38);
    const big = is(0, strike * 1.5 - wind * 1.3) + is(2, strike * 0.5), tight = tell("guard") * 0.5 + is(2, wind + strike);
    meat.scale.set(1 + 0.06 * beat + 0.09 * big + 0.03 * flutter - 0.05 * tight - 0.1 * hit, 1 - 0.035 * beat + 0.06 * big - 0.03 * flutter - 0.06 * hit - 0.16 * fallen, 1 + 0.07 * beat + 0.12 * big - 0.05 * tight);
    meat.rotation.set(0, 0.05 * beat + 0.1 * big, 0.025 * beat);
    pipes.forEach((part, i) => { const late = lub(x - 0.05 - 0.02 * i); part.scale.set(1 + 0.07 * late, 1 + 0.02 * late, 1 + 0.07 * late); part.rotation.z = 0.02 * sin(time * 0.8 + i) + 0.04 * hit; });
    cords.forEach((part, i) => { part.rotation.z = 0.03 * sin(time * 0.6 + i * 1.7); });
    kit.lamps[LAMP] = (0.62 + 0.2 * bare + 0.3 * beat + 0.8 * flares + 0.05 * sin(time * 9) * sin(time * 5.3)) * (1 - 0.35 * hit);
    times(RUN, (i) => { kit.lamps[VEINS + i] = (0.05 + 0.95 * lub(x - 0.05 - i * 0.055) * (0.55 + 0.45 * bare) + is(0, flares) + is(1, 0.8 * flares * (0.5 + 0.5 * sin(time * 38 - i)))) * (1 - 0.9 * fallen); });
    // The lids: half down behind its Ribs, back as they go; tight as it is struck; and at the end open, the lamp free in them.
    const shut = clamp(0.4 - 0.4 * bare + 0.05 * sin(time * 0.7) + 0.55 * max(0, sin(time * 0.61 + 1)) ** 90 - 0.3 * wind * (move === 0 ? 1 : 0) - 0.5 * is(0, strike) + 0.42 * tight + 0.8 * hit) * (1 - fallen);
    lid.rotation.x = -0.95 + 1.0 * shut - 0.35 * fallen;
    bag.rotation.x = 0.98 - 0.62 * shut + 0.3 * fallen;
    lid.rotation.z = -0.16 * bare - 0.18 * strike;
    held.position.set(-27 - 1.6 * beat - 4 * big, 7 - 26 * fallen * fallen, 21 + 1.4 * beat + 3 * big);
    held.rotation.y = -0.5 + 0.08 * sin(time * 0.5) - 0.12 * strike;
    held.scale.setScalar(1 + 0.05 * blow * strike);
    flame.scale.set(1 + 0.06 * sin(time * 11), 1 + 0.1 * sin(time * 7.3) + 0.4 * strike, 1);
    kit.lamps[EYES] = 1;
  });
  kit.stance = ({ time, wind, strike, hit, move, tell }) => {
    const beat = move === 0 ? 1 : 0.3;
    body.rotation.set(0.04, -0.2 + 0.04 * sin(time * 0.5), 0.03 * sin(time * 0.8) - 0.06 * hit);
    body.position.set(beat * (5 * wind - 12 * strike) + 5 * hit, 1.4 * sin(time * 0.8 + 1) - 8 * tell("fallen"), 0);
  };
};
