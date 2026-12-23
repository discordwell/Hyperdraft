// The tune (tune.ts) in the states it is heard in: whole; picked at with a finger; under a fight; gone wrong in the lift; through a
// wall; and put down. Each is a list of keys struck, in beats, and a piano in its room (piano.ts), so it can be read before it is heard.

import type { AudioBed } from "../../../../packages/shell/src/game.ts";
import { Piano, type Stands, db, keyOf, slippedBy } from "./piano.ts";
import { type Chord, type ChordName, type Line, TUNE, UNDER, beatsOf, chord, line } from "./tune.ts";

/** A key struck: when and for how long, in beats, and how hard, 0 to 1. */
export type Struck = { readonly at: number; readonly key: string; readonly held: number; readonly hard: number };
export type Score = {
  readonly bpm: number;
  readonly beats: number;
  /** Where in a beat its half falls: 0.5 is even. */
  readonly swing: number;
  /** How far a hand is early or late, s. */
  readonly loose: number;
  readonly keys: readonly Struck[];
  /** The lift's bell, by the beat it rings at. */
  readonly bells?: readonly number[];
  readonly stands: Stands;
  readonly rate: number;
};

// ---- two hands -------------------------------------------------------------------------------------------------------

type Touch = { readonly hard?: number; /** How much of a note's own time it is held. */ readonly held?: number; readonly up?: number; /** A second note under the long ones, out of these chords. */ readonly over?: readonly (readonly ChordName[])[] };
const NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"] as const;
const nameOf = (key: number): string => `${NAMES[key % 12]}${Math.floor(key / 12) - 1}`;

const chordAt = (under: readonly (readonly ChordName[])[], beat: number): Chord => {
  const bar = under[Math.min(under.length - 1, Math.floor(beat / 4))]!;
  return chord(bar[Math.min(bar.length - 1, Math.floor((beat % 4) / (4 / bar.length)))]!);
};
/** The right hand: the higher the harder, a long note more than a short one, and the first of a bar leans. */
function sing(l: Line, from: number, o: Touch = {}): Struck[] {
  const { hard = 0.55, held = 0.96, up = 0, over } = o, out: Struck[] = [];
  let b = 0;
  for (const [key, beats, short] of l) {
    if (key !== null) {
      const k = keyOf(key) + up, at = from + b, lean = (b % 4 === 0 ? 0.05 : b % 1 === 0 ? 0.02 : -0.03) + (beats >= 1 ? 0.04 : -0.02) + (k - 74) * 0.004;
      out.push({ at, key: nameOf(k), held: short === true ? 0.3 : beats * held, hard: hard + lean });
      if (over !== undefined && beats >= 1 && short !== true) {
        // The note of the chord that lies next under it, a third off at the least.
        const c = chordAt(over, b + (b % 1 === 0.5 && beats > 1 ? 0.5 : 0)), of = new Set([c.bass, ...c.mid].map((n) => keyOf(n) % 12));
        const under = Array.from({ length: 7 }, (_, i) => k - 3 - i).find((n) => of.has(n % 12));
        if (under !== undefined) out.push({ at, key: nameOf(under), held: beats * held, hard: (hard + lean) * 0.66 });
      }
    }
    b += beats;
  }
  return out;
}
/** The left hand out for a walk: the bass, what lies over it, the other foot, and that again. `full`: the whole of the chord. */
function strides(under: readonly (readonly ChordName[])[], from: number, hard = 0.42, full = true): Struck[] {
  return under.flatMap((bar, i) => [0, 1].flatMap((half): Struck[] => {
    const c = chord(bar[bar.length === 1 ? 0 : half]!), at = from + i * 4 + half * 2;
    return [
      { at, key: half === 1 && bar.length === 1 ? c.foot : c.bass, held: 0.9, hard: hard - half * 0.03 },
      ...(full ? c.mid : c.mid.slice(1)).map((key) => ({ at: at + 1, key, held: 0.42, hard: hard * 0.68 })),
    ];
  }));
}
/** The left hand lets it ring: the chord note by note, all of it held to the end of its bar. */
const ripples = (under: readonly (readonly ChordName[])[], from: number, hard = 0.34): Struck[] => under.flatMap(([name], i) => {
  const { bass, foot, mid } = chord(name!), [a, b, c] = mid as readonly [string, string, string];
  return [bass, a, b, c, foot, b, c, b].map((key, n): Struck => ({ at: from + i * 4 + n / 2, key, held: 4 - n / 2, hard: hard * (n === 0 ? 1.25 : n === 4 ? 0.95 : 0.78) }));
});
const bar = (n: number): number => n * 4;
/** How a round goes on from `from` beats into it. */
const turned = (s: Score, from: number): Score => ({ ...s, keys: s.keys.map((k) => ({ ...k, at: (k.at - from + s.beats) % s.beats })) });

