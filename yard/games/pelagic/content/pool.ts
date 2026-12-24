// Which cards are in the game. Each carries the step it came with (content/pool/form.ts); a step in the list is in the
// offers, the shop and the wiki, and a card of any other reaches none of them. One that has left (step 1) is still played by
// a run that has it.

import type { Cards, Step } from "./pool/form.ts";

export const STEPS_IN: readonly Step[] = [2, 3, 4, 5, 6];

/** The cards in the game: the starter's, and those whose step is in. */
export const sliceCards = (cards: Cards): Cards => Object.fromEntries(Object.entries(cards).filter(([, c]) => c.step === undefined || STEPS_IN.includes(c.step)));
