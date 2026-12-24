// How loud the game is as a whole, what gives way to what, and what keeps a sound from being heard twice alike.
// `pnpm yard film check mothlight` says where a session stands: some -18.5 LUFS, its peak under -1 dB, as in the other
// games here (2026-12-23: it stood at -28.5, for its sea and its tunes are soft and lie under most of a run).

import type { SoundAsk } from "../../../../packages/shell/src/game.ts";

/** In dB for each bus. */
export const GAIN = { master: 8, music: -2, effects: 1, ui: -7 } as const;

/**
 * How far the sea and the music stand back under a sound, in dB, and for how long, in ms, before they come back within
 * the second. Under a blow they are all but gone, for a keeper's strings and bells lie where a blow is heard; and they
 * have begun to go as its card is laid, for a string struck with the blow is as loud as it.
 */
const STANDS_BACK: Readonly<Record<string, readonly [dB: number, ms: number]>> = {
  "card.lay": [5, 160], "blow.comes": [6, 160], "blow.falls": [8, 200],
  "blow.first": [12, 160], "blow.wick": [12, 160], "blow.wall": [12, 160], "blow.ash": [12, 160], "blow.brine": [12, 160], "blow.tide": [12, 200], "blow.wing": [12, 130], "blow.stray": [8, 90], "blow.held": [9, 130],
  "weight.1": [13, 200], "weight.2": [15, 280], "weight.3": [18, 450],
  "hurt.held": [9, 160], "hurt.torn": [10, 140], "hurt.1": [12, 160], "hurt.2": [14, 240], "hurt.3": [17, 450], "hurt.4": [20, 700],
  "foe.falls": [7, 260], "planks.off": [9, 130],
};

/** How far a sound's pitch strays from one time to the next, in semitones: too little to be another blow, enough not to be the same one twice. */
const STRAYS = [0, 0.32, -0.24, 0.14, -0.35, 0.23, -0.12] as const;
/** What is no note strays that far; what has one in it a third as far; what is struck over the music, what climbs in a row and what a foe is known by, not at all. */
const LOOSE = /^(blow|weight|hurt|planks|mark|gold|touch|foe\.falls|flame|bleed|block|page|lift|oar|turn|card\.(draw|lay|drop|burn|shuffle|shadow))/;
const HELD = /^(voice|note|won|card\.rise|foe\.learns|fight|keeper|beacon|act|run)/;
const strays = (sound: string, n: number): number => (HELD.test(sound) ? 1 : 2 ** (STRAYS[n % STRAYS.length]! / (LOOSE.test(sound) ? 12 : 36)));

/** A sound asked for, as it goes into the mix the `n`th time; a softer one of many hits moves the music less. */
export function mixed<A extends SoundAsk>(ask: A, n: number): A {
  const [dB, ms] = STANDS_BACK[ask.sound] ?? [0, 0], dip = Math.max(ask.dip ?? 0, dB + Math.min(0, ask.gain ?? 0)), rate = (ask.rate ?? 1) * strays(ask.sound, n);
  return { ...ask, ...(rate === 1 ? {} : { rate }), ...(dip <= 0 ? {} : { dip }), ...(dip <= 0 || ms === 0 ? {} : { dipFor: ask.dipFor ?? ms }) };
}

/** The hand's own sounds, no two alike either; but a sweep over many things keeps to one pitch, for that is how the shell knows a row of ticks and softens it. */
export function byHand<T extends readonly unknown[]>(asks: (...of: T) => SoundAsk | null): (...of: T) => SoundAsk | null {
  let n = 0, last = 0;
  return (...of) => {
    const ask = asks(...of), now = performance.now();
    if (now - last > 200) n++;
    last = now;
    return ask === null ? null : { ...ask, rate: (ask.rate ?? 1) * strays(ask.sound, n) };
  };
}
