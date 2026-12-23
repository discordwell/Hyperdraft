// The keepers' music. The night ferry's melody (places.ts) comes back in it as each keeper would have it: a wreckers' dance
// for the Buoy King, a peal of six bells for the Mother of Bells, a slow falling bass for the Last Eclipse. Each has a
// second layer, as long as the first, that joins it in step once the keeper is under half its health. None comes round
// before 90 s (the owner's yardstick, 2026-12-23).
//
// Nothing here can be heard by whoever writes it without a browser: render.ts writes every loop to a file and draws it.

import { BOW, BOX, bow, drum, glasses, human, notes, plays, shaken, sing, strings } from "./band.ts";
import type { Line, Note } from "./band.ts";
import { Desk, bellParts, hz } from "./kit.ts";
import type { Round } from "./kit.ts";
import { bed, voices } from "./sea.ts";

// ---- The Buoy King: a wreckers' dance in six.

const KING_UNIT = 1.25 / 6;
const KING_BAR = 1.25;
export const KING: Round = { seconds: KING_BAR * 72, tail: 4 };

const DANCE: readonly Line[] = [
  [["A4", 1], ["D5", 2], ["E5", 1], ["F5", 2]],
  [["G5", 2], ["F5", 1], ["E5", 3]],
  [["F5", 2], ["E5", 1], ["D5", 2], ["Bb4", 1]],
  [["C#5", 3], ["A4", 3]],
  [["A4", 1], ["D5", 2], ["E5", 1], ["F5", 2]],
  [["G5", 2], ["A5", 1], ["G5", 2], ["E5", 1]],
  [["F5", 2], ["D5", 1], ["E5", 2], ["C#5", 1]],
  [["D5", 5], [null, 1]],
];
/** The same steps a third or a sixth lower, for when the second box joins in. */
const DANCE_LOW: readonly Line[] = [
  [["F4", 1], ["A4", 2], ["C5", 1], ["D5", 2]],
  [["E5", 2], ["D5", 1], ["C5", 3]],
  [["D5", 2], ["C5", 1], ["Bb4", 2], ["G4", 1]],
  [["A4", 3], ["E4", 3]],
  [["F4", 1], ["A4", 2], ["C5", 1], ["D5", 2]],
  [["E5", 2], ["F5", 1], ["E5", 2], ["C5", 1]],
  [["D5", 2], ["Bb4", 1], ["C#5", 2], ["A4", 1]],
  [["A4", 5], [null, 1]],
];
const WRECK: readonly Line[] = [
  [["D5", 2], ["Bb4", 1], ["G4", 3]],
  [["A4", 2], ["F4", 1], ["D4", 3]],
  [["G4", 1], ["A4", 1], ["Bb4", 1], ["D5", 2], ["C5", 1]],
  [["A4", 3], ["C#5", 3]],
  [["D5", 2], ["F5", 1], ["Bb5", 3]],
  [["A5", 2], ["F5", 1], ["C5", 3]],
  [["Bb4", 2], ["D5", 1], ["G5", 2], ["F5", 1]],
  [["E5", 3], ["C#5", 2], ["A4", 1]],
];
/** The bass and the chord over it, a bar each: the dance's eight, the wreck's eight, and the still water's. */
const CHORD: Readonly<Record<string, readonly [bass: string, fifth: string, third: string, top: string]>> = {
  Dm: ["D2", "A2", "F3", "D3"], C: ["C2", "G2", "E3", "C3"], Bb: ["Bb1", "F2", "D3", "Bb2"], A: ["A1", "E2", "C#3", "A2"],
  Gm: ["G1", "D2", "Bb2", "G2"], F: ["F2", "C3", "A3", "F3"],
};
const DANCE_CHORDS = ["Dm", "C", "Bb", "A", "Dm", "C", "Bb", "Dm"];
const WRECK_CHORDS = ["Gm", "Dm", "Gm", "A", "Bb", "F", "Gm", "A"];
const STILL_CHORDS = ["Dm", "Dm", "Bb", "Bb", "Gm", "Gm", "A", "A"];
/** Its parts of eight bars, by what each is. */
const KING_FORM = [DANCE_CHORDS, DANCE_CHORDS, WRECK_CHORDS, DANCE_CHORDS, STILL_CHORDS, DANCE_CHORDS, WRECK_CHORDS, DANCE_CHORDS, WRECK_CHORDS] as const;

