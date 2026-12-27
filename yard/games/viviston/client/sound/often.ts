// The four a player hears a hundred times in a run, each to be known with closed eyes (asked for so, 2026-12-24). Each is one gesture of one material, and the same
// gesture whoever it is done to; whose ship it is, is heard in what answers.
//   the hand       flesh: fingers come down on a hull one after another, and skin draws tight over it, higher and higher, and holds still
//   the hull       plate: it complains in slips that ring, and buckles; the nearer it is to breaking the longer it complains after that, and at last it does not come to rest
//   the container  hollow steel, forty tons of it: one edge, then all of it, its air, the bars of its doors; and the rib that has it now
//   the break      it tears, faster and faster, and is cut off; then nothing; then small pieces, fewer and fewer

import { TEARS as HAULED } from "../../look/hauled.ts";
import type { People } from "../peoples.ts";
import { rubs, trembles } from "./bites.ts";
import type { Drawn } from "./flesh.ts";
import { grains, gust, hit, stretch, strike, thud } from "./flesh.ts";
import type { Bench, Points, Struck } from "./kit.ts";
import { BAR, PLATE, along, fall, line, mix, struck } from "./kit.ts";
import { flurry, grind, near, shield, shutters, sings, tock, tone } from "./them.ts";

/** When in its sound a hand is shut on what it holds, when a hull gives, and when all of a container stands, or of a wreck: the page says when that is seen, and the sound is laid so that both are one (`lands` in mouth.ts). s */
export const MEETS = { hand: 0.15, hull: 0.24, box: 0.12, /** What is left of a ship, `stows.wreck` in bays.ts: its second end comes down with all its weight. */ wreck: 0.093, /** A ship that is dragged falls off the rib (`drags` in deeds.ts). */ drag: 0.14, /** A slab of stone that slides is at its place (`stone.slides` in deeds.ts). */ slab: 0.9 } as const;

/** Something that gives by slips, each of which rings as `of` does. `slips`: how many a second; `high`: how much higher than it is. */
export function creaks(b: Bench, at: number, high: Points, slips: Points, loud: Points, of: Struck, out: AudioNode): void {
  const one = struck(b, of), secs = high.at(-1)![0];
  for (let t = 0; t < secs; ) {
    b.play(one, at + t, b.gain(along(loud, t) * b.between(0.5, 1), out), along(high, t) * b.between(0.97, 1.03));
    t += b.between(0.75, 1.25) / Math.max(6, along(slips, t));
  }
}

// ---------------------------------------------------------------------------
// A hand of hers.

