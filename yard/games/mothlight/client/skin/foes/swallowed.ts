// The Eclipse in the whale: it hangs in the dark behind the Ribs where a heart would be, and the whale has grown to it. The
// whale's pipes run into it, its light runs out along the veins, and flesh lies over its eye like lids. Each Rib that falls
// opens the eye wider and has it beat harder.

import { face } from "./eclipse.ts";
import type { Build, Finish, P3 } from "./kit.ts";
import { EYES, TAU, clamp, fade, mix, times } from "./kit.ts";

const { sin, cos, exp, max, sqrt, PI } = Math;
const RIM = 2, VEINS = 3, RUN = 6;
const dark: Finish = ["#1b1433", 0.16, 0.34, 0.03], red: Finish = ["#6d3a74", 0.14, 0.26, 0.08], pale: Finish = ["#8f83b4", 0.1, 0.36, 0.08];
const SIZE = 0.86;

/** One beat out of `x`, which runs 0 to 1: the first stroke and the second. */
const lub = (x: number): number => exp(-(((x - 0.08) / 0.045) ** 2)) + 0.62 * exp(-(((x - 0.3) / 0.055) ** 2));

export const swallowed: Build = (kit) => {
  const { body, joint } = kit;
  kit.tall = 1.14;
  kit.wide = 1.3;
  kit.float = 0.14;
  kit.halos = 2;
  kit.tough = 0.8;
  kit.rest = { health: 1, next0: 1, caged: 3 };
  const its = face(kit, body, 0, 4, 0, SIZE, { rim: ["#fff0b4", 0.08, 0.2, 1.9, RIM], rays: 0.6 });
  // What it hangs by: great pipes, ringed like the throat of an organ, up out of sight.
  const pipe = (x: number, z: number, wide: number, ...line: readonly P3[]) => {
    const part = joint(body, x, 33, z), curve = new kit.three.CatmullRomCurve3(line.map((p) => new kit.three.Vector3(...p)));
    part.tube(fade(dark, pale, 0, 1), 40, 18, (t) => { const p = curve.getPoint(t); return [p.x, p.y, p.z]; }, (t) => wide * (1 - 0.2 * t) * (1 + 0.075 * cos(t * 90)) + 3 * exp(-((t / 0.08) ** 2)), 1, (t, a) => 0.3 + 0.32 * sin(a) + 0.16 * cos(t * 90) - 0.1 * t);
    return part;
  };
  const pipes = [
    pipe(6, 4, 9.5, [0, -8, 0], [-2, 12, 2], [3, 26, 1], [15, 32, -4], [25, 25, -12], [25, 6, -22]),
    pipe(-14, 5, 7.6, [0, -9, 0], [-4, 8, 2], [-13, 19, 0], [-17, 33, -2]),
    pipe(19, -3, 6, [0, -10, 0], [5, 6, 2], [4, 18, 3], [11, 34, 0]),
    pipe(-4, -8, 5.4, [0, -8, 0], [-2, 14, 0], [-3, 36, 0]),
  ];
  const cords = [[-30, 62, -2, 6.4], [30, 63, -3, 5.4], [-7, 65, -8, 4.8], [15, 62, -6, 8.4]].map(([x, y, z, wide], i) => {
    const cord = kit.reach(body, x!, y!, z!);
    cord.tube(fade(pale, dark, 0, 1), 36, 14, (t) => [(i % 2 ? 1 : -1) * 16 * t * t, 118 * t, -14 * t], (t) => wide! * (0.86 + 0.5 * t) * (1 + 0.075 * cos(t * 100)), 1, (t, a) => clamp(0.55 - 0.3 * sin(a) + 1.1 * t));
    return cord;
  });
  // The flesh that has closed over the edge of it all the way round, a finger's breadth further here and there.
  times(17, (i) => {
    const a = (i / 17) * TAU + 0.2, far = 26 + 5 * sin(i * 2.4), at = (r: number, z: number, b = 0): P3 => [r * sin(a + b), 4 + r * cos(a + b), z];
    body.plume(fade(dark, red, -4, 14, "z"), 0.6, [...at(37, -9), 6], [...at(37, 3), 5.4], [...at(32, 12, 0.03), 3.6], [...at(far, 14.6, 0.09), 0.3]);
  });
  // Its own light goes round in the black of it, from the eye out to the edge, a beat's length behind the eye.
  const on = (r: number, a: number): P3 => [3 + r * sin(a), -2 + r * cos(a), 5.4 + 11 * sqrt(max(0, 1 - (r / 38) ** 2))];
  const veins = joint(its.all, 0, 0, 0);
  times(11, (i) => {
    const a = (i / 11) * TAU + 0.3, from = 17 + 5 * Math.abs(sin(a)) ** 2, lamp = (t: number) => VEINS + clamp(t) * (RUN - 1);
    const wire = (r0: number, r1: number, a0: number, a1: number, wide: number) => veins.tube(fade(["#4a3312", 0.12, 0.3, 20, lamp((r0 - 17) / 20)], ["#4a3312", 0.12, 0.3, 6, lamp((r1 - 17) / 20)], 0, 1), 10, 6, (t) => on(mix(r0, r1, t), mix(a0, a1, t) + 0.05 * sin(t * 9 + i)), (t) => wide * (1 - 0.6 * t), 1, (t) => t);
    wire(from, 36, a, a + 0.16, 0.8);
    wire(27, 36, a + 0.08, a - 0.12, 0.5);
  });
  // Its lids.
  const lids = joint(its.all, 0, 0, 17), over = (part: typeof lids, way: number) => part.skin(fade(dark, red, 0, 1), 30, 10, (u, v) => {
    const a = (u - 0.5) * PI * 1.04, t = v * PI * 0.5, fold = 1 + 0.035 * sin(v * 19);
    return [31 * sin(a) * sin(t) * fold, way * 17.5 * cos(t) * fold * cos(a * 0.8), 14 * cos(a) * sin(t) * fold];
  }, false, (u, v) => 0.24 + 0.4 * v + 0.12 * sin(v * 19) + 0.1 * cos(u * TAU));
  const lid = joint(lids, 0, 0, 0), bag = joint(lids, 0, 0, -0.6);
  over(lid, 1);
  over(bag, -1);

  // Its own time: it can change its pace without missing a beat.
  let last = 0, count = 0;
  kit.moves(({ time, wind, strike, flares, hit, move, tell }) => {
    const is = (n: number, x: number): number => (move === n ? x : 0), fallen = tell("fallen"), bare = 1 - clamp(tell("caged") / 3), low = 1 - tell("health");
    count += clamp(time - last, 0, 0.1) * (0.62 + 0.3 * bare + 0.34 * low + is(2, 0.9 * (wind + strike))) * (1 - fallen);
    last = time;
    const x = count - Math.floor(count), beat = (0.6 + 0.4 * bare) * lub(x) * (1 - fallen), flutter = is(1, strike + 0.5 * wind) * sin(time * 38);
    const big = is(0, strike * 1.5 - wind * 1.3) + is(2, strike * 0.5), tight = tell("guard") * 0.5 + is(2, wind + strike);
    its.all.scale.set(SIZE * (1 + 0.04 * beat + 0.07 * big + 0.03 * flutter - 0.05 * tight - 0.08 * hit), SIZE * (1 + 0.03 * beat + 0.07 * big - 0.03 * flutter - 0.05 * tight - 0.06 * hit), SIZE * (1 + 0.07 * beat + 0.12 * big));
    its.dial.rotation.z = 0.06 * time; its.corona.rotation.z = -0.05 * time - 0.3 * strike;
    its.pupil.position.x = -4 + 2 * sin(time * 0.9) - 3 * strike;
    its.pupil.scale.x = 1 - 0.42 * strike;
    pipes.forEach((part, i) => { const late = lub(x - 0.05 - 0.02 * i); part.scale.set(1 + 0.07 * late, 1 + 0.02 * late, 1 + 0.07 * late); part.rotation.z = 0.02 * sin(time * 0.8 + i) + 0.04 * hit; });
    cords.forEach((part, i) => { part.rotation.z = 0.03 * sin(time * 0.6 + i * 1.7); });
    kit.lamps[RIM] = (0.5 + 0.25 * bare + 0.35 * beat + 0.8 * flares + 0.05 * sin(time * 9) * sin(time * 5.3)) * (1 - 0.35 * hit) * (1 - 0.8 * fallen);
    times(RUN, (i) => { kit.lamps[VEINS + i] = (0.08 + 0.95 * lub(x - 0.05 - i * 0.055) * (0.55 + 0.45 * bare) + is(0, flares) + is(1, 0.8 * flares * (0.5 + 0.5 * sin(time * 38 - i)))) * (1 - 0.9 * fallen); });
    // Half shut behind its Ribs, open as they go; tight as it is struck, and at the end.
    const shut = clamp(0.5 - 0.45 * bare + 0.05 * sin(time * 0.7) + 0.55 * max(0, sin(time * 0.61 + 1)) ** 90 - 0.35 * wind * (move === 0 ? 1 : 0) - 0.5 * is(0, strike) + 0.3 * tight + 0.8 * hit + fallen);
    lid.rotation.x = -0.95 + 0.9 * shut;
    bag.rotation.x = 0.98 - 0.62 * shut;
    lid.rotation.z = -0.08 * bare - 0.12 * strike;
    kit.lamps[EYES] = 1 - 0.9 * fallen;
  });
  kit.stance = ({ time, wind, strike, hit, move, tell }) => {
    const beat = move === 0 ? 1 : 0.3;
    body.rotation.set(0.04, -0.2 + 0.04 * sin(time * 0.5), 0.03 * sin(time * 0.8) - 0.06 * hit);
    body.position.set(beat * (5 * wind - 12 * strike) + 5 * hit, 1.4 * sin(time * 0.8 + 1) - 8 * tell("fallen"), 0);
  };
};
