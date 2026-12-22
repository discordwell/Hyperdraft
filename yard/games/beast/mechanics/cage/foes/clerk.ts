// The Clerk (2026-12-22): he wants the cards played in alphabetical order, and hits at once for each that is not.

import type { Foe } from "./foe.ts";

/** What each cut hits for. */
const CUT = { regular: 1, hard: 2 } as const;
const cut = (hard: boolean): number => (hard ? CUT.hard : CUT.regular);

/** A card's name as he files it: its letters alone, with no A, An or The in front. The hand lies in this order while one is loose. */
export const filedAs = (name: string): string =>
  name
    .replace(/^(?:a|an|the)\s+/i, "")
    .replace(/[^a-z]/gi, "")
    .toLowerCase();

export const clerk: Foe = {
  says: (hard) => `Play a card out of alphabetical order and he cuts you for ${cut(hard)}.`,
  more: [
    "Each Clerk still loose cuts you when a card's name comes earlier in the alphabet than the card you played before it this turn.",
    "Your first card of a turn is always in order, and so is the same name twice.",
    "Only the letters count, without A, An or The in front.",
    "The cut comes when the card is done, so a card that gives Block can stop its own.",
    "The card that runs him into the cage gets no cut from him. One that hides cuts you too.",
  ],
  done: (x, { card, before }) => {
    if (x.inside || card?.name === undefined || before === null || filedAs(card.name) >= filedAs(before)) return;
    x.sign("cuts", { card: card.uid }, x.blowOf(cut(x.hard)));
    x.strike(cut(x.hard));
  },
};
