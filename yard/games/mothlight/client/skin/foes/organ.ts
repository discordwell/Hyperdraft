// The Drowned Organ, and the pipes it falls apart into. Its mouth is its keyboard; over it five gold pipes light one by one
// with what you play, and the fifth sounds. Each pipe draws its own breath, and stands looser the less is left of it.

import type { Build, Finish, Kit, Part } from "./kit.ts";
import { TAU, amber, bone, bronze, clamp, dice, fade, fire, gold, ink, ivory, max, mix, ramp, sides, times } from "./kit.ts";

const { sin, cos, abs, PI } = Math;
const SPEAKS = 2;
const weedy = fade(["#0f4a4c", 0.1, 0.5, 0.04], ["#3fae93", 0.14, 0.38, 0.12], 0, 1);

/** A pipe standing on its foot at 0: its mouth low down, open at the top. */
function flue(part: Part, paint: Finish, wide: number, high: number, light: Finish) {
  const dull: Finish = [paint[0], paint[1], paint[2] + 0.12, 0.03];
  part.vessel(fade(dull, paint, 0, high * 0.8), 0, 0, 0, [[wide * 0.3, 0], [wide * 0.95, wide * 1.7], [wide, wide * 1.9], [wide, high], [wide * 1.16, high + 0.6], [wide * 1.16, high + 1.8], [wide * 0.84, high + 1.8], [wide * 0.8, high - 7]], 24);
  part.oval(ink, 0, high - 5, 0, wide * 0.82, 0.6, wide * 0.82);
  // The mouth: a lit slot between two lips, the upper one cut to a point.
  part.slab(dull, [[-wide * 0.72, wide * 2.7], [wide * 0.72, wide * 2.7], [0, wide * 5]], wide * 1.02, 0.7, 0.2);
  part.block(light, 0, wide * 2.3, wide * 0.9, wide * 1.36, wide * 0.7, 1.4, 0.4);
  part.block(paint, 0, wide * 1.78, wide * 0.98, wide * 1.6, 0.9, 1.8, 0.4);
}