// ---- the first page: whole, well played, a good piano, the morning ------------------------------------------------------

/** The bar the joke is in: the bass says where it ought to come down, and both hands jump. */
const jumps = (at: number, hard: number): Struck[] => [
  { at, key: "G2", held: 0.8, hard: hard * 0.8 },
  ...["C3", "E4", "G4"].map((key) => ({ at: at + 1, key, held: 0.3, hard: hard * 0.72 })),
];
/** What he puts in where the tune takes a breath. */
const FILLS = line("-:6 B2:1 C3:.5 C#3:.5 -:6 G2:1 F2:1");
/** The left hand of the first eight, without what the fills stand in for. */
const strolls = (under: readonly (readonly ChordName[])[], from: number, hard: number, full: boolean): Struck[] => [
  ...strides(under, from, hard, full).filter(({ at }) => ![6, 14].includes(at - from) && ![7, 15].includes(at - from)),
  ...sing(FILLS, from, { hard: hard + 0.06, held: 0.8 }),
];

const whole: Score = {
  bpm: 96, beats: bar(36), swing: 0.6, loose: 0.007, rate: 24_000,
  stands: { seed: 1201, gain: 0, room: { seconds: 1.5, dark: 4200, wet: -13 } },
  keys: [
    ...sing(TUNE.a, 0, { hard: 0.56 }), ...strolls(UNDER.a, 0, 0.4, false),
    ...sing(TUNE.a2, bar(8), { hard: 0.6 }), ...strolls(UNDER.a2.slice(0, 7), bar(8), 0.43, true), ...jumps(bar(15), 0.6),
    ...sing(TUNE.b, bar(16), { hard: 0.55, held: 1.02 }), ...ripples(UNDER.b, bar(16), 0.36),
    ...sing(TUNE.a2, bar(24), { hard: 0.64, over: UNDER.a2 }), ...strolls(UNDER.a2.slice(0, 7), bar(24), 0.46, true), ...jumps(bar(31), 0.66),
    ...sing(TUNE.calls, bar(32), { hard: 0.42 }), ...strides(UNDER.calls, bar(32), 0.36, false),
  ],
};

// ---- the way up: somebody picks at it with one finger -------------------------------------------------------------------

/** Each time a little of it, and then nothing for a while: at which beat, what, and how hard. */
const PICKED: readonly (readonly [at: number, what: string, hard: number])[] = [
  [1, "E5:1 D5:1 G4:3 A4:1 C5:1 E5:5", 0.4],
  [22, "F5:1 E5:1 A4:4", 0.36],
  // He looks for it, a key at a time.
  [37, "B4:1 C5:1.5 B4:1 D5:1 F5:5", 0.36],
  [58, "A4:2 B4:1 C5:1 E5:1.5 D5:5", 0.38],
  [79, "G5:1 F5:1 B4:2 G5:1 F5:1 B4:2 A5:3 Ab5:5", 0.4],
  [109, "E5:1.5 D5:6", 0.34],
  [128, "E4:1 D4:1 G3:5", 0.4],
  [145, "C5:1.5 D5:1 E5:1.5 G5:5", 0.36],
  [163, "E5:1.5 D5:2.5 G4:5", 0.32],
];
const HALF = 78;
const picked = (level: number): Score => ({
  bpm: 104, beats: 176, swing: 0.5, loose: 0.035, rate: 16_000,
  stands: { seed: 1301, gain: 3, under: 5200, slipped: slippedBy(level), room: { seconds: 2.8, dark: 2600, wet: -6 } },
  // Nobody lifts a finger off a key he has just found, so each rings into the next.
  keys: PICKED.flatMap(([at, what, hard]) => sing(line(what), at, { hard, held: 2.2 })),
});