async function king(ctx: BaseAudioContext): Promise<void> {
  const d = new Desk(ctx, 71, KING, { gain: -4.7, room: 2.4, dark: 2000, top: 3000 });
  await d.rest();
  const pluck = strings(d, 1.1, 0.2);
  const low = d.place({ gain: -9, wet: -16 });
  const floor = d.place({ gain: -10, wet: -14 });
  const box = d.place({ gain: -12, pan: 0.22, wet: -9 });
  const second = d.place({ gain: -16, pan: -0.32, wet: -9 });
  const skin = drum(d, 118, 62, 0.42, 0.5);
  const rim = drum(d, 260, 190, 0.12, 0.6);
  const bell = d.struck(bellParts(hz("D4"), 2.8, 2), 3);
  const toll = d.place({ gain: -21, pan: 0.45, wet: -4 });
  const under: Note[] = [];
  for (const [part, chords] of KING_FORM.entries()) {
    await d.rest();
    const still = part === 4;
    chords.forEach((name, i) => {
      const bar = part * 8 + i;
      const at = bar * KING_BAR + 0.02;
      const [bass, fifth, third, top] = CHORD[name]!;
      if (!still) {
        // The oar's stroke: long, short, long, short.
        const grown = part === 0 ? -3 : part === 5 ? -1 : 0;
        for (const [k, n, g] of [[0, bass, 0], [2, fifth, -5], [3, top, -2], [5, fifth, -6]] as const) d.play(pluck(n), human(d, at + k * KING_UNIT, 0.006), low, g + grown);
        if (part > 0) d.play(pluck(third), human(d, at + 4 * KING_UNIT, 0.006), low, -9);
        d.play(skin, human(d, at, 0.005), floor, part === 0 ? -4 : 0);
        d.play(skin, human(d, at + 3 * KING_UNIT, 0.005), floor, -7);
        if (part > 0) for (const k of [2, 5]) d.play(rim, human(d, at + k * KING_UNIT, 0.006), floor, -13);
        under.push({ f: hz(top), at, dur: KING_BAR * 0.96, gain: -21 });
      } else {
        // Low water: the dance stops, and his bell goes on by itself.
        if (i % 2 === 0) bow(d, d.wet, hz(top), at, KING_BAR * 2, { gain: -17, attack: 0.8, bright: 3, release: 0.8 });
        d.play(skin, at, floor, -9);
        d.play(skin, at + KING_UNIT, floor, -14);
      }
      if (part > 0 && !still && i % 4 === 0) d.play(bell, at, toll, 0);
      if (still && i % 2 === 0) d.play(bell, at + 3 * KING_UNIT, toll, 3 - i * 0.3);
    });
  }
  plays(d, d.dry, { ...BOW, attack: 0.05, bright: 4 }, under);
  const melody = (lines: readonly Line[], part: number, to: AudioNode, gain: number, from = 0) =>
    plays(d, to, BOX, notes(lines.slice(from).flat(), (part * 8 + from) * KING_BAR + 0.03, KING_UNIT, { gain, held: 0.9, early: 0.008, d }));
  // He is heard before he is seen: the end of the tune alone, then all of it.
  melody(DANCE, 0, box, -6, 4);
  melody(DANCE, 1, box, 0);
  await d.rest();
  melody(WRECK, 2, second, 4);
  melody(DANCE, 3, box, 1);
  melody(DANCE_LOW, 3, second, 1);
  await d.rest();
  // Over low water, the figure on glass; then the dance again from under it, on the strings.
  const glass = glasses(d, 2);
  const high = d.place({ gain: -17, pan: -0.2, wet: -5 });
  for (const [bar, n, u] of [[33, "A4", 0], [33, "D5", 2], [35, "A4", 0], [35, "F5", 2], [37, "D5", 0], [37, "G5", 2], [39, "E5", 0], [39, "C#5", 3]] as const) d.play(glass(n), bar * KING_BAR + u * KING_UNIT, high, 0);
  const cello = d.place({ gain: -10, pan: -0.15, wet: -10 });
  const strung = (lines: readonly Line[], part: number) => plays(d, cello, { ...BOW, attack: 0.05, bright: 5, release: 0.08 }, notes(lines.flat(), part * 8 * KING_BAR + 0.03, KING_UNIT, { by: 0.5, gain: -1, held: 0.92 }));
  strung(DANCE, 5);
  await d.rest();
  melody(WRECK, 6, box, 0);
  melody(DANCE, 7, box, 1);
  melody(DANCE_LOW, 7, second, 1);
  strung(WRECK, 8);
}

