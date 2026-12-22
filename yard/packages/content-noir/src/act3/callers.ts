// Who calls in Act 3 (docs/yard/four-dollars/fights.md 9). What an answer leaves you with for a while is a relic: it says
// what it does on the run's bar, and one for your next case or two goes by itself (core run/worn.ts).

import type { CallerDef, CallerGift, CallerPrice, CallerWay, EnemyId, FindDef, NonEmpty, Op, RelicDef, StaticMod, Trigger } from "@yard/core";
import { relicId } from "@yard/core";
import { CHALKED_PALM } from "../cards/junk.ts";
import { fill, gainEnergy } from "../dsl.ts";
import { SAL_OWES } from "../favors.ts";
import { LAMPLIGHTER, USHER } from "./enemies.ts";
import { THE_OTHER_MR_SLOANE } from "./fights/other-sloane.ts";
import { SAL_TAKEN } from "./flags.ts";

const FIRST_TURN = { cond: "turnIs", turn: 1 } as const;

/** What only a caller gives. `says` is in his words, its numbers the ones it works with. */
const given = (id: string, name: string, says: string, does: { readonly triggers?: readonly Trigger[]; readonly statics?: readonly StaticMod[] }, fights?: number): RelicDef => ({
  id: relicId(id), name, rarity: "common", place: { at: "caller" }, says, ...(fights === undefined ? {} : { fights }), passives: { triggers: does.triggers ?? [], statics: does.statics ?? [] },
});
const starts = (effect: Trigger["effect"]): Trigger => ({ on: "encounterStart", when: null, effect });

const oneMore = (enemy: EnemyId): Op => ({ op: "summon", enemy, count: 1, upTo: null });

const GRIT = 3;
const FULL = 3;
const ENERGY = 2;
const DRUNK = 2;
const DOTS = 5;

const blackCloth = given("black_cloth", "Black Cloth", "In every case, the first to come in come a turn later.", { statics: [{ mod: "arrivals", first: { later: 1 } }] });
const hardMan = given("a_hard_man", "A Hard Man", `You start every case with ${GRIT} Grit. On turn 1 you spend 1 card fewer.`, { triggers: [starts([{ op: "gainGrit", n: GRIT }])], statics: [{ mod: "spendLimitAlways", delta: -1, when: FIRST_TURN }] });
const carefulMan = given("a_careful_man", "A Careful Man", `You start every case with ${FULL} symbols filled. On turn 1 you draw 1 card fewer.`, { triggers: [starts([fill(FULL)])], statics: [{ mod: "drawPerTurn", delta: -1, when: FIRST_TURN }] });
const drinkingMan = given("a_drinking_man", "A Drinking Man", `You start every case with ${ENERGY} more energy, and ${DRUNK} Drunk.`, { triggers: [{ on: "turnStart", when: FIRST_TURN, effect: [gainEnergy(ENERGY)] }, starts([{ op: "setDrunk", n: DRUNK }])] });
const offTheHook = given("phone_off_the_hook", "Phone off the Hook", "In {next} there's one more man, an Usher, and it pays twice the gold.", { triggers: [starts([oneMore(USHER)])], statics: [{ mod: "economy", field: "goldTimes", set: 2 }] }, 1);
const lampMan = given("the_man_from_the_window", "The Man from the Window", "In {next} there's one more man, a Lamplighter.", { triggers: [starts([oneMore(LAMPLIGHTER)])] }, 1);
const darkWindow = given("a_dark_window", "A Dark Window", "In {next} nobody new comes in but the one you came for, and you can't see what anybody means to do.", { statics: [{ mod: "arrivals", first: "never" }, { mod: "hideIntents" }] }, 1);
const brokenMirror = given("a_broken_mirror", "A Broken Mirror", "In {next}, whoever goes down stays down.", { statics: [{ mod: "staysDown" }] }, 2);
const dotAlong = given("dot_beside_you", "Dot, with Her Hat On", `You start {next} with ${DOTS} symbols filled, and draw 1 card fewer each turn.`, { triggers: [starts([fill(DOTS)])], statics: [{ mod: "drawPerTurn", delta: -1 }] }, 2);
const dotsFingers = given("dots_way_with_a_lock", "Dot's Way with a Lock", "In {next}, each key on your cards counts twice.", { statics: [{ mod: "symbolTwice", symbol: "key" }] }, 2);

export const callerRelics: readonly RelicDef[] = [blackCloth, hardMan, carefulMan, drinkingMan, offTheHook, lampMan, darkWindow, brokenMirror, dotAlong, dotsFingers];

const way = (id: string, label: string, pays: readonly CallerPrice[], gets: readonly CallerGift[], later?: string): CallerWay => ({ id, label, pays, gets, ...(later === undefined ? {} : { later }) });
const gold = (n: number) => ({ gold: n });
/** A relic of his, and about what it is worth in gold, for the test players. */
const lends = (r: RelicDef, worth: number): CallerGift => ({ relic: r.id, worth });
const piece = (...of: NonEmpty<FindDef>): CallerGift => ({ piece: of });
const caller = (c: Omit<CallerDef, "act">): CallerDef => ({ act: 3, ...c });

