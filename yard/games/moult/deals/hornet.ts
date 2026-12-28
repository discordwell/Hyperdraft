// Limbs are what she has: one more is a card and an energy each turn, one fewer is both gone. The energy is mechanics/moult.ts `paceOf`.

import type { DealFile } from "../../../packages/core/src/index.ts";
import { cards } from "../content/cards/index.ts";

/** Every card that is paid for: a jar and what cannot be played have no price to change. */
const PRICES = Object.fromEntries(cards.flatMap((c) => (c.type === "junk" ? [] : (["base", "upgraded"] as const).filter((side) => c[side].cost !== 1).map((side) => [`cards.${c.id}.${side}.cost`, 1]))));

export const HORNET: DealFile = {
  name: "The Hornet's Shell",
  face: "Every card costs 1 energy, and so does moulting. You have three limbs, and as much energy each turn as limbs.",
  sets: PRICES,
  leaves: [
    // Better by a price alone.
    "wait", "over", "stand", "room",
    // Played for nothing, or not at all.
    "rap", "first", "left", "windback", "gaff",
    // It asks for a price of 2.
    "sledge",
  ],
};
