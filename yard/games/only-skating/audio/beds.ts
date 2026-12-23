// The air of the places, low under the track: a loop for each act's country and one for the Undercity, drawn in the page
// as the sounds are (strokes.ts), so the ground she skates is somewhere while nothing on it moves. Each is wind or a room's
// own air all the way round, and a few things far off in it that no ear can count on: they fall unevenly, never two alike,
// and none is as loud as the least a fight makes.
//
// A drawn bed is played as it is drawn: how loud each is, is `loud` here, and `listen.ts --beds` measures it.

import type { AudioBed } from "../../../packages/shell/src/game.ts";
import { Synth, takeSeed } from "../../../packages/shell/src/audio/synth.ts";
import { along, at, boot, into, iron, knock, push, room, stone } from "./strokes.ts";

/** How long a loop is, how long its end runs on over its start, s, and the rate it is drawn at: nothing in it is bright. */
const LONG = 40, TAIL = 5, AIR_RATE = 24000;
const ALL = LONG + TAIL;

/** Something off to one side: -1 left, 1 right. */
function aside(s: Synth, pan: number): Synth {
  const p = s.ctx.createStereoPanner();
  p.pan.value = pan;
  p.connect(s.out);
  return into(s, p);
}

/** Behind walls and a long way off: nothing left of it over `hz`. */
function far(s: Synth, hz: number, level: number): Synth {
  const f = s.filter("lowpass", hz, 0.5), g = s.ctx.createGain();
  g.gain.value = level;
  f.connect(g).connect(s.out);
  return into(s, f);
}

/** What sounds all the way round: in over the loop's start as its end goes out over it, so there is no join. */
function round(s: Synth): Synth {
  const g = s.ctx.createGain(), n = 64, up = Float32Array.from({ length: n }, (_, i) => Math.sin((Math.PI / 2) * (i / (n - 1))));
  g.gain.value = 0;
  g.gain.setValueCurveAtTime(up, 0, TAIL);
  g.gain.setValueCurveAtTime(up.slice().reverse(), LONG, TAIL - 0.01);
  g.connect(s.out);
  return into(s, g);
}

const NOISE = new WeakMap<BaseAudioContext, AudioBuffer>();
/** The noise an air is made of, as long as its loop: one that came round again each second would be heard to. */
function blow(s: Synth): void {
  const long = Math.ceil(s.ctx.sampleRate * ALL), buffer = s.ctx.createBuffer(1, long, s.ctx.sampleRate), d = buffer.getChannelData(0);
  for (let i = 0; i < long; i++) d[i] = s.rng() * 2 - 1;
  NOISE.set(s.ctx, buffer);
}
/** It, read from a place of its own by each that asks. */
function hiss(s: Synth): AudioBufferSourceNode {
  const src = s.ctx.createBufferSource();
  src.buffer = NOISE.get(s.ctx)!;
  src.loop = true;
  src.start(0, s.between(0, ALL - 1));
  return src;
}

/** Gusts: a value that wanders between `low` and `high`, a new one about every `every` seconds. */
function gusts(s: Synth, every: number, low: number, high: number): readonly (readonly [number, number])[] {
  const out: [number, number][] = [[0, s.between(low, high)]];
  for (let t = 0; t < ALL; ) {
    t = Math.min(ALL, t + every * s.between(0.55, 1.5));
    out.push([t, low + (high - low) * s.rng() ** 1.4]);
  }
  return out;
}

/**
 * Wind: one long noise through a few bands that move and swell with the same gusts, the higher the harder it blows.
 * `sings`: what it finds to sing on, bars and wires, narrow and hardly there until it blows.
 */
function wind(s0: Synth, o: { readonly bands: readonly (readonly [hz: number, q: number, level: number])[]; readonly sings?: readonly (readonly [hz: number, level: number])[]; readonly every: number; readonly least: number }): void {
  const s = round(s0), { ctx } = s, gust = gusts(s, o.every, o.least, 1);
  o.bands.forEach(([hz, q, level], i) => {
    const f = s.filter("bandpass", hz, q), g = ctx.createGain(), p = ctx.createStereoPanner();
    along(f.frequency, gust.map(([t, v]) => [t, hz * (0.72 + 0.56 * v)]));
    along(g.gain, gust.map(([t, v]) => [t, level * v ** (1 + 0.35 * i)]));
    p.pan.value = [-0.35, 0.4, 0, -0.6][i % 4]!;
    s.chain(hiss(s), f, g, p);
  });
  o.sings?.forEach(([hz, level], i) => {
    const f = s.filter("bandpass", hz, 55), f2 = s.filter("bandpass", hz * 1.004, 40), g = ctx.createGain(), p = ctx.createStereoPanner();
    along(g.gain, gust.map(([t, v]) => [t, level * Math.max(0, v - 0.35) ** 2]));
    along(f.detune, gusts(s, 2.4, -26, 26));
    p.pan.value = i % 2 === 0 ? -0.55 : 0.6;
    s.chain(hiss(s), f, f2, g, p);
  });
}

