// The mix alone, apart from play.ts, which only the client's build can read.

import type { AudioMix } from "../../../packages/shell/src/game.ts";

/**
 * The mix. The shell's one limiter stands over the beds and the sounds together, and here it does more than guard the
 * ceiling. It begins to hold just over a middling blow, and what is heavy is made to go well past it (`level` in
 * patches.ts), so a heavy blow presses the bed down by about 4 dB and lets it up again within half a second, and nothing
 * adds up past about -8 dBFS. A chain's small sounds stay under it and leave the bed alone. A limiter that begins so low
 * gives back 0.57 dB for each dB of its threshold (Web Audio's own make-up gain), and the master is lowered to match.
 */
export const MIX = {
  busPeak: { effects: -6, ui: -14 },
  momentaryUnderPeak: 12,
  truePeak: -26,
  gain: { master: -15.3, music: -12.5, effects: 0, ui: 0 },
  // One water gives way to another; it is never cut.
  crossfadeMs: 2600,
} as const satisfies AudioMix;