// ---- the fight: the left hand is his, and hers is the right ---------------------------------------------------------------

/**
 * Two on a stair: he sets his foot, she sets hers. White keys only, for every key of the hand is one. The bass goes up a stair in
 * eight bars, down one, up again, and then stands: what he plays, what she answers, bar by bar; a bar without her is a held breath.
 */
const STAIR = `
  C3 G3 E3 C4 | D3 A3 F3 C4 | E3 G3 C3 B3 | F3 C4 A3 E4 | G3 D4 F3 B3 | A3 E4 G3 C4 | F3 C4 E3 A3 | G3 D4 G2 B3
  A2 E3 A3 C4 | G2 D3 G3 B3 | F2 C3 A3 C4 | E2 C3 G3 B3 | D3 A3 F3 C4 | C3 G3 E3 A3 | F2 C3 A3 - | G2 D3 G3 -
  C3 G3 E3 C4 | D3 A3 F3 C4 | E3 B3 G3 D4 | F3 C4 A3 E4 | G3 D4 F3 B3 | A3 E4 C4 G3 | D3 A3 F3 C4 | G2 D3 F3 B3
  C3 G3 - - | - E4 - - | F2 C3 - - | - A3 - - | E3 B3 - - | - D4 - - | G2 D3 - - | - F3 A3 B3`;
/** From this bar on they stand, and what he plays rings. */
const STANDS = 24;
/** She a little after the half beat, he on it. */
const STEPS = [0, 1.5, 2, 3.5] as const;
const steps = (s: string, hard: number): Struck[] => s.trim().split(/\s*[|\n]\s*/).flatMap((b, n) => b.trim().split(/\s+/).flatMap((key, i): Struck[] => (key === "-" ? [] : [{ at: bar(n) + STEPS[i]!, key, held: n >= STANDS ? 6 : i % 2 === 0 ? 1.7 : 1.3, hard: hard * [1, 0.7, 0.86, 0.64][i]! }])));
/** Hers: a scrap of it now and then, each with bars of nothing after it, and never the end. */
const SCRAPS: readonly (readonly [bar: number, what: string])[] = [
  [2, "E5:.5 D5:.5 G4:1.5 A4:.5 C5:.5 E5:3.5"],
  [6, "F5:.5 E5:.5 A4:1.5 B4:.5 D5:.5 F5:3"],
  [10, "A4:1.5 B4:.5 C5:1 E5:1 D5:4"],
  [14, "-:2 E5:.5 D5:.5 G4:3"],
  [20, "G5:.5 F5:.5 B4:1 G5:.5 F5:.5 B4:1 A5:3"],
  [22, "F5:1.5 E5:.5 D5:1 A4:1 B4:3"],
  [26, "C5:1.5 D5:.5 E5:1 G5:4"],
  [30, "-:1 E5:1.5 D5:3.5"],
];
const FIGHT = { bpm: 82, beats: bar(32), swing: 0.6, loose: 0.012, rate: 12_000 } as const;
const ROOM = { seconds: 1.8, dark: 2000, wet: -9 } as const;
const his: Score = { ...FIGHT, stands: { seed: 1401, gain: 0, under: 1500, room: ROOM }, keys: steps(STAIR, 0.42) };
const hers = (level: number): Score => ({ ...FIGHT, stands: { seed: 1402, gain: 0, under: 2600, slipped: slippedBy(level), room: ROOM }, keys: SCRAPS.flatMap(([b, what]) => sing(line(what), bar(b), { hard: 0.36, held: 1.15 })) });

