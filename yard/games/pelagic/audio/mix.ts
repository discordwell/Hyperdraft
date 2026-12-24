// The mix alone, apart from play.ts, which only the client's build can read.

import type { AudioMix } from "../../../packages/shell/src/game.ts";

/**
 * The mix. The shell's one limiter stands over the beds and the sounds together, and here it does more than guard the
 * ceiling. It begins to hold just over a middling blow, and what is heavy is made to go well past it (`level` in
 * patches.ts), so a heavy blow presses the bed down by about 4 dB and lets it up again within half a second. So the beds
 * give way by that alone (`giveWay`), and nothing leaves the page over its ceiling. A chain's small sounds stay under it
 * and leave the bed alone.
 */
export const MIX = {
  busPeak: { effects: -6, ui: -14 },
  momentaryUnderPeak: 12,
  // A whole session, title to stop, is at -20 LUFS, one loudness for all the yard's games (2026-12-23). The two go up and down together, so that a blow presses the bed down as far as before.
  truePeak: -4,
  gain: { master: 7.5, music: -8.5, effects: 0, ui: 0 },
  giveWay: 0,
  // One water gives way to another; it is never cut. The next is up while the last still sounds, so there is no hole between them.
  crossfadeMs: 2600,
  riseMs: 1400,
} as const satisfies AudioMix;
