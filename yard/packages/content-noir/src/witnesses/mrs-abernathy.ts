// Mrs. Abernathy kept him honest: every case pays three cards, and the hatchet takes what he throws away.

import type { Witness } from "./witness.ts";

export const MRS_ABERNATHY: Witness = {
  name: "Mrs. Abernathy",
  called: "Mrs. Abernathy",
  face: "bust/mrs_abernathy",
  says: "I kept him honest. I had the hatchet.",
  last: "I'll have that hatchet back now.",
  exactly: "You take all of a case's cards or none of them. The Hangover can get the hatchet too. A card that stays in your hand as the turn ends is safe, and so is one that goes back on your draw pile.",
  deal: {
    name: "Mrs. Abernathy",
    face: "Every case pays all three cards. Whatever you'd throw away when your turn ends gets the hatchet, for good.",
    sets: {},
    rules: { cardsWhole: true, thrownIsGone: true },
  },
};