/** A great bell struck across the city: its hum, its strike and its minor third, `f` the strike's own note. */
function bell(s: Synth, t: number, f: number, level: number): void {
  for (const [r, amp, decay] of [[0.5, 0.5, 7], [1, 1, 5], [1.19, 0.62, 4], [1.5, 0.32, 3.2], [2, 0.5, 2.4], [2.67, 0.16, 1.5], [3, 0.12, 1.2]] as const) s.tone({ type: "sine", freq: f * r, at: t, dur: decay, peak: level * amp, attack: 0.02 });
}

/** The city, over its roofs at night: wind through its iron, a bell and, later, another church's; a chain let go somewhere. */
function city(s: Synth): void {
  wind(s, { bands: [[190, 0.9, 1], [420, 1.4, 0.42], [880, 2.2, 0.1]], sings: [[293.7, 7], [440, 6], [587.3, 3.4]], every: 3.6, least: 0.22 });
  const roofs = room(far(s, 900, 1), { long: 4.2, wet: 0.9, bright: 900, near: 0.09 });
  for (const [t, f, k] of [[4.2, 146.8, 0.03], [7.3, 146.8, 0.021], [21.6, 110, 0.027], [24.9, 110, 0.023], [28.3, 110, 0.017]] as const) bell(aside(roofs, f > 120 ? -0.5 : 0.55), t, f, k);
  const yard = room(far(aside(s, 0.35), 1700, 0.1), { long: 1.6, wet: 0.7, bright: 1500, near: 0.05 });
  for (const t of [13.4, 13.52, 13.6, 13.81, 34.2, 34.29]) iron(yard, t, [520, 790, 1240], 0.22, s.between(0.1, 0.22));
}

/** No man's land: a flat low wind with grit in it, a wire that taps its post, and guns a long way off that never quite stop. */
function front(s: Synth): void {
  wind(s, { bands: [[130, 0.8, 1.15], [310, 1, 0.5], [1500, 0.8, 0.045]], sings: [[196, 6], [392, 2.6]], every: 4.6, least: 0.3 });
  const over = room(far(s, 420, 0.26), { long: 3.4, wet: 1, bright: 420, near: 0.2 });
  for (const [t, k, pan] of [[2.1, 0.5, 0.5], [2.75, 0.34, 0.6], [9.8, 0.62, -0.5], [15.2, 0.3, 0.7], [15.6, 0.42, 0.6], [16.5, 0.26, 0.7], [25.4, 0.7, -0.2], [31.9, 0.36, 0.5], [32.3, 0.3, 0.4], [37.6, 0.44, -0.6]] as const) {
    const gun = aside(over, pan);
    push(gun, t, 74, 36, 0.7, 0.5 * k);
    gun.burst({ at: t, dur: 0.45, type: "lowpass", freq: s.vary(260, 0.2), q: 0.7, attack: 0.03, peak: 0.55 * k });
  }
  const wire = room(far(aside(s, -0.65), 2300, 0.06), { long: 0.5, wet: 0.35, bright: 1600 });
  for (const t of [5.9, 6.32, 6.51, 7.2, 19.7, 20.24, 28.6, 28.77, 29.31, 29.5]) iron(wire, t, [910, 1390, 2130], 0.1, s.between(0.2, 0.5));
}

/** The halls the gods look on from: a room so big its air can be heard, somebody walking far down it, a door. */
function halls(s: Synth): void {
  wind(s, { bands: [[98, 1.6, 1.2], [220, 3, 0.4], [640, 1.4, 0.07]], sings: [[196, 5], [293.7, 5], [587.3, 2]], every: 6.5, least: 0.55 });
  const marble = room(far(s, 1300, 1), { long: 4.6, wet: 0.8, bright: 1300, near: 0.12 });
  const walk = aside(marble, 0.45);
  for (let i = 0; i < 7; i++) {
    const t = 6.3 + i * 0.61 + s.between(-0.02, 0.02), k = 0.13 * (1 - 0.09 * i);
    knock(walk, t, 1050, k * 3, 0.02, 1.1);
    boot(walk, t, k);
  }
  const door = aside(marble, -0.6);
  stone(door, 19.4, 0.3, 125, 58);
  iron(door, 19.42, [164, 251, 390], 0.8, 0.034);
  // Glass, where a chandelier turns.
  const glass = at(aside(marble, 0.1), 0.035);
  for (const t of [13.2, 13.5, 14.3, 27.4, 28.1, 28.2, 29.6, 35.8]) glass.tone({ type: "sine", freq: s.between(1700, 2600), at: t, dur: 0.5, peak: s.between(0.3, 0.8), attack: 0.002 });
}

