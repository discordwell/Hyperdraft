// SCP-7416 (2026-12-24): not built yet. It says what it asks of him, and none of it happens.

import type { Foe } from "./foe.ts";

/** What each card he keeps costs him. */
export const FINE = { regular: 1, hard: 2 } as const;

export const grub: Foe = {
  about: "It knows 28,031 sets of laws by heart and has never broken one. You just did.",
  says: (hard) => `While it's loose as your turn ends, it hits you for ${hard ? FINE.hard : FINE.regular} for each card left in your hand.`,
};