/** One finger, or the ball of the hand, comes down on a hull: soft, and with a little air under it. */
function lies(b: Bench, at: number, f: number, loud: number, out: AudioNode): void {
  thud(b, at, f, f * 0.6, 0.075, 0.7 * loud, out);
  gust(b, [[at, 0], [at + 0.003, 1.1 * loud], [at + 0.02, 0.5 * loud], [at + 0.055, 0]], "bandpass", [[at, 1050], [at + 0.055, 520]], 0.8, out);
}
/** What answers under the hand: a hull with a palm on it, which does not ring. `f` 1 for a small one, less for one that is great. */
type Answers = (b: Bench, at: number, f: number, take: number, out: AudioNode) => void;
const UNDER: Readonly<Record<People, Answers>> = {
  melk: (b, at, f, take, out) => {
    const dull = b.filter("lowpass", 900, 0.6, out);
    strike(b, at, 0.55, { freq: (150 + take * 9) * f, ratios: PLATE.slice(0, 6), ring: 0.14 / f, secs: 0.2 / f, hard: 0.22 }, dull);
  },
  bitaxi: (b, at, f, take, out) => {
    tock(b, at, (330 + take * 24) * f, 0.55, out); tock(b, at + 0.045, 262 * f, 0.4, out);
    flurry(b, at + 0.05, at + 0.3 / f, Math.round(9 / f), 0.22, out);
  },
  court: (b, at, f, _take, out) => { shutters(b, at, 0.22, out); tone(b, at + 0.03, at + 0.3 / f, 0.2, out); },
};
/** Her hand closes. Their shield lets it in, humming, and slower, until it is through; then four fingers and the thumb, and skin that draws over the hull until it is tight. */
function closes(b: Bench, take: number, whose: People, great: boolean, out: AudioNode): void {
  const g = near(b, great ? 0.2 : 0.12, out), at = MEETS.hand, f = great ? 0.52 : 1, tight = great ? 0.92 : 0.4;
  // On its way: her tendon, and the shield round her fingers.
  stretch(b, 0, at, [[0, 200 * mix(1, f, 0.5)], [at, 430 * mix(1, f, 0.5)]], [[0, 40], [at, 170]], 0.32, g);
  shield(b, [[0, 104 * mix(1, f, 0.4)], [at, 92 * mix(1, f, 0.4)]], [[0, 24], [at, 9]], [[0, 0], [0.05, 0.3], [at - 0.02, 0.26], [at, 0]], g);
  // The palm, then finger after finger: quick on a small one, on a great one each has a way to go.
  thud(b, at, 176 * f, 78 * f, great ? 0.24 : 0.12, great ? 1.15 : 0.8, g);
  lies(b, at, 210 * mix(1, f, 0.6), 0.8, g);
  const each = great ? 0.075 : 0.026;
  for (let i = 0; i < 4; i++) lies(b, at + (i + 1) * each * b.between(0.9, 1.1), (238 - i * 9 + take * 8) * mix(1, f, 0.6), (i === 3 ? 0.95 : 0.6) * (great ? 0.8 : 1), g);
  UNDER[whose](b, at + 0.004, f, take, g);
  // And tighter, and higher, until nothing moves any more. It ends there: what is held is still.
  const from = at + each * 3, until = at + tight, low = great ? 230 : 380, high = great ? 560 : 980;
  rubs(b, [[from, 0], [mix(from, until, 0.35), 0.55], [until - 0.03, 1], [until, 0]], [[from, low], [until, high + take * 40]], g, great ? 15 : 26);
  stretch(b, from + 0.03, until - from - 0.03, [[0, low * 0.8], [until - from - 0.03, high * 0.75 + take * 24]], [[0, 26], [(until - from) * 0.7, great ? 90 : 130], [until - from - 0.03, great ? 130 : 190]], 0.72, g);
  if (great) {
    trembles(b, [[at + 0.2, 0], [until - 0.1, 0.7], [until, 0]], 50 + take * 2, g);
    // It has a weight that she has to take in the shoulder.
    fall(b.osc("sine", 61, at, at + 0.7, (() => { const s = b.gain(0, g); line(s.gain, [[at, 0], [at + 0.03, 0.6], [at + 0.3, 0.25], [at + 0.7, 0]]); return s; })()).frequency, at, 61, 44, 0.2);
  }
}

// ---------------------------------------------------------------------------
// A hull in her hands.

