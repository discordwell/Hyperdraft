// Who calls in Act 2 (docs/yard/four-dollars/fights.md 9).

import type { CallerDef, RelicDef } from "@yard/core";
import { cardId } from "@yard/core";
import { gold, given, lends, oneMore, starts, way } from "../callers.ts";
import { HANGOVER } from "../cards/junk.ts";
import { allEnemies, apply, damage, fill } from "../dsl.ts";
import { TONIC_BOTTLE } from "../exhibits.ts";
import { CAPTAIN_TOOMEY, EMIL_OSTROW, JUDGE_BIRDSALL, LOCAL_12, LT_STRAND, MRS_ABERNATHY } from "../favors.ts";
import { TORPEDO } from "./enemies.ts";
import { SPECIAL } from "./fights/both-sides.ts";
import { DROWNED_MEN } from "./flags.ts";

const STATEMENT = cardId("signed_statement");

const RATES = 3;
const STONES = 25;
const PAPERS = 3;
const FAME = 1;

const telephone = given("the_first_call", "The First Call of the Day", "In {next} there's one more man, a Special, and it pays twice the gold.", { triggers: [starts([oneMore(SPECIAL)])], statics: [{ mod: "economy", field: "goldTimes", set: 2 }] }, { fights: 1 });
const coat = given("somebody_elses_coat", "Somebody Else's Coat", "Its owner is at {next}: one more man, a Torpedo.", { triggers: [starts([oneMore(TORPEDO)])] }, { fights: 1 });
const local = given("the_local_goes_in_first", "The Local Goes In First", `As {next} start, everybody there loses ${STONES} health.`, { triggers: [starts([damage(STONES, { target: allEnemies })])] }, { fights: 2, against: "boss" });
const doctor = given("the_doctors_hard_feelings", "The Doctor's Hard Feelings", "In {next} there's one more man, a Torpedo.", { triggers: [starts([oneMore(TORPEDO)])] }, { fights: 1, against: "elite" });
const picture = given("your_picture_in_the_ledger", "Your Picture in the Ledger", `They know your face: in {next} everybody there has ${FAME} Grit as you walk in, and each pays twice the gold.`, { triggers: [starts([apply("grit", FAME, allEnemies)])], statics: [{ mod: "economy", field: "goldTimes", set: 2 }] }, { fights: PAPERS });
const quiet = given("a_quiet_week", "A Quiet Week", "In {next}, nobody new comes in.", { statics: [{ mod: "arrivals", first: "never" }] }, { fights: 1 });
const rates = given("his_rates_in_print", "His Rates in Print", `You start {next} with ${RATES} symbols filled.`, { triggers: [starts([fill(RATES)])] }, { fights: 1, against: "boss" });

export const callerRelics: readonly RelicDef[] = [telephone, coat, local, doctor, picture, quiet, rates];

const caller = (c: Omit<CallerDef, "act">): CallerDef => ({ act: 2, ...c });

export const act2Callers: readonly CallerDef[] = [
  caller({
    id: "after_the_ragman", name: "The Morning After the Ragman", by: "bust/dot", says: "You slept in your hat, mister. The telephone's been ringing.", on: { act: 2, day: 1 },
    ways: [
      way("sleep", "Sleep till noon", [], [{ heal: "all" }]),
      way("files", "Let Dot go through the files", [], [{ favors: [MRS_ABERNATHY, CAPTAIN_TOOMEY, EMIL_OSTROW, JUDGE_BIRDSALL, LT_STRAND] }]),
      way("answer", "Answer the telephone", [], [lends(telephone, 10)]),
    ],
  }),
  caller({
    id: "docs_table", name: "Doc's Table", by: "bust/doc", says: "Sit. Not there.", needs: { hurt: true },
    ways: [
      way("sew", "\"Sew it up properly\"", [{ days: 1 }], [{ heal: 30 }]),
      way("needle", "\"Something for the pain\"", [{ holds: HANGOVER }], [{ heal: 30 }]),
      way("men", "\"Tell me about the drowned men\"", [], [{ sets: DROWNED_MEN, worth: 30 }], "In Act 3, at the Reading Room, two of the missing men are found already."),
    ],
  }),
  caller({
    id: "the_wrong_coat", name: "Somebody Else's Coat", by: "bust/nightbird", says: "One of these is yours, honey. I'm only going to turn around once.",
    ways: [
      way("left", "The left pocket", [], [{ relics: 2 }, lends(coat, -50)]),
      way("right", "The right pocket", [], [gold(45)]),
      way("hang", "Hang it up", [], [{ cards: "any" }]),
    ],
  }),
  caller({
    id: "the_strike_fund", name: "The Strike Fund", by: "bust/shift_boss", says: "Whatever you can stand, Sloane. The hat's been round twice.",
    ways: [
      way("fifty", "Put in fifty", [gold(50)], [lends(local, 72)]),
      way("line", "Put in a day on the line", [{ days: 1 }], [{ favors: [LOCAL_12] }, { heal: 10 }]),
      way("lunch", "Keep your lunch money", [], [{ heal: 6 }]),
    ],
  }),
  caller({
    id: "miss_toole_trades", name: "Miss Toole Proposes a Trade", by: "bust/miss_vera_toole", says: "That one, Sloane. You don't know how to use it.",
    ways: [
      way("give", "Give it to her", [{ card: "best" }], [{ relics: 3 }]),
      way("cut", "\"Cut you for it\"", [{ card: "any" }], [{ cards: "any", better: true }]),
      way("no", "\"No deal\"", [], [gold(15)], "She pays for the drink."),
    ],
  }),
  caller({
    id: "ostrows_studio", name: "Ostrow's Studio", by: "bust/ostrow", says: "I can print anything twice. Even you.",
    ways: [
      way("print", "Pay him for a print", [gold(45)], [{ work: "copy" }]),
      way("sit", "Sit for a portrait", [{ days: 1 }], [{ work: "upgrade", n: 2 }]),
      way("lamp", "Hold his lamp for an hour", [], [{ heal: 8 }]),
    ],
  }),
  caller({
    id: "the_company_tonic", name: "The Company Doctor's Tonic", by: "bust/company_doctor", says: "All the men take it. Sign here, and here.",
    ways: [
      way("drink", "Drink it, and sign", [{ holds: STATEMENT }], [{ heal: "all" }, { maxHp: 8 }]),
      way("doc", "Take the bottle to Doc", [], [{ exhibit: TONIC_BOTTLE }], "In Act 3 it is one symbol already served on Ashworth."),
      way("pour", "Pour it out in front of him", [], [{ work: "remove" }, lends(doctor, -30)]),
    ],
  }),
  caller({
    id: "the_headline", name: "The Headline", by: "bust/june", says: "Give me a name, Sloane, or I'll give you one.",
    ways: [
      way("picture", "\"Name and picture\"", [], [lends(picture, 36)]),
      way("out", "\"Keep me out of it\"", [], [lends(quiet, 40)]),
      way("rates", "\"Print his rates\"", [gold(30)], [lends(rates, 54)]),
    ],
  }),
];
