// The ten cards a run starts with, the Firefly that other cards make, and the two that only get in the way.

import type { CardDef } from "../../../../packages/core/src/index.ts";
import { cardKey, hit, block, draw, when, sparked, scale, energy, plays, own, card } from "./kit.ts";

export const firstCards: CardDef[] = [
  card("beam", "First Light", "starter", 1, (up) => [hit(scale(energy, 4, 3 + 2 * up))],
    "Deal $0."),
  card("wake", "Afterglow", "starter", 1, (up) => [hit(scale(plays, 4, 4 + 2 * up))],
    "Deal $0."),
  card("fold", "Cocoon", "starter", 1, (up) => (up ? [block(6), when(sparked, block(6))] : [block(6)]),
    ["Gain $0.",
    "Gain $0. With 1 energy left, gain #1.0 more."]),
  // It cost nothing and was played at once 136 times of 140: held until 1 energy is left it now gives a second card (readings, 2026-12-23).
  card("dust", "Wing Dust", "starter", 0, (up) => [draw(1 + up), when(sparked, draw(1))],
    "Draw $0. With 1 energy left, draw another.", { burns: true }),
  card("firefly", "Firefly", "special", 0, () => [hit(scale(own("brighter"), 4))],
    "Deal $0.", { burns: true, fleeting: true }),
  { type: "junk", id: cardKey("shadow"), name: "Shadow", rarity: "special", leaves: "encounter" },
  { type: "junk", id: cardKey("soot"), name: "Soot", rarity: "special", leaves: "never" },
];
