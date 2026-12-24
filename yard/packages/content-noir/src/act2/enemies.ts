// Act 2's enemies (act2-staged.md section 7; story v2 BUILD C4 and C5): eight regulars, the Deep Shift, the Diver and
// Act 2's Pale Crawler, the Goon carried over from Act 1, and three elites; the boss, Mayor Hale, is in spine.ts. Numbers are the first pass's (section 2: regulars x1.4 HP and x1.3 hits on Act 1; run-whole.md R6), sized to
// make sense, not tuned. "Grows" in each comment is the maintainer's ruling 17: "an ordinary enemy left alive gets
// worse with time".

import type { ActionDef, EnemyDef, Op } from "@yard/core";
import { EVERYTHING, cardId, enemyId } from "@yard/core";
import { BRUISE } from "../cards/junk.ts";
import { action, advance, allEnemies, apply, asksMore, atIt, attack, cycle, gainBlock, onHard, onceFilled, onTheCase, player, self, stoppedBy, summon, takesOff } from "../dsl.ts";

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

// Nobody swings on turn 1 (Tuning.firstInWait), so the hits here are a quarter more than a case of three or four turns
// was sized for (docs/yard/four-dollars/fights.md, section 2, rule 1).
const bottle = action("bottle_and_drunk", "Bottle", [attack(10), { op: "addDrunk", n: 1 }], "bottle");
const stackCrates = action("stack_crates", "Stack Crates", [gainBlock(8), apply("grit", 1, self)]);
// Three small hits: his Grit counts three times.
const spray = action("spray", "Spray", [attack(4, 3), apply("grit", 1, self)], "gun");
export const RELOAD = action("reload", "Reload", []);
const pick = action("pick", "Pickaxe", [attack(11)], "club");
export const SHORE_UP = action("shore_up", "Shore Up", [gainBlock(10)]);
// One call brings one person, kept to one of his own (2026-12-07, the join; the owner, BRIEF 5.13: "It's more like there was one guy who was calling two dudes and that's kind of crazy. It just feels like the numbers are getting out of hand"): up to 1 Sandhog, was 2.
export const CALL_THE_LINE = action("call_the_line", "Call a Miner Over", [summon(SANDHOG, 1, 1)]);
export const SIGN = action("sign", "Picket Sign", [attack(10)], "club");
const rally = action("rally", "Stir Them Up", [apply("grit", 1, allEnemies)]);
const nightstick = action("nightstick", "Nightstick", [attack(11)], "club");
const collect = action("collect", "Collect", [gainBlock(10), apply("grit", 1, self)]);
const rabbitPunch = action("rabbit_punch", "Rabbit Punch", [attack(10)], "fist");
const bookHim = action("book_him", "Book Him", [{ op: "addJunk", card: BRUISE, to: "drawTop" }]);
const bounce = stoppedBy({ symbol: "key" }, action("bounce", "Bounce", [attack(15)], "fist"));
const foldArms = action("fold_arms", "Fold Arms", [gainBlock(12), apply("grit", 1, self)]);
const ledgerSwat = stoppedBy({ symbol: "book" }, action("ledger_swat", "Ledger Swat", [attack(10)], "club"));
const dig = action("dig", "Dig", [attack(12)], "club");
export const HUM = action("hum", "The Hum", [apply("grit", 1, allEnemies), apply("shaken", 1, player)]);
const crawlerBite = action("bite_and_bleed", "Bite", [attack(12), apply("bleeding", 1, player)], "bite");
const crawlerSinks = action("into_the_dark", "Sinks into the Coal", [gainBlock(12)]);
// Ruling 10 (Her Mark 4d, 2026-12-11): the move's name and STORY v3 say a Diver stands between Augie and Hale, so its
// Block goes to Mayor Hale wherever the Diver stands; at the enemy on its left, the second Diver shielded the first.
const standBetween = action("stand_between", "Stand Between", [{ op: "gainBlock", amount: 12, target: { sel: "named", enemy: MAYOR_HALE } }]);
const shove = action("shove", "Shove", [attack(9)], "fist");

const STRIKES_IT_OUT = onTheCase("lips", action("strikes_it_out", "Strikes It Out", [takesOff(2, "rosas_story")]));
/** He reaches the switch over you: it costs you the plate and a blow, so stopping him is worth a card with little on it too. Between two of those he only shoves. */
const lightOn = (id: string, name: string, plate: string) => onTheCase("boot", action(id, name, [attack(12), takesOff(EVERYTHING, plate)], "fist"));
const LIGHT_ON = lightOn("puts_the_light_on", "Puts the Light On", "develop_the_plate");
const shoves = action("shoves_you_off_it", "Shoves You Off It", [attack(4)], "fist");

