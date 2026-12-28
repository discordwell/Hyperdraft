// The kinds of deck Pelagic means to be won with: its eight builds, each from the day the last of its commons and
// uncommons is in the offers (content/pool.ts). Until then a deck of it cannot be drafted on purpose.

import type { DeckKind } from "../../../packages/core/src/index.ts";
import { cardId } from "../../../packages/core/src/index.ts";
import { idOf } from "../mechanics/fall/data.ts";
import type { Build } from "../mechanics/types.ts";
import type { Cards, Step } from "./pool/form.ts";
import { STEPS_IN } from "./pool.ts";

const KINDS: Readonly<Record<Build, { readonly name: string; readonly whole: Step }>> = {
  bones: { name: "Bones", whole: 2 },
  rise: { name: "Rise", whole: 2 },
  shoal: { name: "the Shoal", whole: 3 },
  gulp: { name: "Gulp", whole: 3 },
  vent: { name: "the Vent", whole: 3 },
  ink: { name: "Ink", whole: 3 },
  sting: { name: "Sting", whole: 4 },
  // A strike let through pays: health for what each of them gives (the owner's page of 2026-12-28).
  wounds: { name: "Wounds", whole: 6 },
};

/** The kinds whose cards are in, each with the cards of the deck that belong to it. */
export const deckKinds = (cards: Cards): readonly DeckKind[] =>
  Object.entries(KINDS).filter(([, k]) => STEPS_IN.includes(k.whole)).map(([id, { name }]) => ({
    id,
    name,
    cards: Object.entries(cards).filter(([, c]) => (c.data.builds as readonly string[]).includes(id)).map(([key]) => cardId(idOf(key))),
  }));