/** How near it is to breaking once it has given: far from it, half way, and so near that one more hand like this would do it. */
export type Nears = 1 | 2 | 3;
/** And 0: with this it breaks, so it is heard to be pressed, and all after that is the break. */
type Presses = 0 | Nears;
/** What each people's hull is made of, as it slips: thick plate; bone as thin as a wing; slate without a seam. */
const SLIPS: Readonly<Record<People, Struck>> = {
  melk: { freq: 262, ratios: PLATE.slice(0, 9), ring: 0.11, secs: 0.15, hard: 0.52 },
  bitaxi: { freq: 390, ratios: [1, 2.76, 3.93, 6.4], ring: 0.06, secs: 0.09, hard: 0.55 },
  court: { freq: 330, ratios: [1, 1.51, 2.62, 4.4], ring: 0.05, secs: 0.08, hard: 0.4 },
};
/** How long it goes on after it has given; one that breaks does so for as long as it takes until it tears (`hurt` in fight/play.ts). s */
const COMPLAINS = { 0: 0.19, 1: 0.4, 2: 0.52, 3: 0.86 } as const;
/** It gives, all at once: a flat piece of it jumps to the other side, and is bent from now on. */
function buckles(b: Bench, at: number, f: number, loud: number, out: AudioNode): void {
  const s = b.play(struck(b, { freq: 171 * f, ratios: PLATE.slice(0, 8), ring: 0.3, secs: 0.42, hard: 0.42 }), at, b.gain(0.8 * loud, out));
  line(s.playbackRate, [[at, 1.42], [at + 0.045, 1], [at + 0.4, 0.93]]);
  thud(b, at, 150 * f, 66 * f, 0.13, 0.6 * loud, out);
}
function bends(b: Bench, take: number, whose: People, nears: Presses, out: AudioNode): void {
  const g = near(b, 0.14, out), hard = b.strain(1.7, g), at = MEETS.hull, long = COMPLAINS[nears], end = at + long, f = whose === "melk" ? 1 : whose === "bitaxi" ? 1.5 : 1.15, more = Math.max(0, nears - 1), up = 1 + take * 0.05;
  // It is asked for more than it was built for, and says so, higher the harder it is pressed.
  creaks(b, 0, [[0, 0.72 * up], [at, (nears === 0 ? 2.1 : 1.16 + 0.12 * more) * up]], [[0, 30], [at, nears === 0 ? 170 : 105]], [[0, 0.25], [at * 0.8, 0.8], [at, 0.9]], SLIPS[whose], hard);
  // After it: at rest at first; half way it gives a second time; and at the end it goes on, higher and faster, and nothing of that comes to rest.
  const way: Points = nears === 0 ? [[0, 1.75 * up], [long, 2.7 * up]] : nears === 1 ? [[0, 1 * up], [long, 0.62 * up]] : nears === 2 ? [[0, 1.12 * up], [long * 0.45, 0.92 * up], [long, 0.7 * up]] : [[0, 1.02 * up], [long * 0.3, 1.1 * up], [long, 1.95 * up]];
  creaks(b, at + 0.03, way.map(([t, v]) => [t * ((long - 0.03) / long), v] as const), nears === 0 ? [[0, 110], [long, 200]] : nears === 3 ? [[0, 34], [long * 0.5, 48], [long, 150]] : [[0, 50], [long * 0.5, 22], [long, 9]], nears === 0 ? [[0, 0.8], [long, 1.1]] : nears === 3 ? [[0, 0.65], [long * 0.6, 0.6], [long - 0.05, 1]] : [[0, 1], [long * 0.6, 0.85], [long, 0.5]], SLIPS[whose], hard);
  if (whose === "melk") {
    // Its voice: long plate that is bent, low, and it slides as it goes.
    grind(b, nears === 3 ? [[0.01, 74 * up], [at, 128 * up], [at + 0.2, 104 * up], [end, 196 * up]] : [[0.01, 70 * up], [at, (nears === 0 ? 190 : 118) * up], [end, (nears === 0 ? 300 : 56) * up]], nears === 0 ? [[0.01, 0], [at, 0.7], [end - 0.01, 0.9], [end, 0]] : nears === 3 ? [[0.01, 0], [at, 0.75], [at + 0.2, 0.55], [end - 0.04, 0.95], [end, 0]] : [[0.01, 0], [at, 0.7], [at + long * 0.4, 0.42], [end, 0]], g);
    buckles(b, at, 1 * up, 1, hard);
    if (nears >= 2) buckles(b, at + (nears === 2 ? 0.2 : 0.13), 1.24 * up, 0.62, hard);
    if (nears === 3) for (const [t, r] of [[0.3, 1.5], [0.52, 1.7], [0.68, 1.95], [0.79, 2.2]] as const) strike(b, at + t, 0.42, { freq: 262 * r * up, ratios: PLATE.slice(0, 5), ring: 0.09, secs: 0.16, hard: 0.6 }, g);
  } else if (whose === "bitaxi") {
    // Bones, close together: they sing as they bend, and one goes, or some of them.
    sings(b, nears === 3 ? [[0.01, 760 * up], [at, 1040 * up], [at + 0.2, 980 * up], [end, 1560 * up]] : [[0.01, 740 * up], [at, 1010 * up], [end, 690 * up]], nears === 3 ? [[0.01, 0], [at, 0.3], [end - 0.04, 0.42], [end, 0]] : [[0.01, 0], [at, 0.3], [at + long * 0.5, 0.14], [end, 0]], g);
    thud(b, at, 190, 92, 0.1, 0.5, hard);
    for (let i = 0; i < [2, 4, 8][more]!; i++) tock(b, at + (nears === 3 ? long * (1 - (1 - i / 8) ** 1.7) : i * 0.085) * b.between(0.92, 1.08), 540 * 0.88 ** i * up, (0.95 - i * 0.07), i < 2 ? hard : g);
  } else {
    // Its one tone is pressed off its place, by so much, and beats against where it was.
    const off = [4, 9, 17][more]!;
    tone(b, 0.02, end, 0.46, out);
    for (const [r, l] of [[2, 0.34], [3, 0.3], [4, 0.18], [6, 0.1]] as const) line(b.osc("sine", 55 * r, 0.02, end + 0.01, (() => { const s = b.gain(0, g); line(s.gain, [[0.02, 0], [at, 0.75 * l], [end - 0.03, nears === 3 ? 0.95 * l : 0.2 * l], [end, 0]]); return s; })()).frequency, [[0.02, 55 * r], [at, 55 * r + off], [end, 55 * r + (nears === 3 ? 1.7 * off : 0)]]);
    shutters(b, at, 0.9, g); if (nears >= 2) shutters(b, at + 0.17, 0.6, g);
    thud(b, at, 128, 58, 0.14, 0.7, hard);
  }
}