// ---- the lift ----------------------------------------------------------------------------------------------------------

/** The tune where the lift has stopped: every key so many white keys higher, which is another floor and not the same tune. */
const WHITE = ["C", "D", "E", "F", "G", "A", "B"] as const;
const floors = (l: Line, up: number): Line => l.map(([key, b, short]) => {
  if (key === null) return [null, b];
  const i = WHITE.indexOf(key[0] as (typeof WHITE)[number]) + up;
  return [`${WHITE[((i % 7) + 7) % 7]}${Number(key.at(-1)) + Math.floor(i / 7)}`, b, short ?? false];
});
/** What becomes of the call there: the doors open on it and shut on it. */
const CALLS = line("E5:.5 D5:.5 G4:1.5 A4:.5 C5:.5 E5:2.5 -:2 | E5:.5 D5:.5 -:1 E5:.5 D5:.5 -:1 | E5:.5 D5:.5 G4:3 | -:4 | E4:.5 D4:.5 G3:3 | -:4");
/** It goes to the wrong floors, a bell at each: how many keys up, and what it hums on, on its cable, all the while. */
const STOPS: readonly (readonly [up: number, low: string, other: string])[] = [[1, "D2", "A2"], [2, "E2", "B2"], [3, "F2", "B2"], [-1, "B2", "F3"]];
const LIFT = { bpm: 104, beats: bar(40), swing: 0.5, loose: 0.004, rate: 12_000 } as const;
/** Down it goes, all the way, and the bell after it. */
const DROPS = line("F5:.5 D5:.5 E5:.5 C5:.5 D5:.5 B4:.5 C5:.5 A4:.5 | B4:.5 G4:.5 A4:.5 F4:.5 G4:.5 E4:.5 F4:.5 D4:.5 | B3:4");
const hums: Score = {
  ...LIFT, stands: { seed: 1501, gain: 0, under: 1700, room: ROOM },
  bells: [bar(0), bar(8), bar(16), bar(24), bar(28) + 1.5, bar(36)],
  keys: [
    // Three, three and two, like something turning over that has a tooth gone.
    ...STOPS.flatMap(([, low, other], n) => Array.from({ length: 8 }, (_, b) => [0, 1.5, 3].map((at, i): Struck => ({ at: bar(n * 8 + b) + at, key: i === 1 ? other : low, held: i === 2 ? 0.6 : 1.2, hard: i === 0 ? 0.5 : 0.38 }))).flat()),
    ...sing(line("B2:1.5 F3:1.5 B2:1 | B2:1.5 F3:1.5 B2:1 | B2:4 | -:4 | E2:2 F2:2 | E2:2 F2:2 | E2:4 | A2:2 B2:2"), bar(32), { hard: 0.44 }),
  ],
};
const stuck = (level: number): Score => ({
  ...LIFT, stands: { seed: 1502, gain: 0, under: 3000, slipped: slippedBy(level), room: ROOM },
  keys: [
    ...STOPS.flatMap(([up], n) => sing(floors(CALLS, up), bar(n * 8 + 1), { hard: 0.4 }).filter(({ at }) => at < bar(n * 8 + 8))),
    ...sing(DROPS, bar(32) + 2, { hard: 0.36, held: 1.4 }), ...sing(floors(line("E5:.5 D5:.5 -:3 | E5:.5 D5:.5 -:3"), 0), bar(37), { hard: 0.34 }),
  ],
});

// ---- lost, and won -------------------------------------------------------------------------------------------------------

