// SCP-2303 (2026-12-24): blank paper frightens it, so a card he keeps does something: held back, his hand is a scare that comes as his
// turn ends. What it brings in wants its bars at that very door.

import type { Foe } from "./foe.ts";

/** The Fright a blank sheet gives it. */
export const SHEET = 4;

export const ink: Foe = {
  about: "Printer's ink that got up and walked. It drinks the colour out of you, and one blank sheet upsets it.",
  says: () => `It's afraid of blank paper: each card left in your hand as your turn ends gives it ${SHEET} Fright.`,
  more: [
    "That lands before your bars are counted, so it can run in at the end of your turn and needs its bars at that door.",
    "A card nobody can play, like Buffering, doesn't count. One with nothing left to aim at does.",
    "In the cage it minds no card you keep.",
    "Nothing makes a card you keep frighten it more or less.",
  ],
  types: (x) => {
    const left = x.port.hand().flatMap((card) => (card.junk === true ? [] : [card.uid]));
    if (left.length === 0) return;
    x.sign("blanks", { cards: left }, SHEET);
    x.kit.frighten(x.uid, left.length * SHEET);
    x.kit.runIn();
  },
};
