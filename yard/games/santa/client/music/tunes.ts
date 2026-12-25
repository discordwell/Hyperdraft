// The five old tunes, in letters, all of them nobody's any more: Shchedryk (Leontovych, 1916, the soprano without its words), God Rest
// Ye Merry, Silent Night, Jingle Bells and the Dance of the Sugar Plum Fairy. All stand in G minor or its B flat, so that any may lie over
// any other.

import type { Name } from "./instruments.ts";
import type { Note } from "./band.ts";

const LETTER: Readonly<Record<string, number>> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** A key's number by its name: "A4" is 69. */
export function keyOf(name: string): number {
  const m = /^([A-G])([#b]?)(\d)$/.exec(name);
  if (m === null) throw new Error(`no key ${name}`);
  return 12 * (Number(m[3]) + 1) + LETTER[m[1]!]! + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
}
/** Keys one after another, each with its beats: "Bb4:1 A4:.5", `-` for none. */
export type Tune = readonly { readonly at: number; readonly key: number; readonly beats: number }[];
export function tune(s: string): Tune {
  let at = 0;
  return s.trim().split(/[\s|]+/).flatMap((w) => {
    const [key, n] = w.split(":") as [string, string], beats = Number(n), from = at;
    at += beats;
    return key === "-" ? [] : [{ at: from, key: keyOf(key), beats }];
  });
}
/** So much of a tune as falls into the beats from `from` to `to`, played on something. */
export const played = (t: Tune, on: Name, o: { readonly from?: number; readonly to?: number; readonly at?: number; readonly up?: number; readonly hard?: number; readonly slow?: number; readonly held?: number } = {}): Note[] => {
  const { from = 0, to = Infinity, at = 0, up = 0, hard = 0.5, slow = 1, held } = o;
  return t.filter((n) => n.at >= from - 1e-6 && n.at < to - 1e-6).map((n) => ({
    at: at + (n.at - from) * slow, on, key: n.key + up, hard: hard * (n.at % 1 === 0 ? 1 : 0.82), ...(held === undefined ? {} : { held: n.beats * slow * held }),
  }));
};

/** The four notes. */
export const FOUR = tune("Bb4:1 A4:.5 Bb4:.5 G4:1");
export const SHCHEDRYK = {
  answers: tune("D5:1 C5:.5 D5:.5 Bb4:1"),
  /** What goes down under them, a bar each. */
  goes: tune("G4:3 F4:3 Eb4:3 D4:3"),
  /** The high part of it, four bars. */
  calls: tune("G5:1 G5:.5 G5:.5 F5:.5 Eb5:.5 | D5:1 D5:.5 D5:.5 C5:.5 Bb4:.5 | C5:1 C5:.5 C5:.5 D5:.5 C5:.5 | G4:1 G4:.5 G4:.5 G4:1"),
  /** Up the stairs, two bars. */
  runs: tune("D4:.5 E4:.5 F#4:.5 G4:.5 A4:.5 Bb4:.5 | C5:1 D5:.5 C5:.5 Bb4:1"),
  ends: tune("D5:1 C5:.5 D5:.5 G4:3"),
} as const;

/** Four to a bar, and its upbeat before the first. */
export const REST_YE = tune(`
  G4:1 | G4:1 D5:1 D5:1 C5:1 | Bb4:1 A4:1 G4:1 F4:1 | G4:1 A4:1 Bb4:1 C5:1 | D5:3 G4:1 | G4:1 D5:1 D5:1 C5:1 | Bb4:1 A4:1 G4:1 F4:1 | G4:1 A4:1 Bb4:1 C5:1 | D5:3
  D5:1 | Eb5:1 C5:1 D5:1 Eb5:1 | F5:1 G5:1 D5:1 C5:1 | Bb4:1 G4:1 A4:1 Bb4:1 | C5:2 Bb4:1 C5:1 | D5:2 Eb5:1 D5:1 | D5:1 C5:1 Bb4:1 A4:1 | G4:2 Bb4:.5 A4:.5 G4:1 | C5:2 Bb4:1 C5:1 | D5:1 Eb5:1 F5:1 G5:1 | D5:1 C5:1 Bb4:1 A4:1 | G4:3`);

/** Two bars at a time: what one desk hears of it, and what the string has under it, at first and as it is finished. The last note of each is the one that has to be given. */
export const SILENT: readonly { readonly says: Tune; readonly low: string; readonly home: string }[] = ([
  ["F4:1.5 G4:.5 F4:1 | D4:3", "Bb2", "Bb2"], ["C5:2 C5:1 | A4:3", "F2", "F2"], ["Bb4:2 Bb4:1 | F4:3", "Bb2", "D3"], ["G4:2 G4:1 | Bb4:1.5 A4:.5 G4:1", "Eb2", "Eb2"], ["F4:1.5 G4:.5 F4:1 | D4:3", "Bb2", "G2"],
  ["C5:2 C5:1 | Eb5:1.5 C5:.5 A4:1 | Bb4:3", "F2", "Bb2"], ["Bb4:1.5 F4:.5 D4:1 | F4:1.5 Eb4:.5 C4:1 | Bb3:3", "F2", "Bb1"],
] as const).map(([says, low, home]) => ({ says: tune(says), low, home }));

export const JINGLE = tune(`
  E5:1 E5:1 E5:2 | E5:1 E5:1 E5:2 | E5:1 G5:1 C5:1.5 D5:.5 | E5:4 | F5:1 F5:1 F5:1.5 F5:.5 | F5:1 E5:1 E5:1.5 E5:.5 | E5:1 D5:1 D5:1 E5:1 | D5:2 G5:2 |
  E5:1 E5:1 E5:2 | E5:1 E5:1 E5:2 | E5:1 G5:1 C5:1.5 D5:.5 | E5:4 | F5:1 F5:1 F5:1.5 F5:.5 | F5:1 E5:1 E5:1.5 E5:.5 | G5:1 G5:1 F5:1 D5:1 | C5:4`);

/** Two to a bar. */
export const PLUM = tune(`
  -:.5 Bb6:.25 G6:.25 Bb6:.5 A6:.5 | F#6:.5 G6:.5 F6:.25 F6:.25 F6:.5 | E6:.25 E6:.25 E6:.5 Eb6:.25 Eb6:.25 Eb6:.5 | D6:.25 G6:.25 Eb6:.25 G6:.25 D6:.5 -:.5`);