/** In somebody's flat, somebody who has it now: the last of it as far as he knows it, and once more from the door. */
const theirs: Score = {
  bpm: 80, beats: bar(20), swing: 0.56, loose: 0.028, rate: 8_000,
  stands: { seed: 1601, gain: 0, under: 760, steep: 2, over: 90, slipped: slippedBy(2), room: { seconds: 1.3, dark: 900, wet: -3 } },
  keys: [
    ...sing(TUNE.rises, bar(1), { hard: 0.56 }), ...strides(UNDER.rises, bar(1), 0.46, false),
    ...sing(TUNE.door, bar(3), { hard: 0.55 }), ...strides(UNDER.door, bar(3), 0.44, false),
    ...sing(line("E5:1 D5:5"), bar(4), { hard: 0.5 }), { at: bar(4), key: "G2", held: 4, hard: 0.42 },
    ...sing(TUNE.door, bar(7), { hard: 0.52 }), ...strides(UNDER.door, bar(7), 0.42, false),
    ...sing(line("E5:1 D5:2 -:1 E5:1 D5:6"), bar(8), { hard: 0.46 }), { at: bar(8), key: "G2", held: 4, hard: 0.4 },
    ...sing(line("A4:1.5 B4:.5 C5:1 E5:1 | D5:3 B4:1 | C5:1.5 D5:.5 E5:1 G5:1 | F#5:5"), bar(12), { hard: 0.48 }), ...ripples(UNDER.b.slice(0, 4), bar(12), 0.34),
    ...sing(line("E5:1.5 D5:5"), bar(17), { hard: 0.4 }),
  ],
};

/** Put down. It begins with its end, and then it is a whole tune at last, slow, and comes to the same end each time round. */
const home: Score = {
  bpm: 80, beats: bar(28), swing: 0.58, loose: 0.011, rate: 24_000,
  stands: { seed: 1701, gain: 1, room: { seconds: 2.4, dark: 3600, wet: -10 } },
  keys: [
    ...sing(TUNE.rises, bar(1), { hard: 0.58, over: UNDER.rises }), ...ripples([["C7"]], bar(1), 0.4), ...["F2", "C3", "A3"].map((key) => ({ at: bar(2), key, held: 2, hard: 0.42 })), ...["F2", "Ab3", "C4"].map((key) => ({ at: bar(2) + 2, key, held: 2, hard: 0.4 })),
    ...sing(TUNE.door, bar(3), { hard: 0.6, over: UNDER.door }), ...["G2", "E3", "C4"].map((key) => ({ at: bar(3), key, held: 2, hard: 0.42 })), ...["G2", "D3", "F3"].map((key) => ({ at: bar(3) + 2, key, held: 2, hard: 0.44 })),
    // Down it comes, and then the feet of it on the floor, one end and then the other.
    ...sing(TUNE.down, bar(4), { hard: 0.62, held: 1.05 }), ...["G2", "F3", "B3"].map((key) => ({ at: bar(4) + 1, key, held: 3, hard: 0.38 })),
    ...["G3", "E4"].map((key) => ({ at: bar(5), key, held: 11, hard: 0.44 })), { at: bar(5), key: "G2", held: 11, hard: 0.46 }, { at: bar(5) + 1, key: "C2", held: 10, hard: 0.5 },
    ...sing(TUNE.a, bar(9), { hard: 0.46 }), ...ripples(UNDER.a.map(([c]) => [c!]).slice(0, 5), bar(9), 0.3), ...strides(UNDER.a.slice(5), bar(14), 0.34, false),
    ...sing(TUNE.b, bar(17), { hard: 0.5, held: 1.04, over: UNDER.b }), ...ripples(UNDER.b, bar(17), 0.33),
    ...ripples([["C7"]], bar(25), 0.3).filter(({ at }) => at < bar(26)), ...sing(line("E5:3 -:1 | D5:4"), bar(25), { hard: 0.36 }), ...["F2", "C3", "A3"].map((key) => ({ at: bar(26), key, held: 4, hard: 0.34 })),
  ],
};

