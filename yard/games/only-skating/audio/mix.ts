// How loud Only Skating's sounds stand to each other and to its track. The shell's own mix leaves the hardest blow 2 LU
// over the music; here a landing of the biggest kind stands 10 over it, and a card's rustle under it, so what is heard
// says how much of a thing it was. Every level in patches.ts is dB under the biggest landing.

import type { AudioMix } from "../../../packages/shell/src/game.ts";

export const MIX = {
  busPeak: { effects: -4, ui: -16 },
  momentaryUnderPeak: 10,
  // The whole of it at what a game in a browser is heard at, some -23 LUFS, so that nobody turns the machine up for it: the
  // shell's own is 6 dB under that. The biggest landings then lean on the limiter at the end, and nothing else does. The
  // track two under the shell's: what she does is told from what is played over it. The airs are drawn that much louder.
  gain: { master: 3, music: -8 },
  // Its ceiling is under what it lets by in the first 2 ms of a blow.
  truePeak: -2,
} as const satisfies AudioMix;
