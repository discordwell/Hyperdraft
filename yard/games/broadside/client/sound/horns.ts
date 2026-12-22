// The horns. A car's horn is two notes, F and A, and every horn on every ship here is one or both of them or a note
// that sits with them; the music is in F for the same reason. Yours begins as that car's horn and goes on down the
// hull: each horn is bigger and lower than the last, and each is also a gun.

import type { Points } from "./kit.ts";
import { Bench, away, hz, line, mix, struck, wave } from "./kit.ts";

/** One horn blown. `big`: 0 a scooter's, 1 a ship's. */
type Horn = { readonly at: number; readonly off: number; readonly note: number; readonly big: number; readonly loud: number; readonly nasal?: number; readonly bend?: Points; readonly shake?: number };

export const REED = (k: number): number => (k <= 9 ? k ** -0.45 : 9 ** -0.45 * (9 / k) ** 1.7) * (k === 1 ? 0.8 : 1);

/** The mouth a few horns blow through: two notes in one mouth growl a third, two octaves down. */
export function mouth(b: Bench, big: number, to: AudioNode): AudioNode {
  const out = b.filter("highpass", mix(190, 26, big), 0.6, to);
  const grit = b.strain(mix(1.7, 1.3, big), out, 0.3);
  return b.gain(0.42, grit);
}

/** Air through one horn: late to its note and sagging off it when the air goes. */
export function blow(b: Bench, h: Horn, to: AudioNode, reed: PeriodicWave): void {
  const f = hz(h.note) * 2 ** (b.between(-5, 5) / 1200);
  const speak = mix(0.012, 0.075, h.big);
  const let_go = mix(0.03, 0.16, h.big);
  const nasal = h.nasal ?? 0;
  const amp = b.gain(0, to);
  const settled = h.at + speak + 0.1;
  line(amp.gain, [[h.at, 0], [h.at + speak, h.loud * 1.6], [settled, h.loud * 0.6], [Math.max(settled + 0.01, h.off), h.loud * 0.74], [Math.max(settled + 0.01, h.off) + let_go, 0]]);
  const bell = b.filter("peaking", b.vary(mix(2500, 640, h.big), 0.12), mix(1.4, 0.9, h.big), amp, mix(9, 6, h.big) + nasal * 8);
  const throat = nasal > 0 ? b.filter("bandpass", 1500, 0.5 + nasal, bell) : bell;
  const open = b.filter("lowpass", f, 0.8, throat);
  const wide = Math.min(15000, f * mix(11, 26, h.big));
  line(open.frequency, [[h.at, f * 1.5], [h.at + speak * 1.3, wide], [h.off, wide * 0.7], [h.off + let_go, f * 1.2]]);
  const apart = mix(3, 7, h.big);
  const shake = h.shake === undefined ? null : b.gain(0, amp);
  if (shake !== null && h.shake !== undefined) {
    shake.disconnect();
    line(shake.gain, [[h.at, 0], [h.at + 0.2, 0], [h.at + 0.5, h.shake]]);
    b.osc("sine", 5.6, h.at, h.off + let_go, shake);
  }
  for (const side of [-1, 1]) {
    const o = b.osc(reed, f, h.at, h.off + let_go + 0.02, open);
    line(o.detune, h.bend ?? [[h.at, -190 + side * apart], [h.at + speak * 1.1, side * apart], [h.off, side * apart - 6], [h.off + let_go, -170]]);
    shake?.connect(o.detune);
  }
}

