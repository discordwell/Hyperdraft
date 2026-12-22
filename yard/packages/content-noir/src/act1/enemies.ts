// Act 1's ten regular enemies, story part 2 section 10 ("Act 1, the street"),
// in the section's order, and Sorkin's runner (encounter v2, 2026-12-04). Sewer Rat, Pickpocket, Mugger, Goon and The Butler
// are part 1 section 6.4's samples. The Debtor is the Ragman's and lives in
// boss.ts. Nobody swings on turn 1 (Tuning.firstInWait), so an Act 1 fight has one turn of blows fewer, and their hits
// are a quarter larger for it (fights.md section 2, rule 1). Ids are the story names in snake case (core ids allow no hyphen).

import type { EnemyDef, EnemyId, HowDone, Op } from "@yard/core";
import { actionId, enemyId } from "@yard/core";
import { BRUISE } from "../cards/junk.ts";
import { SNEAKY_PETE } from "./cards.ts";
import { action, advance, also, always, apply, attack, cycle, fill, gainBlock, pick, player, self, stoppedBy, summon, until } from "../dsl.ts";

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
export const BULL_ON_THE_TAKE = enemyId("bull_on_the_take");
export const WAGON_COP = enemyId("wagon_cop");
/** The jungle's four (fights.md 6, Coffee in the Jungle): the new man, who has the coffee, and the three who want some. */
export const NEW_MAN = enemyId("the_new_man");
export const ROAD_KID = enemyId("the_road_kid");
export const PARTNER = enemyId("the_new_mans_partner");
export const BINDLE_STIFF = enemyId("the_bindle_stiff");

/** The Mack the Nightbird whistles up in Night Court (story section 5). */
export const LEON_HATCH = "Leon Hatch";

const distract = action("distract", "Distract", [apply("exposed", 2, player)]);
const leave: Op = { op: "flee", target: self };
// tune-attrition (2026-12-05): Act 1's regulars at hallway numbers against 5 Block a card (rulings 17 and 22; the owner,
// BRIEF 5.2: ordinary fights "should cost health and often can cost a lot of health"). Measured on the case bench.
const jostle = action("jostle", "Jostle", [attack(6)], "fist");
const punch = action("punch", "Punch", [attack(9)], "fist");
const grab = action("grab", "Grab", [attack(4), apply("exposed", 2, player)], "fist");
const lantern = action("lantern_up", "Raise the Lantern", [gainBlock(8)]);
const club = action("club", "Club", [attack(14), apply("shaken", 2, player)], "club");
/** What stops a swing of a bull with his hand out. */
export const BULLS_PRICE = 8;
const clubForSale = stoppedBy({ gold: BULLS_PRICE, more: 0 }, club);
export const SWIG = actionId("swig");
const swig = action(SWIG, "Swig", [apply("grit", 2, self), { op: "addCard", card: SNEAKY_PETE, upgraded: false, temporary: true }]);
const bottle = action("bottle", "Bottle", [attack(8)], "bottle");
/** What the new man does once nobody stands by him (mechanics rooms/act1/coffee.ts): what he says fills this much. */
export const COMES_CLEAN = actionId("comes_clean");
/** What a man of the jungle does once you have hit him: this much harder, and no cup of yours will stop it. */
export const HITS_BACK = actionId("hits_back");
const HARDER = 4;
/** One who wants his coffee: a lips spent on him, and he sits down with a cup. */
const wantsHis = (id: EnemyId, name: string, hits: number, as: string, how: HowDone): EnemyDef => {
  const hitsBack = action(HITS_BACK, as, [attack(hits + HARDER)], how);
  const wants = stoppedBy({ symbol: "lips", does: { name: "Pour him a cup", says: "He sits down with it, and stays there." } }, until("hit", hitsBack, action("wants_his_coffee", "Wants His Coffee", [attack(hits)], how)));
  return { id, name, acts: [1], role: "bruiser", hp: 18, pattern: also(cycle([], [wants]), hitsBack), triggers: [] };
};
const feedsTheFire = action("feeds_the_fire", "Feed the Fire", [advance(1)]);

