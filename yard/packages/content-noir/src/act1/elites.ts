// Act 1's three elites, story part 2 section 10, as designed. Big Sal is part
// 1 section 6.4's sample. The Peacoat's and the Professor's cases (cases.ts,
// story A1-10 and A1-11) stage arrivals so turns 1 to 3 pass lint 8. Ids
// follow the samples' convention (The Butler is `butler`).

import type { EnemyDef } from "@yard/core";
import { enemyId } from "@yard/core";
import { GOON, PICKPOCKET } from "./enemies.ts";
import { action, apply, attack, cycle, gainBlock, onceFilled, player, self, summon, until } from "../dsl.ts";

export const BIG_SAL = enemyId("big_sal");
export const PEACOAT = enemyId("peacoat");
export const PROFESSOR = enemyId("professor");

const shakedown = action("shakedown", "Shakedown", [attack(13)], "fist");
const counts = until("hit", shakedown, action("count_the_money", "Count the Money", [gainBlock(10), apply("grit", 4, self)]));
const callTheBoys = action("call_the_boys", "Call the Boys", [summon(GOON, 1, 1)]);
// His Grit is the blood he draws (his case's rule, mechanics rooms/act1/draws-blood.ts).
const laughItOff = action("laugh_it_off", "Laugh It Off", [gainBlock(12)]);
const rapTheKnuckles = action("rap_the_knuckles", "Rap the Knuckles", [attack(10), apply("shaken", 2, player)], "club");
const classIsInSession = action("class_is_in_session", "Class Is in Session", [summon(PICKPOCKET, 1, 1)]);

export const act1Elites: readonly EnemyDef[] = [
  {
    // The maintainer's ruling 3 (act1-rulings.md, 2026-12-04): 36 HP, Shakedown kept at 8, so a 12-turn damage race
    // is not the elite; he grows by Count the Money's Grit (lint 17). tune-fights (2026-12-06), resized to the expert's
    // elite: Call the Boys brings a Goon only while none stands (up to 1, was 2), and his office opens with one boy, not
    // two (cases.ts). Measured on the expert's 300 forced boards at 70 HP: 41.2 HP over 7 turns, 25% deaths -> 16.2 over
    // 5, 0.3% (8% at 25 HP). His question: put Sal down first, or his boy, whom he calls back while he stands.
    // tune-summons (2026-12-06; the owner, BRIEF 5.13: "Honestly being able to call in one guy is fine ... It's more
    // like there was one guy who was calling two dudes and that's kind of crazy"): one Goon a call, and one at a time.
    // tune-cards (2026-12-06, BRIEF 5.10: "you need to both allow for bolder play and plan for bolder play"): grown for the
    // bold build, the elites x1.4 (Sal 36 -> 50, the Professor 44 -> 62; the Peacoat kept, his comment). With the reworked cards the
    // expert's elites fell in 4.3 turns for 7.9 HP on Hard (dev[0..300)); at x1.4, 5.3 turns for 10.5 HP, inside the
    // rulings' band (5-6 turns, 10-18 HP), while a build that took its deck's power still breaks them (notes/tune-cards).
    // Extra loose (2026-12-06, BRIEF 5.10 and 5.11: "you need to both allow for bolder play and plan for bolder play";
    // the game's one tuning since 2026-12-08, BRIEF 5.19): the elites grown again, about x1.45 (Sal 50 -> 72), with teeth
    // only a long fight brings (each elite's Grit gain doubled), their hits as before: a deck that kills fast pays little
    // more and a deck that only outlasts them pays (notes/tune-extra-loose.notes.md).
    id: BIG_SAL, name: "Big Sal", acts: [1], role: "elite", hp: 72,
    // He counts only on a turn you didn't hit him: 10 Block and 4 Grit. Hit, he comes round the desk instead.
    pattern: cycle([shakedown], [callTheBoys, counts, counts], [onceFilled("the_ledger", callTheBoys)]),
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
    // tune-cards (2026-12-06): kept at 48 while Big Sal and the Professor grew x1.4: lint 1 (a deck of one symbol closes
    // every case) fails his case from 50, and the expert meets him in about a tenth of its runs. Extra loose (Big Sal's
    // comment): 70, and Laugh It Off's Grit 3.
    id: PEACOAT, name: "The Peacoat", acts: [1], role: "elite", hp: 70,
    pattern: cycle([], [
      action("two_swings", "Two Swings", [attack(6, 2)], "fist"),
      laughItOff,
    ], [onceFilled("who_paid_him", laughItOff)]),
    triggers: [],
  },
  {
    // "Class Is in Session (a Pickpocket arrives, up to 2), Rap the Knuckles
    // (8, 2 Shaken on you), Hold Forth (12 Block)." Encounter v2 2.8 (batch B3,
    // 2026-12-04): Hold Forth gains 1 Grit, so he grows (lint 17). The same
    // cycle, begun at Rap the Knuckles: he comes up the area steps of the School
    // on Cable Street with his ruler, while his lookouts duck away (cases.ts).
    // tune-summons (2026-12-06; the owner, BRIEF 5.13: "It's more like there was one guy who was calling two dudes and
    // that's kind of crazy"): Class Is in Session brings a Pickpocket only while none stands (up to 1, was 2). At 2 he
    // could keep two dips he had called beside him: on the expert's Hard every-elite route (dev[0..300); notes
    // /tune-summons.notes.md) he called 1.3 a fight (P90 3, 6 at most) and had two of his own up at once.
    // tune-cards (2026-12-06): 62 (x1.4 with the other elites; Big Sal's comment); extra loose 90, Hold Forth's Grit 4.
    // 100 (2026-12-24): any symbol goes on him once Stanley is talked out (dsl.ts `defeatOrLay`), and that made him the cheaper.
    id: PROFESSOR, name: "The Professor", acts: [1], role: "elite", hp: 100,
    pattern: cycle([], [
      rapTheKnuckles,
      // tune-cards (2026-12-06, BRIEF 5.10): 2 Grit (was 1), as Big Sal's count.
      action("hold_forth", "Hold Forth", [gainBlock(12), apply("grit", 2, self)]),
      classIsInSession,
      // His boy talked out he has nobody to call, so there is the ruler again.
    ], [onceFilled("talk_stanley_out", classIsInSession, rapTheKnuckles)]),
    triggers: [],
  },
];