/** The gun behind the horn: a crack, a chest-deep push that comes to rest on F, and smoke rolling out. */
export function gun(b: Bench, at: number, big: number, loud: number, to: AudioNode): void {
  const crack = b.gain(0, to);
  line(crack.gain, [[at, 0], [at + 0.002, loud * 1.5], [at + mix(0.02, 0.04, big), loud * 0.3], [at + mix(0.05, 0.2, big), 0]]);
  const dull = b.filter("lowpass", 6000, 0.7, b.filter("highpass", 300, 0.5, crack));
  line(dull.frequency, [[at, mix(7000, 5200, big)], [at + mix(0.03, 0.12, big), mix(900, 260, big)]]);
  b.noise(at, at + 0.25, dull);
  if (big < 0.2) return;
  const push = b.gain(0, to);
  const long = mix(0.16, 0.85, big);
  line(push.gain, [[at, 0], [at + 0.006, loud * 1.25], [at + long * 0.3, loud * 0.6], [at + long, 0]]);
  const o = b.osc("sine", 100, at, at + long + 0.01, push);
  line(o.frequency, [[at, mix(210, 150, big)], [at + 0.05, mix(110, 62, big)], [at + long * 0.6, mix(87.3, 43.65, big)]]);
  const roll = b.gain(0, to);
  line(roll.gain, [[at, 0], [at + 0.03, loud * 0.9], [at + long * 0.5, loud * 0.35], [at + long * 1.6, 0]]);
  b.noise(at, at + long * 1.6, b.filter("lowpass", mix(420, 150, big), 0.8, roll), 0.5);
}

/** Thunder after the horns have stopped: the low end finding its way out between the buildings. */
function thunder(b: Bench, at: number, secs: number, loud: number, to: AudioNode): void {
  const g = b.gain(0, to);
  const lumps: [number, number][] = [[at, 0], [at + 0.12, loud]];
  for (let t = 0.12; t < secs; t += b.between(0.09, 0.24)) lumps.push([at + t, loud * b.between(0.35, 1) * (1 - t / secs) ** 1.6]);
  line(g.gain, [...lumps, [at + secs, 0]]);
  b.noise(at, at + secs, b.filter("lowpass", 95, 1.1, g), 0.4);
}

/** Where a honk goes off: into the street, all of it leaned on, so a small speaker still says there is a low end. */
function yard(b: Bench, wet: number, crowd: number, to: AudioNode = b.out): GainNode {
  const lean = b.gain(mix(0.6, 0.24, crowd), b.strain(1.7, to));
  const out = b.gain(1, lean);
  out.connect(b.room("street", wet, lean));
  return out;
}

// ---------------------------------------------------------------------------
// Yours.

/** What is loaded: 1 the small horns that need no card, 2 to 4 a side with one, two, three horns, 5 three and door to door. */
export type Size = 1 | 2 | 3 | 4 | 5;

/** Down the hull, horn by horn: the car's two notes first, and then what it is bolted to. */
const HULL = [[65, 0.22], [69, 0.2], [60, 0.34], [57, 0.42], [53, 0.52], [48, 0.62], [45, 0.7], [41, 0.8], [36, 0.9], [29, 1]] as const;
const COUNT: Readonly<Record<Size, number>> = { 1: 2, 2: 3, 3: 5, 4: 8, 5: 10 };
const HOLD: Readonly<Record<Size, number>> = { 1: 0.15, 2: 0.36, 3: 0.55, 4: 0.85, 5: 1.35 };
export const HONK_MS: Readonly<Record<Size, number>> = { 1: 800, 2: 1700, 3: 2600, 4: 3800, 5: 5600 };

