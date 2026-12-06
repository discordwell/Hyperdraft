// Act 1's three elites, story part 2 section 10, as designed. Big Sal is part
// 1 section 6.4's sample. The Peacoat's and the Professor's cases (cases.ts,
// story A1-10 and A1-11) stage arrivals so turns 1 to 3 pass lint 8. Ids
// follow the samples' convention (The Butler is `butler`).

import type { EnemyDef } from "@yard/core";
import { enemyId } from "@yard/core";
import { action, always, apply, attack, cycle, gainBlock, player, self, summon } from "../dsl.ts";

export const BIG_SAL = enemyId("big_sal");
export const PEACOAT = enemyId("peacoat");
export const PROFESSOR = enemyId("professor");
/** Big Sal's bagman, whom Call the Boys brings (tune-summons, 2026-12-06). */
export const BAGMAN = enemyId("bagman");
/** The Professor's newest pupil, whom Class Is in Session brings (tune-summons, 2026-12-06). */
export const GREENHORN = enemyId("greenhorn");

const shakedown = action("shakedown", "Shakedown", [attack(8)], "fist");

export const act1Elites: readonly EnemyDef[] = [
  {
    // The maintainer's ruling 3 (act1-rulings.md, 2026-12-04): 36 HP, Shakedown kept at 8, so a 12-turn damage race
    // is not the elite; he grows by Count the Money's Grit (lint 17). tune-fights (2026-12-06), resized to the expert's
    // elite: Call the Boys brings a Goon only while none stands (up to 1, was 2), and his office opens with one boy, not
    // two (cases.ts). Measured on the expert's 300 forced boards at 70 HP: 41.2 HP over 7 turns, 25% deaths -> 16.2 over
    // 5, 0.3% (8% at 25 HP). His question: put Sal down first, or his boy, whom he calls back while he stands.
    // tune-summons (2026-12-06; the owner, BRIEF 5.10: "enemies spawning their equal-power-level enemies feels a little
    // bit broken"; the maintainer: a summoned person is lesser than whoever summons them): Call the Boys brings his
    // Bagman (8 HP, Sap 3, covering him with 6 Block), not a Goon (18 HP, Punch 7, Grab's 2 Exposed: an ordinary
    // enemy, and Sal's equal in all but HP). The door's Goon and the collectors' wave are the office's own people and
    // stay. "Up to 1 Bagman" counts Bagmen, so the Goon at the door no longer keeps him out: a second body more often,
    // so he is small. Measured on the every-elite boards (dev[0..300), 2 shuffles, paired against the Goon): the expert
    // on Regular 14.1 -> 13.2 HP (-0.8 [-1.7, 0.1]), turns +0.2; on Hard 31.4 -> 25.6 (-5.8 [-7.1, -4.6]), deaths 12%
    // -> 5%; mid on Regular 33.4 -> 34.0 (+0.6 [-0.8, 1.9]). At 10 HP and Sap 4 mid paid +2.3 [1.0, 3.7].
    id: BIG_SAL, name: "Big Sal", acts: [1], role: "elite", hp: 36,
    pattern: cycle([shakedown], [
      action("call_the_boys", "Call the Boys", [summon(BAGMAN, 1, 1)]),
      action("count_the_money", "Count the Money", [gainBlock(10), apply("grit", 1, self)]),
      shakedown,
    ]),
    triggers: [],
  },
  {
    // "Two Swings (7 twice), Laugh It Off (12 Block, 2 Grit), repeating." He grows by Laugh It Off's Grit (lint 17).
    // The maintainer's ruling 2 (act1-rulings.md, 2026-12-04): "The Peacoat at 42 HP, then resize to the expert's elite."
    // tune-fights (2026-12-06), resized: 48 HP, Two Swings 5 twice, Laugh It Off 1 Grit (was 42, 7 twice, 2 Grit), with
    // Who paid him 4 (cases.ts). He was a 4-turn race whose Grit doubled every swing (19.3 HP, P90 42, 4% deaths at 70 HP
    // on the expert's boards); now 15.0 over 5 (mean 6), P90 31, 0.2% (3% at 40 HP, 14% at 25). At 50 a deck of one
    // symbol could not close his case (lint 1). His question: when to block and when to hit, since a laugh leaves him
    // behind 12 Block just before his swings.
    id: PEACOAT, name: "The Peacoat", acts: [1], role: "elite", hp: 48,
    pattern: cycle([], [
      action("two_swings", "Two Swings", [attack(5, 2)], "fist"),
      action("laugh_it_off", "Laugh It Off", [gainBlock(12), apply("grit", 1, self)]),
    ]),
    triggers: [],
  },
  {
    // "Class Is in Session (a Pickpocket arrives, up to 2), Rap the Knuckles
    // (8, 2 Shaken on you), Hold Forth (12 Block)." Encounter v2 2.8 (batch B3,
    // 2026-12-04): Hold Forth gains 1 Grit, so he grows (lint 17). The same
    // cycle, begun at Rap the Knuckles: he comes up the area steps of the School
    // on Cable Street with his ruler, while his lookouts duck away (cases.ts).
    // tune-summons (2026-12-06; the owner, BRIEF 5.10, as for Big Sal): Class Is in Session brings a Greenhorn (8 HP,
    // Bump 2 and 1 Exposed), not a Pickpocket (18 HP, Jostle 5: an ordinary enemy), so a dip put down is replaced by
    // a lesser one; his class letting in, the last wave, are Greenhorns too (cases.ts). Measured on the expert's Hard
    // every-elite boards (dev[0..300), 231, 2 shuffles, paired): 22.9 -> 23.3 HP (+0.3 [-0.5, 1.2]), turns +0.0.
    id: PROFESSOR, name: "The Professor", acts: [1], role: "elite", hp: 44,
    pattern: cycle([], [
      action("rap_the_knuckles", "Rap the Knuckles", [attack(8), apply("shaken", 2, player)], "club"),
      action("hold_forth", "Hold Forth", [gainBlock(12), apply("grit", 1, self)]),
      action("class_is_in_session", "Class Is in Session", [summon(GREENHORN, 1, 2)]),
    ]),
    triggers: [],
  },
  {
    // Big Sal's bagman (tune-summons, 2026-12-06): lesser than Sal and than any ordinary person of the act who
    // fights (test/summons.test.ts). He saps you, then covers the man on his left, who is Sal when Sal called him, so
    // putting the bagman down first opens Sal up, and Sal calls him back while he stands.
    id: BAGMAN, name: "Bagman", acts: [1], role: "minion", hp: 8,
    pattern: cycle([], [action("sap", "Sap", [attack(3)], "club"), action("cover_for_him", "Cover for Him", [{ op: "gainBlock", amount: 6, target: { sel: "leftOfSelf" } }])]),
    triggers: [],
  },
  {
    // The Professor's newest pupil (tune-summons, 2026-12-06), an adult as every Pickpocket is (the story's
    // defects fixed: no minors): he bumps you so his betters can work, 1 Exposed with each Bump. Lesser than the Professor and than any
    // ordinary person of the act who fights (test/summons.test.ts).
    id: GREENHORN, name: "Greenhorn", acts: [1], role: "minion", hp: 8,
    pattern: always("bump", "Bump", [attack(2), apply("exposed", 1, player)], "fist"),
    triggers: [],
  },
];