export const SCORES = {
  whole,
  // It is taken up at its beginning or in its middle, so that no two floors one after the other begin alike.
  "picked.0": picked(0), "picked.1": picked(1), "picked.2": picked(2), "half.0": turned(picked(0), HALF), "half.1": turned(picked(1), HALF), "half.2": turned(picked(2), HALF),
  his, "hers.0": hers(0), "hers.1": hers(1), "hers.2": hers(2),
  hums, "stuck.0": stuck(0), "stuck.1": stuck(1), "stuck.2": stuck(2),
  theirs, home,
} as const satisfies Record<string, Score>;
export type StateName = keyof typeof SCORES;

// ---- drawn -------------------------------------------------------------------------------------------------------------

const secondsOf = (s: Score): number => (s.beats * 60) / s.bpm;
/** What rings on past the round's end, over its beginning, s: the last key let go, its damper, and the room. */
const tailOf = (s: Score): number => Math.max(...s.keys.map((k) => ((k.at + k.held) * 60) / s.bpm)) + 0.6 - secondsOf(s) + s.stands.room.seconds;
/** When a beat is: its half comes late by the swing, and what lies between them bends with it. */
export function timeOf(s: Score, beat: number): number {
  const whole = Math.floor(beat), u = beat - whole;
  return ((whole + (u < 0.5 ? u * 2 * s.swing : s.swing + (u - 0.5) * 2 * (1 - s.swing))) * 60) / s.bpm;
}
/** The bell over the lift's door, as the fight has it. */
function bell(ctx: BaseAudioContext, to: AudioNode, at: number): void {
  for (const [f, falls, amp] of [[1318, 1.5, 0.5], [2640, 0.7, 0.16], [3990, 0.3, 0.06]] as const) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = f;
    g.gain.setValueAtTime(0, 0);
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(amp * db(-14), at + 0.002);
    g.gain.exponentialRampToValueAtTime(amp * db(-74), at + falls);
    o.connect(g).connect(to);
    o.start(at);
    o.stop(at + falls + 0.1);
  }
}
async function draw(ctx: BaseAudioContext, s: Score): Promise<void> {
  const p = new Piano(ctx, s.stands);
  // The hand is late as often as early, and nothing is before the round begins.
  await p.play(s.keys.map((k) => ({ key: k.key, at: Math.max(0, timeOf(s, k.at) + s.loose + p.between(-s.loose, s.loose)), held: (k.held * 60) / s.bpm, hard: k.hard * p.between(0.94, 1.06) })));
  for (const b of s.bells ?? []) bell(ctx, p.into, timeOf(s, b) + s.loose);
}

/**
 * How loud each stands, dB. Out of the loudspeaker the first page is at some -20 LUFS, a fight's two hands 9 under that and 12 under a key
 * of the hand, which is always the nearest thing one hears, and what comes through a wall 4 under it (render.mjs measures them).
 */
const LEVEL: Readonly<Record<StateName, number>> = {
  whole: -1, "picked.0": -6, "picked.1": -6, "picked.2": -6, "half.0": -6, "half.1": -6, "half.2": -6,
  his: -5, "hers.0": -5, "hers.1": -5, "hers.2": -5, hums: -3.5, "stuck.0": -3.5, "stuck.1": -3.5, "stuck.2": -3.5, theirs: -6, home: -1,
};
const LIES_ON: Partial<Readonly<Record<StateName, StateName>>> = { "hers.0": "his", "hers.1": "his", "hers.2": "his", "stuck.0": "hums", "stuck.1": "hums", "stuck.2": "hums" };
export const BEDS = Object.fromEntries((Object.entries(SCORES) as [StateName, Score][]).map(([id, s]): [StateName, AudioBed] => [id, {
  seconds: secondsOf(s), tail: Math.max(1, tailOf(s)), rate: s.rate, level: LEVEL[id], ...(LIES_ON[id] === undefined ? {} : { layerOf: LIES_ON[id] }), draw: (ctx) => draw(ctx, s),
}])) as Readonly<Record<StateName, AudioBed>>;
export { beatsOf };
