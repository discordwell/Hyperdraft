// Act 3's enemies. Only part 1 section 6.4's sample, the Chorister, is
// written; story part 2 section 10 has the rest.

import type { EnemyDef } from "@yard/core";
import { enemyId } from "@yard/core";
import { action, allEnemies, apply, attack, cycle } from "../dsl.ts";

export const CHORISTER = enemyId("chorister");

const holdTheNote = action("hold_the_note", "Hold the Note", [apply("grit", 1, allEnemies)]);

export const act3Enemies: readonly EnemyDef[] = [
  {
    id: CHORISTER, name: "Chorister", acts: [3], role: "support", hp: 34,
    pattern: cycle([holdTheNote], [action("hymnal", "Hymnal", [attack(6)], "club"), holdTheNote]),
    triggers: [],
  },
];
