// Act 1's ten regular enemies, story part 2 section 10 ("Act 1, the street"),
// in the section's order, and Sorkin's runner (encounter v2, 2026-12-04). Sewer Rat, Pickpocket, Mugger, Goon and The Butler
// are part 1 section 6.4's samples. The Debtor is the Ragman's and lives in
// boss.ts. Their numbers are tune-attrition's (2026-12-05), measured against the
// expert on the case bench; cases meet lint 8 (part 1 section 3.3) by staging
// arrivals. Ids are the story names in snake case (core ids allow no hyphen).

import type { EnemyDef, Op } from "@yard/core";
import { enemyId } from "@yard/core";
import { BRUISE } from "../cards/junk.ts";
import { SNEAKY_PETE } from "../cards/given.ts";
import { action, advance, always, apply, attack, cycle, gainBlock, pick, player, rewrite, rewritten, self, summon, symbols } from "../dsl.ts";

export const SEWER_RAT = enemyId("sewer_rat");
export const PICKPOCKET = enemyId("pickpocket");
export const MUGGER = enemyId("mugger");
export const GOON = enemyId("goon");
export const NIGHTBIRD = enemyId("nightbird");
export const MACK = enemyId("mack");
export const JUNGLE_BUZZARD = enemyId("jungle_buzzard");
export const YARD_BULL = enemyId("yard_bull");
export const RAGPICKER = enemyId("ragpicker");
export const BUTLER = enemyId("butler");
export const RUNNER = enemyId("runner");

/** The Mack the Nightbird whistles up in Night Court (story section 5). */
export const LEON_HATCH = "Leon Hatch";

const distract = action("distract", "Distract", [apply("exposed", 2, player)]);
const leave: Op = { op: "flee", target: self };
// tune-attrition (2026-12-05): Act 1's regulars at hallway numbers against 5 Block a card (rulings 17 and 22; the owner,
// BRIEF 5.2: ordinary fights "should cost health and often can cost a lot of health"). Measured on the case bench.
const jostle = action("jostle", "Jostle", [attack(5)], "fist");
const punch = action("punch", "Punch", [attack(7)], "fist");
const grab = action("grab", "Grab", [attack(3), apply("exposed", 2, player)], "fist");
const feedsTheFire = action("feeds_the_fire", "Feed the Fire", [advance(1)]);

