// The Great Candle: beeswax as thick as an oak, marked for the hours with brass pins, in a dish that has long run over. It
// burns down by itself. Its height is its health, and the flame on it is its Flame: a cold bead at first, gold with the first
// of it, and the shorter it stands the more there is of it and the worse the face in the wax likes you.

import type { Finish, P3, Build } from "./kit.ts";
import { EYES, TAU, blink, bronze, clamp, dice, fade, gold, ink, max, mix, ramp, sides, times } from "./kit.ts";

const { sin, cos, exp, abs, PI } = Math;
/** The lamps: the flame's own, the wax that glows round it, and what is behind its mouth. */
const COLD = 2, HOT = 3, MOLTEN = 4, MAW = 5;
/** From the dish to the rim with all its health and with none. An hour of it is what it burns at a move; there are two in a length of the pillar, and a pin for each. */
const TALL = 86, STUMP = 25, PINS = 9, HOUR = 6.7, LENGTH = 2 * HOUR, LENGTHS = 6;
/** The face hangs this far down from the rim, and the pillar runs up into it this near to the rim. */
const FACE = 30, UNDER = 9;

/** Where wax has run down it: which way round, how far down it got, and how thick. */
const RUNS = [[-0.62, 30, 2.2], [0.3, 12, 1.7], [0.86, 44, 2.4], [1.7, 20, 2], [2.6, 36, 2], [-1.5, 8, 2.3], [-2.4, 26, 2]] as const;
const round = (a: number): number => ((((a + PI) % TAU) + TAU) % TAU) - PI;
/** How thick the pillar is, `s` up it and `a` round. */
const girth = (s: number, a: number): number => {
  let r = 16.6 - 1.4 * (s / TALL) + 0.35 * sin(a * 9 + s * 0.05);
  for (const [at, to, thick] of RUNS) { const d = round(a - at) / 0.17; r += thick * exp(-d * d) * (ramp(s, to - 2, to + 2) + 0.7 * exp(-(((s - to - 1.4) / 2.4) ** 2))); }
  return r;
};