export const organ: Build = (kit) => {
  const { body, joint } = kit;
  kit.wide = 1.5;
  kit.rest = { health: 1, next0: 1, counts: 5 };
  const wood = fade(["#0f1c4c", 0.16, 0.55, 0.03], ["#2f6fc4", 0.2, 0.36, 0.1], -50, 2), panel: Finish = ["#12245c", 0.16, 0.5, 0.04], pale: Finish = ["#d6cdbd", 0.08, 0.42, 0.07];
  // The wall of pipes: five of gold before, six of bone behind, a tower at each side.
  const pipes: { readonly part: Part; readonly x: number; readonly y: number; readonly seed: number }[] = [];
  const stand = (x: number, y: number, z: number, wide: number, high: number, paint: Finish, light: Finish) => {
    const part = joint(body, x, y, z);
    flue(part, paint, wide, high, light);
    pipes.push({ part, x, y, seed: pipes.length });
  };
  for (const side of sides) times(3, (i) => stand(side * (33 + i * 7.6), -12 - i * 2, -6 - i * 2, 3.9 - i * 0.4, 44 - i * 14, i === 1 ? bone : pale, ink));
  times(5, (i) => { const k = 2 - abs(i - 2); stand((i - 2) * 11.6, -8, 1 + k, 5.3, 37 + k * 8.5, gold, amber(SPEAKS + i)); });
  // The case: a carved chest with two eyes under one heavy brow.
  const chest = joint(body, 0, 0, 0);
  chest.block(wood, 0, -18, -3, 78, 22, 26, 2);
  for (const side of sides) {
    chest.block(wood, side * 44, -23, -5, 15, 26, 22, 2);
    chest.plume(gold, 0.6, [side * 52, -12, 6, 0.4], [side * 50, -20, 8, 2], [side * 43, -17, 9, 1.8], [side * 45, -12.6, 9, 1.2], [side * 47.4, -15.4, 9, 0.6]);
    chest.block(panel, side * 44, -28, 6.4, 9, 11, 1.6, 0.6);
    chest.star(side * 44, -28, 7.6, 4.6, gold);
    // A candle on a bracket at each side, for the player to see by.
    chest.plume(bronze, 1, [side * 50, -30, 6, 1.2], [side * 58, -32, 10, 1.2], [side * 59, -26, 10, 1.2]);
    chest.vessel(gold, side * 59, -26, 10, [[1, 0], [4.4, 1.4], [4.2, 2.4], [0, 2]], 16);
    chest.vessel(ivory, side * 59, -24, 10, [[2.5, 0], [2.4, 8 - side], [0, 8.8 - side]], 12);
    chest.plume(ivory, 0.8, [side * 59 + 1.8, -17, 11.4, 0.7], [side * 59 + 2.4, -22, 11.6, 0.9], [side * 59 + 2.4, -24.6, 11.4, 0.3]);
  }
  chest.block(gold, 0, -6.6, 3, 82, 3, 18, 1);
  times(9, (i) => chest.oval(bronze, (i - 4) * 9.4, -6.6, 12.6, 1.4));
  chest.oval(ink, 0, -17, 7, 33, 7.4, 5);
  const eyes = kit.gaze(chest, -16.6, 10.4, 16, 8.6, { brow: 1.1 });
  // The jaw: keys above, keys below, and dark between.
  const keys = (part: Part, up: number) => {
    times(13, (i) => part.block(ivory, (i - 6) * 5.2, up * 2.6, 0, 4.7, 7.4, 9, 0.9));
    times(12, (i) => { if (i % 7 !== 2 && i % 7 !== 6) part.block(ink, (i - 5.5) * 5.2, up * 4.4, 3.4, 2.9, 5, 5.4, 0.7); });
  };
  const upper = joint(chest, 0, -29.6, 9), jaw = joint(body, 0, -36, 9), row = joint(jaw, 0, 0, 0);
  chest.block(gold, 0, -25.4, 9, 71, 2.4, 9, 0.8);
  keys(upper, 1);
  upper.rotation.z = PI;
  keys(row, -1);
  row.position.y = -2;
  jaw.block(wood, 0, -10, -2, 74, 10, 20, 2);
  jaw.block(gold, 0, -6.4, 7, 72, 1.6, 4, 0.6);
  for (const side of sides) jaw.plume(gold, 0.6, [side * 33, -14.4, 7, 0.3], [side * 24, -8.6, 9, 1.4], [side * 12, -11, 9, 1.6], [0, -13, 9, 0.6]);
  jaw.star(0, -10.4, 9, 5, gold);
  body.block(["#2a0f2a", 0.05, 0.9, 0.05], 0, -34, -4, 66, 20, 6, 1);
  body.plume(["#a43a55", 0.05, 0.4, 0.09], 0.5, [-20, -40, 2, 3], [0, -37, 5, 6], [20, -40, 2, 3]);
  // Paws to haul itself up by.
  for (const side of sides) {
    body.plume(wood.to, 1, [side * 44, -32, 0, 7], [side * 49, -40, 6, 6], [side * 47, -46, 12, 7]);
    times(3, (i) => body.plume(gold, 1, [side * 47 + (i - 1) * 5, -45, 16, 2.6], [side * 47 + (i - 1) * 6, -48, 21, 1.8], [side * 47 + (i - 1) * 6, -50, 22, 0]));
  }
  // Weed over all of it, and what grew there.
  const roll = dice(11), weeds = [-30, 0, 32].map((x) => joint(chest, x, -5, 11));
  times(17, (i) => {
    const part = weeds[i % 3]!, x = roll() * 24 - 12 + (i % 3 === 1 ? 0 : Math.sign(part.position.x) * 6), long = (i % 3 === 1 ? 7 : 13) + roll() * 20, bend = roll() * 9, z = roll() * 3;
    part.tube([weedy.to, weedy.from, weedy.to][(i >> 1) % 3]!, 16, 8, (t) => [x + (1.2 + 2 * t) * sin(bend + t * long * 0.22), 1.6 - t * long, (t < 0.12 ? -6 + t * 50 : 0) + z], (t) => (1.25 + 0.5 * sin(t * long * 0.8 + bend)) * (1 - t ** 4) + 0.04, 0.3);
  });
  times(6, (i) => chest.vessel(bone, (i % 2 ? 1 : -1) * (30 + i * 3), -9 - (i % 3) * 1.2, 11, [[1.9, -1], [1.6, 1.6], [0.9, 1.7], [0.7, 0.6]], 9));
  const flames = sides.map((side) => {
    const f = joint(chest, side * 59, -14.6 - side, 10);
    f.plume(fire, 1, [0, -0.6, 0, 1], [0, 1.8, 0, 1.9], [0, 6, 0, 0]);
    return f;
  });
  kit.moves(({ time, wind, strike, flares, hit, move, tell }) => {
    const told = 5 - (tell("counts") || 5), loose = 1 - tell("health"), fallen = tell("fallen"), sounds = move < 0 ? strike : 0;
    times(5, (i) => {
      const warn = i === 4 ? clamp(told - 3) * (0.3 + 0.28 * sin(time * 9)) : 0;
      kit.lamps[SPEAKS + i] = (ramp(told, i + 0.1, i + 0.9) * (0.95 + 0.08 * sin(time * 4 + i)) + warn + 1.1 * sounds + 0.5 * flares) * (1 - fallen);
    });
    const breath = 0.5 + 0.5 * sin(time * 1.5);
    pipes.forEach(({ part, x, y, seed }) => {
      const own = 0.5 + 0.5 * sin(time * 1.5 - abs(x) * 0.05), jump = strike * (0.5 + 0.5 * abs(sin(time * 23 + seed * 2.1))), out = fallen * (1 + (seed % 3) * 0.5), way = x === 0 ? 0.2 : Math.sign(x);
      part.position.set(x * (1 + 0.05 * wind + 0.1 * loose) + way * out * 26, y + 3.4 * own + 5 * wind + 9 * jump - 2 * hit + 10 * sin(clamp(out) * PI) - 14 * out, part.position.z);
      part.rotation.z = -way * (0.02 + 0.13 * loose * (0.4 + (seed * 0.37) % 1)) + 0.02 * sin(time * 3 + seed) * (1 + 3 * loose) - way * out * 1.2 + 0.07 * hit * sin(seed * 2);
      part.scale.set(1 + 0.05 * own, 1 + 0.03 * own + 0.05 * jump, 1);
    });
    const gape = 0.12 + 0.12 * breath + 0.5 * wind + 1.15 * strike;
    jaw.position.y = -35 - 8 * gape + 2 * hit;
    jaw.rotation.set(0.12 * gape, 0, 0.03 * sin(time * 0.75));
    chest.position.y = 1.6 * breath + 2.6 * wind + 2.4 * strike;
    row.position.z = 1.4 * sin(time * 1.5);
    eyes.position.x = -1.6 + 1.4 * sin(time * 0.6);
    weeds.forEach((w, i) => { w.rotation.z = 0.05 * sin(time * 1.2 + i * 1.3) + 0.13 * strike * sin(i * 3) + 0.1 * hit; });
    flames.forEach((f, i) => { f.scale.set(1, (1 + 0.18 * sin(time * 9 + i * 2)) * (1 - fallen) + 0.01, 1); f.rotation.z = 0.12 * sin(time * 5 + i * 3) - 0.5 * strike; });
  });
  kit.stance = ({ time, wind, strike, hit }) => {
    body.rotation.set(0.12 + 0.05 * wind - 0.02 * strike, -0.24 + 0.03 * sin(time * 0.75), 0.014 * sin(time * 0.75) - 0.05 * wind + 0.07 * strike - 0.05 * hit);
    body.position.set(4 * wind - 8 * strike + 2 * hit, 0, 0);
  };
};

