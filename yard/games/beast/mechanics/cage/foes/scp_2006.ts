// SCP-2006, the third of Act 1's bosses (2026-12-24, asked for in these words: "It wants to be the scariest thing in the
// world, and it learns from you. A card it has already seen in this fight only scares it half as much."). So a wide deck
// frightens it with every hand, and a thin one that comes round to the same cards does half its work. How it hits is
// written with its moves (content/act1/things.ts): a Boo with the sheet on, then the sheet comes off, and harder each time.

import type { Foe } from "./foe.ts";

// Its own state (`me.own`): a 1 under each card it has seen, by the card's kind, so a copy and the card with a + are the same card.
export const scp2006: Foe = {
  says: () => "It learns from you: a card it has already seen in this fight scares it only half as much.",
  more: [
    "It has seen a card once that card has given it Fright and is done, so a card that hits more than once does it all in full the first time.",
    "It knows a card by its name: every copy of it counts as seen, and so does the card with a +.",
    "The card's Loud counts half too. Half is rounded up, and a card it has seen shows what it gives in your hand.",
    "Chills always frighten it in full, and so does Fright that is no card's own.",
    "It forgets nothing in the cage, nor when the cage bursts.",
    "Both its moves hit harder each time it makes them, until the eighth turn.",
  ],
  knows: ({ me }, kind) => me.own?.[kind] !== undefined,
  done: (x, { card, given }) => {
    if (card === null || (given[x.uid] ?? 0) <= 0 || x.me.own?.[card.kind] !== undefined) return;
    x.me.own = { ...x.me.own, [card.kind]: 1 };
    x.sign("learns", { card: card.uid });
  },
};
