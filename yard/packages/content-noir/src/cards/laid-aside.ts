// Cards no run is offered any more (Content.notOffered). They stay in the pack because a run saved while they were offered
// may hold one, and goes on only where the pack can still show and play it.

import type { CardDef } from "@yard/core";
import { cardId } from "@yard/core";
import { draw, face, gainEnergy } from "../dsl.ts";

export const laidAsideCards: readonly CardDef[] = [
  {
    id: cardId("under_the_table"), name: "Under the Table", rarity: "uncommon", archetype: "fixer", type: "skill", symbols: ["lips"],
    // 2026-12-03 maintainer's ruling on loops: Exhaust, so it declares one fight turn. Repeated, two copies gave
    // 1 energy and 1 card a play and drew each other back for ever.
    base: face(1, [{ op: "spendLimit", delta: -1, lasts: "turn" }, gainEnergy(2), draw(2)], ["exhaust"]),
    upgraded: face(1, [gainEnergy(2), draw(2)], ["exhaust"]),
  },
];
