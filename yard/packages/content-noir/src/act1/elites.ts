// Act 1's three elites, story part 2 section 10, as designed. Big Sal is part
// 1 section 6.4's sample. The Peacoat's and the Professor's cases (cases.ts,
// story A1-10 and A1-11) stage arrivals so turns 1 to 3 pass lint 8. Ids
// follow the samples' convention (The Butler is `butler`).

import type { EnemyDef } from "@yard/core";
import { enemyId } from "@yard/core";
import { GOON, PICKPOCKET } from "./enemies.ts";
import { action, apply, attack, cycle, gainBlock, player, self, summon } from "../dsl.ts";

export const BIG_SAL = enemyId("big_sal");
export const PEACOAT = enemyId("peacoat");
export const PROFESSOR = enemyId("professor");

const shakedown = action("shakedown", "Shakedown", [attack(8)], "fist");

export const act1Elites: readonly EnemyDef[] = [
  {
    // The maintainer's ruling 3 (act1-rulings.md, 2026-12-04): 36 HP, Shakedown kept at 8, so a 12-turn damage race
    // is not the elite; he grows by Count the Money's Grit (lint 17). The retuning resizes him to the expert's elite.
    id: BIG_SAL, name: "Big Sal", acts: [1], role: "elite", hp: 36,
    pattern: cycle([shakedown], [
      action("call_the_boys", "Call the Boys", [summon(GOON, 1, 2)]),
      action("count_the_money", "Count the Money", [gainBlock(10), apply("grit", 1, self)]),
      shakedown,
    ]),
    triggers: [],
  },
  {
    // "Two Swings (7 twice), Laugh It Off (12 Block, 2 Grit), repeating." He grows by Laugh It Off's Grit (lint 17).
    // The maintainer's ruling 2 (act1-rulings.md, 2026-12-04): "The Peacoat at 42 HP, then resize to the expert's elite."
    id: PEACOAT, name: "The Peacoat", acts: [1], role: "elite", hp: 42,
    pattern: cycle([], [
      action("two_swings", "Two Swings", [attack(7, 2)], "fist"),
      action("laugh_it_off", "Laugh It Off", [gainBlock(12), apply("grit", 2, self)]),
    ]),
    triggers: [],
  },
  {
    // "Class Is in Session (a Pickpocket arrives, up to 2), Rap the Knuckles
    // (8, 2 Shaken on you), Hold Forth (12 Block)." Encounter v2 2.8 (batch B3,
    // 2026-12-04): Hold Forth gains 1 Grit, so he grows (lint 17). The same
    // cycle, begun at Rap the Knuckles: he comes up the area steps of the School
    // on Cable Street with his ruler, while his lookouts duck away (cases.ts).
    id: PROFESSOR, name: "The Professor", acts: [1], role: "elite", hp: 44,
    pattern: cycle([], [
      action("rap_the_knuckles", "Rap the Knuckles", [attack(8), apply("shaken", 2, player)], "club"),
      action("hold_forth", "Hold Forth", [gainBlock(12), apply("grit", 1, self)]),
      action("class_is_in_session", "Class Is in Session", [summon(PICKPOCKET, 1, 2)]),
    ]),
    triggers: [],
  },
];
