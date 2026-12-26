// The proofs of the answers on what `first` brought (wiki/questions.ts): Wide open, a carriage set alight, cows aboard,
// the turn's end in order, what the train gives for the next turn, the sight and a foe in the way, Flagged, and the cards
// that came with them (test/helpers/proof.ts says how one is written, and moves.ts holds what these share).
//
// Most play the Company Town, which touches no carriage before its third move: it builds a model on turns 1 and 2, each
// of which takes the carriages' hits, and with two standing hits Daisy and the back carriage.

import type { ExampleSetup, MechCheck } from "../../../../packages/core/src/index.ts";
import { FOES } from "../../content/foes.ts";
import { game } from "../../content/index.ts";
import type { FightKey } from "../../content/keys.ts";
import { ashTuning } from "../../mechanics/ash/tuning.ts";
import { KINDS } from "../../mechanics/train/cards.ts";
import { trainTuning } from "../../mechanics/train/tuning.ts";
import { TRAIN } from "../../mechanics/types.ts";
import type { Play, Proofs, Step } from "../helpers/proof.ts";
import { DROVE, ONE, actOf, c, can, car, couples, end, events, fightOf, fires, healthOf, heat, many, now, play, seen, townAfter } from "../helpers/proof.ts";
import {
  HP, STRIKE, after, aim, ashEvents, block, blow, bolted, burnsUp, canPlay, cinders, ended, enemyBlock, energy, flagged, foeHp, foesAre, hand, hp, lit, loose, pile, playedIn, returned, sits, spare, strikes, twice, withRoom,
} from "./moves.ts";

const t = trainTuning(game);
const ash = ashTuning(game);
const eco = game.content.economy;

// ---- the pack's numbers ------------------------------------------------------------------------------------------------

const BUTT = actOf("headbutt", "coupled", "hit").n;
const HEADBUTT = actOf("headbutt", "played", "hit").n;
const BRACE_CAR = actOf("brace", "coupled", "block").n;
const FLYWHEEL = actOf("flywheel", "coupled", "hit").n;
const HAMMER = actOf("steam_hammer", "coupled", "hit").n;
const SHOVEL = actOf("coal_shovel", "coupled", "heat").n;
const SHOVEL_PLAYED = actOf("coal_shovel", "played", "heat").n;
const SHOVEL_BETTER = actOf("coal_shovel", "played", "heat", 1).n;
const WHISTLE = actOf("whistle_stop", "coupled", "hit").n;
const JET = actOf("scalding_jet", "coupled", "hit").n;
const POWDER = actOf("powder_car", "played", "hit").n;
const POWDER_GOES = actOf("powder_car", "coupled", "hit").n;
const VALVE = Number(actOf("pressure_valve", "coupled", "spend").n);
const TRIP = actOf("trip_hammer", "coupled", "hit").n;
const KITCHEN = actOf("kitchen_car", "played", "hit").n;
const COWHAND_CAR = actOf("cowhand", "coupled", "hit").n;
/** The cows a better Cowhand puts aboard, played. */
const COWS = actOf("cowhand", "played", "cows", 1).n;
const POWER = actOf("cowpower", "played", "cows").n;
const COW = actOf("cowcatcher", "played", "block").n;
const COW_BETTER = actOf("cowcatcher", "played", "block", 1).n;
const COW_CAR = actOf("cowcatcher", "coupled", "block").n;
/** A coupled Ash Blanket's Block each time it activates, and for each Cinder that burns. */
const BLANKET_CAR = actOf("ash_blanket", "coupled", "block").n;
const BLANKET = KINDS.ash_blanket.coupled[0].flatMap((a) => (a.do === "on" ? a.then : [])).flatMap((a) => (a.do === "block" ? [a.n] : []))[0]!;
const BUCKSHOT = actOf("buckshot", "coupled", "hit") as { readonly n: number; readonly times: number };
/** What a played Steer Into It deals for each Block it loses. */
const STEERS = actOf("ram", "played", "hit").n;
const DONE = actOf("well_done", "coupled", "if").when.least!;
const DONE_HEAT = actOf("well_done", "coupled", "heat").n;
/** Its hit for each Heat it spends. */
const DONE_EACH = actOf("well_done", "coupled", "if").then.flatMap((a) => (a.do === "hit" ? [a.n] : []))[0]!;
/** What a hit does to a Flagged foe. */
const flags = (n: number): number => Math.floor((n * 3) / 2);

const HANGMAN = healthOf("hangman");
const DROVERS = healthOf("drover");
const FIRST_MODEL = FOES.company_town.data.town!.hp;
const [MAN_FRONT, MAN_YOU] = [blow("committee_man", 1), blow("chair", 1)];

// ---- the setups --------------------------------------------------------------------------------------------------------