// First pass (acts-build, 2026-12-06): the regulars at about 0.87 of section 7's HP (Bootlegger 26, Torpedo 22, Sandhog
// 30, Picket Captain 24, Flatfoot 20, Precinct Dick 24, Bouncer 34, Bookkeeper 18). At section 7's, Act 2 cost the
// expert 90 HP over its fights against Act 1's 47, and Act 3 only 66: each act should cost more than the last.
/** Benny's, every other turn: with one in three a deck that blocks sat out eight turns with him and paid nothing. */
const pistolWhip = action("pistol_whip", "Pistol-Whip", [attack(18), apply("shaken", 2, player)], "club");

export const act2Enemies: readonly EnemyDef[] = [
  // Grows: 1 Grit every other turn, and the Drunk he pours (rule 143), read at your next turn's start (rule 165).
  { id: BOOTLEGGER, name: "Bootlegger", acts: [2], role: "bruiser", hp: 26, pattern: cycle([], [bottle, stackCrates]), triggers: [] },
  // Grows: each Spray adds 1 to every bullet (12, then 16, then 20). Reload is his Hesitate; the drum turning is its tell.
  { id: TORPEDO, name: "Torpedo", acts: [2], role: "gunner", hp: 22, pattern: cycle([], [spray, RELOAD]), triggers: [] },
  // Never grows: the honest man, answered by talk in every case he is in (run-whole.md section 9, Act 2 item 5, kept).
  { id: SANDHOG, name: "Miner", acts: [2], role: "honest man", hp: 30, pattern: cycle([], [pick, SHORE_UP]), triggers: [] },
  // Grows: the room's Grit, every third turn.
  { id: PICKET_CAPTAIN, name: "Union Man", acts: [2], role: "caller", hp: 24, pattern: cycle([], [CALL_THE_LINE, SIGN, rally]), triggers: [] },
  // Grows: 1 Grit with every envelope he collects.
  { id: FLATFOOT, name: "Flatfoot on the Take", acts: [2], role: "minion", hp: 20, pattern: cycle([action("look_the_other_way", "Look the Other Way", [])], [nightstick, collect]), triggers: [] },
  // Grows: your next hand, one dead card for each Book Him.
  { id: PRECINCT_DICK, name: "Precinct Dick", acts: [2], role: "nuisance", hp: 24, pattern: cycle([], [rabbitPunch, bookHim]), triggers: [] },
  // Grows: 1 Grit every other turn behind a wall of Block. A key pitched at him stops his swing.
  {
    id: BOUNCER, name: "Bouncer", acts: [2], role: "blocker", hp: 34,
    pattern: cycle([], [bounce, foldArms]),
    triggers: [],
  },
  // Grows: the room's Grit every other turn, and you Shaken. Not talked down (story v2 C4, first pass: 32 HP, Dig 10).
  { id: DEEP_SHIFT, name: "Deep Shift", acts: [2], role: "bruiser", hp: 32, pattern: cycle([], [dig, HUM]), triggers: [] },
  // Grows: Bleeding on you. Story v2 C4's Act 2 numbers, first pass (34 HP, Bite 10 and 1 Bleeding, 12 Block); Act 3's
  // coal cellar keeps its own. The moves keep Act 3's names for the same kind's same moves (the split's ruling 4).
  { id: PALE_CRAWLER_ACT2, name: "Pale Crawler", acts: [2], role: "bruiser", hp: 34, pattern: cycle([], [crawlerBite, crawlerSinks]), triggers: [] },
  // Grows: nothing; keeps Block on Mayor Hale. Story v2 C5, first pass: 34 HP.
  {
    id: DIVER, name: "Diver", acts: [2], role: "support", hp: 34, pattern: cycle([], [standBetween, shove]), triggers: [],
    traits: [{ id: "diving_dress", name: "Diving Dress", says: "The water can't reach him." }],
  },
  // Keeps one Bootlegger in the room. A book pitched at him stops his swing.
  {
    id: BOOKKEEPER, name: "Bookkeeper", acts: [2], role: "caller", hp: 18,
    pattern: cycle([], [ledgerSwat, action("send_for_the_boys", "Send for the Boys", [summon(BOOTLEGGER, 1, 1)])]),
    triggers: [],
  },
];

/**
 * One man in a room of ordinary people who goes for the case and not for you, every third turn, unless you pitch him what
 * he asks. A strong deck wins by the steps and nobody minded (docs/yard/four-dollars/acts.md): now where a pitch goes is a
 * choice, and it is worth something to hold a man, or to be rid of him.
 */