export function honk(ctx: BaseAudioContext, seed: number, take: number, size: Size, both: boolean): void {
  const b = new Bench(ctx, seed, away(ctx, HONK_MS[size] + (both ? 200 : 0), 0.45));
  const big = (size - 1) / 4;
  // A big one begins as loud as a car, and by the last horn it is as loud as a ship.
  const swell = b.gain(1);
  const out = yard(b, mix(0.1, 0.5, big), big, swell);
  const reed = wave(ctx, 40, REED, b.rng);
  const horns: Horn[] = [];
  const guns: { readonly at: number; readonly big: number }[] = [];
  // One take in three goes off from the stern, and the car's horn is the last to hear of it.
  const upward = size > 2 && take % 3 === 2;
  const step = b.vary(mix(0.075, 0.09, big), 0.1);
  // The other side of the ship is a beat behind, and adds the D that makes a chord of six notes: a train's.
  for (const side of both ? [0, 1] : [0]) {
    const late = side * step * 0.5;
    for (let i = 0; i < COUNT[size]; i++) {
      const [note, weight] = HULL[i]!;
      const place = Math.max(0, i - 1);
      const at = 0.004 + late + (upward ? COUNT[size] - 2 - place : place) * step * (1 - 0.02 * i) * b.between(0.94, 1.06);
      const up = size === 1 ? 12 : 0;
      const other = side === 1 ? (note === 65 ? 72 : note === 69 ? 74 : note === 57 ? 62 : note) : note;
      horns.push({ at, off: 0, note: other + up, big: size === 1 ? 0.05 : weight, loud: mix(0.8, 1.2, weight) });
      if (i !== 1) guns.push({ at: at + b.between(0, 0.012), big: size === 1 ? 0.1 : weight });
    }
  }
  const last = Math.max(...horns.map((h) => h.at));
  line(swell.gain, [[0, upward ? 0.75 : mix(1, 0.4, big)], [last, 1]]);
  const off = last + HOLD[size] * b.between(0.9, 1.12);
  // Three mouths, so that ten notes stay ten notes: the car's, the ship's, and the ones under the water.
  const duck = b.gain(1, out);
  const pipes = [mouth(b, 0.05, b.gain(mix(1, 0.85, big), duck)), mouth(b, 0.5, b.gain(0.8, duck)), mouth(b, 1, b.gain(1.1, duck))] as const;
  // Every gun knocks the breath out of the horns already blowing, so a side is heard horn by horn.
  if (size > 2) line(duck.gain, [[0, 1], ...guns.map((g) => g.at).sort((x, y) => x - y).filter((t, i, all) => i > 0 && t - all[i - 1]! > 0.02).flatMap((t): Points => [[t - 0.006, 0.95], [t + 0.006, 0.4], [t + 0.05 * (both ? 0.6 : 1), 0.9]])]);
  // One take of the two-note sizes is a beep-beep.
  const twice = size <= 2 && take % 3 === 1;
  for (const h of horns) {
    const end = off + h.big * 0.1 + b.between(0, 0.02);
    const pipe = pipes[h.big < 0.3 ? 0 : h.big < 0.6 ? 1 : 2];
    if (twice) blow(b, { ...h, off: h.at + 0.085 }, pipe, reed);
    blow(b, { ...h, at: twice ? h.at + 0.16 : h.at, off: twice ? end + 0.1 : end }, pipe, reed);
  }
  const fire = b.strain(1.2, b.gain(mix(0.35, 1, big), out));
  for (const g of guns) gun(b, g.at, g.big, mix(0.35, 0.75, g.big), fire);
  if (size >= 4) thunder(b, off + 0.1, mix(1.2, 2.6, big), 0.9, out);
  // One small horn at the stern, which was not listening.
  if (size === 5 && take % 3 === 1) {
    const pipe2 = mouth(b, 0.1, b.gain(0.75, out));
    for (const note of [77, 81]) blow(b, { at: off + 1.55, off: off + 1.66, note, big: 0.03, loud: 0.8 }, pipe2, reed);
  }
}

// ---------------------------------------------------------------------------
// Everybody else's.

type Call = {
  /** When, for how long, which notes, how loud. */
  readonly blows: readonly (readonly [at: number, secs: number, notes: readonly number[], loud?: number])[];
  readonly big: number;
  readonly gun: number;
  readonly ms: number;
  readonly level: number;
  readonly nasal?: number;
  readonly bend?: (at: number, off: number) => Points;
  readonly shake?: number;
  /** How few overtones it has: 0 a car's, 1 a hoot. */
  readonly soft?: number;
};