export const act3Callers: readonly CallerDef[] = [
  caller({
    id: "the_morning_after", name: "The Morning After", by: "bust/tuesday", says: "There's somebody in every mirror in the building, Sloane. They're all late for something.", on: { act: 3, day: 1 },
    ways: [
      way("cover", "Cover the mirrors", [], [lends(blackCloth, 90)]),
      way("coat", "Pawn the good coat", [{ maxHp: 6 }], [gold(90)]),
      way("marks", "\"Show me the marks\"", [{ holds: CHALKED_PALM }], [piece({ kind: "chalk", name: "Tuesday's chalk", picture: "piece/tuesday_chalk" }, { kind: "candle", name: "A tallow candle", picture: "piece/tallow" })]),
    ],
  }),
  caller({
    id: "the_rent", name: "The Rent", by: "bust/ezra_lott", says: "You are behind, Mr. Sloane. I have it here in front of me.",
    ways: [
      way("days", "Pay him in days", [{ days: 2 }], [{ heal: "all" }]),
      way("friend", "\"Ask somebody who owes me\"", [{ favor: "first" }], [{ bossRelics: true }]),
      way("hang_up", "Hang up", [], [lends(offTheHook, 10)]),
    ],
  }),
  caller({
    id: "your_obituary", name: "Your Obituary", by: "bust/augie_paper", says: "It's set in type already, Mr. Sloane. We only want to know what to call you.",
    ways: [
      way("hard", "\"A hard man\"", [], [lends(hardMan, 80)]),
      way("careful", "\"A careful man\"", [], [lends(carefulMan, 82)]),
      way("drinking", "\"A drinking man\"", [], [lends(drinkingMan, 78)]),
    ],
  }),
  caller({
    id: "sorkin_shuts_up_shop", name: "Sorkin Shuts Up Shop", by: "bust/sorkin", says: "Everything on this counter you walked past, Sloane. I kept it. I keep everything.",
    ways: [
      way("card", "\"I should have taken that\"", [], [{ leftBehind: "cards" }]),
      way("relic", "\"And I'll swap you\"", [{ relic: "last" }], [{ leftBehind: "relics" }]),
      way("sell", "Sell him one of yours", [], [{ work: "remove" }, gold(40)]),
    ],
  }),
  caller({
    id: "big_sal_on_the_landing", name: "Big Sal on the Landing", by: "bust/big_sal", says: "There's a man in my window with a lamp, Sloane. I live on the fourth floor.",
    ways: [
      way("in", "Let him in", [], [{ favors: [SAL_OWES] }, lends(lampMan, -42)]),
      way("coat", "Twenty, and your other coat", [gold(20)], [piece({ kind: "bell", name: "The bell off Big Sal's door" }, { kind: "candle", name: "Big Sal's mother's candle" })]),
      way("tell", "Tell the lamp where he is", [], [gold(110), { sets: SAL_TAKEN }], "He stands with Ashworth at the last case."),
    ],
  }),
  caller({
    id: "the_lit_window", name: "The Lit Window", by: "bust/the_other_sloane", says: "Don't get up. I only want to see how you do it.", needs: { open: THE_OTHER_MR_SLOANE },
    ways: [
      way("watch", "Watch him back", [{ maxHp: 8 }], [{ work: "remove", n: 2 }]),
      way("light", "Put your light out", [], [lends(darkWindow, 40)]),
      way("over", "Go over there", [], [{ tonight: THE_OTHER_MR_SLOANE }]),
    ],
  }),
  caller({
    id: "the_mirror_in_the_hall", name: "The Mirror in the Hall", by: "bust/housekeeper", says: "Somebody's polished it, Mr. Sloane. It wasn't me.",
    ways: [
      way("look", "Look in it", [{ holds: CHALKED_PALM }], [{ work: "copy" }]),
      way("break", "Break it", [{ hp: 10 }], [lends(brokenMirror, 90)]),
      way("wall", "Turn it to the wall", [], [{ heal: 8 }]),
    ],
  }),
  caller({
    id: "dot_wants_to_come", name: "Dot Wants to Come Along", by: "bust/dot", says: "I know that house, mister. You don't.",
    ways: [
      way("come", "Let her come", [], [lends(dotAlong, 60)]),
      way("show", "\"Show me how you do a lock\"", [], [lends(dotsFingers, 45)]),
      way("no", "\"No\"", [], [piece({ kind: "candle", name: "A candle off Ashworth's stairs" }, { kind: "chant", name: "What they sing on Ashworth's stairs" })], "She went anyway. That's where it's from."),
    ],
  }),
];