/** One drop into standing water: the plink is the bubble it leaves, going up as it closes. */
function drop(s: Synth, t: number, f: number, level: number): void {
  s.tone({ type: "sine", freq: f, to: f * 1.75, at: t, dur: 0.075, peak: level, attack: 0.0015 });
  s.burst({ at: t, dur: 0.012, type: "bandpass", freq: f * 2, q: 1.2, attack: 0.0006, peak: level * 0.5 });
  s.tone({ type: "sine", freq: f * 0.62, to: f * 0.95, at: t + 0.052, dur: 0.05, peak: level * 0.4, attack: 0.002 });
}

/** The Undercity: water let fall in a long pipe, a trickle along its floor, and the pipe's own low note. */
function drain(s: Synth): void {
  wind(s, { bands: [[96, 3, 0.62], [205, 4, 0.5]], sings: [[196, 6], [294, 4]], every: 7, least: 0.6 });
  // The trickle: a narrow run of water, never the same twice.
  const run = round(far(aside(s, 0.3), 2200, 0.16)), g = run.ctx.createGain(), f = run.filter("bandpass", 760, 1.3);
  along(g.gain, gusts(s, 0.13, 0.15, 1));
  along(f.frequency, gusts(s, 0.21, 520, 1150));
  run.chain(hiss(s), f, g);
  const pipe = room(far(s, 2600, 1), { long: 3, wet: 0.55, bright: 1900, near: 0.045 });
  // Three places it falls from, each with a beat of its own that it does not keep.
  for (const [every, f0, pan, level] of [[2.9, 690, -0.5, 0.15], [4.7, 960, 0.55, 0.1], [7.9, 480, 0.05, 0.2]] as const) {
    const here = aside(pipe, pan);
    for (let t = every * s.between(0.2, 0.9); t < LONG - 0.2; t += every * s.between(0.7, 1.35)) {
      drop(here, t, s.vary(f0, 0.06), level * s.between(0.6, 1));
      if (s.rng() < 0.22) drop(here, t + s.between(0.17, 0.3), s.vary(f0 * 1.12, 0.05), level * 0.5);
    }
  }
}

/** How many beats the drum's loop has, and how long each is, s. */
const BEATS = 8, BEAT = 1.36;

/**
 * At a boss's gate the song stops, and there is one drum: a big one with its skin let slack, struck once and once more
 * lightly, as men are walked to a wall by it. The last beat of the round has the sticks run in front of it.
 */
function gate(s: Synth): void {
  const yard = room(far(s, 1500, 1), { long: 2.2, wet: 0.55, bright: 900, near: 0.03 });
  const drum = (t: number, k: number) => {
    push(yard, t, 96, 52, 0.55, k * 0.9);
    // The skin's own note over it: what a small loudspeaker has of the drum.
    push(yard, t, 212, 138, 0.3, k * 0.5);
    yard.burst({ at: t, dur: 0.09, type: "lowpass", freq: s.vary(430, 0.08), q: 0.8, attack: 0.001, peak: k * 1.5 });
    knock(yard, t, 760, k * 0.7, 0.018, 0.8);
  };
  const start = 0.04;
  for (let i = 0; i < BEATS; i++) {
    const t = start + i * BEAT;
    drum(t, i % 4 === 0 ? 0.62 : 0.5);
    if (i % 2 === 1) drum(t + BEAT / 2, 0.2);
  }
  // The sticks on a slack snare, gathering to the round's first beat.
  const sticks = aside(yard, 0.25), from = start + (BEATS - 1) * BEAT + BEAT / 2;
  for (let i = 0; i < 9; i++) sticks.burst({ at: from + (i * BEAT) / 2 / 9, dur: 0.05, type: "bandpass", freq: s.vary(1150, 0.1), q: 0.7, attack: 0.001, peak: 0.09 + 0.03 * i });
}

/** The drum at a boss's gate: a tune, over the air of the place. */
export const GATE: Readonly<Record<"drum.gate", AudioBed>> = {
  "drum.gate": {
    seconds: BEATS * BEAT,
    tail: 3,
    rate: AIR_RATE,
    draw: (ctx) => gate(at(new Synth(ctx, takeSeed("drum.gate", 0)), 0.42)),
  },
};

const air = (id: string, loud: number, lay: (s: Synth) => void): AudioBed => ({
  seconds: LONG,
  tail: TAIL,
  rate: AIR_RATE,
  async draw(ctx) {
    const s = new Synth(ctx, takeSeed(id, 0));
    blow(s);
    // The page draws a frame between the two halves of the work.
    await new Promise((go) => setTimeout(go, 0));
    lay(at(s, loud));
  },
});

export const AIR = {
  "air.city": air("air.city", 1, city),
  "air.front": air("air.front", 1, front),
  "air.halls": air("air.halls", 1.12, halls),
  "air.drain": air("air.drain", 1.35, drain),
} as const satisfies Readonly<Record<string, AudioBed>>;

export type AirName = keyof typeof AIR;

/** The air a page stands in: the act's, or the Undercity's under it; before a run and after the last act, the city's. */
export const airOf = (act: number | null, under: boolean): AirName => (under ? "air.drain" : act === 2 ? "air.front" : act === 3 ? "air.halls" : "air.city");
