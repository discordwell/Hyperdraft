// The light: the note each play lays on the last, the wick, the lantern and the beacons.
//
// One small figure runs through all of it, A to D. The wick catching asks it, ending the turn on one answers it, and both
// leave its chord open, neither glad nor sad: the keepers' music is in D minor, and a major third over it is sour. The
// third is F sharp, and it is kept for what is won: a lantern kept lit, a beacon, and home.

import type { AudioSound } from "../../../../packages/shell/src/game.ts";
import { bell, bubble, embers, flame, fx, glass, hz, into, lampglass, room, slosh, thud, warmth } from "./kit.ts";
import type { Synth } from "./kit.ts";

/** Iron on iron: the lamp's door, the beacon's switch. */
function latch(s: Synth, at: number, f: number, peak = 1): void {
  s.modal(at, [
    { f: s.vary(f, 0.02), decay: 0.09, amp: 0.5 * peak },
    { f: f * 2.71, decay: 0.05, amp: 0.3 * peak },
    { f: f * 4.9, decay: 0.03, amp: 0.12 * peak },
  ]);
  s.burst({ at, dur: 0.02, type: "bandpass", freq: 1800, q: 0.8, attack: 0.0008, peak: 0.4 * peak });
}

/**
 * The notes a long turn climbs, one for each play: four steps to the octave, any two of which sound well together, and
 * none the third of the chord, so they sit over the sea and over a keeper alike.
 */
const CLIMB = ["G4", "A4", "C5", "D5", "G5", "A5", "C6", "D6", "G6"] as const;
/** The play that strikes the first: a turn of three cards is every turn, and a tune heard every turn is a chore. */
const FROM = 4;
/** After the top it turns between the highest four, never twice the same way. */
const TURN = [6, 8, 7, 5, 8, 6, 7, 8, 5, 7] as const;

/** The note of play `n` (from 1) of the fight's turn `turn`, as steps up the climb: a turn begins on another than the last did. */
function stepOf(n: number, turn: number): number {
  const step = n - FROM + (turn % 3);
  return step < CLIMB.length ? step : TURN[(step - CLIMB.length) % TURN.length]!;
}

export type Struck = { readonly sound: "note.low" | "note.mid" | "note.high"; readonly rate: number };

/** The kept note nearest a pitch, and how fast to play it to be that pitch. */
export function struck(f: number): Struck {
  const from = f < hz("G#4") ? (["note.low", hz("F4")] as const) : f < hz("G#5") ? (["note.mid", hz("D5")] as const) : (["note.high", hz("C6")] as const);
  return { sound: from[0], rate: f / from[1] };
}

/** A play's notes: none for the turn's first three, then its own, and a second one under it from the eighth play on. */
export function climb(n: number, turn: number): readonly (Struck & { readonly gain: number; readonly after: number })[] {
  if (n < FROM) return [];
  const step = stepOf(n, turn);
  const at = (k: number, gain: number, after: number) => ({ ...struck(hz(CLIMB[Math.max(0, k)]!)), gain, after });
  return [at(step, Math.min(0, n - 9), 0), ...(n >= 8 ? [at(step - 3, -9, 22)] : [])];
}

const note = (f: number, dur: number) =>
  fx("effects", Math.round(dur * 1000) + 250, -6, 2, (s) =>
    room(s, 0.9, 2600, -9, (d) => {
      lampglass(d, 0, f, dur);
    }),
  );