export const DOCK_BOSS = enemyId("dock_boss");
export const RAID_SERGEANT = enemyId("raid_sergeant");
export const MAN_AT_THE_SWITCH = enemyId("man_at_the_switch");
export const act2OnTheCase: readonly EnemyDef[] = [
  // Crates Off the Molly B.: whatever you are at on his pier, his crates go on top of it.
  {
    id: DOCK_BOSS, name: "The Dock Boss", named: true, acts: [2], role: "bruiser", hp: 26, triggers: [],
    pattern: atIt(cycle([], [onTheCase("boot", action("stacks_them_on_top", "Stacks Them on Top", [asksMore(2), gainBlock(8)])), bottle, bottle])),
  },
  // The Raid Wagon: he takes down what she says, and strikes it out again; with that settled he cuffs her to the wagon.
  {
    id: RAID_SERGEANT, name: "The Dry Squad Sergeant", named: true, acts: [2], role: "nuisance", hp: 24, triggers: [],
    pattern: cycle([], [STRIKES_IT_OUT, rabbitPunch, rabbitPunch], [onceFilled("rosas_story", STRIKES_IT_OUT, onTheCase("key", action("cuffs_her_to_the_wagon", "Cuffs Her to the Wagon", [asksMore(2, "get_her_clear")])))]),
  },
  // Glass Plates: a light in a darkroom, and what was coming up on the plate is gone.
  {
    id: MAN_AT_THE_SWITCH, name: "The Man at the Switch", named: true, acts: [2], role: "nuisance", hp: 24, triggers: [],
    pattern: cycle([], [LIGHT_ON, shoves, shoves], [onceFilled("develop_the_plate", LIGHT_ON, lightOn("puts_it_on_again", "Puts It On Again", "read_the_bearings"))]),
  },
];

const callItIn = action("call_it_in", "Call It In", [summon(FLATFOOT, 1, 1)]);
const pour = action("pour", "Pour", [advance(1), apply("grit", 1, self)]);

/** What Benny has in the envelope for you, if you go slow for him: at the shop, a common card at half price. */
const FOR_YOU = 25;
/**
 * What you owe for what he gives (the room's rule: mechanics case/rooms/act2/bought.ts), and while he has you at it he
 * gets ready with the other hand. The slow turn costs everybody about the same; his Grit costs whoever is still in the
 * room with him two whips later. So with him nearly down you drink it, and behind you tell him no.
 */
export const TAKEN = 3;
export const TAKEN_ON_HARD = 5;
const goingSlow = (grit: number): readonly Op[] => [{ op: "mech", id: "case", ev: "slow", n: 1 }, apply("grit", grit, self)];
const slowly = (id: string, name: string, gives: Op): ActionDef => onTheCase("lips", onHard([gives, ...goingSlow(TAKEN_ON_HARD)], action(id, name, [gives, ...goingSlow(TAKEN)])));
const paysYou = slowly("pays_you_to_go_slow", "Pays You to Go Slow", { op: "mech", id: "case", ev: "bought", n: FOR_YOU });
/** First only a drink, and a good one: with money beside it, the drink pays for the slow turn and the money is a present. */
const pours = slowly("have_a_drink_augie", "Pours a Drink", { op: "addCard", card: BOURBON, upgraded: true, temporary: true });

export const act2Elites: readonly EnemyDef[] = [
  // Grows: his whole room, every other turn (a buffer elite; act2-staged.md A2-5).
  {
    id: COYLE, name: "Leland Coyle", acts: [2], role: "elite", hp: 72,
    pattern: cycle([], [action("execution_shot", "Execution Shot", [attack(16)], "gun"), action("sermon", "Sermon", [apply("grit", 2, allEnemies)])]),
    triggers: [],
  },
  // Grows: 1 Grit with every pour; his own pours fill the truck's meter (lint 18).
  {
    id: GUS, name: "Gus the Bricklayer", acts: [2], role: "elite", hp: 80,
    pattern: cycle([], [pour, action("trowel", "Trowel", [attack(10, 2)], "knife"), pour, action("hod", "Bricks", [attack(20)], "club")], [onceFilled("get_the_men_out_of_the_forms", pour)]),
    triggers: [],
  },
  // Grows: his Grit, with every envelope you take. The first comes with a drink that helps you now and bills you next turn (rule 144).
  {
    id: BENNY_LUSK, name: "Benny Lusk", acts: [2], role: "elite", hp: 84,
    pattern: cycle([pours], [
      pistolWhip,
      paysYou,
      pistolWhip,
      // 2026-12-07, the join (the owner, BRIEF 5.13: "It's more like there was one guy who was calling two dudes and that's kind of crazy. It just feels like the numbers are getting out of hand"): up to 1 Flatfoot, was 2.
      callItIn,
    ], [onceFilled("out_of_the_bell", callItIn)]),
    triggers: [],
  },
];
