// The White Horse: a heavy horse of dark sea water in a red halter, foam for a mane and foam over its hooves. Every other
// turn there is no horse, but a breaker with its head and mane on the crest: it goes down into the one and rises out of the other.

import type { Build, Finish, Knot, P3, Paint, Part } from "./kit.ts";
import { EYES, TAU, clamp, dice, fade, fire, gold, ink, ivory, lit, max, mix, ramp, red, sides, times } from "./kit.ts";

const { sin, cos, abs, PI } = Math;

const abyss: Finish = ["#0a2b3f", 0.3, 0.2, 0.05], water: Finish = ["#2b93a0", 0.22, 0.16, 0.1], lip: Finish = ["#4fd0c0", 0.12, 0.18, 0.24];
const foam: Finish = ["#f7ffff", 0.04, 0.5, 0.2], shade: Finish = ["#79bccb", 0.06, 0.5, 0.1], nostril: Finish = ["#07131f", 0.1, 0.5, 0];

/** Round at its root, `by` of the way along: a limb whose open end would show. */
const bud = (t: number, by: number): number => (t < by ? (1 - (1 - t / by) ** 2) ** 0.5 : 1);

/** A lock of foam: out from `from` along `turn`, curling by `curl` to its end, `long` and `wide`. */
function lock(part: Part, from: P3, turn: number, curl: number, long: number, wide: number, depth = 0): void {
  const N = 14, path: P3[] = [from];
  for (let i = 0; i < N; i++) { const t = i / N, a = turn + curl * t ** 1.6, [x, y, z] = path[i]!; path.push([x + (cos(a) * long) / N, y + (sin(a) * long) / N, z + (depth * long) / N]); }
  part.tube(fade(shade, foam, 0, 1), N, 9, (t) => path[Math.round(t * N)]!, (t, a) => max(0.12, wide * bud(t, 0.3) * (1.12 - 0.35 * t) * (1 - t ** 2.6) * (1 + 0.13 * cos(3 * a + 2 * t))), 0.62, (t, a) => 0.5 + 0.55 * cos(a) + 0.2 * t);
  const [x, y, z] = path[N]!;
  part.oval(foam, x, y, z, wide * 0.2);
  part.oval(foam, x + wide * 0.42, y + wide * 0.3, z, wide * 0.12);
}