export const LIGHT = {
  "note.low": note(hz("F4"), 0.85),
  "note.mid": note(hz("D5"), 0.75),
  "note.high": note(hz("C6"), 0.6),

  // Exactly one energy left. A flint, the flame taking, and the figure's two notes with the warmth coming up under them.
  "wick.catch": fx("effects", 2100, -1, 3, (s) =>
    room(s, 1.6, 3000, -7, (d) => {
      d.burst({ at: 0, dur: 0.016, type: "bandpass", freq: d.vary(2600, 0.08), q: 1.1, attack: 0.001, peak: 0.16 });
      d.burst({ at: 0.03, dur: 0.012, type: "bandpass", freq: d.vary(2100, 0.08), q: 1.1, attack: 0.001, peak: 0.12 });
      flame(d, 0.045, 0.42, 120, 0.34);
      glass(d, 0.075, hz("A4"), 0.7, 0.5);
      glass(d, 0.175, hz("D5"), 1.3, 0.72);
      glass(d, 0.18, hz("D4"), 1.0, 0.22);
      warmth(d, 0.1, hz("D4"), 0.28, 1.75, 0.3, d.vary(7.5, 0.08));
      warmth(d, 0.1, hz("A4"), 0.35, 1.6, 0.16, d.vary(6.1, 0.08));
    }),
  ),

  // The one energy spent after all: a breath of smoke.
  "wick.out": fx("ui", 420, -5, 2, (s) => {
    s.burst({ at: 0, dur: 0.05, type: "bandpass", freq: 700, to: 300, q: 0.8, attack: 0.004, peak: 0.8 });
    s.burst({ at: 0.03, dur: 0.34, type: "bandpass", freq: 1500, to: 3000, q: 0.9, attack: 0.05, peak: 0.28 });
  }),

  // The turn ended on one: the flame stands up, and the open chord answers the two notes.
  "wick.spark": fx("effects", 2000, -2, 2, (s) =>
    room(s, 1.7, 2800, -8, (d) => {
      flame(d, 0, 0.75, 92, 0.85);
      embers(d, 0.06, 0.5, 12, 0.22);
      const chord = ["D4", "A4", "D5", "A5"] as const;
      chord.forEach((n, i) => glass(d, 0.07 + i * 0.055, hz(n), 1.3 - i * 0.12, 0.42 - i * 0.03));
      warmth(d, 0.04, hz("D3"), 0.16, 1.5, 0.5, 6.5);
      warmth(d, 0.06, hz("A3"), 0.22, 1.4, 0.2, 7.2);
    }),
  ),

  // Flame from a card.
  "flame.up": fx("effects", 620, -6, 3, (s) => {
    flame(s, 0, 0.5, 105);
    warmth(s, 0.03, hz("D4"), 0.08, 0.5, 0.28, 9);
  }),

  // A fight won on one: the figure whole, the lamp's door shut on a flame that stays.
  "lantern.kept": fx("effects", 3600, -1, 1, (s) =>
    room(s, 2.4, 3000, -7, (d) => {
      flame(d, 0, 0.6, 98, 0.5);
      const figure = [["A4", 0.06, 0.45], ["D5", 0.2, 0.55], ["F#5", 0.36, 0.46], ["A5", 0.54, 0.4]] as const;
      for (const [n, at, peak] of figure) glass(d, at, hz(n), 1.9, peak);
      glass(d, 0.2, hz("D4"), 1.8, 0.3);
      warmth(d, 0.1, hz("D3"), 0.5, 3.1, 0.55, 5.5);
      warmth(d, 0.2, hz("A3"), 0.6, 2.9, 0.34, 4.7);
      warmth(d, 0.36, hz("F#4"), 0.6, 2.6, 0.18, 6.1);
      latch(d, 0.86, 640, 0.26);
      latch(d, 0.91, 910, 0.16);
    }),
  ),

  // A lantern that was lit and goes out: the flame gutters, the figure falls back, and there is only water.
  "lantern.out": fx("effects", 2700, -3, 1, (s) =>
    room(s, 2, 1500, -8, (d) => {
      // The flutter slows as it dies.
      const n = d.noise(0, 1.1);
      const trem = d.ctx.createGain();
      const depth = d.ctx.createGain();
      trem.gain.value = 0.5;
      depth.gain.value = 0.5;
      d.osc("triangle", 14, 0, 1.1, 4).connect(depth).connect(trem.gain);
      d.chain(n, d.filter("bandpass", 620, 0.7, { to: 190, at: 0, until: 1.1 }), trem, d.swell(0, 0.03, 0.2, 0.85, 0.9));
      warmth(d, 0, hz("D5"), 0.03, 0.55, 0.42);
      warmth(d, 0.42, hz("A4"), 0.04, 0.7, 0.4);
      warmth(d, 0.95, hz("F4"), 0.06, 1.3, 0.36);
      warmth(d, 0.95, hz("D3"), 0.1, 1.5, 0.4);
      d.burst({ at: 1.02, dur: 0.6, type: "bandpass", freq: 1100, to: 2300, q: 0.9, attack: 0.08, peak: 0.14 });
      slosh(d, 1.5, 0.7, 500, 220, 0.12, 2);
    }),
  ),

  // A fight won in the dark: two low notes and the water closing.
  "fight.won": fx("effects", 2000, -4, 1, (s) =>
    room(s, 1.8, 2200, -8, (d) => {
      warmth(d, 0, hz("A3"), 0.05, 1.0, 0.5);
      warmth(d, 0.24, hz("D4"), 0.08, 1.6, 0.55);
      warmth(d, 0.24, hz("D3"), 0.08, 1.6, 0.42);
      glass(d, 0.24, hz("D5"), 1.0, 0.16);
      slosh(d, 0.1, 0.9, 700, 260, 0.2, 5);
    }),
  ),

  // A fight begun with the lantern already lit.
  "lantern.carried": fx("effects", 1700, -4, 1, (s) =>
    room(s, 1.5, 2600, -8, (d) => {
      latch(d, 0, 760, 0.3);
      flame(d, 0.05, 0.6, 105, 0.6);
      glass(d, 0.12, hz("A4"), 1.0, 0.36);
      glass(d, 0.22, hz("D5"), 1.2, 0.42);
      warmth(d, 0.08, hz("D3"), 0.25, 1.5, 0.45, 6);
    }),
  ),

  // A keeper beaten: the great switch, the gas, the lamp taking, and the light going round over the water.
  beacon: fx("effects", 7600, 0, 1, (s) =>
    room(s, 3.6, 2600, -5, (d) => {
      thud(d, 0, 78, 0.35, 0.7);
      latch(d, 0, 310, 0.6);
      latch(d, 0.16, 420, 0.4);
      d.burst({ at: 0.28, dur: 0.95, type: "bandpass", freq: 700, to: 2400, q: 0.8, attack: 0.7, peak: 0.2 });
      flame(d, 1.1, 1.5, 66, 1.1);
      thud(d, 1.14, 58, 0.7, 0.8);
      const chord = [["D2", 0.5], ["A2", 0.42], ["D3", 0.5], ["F#3", 0.34], ["A3", 0.36], ["D4", 0.34], ["F#4", 0.24]] as const;
      // The lens turns: the chord brightens and dims as the beam comes by, once in two seconds.
      const beam = d.ctx.createBiquadFilter();
      beam.type = "lowpass";
      beam.Q.value = 0.8;
      beam.frequency.value = 1250;
      const by = d.ctx.createGain();
      by.gain.value = 800;
      d.osc("sine", 0.5, 1.1, 6.4).connect(by).connect(beam.frequency);
      beam.connect(d.out);
      const lit = into(d, beam);
      chord.forEach(([n, peak], i) => warmth(lit, 1.12 + i * 0.05, hz(n), 0.5, 6.1 - i * 0.2, peak));
      const figure = [["A4", 1.25], ["D5", 1.5], ["F#5", 1.78], ["A5", 2.1], ["D6", 2.5]] as const;
      figure.forEach(([n, at], i) => glass(d, at, hz(n), 2.6, 0.4 - i * 0.05));
      bell(d, 1.14, hz("D4"), 4.2, 0.22, 3);
      embers(d, 1.15, 1.2, 22, 0.16);
      // Far off, the ferry answers.
      for (const [n, at, dur] of [["D3", 4.1, 0.9], ["A2", 5.0, 1.6]] as const) {
        const horn = d.osc("sawtooth", hz(n), at, dur);
        d.chain(horn, d.filter("lowpass", 520, 0.8), d.swell(at, 0.12, dur * 0.4, dur * 0.5, 0.12));
      }
    }),
  ),

  // The run lost: the light goes out for good.
  "run.lost": fx("effects", 5200, -1, 1, (s) =>
    room(s, 3.4, 1400, -5, (d) => {
      thud(d, 0, 62, 0.9, 0.9);
      flame(d, 0.05, 0.9, 70, 0.5);
      [["D4", 0.3], ["C4", 1.05], ["Bb3", 1.8], ["A3", 2.55]].forEach(([n, at]) => warmth(d, at as number, hz(n as string), 0.08, 1.5, 0.45));
      warmth(d, 0.3, hz("D2"), 0.3, 4.4, 0.6);
      warmth(d, 2.55, hz("D3"), 0.2, 2.3, 0.35);
      d.burst({ at: 2.6, dur: 1.9, type: "lowpass", freq: 520, to: 180, q: 0.6, attack: 0.5, peak: 0.3 });
      for (let i = 0; i < 7; i++) bubble(d, 2.9 + i * d.between(0.12, 0.2), d.between(260, 620), 0.09);
    }),
  ),

  // Home: three beacons call to each other across the water, each a step nearer, and the ferry comes in under them.
  "run.won": fx("effects", 9000, 0, 1, (s) =>
    room(s, 3.8, 2800, -4, (d) => {
      const horn = (n: string, at: number, dur: number, peak: number) => {
        const lp = d.filter("lowpass", 620, 0.8);
        for (const cents of [-6, 5]) d.osc("sawtooth", hz(n) * 2 ** (cents / 1200), at, dur).connect(lp);
        d.chain(lp, d.swell(at, 0.14, dur * 0.5, dur * 0.4, peak));
      };
      horn("A3", 0, 1.1, 0.12);
      horn("D4", 1.2, 1.1, 0.15);
      horn("F#4", 2.4, 1.3, 0.17);
      const at = 3.7;
      flame(d, at - 0.05, 1.4, 66, 0.7);
      for (const [n, peak] of [["D2", 0.5], ["A2", 0.42], ["D3", 0.48], ["F#3", 0.34], ["A3", 0.36], ["D4", 0.32], ["F#4", 0.22]] as const) warmth(d, at, hz(n), 0.35, 5.1, peak);
      horn("D3", at, 3.4, 0.13);
      [["A4", 0.1], ["D5", 0.3], ["E5", 0.6], ["F#5", 0.9], ["A5", 1.3], ["D6", 1.8]].forEach(([n, t], i) => glass(d, at + (t as number), hz(n as string), 2.8, 0.4 - i * 0.04));
      slosh(d, at + 0.4, 2.2, 900, 300, 0.16, 9);
    }),
  ),
} satisfies Record<string, AudioSound>;
