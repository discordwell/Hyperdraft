// Act 2's enemies (act2-staged.md section 7; story v2 BUILD C4 and C5): eight regulars, the Deep Shift, the Diver and
// Act 2's Pale Crawler, the Goon carried over from Act 1, and three elites; the boss, Mayor Hale, is in spine.ts. Numbers are the first pass's (section 2: regulars x1.4 HP and x1.3 hits on Act 1; run-whole.md R6), sized to
// make sense, not tuned. "Grows" in each comment is the maintainer's ruling 17: "an ordinary enemy left alive gets
// worse with time".

import type { EnemyDef, StepGrowth } from "@yard/core";
import { cardId, enemyId } from "@yard/core";
import { BRUISE } from "../cards/junk.ts";
import { action, advance, allEnemies, apply, attack, cycle, gainBlock, player, self, summon } from "../dsl.ts";

export const BOOTLEGGER = enemyId("bootlegger");
export const TORPEDO = enemyId("torpedo");
export const SANDHOG = enemyId("sandhog");
export const PICKET_CAPTAIN = enemyId("picket_captain");
export const FLATFOOT = enemyId("flatfoot");
export const PRECINCT_DICK = enemyId("precinct_dick");
export const BOUNCER = enemyId("bouncer");
export const BOOKKEEPER = enemyId("bookkeeper");
export const COYLE = enemyId("coyle");
export const GUS = enemyId("gus");
export const BENNY_LUSK = enemyId("benny_lusk");
/** Story v2 C4: the new kind of Down Number Nine. */
export const DEEP_SHIFT = enemyId("deep_shift");
/** Story v2 C4 (the split's ruling 4): Act 2's own id, at Act 2's numbers, drawn on Act 3's Pale Crawler. */
export const PALE_CRAWLER_ACT2 = enemyId("pale_crawler_act2");
/** Story v2 C5: the new kind beside Hale at Sluice Gate Nine. */
export const DIVER = enemyId("diver");
/** Story v2 C5 (the split's ruling 1): Act 2's boss, a new id beside Act 3's `hale`, drawn on his art. */
export const MAYOR_HALE = enemyId("mayor_hale");

/** The neutral common Bourbon (cards/neutral.ts), handed over temporary (rule 144) by Benny, the wake and Act 2's pours. */
export const BOURBON = cardId("bourbon");

/** Rule 142: "his case's step asks 1 more, once" (the Bouncer's Bar the Door). */
const ONE_MORE: StepGrowth = { grow: 1 };
/** "His case's step becomes 'Defeat the Bookkeeper, or' that step plus 1, once" (Cook the Books). */
const COOKED: StepGrowth = { grow: 1, orDefeat: true };

