// How loud Only Skating's sounds stand to each other and to its track. The shell's own mix leaves the hardest blow 2 LU
// over the music; here a landing of the biggest kind stands 10 over it, and a card's rustle under it, so what is heard
// says how much of a thing it was. Every level in patches.ts is dB under the bus's own peak, which is the biggest fall's.

import type { AudioMix } from "../../../packages/shell/src/game.ts";

export const MIX = {
  busPeak: { effects: -4, ui: -16 },
  momentaryUnderPeak: 10,
  // The whole of it at what a game in a browser is heard at, a whole session (a fight, its pages, a Rest, a boss: listen-turns.ts `--only session`) at some -20 LUFS, so that nobody turns the machine up
  // for it: the shell's own leaves it 3 dB under that. The biggest landings then lean on the limiter at the end, and nothing else does. The
  // track two under the shell's: what she does is told from what is played over it.
  gain: { master: 4.5, music: -8 },
  // Its ceiling is under what it lets by in the first 2 ms of a blow.
  truePeak: -3,
} as const satisfies AudioMix;