export const act1Enemies: readonly EnemyDef[] = [
  {
    // Unchanged by tune-attrition (2026-12-05): the owner's wine cellar (BRIEF 1.4) and its replay (part 1 section 7) are
    // played with these rats, and the rat cases get their weight from the people the calendar brings (rule 185).
    id: SEWER_RAT, name: "Sewer Rat", acts: [1, 3], role: "swarm", hp: 5,
    pattern: always("bite", "Bite", [attack(2)], "bite"),
    triggers: [],
  },
  {
    id: PICKPOCKET, name: "Pickpocket", acts: [1], role: "skirmisher", hp: 18,
    pattern: cycle([jostle], [action("duck_away", "Duck Away", [gainBlock(6)]), jostle]),
    triggers: [],
  },
  {
    // tune-attrition (2026-12-05), the maintainer's ruling 17 ("an ordinary enemy left alive gets worse with time"): he
    // swings from his first turn and gains 2 Grit each time, so each swing lands 2 harder than the last (3, 5, 7, 9), and
    // a Mugger held up behind one Block card costs more every turn. He was Size Up (1 Grit) once, then 3 every turn.
    id: MUGGER, name: "Mugger", acts: [1], role: "bruiser", hp: 32,
    pattern: cycle([], [action("swing", "Swing", [attack(3), apply("grit", 2, self)], "club")]),
    triggers: [],
  },
  {
    // Section 6.4: "at even odds, but it never grabs twice in a row, so it
    // punches about 2 turns in 3". A Grab forces a Punch, and after a Punch it
    // is a coin flip, so the long-run share is 1 / (1 + 1/2) = 2/3 punches.
    // content-noir/test/odds.test.ts holds every stated odds to 5 points.
    id: GOON, name: "Goon", acts: [1, 2], role: "minion", hp: 18,
    pattern: pick([], [{ action: punch, weight: 1, notTwice: false }, { action: grab, weight: 1, notTwice: true }]),
    triggers: [],
  },
  {
    // "Never attacks. Whistle (a Mack arrives, up to 1), then Distract (2
    // Exposed on you); leaves on turn 4." Her Mack is shown as Leon Hatch
    // (rule 146 with the summon's own cast); she appears only in Night Court.
    // Encounter v2 6.6 (2026-12-04): she whistles again on her third action, so a
    // Nightbird left standing after her Mack falls is never a free turn (lint 16);
    // the second whistle brings a Mack only if none stands.
    // tune-summons (2026-12-06; the owner, BRIEF 5.13: "It's okay if you have somebody who's very easy to kill and he
    // calls in a very hard person so then you want to kill him quickly"): she is that shape, so she stays as written,
    // one Mack at a time. Put down before her Whistle, no Mack ever comes; put down after, the Mack she called fights on
    // and no second one comes.
    id: NIGHTBIRD, name: "Nightbird", acts: [1], role: "caller", hp: 8,
    pattern: cycle(
      [
        action("whistle", "Whistle", [{ op: "summon", enemy: MACK, count: 1, upTo: 1, cast: { cast: "fixed", name: LEON_HATCH } }]),
        distract,
        action("whistle_again", "Whistle Again", [summon(MACK, 1, 1)]),
      ],
      [action("leave", "Leave", [leave])],
    ),
    triggers: [],
  },
  {
    // "Razor (6, 2 Bleeding) alternating with Patience (8 Block)." As designed since tune-attrition (2026-12-05); it was
    // Razor 5 and 12 HP for lint 8's old top of 8.
    id: MACK, name: "Mack", acts: [1], role: "bruiser", hp: 18,
    pattern: cycle([], [
      action("razor", "Razor", [attack(6), apply("bleeding", 2, player)], "knife"),
      action("patience", "Hang Back", [gainBlock(8)]),
    ]),
    triggers: [],
  },
  {
    // "Swig (2 Grit) alternating with Bottle (5)." 2026-12-04 (game2-drink item 3): the Swig passes you the bottle, a
    // temporary Sneaky Pete (rule 144), so the jungle pours you a drink: the owner's "it actually makes sense sometimes
    // when you need to burst down an enemy or defend yourself" (BRIEF 5.1), a choice and not a tax.
    id: JUNGLE_BUZZARD, name: "Jungle Buzzard", acts: [1], role: "bruiser", hp: 18,
    pattern: cycle([], [
      action("swig", "Swig", [apply("grit", 2, self), { op: "addCard", card: SNEAKY_PETE, upgraded: false, temporary: true }]),
      action("bottle", "Bottle", [attack(6)], "bottle"),
    ]),
    triggers: [],
  },
  {
    // "Lantern Up (8 Block) alternating with Club (8, 2 Shaken on you)." tune-attrition (2026-12-05): Club 11 and 24 HP;
    // the Lantern still shows the Club a turn ahead.
    id: YARD_BULL, name: "Yard Bull", acts: [1], role: "bruiser", hp: 24,
    pattern: cycle([], [
      action("lantern_up", "Raise the Lantern", [gainBlock(8)]),
      action("club", "Club", [attack(11), apply("shaken", 2, player)], "club"),
    ]),
    triggers: [],
  },
  {
    // "Hook (5) alternating with Rags (a Bruise into your discard)." tune-attrition (2026-12-05): Hook 6 and 18 HP.
    id: RAGPICKER, name: "Ragpicker", acts: [1], role: "nuisance", hp: 18,
    pattern: cycle([], [
      action("hook", "Hook", [attack(6)], "hook"),
      action("rags", "Rags", [{ op: "addJunk", card: BRUISE, to: "discard" }]),
    ]),
    triggers: [],
  },
  {
    // A rival: the Ashworth study's letter burns as he feeds the fire. Encounter v2 batch B2 (2026-12-04): the lights
    // going out on turn 2 were the room's own act on a fixed turn; now he turns the lamps down himself, his second
    // action, shown a turn ahead, still feeding the fire as he does, so stopping him saves the light as well as the letter. The owner, 2026-12-04 (BRIEF
    // 5.4): "I don't want a timer." and "it should still make sense". He fights only in the Ashworth study, whose
    // "Search the study" the Rewrite aims at (lint 4).
    id: BUTLER, name: "The Butler", acts: [1], role: "rival", hp: 18,
    pattern: cycle([feedsTheFire, action("turns_down_the_lamps", "Turn Down the Lamps", [advance(1), rewrite("search_the_study", rewritten("Search the study", [symbols(4, "lens")]))])], [feedsTheFire]),
    triggers: [],
  },
  {
    // A rival: the Ragman's runner in Sorkin's back room, a Pickpocket's build (encounter v2 4 and 6.6, 2026-12-04).
    // He was the Scene filling a meter; a meter is filled only by enemies now, so he is someone you can stop.
    id: RUNNER, name: "The Runner", acts: [1], role: "rival", hp: 14,
    pattern: always("slips_for_the_door", "Make for the Door", [advance(1)]),
    triggers: [],
  },
];