/** The dance in earnest: the drum doubled, the strings shaking, a bell on every bar. */
async function kingLate(ctx: BaseAudioContext): Promise<void> {
  const d = new Desk(ctx, 73, KING, { gain: -2.2, room: 2.4, dark: 2000, top: 3200 });
  await d.rest();
  const deep = drum(d, 104, 50, 0.6, 0.6);
  const tap = drum(d, 250, 170, 0.16, 1.4);
  const bell = d.struck(bellParts(hz("A4"), 1.8, 2.5), 2);
  const floor = d.place({ gain: -10, wet: -12 });
  const toll = d.place({ gain: -24, pan: 0.5, wet: -5 });
  const left = d.place({ gain: -15, pan: -0.5, wet: -8 });
  const right = d.place({ gain: -15, pan: 0.5, wet: -8 });
  for (const [part, chords] of KING_FORM.entries()) {
    await d.rest();
    chords.forEach((name, i) => {
      const at = (part * 8 + i) * KING_BAR + 0.02;
      const [, , third, top] = CHORD[name]!;
      const still = part === 4;
      d.play(deep, at, floor, 0);
      if (!still) {
        for (let k = 1; k < 6; k++) d.play(k === 3 ? deep : tap, human(d, at + k * KING_UNIT, 0.006), floor, k === 3 ? -5 : -12 + (k === 5 ? 3 : 0));
        if (i === 7) for (let k = 6; k < 12; k++) d.play(tap, at + (k * KING_UNIT) / 2, floor, -15 + k);
        d.play(bell, human(d, at + 3 * KING_UNIT, 0.006), toll, i % 2 === 0 ? 0 : -4);
      }
      // Bows shaking on two notes of the chord: loud on the beat, gone before the next.
      for (const [n, to] of [[third, left], [top, right]] as const) {
        const g = d.ctx.createGain();
        g.connect(to);
        for (let k = 0; k < 2; k++) {
          const t = at + k * 3 * KING_UNIT;
          g.gain.setValueAtTime(1, t);
          g.gain.linearRampToValueAtTime(0.28, t + 2.8 * KING_UNIT);
        }
        shaken(d, g, hz(n) * 4, at, 12, KING_UNIT / 2, 6, still ? -7 : -1);
      }
    });
  }
}

// ---- The Mother of Bells: a full course of Plain Bob Minor. Six bells are raised in rounds, down the scale over and over,
// as every course begins; then they take every row once, no row twice, and come home to where they began just as the loop
// does. The choir moves under them, two chords to a lead.

/** How long one blow has, s, and how many rows of rounds come before the course. */
const BLOW = 72 / 390, ROUNDS = 18;
export const BELLS: Round = { seconds: ((60 + ROUNDS) / 2) * 13 * BLOW, tail: 8 };
const PEAL = ["D5", "C5", "A4", "G4", "F4", "D4"] as const;

/** The sixty rows of the plain course, each the bells (from 0, the highest) in the order they strike. */
export function plainBob(): number[][] {
  const rows: number[][] = [[0, 1, 2, 3, 4, 5]];
  for (let change = 1; change < 60; change++) {
    const row = [...rows.at(-1)!];
    // Every pair changes places, then all but the first and last; as the treble leads, all but the first two.
    const from = change % 2 === 1 ? [0, 2, 4] : change % 12 === 0 ? [2, 4] : [1, 3];
    for (const i of from) [row[i], row[i + 1]] = [row[i + 1]!, row[i]!];
    rows.push(row);
  }
  return rows;
}

/**
 * Whether a bell is struck in row `r`, the first of the course being 0, or only keeps its place: in the rounds they join
 * from the tenor up, a pair of rows each; in the fourth lead the tenor and the treble hold the course alone, and the ear rests.
 */
function rung(bell: number, r: number): boolean {
  return r < 0 ? bell >= 5 - Math.floor((r + ROUNDS) / 2) : Math.floor(r / 12) !== 3 || bell === 0 || bell === 5;
}

