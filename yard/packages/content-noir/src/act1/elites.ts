// Act 1's elites, story part 2 section 10, as designed. Big Sal is the
// section 6.4 sample in ../enemies.ts and is not repeated here. Their cases
// (cases.ts, story A1-10 and A1-11) stage arrivals so turns 1 to 3 pass
// lint 8. Ids follow the samples' convention (The Butler is `butler`).
// Unit: Act 1 enemies and spine.

import type { EnemyDef } from "@yard/core";
import { enemyId } from "@yard/core";
import { PICKPOCKET } from "../enemies.ts";
import { action, apply, attack, cycle, gainBlock, player, self, summon } from "../dsl.ts";

export const PEACOAT = enemyId("peacoat");
export const PROFESSOR = enemyId("professor");

export const act1Elites: readonly EnemyDef[] = [
  {
    // "Two Swings (7 twice), Laugh It Off (12 Block, 2 Grit), repeating."
    id: PEACOAT, name: "The Peacoat", acts: [1], role: "elite", hp: 52,
    pattern: cycle([], [
      action("two_swings", "Two Swings", [attack(7, 2)]),
      action("laugh_it_off", "Laugh It Off", [gainBlock(12), apply("grit", 2, self)]),
    ]),
    triggers: [],
  },
  {
    // "Class Is in Session (a Pickpocket arrives, up to 2), Rap the Knuckles
    // (8, 2 Shaken on you), Hold Forth (12 Block)."
    id: PROFESSOR, name: "The Professor", acts: [1], role: "elite", hp: 44,
    pattern: cycle([], [
      action("class_is_in_session", "Class Is in Session", [summon(PICKPOCKET, 1, 2)]),
      action("rap_the_knuckles", "Rap the Knuckles", [attack(8), apply("shaken", 2, player)]),
      action("hold_forth", "Hold Forth", [gainBlock(12)]),
    ]),
    triggers: [],
  },
];