// ---------------------------------------------------------------------------
// A container.

/** It is set down: `inside`, in a cubicle of hers, on a rib; or before her on her back, where it blocks. */
function stands(b: Bench, take: number, inside: boolean, out: AudioNode): void {
  const g = near(b, inside ? 0.16 : 0.24, out), f = 1 + (take - 1) * 0.05, at = MEETS.box;
  // All its air answers, and that is what one knows it by: a box, closed, and as long as a house.
  const air = b.filter("peaking", 172 * f, 4, b.filter("peaking", 516 * f, 4, g, 10), 7);
  // One corner is there first, and the rest of it tips down after that.
  strike(b, 0, 1.15, { freq: 540 * f, ratios: PLATE.slice(0, 7), ring: 0.05, secs: 0.1, hard: 0.72 }, g);
  thud(b, 0, 165 * f, 98 * f, 0.05, 0.45, g);
  stretch(b, 0.02, at - 0.03, [[0, 330 * f], [at - 0.03, 190 * f]], [[0, 60], [at - 0.03, 120]], 0.3, air);
  strike(b, at, 1, { freq: 172 * f, ratios: [1, 1.52, 2.09, 3, 3.4, 4.3, 5.6, 7.2], ring: 0.24, secs: 0.4, hard: 0.62 }, air);
  gust(b, [[at, 0], [at + 0.002, 1], [at + 0.03, 0.3], [at + 0.07, 0]], "bandpass", [[at, 1300], [at + 0.07, 500]], 0.7, air);
  thud(b, at, 104 * f, 47, 0.24, 1.15, g);
  // The two bars of its doors fall to, one after the other, when all of it is at rest already.
  for (const [i, t] of BARS.entries()) {
    const to = at + t * b.between(0.97, 1.03), l = 1.9 - i * 0.25;
    strike(b, to, l, { freq: (1240 - i * 260) * f, ratios: PLATE.slice(0, 6), ring: 0.09, secs: 0.15, hard: 0.8 }, g);
    strike(b, to + 0.021, 0.6 * l, { freq: (1710 - i * 330) * f, ratios: PLATE.slice(0, 4), ring: 0.05, secs: 0.09, hard: 0.8 }, g);
    thud(b, to, 210 * f, 120, 0.05, 0.4 * l, air);
  }
  // And what bears it now goes down by a hair, and has it.
  if (inside) thud(b, at + 0.03, 68 * f, 34, 0.3, 0.55, g);
}
/** Seconds after it stands until the bars of its doors fall to. */
const BARS = [0.36, 0.6] as const;

// ---------------------------------------------------------------------------
// A ship that breaks.

