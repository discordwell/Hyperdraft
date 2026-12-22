// Wreckers: carriages that are destroyed, and what that does (content/cards/wreckers.ts). Each card's two sides as they read, with # for every number.

import { describe } from "vitest";
import { WRECKERS_CARDS } from "../../content/cards/wreckers.ts";
import { theCards } from "../helpers/cards.ts";

describe("the Wreckers' cards", () => {
  theCards(WRECKERS_CARDS, {
    powder_car: { says: "Play: Deal # damage to every foe. Couple: When this carriage is destroyed, deal # damage to every foe." },
    kerosene: {
      says: "Play: Set your two back carriages alight. Couple for #: Set the carriage ahead alight.",
      plus: "Play: Set your three back carriages alight. Couple for #: Set the carriages on either side alight.",
    },
    cut_loose: {
      says: "Play: Uncouple your back carriage to your hand. If you do, gain # energy. Couple for #: Uncouple the next carriage to your hand.",
      plus: "Play: Uncouple your back carriage to your hand. If you do, gain # energy. Couple for #: Uncouple the next carriage to your hand. If you do, gain # energy.",
    },
    dead_mans_switch: {
      says: "Play: Destroy your back carriage. Every other carriage activates. Couple: When this carriage is destroyed, activate every other carriage.",
      plus: "Play: Destroy your back carriage. Every other carriage activates twice. Couple: When this carriage is destroyed, activate every other carriage twice.",
    },
  });
});
