// The tune. There is one, and all the game's music is it (states.ts).
//
// Its first bar is what everybody on every floor says: PUT-IT-DOWN, two short and one long. Said over a chord of C, E D wants
// to come down on C, and it never does: at first it sags too far (E D G), gets up again (A C E) and is said a floor higher (F E A,
// B D F), then twice running (G F B flat); then they heave it to the top, where it slips half a step (A, A flat), and at the end,
// where nothing but C is left, somebody jerks it up an octave: E D, and the high C. The end in which it is put down, E D C, is
// heard once, by whoever has won.
//
// It is written in C, on the white keys but for the slips, since each key of the hand is a white key with its own note.

/** Keys one after another, each with how many beats it takes: "E5:.5 D5:.5 -:1", `-` for none, `!` for one let go at once. A bar has four. */
export type Line = readonly (readonly [key: string | null, beats: number, short?: boolean])[];
export const line = (s: string): Line => s.trim().split(/[\s|]+/).map((w) => ((at) => [w.slice(0, at) === "-" ? null : w.slice(0, at), Number.parseFloat(w.slice(at + 1)), w.endsWith("!")] as const)(w.indexOf(":")));
export const beatsOf = (l: Line): number => l.reduce((n, [, b]) => n + b, 0);

/** Two floors, each a step over the last; twice more, quicker; to the top, and it slips. */
const RISES = "E5:.5 D5:.5 G4:1.5 A4:.5 C5:.5 E5:2.5 -:2 | F5:.5 E5:.5 A4:1.5 B4:.5 D5:.5 F5:2.5 -:1 F5:.5 F#5:.5 | G5:.5 F5:.5 Bb4:1 G5:.5 F5:.5 Bb4:1 | A5:1.5 Ab5:2.5";
/** What it comes to at first: it stays in the air. */
const HANGS = "G5:1.5 E5:.5 C5:1 E5:1 | D5:3 -:1";
/** Up to the door, and then up instead of down. */
const DOOR = "G5:1.5 E5:.5 A4:1 B4:1";
const JERKED = "E5:.5 D5:.5 C6:1! -:2";
/** The beautiful one: while the bass goes down the stair under it, it climbs, and then it slides, a step at a time, and is pushed up again by half steps. */
const SINGS = "A4:1.5 B4:.5 C5:1 E5:1 | D5:3 B4:1 | C5:1.5 D5:.5 E5:1 G5:1 | F#5:3 D5:1 | A5:1.5 G5:.5 F5:1 C5:1 | G5:1.5 F5:.5 E5:1 B4:1 | F5:1.5 E5:.5 D5:1 A4:1";
const PUSHED = "B4:1 C5:1 C#5:1 D5:.5 D#5:.5";

export const TUNE = {
  a: line(`${RISES} | ${HANGS}`),
  a2: line(`${RISES} | ${DOOR} | ${JERKED}`),
  b: line(`${SINGS} | ${PUSHED}`),
  /** After the last bar, from further and further down the stair. */
  calls: line("-:2 E5:.5 D5:.5 G4:1 | -:2 F5:.5 E5:.5 A4:1 | -:2 E5:.5 D5:.5 G4:1 | -:4"),
  /** The end: the same way to the door, and it is put down. */
  rises: line("G5:.5 F5:.5 Bb4:1 G5:.5 F5:.5 Bb4:1 | A5:1.5 Ab5:2.5"), door: line(DOOR), down: line("E5:1 D5:3 | C5:8"),
};

/** A chord as the left hand has it: the bass, the bass's other foot, and what lies between it and the tune. */
export type Chord = { readonly bass: string; readonly foot: string; readonly mid: readonly string[] };
const CHORDS = {
  C: { bass: "C3", foot: "G2", mid: ["G3", "C4", "E4"] },
  C7: { bass: "E2", foot: "C3", mid: ["G3", "Bb3", "E4"] },
  Am: { bass: "A2", foot: "E3", mid: ["G3", "C4", "E4"] },
  Dm: { bass: "D3", foot: "A2", mid: ["F3", "A3", "C4"] },
  G7: { bass: "G2", foot: "D3", mid: ["F3", "B3", "D4"] },
  F: { bass: "F2", foot: "C3", mid: ["A3", "C4", "F4"] },
  Fm: { bass: "F2", foot: "C3", mid: ["Ab3", "C4", "F4"] },
  "C/G": { bass: "G2", foot: "C3", mid: ["G3", "C4", "E4"] },
  A7: { bass: "A2", foot: "E3", mid: ["G3", "C#4", "E4"] },
  D7: { bass: "D3", foot: "A2", mid: ["F#3", "A3", "C4"] },
  "E7/G#": { bass: "G#2", foot: "E3", mid: ["E3", "B3", "D4"] },
  "Am/G": { bass: "G2", foot: "E3", mid: ["E3", "A3", "C4"] },
  "D7/F#": { bass: "F#2", foot: "D3", mid: ["D3", "A3", "C4"] },
  Em: { bass: "E2", foot: "B2", mid: ["G3", "B3", "D4"] },
  /** For the bar in which the tune is pushed up by half steps: nothing in its way. */
  G: { bass: "G2", foot: "D3", mid: ["D3", "F3", "G3"] },
} as const satisfies Record<string, Chord>;
export type ChordName = keyof typeof CHORDS;
export const chord = (n: ChordName): Chord => CHORDS[n];
/** Bars, each of one chord or of two. */
const bars = (s: string): (readonly ChordName[])[] => s.split("|").map((b) => b.trim().split(" ") as ChordName[]);
export const UNDER = {
  a: bars("C | Am | Dm | G7 | C7 | F Fm | C/G A7 | D7 G7"),
  a2: bars("C | Am | Dm | G7 | C7 | F Fm | C/G G7 | C"),
  b: bars("Am | E7/G# | Am/G | D7/F# | F | Em | Dm | G"),
  calls: bars("C A7 | Dm G7 | C A7 | D7 G7"),
  rises: bars("C7 | F Fm"), door: bars("C/G G7"),
};
