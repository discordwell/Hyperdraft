// The Abbot: a sea turtle older than the church. His shell has been mended with gold, and candles have burned down on it for
// longer than anyone sang here. While he waits for a blow they are alight and his head is out; once you have struck he draws
// it in, and they stay dark until you have done something else.

import type { Build, Finish, P3, Part } from "./kit.ts";
import { TAU, blink, bronze, clamp, fade, gold, ink, ivory, lit, max, mix, ramp, sides, times } from "./kit.ts";

const { sin, cos, abs, hypot, PI } = Math;
/** The lamps of the kit: the candles on his back, the gold their light lies on, and the stone in his crook. */
const CANDLES = 2, SEAMS = 3, STONE = 4;

/** Half of him, from his middle: he looks along -x. */
const LONG = 47, HIGH = 41, DEEP = 37;
/** A point of the shell: `a` round it from the head, `e` 0 at its edge and 1 at its top, `out` over its face. */
const dome = (a: number, e: number, out = 0): P3 => { const k = cos((e * PI) / 2) ** 0.86, r = 1 + out / 40; return [-LONG * k * cos(a) * r, HIGH * sin((e * PI) / 2) * r, DEEP * k * sin(a) * r]; };
/** The middles of its plates: five along the ridge, four down each side, eleven small ones round each edge. */
const PLATES: readonly P3[] = [
  ...[-0.86, -0.46, 0, 0.46, 0.86].map((x): P3 => [x * LONG, HIGH * (1 - x * x) ** 0.5, 0]),
  ...sides.flatMap((s) => [0.5, 1.14, 1.86, 2.6].map((a) => dome(s * a, 0.4))),
  ...sides.flatMap((s) => Array.from({ length: 11 }, (_, i) => dome(s * (0.14 + (i / 10) * 2.86), 0.02))),
];

