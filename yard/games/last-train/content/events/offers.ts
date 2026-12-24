// The Devil's offers. He rides up in the middle of Act 1, and from there to the end of Act 2 he can stand at an Unknown stop
// (`DEALS`), each time with two of these. What he wants for each is the same: a bill of sale, nailed to the card of hers that
// has activated most, and collected as Act 3 starts (mechanics/road/bills.ts).

import type { Step } from "./rows.ts";

/**
 * One offer. What he says as he makes it is the story's (bible/story.ts `offer/<key>`). `while`: when it can be made at all, so that
 * what he says is so: `worn`, she has lost a quarter of her health or more; `short`, the train has room for two carriages more.
 */
export type OfferRow = { readonly name: string; readonly steps: readonly Step[]; readonly while?: "worn" | "short" };

export const OFFERS = {
  siding: { name: "Leave a card on the siding", steps: [{ do: "ask", of: "siding" }] },
  carriages: { name: "Take two carriages", while: "short", steps: [{ do: "bill", n: 1 }, { do: "carriage", n: 2 }] },
  fire: { name: "Take a bigger fire", steps: [{ do: "bill", n: 1 }, { do: "owe", what: "devils_energy", for: { run: true } }] },
  shelf: { name: "Take something off his shelf", steps: [{ do: "bill", n: 1 }, { do: "cards", of: "rare", n: 3, upgraded: true }] },
  rest: { name: "Let him look after you", while: "worn", steps: [{ do: "bill", n: 1 }, { do: "grow", n: 10 }, { do: "heal", n: "full" }] },
} as const satisfies Readonly<Record<string, OfferRow>>;

export type OfferKey = keyof typeof OFFERS;
export const OFFER_KEYS = Object.keys(OFFERS) as readonly OfferKey[];

/** Where he can stand with an offer: his scene of the act, and how many of them a line may pass. Three a run is the most he makes. */
export const DEALS = { 1: { scene: "a1-deal", most: 1 }, 2: { scene: "a2-deal", most: 2 } } as const;
export const MOST_DEALS = 3;