/** One long, one middling, one short: a chord. */
const LENGTHS = [1, 0.8, 0.62] as const;
/** How its tail hangs, joint by joint: down out of the pipe, then up again behind. */
const CURL = [-0.42, -0.42, -0.1, 0.5, 0.68, 0.5] as const;

export const pipeEel: Build = (kit: Kit) => {
  const { body, joint } = kit;
  kit.wide = 1.3;
  kit.float = 0.05;
  kit.tall = 0.9;
  kit.rest = { health: 1, next0: 1, shoal: 2 };
  const skin = fade(["#122a78", 0.24, 0.32, 0.05], ["#3f97e6", 0.28, 0.24, 0.13], 0, 1), fin: Finish = ["#62c8f0", 0.16, 0.3, 0.2];
  // The pipe: seamed, dented, with the mouth it was given and the round one it has grown.
  const pipe = joint(body, -4, 12, 0), tubeOf = joint(pipe, 0, 0, 0);
  tubeOf.skin(fade(["#a4552c", 0.62, 0.36, 0.05], gold, 0, 1), 40, 18, (u, v) => {
    const a = u * TAU, r = (12 + 1.6 * sin(v * PI)) * (1 - 0.07 * max(0, cos(a - 1.1)) ** 8 * sin(v * PI) ** 4);
    return [mix(-28, 25, v), -r * cos(a), r * sin(a)];
  }, true, (u, v) => 0.62 - 0.42 * cos(u * TAU) - 0.25 * v);
  for (const [x, wire] of [[-14, 1.1], [8, 1.1], [23, 1.8]] as const) tubeOf.tube(bronze, 28, 6, (t) => [x, -cos(t * TAU) * 13.2, sin(t * TAU) * 13.2], () => wire);
  tubeOf.tube(gold, 32, 8, (t) => [-28.6, -cos(t * TAU) * 13, sin(t * TAU) * 13], () => 2.9);
  tubeOf.oval(ink, -23, 0, 0, 5, 11.6, 11.6);
  tubeOf.oval(["#7a1d3c", 0.05, 0.5, 0.1], -20, 0, 0, 5.4, 7, 7);
  // The flue's own mouth is a gill now, and lights as it blows.
  tubeOf.plume(ink, 0.5, [8, -7, 11, 0.6], [6.4, 0, 14, 3], [8, 7, 11, 0.6]);
  tubeOf.plume(amber(SPEAKS), 0.5, [8.6, -5, 12.6, 0.3], [7, 0, 15, 1.8], [8.6, 5, 12.6, 0.3]);
  const eye = joint(pipe, -13, 5, 11.6);
  eye.oval(ink, 0, 0, 0, 6.6, 6.2, 2.4);
  eye.oval(kit.light, 0, 0, 1.4, 5, 4.6, 2);
  eye.oval(ink, -1.2, 0, 3, 1.3, 3.4, 0.8);
  eye.oval(fire, -2.4, 1.9, 3.6, 0.8);
  const lid = joint(pipe, -13, 10, 13);
  lid.plume(bronze, 0.8, [-7.4, -2, -1, 0.4], [-1, 1.4, 1, 1.9], [6.6, 0.8, -1, 0.5]);
  // The rest of it is eel, and works itself out of the end of the pipe.
  const swim: Part[] = [], N = 6;
  let last = joint(pipe, 22, 0, 0);
  times(N, (i) => {
    const r0 = 11 - i * 1.7, r1 = 11 - (i + 1) * 1.7;
    last.tube(skin, 6, 14, (t) => [t * 11, 0, 0], (t) => mix(r0, r1, t), 0.8, (_, a) => 0.55 - 0.5 * cos(a));
    if (i < N - 1) last.oval(["#2558ae", 0.26, 0.28, 0.09], 11, 0, 0, r1 * 0.97, r1 * 0.97, r1 * 0.76);
    for (const s of sides) last.skin(fin, 8, 2, (u, v) => [u * 11.4, s * (mix(r0, r1, u) - 0.8 + v * (4.4 + 1.8 * sin(u * PI))), 0.7 * sin(u * 9) * v]);
    swim.push(last);
    if (i < N - 1) last = joint(last, 11, 0, 0);
  });
  last.plume(fin, 0.2, [9, 0, 0, 2], [17, 4, 0, 4], [27, 9, 0, 0]);
  last.plume(fin, 0.2, [9, 0, 0, 2], [16, -4, 0, 3.6], [23, -9, 0, 0]);
  for (const s of sides) pipe.plume(fin, 0.18, [6, -9, s * 8, 2.4], [12, -17, s * 13, 5], [20, -22, s * 14, 0]);
  const bubbles = [0, 1, 2, 3].map((i) => { const b = joint(body, 0, 0, 0); b.oval(["#aeeaff", 0.3, 0.08, 0.5], 0, 0, 0, 2.7 - i * 0.4); b.oval(fire, -0.9, 0.9, 1.8, 0.5); return b; });
  kit.moves(({ time, wind, strike, flares, hit, move, tell }) => {
    const nth = Math.round(tell("nth")), pitch = 1 + nth * 0.4, fallen = tell("fallen"), long = LENGTHS[nth] ?? 0.62, wheeze = move === 1 ? strike : 0, blast = strike - wheeze;
    // They keep time with each other: a third of a turn apart round the same slow ring.
    const turn = time * 1.5 + nth * (TAU / 3);
    pipe.position.set(-4 + 5 * cos(turn), 14 + 7 * sin(turn), 9 * cos(turn));
    pipe.rotation.z = -0.52 + 0.16 * cos(turn) - 0.2 * wind + 0.62 * strike - 0.3 * hit;
    tubeOf.scale.set(1, 1 + 0.07 * wind - 0.09 * strike, 1 + 0.07 * wind - 0.09 * strike);
    swim.forEach((s, i) => { s.rotation.z = 0.24 * sin(time * 3.1 * pitch ** 0.5 - i * 0.95 + nth) + CURL[i]! * (1 - 0.7 * strike) - 0.3 * fallen; s.rotation.y = 0.18 * cos(time * 3.1 - i * 0.9); });
    eye.scale.y = max(0.08, (1 - 0.92 * max(0, sin(time * 1.4 + nth)) ** 160) * (1 - 0.88 * hit) * (1 - 0.35 * strike) * (1 - 0.9 * fallen));
    lid.position.y = 10 - 2.6 * strike - 2 * hit + 0.6 * tell("company");
    kit.lamps[SPEAKS] = (0.25 + 0.2 * tell("company") + 0.12 * sin(time * 3 * pitch) + 1.1 * flares) * (1 - fallen);
    bubbles.forEach((b, i) => {
      const go = (time * (0.42 + 0.1 * i) * pitch + i * 0.27 + strike * 0.3) % 1;
      const tip = pipe.rotation.z;
      b.position.set(pipe.position.x - 34 * cos(tip) - 18 * go * (1 + blast), pipe.position.y - 34 * sin(tip) + 24 * go * go * (1 + wheeze) * (1 - blast) + 3 * sin(go * 9 + i), 4);
      b.scale.setScalar(sin(go * PI) ** 0.6 * (1 + 0.8 * strike) * (1 - fallen) + 0.001);
    });
    body.scale.setScalar(0.62 + 0.38 * long);
  });
  kit.stance = ({ time, wind, strike, hit }) => {
    body.rotation.set(0.06, -0.3 + 0.05 * sin(time * 0.9), 0);
    body.position.set(9 * wind - 17 * strike + 5 * hit, 0, 0);
  };
};