const BELL_CHORDS = [
  ["D3", "A3", "D4", "F4"], ["C3", "G3", "C4", "E4"], ["Bb2", "F3", "Bb3", "D4"],
  ["D3", "A3", "D4", "F4"], ["Bb2", "F3", "D4", "F4"],
  ["F2", "F3", "C4", "A4"], ["C3", "G3", "C4", "E4"],
  ["G2", "G3", "Bb3", "D4"], ["F2", "F3", "A3", "D4"],
  ["Bb2", "F3", "Bb3", "D4"], ["G2", "D3", "Bb3", "G4"],
  ["A2", "E3", "A3", "D4"], ["A2", "E3", "A3", "C#4"],
] as const;

async function bells(ctx: BaseAudioContext): Promise<void> {
  const d = new Desk(ctx, 83, BELLS, { gain: -0.6, room: 4.6, dark: 1800, top: 4600 });
  await d.rest();
  const blow = BLOW;
  const kept = PEAL.map((n, i) => d.struck(bellParts(hz(n), 1.3 + i * 0.2, 1), 1.9 + i * 0.25, 0.08));
  const places = PEAL.map((_, i) => d.place({ gain: -9, pan: -0.6 + i * 0.24, wet: -15 }));
  for (const [i, row] of [...Array.from({ length: ROUNDS }, () => [0, 1, 2, 3, 4, 5]), ...plainBob()].entries()) {
    if (i % 12 === 0) await d.rest();
    const r = i - ROUNDS;
    row.forEach((bell, place) => {
      if (!rung(bell, r)) return;
      // Two rows and a breath: the pause ringers leave before each pair.
      const at = (Math.floor(i / 2) * 13 + (i % 2) * 6 + place) * blow + 0.03;
      d.play(kept[bell]!, human(d, at, 0.007), places[bell]!, (bell === 5 ? 1.5 : 0) + (place === 0 ? 1 : 0) + (r < 0 ? -3 : [-2, -1, 0, -5, 0][Math.floor(r / 12)]!));
    });
  }
  const span = BELLS.seconds / BELL_CHORDS.length;
  const nave = d.place({ gain: -29, wet: -3 });
  const floor = d.place({ gain: -12, wet: -8 });
  const great = d.struck(bellParts(hz("D3"), 6, 2.2), 6.5);
  const tower = d.place({ gain: -22, wet: -4 });
  const deep = drum(d, 84, 46, 0.9, 0.35);
  for (const [i, chord] of BELL_CHORDS.entries()) {
    if (i % 3 === 0) await d.rest();
    const at = i * span + 0.03;
    const still = i === 9 || i === 10;
    chord.forEach((n, part) => voices(d, nave, hz(n), at, span * 1.1, [0, -1, -3, -3][part]! + (i < 2 ? -4 : still ? 1.5 : 0), 0.2 + 0.07 * i, 0.22));
    bow(d, floor, hz(chord[0]), at, span * 0.97, { gain: still ? -18 : -13, attack: 0.5, bright: 5, release: 0.4 });
    if (i % 2 === 0) d.play(great, at, tower, 0);
    // A slow foot under it all, on the first of each pair of rows.
    for (let k = 0; k < (still ? 1 : 3); k++) d.play(deep, at + k * 13 * blow, floor, k === 0 ? -5 : -10);
  }
}

