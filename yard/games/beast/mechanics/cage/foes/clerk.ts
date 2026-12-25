// Law's Left Hand (2026-12-22, a marksman since 2026-12-24): he shoots for every card left in the hand as the turn ends. No room deals
// him since 2026-12-24 (SCP-7416 has his rule); he is here for the runs saved with him in them.

import type { Foe } from "./foe.ts";
import { fineOf, priceOfKept } from "./grub.ts";

export const clerk: Foe = {
  says: (hard) => `While he's loose as your turn ends, he shoots you for ${fineOf(hard)} for each card left in your hand.`,
  more: [
    "In the cage he shoots at nothing, whether the door shuts or the cage bursts.",
    "He shoots last, just before the door is judged, so a noise a Sound Man plays back can still run him in first.",
    "Each of them shoots for every card. Block stops it.",
    "A card nobody can play, like Buffering, doesn't count. One with nothing left to aim at does.",
    "It's always that much: getting out doesn't make a shot harder, and Starstruck doesn't make it softer.",
  ],
  ...priceOfKept,
};