export const act1Enemies: readonly EnemyDef[] = [
  {
    // The owner's wine cellar (BRIEF 1.4) is played with these rats; the rat cases get their weight from the people the
    // calendar brings (rule 185).
    id: SEWER_RAT, name: "Sewer Rat", acts: [1, 3], role: "swarm", hp: 5,
    pattern: always("bite", "Bite", [attack(3)], "bite"),
    triggers: [],
  },
  {
    id: PICKPOCKET, name: "Pickpocket", acts: [1], role: "skirmisher", hp: 18,
    pattern: cycle([jostle], [action("duck_away", "Duck Away", [gainBlock(6)]), jostle]),
    triggers: [],
  },
  {
    // tune-attrition (2026-12-05), the maintainer's ruling 17 ("an ordinary enemy left alive gets worse with time"): he
    // swings from his first turn and gains 2 Grit each time, so each swing lands 2 harder than the last, and a Mugger
    // held up behind one Block card costs more every turn.
    id: MUGGER, name: "Mugger", acts: [1], role: "bruiser", hp: 32,
    pattern: cycle([], [action("swing", "Swing", [attack(4), apply("grit", 2, self)], "club")]),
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
    // "Razor (2 Bleeding) alternating with Patience (8 Block)."
    id: MACK, name: "Mack", acts: [1], role: "bruiser", hp: 18,
    pattern: cycle([], [
      action("razor", "Razor", [attack(8), apply("bleeding", 2, player)], "knife"),
      action("patience", "Hang Back", [gainBlock(8)]),
    ]),
    triggers: [],
  },
  {
    // "Swig (2 Grit) alternating with Bottle." 2026-12-04 (game2-drink item 3): the Swig passes you the bottle, a
    // temporary Sneaky Pete (rule 144), so the jungle pours you a drink: the owner's "it actually makes sense sometimes
    // when you need to burst down an enemy or defend yourself" (BRIEF 5.1), a choice and not a tax.
    id: JUNGLE_BUZZARD, name: "Jungle Buzzard", acts: [1], role: "bruiser", hp: 18,
    pattern: cycle([], [swig, bottle]),
    triggers: [],
  },
  { id: NEW_MAN, name: "The New Man", acts: [1], role: "bruiser", hp: 18, pattern: also(cycle([], [swig, bottle]), action(COMES_CLEAN, "Comes Clean", [fill(5)])), triggers: [] },
  wantsHis(ROAD_KID, "The Road Kid", 8, "Jostle", "fist"),
  wantsHis(PARTNER, "The Partner", 9, "Bottle", "bottle"),
  wantsHis(BINDLE_STIFF, "The Bindle Stiff", 11, "Punch", "fist"),
  {
    // "Lantern Up (8 Block) alternating with Club (2 Shaken on you)": the Lantern shows the Club a turn ahead.
    id: YARD_BULL, name: "Yard Bull", acts: [1], role: "bruiser", hp: 24,
    pattern: cycle([], [lantern, club]),
    triggers: [],
  },
  {
    // The Paddy Wagon's two (fights.md 6): a Yard Bull with a hand out.
    id: BULL_ON_THE_TAKE, name: "Bull on the Take", acts: [1], role: "bruiser", hp: 24,
    pattern: cycle([], [lantern, clubForSale]),
    triggers: [],
  },
  {
    // The other of them, off the wagon with his club already up, so that one of the two swings every turn.
    id: WAGON_COP, name: "The Wagon Cop", acts: [1], role: "bruiser", hp: 24,
    pattern: cycle([], [clubForSale, lantern]),
    triggers: [],
  },
  {
    // "Hook alternating with Rags (a Bruise into your discard)."
    id: RAGPICKER, name: "Ragpicker", acts: [1], role: "nuisance", hp: 18,
    pattern: cycle([], [
      action("hook", "Hook", [attack(8)], "hook"),
      action("rags", "Rags", [{ op: "addJunk", card: BRUISE, to: "discard" }]),
    ]),
    triggers: [],
  },
  {
    // A rival who never swings: he feeds the Alderman's letter to the fire, and every second turn reaches for the bell,
    // which a key keeps out of his hand and which brings a Goon if it rings.
    id: BUTLER, name: "The Butler", acts: [1], role: "rival", hp: 18,
    pattern: cycle([], [stoppedBy({ symbol: "key" }, action("reaches_for_the_bell", "Reach for the Bell", [summon(GOON, 1, 2)])), feedsTheFire]),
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