const bottle = action("bottle_and_drunk", "Bottle", [attack(8), { op: "addDrunk", n: 1 }], "bottle");
const stackCrates = action("stack_crates", "Stack Crates", [gainBlock(8), apply("grit", 1, self)]);
// First pass, sized on the expert's 60 dev runs (acts-build, 2026-12-06): 3 x 3, not section 7's 3 x 4: Torpedoes are in most Act 2 cases, and the act cost the expert twice Act 1.
const spray = action("spray", "Spray", [attack(3, 3), apply("grit", 1, self)], "gun");
const reload = action("reload", "Reload", []);
// First pass (lint 8): 9, not section 7's 10, so a Sandhog beside a Bootlegger stays under Act 2's top of 18.
const pick = action("pick", "Pickaxe", [attack(9)], "club");
const shoreUp = action("shore_up", "Shore Up", [gainBlock(10)]);
// One call brings one person, kept to one of his own (2026-12-07, the join; the owner, BRIEF 5.13: "It's more like there was one guy who was calling two dudes and that's kind of crazy. It just feels like the numbers are getting out of hand"): up to 1 Sandhog, was 2.
export const CALL_THE_LINE = action("call_the_line", "Call a Miner Over", [summon(SANDHOG, 1, 1)]);
export const SIGN = action("sign", "Picket Sign", [attack(8)], "club");
const rally = action("rally", "Stir Them Up", [apply("grit", 1, allEnemies)]);
const nightstick = action("nightstick", "Nightstick", [attack(9)], "club");
const collect = action("collect", "Collect", [gainBlock(10), apply("grit", 1, self)]);
const rabbitPunch = action("rabbit_punch", "Rabbit Punch", [attack(8)], "fist");
const bookHim = action("book_him", "Book Him", [{ op: "addJunk", card: BRUISE, to: "drawTop" }]);
const bounce = action("bounce", "Bounce", [attack(11)], "fist");
const foldArms = action("fold_arms", "Fold Arms", [gainBlock(12), apply("grit", 1, self)]);
const ledgerSwat = action("ledger_swat", "Ledger Swat", [attack(5)], "club");
const dig = action("dig", "Dig", [attack(10)], "club");
const hum = action("hum", "The Hum", [apply("grit", 1, allEnemies), apply("shaken", 1, player)]);
const crawlerBite = action("bite_and_bleed", "Bite", [attack(10), apply("bleeding", 1, player)], "bite");
const crawlerSinks = action("into_the_dark", "Sinks into the Coal", [gainBlock(12)]);
// Ruling 10 (Her Mark 4d, 2026-12-11): the move's name and STORY v3 say a Diver stands between Augie and Hale, so its
// Block goes to Mayor Hale wherever the Diver stands; at the enemy on its left, the second Diver shielded the first.
const standBetween = action("stand_between", "Stand Between", [{ op: "gainBlock", amount: 12, target: { sel: "named", enemy: MAYOR_HALE } }]);
const shove = action("shove", "Shove", [attack(7)], "fist");

// First pass (acts-build, 2026-12-06): the regulars at about 0.87 of section 7's HP (Bootlegger 26, Torpedo 22, Sandhog
// 30, Picket Captain 24, Flatfoot 20, Precinct Dick 24, Bouncer 34, Bookkeeper 18). At section 7's, Act 2 cost the
// expert 90 HP over its fights against Act 1's 47, and Act 3 only 66: each act should cost more than the last.
export const act2Enemies: readonly EnemyDef[] = [
  // Grows: 1 Grit every other turn, and the Drunk he pours (rule 143), read at your next turn's start (rule 165).
  { id: BOOTLEGGER, name: "Bootlegger", acts: [2], role: "bruiser", hp: 26, pattern: cycle([], [bottle, stackCrates]), triggers: [] },
  // Grows: each Spray adds 1 to every bullet (12, then 16, then 20). Reload is his Hesitate; the drum turning is its tell.
  { id: TORPEDO, name: "Torpedo", acts: [2], role: "gunner", hp: 22, pattern: cycle([], [spray, reload]), triggers: [] },
  // Never grows: the honest man, answered by talk in every case he is in (run-whole.md section 9, Act 2 item 5, kept).
  { id: SANDHOG, name: "Miner", acts: [2], role: "honest man", hp: 30, pattern: cycle([], [pick, shoreUp]), triggers: [] },
  // Grows: the room's Grit, every third turn.
  { id: PICKET_CAPTAIN, name: "Union Man", acts: [2], role: "caller", hp: 24, pattern: cycle([], [CALL_THE_LINE, SIGN, rally]), triggers: [] },
  // Grows: 1 Grit with every envelope he collects.
  { id: FLATFOOT, name: "Flatfoot on the Take", acts: [2], role: "minion", hp: 20, pattern: cycle([action("look_the_other_way", "Look the Other Way", [])], [nightstick, collect]), triggers: [] },
  // Grows: your next hand, one dead card for each Book Him.
  { id: PRECINCT_DICK, name: "Precinct Dick", acts: [2], role: "nuisance", hp: 24, pattern: cycle([], [rabbitPunch, bookHim]), triggers: [] },
  // Grows: 1 Grit every other turn behind a wall of Block. Bar the Door acts once, on turn 1 (lint 4), shown a turn ahead.
  {
    id: BOUNCER, name: "Bouncer", acts: [2], role: "blocker", hp: 34,
    pattern: cycle([action("bar_the_door", "Bar the Door", [{ op: "rewriteStep", step: { step: "own" }, to: ONE_MORE }])], [bounce, foldArms]),
    triggers: [],
  },
  // Grows: the room's Grit every other turn, and you Shaken. Not talked down (story v2 C4, first pass: 32 HP, Dig 10).
  { id: DEEP_SHIFT, name: "Deep Shift", acts: [2], role: "bruiser", hp: 32, pattern: cycle([], [dig, hum]), triggers: [] },
  // Grows: Bleeding on you. Story v2 C4's Act 2 numbers, first pass (34 HP, Bite 10 and 1 Bleeding, 12 Block); Act 3's
  // coal cellar keeps its own. The moves keep Act 3's names for the same kind's same moves (the split's ruling 4).
  { id: PALE_CRAWLER_ACT2, name: "Pale Crawler", acts: [2], role: "bruiser", hp: 34, pattern: cycle([], [crawlerBite, crawlerSinks]), triggers: [] },
  // Grows: nothing; keeps Block on Mayor Hale. Story v2 C5, first pass: 34 HP.
  {
    id: DIVER, name: "Diver", acts: [2], role: "support", hp: 34, pattern: cycle([], [standBetween, shove]), triggers: [],
    traits: [{ id: "diving_dress", name: "Diving Dress", says: "The water can't reach him." }],
  },
  // Keeps one Bootlegger in the room. Killing him fills the step he cooked.
  {
    id: BOOKKEEPER, name: "Bookkeeper", acts: [2], role: "rival of a step", hp: 18,
    pattern: cycle([action("cook_the_books", "Cook the Books", [{ op: "rewriteStep", step: { step: "own" }, to: COOKED }])], [ledgerSwat, action("send_for_the_boys", "Send for the Boys", [summon(BOOTLEGGER, 1, 1)])]),
    triggers: [],
  },
];