const level = (cents: number) => (at: number, off: number): Points => [[at, cents - 120], [at + 0.03, cents], [off, cents], [off + 0.05, cents - 60]];

export const DRIVERS = {
  /** Nasal, twice, in a hurry. */
  courier: { blows: [[0, 0.07, [74]], [0.115, 0.09, [74]]], big: 0.02, nasal: 1.4, gun: 0.12, ms: 900, level: -8 },
  /** A Sunday driver's: the two notes people call a neighbour with, and sorry to bother you. */
  sunday: { blows: [[0, 0.13, [72], 0.8], [0.22, 0.26, [69], 0.6]], big: 0.24, soft: 0.8, gun: 0.3, ms: 1400, level: -7 },
  /** A bicycle's bell, and a horn he found. */
  paper: { blows: [[0.3, 0.09, [81], 0.8]], big: 0, nasal: 0.9, gun: 0.16, ms: 1200, level: -8 },
  /** Ah-OO-gah. */
  camper: { blows: [[0, 0.95, [65]]], big: 0.2, nasal: 0.5, gun: 0.5, ms: 2100, level: -5, bend: (at) => [[at, -1300], [at + 0.17, -1050], [at + 0.3, -20], [at + 0.42, 0], [at + 0.68, 30], [at + 0.98, -1500]] },
  /** A rubber bulb, squeezed twice. */
  milk: { blows: [[0, 0.09, [57]], [0.17, 0.17, [53]]], big: 0.18, nasal: 1, gun: 0, ms: 1000, level: -9 },
  /** Leaning on it. */
  tailgater: { blows: [[0, 0.09, [69, 72]], [0.15, 0.09, [69, 72]], [0.3, 0.85, [69, 72]]], big: 0.1, nasal: 0.3, gun: 0.45, ms: 2300, level: -5 },
  /** Flat, both times. */
  bus: { blows: [[0, 0.2, [58, 62]], [0.31, 0.36, [58, 62]]], big: 0.5, soft: 0.25, gun: 0.65, ms: 2100, level: -4, bend: level(-32) },
  /** The children on the back seats, who each have one from a party. */
  trailer: { blows: [[0, 0.12, [84], 0.8], [0.09, 0.16, [79], 0.7], [0.2, 0.11, [81], 0.9]], big: 0, nasal: 1.8, gun: 0.1, ms: 900, level: -10, bend: (at, off) => [[at, -500], [at + 0.05, 40], [off, 90], [off + 0.04, -700]] },
  /** Air, and a lot of it. */
  rig: { blows: [[0, 0.24, [46, 53, 58, 62]], [0.4, 1.15, [46, 53, 58, 62]]], big: 0.75, gun: 0.9, ms: 3400, level: -2, bend: (at, off) => [[at, -420], [at + 0.13, -10], [off, -14], [off + 0.16, -520]] },
  /** What the rig pulls has one of its own, for backing up. */
  load: { blows: [[0, 0.34, [41, 48]]], big: 0.7, soft: 0.3, gun: 0.7, ms: 2000, level: -5 },
  /** The house on the truck: somebody rings the bell first. */
  house: { blows: [[0.85, 1.25, [41, 48, 53, 57]]], big: 0.85, gun: 0.95, ms: 3900, level: -2 },
  /** Chrome, three notes, and the last one is held for the cameras. */
  gloria: { blows: [[0, 0.12, [72]], [0.14, 0.12, [77]], [0.28, 1.25, [72, 77, 81]]], big: 0.08, nasal: 0.15, soft: 0.15, gun: 0.6, ms: 3200, level: -4, shake: 14 },
} as const satisfies Record<string, Call>;
export type Driver = keyof typeof DRIVERS;