type Deck = ExampleSetup["deck"];
const MODELS = { Town: 1, Model1: 2, Model2: 3 };
const town = (deck: Deck, rest: Partial<ExampleSetup> = {}): ExampleSetup => fightOf("a2_model", ONE, deck, rest);
const models = (deck: Deck, rest: Partial<ExampleSetup> = {}): ExampleSetup => fightOf("a2_town", MODELS, deck, rest);
const drovers = (deck: Deck, rest: Partial<ExampleSetup> = {}): ExampleSetup => fightOf("a3_drovers", DROVE, deck, rest);
const committee = (deck: Deck): ExampleSetup => fightOf("a2_committee", { ManA: 1, ManB: 2 }, deck);
const labels = (deck: Deck): string[] => deck.map((d) => d.label);
/** Whether the sight can be set on a foe now, by its place in the fight (from 1). */
const canAim = (foe: number, is: boolean): MechCheck => ({ check: "can", do: { do: "hub", id: TRAIN, payload: `aim:${foe}` }, is });
/** A Headbutt laid on turn 1 and a Kerosene drawn on turn 2, with `more` in that turn's hand. */
const oiled = (more: Deck = [], then: Deck = spare(9, 9)): Deck => [c("Head", "headbutt"), ...spare(4), c("Oil", "kerosene"), ...more, ...spare(4 - more.length, 5), ...then];