/** It tears for so long, and is cut off as it comes in two in the hands that broke it; for so long nothing is heard, while the hand that has it takes its weight; and then the small pieces, one by one, before it lies in her and after. s */
export const TEARS = HAULED.held, STILL = 0.34, PIECES = TEARS + STILL;
/** It tears along itself, faster and faster: `n` places in it go, each sooner after the one before. */
const goes = (n: number): readonly number[] => Array.from({ length: n }, (_, i) => TEARS * (1 - (1 - i / n) ** 1.6));
/** Sheet that is torn: a rasp whose teeth come quicker and higher until there is no more of it. It climbs all the way, from the depth of the hull to a shriek: by that one knows it from whatever else is of iron (asked for so, 2026-12-24). */
function rips(b: Bench, low: number, high: number, loud: number, out: AudioNode): void {
  const chop = b.gain(0.5, out), teeth = b.osc("sawtooth", 30, 0, TEARS + 0.01, b.into(0.5, chop.gain)), all: Points = [[0, 0.35 * loud], [0.03, 0.8 * loud], [TEARS * 0.6, 0.75 * loud], [TEARS - 0.015, 1.25 * loud], [TEARS, 0]];
  line(teeth.frequency, [[0, 34], [TEARS * 0.5, 62], [TEARS, 165]]);
  gust(b, all, "bandpass", [[0, low], [TEARS * 0.5, Math.sqrt(low * high)], [TEARS, high]], 2.4, chop);
  gust(b, all.map(([t, v]) => [t, v * 0.6] as const), "bandpass", [[0, low * 1.9], [TEARS * 0.5, 1.9 * Math.sqrt(low * high)], [TEARS, high * 1.7]], 2.4, chop);
}
function breaks(b: Bench, take: number, whose: People, out: AudioNode): void {
  // Cut off is cut off: nothing of the tear is let into the room behind it.
  const cut = b.gain(1, out), hard = b.strain(2.2, cut), g = near(b, 0.16, out), up = 1 + take * 0.05;
  line(cut.gain, [[0, 1], [TEARS - 0.004, 1], [TEARS + 0.01, 0]]);
  // It goes: her hands are through it.
  thud(b, 0, 182, 41, 0.4, 1.15, hard);
  gust(b, [[0, 0], [0.002, 1.2], [0.05, 0.4], [0.16, 0]], "lowpass", [[0, 3200], [0.16, 600]], 0.6, hard);
  if (whose === "melk") {
    rips(b, 210, 3100, 1.5, hard);
    grind(b, [[0, 62 * up], [TEARS * 0.6, 190 * up], [TEARS, 560 * up]], [[0, 0.5], [0.04, 0.9], [TEARS - 0.01, 0.9], [TEARS, 0]], hard);
    for (const [i, t] of goes(7).entries()) { strike(b, t, 0.7, { freq: 74 * 1.42 ** i * up, ratios: PLATE, ring: 0.08, secs: 0.14, hard: 0.5 }, hard); if (i < 3) thud(b, t, 128, 52, 0.09, 0.6 - 0.18 * i, hard); }
  } else if (whose === "bitaxi") {
    rips(b, 380, 3900, 0.9, hard);
    for (const [i, t] of goes(15).entries()) tock(b, t, 250 * 1.16 ** i * up * b.between(0.92, 1.08), 1, hard);
    sings(b, [[0, 620], [TEARS * 0.6, 1420 * up], [TEARS, 3100 * up]], [[0, 0], [0.05, 0.3], [TEARS - 0.01, 0.5], [TEARS, 0]], cut);
  } else {
    rips(b, 180, 2300, 1.1, hard);
    // What stood parallel since before there was writing does not any more: its one tone comes apart into six.
    for (let i = 0; i < 6; i++) for (const [r, l] of [[2, 0.22], [3, 0.2], [4, 0.12]] as const) line(b.osc("sine", 55 * r, 0, TEARS + 0.01, b.gain(l, hard)).frequency, [[0, 55 * r], [0.06, 55 * r], [TEARS, 55 * r * 2 ** (0.5 + i * 0.42)]]);
    for (const [i, t] of goes(6).entries()) { shutters(b, t, 0.7, hard); strike(b, t, 0.6, { freq: 150 * 1.42 ** i * up, ratios: [1, 1.51, 2.62, 4.4], ring: 0.07, secs: 0.12, hard: 0.42 }, hard); }
  }
  // Then nothing. And what is left of it comes against her: small, and each by itself; the last of them a good while after the others.
  const all = [0, 0.09, 0.15, 0.27, 0.34, 0.47, 0.66, 0.79, 1.02, 1.42].map((t) => PIECES + t * b.between(0.96, 1.04));
  for (const [i, t] of all.entries()) {
    const l = (i === 0 ? 1.5 : 1.25 * 0.92 ** i) * b.between(0.88, 1.1), f = b.between(0.78, 1.35);
    if (whose === "melk") strike(b, t, l, { freq: 620 * f, ratios: PLATE.slice(0, 7), ring: 0.2, secs: 0.3, hard: 0.6 }, g);
    else if (whose === "bitaxi") tock(b, t, 720 * f, l, g);
    else strike(b, t, 0.9 * l, { freq: 494 * 0.92 ** i, ratios: BAR, ring: 0.5, secs: 0.6, hard: 0.42 }, g);
    if (i % 3 === 0) thud(b, t, 190, 110, 0.06, 0.3 * l, g);
  }
  if (whose === "melk") hit(b, "chain", 0, PIECES + 0.6, 0.3, g, 1.2);
  if (whose === "bitaxi") grains(b, PIECES, PIECES + 0.9, 12, 700, 1900, 0.3, g, 1.8, 0.015);
}

