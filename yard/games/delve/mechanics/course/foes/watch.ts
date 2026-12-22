// The Stair Watch (2026-12-22): his lamp lights one block, one nearer Wren each turn, and a card laid there draws his
// spear once it has fired. While he stands his lamp is one of her lights (types.ts `FoeState.lamp`).

import type { Foe } from "./foe.ts";
import { go, ready, take, under } from "./place.ts";

/** The spear, Regular and Hard. */
export const SPEAR = [8, 12] as const;

export const watch: Foe = {
  says: (hard) => `A card laid in his lamplight draws his spear: ${SPEAR[hard ? 1 : 0]}, past walls. The lamp moves one block each turn.`,
  more: [
    "The lamp lights the last block as he comes in. Each turn he moves it one block nearer to you, and from block 1 it goes back to the last. If he loses his move, the lamp stays where it is.",
    "The spear comes once for a card, after the card has fired for the last time, and not if the card felled him. What already stands on the lit block draws nothing. Guard stops the spear.",
    "While he stands, his lamp is one of your lights. It settles the caves' night things, and a card that counts lights counts it. Two Stair Watches never light one block.",
  ],
  enters: (x) => {
    x.me.lamp = true;
    take(x, x.c.len - 1);
  },
  readies: ready,
  fired: (x, at) => {
    if (!at.laid || at.card === null || !under(x, at.block, at.block + at.width - 1)) return;
    const spear = SPEAR[x.hard ? 1 : 0];
    x.sign("spear", { card: at.card }, x.lands(spear));
    x.strike(spear, ["reach"]);
  },
  after: (x) => x.sign("lamp", { block: go(x) }),
};