/** The Refrain: high voices carry the ferry's tune over the peal, and the great bell counts. */
async function bellsLate(ctx: BaseAudioContext): Promise<void> {
  const d = new Desk(ctx, 87, BELLS, { gain: -6, room: 4.6, dark: 2000, top: 4600 });
  await d.rest();
  const span = BELLS.seconds / BELL_CHORDS.length;
  const blow = BLOW;
  const choir = d.place({ gain: -14, pan: 0.1, wet: -5 });
  const line: Line = [[null, 1.8], ["A4", 3], ["C5", 3], ["E5", 1.8], ["D5", 3.8], [null, 1], ["A4", 1], ["D5", 2], ["F5", 3], ["E5", 1], ["F5", 2], ["C5", 3], ["C5", 1], ["E5", 2], ["D5", 3], ["Bb4", 1], ["D5", 2], ["A4", 3], ["A4", 1], ["D5", 2], ["F5", 3], ["G5", 1], ["F5", 2], ["D5", 3], ["E5", 1], ["D5", 2], ["E5", 1.5], ["C#5", 1.5], ["D5", 1], ["E5", 2], ["C#5", 3]];
  const unit = BELLS.seconds / line.reduce((n, [, len]) => n + len, 0);
  sing(line, 0.03, unit, (n, at, dur) => voices(d, choir, hz(n), at, dur * 1.16, 0, 0.85, 0.2));
  const deep = drum(d, 92, 44, 1, 0.5);
  const tap = drum(d, 170, 110, 0.24, 0.8);
  const floor = d.place({ gain: -11, wet: -8 });
  const great = d.struck(bellParts(hz("D3"), 4, 2), 4.5);
  const tower = d.place({ gain: -21, pan: -0.2, wet: -5 });
  await d.rest();
  for (let pair = 0; pair < (60 + ROUNDS) / 2; pair++) {
    const at = pair * 13 * blow + 0.03;
    // The still lead is still here too: one stroke where there were four.
    const still = pair >= 27 && pair < 33;
    d.play(deep, at, floor, still ? -4 : 0);
    if (!still) {
      d.play(deep, at + 6 * blow, floor, -4);
      d.play(tap, at + 9 * blow, floor, -9);
      d.play(tap, at + 11 * blow, floor, -7);
    }
    if (pair % 3 === 1) d.play(great, at + 6 * blow, tower, 0);
  }
  BELL_CHORDS.forEach((chord, i) => bow(d, floor, hz(chord[0]) * 2, i * span + 0.03, span * 0.95, { gain: -8, attack: 0.3, bright: 4, release: 0.4 }));
}

// ---- The Last Eclipse: four falling notes in the bass, eight times over, and what grows and dies above them.

const DARK_BEAT = 0.72;
export const DARK: Round = { seconds: DARK_BEAT * 4 * 32, tail: 8 };
const GROUND = ["D2", "C2", "Bb1", "A1"] as const;
const DARK_CHORDS = [["D3", "A3", "D4", "F4"], ["C3", "A3", "D4", "E4"], ["Bb2", "F3", "D4", "F4"], ["A2", "E3", "A3", "C#4"]] as const;
/** What the glass turns over in each bar, eight to the bar. */
const TURNS = [["D4", "A4", "F4", "A4", "E5", "A4", "F4", "A4"], ["C4", "A4", "E4", "A4", "D5", "A4", "E4", "A4"], ["Bb3", "F4", "D4", "F4", "C5", "F4", "D4", "F4"], ["A3", "E4", "C#4", "E4", "A4", "E4", "C#4", "E4"]] as const;
/** The tune over the ground in its third to seventh times round, in beats. */
const OVER: readonly Line[] = [
  [["A3", 1], ["D4", 2], ["E4", 1], ["F4", 3], ["E4", 1], ["D4", 2], ["F4", 2], ["E4", 2], ["C#4", 2]],
  [["A4", 1], ["D5", 2], ["E5", 1], ["F5", 3], ["E5", 1], ["D5", 1], ["F5", 2], ["G5", 1], ["A5", 2], ["G5", 1], ["E5", 1]],
  [["A5", 3], ["F5", 1], ["G5", 3], ["E5", 1], ["F5", 3], ["D5", 1], ["E5", 2], ["C#5", 2]],
  [["F5", 2], ["D5", 2], ["E5", 2], ["G5", 2], ["F5", 1], ["E5", 1], ["D5", 2], ["C#5", 2], ["E5", 2]],
  [["D5", 2], ["A4", 2], ["C5", 2], ["A4", 2], ["Bb4", 2], ["F4", 2], ["A4", 4]],
];

