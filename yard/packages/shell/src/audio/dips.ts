// How far the page's beds stand down, and when: under a blow (game.ts `SoundAsk.dip`), under a sound the game plays
// itself (`BedHand.sink`), and for as long as a page asks for quiet (`GameAudio.hush`). Several may be laid at once and
// one may be taken back before it begins, where a press passed over its sound: the beds stand under the deepest of
// those that are on. Pure; the player (player.ts) lays what it says on the audio clock.

/** The beds stand `dB` down from `at` until `until`, on the audio clock, s. */
export type Dip = { readonly dB: number; readonly at: number; readonly until: number };

/** From `at` on they go to `dB` down, with a time constant of `tc` s. */
export type Turn = { readonly at: number; readonly dB: number; readonly tc: number };

/**
 * How fast the beds sink under a blow, how long they stay where it does not say, how slowly they come back (time
 * constants, s); and how fast they sink where a page asks for quiet with no blow to cover it.
 */
export const DIP = { down: 0.015, hold: 0.12, up: 0.4, hush: 0.08 } as const;

/** Every turn the beds take from `from` on, where the page asks for `hush` dB of quiet, and asked for `was` until then. */
export function turns(dips: readonly Dip[], from: number, hush: number, was = hush): readonly Turn[] {
  const deepest = (on: (d: Dip) => boolean, quiet: number) => dips.reduce((most, d) => (on(d) ? Math.max(most, d.dB) : most), quiet);
  const when = [...new Set([from, ...dips.flatMap((d) => [d.at, d.until])])].filter((t) => t >= from).sort((a, b) => a - b);
  const out: Turn[] = [];
  let dB = deepest((d) => d.at < from && from <= d.until, was);
  for (const at of when) {
    const to = deepest((d) => d.at <= at && at < d.until, hush);
    if (to !== dB) out.push({ at, dB: to, tc: to < dB ? DIP.up : dips.some((d) => d.at === at && d.dB === to) ? DIP.down : DIP.hush });
    dB = to;
  }
  return out;
}