export const abbot: Build = (kit) => {
  const { body, joint, lamps } = kit;
  kit.wide = 1.36;
  kit.rest = { health: 1, next0: 1, withdraws: 1 };
  kit.halos = 6;
  const hide = fade(["#3f7274", 0.12, 0.5, 0.05], ["#cfe8d2", 0.08, 0.46, 0.14], 0, 1), under: Finish = ["#e6dcc0", 0.06, 0.5, 0.12], wax: Finish = ["#fff0cf", 0.04, 0.4, 0.2], weed = fade(["#2c5a55", 0.1, 0.5, 0.04], ["#a9d8b4", 0.08, 0.4, 0.16], 0, 1);
  const pale: Finish = ["#ffdc9a", 0.64, 0.28, 0.16], shell = joint(body, 8, -22, 0);

  // ---- The shell ----
  const ball = (x: number, y: number, z: number) => new kit.three.SphereGeometry(1, 9, 7).scale(x, y, z);
  const seam = (x: number, y: number, z: number): readonly [edge: number, ring: number] => {
    let one = Infinity, two = Infinity;
    for (const [p, q, r] of PLATES) { const d = hypot(x - p, y - q, z - r); if (d < one) [one, two] = [d, one]; else if (d < two) two = d; }
    return [two - one, one];
  };
  shell.skin(fade(lit(["#ffdc9a", 0.6, 0.26, 0.6], SEAMS), ["#2c6796", 0.34, 0.26, 0.1, SEAMS], 0, 1), 112, 28, (u, v) => {
    const a = u * TAU, e = 1 - v, [x, y, z] = dome(a, e), [edge, ring] = seam(x, y, z), up = ramp(edge, 0, 7);
    return dome(a, e, 2.3 * up + 0.4 * sin(ring * 0.8) * up);
  }, true, (u, v) => { const [x, y, z] = dome(u * TAU, 1 - v), [edge, ring] = seam(x, y, z); return ramp(edge, 0.9, 3.2) * (0.86 + 0.14 * sin(ring * 0.8)); });
  // Its skirt, a plate for every small one over it, and under that his own pale belly.
  shell.skin(fade(["#1b3f66", 0.3, 0.34, 0.06], ["#3f86b4", 0.3, 0.28, 0.12], 0, 1), 88, 5, (u, v) => { const a = u * TAU, [x, , z] = dome(a, 0), k = 1 + 0.16 * v + 0.02 * v * abs(sin(a * 11)); return [x * k, 1 - 6.4 * v - 1.6 * v * abs(sin(a * 11)), z * k]; }, true, (u, v) => 0.25 + 0.75 * abs(sin(u * TAU * 11)) ** 0.5 * v);
  shell.tube(pale, 88, 6, (t) => { const a = -t * TAU, [x, , z] = dome(a, 0); return [x * 1.17, -5.6 - 1.6 * abs(sin(a * 11)), z * 1.17]; }, () => 1.15);
  shell.vessel(fade(under, ["#7f8f8a", 0.08, 0.55, 0.05], -5, -19), 0, 0, 0, [[0, -19], [22, -18], [35, -13], [39, -6], [36, -2]], 36);
  // Barnacles, each a little crater.
  for (const [a, e, size] of [[0.9, 0.12, 3.4], [1.04, 0.2, 2.6], [2.2, 0.1, 3.7], [2.36, 0.2, 2.8], [2.5, 0.08, 2.1], [1.5, 0.04, 2.3]] as const) {
    const [x, y, z] = dome(a, e), [i, j, k] = dome(a, e, 40), h = 1.3 / hypot(i - x, j - y, k - z), up = (t: number) => 2.2 + size * (t < 0.7 ? t * 1.5 : 1.05 - (t - 0.7) * 3);
    shell.tube(fade(["#c3cdd6", 0.05, 0.6, 0.12], ink, 0, 1), 8, 9, (t) => [x + (i - x) * h * up(t), y + (j - y) * h * up(t), z + (k - z) * h * up(t)], (t) => size * (t < 0.7 ? 1.15 - 0.75 * t : max(0.02, 0.6 - (t - 0.7) * 2)), 1, (t, c) => (t > 0.72 ? 1 : 0.16 * abs(sin(c * 4))));
  }

  // ---- The candles: they stand in what the ones before them left ----
  const candle = [[0.12, 0.9, 15, 3.2], [2.9, 0.84, 20, 3.5], [1.5, 0.78, 11, 3.3], [0.75, 0.68, 8.4, 2.7], [2.45, 0.63, 13, 3], [-1.4, 0.76, 17, 3], [3.05, 0.58, 7.4, 2.6]] as const;
  const flames = candle.map(([a, e, tall, wide], i) => {
    const [x, y, z] = dome(a, e, 1.6);
    shell.vessel(wax, x, y, z, [[wide * 2, -2], [wide * 1.9, 0.4], [wide * 1.2, 1.6], [wide, 3], [wide * 0.94, tall - 1.4], [wide * 0.7, tall], [0, tall - 0.9]], 14);
    // What ran over the edge, down the plates.
    times(4, (k) => {
      const b = a + (k - 1.5) * 0.3 + 0.2 * sin(i * 3 + k), long = 0.1 + 0.055 * ((i * 3 + k * 5) % 4);
      if (z > -4 || k % 2 === 0) shell.tube(wax, 6, 6, (t) => dome(mix(a, b, 0.4 + 0.6 * t), e - 0.05 - long * t, 2.4), (t) => 1.55 - 0.5 * sin(t * PI) - 1.5 * ramp(t, 0.86, 1), 1);
    });
    times(2, (k) => { const b = i * 1.7 + k * 2.2, q = wide * 0.98; shell.tube(wax, 4, 5, (t) => [x + q * sin(b), y + tall - 0.8 - (3.4 + k * 2.4) * t, z + q * cos(b)], (t) => 0.7 + 0.4 * t - 0.9 * ramp(t, 0.8, 1), 1); });
    shell.tube(ink, 2, 4, (t) => [x + 0.3 * t, y + tall - 1.4 + 3.4 * t, z], () => 0.4, 1);
    const flame = joint(shell, x, y + tall + 0.8, z), k = wide / 3;
    flame.tube(["#ffd07a", 0.03, 0.3, 2.3, CANDLES], 10, 8, (t) => [0.3 * k * sin(t * 6), 10.4 * k * t, 0], (t) => 2.2 * k * sin(PI * t ** 0.62) ** 0.9 + 0.02, 1);
    return flame;
  });
  const wisps = [0, 1, 4].map((i) => {
    const wisp = kit.reach(shell, flames[i]!.position.x, flames[i]!.position.y + 1, flames[i]!.position.z);
    wisp.tube(["#8296c4", 0, 0.9, 0.16], 24, 5, (t) => [2.2 * sin(t * 8 + i) * t, 14 * t, 1.6 * cos(t * 7) * t], (t) => 0.7 * sin(PI * clamp(0.08 + t * 0.92)) ** 0.6);
    return wisp;
  });

  // ---- The neck, and the head that goes in and out on it ----
  const neck = joint(body, -34, -21, 3), head = joint(body, -66, 8, 6);
  neck.tube(hide, 34, 16, (t) => [t, 0, 0], (t, a) => mix(13, 9, t) * (1 + 0.075 * abs(sin(t * PI * 8)) + 0.04 * cos(a * 5)), 1, (t, a) => 0.2 + 0.55 * abs(sin(t * PI * 8)) - 0.3 * cos(a));
  // Ringed about with cloth where it leaves the shell, and beads hung round that.
  const collar = joint(body, -37, -22, 2), beads = joint(collar, -4, -3, 12);
  collar.skin(fade(["#4a1236", 0.18, 0.46, 0.04], ["#b23a58", 0.2, 0.36, 0.12], 0, 1), 60, 5, (u, v) => { const a = u * TAU, r = mix(13, 19, v) * (1 + 0.05 * v * sin(a * 12)); return [2 - 7 * v, r * 1.02 * cos(a), r * 1.1 * sin(a)]; }, true, (u, v) => 0.65 + 0.4 * sin(u * TAU * 12) * v);
  collar.tube(gold, 60, 5, (t) => { const a = t * TAU, r = 19.2 * (1 + 0.05 * sin(a * 12)); return [-5.2, r * 1.02 * cos(a), r * 1.1 * sin(a)]; }, () => 0.9);
  const string = (t: number): P3 => { const a = PI * t; return [-13 * cos(a) + 1, -21 * sin(a) ** 0.8, 3.4 * sin(a)]; };
  times(15, (i) => { const size = i % 5 === 2 ? 2.5 : 1.95; beads.shape(ball(size, size, size).translate(...string((i + 0.5) / 15)), i % 5 === 2 ? gold : ["#eef2ff", 0.3, 0.16, 0.2]); });
  beads.star(1, -27.5, 3.6, 7.4, gold);
  beads.oval(kit.light, 1, -27.5, 5.6, 1.7);

  // A skull like a worn stone with a hook to its beak, lids that have seen it all, and weed for a beard.
  head.oval(hide.to, 2, 0, 0, 13, 11.4, 11);
  head.oval(hide.to, -8, -1.6, 0, 9, 8.4, 8.6);
  for (const side of sides) {
    head.oval(hide.from, 6, -1, side * 8.6, 6, 6.6, 3);
    times(5, (i) => head.shape(ball(2.7, 1.9, 1.6).rotateZ(0.2).translate(1 + (i % 3) * 5.4, 6.6 - i * 2.4, side * (9.4 - abs(i - 2) * 0.5)), hide.from));
    // Creases at the corner of the eye.
    times(3, (i) => head.plume(hide.from, 0.6, [-1.4, 2 - i * 1.8, side * 9.8, 0.3], [3, 2.6 - i * 2.6, side * 10.6, 0.7], [7.4, 2 - i * 3.6, side * 10, 0.1]));
  }
  const beak = joint(head, -12, -2, 0), jaw = joint(head, -4, -6.4, 0), horn = fade(["#6d6a58", 0.1, 0.4, 0.06], ["#f0dfb0", 0.1, 0.36, 0.16], -8, 4);
  beak.plume(horn, 1.5, [6, 3.6, 0, 6], [-1, 2.8, 0, 5], [-6.6, -0.6, 0, 3], [-8.2, -6.4, 0, 0.5]);
  for (const side of sides) beak.oval(ink, -4.4, 2.4, side * 3.4, 1, 0.7, 0.8);
  jaw.plume(under, 1.4, [4, 0, 0, 5.6], [-6, -1, 0, 4.6], [-12, -0.4, 0, 1.6]);
  const beard = [0, 1, 2].map((k) => {
    const lock = joint(jaw, -4 + k * 3.6, -3, 0);
    times(3, (i) => { const z = (i - 1) * 4.6, long = 20 - 4 * abs(i - 1) - k * 3.4; lock.tube(weed, 9, 6, (t) => [-1.8 * sin(t * 5.2), 1 - (long + 1) * t, z * (1 + 0.2 * sin(t * PI) - 0.3 * t)], (t) => 2.4 * (1 - t) ** 0.6 + 0.05, 0.6, (t, c) => 0.3 * t + (i % 2 ? 0.5 : 0.1) + 0.2 * cos(c)); });
    return lock;
  });
  const eyes = sides.map((side) => {
    head.oval(ink, -5.4, 2.6, side * 7.4, 4.6, 4.2, 2.8);
    const eye = joint(head, -5.6, 2.6, side * 9);
    eye.oval(kit.light, 0, 0, side * 0.3, 3.7, 3.4, 1.5);
    eye.oval(ink, -0.9, -0.4, side * 1.5, 1.2, 2.4, 0.5);
    eye.oval(ivory, -1.8, 1, side * 1.9, 0.6);
    const lid = joint(head, -5.4, 2.8, side * 8.4);
    lid.shape(new kit.three.SphereGeometry(1, 18, 7, 0, TAU, 0, PI / 2).scale(5, 4.8, 3.2), hide.from);
    lid.plume(weed.to, 0.7, [-5, 1.6, side * 1.4, 0.3], [-1, 5, side * 2.4, 1.3], [5, 4.6, side * 2, 1.1], [9, 1, side * 1.4, 0.1]);
    return { eye, lid };
  });
  // His mitre: one band of silk with a point before and behind, and two ribbons down his neck.
  const mitre = joint(head, 4, 8.6, 0), silk = fade(["#ffc56a", 0.6, 0.28, 0.24], ["#f2f4ff", 0.08, 0.4, 0.2], 0, 1);
  const peak = (a: number) => 11 + 16 * abs(cos(a)) ** 1.7;
  const cap = (u: number, v: number): P3 => { const a = u * TAU, h = peak(a), y = h * v, r = 9.6 + 2 * sin(PI * v * 0.8) - 3.4 * max(0, v - 0.45); return [-r * cos(a) * (1 - 0.36 * v), y, r * 1.04 * sin(a)]; };
  mitre.skin(silk, 72, 14, (u, v) => cap(u, 1 - v), true, (u, v) => { const a = u * TAU, h = peak(a), y = h * (1 - v), pale = min1(ramp(y, 3.4, 4), ramp(h - y, 1.2, 1.8)); return pale * max(ramp(abs(sin(a)), 0.18, 0.24), 0); });
  mitre.tube(gold, 72, 5, (t) => cap(-t, 1), () => 0.75);
  mitre.tube(gold, 48, 5, (t) => cap(-t, 0), () => 1.1);
  for (const front of sides) mitre.oval(front < 0 ? ["#d9486a", 0.2, 0.16, 0.5] : gold, front * 10.2, 11, 0, 1, 2.2, 2.2);
  mitre.star(-9.6, 18, 0, 3.4, gold);
  const ribbons = joint(mitre, 8, 1, 0);
  for (const side of sides) { ribbons.plume(silk.to, 0.3, [0, 0, side * 4, 2], [5, -7, side * 5, 2.4], [6, -17, side * 6, 2.7]); ribbons.oval(gold, 6.1, -17.4, side * 6, 2.9, 1, 1.2); }

  // ---- Four flippers for oars, and the crook he leans on ----
  const paddle = (part: Part, reach: number, wide: number, side: number) => {
    part.skin(hide, 18, 20, (u, v) => {
      const a = u * TAU, w = wide * mix(0.7, 1, ramp(v, 0.05, 0.6)) * (1 - ramp(v, 0.62, 1.2)) ** 0.8 * (v > 0.995 ? 0 : 1), across = w * cos(a);
      return [-9 * sin(v * 2.1) + 11 * v * v + across, -reach * v - 0.22 * across * v, side * (7 * sin(v * PI) + 4 * v) + mix(6.4, 1.8, ramp(v, 0, 0.7)) * sin(a)];
    }, true, (u, v) => 0.4 + 0.3 * sin(v * 30) * sin(u * TAU * 4 + v * 5) + 0.3 * ramp(abs(cos(u * TAU)), 0.86, 1) + 0.16 * v);
  };
  const near = joint(body, -24, -26, 27), far = joint(body, -26, -26, -22), rear = joint(body, 38, -28, 23), last = joint(body, 38, -28, -20);
  paddle(near, 27, 12, 1); paddle(far, 26, 10, -1); paddle(rear, 23, 9, 1); paddle(last, 22, 8, -1);
  const staff = joint(body, -90, -50, 12), hand = joint(body, 0, 0, 0);
  staff.plume(gold, 1, [0, 0, 0, 1.3], [0, 40, 0, 1.4], [0, 74, 0, 1.4]);
  for (const y of [26, 52, 72]) staff.vessel(bronze, 0, y, 0, [[1.4, -2.4], [2.6, -1], [2.6, 1], [1.4, 2.4]], 12);
  const crook = (t: number): P3 => { const a = PI - t * TAU * 1.36, r = mix(11.4, 1.6, t ** 0.72); return [11 + r * cos(a) - 11 * (1 - t) ** 6 * 0.03, 84 + r * sin(a), 0]; };
  staff.plume(gold, 1, [0, 74, 0, 1.4], [-0.6, 79, 0, 1.5], [-0.4, 84, 0, 1.6]);
  staff.tube(fade(bronze, gold, 0, 1), 56, 9, crook, (t) => mix(1.9, 1, t) * (1 + 0.12 * abs(sin(t * PI * 16))), 1, (t) => abs(sin(t * PI * 16)));
  times(6, (i) => { const [x, y] = crook(0.06 + i * 0.11), k = hypot(x - 11, y - 84); staff.plume(gold, 0.7, [x, y, 0, 1.3], [11 + (x - 11) * (1 + 5 / k), 84 + (y - 84) * (1 + 5 / k), 0, 0.2]); });
  staff.oval(["#ffe2a0", 0.05, 0.16, 1.5, STONE], 11, 84, 0, 3.4);
  hand.skin(hide, 14, 14, (u, v) => { const a = u * TAU, w = mix(8, 4.4, ramp(v, 0, 0.55)) + 3.4 * ramp(v, 0.6, 0.86) - 7.4 * ramp(v, 0.9, 1); return [v, -5 * sin(v * PI) + w * cos(a), 3.6 * (1 - 0.3 * v) * sin(a) + 2 * v]; }, true, (u, v) => 0.5 + 0.3 * sin(v * 26) * sin(u * TAU * 3));

  const from = new kit.three.Vector3(), to = new kit.three.Vector3(), along = new kit.three.Vector3(), X = new kit.three.Vector3(1, 0, 0);
  const lay = (part: Part, long?: number) => { along.subVectors(to, from); const d = long ?? along.length(); part.position.copy(from); part.quaternion.setFromUnitVectors(X, along.normalize()); part.scale.set(d, 1, 1); };
  let ember = 1;
  kit.moves((now) => {
    const { time, wind, strike, hit, move, blow, tell } = now, gone = tell("fallen"), acts = max(wind, strike);
    const crozier = move === 0, rosary = move === 1, kneel = move === 2, penance = move === 3;
    // In: the head under the shell's edge, the shell down on the water, every candle out.
    const inside = clamp(tell("drawn") * (1 - acts) + 0.85 * gone), sigh = sin(time * 0.62), low = clamp(inside * 0.8 + (kneel ? 0.9 * acts : 0));
    const heave = 1.4 * sigh * (1 - inside) - 9.4 * low - 9 * inside, lean = crozier ? 0.1 * wind - 0.13 * strike : penance ? 0.09 * wind : 0;
    shell.position.set(8 - 4 * strike + 3 * hit, -22 + heave, 0);
    shell.rotation.z = lean + 0.012 * sin(time * 0.62 + 1) + 0.05 * hit;
    shell.scale.setScalar(1 + 0.008 * sigh);

    // The head, on a neck that is long when he wants it.
    const out = 1 - inside, reach = crozier ? 5 * strike : rosary ? 9 * strike * cos(blow * PI) ** 2 : penance ? -7 * wind + 11 * strike : 0;
    head.position.set(mix(-41, -58, out) - reach + 5 * hit, mix(-17, 11, out) + heave * 0.6 + 1.6 * sin(time * 0.62 - 0.5) * out + (penance ? 9 * wind - 7 * strike : 0) - (kneel ? 15 * acts : 0) - 3 * strike, 6);
    head.rotation.set(0, mix(0.34, 0.5, inside) + 0.05 * sin(time * 0.4) * out, 0.05 * sin(time * 0.62 - 0.8) + (kneel ? 0.4 * acts : 0) - (penance ? 0.4 * wind - 0.16 * strike : 0) - 0.12 * wind + 0.14 * strike - 0.2 * hit + 0.1 * inside);
    from.set(-31, -21 + heave * 0.8, 3);
    to.copy(head.position).add(BACK);
    lay(neck);
    collar.position.set(mix(-36, -41, out) + shell.position.x - 8, mix(-20, -13, out) + heave * 0.9, 3);
    collar.rotation.z = mix(-0.8, -0.1, inside) + lean;
    const gape = clamp((penance || rosary ? 0.9 : 0.4) * strike + 0.3 * hit + 0.05 * (1 + sigh) * out);
    jaw.rotation.z = 0.5 * gape;
    beak.rotation.z = -0.1 * gape;
    beard.forEach((lock, k) => { lock.rotation.z = 0.08 * sin(time * 0.9 - k * 0.6) - 0.5 * strike + 0.34 * wind + 0.4 * hit; lock.scale.y = mix(0.5, 1, out); });
    // His lids are never more than half up, but for a blow, and out of the dark of the shell one light looks at you.
    const open = (1 - 0.94 * blink(time * 0.8, 5)) * (1 - 0.9 * clamp(hit * 1.4)) * (1 - gone);
    for (const { eye, lid } of eyes) { eye.scale.y = max(0.05, open); lid.scale.y = mix(1.25, 0.72 - 0.5 * max(strike, 0.5 * inside), open); lid.position.y = 2.8 + 1.5 * strike - 3.2 * (1 - open); }
    // The mitre does not go in with him: it is pushed back, and stands on the edge.
    mitre.position.set(mix(1, 4, out), mix(7.4, 8.6, out), 0);
    mitre.rotation.z = -0.1 - 0.3 * inside - 0.1 * strike + 0.08 * hit;
    ribbons.rotation.z = 0.1 * sin(time * 0.8) + 0.4 * strike - 0.3 * hit;

    const fling = rosary ? strike : 0, swing = 0.07 * sin(time * 0.8 - 0.6) - (rosary ? 0.9 * wind : 0.2 * wind) + 0.3 * strike + 0.3 * hit;
    beads.rotation.z = swing - 1.5 * fling * (blow % 2 ? 0.8 : 1) - collar.rotation.z;
    beads.scale.setScalar(mix(1, 0.8, inside) * (1 + 0.24 * fling));

    // Flippers: a stroke now and then to stay where he is; they fold as he draws in.
    const row = 0.1 * sin(time * 0.62), fold = 0.95 * inside;
    near.position.set(-24, -26 + heave, 27); far.position.set(-26, -26 + heave, -22); rear.position.set(38, -28 + heave * 0.9, 23); last.position.set(38, -28 + heave * 0.9, -20);
    near.scale.y = far.scale.y = max(0.3, 1 + heave / 25); rear.scale.y = last.scale.y = max(0.3, 1 + heave / 23);
    near.rotation.z = row - fold + 0.3 * strike; far.rotation.z = -row - fold; rear.rotation.z = -row * 0.8 + 0.8 * fold - 0.2 * strike; last.rotation.z = row * 0.8 + 0.8 * fold;

    // The crook stands by him, and comes down on you.
    const lift = crozier ? wind : penance ? 0.8 * max(wind, strike) : 0, down = crozier ? strike : 0;
    staff.position.set(-90 + 9 * inside + 8 * lift - 6 * down + 3 * hit, -50 + 14 * lift + 3 * down, 14);
    staff.rotation.z = -0.03 - 0.34 * lift * (crozier ? 1 : 0.2) + 0.66 * down + 0.02 * sin(time * 0.62) - 0.05 * hit - 0.5 * gone;
    from.set(-37, -23 + heave * 0.7, 20);
    to.set(0, 36 - 16 * max(inside, kneel ? acts : 0), 0).applyEuler(staff.rotation).add(staff.position);
    lay(hand);

    // Lit from the first to the last, and out all at once.
    const lights = clamp(1 - tell("drawn") + acts) * (1 - gone), grown = 1 + 0.55 * (kneel ? acts : 0) + 0.25 * strike;
    ember = lights;
    flames.forEach((flame, i) => {
      const k = ramp(lights, 0.06 * i, 0.4 + 0.08 * i), waver = 1 + 0.1 * sin(time * 7.7 + i * 2.1) + 0.06 * sin(time * 19 + i);
      flame.scale.set(0.05 + 0.95 * k, max(0.02, k * waver * grown), 0.05 + 0.95 * k);
      flame.visible = k > 0.01;
      flame.rotation.z = 0.1 * sin(time * 3.1 + i) - 0.3 * lean - 0.5 * hit + 0.3 * strike;
    });
    lamps[CANDLES] = ember * (0.94 + 0.06 * sin(time * 7)) * grown;
    lamps[SEAMS] = 0.42 + 0.7 * ember * grown;
    lamps[STONE] = 0.12 + 0.6 * ember + 1.2 * max(lift, down);
    wisps.forEach((wisp, i) => { const k = (1 - clamp(lights * 1.6)) * (1 - gone); wisp.scale.set(k, max(0.001, k * (0.9 + 0.1 * sin(time * 1.7 + i))), k); wisp.rotation.y = time * 0.7 + i; wisp.visible = k > 0.01; });
  });
  const BACK = new kit.three.Vector3(7, -3, -2);
  kit.stance = ({ time, wind, strike, hit }) => {
    body.rotation.set(0.1, 0.4 + 0.02 * sin(time * 0.5) - 0.05 * strike, 0);
    body.position.set(4 * wind - 6 * strike + 3 * hit, 0, 0);
  };
};
const min1 = (a: number, b: number): number => (a < b ? a : b);