// ---------------------------------------------------------------------------

const hand = (whose: People, great: boolean, takes: number, level: number): Drawn => ({ bus: "effects", takes, ms: great ? 1500 : 760, level, draw: (b, take, out) => closes(b, take, whose, great, out) });
const hull = (whose: People, nears: Presses, level: number): Drawn => ({ bus: "effects", takes: 2, ms: { 0: 560, 1: 860, 2: 1080, 3: 1540 }[nears], level, draw: (b, take, out) => bends(b, take, whose, nears, out) });
const broken = (whose: People, takes: number, level: number): Drawn => ({ bus: "effects", takes, ms: 3300, level, draw: (b, take, out) => breaks(b, take, whose, out) });

export const OFTEN = {
  /** A hand closes on a small ship of theirs, and on a great one: 3 dB louder than it was told apart at over quiet, so that it is over a boss's music too (asked for so, 2026-12-24). */
  "grip.melk": hand("melk", false, 3, 0), "grip.bitaxi": hand("bitaxi", false, 2, 0), "grip.court": hand("court", false, 2, -0.5),
  "grasp.melk": hand("melk", true, 2, 2), "grasp.bitaxi": hand("bitaxi", true, 2, 2), "grasp.court": hand("court", true, 2, 1),
  /** A hull bends under one hand: far from breaking, half way, and one more would do it; 0: it breaks. */
  "bends0.melk": hull("melk", 0, -2), "bends0.bitaxi": hull("bitaxi", 0, -2), "bends0.court": hull("court", 0, -3),
  "bends1.melk": hull("melk", 1, -3), "bends2.melk": hull("melk", 2, -1.5), "bends3.melk": hull("melk", 3, 0),
  "bends1.bitaxi": hull("bitaxi", 1, -3), "bends2.bitaxi": hull("bitaxi", 2, -1.5), "bends3.bitaxi": hull("bitaxi", 3, 0),
  "bends1.court": hull("court", 1, -4), "bends2.court": hull("court", 2, -2.5), "bends3.court": hull("court", 3, -1),
  /** A container stands in her cubicle; and one that is set down before her, or holds a blow there. */
  "stows.box": { bus: "effects", takes: 3, ms: 1200, level: -2, draw: (b, take, out) => stands(b, take, true, out) },
  "box.stands": { bus: "effects", takes: 3, ms: 1100, level: -3, draw: (b, take, out) => stands(b, take, false, out) },
  /** One that stands before her is struck, and holds: one blow into hollow steel, whose side bends in and comes out again. */
  "box.holds": {
    bus: "effects", takes: 2, ms: 640, level: -3,
    draw: (b, take, out) => {
      const g = near(b, 0.18, out), f = 0.86 + take * 0.05, air = b.filter("peaking", 104 * f, 5, g, 11);
      const s = b.play(struck(b, { freq: 118 * f, ratios: [1, 1.52, 2.09, 2.63, 3.4], ring: 0.36, secs: 0.44, hard: 0.24 }), 0, b.gain(1, air));
      line(s.playbackRate, [[0, 0.82], [0.07, 1.06], [0.42, 1]]);
      thud(b, 0, 118 * f, 44, 0.24, 1.1, g);
      stretch(b, 0.04, 0.2, [[0, 260 * f], [0.2, 190 * f]], [[0, 90], [0.2, 14]], 0.4, air);
    },
  },
  /** A ship breaks in her hands. */
  "hull.melk": broken("melk", 2, -0.5), "hull.bitaxi": broken("bitaxi", 2, -0.5), "hull.court": broken("court", 2, -1.5),
} as const satisfies Record<string, Drawn>;