async function dark(ctx: BaseAudioContext): Promise<void> {
  const d = new Desk(ctx, 91, DARK, { gain: -6.4, room: 5, dark: 1700, top: 4600 });
  await d.rest();
  const bar = 4 * DARK_BEAT;
  const glass = glasses(d, 1.5);
  const bass = d.place({ gain: -7, wet: -13 });
  const mid = d.place({ gain: -14, pan: -0.2, wet: -7 });
  const lead = d.place({ gain: -11, pan: 0.12, wet: -6 });
  const chime = d.place({ gain: -19, pan: 0.3, wet: -5 });
  const pulse = drum(d, 78, 44, 0.8, 0.25);
  const floor = d.place({ gain: -10, wet: -10 });
  for (let v = 0; v < 8; v++) {
    await d.rest();
    for (let b = 0; b < 4; b++) {
      const at = (v * 4 + b) * bar + 0.03;
      const ground = GROUND[b]!;
      const weight = [-6, -4, -2, -1, 1, 0, -2, -7][v]!;
      bow(d, bass, hz(ground) * 2, at, bar * 0.94, { gain: weight - 2, attack: 0.25, bright: 4, release: 0.4 });
      bow(d, bass, hz(ground), at, bar * 0.94, { gain: weight - 4, attack: 0.3, bright: 7, release: 0.4 });
      // Two beats of a slow heart, there from first to last.
      d.play(pulse, at, floor, weight + 1);
      d.play(pulse, at + 1.5 * DARK_BEAT, floor, weight - 6);
      if (v >= 1 && v <= 6) TURNS[b]!.forEach((n, k) => d.play(glass(n), human(d, at + (k * DARK_BEAT) / 2, 0.01), chime, (k === 0 ? 0 : -3) + (v === 1 ? -3 : v === 6 ? -4 : 0)));
      if (v >= 3 && v <= 6) for (const n of DARK_CHORDS[b]!) bow(d, mid, hz(n), at, bar * 0.98, { gain: (v === 4 || v === 5 ? -2 : -7), attack: 0.5, bright: 3.4, release: 0.5 });
    }
  }
  await d.rest();
  OVER.forEach((line, i) => plays(d, lead, { ...BOW, attack: 0.14, bright: i === 0 ? 5.5 : 3.6, release: 0.25 }, notes(line, (2 + i) * 4 * bar + 0.05, DARK_BEAT, { gain: [-2, -3, 0, -1, -5][i]!, held: 0.96 })));
  // When everything has gone, the ferry, still asking.
  const horn = d.place({ gain: -16, pan: 0.4, wet: -2 });
  for (const [n, at, dur] of [["A2", 29 * bar, 2], ["D3", 29 * bar + 2.2, 3.4]] as const) bow(d, horn, hz(n), at, dur, { gain: 0, attack: 0.5, bright: 3, release: 0.9 });
}

async function darkLate(ctx: BaseAudioContext): Promise<void> {
  const d = new Desk(ctx, 97, DARK, { gain: -4.4, room: 5, dark: 1700, top: 5000 });
  await d.rest();
  const bar = 4 * DARK_BEAT;
  const deep = drum(d, 88, 42, 0.9, 0.5);
  const tap = drum(d, 190, 120, 0.2, 0.9);
  const floor = d.place({ gain: -9, wet: -9 });
  const nave = d.place({ gain: -17, wet: -4 });
  const left = d.place({ gain: -23, pan: -0.55, wet: -7 });
  const right = d.place({ gain: -23, pan: 0.55, wet: -7 });
  for (let v = 0; v < 8; v++) {
    await d.rest();
    for (let b = 0; b < 4; b++) {
      const at = (v * 4 + b) * bar + 0.03;
      const g = [-4, -3, -1, 0, 1, 0, -1, -4][v]!;
      for (const [k, x, gain] of [[0, deep, 0], [1.5, deep, -5], [2, tap, -6], [2.5, deep, -8], [3, tap, -8], [3.5, tap, -5]] as const) d.play(x, human(d, at + k * DARK_BEAT, 0.006), floor, gain + g);
      if (b === 3) for (let k = 0; k < 6; k++) d.play(tap, at + (3 + k / 6) * DARK_BEAT, floor, -16 + k * 2 + g);
      if (v >= 1 && v <= 6) DARK_CHORDS[b]!.forEach((n, i) => i > 0 && voices(d, nave, hz(n) * (v === 4 ? 2 : 1), at, bar * 1.12, -2, 0.8, 0.2));
      for (const [n, to] of [[DARK_CHORDS[b]![2], left], [DARK_CHORDS[b]![3], right]] as const) shaken(d, to, hz(n) * 2, at, 16, DARK_BEAT / 4, 4, 1 + g);
    }
  }
}

export const MUSIC = {
  "keeper.1": bed(KING, king),
  "keeper.1.late": bed(KING, kingLate, "keeper.1"),
  "keeper.2": bed(BELLS, bells),
  "keeper.2.late": bed(BELLS, bellsLate, "keeper.2"),
  "keeper.3": bed(DARK, dark),
  "keeper.3.late": bed(DARK, darkLate, "keeper.3"),
};
