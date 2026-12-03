// Bible part 1 section 6.4. The Sewer Rat is written; the content unit (U6)
// writes the Mugger, Pickpocket, Goon, Big Sal, the Butler and the Chorister.

import type { EnemyDef } from "@yard/core";
import { enemyId } from "@yard/core";
import { always } from "./dsl.ts";

export const SEWER_RAT = enemyId("sewer_rat");

export const enemies: readonly EnemyDef[] = [
  {
    id: SEWER_RAT, name: "Sewer Rat", acts: [1], role: "swarm", hp: 5,
    pattern: always("bite", "Bite", [{ op: "attack", amount: 2, times: 1 }]),
    triggers: [],
  },
];
