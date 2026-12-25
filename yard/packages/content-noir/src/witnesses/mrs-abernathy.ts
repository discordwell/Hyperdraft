// Mrs. Abernathy kept him honest: every case pays three cards, and the hatchet takes what he throws away.

import { WITNESS_NAMES } from "./names.ts";
import type { Witness } from "./witness.ts";

export const MRS_ABERNATHY: Witness = {
  name: WITNESS_NAMES["mrs-abernathy"],
  called: "Mrs. Abernathy",
  face: "bust/mrs_abernathy",
  first: "Every card you'd throw away as your turn ends is out of your deck for good: play it or spend it.",
  exactly: "You take all of a case's cards or none of them. The Hangover can get the hatchet too. A card that stays in your hand as the turn ends is safe, and so is one that goes back on your draw pile.",
  deal: {
    name: WITNESS_NAMES["mrs-abernathy"],
    face: "A case that pays a card pays all three. Whatever you'd throw away when your turn ends gets the hatchet, for good.",
    sets: {},
    rules: { cardsWhole: true, thrownIsGone: true },
  },
};