const pour = action("pour", "Pour", [advance(1), apply("grit", 1, self)]);

export const act2Elites: readonly EnemyDef[] = [
  // Grows: his whole room, every other turn (a buffer elite; act2-staged.md A2-5).
  {
    id: COYLE, name: "Leland Coyle", acts: [2], role: "elite", hp: 72,
    pattern: cycle([], [action("execution_shot", "Execution Shot", [attack(14)], "gun"), action("sermon", "Sermon", [apply("grit", 2, allEnemies)])]),
    triggers: [],
  },
  // Grows: 1 Grit with every pour; his own pours fill the truck's meter (lint 18).
  {
    id: GUS, name: "Gus the Bricklayer", acts: [2], role: "elite", hp: 80,
    pattern: cycle([], [pour, action("trowel", "Trowel", [attack(8, 2)], "knife"), pour, action("hod", "Bricks", [attack(16)], "club")]),
    triggers: [],
  },
  // Grows: 2 Grit every third turn. His opener is a drink that helps you now and bills you next turn (rule 144).
  {
    id: BENNY_LUSK, name: "Benny Lusk", acts: [2], role: "elite", hp: 84,
    pattern: cycle([action("have_a_drink_augie", "Pours a Drink", [{ op: "addCard", card: BOURBON, upgraded: false, temporary: true }])], [
      action("pistol_whip", "Pistol-Whip", [attack(12), apply("shaken", 2, player)], "club"),
      // 2026-12-07, the join (the owner, BRIEF 5.13: "It's more like there was one guy who was calling two dudes and that's kind of crazy. It just feels like the numbers are getting out of hand"): up to 1 Flatfoot, was 2.
      action("call_it_in", "Call It In", [summon(FLATFOOT, 1, 1)]),
      action("count_the_envelope", "Count the Envelope", [gainBlock(12), apply("grit", 2, self)]),
    ]),
    triggers: [],
  },
];