export const horse: Build = (kit) => {
  const { body, joint } = kit;
  kit.tall = 1.16;
  kit.wide = 1.42;
  kit.wades = true;
  kit.halos = 5;
  kit.rest = { health: 1, next0: 1, tide: 1 };
  const roll = dice(1883);
  /** A body by its cuts along x: how high it is there over its middle, how deep under it, how wide. */
  type Cut = readonly [x: number, y: number, up: number, down: number, wide: number];
  const loft = (part: Part, paint: Paint, cuts: readonly Cut[], rows: number, round: number, tone: (t: number, a: number) => number) => {
    const at = (t: number): Cut => {
      const s = t * (cuts.length - 1), i = Math.min(cuts.length - 2, Math.floor(s)), f = s - i, n = (k: number) => cuts[clamp(k, 0, cuts.length - 1)]!;
      return n(i).map((_, j) => { const [a, b, c, d] = [n(i - 1)[j]!, n(i)[j]!, n(i + 1)[j]!, n(i + 2)[j]!]; return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a))); }) as unknown as Cut;
    };
    part.skin(paint, round, rows, (u, v) => { const [x, y, up, down, wide] = at(v), a = u * TAU, c = cos(a); return [x, y + (c > 0 ? up : down) * c, wide * sin(a)]; }, true, (u, v) => tone(v, u * TAU));
  };
  /** Light runs down it in long threads, as through water. */
  const threads = (t: number, a: number) => 0.16 + 0.3 * max(0, sin(t * 21 + a * 2 + 2.2 * sin(a * 3 + t * 9))) ** 3 + 0.34 * max(0, -cos(a)) + 0.16 * max(0, cos(a)) ** 6;

  // The horse: barrel, legs and tail, all that goes down into the wave.
  const stand = joint(body, 0, 0, 0);
  const line = (points: readonly P3[]) => { const c = new kit.three.CatmullRomCurve3(points.map((p) => new kit.three.Vector3(...p))); return (t: number) => c.getPoint(clamp(t)); };
  const trunk = line([[14, 15, 13], [14.5, 19, 16.5], [11, 18.5, 17], [11.5, 16.5, 16.5], [15.5, 15, 16.5], [15, 14, 15], [11, 12, 12]]);
  stand.skin(fade(abyss, water, 0, 1), 28, 34, (u, v) => { const a = u * TAU, c = cos(a), r = (1 - abs(2 * v - 1) ** 3) ** 0.5, s = trunk(v); return [mix(-34, 46, v), -9 + (c > 0 ? s.x : s.y) * c * r, s.z * sin(a) * r]; }, true, (u, v) => threads(v, u * TAU));
  // Foam that runs back along its flank.
  for (const [y, from, to, dip] of [[-3, -8, 20, 3], [-10, -4, 27, 4], [-17, 0, 19, 2]] as const)
    stand.plume(foam, 0.5, ...Array.from({ length: 6 }, (_, i) => { const t = i / 5, x = mix(from, to, t), high = y - dip * sin(t * PI), a = clamp((high + 9) / 17.5, -0.95, 0.95); return [x, high, 17 * Math.sqrt(1 - a * a) + 0.2, 0.2 + 0.75 * sin(t * PI) ** 0.7] as const; }));

  const legs = ([[-16, -13, 10, 0], [-26, -13, -9, 0], [34, -11, 10, 1], [23, -11, -9, 1]] as const).map(([x, y, z, hind], n) => {
    const far = z < 0, dark = far ? 0.05 : 0.2, thigh = joint(stand, x, y, z), knee = joint(thigh, hind ? 4.5 : -0.5, -16, 0), foot = joint(knee, hind ? -2 : 0, -(50 + y - 16 - 6.8), 0), down = -foot.position.y;
    thigh.tube(fade(abyss, water, 0, 1), 16, 14, (t) => (hind ? [mix(1, 4.5, t) + 2.4 * sin(t * PI), mix(9, -17, t), 0] : [mix(2, -0.5, t), mix(13, -17, t), 0]), (t) => bud(t, 0.3) * (hind ? mix(17, 4.4, t ** 0.62) : mix(13.4, 4.4, t ** 0.66)), 0.62, (t, a) => dark + threads(t * 0.4 + n, a) * 0.8);
    knee.oval(fade(abyss, water, -5, 9), 0, 0.4, 0, 4.5, 4.7, 4.3);
    knee.tube(fade(abyss, water, 0, 1), 6, 12, (t) => [mix(0, foot.position.x, t), mix(1, -down, t), 0], (t) => mix(4, 3.3, t), 1, (t, a) => dark + 0.4 * t + 0.2 * cos(a));
    // The hoof, shod in brass, under its feather of foam.
    foot.vessel(gold, 0, 0, 0, [[0, -6.8], [7.6, -6.8], [7.7, -5.6], [5.4, -0.4], [0, 0]], 22);
    foot.oval(["#3a2415", 0.3, 0.5, 0], -5.6, -5.4, 0, 2.6, 0.9, 3.8);
    foot.skin(fade(shade, foam, 0, 1), 30, 8, (u, v) => { const a = u * TAU, r = mix(3.6, 8.4, v ** 1.4) * (1 + 0.13 * v * cos(a * 7)); return [r * cos(a) * 1.05 + 1.6 * v * v, 7 - 10 * v - 1.5 * v * v * cos(a * 7 + 0.6), r * sin(a)]; }, true, (u, v) => 0.35 + 0.5 * v + 0.35 * cos(u * TAU * 7));
    return { thigh, knee, foot, hind, far };
  });
  const tail = joint(stand, 42, 2, 0), wisp = joint(tail, 12, -6, 0);
  lock(tail, [-3, -1, 0], 0.55, -1.7, 34, 6);
  lock(tail, [-2, -3, 4], 0.1, -1.4, 34, 4.6);
  lock(wisp, [-10, 4, -4], 0.1, -1.9, 38, 5);
  lock(wisp, [-9, 3, 5], -0.2, -1.3, 40, 4.4);
  // Where it stands on the water.
  const rings = joint(body, 0, -49.4, 0);
  for (const [x, z] of [[-16.5, 10], [-26.5, -9], [36.5, 10], [25.5, -9]] as const) for (const r of [9.6, 13]) rings.ring(foam, x, 0, z, r, r < 10 ? 0.42 : 0.2, true);

  // The wave: its back to the right, its hollow face to the left, the crest falling over it.
  const wave = joint(body, 0, -50, 0), over = joint(wave, 0, 0, 0), claws = joint(over, 0, 0, 0), broth = joint(wave, 0, 0, 0);
  // Two waves in one: in the middle it breaks, and at both its sides it is only a swell, further back.
  const breaks = line([[64, 0, 0], [44, 7, 0], [24, 21, 0], [8, 40, 0], [-6, 53, 0], [-20, 58, 0], [-34, 54, 0], [-43, 43, 0], [-46, 31, 0], [-38, 38, 0], [-28, 40, 0], [-19, 33, 0], [-15, 20, 0], [-21, 8, 0], [-36, 2, 0], [-54, 0, 0]]);
  const swells = line([[64, 0, 0], [52, 0.6, 0], [40, 1, 0], [28, 1.4, 0], [18, 1.6, 0], [9, 1.6, 0], [1, 1.5, 0], [-6, 1.3, 0], [-12, 1.1, 0], [-18, 1, 0], [-24, 0.9, 0], [-30, 0.8, 0], [-36, 0.6, 0], [-42, 0.4, 0], [-48, 0.2, 0], [-56, 0, 0]]);
  const DEEP = 25, sea = (t: number, v: number, out = 0): P3 => {
    const z = mix(-DEEP, DEEP, v), q = cos((z / DEEP) * PI * 0.5) ** 0.9, a = swells(t), b = breaks(t), d = breaks(t + 0.01).sub(breaks(t - 0.01)).normalize();
    return [mix(a.x, b.x, q) + d.y * out + 1.2 * sin(v * 9), mix(a.y, b.y, q) - d.x * out, z];
  };
  const TOP = 0.34, LIP = 0.535, run = (t: number, v: number) => max(0, sin(v * 34 + 3 * sin(t * 9 + v * 4)));
  wave.skin(fade(abyss, water, 0, 1), 26, 26, (v, t) => sea(t * TOP, v), false, (v, t) => 0.05 + 0.45 * t ** 1.5 + 0.55 * run(t, v) ** 5 * (0.2 + t));
  wave.skin(fade(water, foam, 0, 1), 26, 16, (v, t) => sea(mix(TOP, LIP, t), v), false, (v, t) => ramp(t + 0.42 * run(t * 0.4, v) - 0.2, 0.02, 0.9));
  wave.skin(fade(lip, abyss, 0, 1), 26, 26, (v, t) => sea(mix(LIP, 1, t), v), false, (v, t) => ramp(t, 0.1, 0.7) - 0.5 * run(t, v) ** 4 * (1 - t));
  over.position.set(0, 0, 0);
  times(9, (i) => { const v = 0.27 + (0.46 * i) / 8, [x, y, z] = sea(LIP - 0.03, v), big = 0.7 + 0.6 * roll(); lock(claws, [x + 5, y + 4, z], PI * (1.12 + 0.1 * roll()), 1.9 + 0.8 * roll(), 19 * big, 4 * big); });
  // Foam boils along the lip and at its foot, and runs back in threads.
  const boil = (part: Part, rows: number, path: (t: number) => P3, big: (t: number) => number, seed: number) => part.tube(fade(shade, foam, 0, 1), rows, 9, path, (t, a) => max(0.1, big(t) * bud(t, 0.05) * bud(1 - t, 0.05) * (0.5 + 0.75 * abs(sin(t * rows * 0.42 + seed + 0.8 * sin(a * 2 + t * 40))))), 1, (t, a) => 0.45 + 0.5 * cos(a) + 0.4 * sin(t * rows * 0.84));
  boil(over, 46, (t) => sea(LIP - 0.02, mix(0.12, 0.88, t), 0.8), (t) => 1.6 + 3.4 * sin(t * PI), 1);
  boil(over, 40, (t) => sea(mix(TOP + 0.09, LIP - 0.1, 0.5 + 0.5 * sin(t * 9)), mix(0.3, 0.82, t), 0.4), (t) => 0.8 + 1.5 * sin(t * PI), 4);
  boil(broth, 84, (t) => { const a = mix(-0.62, 0.5, t) * PI; return [4 + 60 * sin(a) + 1.5 * sin(t * 31), 0.8, 27 * cos(a) + 1.4 * sin(t * 47)]; }, (t) => 2.6 - 1.2 * t, 2);
  times(4, (i) => { const v = 0.6 + 0.09 * i; over.plume(foam, 0.5, ...Array.from({ length: 6 }, (_, k): Knot => { const t = k / 5; return [...sea(mix(TOP + 0.05, 0.06 + 0.05 * (i % 2), t), v + 0.03 * sin(t * 6 + i), 0.25), 0.08 + 1.1 * sin(PI * t ** 0.6)]; })); });

  // Neck, head and mane: the same on either.
  const front = joint(body, -15, 2, 0), head = joint(front, -17, 39, 0), jaw = joint(head, -6, -7, 0);
  front.tube(fade(abyss, water, 0, 1), 18, 22, (t) => [mix(9, -15, t ** 1.1), mix(-14, 39, t), 0], (t, a) => bud(t, 0.2) * mix(18.5, 9, t ** 0.8) * (1 + 0.1 * max(0, cos(a + PI))), 0.66, (t, a) => threads(t * 0.7, a + 1.2) * 0.9);
  // The head from the poll to the nose: a broad forehead, a deep cheek, a dished nose.
  loft(head, fade(abyss, water, 0, 1), [[6, -1, 1, 1, 1], [4, -1, 6, 5, 5], [-1, -1, 8.6, 9.5, 7.6], [-8, -1.5, 9.6, 11.4, 8.6], [-15, -2, 8, 9, 7.4], [-22, -2.4, 5.8, 5.6, 5.6], [-29, -3, 5.4, 4.6, 5.6], [-34, -4, 5, 4.4, 5.6], [-37.5, -5, 3.6, 3.4, 4], [-38.6, -5.4, 0.6, 0.6, 0.6]], 34, 22, (t, a) => 0.12 + 0.5 * ramp(t, 0.55, 1) + 0.22 * max(0, cos(a)) ** 3 + 0.18 * max(0, -cos(a)));
  // A blaze of foam down its nose.
  head.plume(foam, 0.5, [-3, 8.4, 0, 0.5], [-10, 8.6, 0, 2.6], [-18, 5.6, 0, 1.7], [-27, 3, 0, 1.4], [-34, 1.1, 0, 0.2]);
  for (const s of sides) {
    head.oval(water, -34, -2.2, s * 4.2, 3, 2.5, 1.8, 0.5);
    head.oval(nostril, -34.6, -2, s * 5.5, 1.7, 1.25, 0.7, 0.6);
  }
  jaw.tube(fade(abyss, water, 0, 1), 10, 12, (t) => [mix(0, -25, t), mix(-2.6, -2.2, t) - 1.2 * sin(t * PI), 0], (t) => mix(5.2, 3, t) * (t > 0.95 ? 0.72 : 1), 1.05, (t) => 0.2 + 0.4 * t);
  times(6, (i) => { const x = -15 - i * 1.7; for (const s of sides) jaw.block(ivory, x, 1.2, s * (2.6 - 0.12 * i * i * 0.4), 1.4, 1.9, 1, 0.25); });
  times(6, (i) => { for (const s of sides) head.block(ivory, -23 - i * 1.8, -7.3, s * (3.6 - 0.1 * i), 1.5, 1.9, 1, 0.25); });
  // Its eye, under a brow that shuts it down hard.
  const eyes = sides.map((s) => {
    const socket = joint(head, -10.5, 1.8, s * 8.1);
    socket.rotation.set(0, s > 0 ? -0.1 : PI + 0.1, s * -0.34);
    socket.oval(ink, 0, 0, -0.6, 5.6, 4.7, 1.5, 0.12);
    const globe = joint(socket, 0, 0, 0.4), lid = joint(socket, 0, 0, 0.6);
    globe.oval([kit.light[0], 0.08, 0.2, 1.25, EYES], 0, 0, 0, 4.3, 3.7, 1.3);
    globe.oval(ink, -1.1, 0, 1.15, 1.05, 2.9, 0.4);
    globe.oval(lit(fire, EYES), -1.9, 1.3, 1.5, 0.62);
    lid.skin(fade(abyss, water, 0, 1), 14, 6, (u, v) => { const a = (u - 0.5) * PI, t = v * PI * 0.5; return [6.1 * sin(a) * sin(t) - 0.2, 5.4 * cos(t), 3.1 * cos(a) * sin(t)]; }, false, (_u, v) => 0.2 + 0.7 * v);
    lid.plume(gold, 0.8, [s * -7.4, 1.6, 1, 0.2], [s * -3.2, 4.6, 3, 1], [s * 2.6, 5.9, 3, 0.95], [s * 7, 4.8, 0.2, 0.1]);
    lid.rotation.z = s * 0.16;
    return { globe, lid };
  });
  const ears = sides.map((s) => {
    const ear = joint(head, 1.5, 6.4, s * 4.4);
    ear.plume(fade(abyss, water, 0, 14), 0.62, [0, -1, 0, 2.2], [-0.4, 5, s * 0.6, 3.1], [-1.6, 10, s * 0.8, 1.9], [-3.4, 14.6, s * 0.4, 0.1]);
    ear.plume(nostril, 0.4, [-0.9, 1.5, 1.7, 0.8], [-1, 5.4, 2 + s * 0.4, 1.7], [-2, 10, 1.5 + s * 0.4, 0.5]);
    return ear;
  });
  // The halter it broke away in, and what is left of the rope.
  const band = (x: number, y: number, up: number, wide: number, tilt: number) => head.shape(new kit.three.TorusGeometry(1, 0.13, 8, 40).scale(wide, up, 9).rotateY(PI / 2).rotateZ(tilt).translate(x, y, 0), red);
  band(-24, -3, 7.6, 6.5, 0.06);
  for (const s of sides) head.plume(red, 0.4, [-23.6, -2, s * 6.3, 1.05], [-16, -4.2, s * 7.8, 1.05], [-6, -3.4, s * 9, 1.05], [0.5, 3.4, s * 7.7, 1.05], [2.6, 7.6, s * 3.4, 1.05]);
  for (const s of sides) { head.ring(gold, -23.8, -2.6, s * 7, 2.3, 0.62); head.oval(gold, -4.6, -2.4, s * 9.2, 1.3, 1.3, 0.6); }
  const rope = joint(head, -23.6, -5, 7.2);
  rope.rope(fade(["#5b3a1e", 0.05, 0.8, 0.02], ["#e0b878", 0.05, 0.75, 0.08], 0, 1), (t) => [2.2 * sin(t * 3), -17 * t, 0.4], 1, 17);
  times(5, (i) => rope.plume(["#e0b878", 0.05, 0.75, 0.08], 1, [0.3, -16.4, 0.4, 0.4], [0.3 + (i - 2) * 1.1, -20.5 - (i % 2) * 1.2, 0.4, 0.1]));
  const forelock = joint(head, -0.5, 8, 0);
  lock(forelock, [1, 0, 2.2], 2.5, 1.6, 19, 3.4, 0.16);
  lock(forelock, [1.5, 0.4, -1], 2.2, 1.5, 17, 3.2);
  // The mane: five heaps of foam blown back off the neck.
  const mane = Array.from({ length: 5 }, (_, i) => {
    const t = 1 - i * 0.2, part = joint(front, mix(15.5, -9, t ** 1.1) - 5, mix(-4, 43, t), 0), big = 0.95 + 0.4 * sin((i / 4) * PI), way = i === 0 ? 0.62 : 0.86 - 0.24 * i;
    lock(part, [-3, -2, -3], way + 0.5, -1.9, 26 * big, 4.6 * big, -0.1);
    lock(part, [-3, -4, 4], way + 0.12 * (i % 2), -2 + 0.5 * (i % 3), (24 + 5 * roll()) * big, 5.2 * big);
    lock(part, [-4, -7, 7], way - 0.5, -1.5, (17 + 8 * roll()) * big, 3.8 * big, 0.12);
    if (i < 4) lock(part, [1, -10, 5.6], way - 0.3, -1.1, (15 + 5 * roll()) * big, 3.2 * big, 0.1);
    return part;
  });

  kit.stance = ({ time, wind, strike, hit, move, blow, tell }) => {
    const k = tell("wave"), is = (n: number, x: number): number => (move === n ? x : 0), rear = is(0, wind) * (1 - k), fallen = tell("fallen");
    const leap = is(2, strike) * (blow % 2 ? 0.7 : 1);
    body.rotation.set(0.02, 0.27 + 0.02 * sin(time * 0.9) - 0.1 * strike, 0.012 * sin(time * 1.1) - 0.44 * rear + is(0, 0.13 * strike) - is(2, 0.09 * wind) + leap * 0.06 - 0.05 * hit + k * 0.02 * sin(time * 1.6));
    body.position.set(5 * hit + is(3, 9 * strike) + 13 * rear, (1 - k) * (9 * rear + 5 * leap) + k * 1.2 * sin(time * 1.6) - is(3, 3 * strike) - 14 * fallen, 0);
  };
  kit.moves(({ time, wind, strike, hit, blow, move, tell }) => {
    const k = tell("wave"), fallen = tell("fallen"), mid = sin(clamp(k) * PI), is = (n: number, x: number): number => (move === n ? x : 0), worn = 1 - tell("health"), struck = clamp(hit * 8);
    kit.tough = mix(1, 0.5, k);
    const gallop = is(2, 1), trample = is(0, 1), toss = is(1, 1), ebb = is(3, strike);
    // One goes down as the other comes up.
    stand.visible = k < 0.97;
    stand.position.set(6 * k, -64 * ramp(k, 0, 0.85) - 40 * fallen, 0);
    rings.visible = k < 0.4 && (gallop + trample) * (wind + strike) < 0.05;
    rings.scale.setScalar(1 + 0.05 * sin(time * 2) + 0.5 * k);
    wave.visible = k > 0.03;
    const up = ramp(k, 0.1, 1) * (1 - 0.8 * fallen);
    wave.scale.set(1 + 0.12 * (1 - up) + 0.02 * sin(time * 1.6) + 0.05 * strike, max(0.01, up * (1 + 0.03 * sin(time * 1.6 + 1) + 0.12 * wind - 0.1 * strike - 0.08 * struck)), 1);
    over.position.set(-1.4 * strike, 0.8 * sin(time * 1.6 + 0.6) - 2 * strike, 0);
    claws.position.set(-1.2 * sin(time * 1.6), 0.8 * cos(time * 1.6), 0);
    claws.scale.setScalar(1 + 0.06 * sin(time * 2.3) + 0.25 * strike);
    broth.position.x = 1.6 * sin(time * 1.3);
    broth.scale.y = 1 + 0.2 * sin(time * 2.1) + 0.6 * mid;

    // The neck: high as a horse, low and forward on the crest.
    const nod = 0.03 * sin(time * 1.1) + 0.05 * sin(time * 0.43);
    front.position.set(mix(-15, -14, k), mix(2, 1, k) - 27 * mid - 34 * fallen, 0);
    front.rotation.z = mix(0.02, 0.2, k) + nod * (1 - 0.4 * k) - 0.16 * wind + 0.2 * strike * (1 - ebb) + 0.1 * worn - 0.16 * struck + toss * (-0.34 * wind + 0.3 * strike) - 0.16 * ebb + 0.5 * fallen;
    head.rotation.z = 0.62 - 0.14 * k + 0.05 * sin(time * 0.9 + 1) - 0.3 * wind + 0.16 * strike - 0.36 * struck + toss * (0.5 * wind - 0.5 * strike * cos(time * 16)) + 0.28 * ebb + 0.4 * fallen;
    head.rotation.y = 0.34 + 0.08 * sin(time * 0.5);
    jaw.rotation.z = 0.03 + 0.34 * clamp(wind * 0.5 + strike * (1 - ebb) + struck * 0.8) + 0.2 * k * (0.6 + 0.4 * sin(time * 1.6)) + 0.3 * fallen;
    ears.forEach((ear, i) => { ear.rotation.z = -0.1 - 0.35 * k - 0.55 * clamp(wind + strike + struck) + 0.22 * max(0, sin(time * (1.1 + i * 0.37) + i * 2)) ** 12; });
    const open = clamp(0.62 + 0.3 * k + 0.5 * wind + 0.4 * strike - 1.1 * struck - 0.2 * worn - fallen) * (1 - max(0, sin(time * 1.13)) ** 160);
    for (const { globe, lid } of eyes) { lid.rotation.x = mix(0.72, -0.62, open); globe.scale.y = max(0.08, 1 - 0.8 * struck - fallen * 0.9); }
    // The mane blows, flies when it tosses it, and is the wave's own foam when there is a wave.
    const blows = 1 + 0.16 * k + 0.3 * mid + toss * 0.4 * strike;
    mane.forEach((part, i) => {
      part.rotation.z = 0.1 * sin(time * 2.1 - i * 0.8) + 0.05 * sin(time * 3.7 - i) - 0.12 * k + toss * (0.6 * wind - 0.9 * strike) - 0.3 * gallop * strike + 0.25 * trample * (wind - strike) - 0.4 * fallen;
      part.scale.setScalar(blows * (1 + 0.04 * sin(time * 1.9 + i)));
    });
    forelock.rotation.z = 0.12 * sin(time * 2.3) + toss * (0.7 * wind - 0.6 * strike);
    rope.rotation.z = -head.rotation.z - front.rotation.z + 0.22 * sin(time * 1.5) + 0.9 * toss * strike - 0.5 * wind;
    tail.scale.setScalar(max(0.01, 1 - ramp(k, 0.12, 0.5)));
    tail.rotation.z = 0.12 * sin(time * 1.4) + 0.55 * clamp(gallop + trample) * (wind + strike) - 0.2 * ebb;
    wisp.rotation.z = 0.16 * sin(time * 1.4 - 0.9) + 0.3 * gallop * strike;

    // It paws the water while it waits; it rears and comes down; it gallops, a stride for each blow.
    const paw = max(0, sin(time * 0.7)) ** 24 * (1 - wind - strike) * (1 - k), stride = blow % 2 ? -1 : 1;
    legs.forEach(({ thigh, knee, foot, hind, far }, n) => {
      const lead = (n % 2 === 0 ? 1 : -1) * stride, idle = !hind && !far ? paw : 0;
      const lift = idle * (0.55 + 0.1 * sin(time * 7)) + (hind ? 0 : trample * wind * (far ? 1.05 : 0.75)) + (hind ? 0 : trample * strike * -0.25);
      const run = gallop * (strike * (hind ? 0.75 : 0.85) * lead + wind * (hind ? -0.35 : 0.3));
      thigh.rotation.z = -lift - run + (hind ? trample * wind * 0.42 : 0) + ebb * (hind ? 0.3 : -0.32) + 0.9 * fallen * (hind ? 1 : -1);
      knee.rotation.z = lift * 1.5 + gallop * (strike * (lead > 0 ? 0.35 : 1.0) + 0.5 * wind) * (hind ? -0.8 : 1) - (hind ? trample * wind * 0.1 : 0) + ebb * 0.05 + 1.3 * fallen * (hind ? -1 : 1);
      foot.rotation.z = -(thigh.rotation.z + knee.rotation.z) * 0.55 + 0.35 * lift;
    });
  });
};
