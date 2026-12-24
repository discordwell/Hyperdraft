// Cards nothing offers any more. A run that has one keeps it, and plays it as it always did (the owner, 2026-12-24).

import type { CardDef } from "../../../../packages/core/src/index.ts";
import { card, hit, next, numb } from "./kit.ts";

export const goneCards: CardDef[] = [
  card("dead", "Numb to the Wrist", "special", 1, (up) => [hit(15), up ? next(numb(1, "player")) : numb(2, "player")], ["Deal #0 damage. You are Numb #1.", "Deal #0 damage. Next turn you are Numb #1.0."]),
];
