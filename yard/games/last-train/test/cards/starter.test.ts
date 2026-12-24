// The starter's two cards (content/cards/starter.ts). Each card's two sides as they read, with # for every number.

import { describe } from "vitest";
import { STARTER_CARDS } from "../../content/cards/starter.ts";
import { theCards } from "../helpers/cards.ts";

describe("the starter's cards", () => {
  theCards(STARTER_CARDS, {
    headbutt: { says: "Play: Deal # damage. Couple: Deal # damage." },
    brace: { says: "Play: Gain # Block. Couple: Gain # Block." },
  });
});
