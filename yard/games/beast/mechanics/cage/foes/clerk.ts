// The Clerk (2026-12-22): he wants the cards played in alphabetical order, and hits at once for each that is not.

import type { Foe } from "./foe.ts";

/**
 * What each cut hits for, always: a Cornered one cut for 5 under a sentence that says 2 (2026-12-22). On Hard 3, from 2 the
 * same day: in Overtime it costs 4 health more to ignore him than to mind him, and minding him costs what no rule does.
 */
const CUT = { regular: 1, hard: 3 } as const;
const cut = (hard: boolean): number => (hard ? CUT.hard : CUT.regular);

/**
 * A card's name as he files it: its letters alone, with no A, An or The in front. The page lays the hand in this order
 * while one is loose, and that is only how it lies: no rule sorts the hand, so what counts from an end of it (Office
 * Security's net, Sticky Note) goes by the order it was drawn in (2026-12-22).
 */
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
    "While he is loose your hand lies from A to Z. That is only how it lies: what goes by the first or the last card in your hand goes by the order you drew them in.",
    "The cut comes when the card is done, so a card that gives Block can stop its own.",
    "It's always that much: Cornered doesn't make a cut harder, and Starstruck doesn't make it softer.",
    "The card that runs him into the cage gets no cut from him. One that hides cuts you too.",
  ],
  done: (x, { card, before }) => {
    if (x.inside || card?.name === undefined || before === null || filedAs(card.name) >= filedAs(before)) return;
    x.sign("cuts", { card: card.uid }, cut(x.hard));
    x.strikeFlat(cut(x.hard));
  },
};
