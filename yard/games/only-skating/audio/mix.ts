// How loud Only Skating's sounds stand to each other and to its track. The shell's own mix leaves the hardest blow 2 LU
// over the music; here a landing of the biggest kind stands 10 over it, and a card's rustle under it, so what is heard
// says how much of a thing it was. Every level in patches.ts is dB under the biggest landing.

import type { AudioMix } from "../../../packages/shell/src/game.ts";

export const MIX = {
  busPeak: { effects: -4, ui: -16 },
  momentaryUnderPeak: 10,
} as const satisfies AudioMix;