/** A driver's horn, from `at` on. */
function call(b: Bench, who: Driver, at: number, loud: number, to: AudioNode): void {
  const c: Call = DRIVERS[who];
  const soft = c.soft ?? 0;
  const reed = wave(b.ctx, 32, (k) => REED(k) * (soft > 0 ? k ** (-1.5 * soft) : 1), b.rng);
  const here = b.gain(loud, to);
  const pipe = mouth(b, c.big, here);
  const pace = b.between(0.95, 1.06);
  const tune = b.between(-7, 7);
  for (const [t, secs, notes, l = 1] of c.blows) {
    const from = at + 0.004 + t * pace;
    const off = from + secs * b.between(0.92, 1.1);
    const bend = c.bend?.(from, off).map(([x, v]) => [x, v + tune] as const);
    for (const note of notes)
      blow(b, { at: from + b.between(0, 0.01), off, note, big: c.big, loud: l, ...(c.nasal === undefined ? {} : { nasal: c.nasal }), ...(bend === undefined ? {} : { bend }), ...(c.shake === undefined ? {} : { shake: c.shake }) }, pipe, reed);
    if (c.gun > 0) gun(b, from + 0.01, c.gun, mix(0.2, 0.75, c.gun), b.gain(l, here));
  }
  if (who === "house") for (const [t, f] of [[0, hz(81)], [0.36, hz(77)]] as const) b.play(struck(b, { freq: f, ratios: [1, 2, 3.01, 4.2], ring: 1.6, secs: 1.5, hard: 0.35 }), at + t, b.gain(0.5, here));
  if (who === "paper") for (let i = 0; i < 9; i++) b.play(struck(b, { freq: hz(i % 2 === 0 ? 93 : 96), ratios: [1, 2.71, 5.1], ring: 0.5, secs: 0.5, hard: 0.5 }), at + i * 0.034 + (i > 4 ? 0.06 : 0), b.gain(0.32, here));
  if (who === "milk") for (let i = 0; i < 7; i++) b.play(struck(b, { freq: b.between(1900, 3300), ratios: [1, 2.3, 4.1], ring: 0.22, secs: 0.25, hard: 0.6 }), at + 0.02 + b.between(0, 0.5), b.gain(b.between(0.05, 0.2), here));
  if (who === "gloria") for (const [i, n] of [84, 89, 93, 96].entries()) b.play(struck(b, { freq: hz(n), ratios: [1, 2.76, 5.4], ring: 1.1, secs: 1, hard: 0.3 }), at + 0.3 + i * 0.045, b.gain(0.1, here));
}

export function driver(ctx: BaseAudioContext, seed: number, who: Driver): void {
  const b = new Bench(ctx, seed, away(ctx, DRIVERS[who].ms, 0.5));
  call(b, who, 0, 1, yard(b, mix(0.14, 0.4, DRIVERS[who].big), DRIVERS[who].big * 0.7));
}

/** The worst traffic jam there has ever been, and all of it is pleased: yours first, and then everybody answers. */
export const JAM_MS = 9000;
export function jam(ctx: BaseAudioContext, seed: number): void {
  const b = new Bench(ctx, seed, away(ctx, JAM_MS, 0.62));
  const out = yard(b, 0.45, 1);
  const near = b.gain(0.9, out);
  const reed = wave(ctx, 40, REED, b.rng);
  const pipes = [mouth(b, 0.05, near), mouth(b, 1, near)] as const;
  HULL.forEach(([note, big], i) => {
    const at = 0.004 + Math.max(0, i - 1) * 0.07;
    blow(b, { at, off: 1.5 + big * 0.1, note, big, loud: 1 }, pipes[big < 0.5 ? 0 : 1], reed);
    if (i !== 1) gun(b, at, big, 0.5, near);
  });
  const all = Object.keys(DRIVERS) as Driver[];
  let t = 2;
  for (let i = 0; i < 26; i++) {
    call(b, i < all.length ? all[i]! : all[Math.floor(b.rng() * all.length)]!, t, mix(0.3, 0.75, b.rng()) * (i < all.length ? 0.9 : 0.6), out);
    t += Math.max(0.05, 0.52 - i * 0.045) * b.between(0.7, 1.3);
  }
}
