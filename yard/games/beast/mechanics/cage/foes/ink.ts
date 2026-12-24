// SCP-2303 (2026-12-24): not built yet. It says what it asks of him, and none of it happens.

import type { Foe } from "./foe.ts";

/** The Fright a blank sheet gives it. */
export const SHEET = 4;

export const ink: Foe = {
  about: "Printer's ink that got up and walked. It drinks the colour out of you, and one blank sheet upsets it.",
  says: () => `It's afraid of blank paper: each card left in your hand as your turn ends gives it ${SHEET} Fright.`,
};
