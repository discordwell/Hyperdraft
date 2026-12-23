// The Nautilus: an old shell of many rooms, each with its window. One lights up for every name it has learned this turn, the
// room behind its head first and on inward, and all go dark as the turn ends. The more it knows, the wider its eye.

import type { Build, Finish, P3 } from "./kit.ts";
import { TAU, blink, bronze, clamp, dice, fade, gold, ink, ivory, max, mix, ramp, sides, silver, times } from "./kit.ts";

const { sin, cos, abs, exp, sign, hypot, PI } = Math;
const ROOMS = 10, FIRST = 2;

export const nautilus: Build = (kit) => {
  const { body, joint } = kit;
  kit.wide = 1.5;
  kit.float = 0.03;
  kit.halos = ROOMS;
  kit.rest = { health: 1, next1: 1, learns: 3 };
  const pearl = fade(["#e4d3de", 0.32, 0.22, 0.09], ["#66309a", 0.32, 0.26, 0.07], 0, 1), hide = fade(["#2c1444", 0.14, 0.42, 0.04], ["#9d4f96", 0.14, 0.36, 0.1], 0, 1);
  const sheath: Finish = ["#6e357c", 0.14, 0.36, 0.09], pale: Finish = ["#ffd9ea", 0.1, 0.3, 0.32], horn = fade(["#2a2047", 0.5, 0.16, 0.08], ["#fff0dc", 0.4, 0.16, 0.34], 0, 1);
  const roll = dice(31);
  /** A pane, dark till its room is lit: warmer than the shell it is set in. */
  const glass = (i: number): Finish => ["#5e370c", 0.35, 0.09, 13, FIRST + i];

  // The shell is one tube wound in on itself: `a` along it from its mouth, each turn a little over a third of the one outside it.
  const END = 12.4, WIND = 0.158, shell = joint(body, 13, 10, 0);
  const far = (a: number) => 33 * exp(-WIND * a), wide = (a: number) => far(a) * 0.51, deep = (a: number) => wide(a) * mix(0.92, 1.5, clamp(a / 7));
  /** A place on its near side: `q` from the inner edge of the tube (-1) to the outer (1), `lift` off it. */
  const on = (a: number, q: number, lift: number): P3 => { const at = a - PI / 2 - 0.22, r = far(a) + q * wide(a); return [r * cos(at), r * sin(at), deep(a) * Math.sqrt(max(0, 1 - q * q)) + lift]; };
  const middle = (a: number): P3 => { const [x, y] = on(a, 0, 0); return [x, y, 0]; };
  const STEP = 0.6, room = (i: number) => 0.62 + i * STEP;
  shell.tube(pearl, 128, 26, (t) => middle(t * END), (t, k) => {
    const a = t * END, line = 1 + 0.012 * sin(a * 42) + 0.09 * (1 - ramp(a, 0, 0.34));
    return line / hypot(cos(k) / wide(a), sin(k) / deep(a));
  }, 1, (t, k) => {
    // A flame of colour over every wall between two rooms, broadest on the outside.
    const a = t * END, wall = 0.5 + 0.5 * cos(((a - room(0)) / STEP) * TAU), out = 0.5 - 0.5 * cos(k);
    return ramp(wall + 0.34 * out + 0.1 * sin(k * 5 + a * 3), 0.74, 1.02) * ramp(a, 0.35, 0.9) * (0.35 + 0.65 * out);
  });
  shell.tube(gold, 48, 8, (t) => { const k = t * TAU, [x, y] = on(0, -cos(k) * 1.09, 0); return [x, y, deep(0) * 1.09 * sin(k)]; }, (_, k) => 1.7 + 0.25 * cos(k * 2));
  // The walls stand out between the rooms, and each room has its pane, four lights in a frame.
  times(ROOMS + 1, (i) => shell.tube(bronze, 9, 5, (t) => { const q = mix(0.94, -0.86, t); return on(room(i) + 0.1 * (1 - q * q), q, 0.1); }, (t) => wide(room(i)) * 0.055 * (0.5 + sin(t * PI))));
  times(ROOMS, (i) => {
    const a = room(i) + STEP / 2, size = wide(a), edge = (k: number) => [sign(sin(k)) * abs(sin(k)) ** 0.62, sign(cos(k)) * abs(cos(k)) ** 0.62] as const;
    const pane = (x: number, y: number, lift: number) => { const q = y * 0.66 + 0.03; return on(a + x * STEP * 0.385 + 0.1 * (1 - q * q), q, lift); };
    shell.skin(glass(i), 24, 3, (u, v) => { const [x, y] = edge(u * TAU); return pane(x * v, y * v, 0.35 + size * 0.05 * (1 - v * v)); }, true);
    shell.tube(gold, 28, 5, (t) => { const [x, y] = edge(t * TAU); return pane(x, y, 0.5); }, () => size * 0.075 + 0.12);
    shell.tube(gold, 7, 4, (t) => pane(0, mix(1, -1, t), 0.5 + size * 0.05), () => size * 0.045 + 0.08);
    if (i < 8) shell.tube(gold, 6, 4, (t) => pane(mix(-1, 1, t), 0.06, 0.5 + size * 0.05), () => size * 0.04 + 0.08);
  });
  shell.oval(gold, 0, 0, deep(END) + 3.4, 3.4, 3.4, 2);
  shell.ring(bronze, 0, 0, deep(END) + 3, 4, 0.9);
  // What a few hundred years leave on one: barnacles, weed, a break mended with brass.
  times(9, (i) => {
    const a = 1.5 + i * 0.22 + 0.2 * roll(), q = 0.8 + 0.18 * roll(), [x, y, z] = on(a, q, -0.6), s = 1.5 + 1.5 * roll();
    shell.vessel(i % 3 === 0 ? silver : ivory, x, y, z, [[s, -1], [s * 0.82, s * 0.6], [s * 0.45, s * 1.1], [s * 0.3, s * 0.8]], 8);
  });
  shell.crack(gold, 0.8, on(0.02, 0.44, 1), on(0.13, 0.52, 0.5), on(0.19, 0.4, 0.4), on(0.31, 0.5, 0.4), on(0.36, 0.66, 0.4), on(0.52, 0.72, 0.3));
  shell.crack(gold, 0.5, on(0.19, 0.4, 0.4), on(0.27, 0.26, 0.4), on(0.41, 0.22, 0.4), on(0.46, 0.08, 0.4));
  const weed = joint(shell, 14, -30, 6);
  times(4, (i) => weed.plume(["#3f9d8f", 0.1, 0.4, 0.12], 0.4, [i * 5 - 6, 3 + i * 1.2, 0, 1.2], [i * 5 - 4, -5, 1, 1.5], [i * 5 - 7 + i, -11 - (i % 2) * 5, 0, 0]));

  // Its head stands in the mouth of the shell, and goes back into it.
  const [mx, my] = middle(0), head = joint(shell, mx, my, 0);
  head.skin(hide, 36, 18, (u, v) => {
    const a = u * TAU, p = v * PI, r = 1 + 0.03 * sin(a * 7) * sin(p * 5), x = -cos(p);
    return [-9 + 19 * x * r, 13.4 * sin(p) * cos(a) * r - 1.5 * (1 - x) * 0.6, 13.6 * sin(p) * sin(a) * r];
  }, true, (u, v) => 0.42 + 0.34 * cos(u * TAU) + 0.24 * sin(u * TAU * 7) * sin(v * PI * 5));
  // Old skin, folded round the eye.
  const EYE = 8.8, face = joint(head, -12, 0.6, 10.6);
  face.rotation.y = -0.5;
  times(3, (i) => face.tube(i === 1 ? hide.to : sheath, 30, 6, (t) => { const a = t * TAU, r = EYE + 1.2 + i * 1.7; return [r * cos(a) * (1 + 0.05 * i), r * sin(a) - i * 0.5, -0.4 - i * 1.7]; }, (_, a) => 1.35 + 0.15 * sin(a * 3)));
  face.oval(ink, 0, 0, -2.6, EYE + 0.6, EYE + 0.6, 5);
  const eye = joint(face, 0, 0, 0), pupil = joint(eye, 0, 0, 5.2);
  eye.oval(fade(["#b4562c", 0.1, 0.16, 0.3, 1], ["#ffd07a", 0.1, 0.16, 0.62, 1], 1.6, 4.4, "z"), 0, 0, -1, EYE, EYE, 6.4);
  pupil.oval(ink, 0, 1.4, 0, 2.7, 2.8, 0.6);
  pupil.plume(ink, 0.3, [0, 0.6, 0.1, 1.5], [0, -3, 0, 1.2], [0, -6, -1, 0.6]);
  eye.oval(["#fffdf0", 0.05, 0.1, 1.5, 1], -2.6, 3.1, 4.9, 1.2, 1.2, 0.6);
  const lids = ([1, -1] as const).map((way) => {
    const lid = joint(face, 0, 0, -1);
    lid.skin(way === 1 ? hide : sheath, 26, 8, (u, v) => { const a = u * PI, p = v * PI, r = EYE + 0.9 + 0.22 * sin(p * 6); return [-r * cos(p), way * r * sin(p) * sin(a) * 0.98, r * 0.92 * sin(p) * cos(a)]; }, false, (u) => 0.95 - 0.7 * u);
    return lid;
  });

  // The hood is the door it shuts behind it.
  const hood = joint(shell, mx + 7, my + 14.4, 0);
  hood.skin(hide, 40, 16, (u, v) => {
    const a = u * TAU, p = v * PI, top = max(0, cos(p)), wart = 0.5 * max(0, sin(a * 9 + p * 4) * sin(p * 9)) * top;
    const x = 20 * sin(p) * cos(a), z = 15.4 * sin(p) * sin(a) * (1 - 0.012 * x);
    return [-16 + x, cos(p) * (cos(p) > 0 ? 6.4 : 2.6) + wart * 1.8 - 0.017 * z * z - 0.006 * (x - 8) ** 2, z];
  }, true, (u, v) => { const a = u * TAU, p = v * PI; return p > PI / 2 ? 0.1 : 0.34 + 0.5 * ramp(sin(a * 6 + 5 * sin(p * 3)), 0.1, 0.7); });
  const rim = (a: number, k: number): P3 => { const x = 20 * cos(a) * k, z = 15.4 * sin(a) * k * (1 - 0.012 * x); return [-16 + x, -0.017 * z * z - 0.006 * (x - 8) ** 2, z]; };
  hood.tube(gold, 56, 7, (t) => rim(t * TAU, 1.02), () => 1.15);
  times(9, (i) => { const [x, y, z] = rim(0.35 + (i / 8) * 2.5, 0.88); hood.oval(gold, x, y + 3, z, 1.15, 1.15, 1.15); });

  // Its arms come out of a crown of sheaths, no end of them; the beak is somewhere in there.
  const crown = joint(head, -24, -2.4, 0);
  times(17, (i) => {
    const k = (i / 17) * TAU + 0.2, inner = i % 2 ? 0.62 : 1, y = 8.6 * cos(k) * inner, z = 9.4 * sin(k) * inner, long = 9 + 4 * roll();
    crown.plume(fade(sheath, hide.to, 0, -long, "x"), 1, [6, y * 0.8, z * 0.8, 2.7], [-long * 0.5, y * 1.08, z * 1.08, 2.6], [-long, y * 1.25 - 1, z * 1.2, 2.2]);
  });
  const arms = Array.from({ length: 10 }, (_, i) => {
    const k = (i / 10) * TAU + 0.5, up = cos(k), out = sin(k), arm = joint(crown, -8, 8.4 * up - 1, 9 * out), tip = joint(arm, -15, 0, 0), long = 13 + 6 * roll();
    const skin = fade(["#a65a9c", 0.12, 0.34, 0.12], pale, 0, 1);
    const strand = (dy: number, dz: number, l: number) => {
      arm.tube(skin, 9, 6, (t) => [3 - 18 * t, dy + 1.2 * sin(t * PI), dz * t], (t) => (1.75 - 0.5 * t) * (1 + 0.1 * cos(t * TAU * 5)), 1, (t) => 0.1 + 0.2 * t + 0.25 * cos(t * TAU * 5));
      tip.tube(skin, 13, 6, (t) => [-l * sin(t * 1.9) / 1.05, dy * (1 - t) - l * 0.42 * t * t * (1.1 - up * 0.5), dz + dz * t], (t) => 1.25 * (1 - 0.86 * t) * (1 + 0.12 * cos(t * TAU * 6)), 1, (t) => 0.35 + 0.65 * t + 0.2 * cos(t * TAU * 6));
    };
    strand(0, 0, long);
    if (i % 2 === 0) strand(-2, 2.2 * (out < 0 ? -1 : 1), long * 0.72);
    return { arm, tip, up, out, seed: i * 1.7 };
  });
  const maw = joint(crown, 0, -0.6, 5), jaws = sides.map((way) => {
    const jaw = joint(maw, 0, 0, 0);
    jaw.tube(horn, 14, 14, (t) => [4 - 23 * sin(t * 1.35), way * (4 + 2.4 * sin(t * PI) - 5.4 * t * t) * (way === 1 ? 1.25 : 0.9), 0], (t, a) => mix(6.4, 0.2, t ** 1.5) * (0.86 + 0.14 * cos(a)), 0.86, (t, a) => 0.1 + 0.25 * t + 0.85 * max(0, -way * cos(a)) ** 4);
    return jaw;
  });
  // The spout it swims by, under its chin.
  const spout = joint(head, -9, -11, 5);
  spout.tube(fade(sheath, pale, 0, 1), 14, 18, (t) => [5 - 19 * t, 1 - 3.4 * t * t, 0], (t) => mix(5.6, 3.7, t) + 1.5 * ramp(t, 0.8, 1), 1, (t) => 0.1 + 0.75 * ramp(t, 0.72, 1));
  spout.oval(ink, -13.6, -2.1, 0, 0.9, 3.9, 3.9, 0.3);

  kit.moves(({ time, wind, strike, flares, hit, move, blow, tell }) => {
    const known = tell("learns"), fallen = tell("fallen"), clever = clamp(known / 5);
    times(ROOMS, (i) => {
      const lit = clamp(known - i);
      kit.lamps[FIRST + i] = (0.012 + 0.46 * lit * (1 + 0.07 * sin(time * 2.3 + i * 2.1) + 0.04 * sin(time * 11 + i)) + 0.16 * lit * flares) * (1 - fallen);
    });
    const jet = move === 0 ? strike : 0, lash = move === 1 ? strike : 0, shut = move === 2 ? strike : 0, bite = move === 3 ? strike : 0;
    const drawn = move === 1 ? wind : 0, wary = move === 2 ? wind : 0, rear = move === 3 ? wind : 0, fill = move === 0 ? wind : 0;
    const breath = sin(time * 0.9), away = clamp(shut + 0.45 * hit);
    head.position.set(mx + 1.2 * breath + 16 * away - 5 * bite + rear - 3 * fallen, my + 1.5 * away - 3 * fallen, 0);
    head.rotation.z = 0.05 * sin(time * 0.9 - 0.8) + 0.1 * rear + 0.3 * fallen;
    head.scale.set(1 - 0.42 * away, 1 - 0.2 * away, 1 - 0.28 * away);
    hood.position.set(mx + 7 + 1.2 * breath - 7 * away - 5 * bite + rear - 3 * fallen, my + 14.4 + 2 * away - 3 * fallen, 0);
    hood.rotation.z = -0.05 + 0.03 * breath + 0.2 * tell("next2") + 1.36 * away - 0.34 * (wary + 0.7 * rear + 0.5 * bite) - 0.1 * clever + 0.2 * fallen;
    // Slow lids: half shut while it knows nothing of you.
    const open = clamp(0.58 + 0.36 * clever + 0.3 * (wind + strike) - 1.4 * away - 1.2 * blink(time * 0.6, 2) - fallen, 0, 1);
    lids[0]!.rotation.x = mix(0.78, -0.95, open);
    lids[1]!.rotation.x = -mix(0.7, -0.85, open);
    pupil.position.set(-1.5 + 1.4 * sin(time * 0.43) * (1 - strike), 0.5 * sin(time * 0.31), 5.2);
    pupil.scale.set(0.8 + 0.45 * clever - 0.35 * strike, 1 - 0.08 * clever, 1);
    arms.forEach(({ arm, tip, up, out, seed }, i) => {
      const turn = move === 1 && i % 5 === blow % 5 ? 1 : 0.25, whip = lash * turn, spread = 0.62 * (rear + bite) + 0.12 * tell("next3");
      arm.scale.x = tip.scale.x = 1 + 0.75 * whip - 0.3 * drawn - 0.62 * away;
      arm.rotation.set(0, out * (0.3 + 0.8 * spread) * (1 - 0.8 * whip), -up * (0.2 + 1.3 * spread) * (1 - 0.7 * whip) + 0.12 * sin(time * 1.3 + seed) - 0.55 * drawn * (up + 0.6) + 0.1 * lash);
      tip.rotation.set(0, 0.2 * sin(time * 1.1 + seed * 2), 0.26 * sin(time * 1.3 + seed - 0.9) - 0.75 * drawn - 0.45 * whip + 0.5 * away * up + 0.4 * fallen);
    });
    maw.position.x = 5 - 1.5 * tell("next3") - 25 * clamp(rear * 1.2 + bite);
    maw.scale.setScalar(0.55 + 0.75 * clamp(rear + bite));
    const gape = 0.12 + 0.05 * breath + 0.62 * rear - 0.1 * bite;
    jaws[0]!.rotation.z = gape;
    jaws[1]!.rotation.z = -gape;
    const swell = fill + 0.16 * sin(time * 1.8) * (1 - strike);
    spout.scale.set(1 + 0.2 * jet - 0.1 * fill, 1 + 0.4 * swell - 0.15 * jet, 1 + 0.4 * swell - 0.15 * jet);
    spout.rotation.z = 0.3 + 0.14 * sin(time * 0.7) - 0.32 * clamp(fill + jet + 0.6 * tell("next0"));
    weed.rotation.z = 0.12 * sin(time * 1.1) - 0.3 * strike;
  });
  // It hangs from its own air like a buoy, and rocks on it.
  kit.stance = ({ time, wind, strike, hit, move, tell }) => {
    const fallen = tell("fallen"), jet = move === 0 ? strike : 0, bite = move === 3 ? strike : 0, lash = move === 1 ? strike : 0;
    body.rotation.set(0.05 + 0.03 * sin(time * 0.7), 0.34 + 0.05 * sin(time * 0.45), 0.045 * sin(time * 0.9) - 0.13 * wind - 0.16 * jet + 0.17 * bite + 0.05 * lash - 0.2 * hit - 1.1 * fallen);
    body.position.set(8 * wind + 15 * jet - 28 * bite - 10 * lash + 9 * hit, 2.2 * sin(time * 0.9 + 0.7) + 3 * wind, 0);
  };
};