export const candle: Build = (kit) => {
  const { body, joint, lamps } = kit;
  kit.tall = 1.07;
  kit.wide = 1.2;
  kit.rest = { health: 1, next0: 1, burns: 20 };
  kit.halos = 5;
  const honey: Finish = ["#e6c27c", 0.03, 0.33, 0.1], shade: Finish = ["#6b6a93", 0.05, 0.46, 0.04], glow: Finish = ["#ffc861", 0.02, 0.26, 0.42, MOLTEN], cord: Finish = ["#8c2b34", 0.1, 0.44, 0.05];
  const soft = fade(honey, glow, -25, 3), dark: Finish = ["#2a1420", 0.05, 0.6, 0.01];
  const pale: Finish = ["#cfd8f3", 0.05, 0.5, 0.12], wing: Finish = ["#8f8fb8", 0.05, 0.6, 0.06];
  /** A moth that came to it: flat in the wax, its wings spread. */
  const caught = (part: typeof body, x: number, y: number, z: number, size: number, turn: number) => {
    const at = (px: number, py: number, w: number, h: number, lean: number, paint: Finish, up = 0) => part.oval(paint, x + size * (px * cos(turn) - py * sin(turn)), y + size * (px * sin(turn) + py * cos(turn)), z + up, w * size, h * size, 0.5, turn + lean);
    for (const side of sides) { at(side * 1.9, 0.7, 2, 1.15, side * 0.5, pale); at(side * 1.4, -1, 1.3, 0.95, -side * 0.6, wing); at(side * 2.2, 0.8, 0.45, 0.45, 0, ink, 0.3); }
    at(0, 0, 0.42, 1.7, 0, ink, 0.3);
  };

  // ---- What it stands in: a scalloped dish on a foot of brass, green where the sea has been at it ----
  const dish = joint(body, 0, -46, 0), brass = fade(["#2f6f6c", 0.4, 0.5, 0.05], ["#d99a48", 0.66, 0.3, 0.12], -13, 0);
  dish.skin(brass, 72, 9, (u, v) => { const a = u * TAU, r = mix(8, 29.5, ramp(v, 0, 1) * 0.6 + 0.4 * v) * (1 + 0.05 * v * cos(a * 14)); return [r * sin(a), -9 + 10.2 * v ** 2 + 0.7 * v * cos(a * 14), r * 0.9 * cos(a)]; }, true);
  dish.tube(gold, 72, 6, (t) => { const a = t * TAU, r = 29.7 * (1 + 0.05 * cos(a * 14)); return [r * sin(a), 1.4 + 0.7 * cos(a * 14), r * 0.9 * cos(a)]; }, () => 1);
  dish.vessel(brass, 0, -12, 0, [[22, 0], [22.4, 1.2], [20, 2.6], [13, 3.6], [8.6, 5], [7, 6.4], [9.6, 7.6], [9, 9], [6, 9.6]], 40);
  dish.ring(gold, 0, -10.6, 0, 21.6, 0.8, true);
  times(10, (i) => { const a = -1.5 + i * 0.334; dish.oval(gold, 16.6 * sin(a), -8.9, 16.6 * cos(a), 1.2, 1, 1.2); });
  // The wax that is gone from it lies here, in frozen waves, over the rim and down to the water.
  const heap = joint(body, 0, -45, 0), spill = joint(body, 0, -57, 0), lobes = (a: number) => 1 + 0.13 * sin(a * 3 + 0.8) + 0.06 * sin(a * 7 + 2);
  // Over the rim it hangs in thick tongues, each as long as it got before it set.
  const TONGUES = [[-1.5, 6, 0.2], [-1.02, 11, 0.24], [-0.56, 7, 0.17], [-0.2, 12, 0.23], [0.22, 6, 0.16], [0.6, 11.4, 0.24], [1.06, 7.6, 0.2], [1.5, 10, 0.22], [2.4, 8, 0.4], [-2.4, 8, 0.4]] as const;
  const hangs = (a: number) => TONGUES.reduce((most, [at, long, wide]) => max(most, long * exp(-((round(a - at) / wide) ** 4))), 1.6);
  heap.skin(fade(shade, honey, -15, 3), 110, 20, (u, v) => {
    const a = round(u * TAU), rim = 29.6 * lobes(a), on = clamp(v / 0.6), off = clamp((v - 0.6) / 0.4), long = hangs(a);
    if (off <= 0) { const r = mix(15, rim, on); return [r * sin(a), 15 * (1 - 0.34 * max(0, cos(a)) ** 2) * (1 - on) ** 1.35 + 1.3 * sin(on * 15 + 1.4 * sin(a * 3)) * sin(on * PI) + 1, r * 0.9 * cos(a)]; }
    // Each ends in a bead, and turns in under it.
    const r = rim + 2.6 * sin(PI * clamp(off * 1.25)) * clamp(long / 7) + 1.4 * exp(-(((off - 0.8) / 0.12) ** 2)) * clamp(long / 7) - 3.4 * ramp(off, 0.86, 1);
    return [r * sin(a), 1 - long * (off < 0.9 ? off / 0.9 : 1), r * 0.9 * cos(a)];
  }, true);
  const roll = dice(7);
  // Pins of the hours that are over, and one more moth.
  for (const [x, y, z, turn] of [[-15, 6.6, 20, 0.5], [6, 4.4, 24.6, -0.6], [24, 6, 10, 2.4]] as const) { heap.plume(gold, 1, [x, y, z, 0.7], [x + 6 * cos(turn), y + 2 * sin(turn), z + 2, 0.7]); heap.oval(gold, x, y, z, 1.7); }
  caught(heap, 17.4, 6.4, 20, 1.6, -0.5);
  // Drops of it lie on the water like coins.
  times(11, (i) => { const x = -46 + i * 9 + 4 * roll(), z = 14 + 16 * roll(), w = 2.4 + 3 * roll(); spill.oval(fade(shade, honey, -1, 1.4), x, 0, z, w, 0.7, w * 0.8); });

  // ---- The pillar, in lengths, so that it can bow; an hour is marked on it at every pin ----
  const lengths = Array.from({ length: LENGTHS }, (_, i) => {
    const part = joint(body, 0, 0, 0), from = i * LENGTH;
    part.skin(fade([shade[0], shade[1], shade[2], shade[3]], honey, -10 - from, 70 - from), 56, 9, (u, v) => { const a = u * TAU, s = from + (1 - v) * LENGTH, r = girth(s, a) - (v === 1 ? 0.5 : 0); return [r * sin(a), v === 1 ? -3 : (1 - v) * LENGTH, r * cos(a)]; }, true);
    // A cord at every length, where it bends, and a painted line at the hour between.
    part.tube(cord, 48, 6, (t) => { const a = t * TAU, r = girth(from, a) + 0.1; return [r * sin(a), 0.2, r * cos(a)]; }, () => 1.15);
    part.skin(cord, 44, 1, (u, v) => { const a = mix(-1.75, 1.75, u), y = HOUR + 0.5 - v, r = girth(from + y, a) + 0.22; return [r * sin(a), y, r * cos(a)]; });
    return part;
  });
  caught(lengths[2]!, 7.6, 8, 15.2, 1.7, -0.45);
  caught(lengths[0]!, 9.4, 8.4, 14.4, 1.35, 0.7);
  const PIN = -0.94, pins = Array.from({ length: PINS }, (_, i) => {
    const pin = joint(body, 0, 0, 0), long = i % 2 ? 5.6 : 8.4;
    pin.plume(gold, 1, [-1.4 * sin(PIN), 0, -1.4 * cos(PIN), 0.85], [long * sin(PIN), 0.5, long * cos(PIN), 0.75]);
    pin.oval(gold, long * sin(PIN), 0.5, long * cos(PIN), i % 2 ? 1.7 : 2.4);
    return pin;
  });

  // ---- The top of it, soft: a lip run down over a face ----
  const head = joint(body, 0, 0, 0), dent = (a: number, v: number, at: number, down: number, w: number, h: number) => exp(-(((a - at) / w) ** 2) - ((v - down) / h) ** 2);
  const hem = (a: number) => FACE - 6 + 3.6 * sin(a * 5 + 0.6) + 2.6 * sin(a * 8 + 2) - 4 * max(0, cos(a)) ** 6;
  head.skin(soft, 84, 34, (u, v) => {
    const a = round(u * TAU), notch = 5.4 * exp(-(((a + 0.72) / 0.42) ** 2)), y = mix(1.6 - notch, -hem(a), v);
    let r = mix(16.4, 17.2, v) + 3.4 * sin(PI * clamp(v * 1.5)) ** 0.8 + 0.7 * sin(a * 9 + 2 * v) * v + (v > 0.94 ? -1.2 : 0);
    // Brow, sockets, cheeks and a chin.
    r += 2.6 * dent(a, v, 0, 0.27, 0.62, 0.075) - 5 * (dent(a, v, 0.4, 0.44, 0.2, 0.09) + dent(a, v, -0.4, 0.44, 0.2, 0.09)) + 2.2 * (dent(a, v, 0.62, 0.62, 0.2, 0.1) + dent(a, v, -0.62, 0.62, 0.2, 0.1)) - 2 * dent(a, v, 0, 0.79, 0.34, 0.07) + 1.8 * dent(a, v, 0, 0.97, 0.3, 0.09);
    return [r * sin(a), y, r * cos(a)];
  }, true);
  // The lip, thick and shining, lower where it has given way; the run from there goes a long way down.
  head.tube(glow, 64, 10, (t) => { const a = round(t * TAU), r = 15.8 + 0.5 * sin(a * 5); return [r * sin(a), 1.5 - 5.4 * exp(-(((a + 0.72) / 0.42) ** 2)), r * cos(a)]; }, (t) => 2.1 + 0.4 * sin(t * TAU * 6));
  head.oval(["#ffdf92", 0.02, 0.12, 1.05, MOLTEN], 0, -3, 0, 14.4, 1.6, 14.4);
  const drip = (a: number, r: number, from: number, long: number, thick: number) => {
    const [x, z] = [sin(a) * r, cos(a) * r];
    head.plume(soft, 0.9, [x * 0.97, from, z * 0.97, thick * 0.6], [x * 1.02, from - long * 0.5, z * 1.02, thick * 0.66], [x * 1.01, from - long, z * 1.01, thick]);
    head.oval(soft, x * 1.01, from - long - thick * 0.3, z * 1.01, thick * 1.12, thick * 1.5, thick * 1.1);
  };
  drip(-0.78, 19.6, -2, 27, 2.3); drip(-0.98, 19, -3, 14, 1.7); drip(1, 19.4, -4, 21, 2); drip(1.3, 19, -3, 11, 1.8); drip(1.62, 18.6, -5, 25, 2);
  // An old nose, and a beard of drips under the lip of the mouth.
  head.plume(soft, 0.9, [0.4, -7.6, 19.4, 1.7], [-0.3, -12, 21.2, 1.9], [-0.6, -16, 22.6, 2.9], [-0.4, -18, 21.8, 2.2]);
  times(7, (i) => { const k = i - 3, a = k * 0.17; head.plume(soft, 0.8, [18 * sin(a), -25.4 + abs(k) * 0.7, 18 * cos(a), 1.7], [18.6 * sin(a * 1.02), -30, 18.6 * cos(a), 1.9], [18 * sin(a * 0.96), -35 - 6 * [0.2, 0.9, 0.4, 1.5, 0.6, 1, 0.1][i]!, 18.4 * cos(a), 0.5]); });
  for (const side of sides) head.plume(soft, 0.7, [side * 1.4, -19.6, 20.6, 1.6], [side * 6, -20.6, 19.8, 1.9], [side * 10, -24.4, 17.4, 1.4], [side * 11, -29, 16.4, 0.4]);
  const EYE = [7, -12.6, 16.4] as const, eyes = joint(head, 0, EYE[1], EYE[2]), lids = sides.map((side) => joint(head, side * EYE[0], EYE[1] + 0.2, EYE[2] + 0.4)), brows = sides.map((side) => joint(head, side * 6.4, -7.4, 18.9));
  sides.forEach((side, i) => {
    head.oval(dark, side * EYE[0], EYE[1], EYE[2] - 0.6, 4.9, 3.9, 2.4, side * 0.12);
    eyes.oval(["#ffd98a", 0.05, 0.2, 1.7, EYES], side * EYE[0] - 0.2, -0.3, 1, 3.5, 2.7, 1.5);
    eyes.oval(ink, side * EYE[0] - 1, -0.4, 2.3, 1.05, 1.9, 0.6);
    lids[i]!.shape(new kit.three.SphereGeometry(1, 20, 8, 0, TAU, 0, PI / 2).scale(5.4, 5, 3.1).rotateX(0.2), honey);
    brows[i]!.plume(["#f3d79a", 0.03, 0.3, 0.16], 0.75, [-side * 5, -0.6, 1.4, 1.5], [0, 0.6, 1, 2.3], [side * 5.2, 0.2, -1.4, 1.9], [side * 7.4, -2.6, -3.4, 0.7]);
  });
  // The mouth: strings of wax across it, and the light of its own fire behind them.
  const mouth = joint(head, 0, -22.6, 18.6);
  mouth.oval(dark, 0, 0, 0, 5.6, 1.5, 1.6);
  mouth.oval(["#ff9a3c", 0.05, 0.3, 1.5, MAW], 0, -0.1, 0.9, 4.2, 0.9, 0.9);
  times(4, (i) => mouth.plume(honey, 0.8, [-3.6 + i * 2.4, 1.6, 1.7, 0.8], [-3.5 + i * 2.35, 0, 2, 0.32], [-3.6 + i * 2.4, -1.6, 1.6, 0.7]));

  // ---- The wick and what burns on it ----
  const wick = joint(head, 0, -2.6, 0), cold = joint(wick, 1, 7, 0), hot = joint(wick, 1, 7, 0);
  wick.plume(fade(ink, ["#ff8a3c", 0.05, 0.4, 1.2, HOT], 5, 9), 1, [0, -1, 0, 1.5], [-0.8, 4, 0, 1.3], [1, 7.6, 0, 1.2], [3, 8.6, 0, 0.8]);
  /** A flame, as high as this over its foot. */
  const tongue = (part: typeof body, paint: Finish, tip: Finish, wide: number, tall: number) => part.tube(fade(paint, tip, tall * 0.24, tall * 0.92), 22, 18, (t) => [0.06 * tall * sin(t * 5.4) * t, tall * (t - 0.12), 0], (t) => max(0.03, wide * 2.12 * t ** 0.62 * (1 - t) ** 1.12));
  tongue(cold, ["#4b8dff", 0.05, 0.3, 0.86, COLD], ["#d3f5ff", 0.05, 0.3, 0.88, COLD], 3.2, 15);
  tongue(hot, ["#ffd873", 0.05, 0.3, 0.88, HOT], ["#ff8a2b", 0.05, 0.3, 0.8, HOT], 4.8, 24);
  // Its heart, where the light comes from.
  tongue(cold, ["#e9fbff", 0.05, 0.3, 1.05, COLD], ["#bfeaff", 0.05, 0.3, 0.8, COLD], 0.6, 5);
  const heart = joint(hot, 0, 1.4, 3.2);
  tongue(heart, ["#fff3c8", 0.05, 0.3, 1.15, HOT], ["#ffdf86", 0.05, 0.3, 0.86, HOT], 2.3, 8);
  // Drops on their way down it, and off it for a blow.
  const drops = Array.from({ length: 3 }, () => { const d = joint(body, 0, 0, 0); d.plume(glow, 1, [0, 4, 0, 0.3], [0, 1, 0, 1.4], [0, -0.6, 0, 1.9], [0, -2, 0, 1]); return d; });

  let lean = 0, high = TALL;
  /** Its middle, `s` up from the dish, and how far over it leans there. The part the face hangs on stays straight. */
  const along = (s: number): readonly [x: number, y: number, turn: number] => {
    const straight = max(6, high - FACE);
    let x = 0, y = -45, turn = 0, left = s;
    for (let from = 0; left > 0; from += LENGTH, left -= LENGTH) { turn = lean * clamp((from + LENGTH / 2) / straight); const step = Math.min(left, LENGTH); x -= sin(turn) * step; y += cos(turn) * step; }
    return [x, y, turn];
  };
  const place = (part: typeof body, s: number, inside = s) => { const [x, y] = along(s), turn = along(inside)[2]; part.position.set(x, y, 0); part.rotation.z = turn; };
  // How far it has gone soft from what it just lost, 0 to 1: it sinks below its new height, bulges, and stands up again. A
  // move burns it by a ninth, and that much less of it was hardly to be seen (from film, 2026-12-24).
  let molten = 0, had = -1, seen = 0;
  const softens = (time: number, left: number): number => {
    const dt = clamp(time - seen, 0, 0.1);
    molten = clamp(molten * exp(-3.4 * dt) + (had < 0 ? 0 : 13 * max(0, had - left)));
    [had, seen] = [left, time];
    return molten;
  };
  kit.moves((now) => {
    const { time, wind, strike, hit, move, blow, tell, flares } = now, down = tell("fallen"), left = tell("health") * (1 - 0.4 * down), gone = 1 - left, flame = tell("flame");
    const drips = move === 0, gutters = move === 1, blazes = move === 2, anger = clamp(max(gone * 1.15, 0.75 * strike, 0.4 * wind)), melts = softens(time, left) * (1 - down);
    // It draws itself up before a blow and bows over it, as soft wax will.
    high = mix(STUMP, TALL, left) * (1 + 0.035 * wind - 0.05 * strike - 0.05 * hit - 0.2 * melts) - 2 * down;
    lean = (0.05 * sin(time * 0.8) + 0.03 * sin(time * 1.9) - (blazes ? 0.42 : 0.26) * wind + (drips ? 0.78 + (blow % 2 ? 0.16 : 0) : blazes ? 0.95 : 0.4) * strike - 0.34 * hit + 0.3 * down) * mix(0.34, 1, left);
    lengths.forEach((part, i) => { const shown = clamp((high - UNDER - i * LENGTH) / LENGTH); part.visible = shown > 0.02; place(part, i * LENGTH, i * LENGTH + 1); part.scale.y = max(0.02, shown); });
    // As the chin comes down on a pin it drops out and is gone in the wax.
    pins.forEach((pin, i) => {
      const at = 1 + i * HOUR, out = clamp((at + FACE - 7.6 - high) / 2.4), [x, y, turn] = along(at), r = girth(at, PIN) * sin(PIN);
      pin.visible = out < 1;
      pin.position.set(x + (r - 7 * out) * cos(turn), y + r * sin(turn) - (y + 41) * out * out, girth(at, PIN) * cos(PIN) + 4 * out);
      pin.rotation.z = turn + 1.5 * out;
    });
    place(head, high);
    const sag = ramp(gone, 0.45, 1);
    head.scale.set(1 + 0.16 * sag + 0.05 * hit + 0.2 * melts, (1 - 0.2 * sag - 0.2 * down) * (1 + 0.05 * wind - 0.05 * hit - 0.16 * melts), 1 + 0.16 * sag + 0.2 * melts);
    head.rotation.y = 0.1 * sin(time * 0.6) - 0.24 * strike;
    heap.scale.set(mix(0.78, 1.13, gone) + 0.16 * melts, mix(0.3, 1.2, ramp(gone, 0, 0.9)) + 0.5 * melts, mix(0.78, 1.13, gone) + 0.16 * melts);
    spill.scale.set(mix(0.5, 1.06, gone), 1, mix(0.5, 1, gone));
    spill.children[0]!.visible = gone > 0.08;

    // The flame: a cold bead, then gold, longer with every Flame. It gutters, and it flares.
    const wave = 1 + 0.07 * sin(time * 9) + 0.05 * sin(time * 23.7), burns = flame <= 0 ? 0 : clamp(0.64 + 0.066 * flame, 0, 2.7) * ramp(flame, 0, 3);
    const low = gutters ? 1 - 0.9 * max(wind, 0) + 0.9 * strike : 1, great = blazes ? 1 + 0.5 * wind + 0.4 * strike : drips ? 1 + 0.12 * strike : 1, alive = (1 - down) * low;
    const size = (max(burns, blazes ? 1.1 * max(wind, strike) : 0) * great + 1.1 * melts) * alive;
    hot.scale.set(max(0.01, size ** 0.8 * (2 - wave)), max(0.01, size * wave), max(0.01, size ** 0.8));
    hot.visible = size > 0.02;
    cold.scale.set(max(0.01, 1.05 * alive), max(0.01, (size > 0.3 ? 0.62 : 1) * alive * wave), max(0.01, 1.05 * alive));
    // Fire stands up whatever the wick does, and streams from a blow.
    const blown = -0.72 * lean + 0.1 * sin(time * 3.3) + (blazes ? 1.05 * strike : 0.2 * strike) - 0.7 * hit - 0.25 * wind;
    hot.rotation.z = blown;
    cold.rotation.z = 0.6 * blown;
    lamps[COLD] = alive;
    lamps[HOT] = clamp(size, 0, 1.25) * (0.94 + 0.06 * wave);
    lamps[MOLTEN] = (0.25 + 0.6 * clamp(size / 1.8) + 0.1 * sin(time * 2.4) * clamp(size) + 0.7 * flares + 0.9 * melts) * (1 - 0.8 * down);
    lamps[MAW] = (0.25 + 0.9 * anger) * (1 - down) * (0.9 + 0.1 * wave);

    // At peace, its lids half down; then less and less so.
    const shut = max(blink(time, 1.3) * (1 - strike), clamp(hit * 1.5), down), open = mix(0.42, 1, ramp(anger, 0.1, 0.8)) * (1 - shut);
    lids.forEach((lid, i) => { lid.rotation.set(mix(1, -0.35, open), 0, sides[i]! * mix(-0.16, 0.34, anger)); });
    eyes.scale.y = max(0.05, mix(0.62, 1.06, anger) * (1 - shut));
    eyes.position.y = EYE[1] - 0.6 * (1 - anger);
    brows.forEach((brow, i) => { brow.rotation.z = sides[i]! * (mix(-0.3, 0.52, anger) - 0.3 * hit - 0.5 * down); brow.position.y = -7.4 + mix(0.9, -1.6, anger) + 0.8 * hit; });
    const agape = clamp(0.02 + 0.55 * ramp(gone, 0.2, 0.9) + (gutters ? 1 * strike : 0.7 * strike) + 0.4 * hit + 0.05 * sin(time * 1.3));
    mouth.scale.set(mix(1, gutters ? 0.72 : 0.94, agape), mix(0.62, 2.7, agape), 1);
    mouth.position.y = -22.6 - 0.8 * agape;

    drops.forEach((drop, i) => {
      // One falls down it every few breaths, slower as it cools.
      const go = (time * 0.21 + i / 3) % 1, a = [-0.55, 0.52, 0.12][i]!, s = max(1, mix(high - FACE - 3, 4, go * go)), [x, y, turn] = along(s), r = girth(s, a) + 0.5;
      drop.position.set(x + r * sin(a) * cos(turn), y + r * sin(a) * sin(turn), r * cos(a));
      drop.rotation.z = turn;
      drop.scale.setScalar(max(0.01, ramp(go, 0, 0.12) * (1 - ramp(go, 0.86, 1)) * (high > FACE + 10 ? 0.9 : 0) * (1 - down)));
    });
  });
  kit.stance = ({ time, wind, strike, hit }) => {
    body.rotation.set(0.05, -0.3 + 0.03 * sin(time * 0.7) - 0.1 * strike, -0.02 * wind + 0.05 * strike - 0.07 * hit);
    body.position.set(4 * hit - 5 * strike, 0, 0);
  };
};
