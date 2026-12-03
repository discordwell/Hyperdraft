// Act 1's regular enemies, story part 2 section 10 ("Act 1, the street").
// The section 6.4 samples (Sewer Rat, Pickpocket, Mugger, Goon, The Butler)
// live in ../enemies.ts and are not repeated here; the Debtor is the
// Ragman's and lives in boss.ts. Cases meet lint 8 (part 1 section 3.3) by
// staging arrivals, so only the Mack, which only Night Court uses, is tuned.
// Ids are the story names in snake case (core ids allow no hyphen).
// Unit: Act 1 enemies and spine.

import type { EnemyDef, Op } from "@yard/core";
import { enemyId } from "@yard/core";
import { BRUISE } from "../cards/junk.ts";
import { action, apply, attack, cycle, gainBlock, player, self } from "../dsl.ts";

export const NIGHTBIRD = enemyId("nightbird");
export const MACK = enemyId("mack");
export const JUNGLE_BUZZARD = enemyId("jungle_buzzard");
export const YARD_BULL = enemyId("yard_bull");
export const RAGPICKER = enemyId("ragpicker");

/** The Mack the Nightbird whistles up in Night Court (story section 5). */
export const LEON_HATCH = "Leon Hatch";

const distract = action("distract", "Distract", [apply("exposed", 2, player)]);
const leave: Op = { op: "flee", target: self };

export const act1Enemies: readonly EnemyDef[] = [
  {
    // "Never attacks. Whistle (a Mack arrives, up to 1), then Distract (2
    // Exposed on you); leaves on turn 4." Her Mack is shown as Leon Hatch
    // (rule 146 with the summon's own cast); she appears only in Night Court.
    id: NIGHTBIRD, name: "Nightbird", acts: [1], role: "caller", hp: 8,
    pattern: cycle(
      [
        action("whistle", "Whistle", [{ op: "summon", enemy: MACK, count: 1, upTo: 1, cast: { cast: "fixed", name: LEON_HATCH } }]),
        distract,
        distract,
      ],
      [action("leave", "Leave", [leave])],
    ),
    triggers: [],
  },
  {
    // "Razor (6, 2 Bleeding) alternating with Patience (8 Block)." Tuned:
    // Razor 5, because the Nightbird's Distract lands 2 Exposed before it in
    // the same enemy turn (rule 47), and 6 x 1.5 = 9 broke Night Court's top of 8.
    id: MACK, name: "Mack", acts: [1], role: "bruiser", hp: 12,
    pattern: cycle([], [
      action("razor", "Razor", [attack(5), apply("bleeding", 2, player)]),
      action("patience", "Patience", [gainBlock(8)]),
    ]),
    triggers: [],
  },
  {
    // "Swig (2 Grit) alternating with Bottle (5)." As designed.
    id: JUNGLE_BUZZARD, name: "Jungle Buzzard", acts: [1], role: "bruiser", hp: 12,
    pattern: cycle([], [
      action("swig", "Swig", [apply("grit", 2, self)]),
      action("bottle", "Bottle", [attack(5)]),
    ]),
    triggers: [],
  },
  {
    // "Lantern Up (8 Block) alternating with Club (8, 2 Shaken on you)." As designed.
    id: YARD_BULL, name: "Yard Bull", acts: [1], role: "bruiser", hp: 16,
    pattern: cycle([], [
      action("lantern_up", "Lantern Up", [gainBlock(8)]),
      action("club", "Club", [attack(8), apply("shaken", 2, player)]),
    ]),
    triggers: [],
  },
  {
    // "Hook (5) alternating with Rags (a Bruise into your discard)." As designed.
    id: RAGPICKER, name: "Ragpicker", acts: [1], role: "nuisance", hp: 14,
    pattern: cycle([], [
      action("hook", "Hook", [attack(5)]),
      action("rags", "Rags", [{ op: "addJunk", card: BRUISE, to: "discard" }]),
    ]),
    triggers: [],
  },
];
