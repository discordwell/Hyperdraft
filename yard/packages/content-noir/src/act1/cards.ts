// The cards Act 1's people give you (part 1 rule 144): temporary, never offered as a reward (rarity "special").
// 2026-12-04, game2-drink item 3: one Act 1 enemy pours a drink in a case every run meets, as a decision (the drink
// helps now) and not a tax. The Jungle Buzzard's Swig passes the bottle: Sneaky Pete, the jungle's fortified wine.

import type { CardDef } from "@yard/core";
import { cardId } from "@yard/core";
import { drink, face, gainEnergy } from "../dsl.ts";

export const SNEAKY_PETE = cardId("sneaky_pete");

export const act1Cards: readonly CardDef[] = [
  {
    // Drink it for 2 energy and 2 Drunk, or spend its lips on the talk that says you are not a bull.
    id: SNEAKY_PETE, name: "Sneaky Pete", rarity: "special", archetype: "drink", type: "skill", symbols: ["lips"],
    base: face(0, [gainEnergy(2), drink(2)], ["exhaust"]),
    upgraded: face(0, [gainEnergy(3), drink(2)], ["exhaust"]),
  },
];
