// Grey Whiskers: a catfish older than the harbour, who brings its own fog. What it asks of you is how much light you still
// hold: with 2 energy or more the bank lies low on the water and it stands clear; below that the fog closes over it, and
// its whiskers, two pale eyes and the bell on the rod in its back are what is left to aim at. It comes out of it to strike.

import type { Build, Finish, P3 } from "./kit.ts";
import { TAU, blink, bronze, clamp, dice, fade, gold, ink, ivory, max, mix, moon, ramp, sides, silver, times } from "./kit.ts";
import { fogBank } from "./fog.ts";

const { sin, cos, abs, sign, PI } = Math;

/** How its head stands: tipped down at you, and turned toward Pip. */
const PITCH = 0.3, YAW = -0.34;

export const catfish: Build = (kit) => {
  const { body, joint, three } = kit;
  kit.wide = 1.72;
  kit.tall = 1.17;
  kit.float = -0.19;
  kit.wades = true;
  kit.halos = 2;
  kit.rest = { health: 1, next0: 1, light: 3 };
  const slate: Finish = ["#103a5c", 0.1, 0.4, 0.06], pale: Finish = ["#92c8d6", 0.08, 0.42, 0.1], lip: Finish = ["#6fa6ba", 0.08, 0.34, 0.1], gum: Finish = ["#3a1a2c", 0.1, 0.5, 0.05];
  const hide = fade(slate, pale, 0, 1), web = fade(["#1d4152", 0.2, 0.4, 0.05], ["#6fa3ad", 0.16, 0.36, 0.12], 0, 1), hair = fade(["#6d91ab", 0.06, 0.6, 0.24], ["#f2f6f4", 0.1, 0.3, 0.42], 0, 1), iron: Finish = ["#8b93a0", 0.75, 0.32, 0.05], cane: Finish = ["#7a5a3a", 0.1, 0.45, 0.06];
  const roll = dice(17), mottle = (a: number, b: number) => 0.13 * sin(a * 3.1 + 1) * sin(b * 2.3) + 0.09 * sin(a * 9.7 + 2) * sin(b * 6.1 + a);

  // Its back comes out of the water behind the head, goes under, and its tail comes up again a long way off.
  const back = joint(body, 0, 0, 0), spine = new three.CatmullRomCurve3([[-20, -22, -24], [4, -8, -26], [26, -7, -28], [43, -23, -30], [52, -50, -30]].map(([x, y, z]) => new three.Vector3(x, y, z)));
  const girth = (t: number) => mix(12, 30, ramp(t, 0, 0.34)) * (1 - 0.7 * ramp(t, 0.3, 1));
  back.tube(hide, 30, 28, (t) => { const p = spine.getPoint(t); return [p.x, p.y, p.z]; }, (t, a) => girth(t) * (1 + 0.05 * max(0, cos(a)) ** 6), 0.86, (t, a) => 0.12 + 0.62 * ramp(-cos(a), -0.25, 0.75) + mottle(t * 9, a * 2));
  // The line down its side, and what has grown on it.
  const side = (t: number, a: number, lift: number): P3 => {
    const p = spine.getPoint(t), d = spine.getTangent(t), over = new three.Vector3(-d.y, d.x, 0).normalize(), front = d.clone().cross(over), r = girth(t) + lift;
    p.addScaledVector(over, r * cos(a)).addScaledVector(front, 0.86 * r * sin(a));
    return [p.x, p.y, p.z];
  };
  times(13, (i) => { const [x, y, z] = side(0.2 + i * 0.045, 1.42 + 0.06 * sin(i), 0); back.oval(pale, x, y, z, 1.5 - i * 0.05, 0.9, 0.7, -0.3 - i * 0.05); });
  times(11, (i) => { const [x, y, z] = side(0.2 + 0.26 * roll(), 0.35 + 0.75 * roll(), -0.5), s = 1.3 + 1.5 * roll(); back.vessel(i % 3 ? ivory : silver, x, y, z, [[s, -1], [s * 0.8, s * 0.7], [s * 0.45, s * 1.15], [s * 0.3, s * 0.8]], 8); });

  // The fin on its back: one hard spine, and what is left of the web behind it.
  const [fx, fy, fz] = side(0.3, 0.1, -3), sail = joint(back, fx, fy, fz);
  sail.skin(web, 24, 8, (u, v) => {
    const high = (24 - 15 * u) * (1 - 0.16 * abs(sin(u * PI * 5)) ** 0.6) * (1 - 0.24 * ramp(abs(u - 0.56), 0.05, 0));
    return [mix(-6, 22, u) + 7 * v * (1 - u * 0.4), v * high - 9 * u * u, 0.8 * sin(u * PI * 10) * v - 7 * u];
  }, false, (u, v) => 0.2 + 0.6 * v + 0.3 * sin(u * PI * 10));
  times(5, (i) => { const u = 0.12 + i * 0.19, h = (24 - 15 * u) * 0.96; sail.plume(lip, 0.8, [mix(-6, 22, u), -9 * u * u, -7 * u + 0.4, 1], [mix(-6, 22, u) + 3.5, h * 0.5 - 9 * u * u, -7 * u + 0.4, 0.7], [mix(-6, 22, u) + 7 * (1 - u * 0.4), h - 9 * u * u, -7 * u, 0.2]); });
  sail.plume(ivory, 0.9, [-7, -2, 0, 2.4], [-5, 12, 0, 1.8], [-1, 24, 0, 1], [3.5, 31, 0, 0]);
  times(4, (i) => sail.plume(ivory, 0.9, [-4.6 + i * 0.9, 8 + i * 4.6, 0, 1], [-2 + i, 8.6 + i * 4.6, 0, 0.6], [-0.6 + i, 6.8 + i * 4.6, 0, 0]));

  const tail = joint(body, 54, -44, -14), fan = joint(tail, 3, 24, 0);
  tail.tube(hide, 10, 16, (t) => [3 * t, 27 * t, 0], (t) => mix(7.4, 4.6, t), 0.7, (t, a) => 0.3 + 0.4 * cos(a) + mottle(t * 6, a));
  fan.skin(web, 30, 10, (u, v) => { const a = mix(-1.02, 1.3, u), r = (6 + 25 * v) * (1 - 0.1 * v * abs(sin(u * PI * 6)) ** 0.7); return [r * sin(a), r * cos(a) - 7, 1.4 * sin(u * PI * 12) * v]; }, false, (u, v) => 0.15 + 0.65 * v + 0.25 * sin(u * PI * 12));
  times(7, (i) => { const a = mix(-0.9, 1.18, i / 6); fan.plume(lip, 0.8, [5 * sin(a), 5 * cos(a) - 7, 0.4, 1.3], [18 * sin(a), 18 * cos(a) - 7, 0.6, 0.8], [29 * sin(a), 29 * cos(a) - 7, 0.4, 0.2]); });

  // A head as broad as a boat's bow and as flat, all mouth. `v` runs from its lip back to its neck, `u` over the top of it from one corner to the other.
  const head = joint(body, -17, -9, 14), broad = (v: number) => 38 * (1 - (1 - min1(v / 0.6)) ** 2.5) ** 0.42 * (1 - 0.14 * ramp(v, 0.7, 1)), away = (v: number) => 31 - 25 * v ** 2.2 - 34 * ramp(v, 0.55, 1);
  const seam = (v: number) => 1.5 - 9.5 * ramp(v, 0, 0.5), brow = (v: number) => 4 * (1 - (1 - v) ** 6) + 24 * v ** 0.85;
  head.skin(hide, 44, 26, (u, v) => {
    const a = PI * u, c = cos(a), s = sin(a), dent = 1 - 0.1 * (1 - abs(c)) ** 3 * ramp(v, 0.3, 0.7);
    return [-sign(c) * abs(c) ** 0.78 * broad(v), seam(v) + s ** 0.8 * brow(v) * dent, away(v)];
  }, false, (u, v) => 0.1 + 0.55 * ramp(abs(u - 0.5), 0.3, 0.5) + 0.2 * ramp(v, 0.22, 0) + mottle(u * 9, v * 8));
  const palate = (part: typeof head, up: number) => part.skin(gum, 20, 12, (u, v) => [mix(-1, 1, u) * broad(v * 0.8) * 0.96, seam(v * 0.8) + up * (0.7 + 3.6 * (1 - (2 * u - 1) ** 2) * ramp(v, 0, 0.4)), away(v * 0.8) - 0.8]);
  palate(head, 1);
  // The edge of its gill cover, and the folds before it.
  for (const s of sides) times(3, (i) => head.tube(i === 0 ? lip : hide.from, 16, 7, (t) => { const v = 0.985 - i * 0.075, a = PI * (0.03 + 0.3 * t), c = cos(a); return [s * c ** 0.78 * broad(v), seam(v) + sin(a) ** 0.8 * brow(v), away(v)]; }, (t) => (i === 0 ? 1.7 : 0.8) * sin(PI * (0.08 + 0.9 * t)) + 0.1));
  /** Along its lip from one corner to the other. */
  const along = (t: number, out = 1): P3 => { const v = abs(2 * t - 1) ** 1.25 * 0.62; return [sign(t - 0.5) * broad(v) * out, seam(v), away(v) * out + (1 - out) * 6]; };
  head.tube(lip, 44, 9, (t) => { const [x, y, z] = along(t); return [x, y + 1, z]; }, (t) => 2.5 - 0.9 * abs(2 * t - 1) ** 3, 1, undefined);

  const jaw = joint(head, 0, -6, -4);
  const deep = (v: number) => 5 + 13 * (1 - (1 - v) ** 2) ** 0.7;
  jaw.skin(hide, 40, 18, (u, v) => {
    const c = cos(PI * u), s = sin(PI * u);
    return [-sign(c) * abs(c) ** 0.8 * broad(v) * 0.985, seam(v) + 6 - s ** 0.75 * deep(v), away(v) + 4 + 1.5 * (1 - v)];
  }, false, (u, v) => 0.62 + 0.36 * sin(PI * u) - 0.2 * v + mottle(u * 7, v * 6));
  jaw.skin(gum, 20, 12, (u, v) => { const k = 2 * u - 1; return [k * broad(v * 0.8) * 0.95, seam(v * 0.8) + 5.4 - 5.5 * (1 - k * k) * ramp(v, 0, 0.35), away(v * 0.8) + 3.6]; });
  jaw.oval(["#8a4657", 0.1, 0.4, 0.07], 0, 2.6, 16, 15, 3, 14);
  jaw.tube(lip, 44, 9, (t) => { const [x, y, z] = along(t); return [x * 0.985, y + 4.6, z + 5]; }, (t) => 2.9 - 1.2 * abs(2 * t - 1) ** 3, 1, undefined);
  times(22, (i) => { const [x, y, z] = along(0.1 + (i / 21) * 0.8, 0.94); jaw.plume(ivory, 0.8, [x, y + 5, z + 3.6, 0.95], [x, y + 8.4, z + 3.2, 0]); });

  // Small eyes, wide apart, each on its own mound, under lids too heavy for them.
  const eyes = sides.map((s) => {
    const socket = joint(head, s * 21, 12, 21);
    socket.rotation.set(-0.12, s * 0.3, 0);
    socket.oval(hide, 0, -2.5, -5.5, 12.6, 11, 11);
    socket.oval(ink, 0, 0, 1.4, 8.6, 6.8, 4.6);
    const eye = joint(socket, 0, 0, 3.8), pupil = joint(eye, 0, 0, 2.4);
    eye.oval(moon, 0, 0, 0, 7, 5.5, 2.5);
    pupil.oval(ink, 0, 0, 0.1, 1.8, 3.6, 0.8);
    pupil.oval(ivory, -1.5, 1.8, 0.5, 0.8);
    const lid = (up: number) => { const l = joint(socket, 0, 0, 1.6); l.skin(up === 1 ? hide : lip, 18, 6, (u, v) => { const a = (u - 0.5) * PI * 1.06, t = v * PI * 0.5; return [9.2 * sin(a) * sin(t), up * 7.5 * cos(t), 7.2 * cos(a) * sin(t)]; }, false, (_, v) => 0.12 + 0.5 * v ** 3); return l; };
    return { s, socket, eye, pupil, upper: lid(1), under: lid(-1) };
  });
  for (const s of sides) head.oval(ink, s * 7.4, 8.2, 29, 1.7, 1.1, 1.2, s * 0.3);
  // Old marks: a propeller's across the brow, and the folds of its cheeks.
  head.crack(pale, 1.1, [-1, 23, 9], [3, 19.5, 16], [4.5, 16, 21.4], [8.5, 13, 25]);
  head.crack(pale, 0.9, [4.6, 24.4, 6], [8, 21, 13], [10, 18, 18]);

  /** A whisker in lengths, each a joint of the one before: `ways` its knots from the root. */
  const whisker = (from: typeof head, at: P3, ways: readonly P3[], thick: number, lengths: number) => {
    const way = new three.CatmullRomCurve3(ways.map(([x, y, z]) => new three.Vector3(x, y, z))), parts: (typeof head)[] = [];
    times(lengths, (k) => {
      const a = k / lengths, o = way.getPoint(a), p = k === 0 ? new three.Vector3() : way.getPoint((k - 1) / lengths);
      const part = k === 0 ? joint(from, at[0] + o.x, at[1] + o.y, at[2] + o.z) : joint(parts[k - 1]!, o.x - p.x, o.y - p.y, o.z - p.z);
      part.tube(hair, 11, 8, (t) => { const q = way.getPoint(min1(a + (t * 1.02) / lengths)); return [q.x - o.x, q.y - o.y, q.z - o.z]; }, (t) => { const u = a + t / lengths; return thick * (1 - 0.8 * u) * (1 + 0.06 * sin(u * 60)) + (u > 0.985 ? -0.2 : 0.16); }, 1, (t) => ramp(a + t / lengths, thick > 3 ? 0.3 : 0, thick > 3 ? 0.62 : 0.5));
      parts.push(part);
    });
    return parts;
  };
  // The two long ones hang square to us, well before the rest of it, so that no fog comes over them.
  const long = sides.map((s) => {
    const root = joint(head, s * 32, -6, 17);
    root.quaternion.setFromEuler(new three.Euler(0.03, -0.12, 0)).multiply(new three.Quaternion().setFromEuler(new three.Euler(PITCH, YAW, 0))).invert();
    // Each grows out of a knob at the corner of its mouth.
    if (s === -1) root.oval(lip, -4.4, -2.2, 34, 6, 5, 7); else root.oval(lip, 2.4, -2.6, 15, 6, 5, 7);
    return whisker(root, [0, 0, 0], s === -1
      ? [[6, 2, -8], [-5, -4, 24], [-19, -7, 56], [-31, 3, 62], [-37, 20, 62], [-33, 37, 62], [-23, 43, 62], [-17, 36, 62]]
      : [[-8, -1, 0], [2, -4, 10], [17, -9, 27], [34, 0, 38], [42, 19, 38], [39, 36, 38], [29, 42, 38], [23, 35, 38]], 3.2, 4);
  });
  const chin = sides.map((s) => whisker(jaw, [s * 19, -1.5, 25], [[0, 0, 0], [s * 2, -4.4, 6], [s * 8, -5.4, 9], [s * 14, -1.4, 10], [s * 16, 5, 10]], 1.9, 2));
  const nose = sides.map((s) => whisker(head, [s * 7.6, 8.6, 28], [[0, 0, 0], [s * 0.6, 2.6, 5], [s * 2, 2.4, 9], [s * 3.6, -2, 11], [s * 3.4, -8, 11.4]], 1.3, 1));

  // Two hooks it took and kept; and of the last who fished for it, the rod, broken off in its back, with the bell on its tip
  // that rings when there is a bite.
  for (const [x, y, z, size, turn] of [[-20, -0.4, 25.5, 2.6, 0.5], [13, -1.2, 32, 2.2, -0.3]] as const)
    jaw.tube(iron, 18, 6, (t) => { const a = -PI * 0.65 + min1(t / 0.7) * PI * 0.875 + turn, up = max(0, t - 0.7) * size * 5; return [x + size * cos(a) - up * sin(turn), y + size * sin(a) + up * cos(turn), z]; }, () => 0.62 + size * 0.06);
  const rod = joint(back, fx - 9, fy - 4, fz + 9), tip = joint(rod, -19, 30, 6), bell = joint(tip, -13.5, 1.5, 1);
  rod.tube(cane, 16, 8, (t) => [-19 * t ** 1.15, 30 * t, 6 * t], (t) => mix(1.9, 1.15, t) + 0.3 * max(0, sin(t * PI * 9)) ** 8);
  times(3, (i) => { const t = 0.3 + i * 0.3; rod.ring(bronze, -19 * t ** 1.15 - 0.6, 30 * t, 6 * t + 1.4, 1.7 - i * 0.2, 0.4); });
  tip.tube(cane, 14, 7, (t) => [-13.5 * t, 10 * t - 8.5 * t * t, t], (t) => mix(1.15, 0.5, t));
  bell.ring(gold, 0, -1.4, 0, 1.6, 0.5);
  bell.vessel(gold, 0, -12.6, 0, [[0, 0.8], [7.4, 0], [7.8, 0.5], [6.6, 2], [5.1, 4], [4.4, 7.2], [3.2, 9.3], [0, 10]], 26);
  bell.ring(bronze, 0, -10.8, 0, 6.5, 0.4, true);
  const clapper = joint(bell, 0, -11, 0);
  clapper.oval(moon, 0, -2.6, 0, 1.9);

  // Its side fins row, each with a barb along its front.
  const fins = sides.map((s) => {
    const fin = joint(body, s === -1 ? -40 : 14, -29, s === -1 ? 20 : 34);
    fin.skin(web, 14, 8, (u, v) => { const a = mix(0.1, 1.5, u), r = (4 + 21 * v) * (1 - 0.12 * v * abs(sin(u * PI * 4))); return [s * r * sin(a), r * cos(a) * 0.94, 3 * v + 0.9 * sin(u * PI * 8) * v]; }, false, (u, v) => 0.2 + 0.55 * v + 0.25 * sin(u * PI * 8));
    fin.plume(ivory, 0.9, [0, -2, 0, 2.7], [s * 1.6, 9, 1, 2.1], [s * 2.6, 19, 2.6, 1.2], [s * 6, 29, 3.4, 0]);
    times(5, (i) => fin.plume(ivory, 0.9, [s * (1.2 + i * 0.3), 6 + i * 3.7, 1.4, 1.2], [s * (-1.4 + i * 0.4), 5.6 + i * 3.7, 1.8, 0.7], [s * (-2.8 + i * 0.5), 3.8 + i * 3.7, 2, 0]));
    return { fin, s };
  });

  const fog = fogBank(kit, [eyes[0]!.eye, eyes[1]!.eye, bell]);

  kit.moves(({ time, wind, strike, blow, hit, move, tell }) => {
    const fallen = tell("fallen"), at = (n: number, k: number) => (move === n ? k : 0), light = tell("light");
    const lash = at(0, strike), over = at(1, strike), rear = at(1, wind), stir = at(2, strike), barb = at(3, strike), cock = at(3, wind);
    const slow = sin(time * 0.8), dim = 1 - clamp((light - 1) / 0.8);
    const gape = 0.05 + 0.035 * slow + 0.62 * over + 0.3 * rear + 0.1 * lash + 0.34 * hit + 0.12 * fallen;
    head.rotation.set(PITCH - 0.024 * slow - 0.2 * rear - 0.12 * over + 0.12 * stir - 0.12 * hit, YAW + 0.03 * sin(time * 0.5) - 0.14 * strike, 0.02 * sin(time * 0.6));
    jaw.rotation.x = gape;
    back.rotation.x = 0.02 * sin(time * 0.8 - 1);
    sail.rotation.z = -0.1 + 0.04 * sin(time * 0.7) - 0.24 * (wind + strike) + 0.35 * hit + 0.5 * fallen;
    tail.rotation.set(0.24 * sin(time * 1.1), 0.5 * sin(time * 1.1 - 0.6), 0.06 * slow - 0.5 * stir * sin(time * 16) - 0.3 * rear + 0.35 * over);
    fan.rotation.y = 0.35 * sin(time * 1.1 - 1.3);
    // In the fog it opens its eyes: it sees you well enough.
    const open = clamp(0.78 + 0.16 * dim + 0.3 * (wind + strike) - 1.2 * blink(time * 0.7, 1) - 0.9 * hit - fallen);
    eyes.forEach(({ s, eye, pupil, upper, under }) => {
      upper.rotation.x = mix(0.95, -0.42, open);
      under.rotation.x = -mix(0.35, -0.5, open);
      eye.scale.y = 0.35 + 0.65 * open;
      pupil.position.set(-1.6 + 0.9 * sin(time * 0.37) * (1 - strike), 0.2 - 0.6 * (1 - open), 2.4);
      pupil.scale.x = 1 + 0.55 * dim - 0.5 * strike;
      upper.rotation.z = s * (0.3 * max(wind, strike) + 0.1 * dim - 0.07);
    });
    long.forEach((parts, i) => {
      // Each blow of its first move is one whisker's, by turns.
      const mine = blow % 2 === i ? 1 : 0.12, whip = lash * mine, s = i === 0 ? -1 : 1, held = at(0, wind);
      parts.forEach((part, k) => {
        const run = time * 1.05 + i * 2.2 - k * 0.85;
        part.rotation.set(0.1 * sin(run * 0.8), 0, (k === 0 ? 0.05 : 0.11) * sin(run) - s * held * (0.2 + 0.1 * k) + (i === 0 ? 1 : 1.35) * whip * [0.3, 0.42, 0.42, 0.3][k]! * (i === 0 ? 1 : 1) + 0.12 * hit * s - 0.25 * fallen * -s);
        part.scale.x = 1 + 0.12 * whip;
      });
    });
    chin.forEach((parts, i) => parts.forEach((part, k) => { part.rotation.set(-gape * (k === 0 ? 0.6 : 0) + 0.1 * strike, 0, (0.06 + 0.07 * k) * sin(time * 1.2 + i * 1.4 - k) + 0.12 * hit); }));
    nose.forEach((parts, i) => parts.forEach((part, k) => { part.rotation.z = 0.08 * sin(time * 1.4 + i * 1.9 - k) + 0.14 * strike; }));
    const ring = sin(time * 1.6) * 0.1 + 0.5 * (strike + hit) * sin(time * 13);
    rod.rotation.z = 0.03 * sin(time * 0.7 - 0.5) - 0.12 * wind + 0.2 * strike - 0.14 * hit;
    tip.rotation.z = 0.05 * sin(time * 1.6 + 0.8) + 0.24 * strike - 0.2 * wind;
    bell.rotation.z = ring - rod.rotation.z - tip.rotation.z;
    clapper.rotation.z = 1.5 * ring + 0.12 * sin(time * 1.6 - 0.9);
    fins.forEach(({ fin, s }) => { const mine = s === -1 ? 1 : 0.15; fin.rotation.set(0.12 * sin(time * 1.3 + s) - 0.3 * cock * mine, 0, s * (0.12 * sin(time * 1.3 + s + 0.6) - 0.35) - 0.55 * cock * mine + 1.05 * barb * mine); fin.position.y = -29 + (10 * barb + 12 * cock) * mine - 4 * fallen; });

    // It comes up in the clear, and the fog closes in after it.
    fog.set({ time, light, burst: max(0.55 * wind, strike), hit, torn: max(0.9 * fallen, ramp(tell("under"), 0, 0.3)) });
  });
  kit.stance = ({ time, wind, strike, hit, move, tell }) => {
    const over = move === 1 ? strike : 0, rear = move === 1 ? wind : 0, stir = move === 2 ? max(wind * 0.6, strike) : 0, barb = move === 3 ? strike : 0;
    body.rotation.set(0.03 + 0.02 * sin(time * 0.8) - 0.12 * rear, -0.12 + 0.02 * sin(time * 0.45), 0.02 * sin(time * 0.7) - 0.16 * rear + 0.3 * over - 0.05 * hit);
    body.position.set(6 * wind - 13 * strike - 6 * over - 5 * barb + 4 * hit, 1.6 * sin(time * 0.8) + 12 * rear + 3 * over - 9 * stir - 4 * tell("fallen"), 0);
  };
};

const min1 = (x: number): number => Math.min(1, max(0, x));
