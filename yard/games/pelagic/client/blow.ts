// How hard a blow is felt, by what it takes: one measure for its picture (board/blows.ts), the time each part of it has
// (beats.tsx) and its sound (audio/cues.ts). A blow has a wind-up, a contact and a consequence (the owner, 2026-12-23);
// a speed or a motion level shortens the three and leaves none out.

import type { SoundAsk } from "../../../packages/shell/src/game.ts";
import type { One } from "../audio/cues.ts";

/** From here on a blow is a heavy one. */
export const HEAVY = 7;

/** How hard, 0 to 1: a nip of 1 is a sixth of it, 3 a third, 8 two thirds, 14 and more all of it. */
export const force = (n: number): number => Math.min(1, Math.max(0, n) / 14) ** 0.7;

/**
 * What a blow on Maren or on the hunter weighs: the share it takes of what that one had. A quarter of it is 1, as heavy as
 * one of 14 on anybody else, and from there on it goes on growing: half of it is 1.6, all of it 2.6 (the judge's film,
 * 2026-12-23: 17 of 60 and 32 of 43 were one blow).
 */
export const weighs = (n: number, had: number): number => (4 * Math.min(1, Math.max(0, n) / Math.max(1, had))) ** 0.7;
/** What one had, as far as that goes by it: one that is nearly spent is not thrown about by every nip. */
export const hadOf = (hp: number, max: number): number => Math.max(hp, 0.4 * max);
/** From this weight on all of the water is pushed by it. */
export const PUSHES = 1;
/** A blow as it is told: `n` is what it takes, and written; `w` what it weighs; `felt` what is felt of it, which is more only where it is the last of a row, with all of them behind it. `held`: what came to a guard that lives through it, all of which it stopped. */
export type Heft = { readonly n: number; readonly w: number; readonly felt: number; readonly held?: number };
/** Of what has no life worth the measure: a kin, or one of hers. */
export const heft = (n: number, w: number = force(n), felt: number = w): Heft => ({ n, w, felt });
/** What the last of a row is felt as: most of what the row took together, whatever it takes itself. */
export const lastOf = (w: number, row: number): number => Math.max(w, 0.8 * row);
/** A weight as it is drawn: past 1 its picture grows slower, or a burst would hide who was hit. */
export const seen = (w: number): number => (w <= 1 ? w : 1 + 0.6 * (w - 1));

/** Whether a strike of the hunt's is the first of a turn, comes after another of them has struck, or is the next of the same one, which follow closest on one another. */
export type Turn = "first" | "after" | "next";
/** What one of weight `w` takes to draw back and get there, in ms at Normal. */
export const windMs = (w: number, nth: Turn): number => ({ first: 440, after: 350, next: 290 })[nth] + 110 * seen(w);
/** The third of a row and those after it come quicker and quicker: how much of that the one after `i` others takes. */
export const closing = (i: number): number => Math.max(0.7, 1 - 0.1 * Math.max(0, i - 1));
/** The part of that in which it is on its way. */
export const GOES = { first: 0.38, next: 0.46 } as const;
/** What a blow of weight `w` holds where it lands, and is felt. */
export const feltMs = (w: number): number => 170 + 170 * seen(w);
/** How long of that the water holds its breath. */
export const holdMs = (w: number): number => feltMs(w) * Math.min(0.44, 0.2 + 0.16 * seen(w));
/** What it takes where it meets one with `w` and goes on past it with what is left of it, to land on the next: it is hardly held up. */
export const throughMs = (w: number): number => holdMs(w) + 190;

/** One of hers draws back and gets there, in ms at Normal, where none lands before it. */
export const RUSH = 330;
/** From one of hers landing to the next, in ms at Normal: quicker and quicker (Pelagic's film, 2026-12-23: "420, 340, 280, 240 ms apart, each a tone higher, the last loudest"). */
const APART = [420, 340, 280, 240, 205, 175] as const;
/** However many they are, this long from the first to the last. */
const ROW = 1900;
/** How long each of a row of `n` of hers has from the one before it landing till it lands itself. */
export function rowOf(n: number): readonly number[] {
  const gaps = Array.from({ length: Math.max(0, n - 1) }, (_, i) => APART[i] ?? 150);
  const k = Math.min(1, ROW / gaps.reduce((sum, x) => sum + x, 1));
  return [RUSH, ...gaps.map((x) => Math.max(90, x * k))];
}
/** The part of that in which it is on its way. */
export const RUSHES = 0.55;

