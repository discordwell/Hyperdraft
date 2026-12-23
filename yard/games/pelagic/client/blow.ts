// How hard a blow is felt, by what it takes: one measure for its picture (board/blows.ts), the time each part of it has
// (beats.tsx) and its sound (audio/cues.ts). A blow has a wind-up, a contact and a consequence (the owner, 2026-12-23);
// a speed or a motion level shortens the three and leaves none out.

import type { SoundAsk } from "../../../packages/shell/src/game.ts";
import type { One } from "../audio/cues.ts";

/** From here on a blow is a heavy one. */
export const HEAVY = 7;

/** How hard, 0 to 1: a nip of 1 is a sixth of it, 3 a third, 8 two thirds, 14 and more all of it. */
export const force = (n: number): number => Math.min(1, Math.max(0, n) / 14) ** 0.7;

/** Whether a strike of the hunt's is the first of a turn, comes after another of them has struck, or is the next of the same one, which follow closest on one another. */
export type Turn = "first" | "after" | "next";
/** What it takes to draw back and get there, in ms at Normal. */
export const windMs = (n: number, nth: Turn): number => ({ first: 440, after: 350, next: 290 })[nth] + 110 * force(n);
/** The third of a row and those after it come quicker and quicker: how much of that the one after `i` others takes. */
export const closing = (i: number): number => Math.max(0.7, 1 - 0.1 * Math.max(0, i - 1));
/** The part of that in which it is on its way. */
export const GOES = { first: 0.38, next: 0.46 } as const;
/** What a blow of theirs holds where it lands, and is felt. */
export const feltMs = (n: number): number => 170 + 170 * force(n);
/** How long of that the water holds its breath. */
export const holdMs = (n: number): number => feltMs(n) * (0.2 + 0.16 * force(n));
/** What it takes where it meets one of `n` and goes on past it with what is left of it, to land on the next: it is hardly held up. */
export const throughMs = (n: number): number => holdMs(n) + 190;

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
/** What is heard of one of hers of `n` that is there in `ms`, as its cue ends: hurried, only the end of it. */
export const heardGoing = (n: number, ms: number): SoundAsk => ({ sound: "strike.goes" satisfies One, lands: RUSH, rate: Math.round((RUSH / ms) * 100) / 100, gain: Math.round((force(n) * 8 - 5) * 10) / 10 });
/** How loud each of hers is as it lands, as it was drawn (audio/patches.ts): LUFS over 125 ms, before the page's limiter. */
export const LANDS_AT = { light: -13.5, mid: -11.5, heavy: -7 } as const;
/** What is heard of each of a row of hers as it lands on the hunter, `ns` what each takes: a tone up each time, no more than an octave in all, and the last the loudest. */
export function heardLanding(ns: readonly number[]): readonly SoundAsk[] {
  const tone = Math.min(2, 12 / Math.max(1, ns.length - 1));
  let loudest = -Infinity;
  return ns.map((n, i) => {
    if (n <= 0) return { sound: "guard.holds" satisfies One };
    const by = n <= 3 ? "light" : n <= 9 ? "mid" : "heavy";
    const up = ns.length === 1 ? 0 : -2.5 + 3 * (i / (ns.length - 1));
    const gain = ns.length > 1 && i === ns.length - 1 ? Math.min(9, Math.max(up, loudest + 1.5 - LANDS_AT[by])) : up;
    loudest = Math.max(loudest, LANDS_AT[by] + gain);
    return { sound: `strike.${by}` satisfies One, rate: Math.round(2 ** ((i * tone) / 12) * 1000) / 1000, gain: Math.round(gain * 10) / 10 };
  });
}
/** How a blow differs from the one before it, by how many have landed on her this turn: its pitch, and dB. */
const NOT_AGAIN = [[1, 0], [0.94, -0.8], [1.05, -0.3], [0.97, 0.5], [1.03, -0.6]] as const;
/** What is heard of `n` of theirs landing after `i` others: the harder, the lower and the louder, and no two after one another the same. */
const heardOn = (light: One, heaviest: One) => (n: number, i: number): SoundAsk & { readonly sound: One } => {
  const heavy = n >= HEAVY;
  const u = Math.min(1, Math.max(0, heavy ? (n - HEAVY) / (14 - HEAVY) : (n - 1) / (HEAVY - 2)));
  const [pitch, db] = NOT_AGAIN[i % NOT_AGAIN.length]!;
  return { sound: heavy ? heaviest : light, rate: Math.round((heavy ? 1.05 - 0.13 * u : 1.1 - 0.16 * u) * pitch * 1000) / 1000, gain: Math.round((-1.5 + 2.5 * u + db) * 10) / 10 };
};
/** On Maren. */
export const heardOnHer = heardOn("maren.light", "maren.heavy");
/** On whoever stands before her. */
export const heardOnGuard = heardOn("guard.holds", "guard.heavy");
/** What is heard of a strike of `n` of theirs that lands in `ms`: the harder, the louder, and over as it lands, which its cue ends with: hurried, only the end of it. */
export function heardComing(n: number, nth: Turn, ms: number): SoundAsk {
  const q = nth === "next" ? COMES.next : COMES.first;
  return { sound: q.sound, lands: q.ms, rate: Math.round((q.ms / ms) * 100) / 100, gain: Math.round((force(n) * 8 - 5) * 10) / 10 };
}