export const PROOFS: Proofs = {
  // ---- Wide open ---------------------------------------------------------------------------------------------------------
  "wide-more": {
    says: "fact",
    shows: "Two Headbutts and the same turn's end with a Highball, then Wide open: once each and once in the next pass; or twice each and twice in the next pass, and then both burn up. With 2 energy left, and with 1, there is a Highball and no Wide open.",
    plays: [
      {
        setup: town([c("Head1", "headbutt"), c("Head2", "headbutt"), ...spare(18)]),
        script: [
          end("{Head1}@1,{Head2}@2"),
          end(":hb"),
          now(events(...fires("Head1", 1, [], BUTT), ...fires("Head2", 2, [], BUTT), "highball:2", ...fires("Head1", 1, [], BUTT), ...fires("Head2", 2, [], BUTT), "run:2")),
        ],
      },
      {
        setup: town([c("Head1", "headbutt"), c("Head2", "headbutt"), ...spare(18)]),
        script: [
          end("{Head1}@1,{Head2}@2"),
          now(energy(t.highball + t.wideOpen), can(":wo", true)),
          end(":wo"),
          now(events("wide:2", lit("Head1", 1, 2), lit("Head2", 2, 2), ...twice("Head1", 1, BUTT), ...twice("Head2", 2, BUTT), "highball:2", ...twice("Head1", 1, BUTT), ...twice("Head2", 2, BUTT), "run:2")),
          end(),
          now(events(burnsUp("Head1", 1), burnsUp("Head2", 2), returned("Head1"), returned("Head2"), "run:0"), car(1, null), car(2, null)),
        ],
      },
      { setup: town([c("Head", "headbutt"), ...spare(14)]), script: [end("{Head}@1"), play("Spare5"), now(energy(2), can(":hb", true), can(":wo", false)), play("Spare6"), now(energy(t.highball), can(":hb", true), can(":wo", false))] },
    ],
  },
  "wide-lose": {
    says: "fact",
    shows: `Two Braces go Wide open. As the next turn ends both burn up, for ${t.burnUp} each to Model One. The turn after that both are in the hand beside the five it draws.`,
    plays: [
      {
        setup: town([c("Rail1", "brace"), c("Rail2", "brace"), ...spare(18)]),
        script: [
          end("{Rail1}@1,{Rail2}@2"),
          end(":wo"),
          now(car(1, "brace"), car(2, "brace"), foeHp("One", healthOf("model_one"))),
          end(),
          // The turn's hand follows them.
          after(foeHp("One", healthOf("model_one") - 2 * t.burnUp), pile("discard", ...labels(spare(3)), "#21", "#22", ...labels(spare(5, 4)), "Rail1", "Rail2", ...labels(spare(5, 9)))),
          now(car(1, null), car(2, null), hand("Rail1", "Rail2", ...labels(spare(5, 14)))),
        ],
      },
    ],
  },
  "wide-laid": {
    says: "yes",
    shows: "With Cab Lantern a Headbutt is laid and the lever goes to Wide open in one turn: it couples and activates, is set alight, and activates twice.",
    plays: [
      {
        setup: town([c("Head", "headbutt"), ...spare(14)], bolted("cab_lantern")),
        script: [end("{Head}@1:wo"), now(events(couples("Head", 1), ...fires("Head", 1, [], BUTT), "wide:1", lit("Head", 1, 2), ...twice("Head", 1, BUTT), "highball:1", ...twice("Head", 1, BUTT), "run:1"))],
      },
    ],
  },
  "wide-cinders": {
    says: "no",
    shows: "Three carriages drop three Cinders in a Highball and three in Wide open, where each activates twice.",
    plays: [":hb", ":wo"].map((lever): Play => ({
      setup: town([...many("Rail", "brace", 3), ...spare(12)]),
      script: [end("{Rail1}@1,{Rail2}@2,{Rail3}@3"), end(lever), now(ashEvents("dropped:3"))],
    })),
  },
  "wide-empty": {
    says: "no",
    shows: "With an empty train and the energy for it, Wide open can't be called. It can with a card laid that turn, or with one that rides.",
    plays: [
      { setup: town(spare(15), bolted("cab_lantern")), script: [now(can(":wo", false), can("{Spare1}@1:wo", true)), end("{Spare1}@1"), now(can(":wo", true))] },
    ],
  },
  // ---- alight ------------------------------------------------------------------------------------------------------------
  "alight-when": {
    says: "fact",
    shows: "A played Kerosene sets a Headbutt alight on turn 2. It activates twice in turn 3's pass, and burns up as turn 3 ends.",
    plays: [
      {
        setup: town(oiled()),
        script: [
          end("{Head}@1"),
          play("Oil"),
          now(events(lit("Head", 1, 2))),
          end(),
          now(car(1, "headbutt"), events(...twice("Head", 1, BUTT), "run:1")),
          end(),
          now(car(1, null), events(burnsUp("Head", 1), returned("Head"), "run:0")),
        ],
      },
    ],
  },
  "alight-foe": {
    says: "fact",
    shows: "A Slag Ladle sets a Headbutt alight as it acts. The next pass activates it twice, and it burns up as that turn ends.",
    plays: [
      {
        setup: fightOf("a2_slag" as FightKey, { LadleA: 1, LadleB: 2 }, [c("Head", "headbutt"), ...spare(14)]),
        script: [end("{Head}@1"), now(events(couples("Head", 1), ...fires("Head", 1, [], BUTT), lit("Head", 1, 1), ...twice("Head", 1, BUTT), "run:1")), end(), now(car(1, null), events(burnsUp("Head", 1), returned("Head"), "run:0"))],
      },
    ],
  },
  "alight-out": {
    says: "yes",
    shows: "Cut Loose takes an alight Headbutt off and its card is in the hand. Laid again, it activates once in the next pass and doesn't burn up.",
    plays: [
      {
        setup: town(oiled([c("Cut", "cut_loose")])),
        script: [
          end("{Head}@1"),
          play("Oil"),
          play("Cut"),
          now(car(1, null), canPlay("Head", true)),
          end("{Head}@1"),
          now(events(couples("Head", 1), ...fires("Head", 1, [], BUTT), ...fires("Head", 1, [], BUTT), "run:1")),
          end(),
          now(events(...fires("Head", 1, [], BUTT), "run:1")),
        ],
      },
    ],
  },
  "alight-lost": {
    says: "no",
    shows: "A Headbutt burns up, is in the hand on the next turn beside the five it draws, and can be played or laid.",
    plays: [
      {
        setup: town(oiled()),
        script: [end("{Head}@1"), play("Oil"), end(), end(), now(car(1, null), canPlay("Head", true), can("{Head}@1", true))],
      },
    ],
  },
  "alight-again": {
    says: "fact",
    shows: "Three Kerosenes on one Headbutt, two on turn 2 and one on turn 3: the second and the third do nothing, it activates twice in the pass, and it burns up as turn 3 ends.",
    plays: [
      {
        setup: town(oiled([c("Oil2", "kerosene")], [c("Oil3", "kerosene"), ...spare(9, 9)])),
        script: [
          end("{Head}@1"),
          play("Oil"),
          play("Oil2"),
          now(events()),
          end(),
          now(events(...twice("Head", 1, BUTT), "run:1")),
          play("Oil3"),
          now(events()),
          end(),
          now(events(burnsUp("Head", 1), returned("Head"), "run:0")),
        ],
      },
    ],
  },
  "alight-drag": {
    says: "no",
    shows: "An alight Headbutt under the Rail Gang's Drag does nothing in the pass, and burns up as the turn ends. In a Highball it activates twice.",
    plays: [
      {
        setup: fightOf("a2_gang", { Gang: 1 }, oiled()),
        script: [end("{Head}@1"), play("Oil"), end(), now(sits(1, "drag"), events("run:0")), end(), now(car(1, null), events(burnsUp("Head", 1), "drag:1", returned("Head"), "run:0"))],
      },
      {
        setup: fightOf("a2_gang", { Gang: 1 }, oiled()),
        script: [end("{Head}@1"), now(sits(1, "drag")), play("Oil"), end(":hb"), now(events(...twice("Head", 1, BUTT), "highball:1", ...twice("Head", 1, BUTT), "run:1"))],
      },
    ],
  },
  "alight-repeat": {
    says: "yes",
    shows: "Kerosene coupled sets the Headbutt ahead of it alight. In the next pass a Flywheel at the back counts one repeat, the Headbutt's second time.",
    plays: [
      {
        setup: town([c("Head", "headbutt"), c("Oil", "kerosene"), c("Fly", "flywheel"), ...spare(12)]),
        script: [
          end("{Head}@1,{Oil}@2,{Fly}@3"),
          now(
            events(
              ...[couples("Head", 1), couples("Oil", 2), couples("Fly", 3), ...fires("Head", 1, [], BUTT), ...fires("Oil", 2, [lit("Head", 1, 2)]), ...fires("Fly", 3)],
              ...[...twice("Head", 1, BUTT), ...fires("Oil", 2), ...fires("Fly", 3, [], FLYWHEEL), "run:3"],
            ),
            seen("repeats", 1),
          ),
        ],
      },
    ],
  },
  "alight-switch": {
    says: "yes",
    shows: `Kerosene lights the back two carriages. As Dead Man's Switch burns up, the Headbutt at the front activates. As Powder Car does, the foe takes its ${POWDER_GOES}.`,
    plays: [
      {
        setup: town([c("Head", "headbutt"), c("Rail", "brace"), c("Switch", "dead_mans_switch"), ...spare(2), c("Oil", "kerosene"), ...spare(9, 3)]),
        script: [end("{Head}@1,{Rail}@2,{Switch}@3"), play("Oil"), end(), end(), now(events(burnsUp("Rail", 2), burnsUp("Switch", 3), ...fires("Head", 1, [], BUTT), returned("Rail"), returned("Switch"), ...fires("Head", 1, [], BUTT), "run:1"))],
      },
      {
        setup: town([c("Powder", "powder_car"), ...spare(4), c("Oil", "kerosene"), ...spare(9, 5)]),
        script: [end("{Powder}@1"), play("Oil"), end(), end(), now(foeHp("One", healthOf("model_one") - POWDER_GOES - t.burnUp))],
      },
    ],
  },
  // ---- cows --------------------------------------------------------------------------------------------------------------
  "cows-each": {
    says: "yes",
    shows: `A Buckshot carriage deals ${BUCKSHOT.n} three times. With ${COWS} cows aboard its line and its hits are ${BUCKSHOT.n + COWS} three times.`,
    plays: [
      {
        setup: town([c("Buck", "buckshot"), ...spare(4), c("Hand", "cowhand", true), ...spare(9, 5)]),
        script: [
          end("{Buck}@1"),
          now(events(couples("Buck", 1), ...fires("Buck", 1, [], BUCKSHOT.n * BUCKSHOT.times), ...fires("Buck", 1, [], BUCKSHOT.n * BUCKSHOT.times), "run:1")),
          play("Hand", "One"),
          now(seen("flatcars.0.cows", COWS), seen("flatcars.0.chip", `Deal ${BUCKSHOT.n + COWS} damage three times.`)),
          end(),
          now(events(...fires("Buck", 1, [], (BUCKSHOT.n + COWS) * BUCKSHOT.times), "run:1")),
        ],
      },
    ],
  },
  "cows-heat": {
    says: "no",
    shows: `With ${COWS} cows aboard, a Coal Shovel still makes ${SHOVEL} Heat, and a Brace gives ${BRACE_CAR + COWS} Block for ${BRACE_CAR}. With Cowpower played, a cow on the Coal Shovel is one more Heat each, that turn.`,
    plays: [
      {
        setup: town([c("Shovel", "coal_shovel"), ...spare(4), c("Power", "cowpower"), ...spare(9, 5)]),
        script: [end("{Shovel}@1"), play("Power"), now(seen("flatcars.0.cows", POWER), events(`cows:${POWER}@0/Shovel`, ...fires("Shovel", 1, [heat("Shovel", 1, SHOVEL + POWER)]))), end(), now(events(...fires("Shovel", 1, [heat("Shovel", 1, SHOVEL)]), "run:1"))],
      },
      {
        setup: town([c("Shovel", "coal_shovel"), ...spare(4), c("Hand", "cowhand", true), ...spare(9, 5)]),
        script: [end("{Shovel}@1"), play("Hand", "One"), end(), now(seen("flatcars.0.cows", COWS), events(...fires("Shovel", 1, [heat("Shovel", 1, SHOVEL)]), "run:1"))],
      },
      {
        setup: town([c("Rail", "brace"), ...spare(4), c("Hand", "cowhand", true), ...spare(9, 5)]),
        script: [end("{Rail}@1"), now(block(BRACE_CAR)), play("Hand", "One"), end(), now(block(BRACE_CAR + COWS))],
      },
    ],
  },
  "cows-lost": {
    says: "fact",
    shows: "A Cowhand carriage with a cow aboard is destroyed. At the front, the cow climbs onto the Headbutt behind. At the back, onto the one ahead. Alone, it waits in the cab, and climbs onto the Headbutt laid next.",
    plays: [
      { setup: committee([c("Hand", "cowhand"), c("Head", "headbutt"), ...spare(8)]), script: [end("{Hand}@1,{Head}@2"), now(car(1, null), seen("flatcars.1.cows", 1))] },
      { setup: fightOf("a1_heelers", { HeelerA: 1, HeelerB: 2 }, [...spare(5), c("Head", "headbutt"), c("Hand", "cowhand"), ...spare(8, 6)]), script: [end(), end("{Head}@1,{Hand}@2"), now(car(2, null), seen("flatcars.0.cows", 1))] },
      {
        setup: committee([c("Hand", "cowhand"), ...spare(4), c("Head", "headbutt"), ...spare(9, 5)]),
        script: [end("{Hand}@1"), now(car(1, null), seen("cab", 1)), end("{Head}@2"), now(events(couples("Head", 2), "cows:1@1/Head", ...fires("Head", 2, [], BUTT + 1), loose("Head", 2), "cab:1", "run:0"))],
      },
    ],
  },
  "cows-hand": {
    says: "no",
    shows: `Two cows ride with a Cowhand carriage. A Headbutt played deals its ${HEADBUTT}.`,
    plays: [
      {
        setup: town([c("Hand", "cowhand"), ...spare(4), c("Card", "headbutt"), ...spare(9, 5)]),
        script: [end("{Hand}@1"), now(seen("flatcars.0.cows", 2), foeHp("One", healthOf("model_one") - 2 * COWHAND_CAR - 1)), play("Card", "One"), now(foeHp("One", healthOf("model_one") - 2 * COWHAND_CAR - 1 - HEADBUTT))],
      },
    ],
  },
  "cows-none": {
    says: "fact",
    shows: `Cowhand played with an empty train: the cows are in the cab. The Headbutt laid that turn has them aboard, and deals ${BUTT + COWS}.`,
    plays: [
      {
        setup: town([c("Hand", "cowhand", true), c("Head", "headbutt"), ...spare(13)]),
        script: [
          play("Hand", "One"),
          now(seen("cab", COWS)),
          end("{Head}@1"),
          now(seen("cab", 0), seen("flatcars.0.cows", COWS), events(couples("Head", 1), `cows:${COWS}@0/Head`, ...fires("Head", 1, [], BUTT + COWS), ...fires("Head", 1, [], BUTT + COWS), "run:1")),
        ],
      },
    ],
  },
  // ---- the turn's end ------------------------------------------------------------------------------------------------------
  "cinder-win": {
    says: "no",
    shows: `At ${ash.burn} health with a Cinder in the hand, a Steam Hammer laid fells the Yard Bull and the fight is won. With a Brace laid instead the Cinder's burn ends the run.`,
    plays: [true, false].map((wins): Play => ({
      setup: fightOf("a1_gate", { Bull: 1 }, [...STRIKE, c("Laid", "steam_hammer"), ...cinders(1), ...spare(6)], { hp: ash.burn }),
      script: [...strikes("Bull"), end(wins ? "{Laid}@1" : "{Spare1}@1"), now(...(wins ? [ended("victory"), hp(ash.burn + eco.healAfterCase.regular)] : [ended("loss")]))],
    })),
  },
  "turn-order": {
    says: "fact",
    shows: "A turn that ends with a Headbutt laid, a Highball, a carriage whose time is up and a Cinder in the hand: the Headbutt couples and activates, the Highball makes its pass, the carriage burns up and the Cinder burns.",
    plays: [
      {
        setup: town(oiled([], [c("Late", "headbutt"), ...cinders(1), ...spare(13, 9)])),
        script: [
          end("{Head}@1"),
          play("Oil"),
          end(),
          end("{Late}@2:hb"),
          now(events(couples("Late", 2), ...fires("Late", 2, [], BUTT), ...twice("Head", 1, BUTT), ...fires("Late", 2, [], BUTT), "highball:2", burnsUp("Head", 1), "burned:1/Ash1", "held:1", returned("Head"), ...fires("Late", 2, [], BUTT), "run:1")),
        ],
      },
    ],
  },
  "later-energy": {
    says: "no",
    shows: `Pressure Valve coupled spends Heat as the turn ends, and again in the pass after. The turn starts with ${eco.energy + 2} energy, one for each, and the two cards it drew.`,
    plays: [
      {
        setup: town([c("Shovel", "coal_shovel"), c("Valve", "pressure_valve"), ...spare(13)]),
        script: [play("Shovel"), end("{Valve}@1"), now(seen("heat", SHOVEL_PLAYED - 2 * VALVE), energy(eco.energy + 2), hand("Spare5", "Spare6", "Spare7", "Spare8", "Spare9", "Spare10", "Spare11"))],
      },
    ],
  },
  "later-whistle": {
    says: "fact",
    shows: `Whistle Stop behind a Mail Car hits for ${WHISTLE} as they couple, for the card kept. In the pass it hits for ${WHISTLE}, for the pass's own card and not the kept one. In a Highball that turn it hits for ${2 * WHISTLE}, the two drawn by then.`,
    plays: [
      {
        setup: town([c("Mail", "mail_car"), c("Whistle", "whistle_stop"), ...spare(18)]),
        script: [
          end("{Mail}@1,{Whistle}@2"),
          now(events(couples("Mail", 1), couples("Whistle", 2), ...fires("Mail", 1), ...fires("Whistle", 2, [], WHISTLE), "later:1", ...fires("Mail", 1), ...fires("Whistle", 2, [], WHISTLE), "run:2")),
          end(":hb"),
          now(events(...fires("Mail", 1), ...fires("Whistle", 2, [], 2 * WHISTLE), "highball:2", "later:1", ...fires("Mail", 1), ...fires("Whistle", 2, [], WHISTLE), "run:2")),
        ],
      },
    ],
  },
  // ---- the sight -----------------------------------------------------------------------------------------------------------
  "aim-end": {
    says: "yes",
    shows: "The Hook Car has the less health, and the sight is moved to the Hangman Express. The card laid, the Highball and the next pass all hit the Express, and the Hook Car takes nothing more.",
    plays: [
      {
        // The hook takes the Brace at the back on turn 1, and the Express gains its Block as turn 2 ends.
        setup: fightOf("a1_hangman", { Engine: 1, Hook: 2 }, [c("Head", "headbutt"), c("Rear", "brace"), ...spare(3), c("Late", "headbutt"), ...spare(9, 4)]),
        script: [
          end("{Head}@1,{Rear}@2"),
          now(foeHp("Engine", HANGMAN), foeHp("Hook", healthOf("hook_car") - 2 * BUTT)),
          aim(1),
          end("{Late}@2:hb"),
          now(
            foeHp("Engine", HANGMAN - 3 * BUTT),
            enemyBlock("Engine", FOES.hangman.cycle[1]!.does.flatMap((d) => ("block" in d ? [d.block] : []))[0]! - 2 * BUTT),
            foeHp("Hook", healthOf("hook_car") - 2 * BUTT),
          ),
        ],
      },
    ],
  },
  "aim-falls": {
    says: "fact",
    shows: "Three Heelers. The one the sight is on is felled, and the next hit is the third's, who has less health than the second.",
    run: () => {
      const g = withRoom("a1_heelers", "heeler", "heeler", "heeler");
      const full = healthOf("heeler");
      playedIn(g, {
        // A Cinder at the back for the Heeler that goes for it on turn 2.
        setup: fightOf("a1_heelers", { A: 1, B: 2, C: 3 }, [c("Head", "headbutt"), ...cinders(1), ...spare(3), c("Steam", "blowdown"), c("Card", "headbutt"), ...STRIKE, ...cinders(1, 2), ...spare(5, 4)]),
        script: [end("{Head}@1,{Ash1}@2"), aim(1), play("Steam"), play("Card", "C"), ...strikes("A"), now(foesAre("B", "C")), end("{Ash2}@3"), now(foeHp("B", full), foeHp("C", full - HEADBUTT - BUTT))],
      });
    },
  },
  "way-sight": {
    says: "fact",
    shows: "With a model standing the sight can be set on the model and not on the Company Town. A Headbutt played at the Town hits it, and a Kitchen Car carriage hits what the sight is on. The model felled, the sight can be set on the Town.",
    plays: [
      {
        setup: models([c("Cook", "kitchen_car"), ...spare(4), c("Card", "headbutt"), ...STRIKE, ...spare(7, 5)]),
        script: [
          now(canAim(1, true)),
          end("{Cook}@1,{Spare1}@2"),
          now(canAim(1, false), canAim(2, true)),
          play("Card", "Town"),
          now(foeHp("Town", townAfter(1) - HEADBUTT)),
          ...strikes("Model1"),
          now(foesAre("Town"), canAim(1, true)),
        ],
      },
    ],
  },
  "way-all": {
    says: "yes",
    shows: `With a model in the Company Town's way, a Scalding Jet carriage hits both for ${JET}, and Powder Car played hits both for ${POWDER}.`,
    plays: [
      {
        setup: models([c("Shovel", "coal_shovel"), c("Jet", "scalding_jet"), ...spare(4), c("Powder", "powder_car"), ...spare(9, 5)]),
        script: [
          play("Shovel"),
          end("{Jet}@1,{Spare1}@2"),
          now(foeHp("Town", townAfter(1) - 2 * JET), foeHp("Model1", FIRST_MODEL - JET)),
          play("Powder"),
          now(foeHp("Town", townAfter(1) - 2 * JET - POWDER), foeHp("Model1", FIRST_MODEL - JET - POWDER)),
        ],
      },
    ],
  },
  // ---- Flagged ---------------------------------------------------------------------------------------------------------------
  "flag-long": {
    says: "fact",
    shows: "Semaphore on turn 1. Half again as much is done by what is laid that turn, by turn 2's pass, by a card on turn 2 and by a carriage as turn 2 ends, and not by turn 3's pass or a card on turn 3.",
    plays: [
      {
        setup: drovers([c("Sem", "semaphore"), c("Head", "headbutt"), ...spare(3), c("Card2", "headbutt"), c("Late", "headbutt"), ...spare(3, 4), c("Card3", "headbutt"), ...spare(9, 7)]),
        script: [
          play("Sem", "Drovers"),
          end("{Head}@1"),
          now(foeHp("Drovers", DROVERS - 2 * flags(BUTT))),
          play("Card2", "Drovers"),
          now(foeHp("Drovers", DROVERS - 2 * flags(BUTT) - flags(HEADBUTT))),
          // Their Drag holds the back carriage in turn 3's pass, so one Headbutt activates in it.
          end("{Late}@2"),
          now(foeHp("Drovers", DROVERS - 3 * flags(BUTT) - flags(HEADBUTT) - BUTT)),
          play("Card3", "Drovers"),
          now(foeHp("Drovers", DROVERS - 3 * flags(BUTT) - flags(HEADBUTT) - BUTT - HEADBUTT)),
        ],
      },
    ],
  },
  "flag-train": {
    says: "yes",
    shows: `On Flagged Drovers a Headbutt played does ${flags(HEADBUTT)} for ${HEADBUTT}, and a Steam Hammer carriage ${flags(HAMMER)} for ${HAMMER}.`,
    plays: [
      {
        setup: drovers([c("Sem", "semaphore"), c("Box", "hot_box"), c("Hammer", "steam_hammer"), c("Card", "headbutt"), ...spare(6)]),
        script: [
          play("Sem", "Drovers"),
          play("Card", "Drovers"),
          now(foeHp("Drovers", DROVERS - flags(HEADBUTT))),
          play("Box"),
          end("{Hammer}@1"),
          after(foeHp("Drovers", DROVERS - flags(HEADBUTT) - flags(HAMMER))),
        ],
      },
    ],
  },
  "flag-twice": {
    says: "fact",
    shows: `Two Semaphores on turn 1: Flagged for 4 turns. A Headbutt does ${flags(HEADBUTT)} that turn and ${flags(HEADBUTT)} on turn 4.`,
    plays: [
      {
        setup: drovers([c("Sem1", "semaphore"), c("Sem2", "semaphore"), c("Card1", "headbutt"), ...spare(2), ...spare(10, 3), c("Card4", "headbutt"), ...spare(4, 13)], { hp: 160 }),
        script: [
          play("Sem1", "Drovers"),
          play("Sem2", "Drovers"),
          now(flagged("Drovers", 4)),
          play("Card1", "Drovers"),
          now(foeHp("Drovers", DROVERS - flags(HEADBUTT))),
          end(),
          end(),
          end(),
          now(flagged("Drovers", 1)),
          play("Card4", "Drovers"),
          now(foeHp("Drovers", DROVERS - 2 * flags(HEADBUTT))),
        ],
      },
    ],
  },
  // ---- the cards -------------------------------------------------------------------------------------------------------------
  "trip-first": {
    says: "no",
    shows: "Three cards played with a Trip Hammer coupled: it activates after the first and not after the others. The better one activates after the first two.",
    plays: [1, 2].map((first): Play => ({
      setup: town([c("Trip", "trip_hammer", first === 2), ...spare(14)]),
      script: [end("{Trip}@1"), ...[1, 2, 3].flatMap((nth): Step[] => [play(`Spare${nth + 4}`), now(events(...(nth <= first ? fires("Trip", 1, [], TRIP) : [])))])],
    })),
  },
  "kitchen-self": {
    says: "yes",
    shows: `Kitchen Car played first deals ${KITCHEN}, and played third ${3 * KITCHEN}.`,
    plays: [0, 2].map((before): Play => ({
      setup: town([c("Cook", "kitchen_car"), ...spare(9)]),
      script: [...Array.from({ length: before }, (_, i) => play(`Spare${i + 1}`)), play("Cook", "One"), now(foeHp("One", healthOf("model_one") - (before + 1) * KITCHEN))],
    })),
  },
  "done-short": {
    says: "fact",
    shows: `Well Done coupled with no Heat generates ${DONE_HEAT} as it couples and ${DONE_HEAT} in the pass, and the Heat stays. With ${SHOVEL_BETTER} more it is over its ${DONE}, spends all of it and hits.`,
    plays: [
      {
        setup: town([c("Done", "well_done"), ...spare(4), c("Shovel", "coal_shovel", true), ...spare(9, 5)]),
        script: [
          end("{Done}@1"),
          now(seen("heat", 2 * DONE_HEAT), foeHp("One", healthOf("model_one"))),
          play("Shovel"),
          end(),
          now(seen("heat", 0), foeHp("One", healthOf("model_one") - DONE_EACH * (3 * DONE_HEAT + SHOVEL_BETTER))),
        ],
      },
    ],
  },
  "powder-off": {
    says: "yes",
    shows: `Cut Loose takes a Powder Car off the train: every foe takes its ${POWDER_GOES}.`,
    plays: [
      {
        setup: committee([c("Head", "headbutt"), c("Powder", "powder_car"), ...spare(3), c("Cut", "cut_loose"), ...spare(9, 4)]),
        script: [end("{Head}@1,{Powder}@2"), now(foeHp("ManA", healthOf("committee_man") - BUTT), foeHp("ManB", healthOf("chair"))), play("Cut"), now(foeHp("ManA", healthOf("committee_man") - BUTT - POWDER_GOES), foeHp("ManB", healthOf("chair") - POWDER_GOES))],
      },
    ],
  },
  "kerosene-which": {
    says: "fact",
    shows: "Kerosene on carriage 3 sets the Headbutt on 2 alight as it couples. That one burns up as the next turn ends, and Kerosene sets the one laid on 1 alight in the pass after. On carriage 1, with a Headbutt behind it, it sets nothing alight.",
    plays: [
      {
        setup: town([c("Head", "headbutt"), c("Oil", "kerosene"), ...spare(3), c("Late", "headbutt"), ...spare(9, 4)]),
        script: [
          end("{Head}@2,{Oil}@3"),
          now(seen("flatcars.1.alight", 1)),
          end("{Late}@1"),
          now(events(couples("Late", 1), ...fires("Late", 1, [], BUTT), burnsUp("Head", 2), returned("Head"), ...fires("Late", 1, [], BUTT), ...fires("Oil", 3, [lit("Late", 1, 2)]), "run:2")),
        ],
      },
      { setup: town([c("Oil", "kerosene"), c("Head", "headbutt"), ...spare(8)]), script: [end("{Oil}@1,{Head}@2"), now(events(couples("Oil", 1), couples("Head", 2), ...fires("Oil", 1), ...fires("Head", 2, [], BUTT), ...fires("Oil", 1), ...fires("Head", 2, [], BUTT), "run:2"))] },
    ],
  },
  "tipping-keeps": {
    says: "no",
    shows: `With ${COW} Block, Cow Tipping hits for ${COW} and the Block stays. Steer Into It hits for ${COW * STEERS} and the Block is gone.`,
    plays: [
      { setup: drovers([c("Cow", "cowcatcher"), c("Tip", "cow_tipping"), ...spare(8)]), script: [play("Cow"), play("Tip", "Drovers"), now(block(COW), foeHp("Drovers", DROVERS - COW))] },
      { setup: drovers([c("Cow", "cowcatcher"), c("Steer", "ram"), ...spare(8)]), script: [play("Cow"), play("Steer", "Drovers"), now(block(0), foeHp("Drovers", DROVERS - COW * STEERS))] },
    ],
  },
  "catcher-when": {
    says: "fact",
    shows: `Cowcatcher coupled, and the Turntable's ${blow("turntable", 1)}: ${2 * COW_BETTER + COW_CAR} Block stops all of it and a cow climbs aboard, ${COW_BETTER + COW_CAR} lets some through and none does. Of the Committee's two hits, the ${MAN_FRONT} on the carriage is stopped and the ${MAN_YOU} on you isn't: one cow.`,
    plays: [
      ...[2, 1].map((big): Play => ({
        setup: fightOf("a2_table", { Turntable: 1 }, [c("Catch", "cowcatcher"), c("Big1", "cowcatcher", true), c("Big2", "cowcatcher", true), ...spare(7)]),
        script: [play("Big1"), ...(big === 2 ? [play("Big2")] : []), end("{Catch}@1"), now(hp(HP - Math.max(0, blow("turntable", 1) - big * COW_BETTER - COW_CAR)), seen("flatcars.0.cows", big - 1))],
      })),
      {
        setup: committee([c("Catch", "cowcatcher"), c("Small", "cowcatcher"), ...spare(8)]),
        script: [play("Small"), end("{Catch}@1"), now(hp(HP - (MAN_YOU - (COW + COW_CAR - MAN_FRONT))), seen("flatcars.0.cows", 1))],
      },
    ],
  },
  "blanket-held": {
    says: "yes",
    shows: `Ash Blanket laid with two Cinders in the hand: they burn for ${2 * ash.burn} health and give ${2 * BLANKET} Block beside the ${BLANKET_CAR} it gives as it couples, which meets the Drovers' hit. On the next turn Clinker's Rake burns one, for ${BLANKET} more.`,
    plays: [
      {
        setup: drovers([c("Blanket", "ash_blanket"), ...cinders(2), ...spare(2), c("Rake", "clinkers_rake"), ...cinders(1, 3), ...spare(8, 3)]),
        script: [end("{Blanket}@1"), now(hp(HP - 2 * ash.burn - (blow("drover", 1) - BLANKET_CAR - 2 * BLANKET)), block(BLANKET_CAR)), play("Rake", "Drovers"), now(block(BLANKET_CAR + BLANKET))],
      },
    ],
  },
};
