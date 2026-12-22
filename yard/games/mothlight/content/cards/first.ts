// The ten cards a run starts with, and the two that only get in the way.

import type { CardDef } from "../../../../packages/core/src/index.ts";
import { cardKey, hit, block, draw, glow, trail, card } from "./kit.ts";

export const firstCards: CardDef[] = [
  card("beam", "First Light", "starter", 1, up => [hit(glow(4, 3 + up * 2))]),
  card("wake", "Afterglow", "starter", 1, up => [hit(trail(4, 4 + up * 2))]),
  card("fold", "Cocoon", "starter", 1, up => [block(6 + 3 * up)]),
  card("dust", "Wing Dust", "starter", 0, up => [block(2 + 2 * up), draw(1)], "exhaust"),
  { type: "junk", id: cardKey("shadow"), name: "Shadow", rarity: "special", leaves: "encounter" },
  { type: "junk", id: cardKey("soot"), name: "Soot", rarity: "special", leaves: "never" },
];