/** A strike of the hunt's as it draws back and comes: the first of a turn, and each that follows close on it. `ms`: how long each is as it was made. */
const COMES = { first: { sound: "hunt.winds", ms: 460 }, next: { sound: "hunt.comes", ms: 280 } } as const satisfies Record<string, { readonly sound: One; readonly ms: number }>;
/** What is heard of one of hers of weight `w` that is there in `ms`, as its cue ends: hurried, only the end of it. */
export const heardGoing = (w: number, ms: number): SoundAsk => ({ sound: "strike.goes" satisfies One, lands: RUSH, rate: Math.round((RUSH / ms) * 100) / 100, gain: Math.round((Math.min(1, w) * 8 - 5) * 10) / 10 });
/** The water a heavy blow moves, heard under the blow itself and long after it: the heavier, the deeper and the longer, and the music goes down under it. */
export const heardUnder = (felt: number): readonly SoundAsk[] =>
  felt < PUSHES ? [] : [{ sound: "blow.deep" satisfies One, rate: Math.round((1.12 - 0.22 * (felt - PUSHES)) * 1000) / 1000, gain: Math.round((-3 + 3 * (felt - PUSHES)) * 10) / 10, dip: Math.round(30 + 20 * (felt - PUSHES)) / 10 }];
/** How loud each of hers is as it lands, as it was drawn (audio/patches.ts): LUFS over 125 ms, before the page's limiter. */
export const LANDS_AT = { light: -13.5, mid: -11.5, heavy: -7 } as const;
/** What is heard of each of a row of hers as it lands on the hunter: a tone up each time, no more than an octave in all, and the last the loudest, with the weight of all of them under it. */
export function heardLanding(row: readonly Heft[]): readonly (readonly SoundAsk[])[] {
  const tone = Math.min(2, 12 / Math.max(1, row.length - 1));
  let loudest = -Infinity;
  return row.map(({ n, w, felt }, i) => {
    if (n <= 0) return [{ sound: "guard.holds" satisfies One }];
    const by = w <= 0.42 ? "light" : w <= 0.75 ? "mid" : "heavy";
    const up = row.length === 1 ? 0 : -2.5 + 3 * (i / (row.length - 1));
    const gain = row.length > 1 && i === row.length - 1 ? Math.min(9, Math.max(up, loudest + 1.5 - LANDS_AT[by])) : up;
    loudest = Math.max(loudest, LANDS_AT[by] + gain);
    return [{ sound: `strike.${by}` satisfies One, rate: Math.round(2 ** ((i * tone) / 12) * 1000) / 1000, gain: Math.round(gain * 10) / 10 }, ...heardUnder(felt)];
  });
}
/** How a blow differs from the one before it, by how many have landed on her this turn: its pitch, and dB. */
const NOT_AGAIN = [[1, 0], [0.94, -0.8], [1.05, -0.3], [0.97, 0.5], [1.03, -0.6]] as const;
/** What is heard of one of theirs of weight `w` landing after `i` others: the harder, the lower and the louder, and no two after one another the same. */
const heardOn = (light: One, heaviest: One) => (w: number, i: number): SoundAsk & { readonly sound: One } => {
  const [from, nip] = [force(HEAVY), force(1)];
  const heavy = w >= from;
  const u = Math.min(1, Math.max(0, heavy ? (w - from) / (1 - from) : (w - nip) / (from - nip)));
  const [pitch, db] = NOT_AGAIN[i % NOT_AGAIN.length]!;
  // Past a quarter of her it goes on down, and is as much longer.
  const deep = 2 ** ((-3.5 * Math.max(0, w - 1)) / 12);
  return { sound: heavy ? heaviest : light, rate: Math.round((heavy ? 1.05 - 0.13 * u : 1.1 - 0.16 * u) * pitch * deep * 1000) / 1000, gain: Math.round((-1.5 + 2.5 * u + db) * 10) / 10 };
};
/** On Maren. */
export const heardOnHer = heardOn("maren.light", "maren.heavy");
/** On whoever stands before her. */
export const heardOnGuard = heardOn("guard.holds", "guard.heavy");
/** What is heard of a strike of weight `w` of theirs that lands in `ms`: the harder, the louder, and over as it lands, which its cue ends with: hurried, only the end of it. */
export function heardComing(w: number, nth: Turn, ms: number): SoundAsk {
  const q = nth === "next" ? COMES.next : COMES.first;
  return { sound: q.sound, lands: q.ms, rate: Math.round((q.ms / ms) * 100) / 100, gain: Math.round((Math.min(1, w) * 8 - 5) * 10) / 10 };
}
