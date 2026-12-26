// The proofs of the answers on the pages of what the train meets (wiki/questions.ts): Cinders and the ash, the turn,
// Block and a hit on a carriage, the foes and what they do, and the run's stops (test/helpers/proof.ts says how one is
// written, and moves.ts holds what these share).
//
// The fights, by what they leave alone: the Company Town touches nothing on its first turn and builds a model, whose
// Stamp lands on the second; the Drovers hit Daisy alone until their third move, a hit on the front carriage; the first
// Committee Man hits the front carriage and the second hits Daisy, then the other way about; the second Heeler hits
// Daisy on turn 1 and the first the back carriage on turn 2, each alone, and from turn 3 one does each; the Coyotes climb
// aboard and touch no carriage they don't stand on.

import { expect } from "vitest";
import type { CardUid, Difficulty, ExampleSetup, GameState, Json, StopKind } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, UNKNOWN_STOP, buildExampleState, cloneState, createLog, deckCards, encSim, initialRun, legalAction, legalActions, makeMap, movesToCome, newRun, observe, seed, standOnStop, step } from "../../../../packages/core/src/index.ts";
import { BOTTLES } from "../../content/bottles.ts";
import { ROOMS } from "../../content/fights.ts";
import { FITTINGS } from "../../content/fittings.ts";
import { FOES, HARD, PRESS, RATTLED, STRENGTH, startOf } from "../../content/foes.ts";
import { game } from "../../content/index.ts";
import type { CardKey, FightKey } from "../../content/keys.ts";
import { BERTH, CINDER, FIGHTS, FIGHT_KEYS, FOE_KEYS, foe } from "../../content/keys.ts";
import { foeOrder } from "../../../../packages/wiki/src/behaviour.ts";
import { ashTuning } from "../../mechanics/ash/tuning.ts";
import { KINDS } from "../../mechanics/train/cards.ts";
import { changesAt } from "../../mechanics/train/foe-words/bets.ts";
import { traitsOf } from "../../mechanics/train/foe-words/table.ts";
import { trainTuning } from "../../mechanics/train/tuning.ts";
import type { TrainRun } from "../../mechanics/types.ts";
import type { TrainView } from "../../mechanics/train/view.ts";
import { QUESTIONS } from "../../wiki/questions.ts";
import { TRAIN } from "../../mechanics/types.ts";
import { dropCinders } from "../../mechanics/ash/cinders.ts";
import { beatBoss, fightTrain, firstFight, take, toNextAct, winFight } from "../helpers/chart-walk.ts";
import { couplesItself } from "../helpers/own-cards.ts";
import type { Play, Proofs } from "../helpers/proof.ts";
import { DROVE, ONE, actOf, c, can, canLayNow, car, couples, end, events, fightOf, fires, forecast, healthOf, heat, layNow, many, now, play, seen, townAfter } from "../helpers/proof.ts";
import { TRAIT_SIGNS } from "../../client/foe-signs.ts";
import type { Sign } from "../helpers/signs.ts";
import { closedAndOpened, signsOf } from "../helpers/signs.ts";
import { edit, trainIn } from "../helpers/train-fixture.ts";
import {
  BLAST, HP, KILLER, STRIKE, after, aim, ashEvents, block, blow, boarded, bolted, canPlay, cinders, cindersAre, climbs, deadOn, ended, enemyBlock, energy, flagged, foeHp, foesAre, hand, hp, inDeck, kill, loose, pile,
  lyingAre, sits, spare, strength, strikes, turn,
} from "./moves.ts";

const t = trainTuning(game);
const ash = ashTuning(game);
const eco = game.content.economy;

// ---- the pack's numbers ------------------------------------------------------------------------------------------------

/** The model's first hit, on the turn after the Town builds it. */
const STAMP = blow("town_model", 1);
const CLUB = [blow("model_one", 1), blow("model_one", 2)] as const;
/** The committee's first hits: the Committee Man's on the front carriage, and the Chair's on Daisy. */
const [MAN_FRONT, MAN_YOU] = [blow("committee_man", 1), blow("chair", 1)];
/** The two Heelers' first hits: the second's at Daisy on turn 1, and the first's at the back carriage on turn 2. */
const [SNAP, NIP] = [blow("heeler", 1, 1), blow("heeler", 2)];
const BUTT = actOf("headbutt", "coupled", "hit").n;
const SHOVEL = actOf("coal_shovel", "coupled", "heat").n;
const HEADBUTT = actOf("headbutt", "played", "hit").n;
const HEADBUTT_BETTER = actOf("headbutt", "played", "hit", 1).n;
const BRACE = actOf("brace", "played", "block").n;
const BRACE_CAR = actOf("brace", "coupled", "block").n;
const COW = actOf("cowcatcher", "played", "block").n;
const COW_BETTER = actOf("cowcatcher", "played", "block", 1).n;
/** A coupled Ash Blanket's Block each time it activates, and for each Cinder that burns. */
const BLANKET_CAR = actOf("ash_blanket", "coupled", "block").n;
const BLANKET = KINDS.ash_blanket.coupled[0].flatMap((a) => (a.do === "on" ? a.then : [])).flatMap((a) => (a.do === "block" ? [a.n] : []))[0]!;
/** What a Cinder deals with the Gloves, and what a coupled Slingshot adds. */
const GLOVED = FITTINGS.asbestos_gloves.rules[1].n;
const SLUNG = (actOf("slingshot", "coupled", "while") as { readonly n: number }).n;
/** A Switchback's Block. */
const SWITCHBACK = actOf("switchback", "played", "block").n;
const SHOVEL_BETTER = actOf("coal_shovel", "played", "heat", 1).n;
const TRIPLE = actOf("runaway_boiler", "played", "multiply", 1).by;
const COW_CAR = actOf("cowcatcher", "coupled", "block").n;
const BLOWS = actOf("blowdown", "played", "throw").n;
const HOPPER = actOf("ash_hopper", "coupled", "hit").n;
const HOPPER_PLAYED = actOf("ash_hopper", "played", "hit").n;
const HAMMER = actOf("steam_hammer", "coupled", "hit", 1).n;
const RAKE = actOf("clinkers_rake", "played", "hit").n;
const CUT_ENERGY = actOf("cut_loose", "played", "energy").n;
const RIVET = actOf("rivet_gun", "coupled", "hit").n;
const POWDER = actOf("powder_car", "played", "hit").n;
/** What Swing Coupling deals for each card coupled. */
const SWING = FITTINGS.swing_coupling.rules[0].then[0].n;
/** What a Runaway Boiler costs with this much Heat left. */
const boils = (heat: number): number => Math.floor(heat / t.boilerEvery);
/** The Block the Hangman Express gains with its second move. */
const STOKED = FOES.hangman.cycle[1]!.does.flatMap((d) => ("block" in d ? [d.block] : []))[0]!;
/** The Town's first model as it builds it, and what it lands with two standing. */
const FIRST_MODEL = FOES.company_town.data.town!.hp;
const SHELL = FOES.company_town.data.town!.shell;
const HOUSE = FOES.company_town.data.throws!.hp;
/** How much harder its second model hits than its first. */
const HARDER = FOES.company_town.data.town!.harder ?? 0;
/** Three Braces of the hand played, the first `Spare` and the two after it. */
const guard = (first: number) => [0, 1, 2].map((i) => play(`Spare${first + i}`));
/** Your health as turn 3 starts in the Town's fight, with no train and three Braces played on each turn before. */
const BY_TURN_3 = HP - (2 * SHELL - 3 * BRACE) - (2 * SHELL + STAMP - 3 * BRACE);

// ---- the setups and the checks -----------------------------------------------------------------------------------------

/** The Berth on carriage 1 holding the deck's card `uid` (its place in the deck, from 1), the deck dealt in `order` where that is stated. */
const berthOn = (uid: number, order?: readonly string[]): Partial<ExampleSetup> => ({
  ...bolted(BERTH),
  mech: { [TRAIN]: { flatcars: t.startFlatcars, backCar: "home", berths: { berth_1: uid }, byFive: true } satisfies TrainRun as unknown as Json },
  ...(order === undefined ? {} : { shuffles: [order] }),
});

/** The Drovers' intent, hidden in the smoke. */
const hidden = { check: "intent", actor: "Drovers", is: "none" } as const;
/** A foe's first `turns` moves as its page gives them (`foeOrder`): "It opens with A. After that its moves go in order: B, then C, then round again.", and where one of two starts further on, a sentence more. */
function orderOf(line: string, turns: number): string[] {
  const names = (x: string | undefined): string[] => (x === undefined ? [] : x.split(", then "));
  const opener = names(/^It opens with (.+?)\. After that /.exec(line)?.[1]);
  const round = names(/moves go in order: (.+?), then round again\.(?: |$)/.exec(line)?.[1] ?? /does the same every turn: (.+?)\.(?: |$)/.exec(line)?.[1]);
  return Array.from({ length: turns }, (_, i) => opener[i] ?? round[(i - opener.length) % round.length]!);
}

/** Seven turns of a fight: every foe's moves come in the order its page gives (behaviour.ts `foeOrder`), one of two starting where it starts (content/foes.ts `startOf`), and in the order a pointer on it shows as the fight starts (core's `movesToCome`). */
function keepsItsOrder(room: FightKey): void {
  const kinds = ROOMS[room];
  let s = buildExampleState(game, fightOf(room, Object.fromEntries(kinds.map((k, i) => [`${k}${i}`, i + 1])), spare(15)));
  s = { ...s, run: { ...s.run, hp: 999, maxHp: 999 } };
  const seen = kinds.map((): string[] => []);
  // One that makes two moves a turn (`twice`) has the first of them on show as the turn starts.
  const movesOf = (k: (typeof kinds)[number]): number => (FOES[k].data.twice === true ? 2 : 1);
  const es = encSim({ game, state: s, log: createLog(false) });
  const coming = movesToCome(es, (uid) => ({ skip: movesOf(kinds[es.enc.enemies.findIndex((e) => e.uid === uid)]!) - 1 }));
  const shown = kinds.map((k, i): readonly string[] => {
    const { once, round } = coming.get(es.enc.enemies[i]!.uid)!;
    return [...once, ...Array.from({ length: 14 }, () => round).flat()].map((m) => m.name).filter((_, n) => n % movesOf(k) === 0).slice(0, 6);
  });
  for (let turn = 0; turn < 7; turn++) {
    const { screen } = observe(game, s);
    if (screen.view !== "encounter") throw new Error(`${room} ended on turn ${turn}`);
    screen.enemies.slice(0, kinds.length).forEach((e, i) => seen[i]!.push(e.intent!.name));
    s = take(s, "endTurn:").state;
  }
  kinds.forEach((k, i) => {
    const from = startOf(k, kinds.slice(0, i).filter((x) => x === k).length);
    const moves = movesOf(k);
    const order = orderOf(foeOrder(game, game.content.enemies[foe(k)]!), 7 * moves + from).slice(from);
    expect(order.filter((_, n) => n % moves === 0), `${room}: ${k}`).toEqual(seen[i]);
    expect(shown[i], `${room}: ${k}, pointed at`).toEqual(seen[i]!.slice(1));
  });
}

const HEELERS = { HeelerA: 1, HeelerB: 2 };
const COMMITTEE = { ManA: 1, ManB: 2 };
const RUSTLERS = { Rustler: 1, Second: 2 };
const COYOTES = { CoyoteA: 1, CoyoteB: 2 };
const VULTURES = { VultureA: 1, VultureB: 2, VultureC: 3 };
const RIDERS = { RiderA: 1, RiderB: 2, Herd: 3 };
const HOUNDS = { HoundA: 1, HoundB: 2, HoundC: 3 };
const HANGMAN = { Engine: 1, Hook: 2 };
const FURNACE = { Furnace: 1 };
/** The Strength each move of Old Bessemer's gives it, with less than `PRESS` there yet, and the Cinders it puts in the discard pile on its first turn. */
const GAINS = FOES.bessemer.cycle[0]!.grow!;
const QUEEN = { Queen: 1 };
/** What the Riverboat Queen bets first, and how much higher she starts after a bet that is not met. */
const { first: BET, step: QUEENS_STEP } = FOES.riverboat_queen.data.bets!;
/** Her health, her bet, what it is on and how much of that there is. */
const hers = (s: GameState) => {
  const { screen } = observe(game, s);
  if (screen.view !== "encounter") throw new Error("her fight is over");
  const { on, n, count } = (screen.mech![TRAIN] as unknown as TrainView).bets[0]!;
  return { hp: screen.enemies[0]!.hp, on, bet: n, count };
};
/** Her fight with this much health taken off her, as damage does, in each turn that ends. */
const river = (...dealt: readonly number[]): GameState => dealt.reduce((s, n) => take(edit(s, (es) => void (es.enc.enemies[0]!.hp -= n), game), "endTurn:").state, buildExampleState(game, fightOf("a1_queen", QUEEN, spare(30))));
/** Doctor Sulfur's fight on its `turn`th turn, nothing drunk before; the bottles in her hand; the first so many of them drunk; and the Strength he has. */
const showAt = (turn: number): GameState => Array.from({ length: turn - 1 }).reduce<GameState>((s) => { const next = take({ ...s, run: { ...s.run, hp: 999, maxHp: 999 } }, "endTurn:").state; return { ...next, run: { ...next.run, hp: HP } }; }, buildExampleState(game, fightOf("a1_show", { Doctor: 1 }, spare(30))));
const handOf = (s: GameState): readonly CardUid[] => (s.screen.screen === "encounter" ? s.screen.enc.piles.hand.map((h) => h.uid) : []);
const bottlesIn = (s: GameState): readonly CardUid[] => handOf(s).filter((uid) => String(s.run.deck[uid]?.card) in BOTTLES);
const drinks = (s: GameState, n: number): GameState => bottlesIn(s).slice(0, n).reduce((x, uid) => take(x, `play:${uid}`).state, s);
const energyOf = (s: GameState): number => (s.screen.screen === "encounter" ? s.screen.enc.player.energy : 0);
const strengthOf = (s: GameState): number => (s.screen.screen === "encounter" ? (s.screen.enc.enemies[0]!.statuses.grit ?? 0) : 0);
const LUMPS = FOES.bessemer.cycle[0]!.does.flatMap((d) => ("train" in d && d.train === "ash" ? [d.n ?? 0] : []))[0]!;
const WORKS = { Works: 1 };
/** What the Copy Works hits for as it casts, and what its copies' own hit begins at. */
const [CASTS, COPIES] = [blow("copy_works", 1), FOES.copy_works.cycle[1]!.does.flatMap((d) => ("train" in d ? [d.n ?? 0] : []))[0]!];
/** Slag Shot as a carriage: the damage it deals each time it activates. */
const SLAG = actOf("slag_shot", "coupled", "hit").n;
const TABLE = { Devil: 1 };
/** What the Devil's dinner hits for each place beside him, and the places there are as the fight starts. */
const [DINNER, PLACES] = [FOES.devil_table.cycle[0]!.does.flatMap((d) => ("train" in d ? [d.n ?? 0] : []))[0]!, FOES.devil_table.data.beside!.n];
/** Headbutt as a carriage: the damage it deals each time it activates. */
const BUTTS = actOf("headbutt", "coupled", "hit").n;
const NIGHT = { Devil: 1 };
/** The Devil's fight in the moon, with those cards in the first hand and Braces after them, and health enough to be hit for turns. */
const underMoon = (...hand: Parameters<typeof fightOf>[2]): ExampleSetup => fightOf("a3_devil_moon", NIGHT, [...hand, ...spare(30 - hand.length)], { hp: 900 });
const MOONS = healthOf("devil_moon");
/** What his first bite is with no card kept, and what each one adds. */
const [BITE, KEPT] = [blow("devil_moon", 1), FOES.devil_moon.data.moon!.kept];
const INSPECTOR = { Inspector: 1 };
const BULL = { Bull: 1 };
const GANG = { Gang: 1 };
const MODELS = { Town: 1, Model1: 2, Model2: 3 };
/** The same with one model built when the Town throws its house. */
const THROWN = { Town: 1, Model1: 2, House: 3 };

/** A Headbutt and a Brace to couple, and what fells the Hook Car in this turn's hand, with a Cinder in turn 3's. */
const hangmanWith = (turn: 2 | 4 = 2): ExampleSetup => {
  const later = [...spare(2, 4), ...cinders(1), ...spare(4, 6)];
  return fightOf("a1_hangman", HANGMAN, [c("Head", "headbutt"), c("Rear", "brace"), ...spare(3), ...(turn === 2 ? [...BLAST, ...later] : [...spare(3, 10), ...later, ...BLAST]), ...spare(7, 13)]);
};

/** A Headbutt for the hook on turn 1, and what fells the Hangman Express on turn 2. */
const hookedThenWon = fightOf("a1_hangman", HANGMAN, [c("Rear", "headbutt"), ...spare(4), ...KILLER, ...spare(5, 5)]);

// ---- the run between fights --------------------------------------------------------------------------------------------

/** A fight just won on this difficulty with this health and scrip, the starter deck and what `more` adds: the run after it. */
function afterFight(health: number, more: Partial<ExampleSetup> = {}, difficulty: Difficulty = "regular"): GameState {
  const deck = [...many("Head", "headbutt", 5), ...spare(5)];
  return winFight(buildExampleState(game, fightOf("a1_gate", BULL, deck, { hp: health, difficulty, ...more }))).state;
}
/** The run standing on the first stop of a kind on its act's map, as travel enters it. */
function stopAt(s: GameState, kind: StopKind): GameState {
  const state = cloneState(s);
  standOnStop({ game, state, log: createLog(false) }, kind);
  return state;
}
const legal = (s: GameState, key: string): boolean => legalAction(game, s, key as never) !== null;
const cardsOf = (s: GameState, key: string): CardUid[] => deckCards(s.run).filter((x) => x.card === key).map((x) => x.uid);
const lyingIn = (s: GameState): number => (s.screen.screen === "encounter" ? s.screen.enc.piles.discard.filter((uid) => cardsOf(s, CINDER).includes(uid)).length : 0);

export const PROOFS: Proofs = {
  // ---- Cinders and the ash ----------------------------------------------------------------------------------------------
  "cinder-rid": {
    says: "fact",
    shows: `With two Cinders in hand: Ash Hopper and Spark Shower burn both, Clinker's Rake one; both played with ${2 * ash.costs} energy cost no health; held, each costs ${ash.burn}. Each way they are gone.`,
    plays: [
      ...(
        [
          ["ash_hopper", "Drovers", 0],
          ["spark_shower", null, 0],
          ["clinkers_rake", "Drovers", 1],
        ] as const
      ).map(
        ([key, target, left]): Play => ({
          setup: fightOf("a3_drovers", DROVE, [c("Burner", key), ...cinders(2), ...spare(7)]),
          script: [now(cindersAre(2)), play("Burner", target), now(cindersAre(left), hp(HP)), end(), now(hp(HP - blow("drover", 1) - left * ash.burn), cindersAre(0))],
        }),
      ),
      {
        setup: fightOf("a3_drovers", DROVE, [...cinders(2), ...spare(8)]),
        script: [play("Spare1"), now(energy(2 * ash.costs)), play("Ash1"), play("Ash2"), now(energy(0), cindersAre(0), pile("discard", "Spare1")), end(), now(hp(HP - (blow("drover", 1) - BRACE)))],
      },
      {
        setup: fightOf("a3_drovers", DROVE, [...cinders(2), ...spare(8)]),
        script: [end(), now(ashEvents("burned:2/Ash2"), hp(HP - blow("drover", 1) - 2 * ash.burn), cindersAre(0))],
      },
    ],
  },
  "cinder-block": {
    says: "no",
    shows: `Model One hits for ${CLUB[0]}, and ${2 * BRACE} Block takes all of it. A Cinder held behind that Block still costs ${ash.burn} health.`,
    plays: [
      {
        setup: fightOf("a2_model", ONE, [...cinders(1), ...spare(9)]),
        script: [play("Spare1"), play("Spare2"), end(), after(hp(HP - ash.burn), block(2 * BRACE - CLUB[0]))],
      },
    ],
  },
  "cinder-laid": {
    says: "no",
    shows: "Of two Cinders, the one laid costs nothing, that turn or the next, and the one held burns. One laid at the front is destroyed by a Committee Man, is drawn again and burns.",
    plays: [
      {
        setup: fightOf("a2_model", ONE, [...cinders(2), ...spare(13)]),
        script: [
          end("{Ash1}@1"),
          now(ashEvents("burned:1/Ash2"), hp(HP - ash.burn - CLUB[0]), deadOn(1)),
          end(),
          now(ashEvents(), hp(HP - ash.burn - CLUB[0] - CLUB[1]), deadOn(1)),
        ],
      },
      {
        // Five cards, so turn 2 draws the discard pile whole, the Cinder with it.
        setup: fightOf("a2_committee", COMMITTEE, [...cinders(1), ...spare(4)]),
        script: [
          end("{Ash1}@1"),
          after(hp(HP - MAN_YOU), pile("discard", "Spare1", "Spare2", "Spare3", "Spare4", "Ash1")),
          now(hp(HP - MAN_YOU), cindersAre(1)),
          end(),
          now(ashEvents("burned:1/Ash1"), hp(HP - MAN_YOU - blow("committee_man", 2) - blow("chair", 2) - ash.burn)),
        ],
      },
    ],
  },
  "cinder-draw": {
    says: "yes",
    shows: "Two carriages activate in a Highball. Its two Cinders are in the discard pile and turn 3 draws the five cards it draws with no Highball. Where turn 3's draw shuffles, a Cinder drawn is one of its five.",
    plays: [
      {
        setup: fightOf("a2_model", ONE, [c("Head1", "headbutt"), c("Head2", "headbutt"), ...spare(13)]),
        script: [
          end("{Head1}@1,{Head2}@2"),
          now(pile("draw", "Spare9", "Spare10", "Spare11", "Spare12", "Spare13")),
          end(":hb"),
          now(ashEvents("dropped:2"), lyingAre(2), cindersAre(0), pile("draw"), hand("Spare9", "Spare10", "Spare11", "Spare12", "Spare13")),
        ],
      },
      {
        setup: fightOf("a2_model", ONE, [c("Head1", "headbutt"), c("Head2", "headbutt"), ...spare(13)]),
        script: [end("{Head1}@1,{Head2}@2"), end(), now(cindersAre(0), pile("draw"), hand("Spare9", "Spare10", "Spare11", "Spare12", "Spare13"))],
      },
      {
        setup: { ...fightOf("a2_model", ONE, [c("Head1", "headbutt"), c("Head2", "headbutt"), ...spare(8)]), shuffles: [["Head1", "Head2", ...spare(8).map((d) => d.label)], ["#11", ...spare(8).map((d) => d.label), "#12"]] },
        script: [end("{Head1}@1,{Head2}@2"), end(":hb"), now(ashEvents("dropped:2"), lyingAre(0), cindersAre(1), hand("#11", "Spare1", "Spare2", "Spare3", "Spare4"))],
      },
    ],
  },
  "cinder-back": {
    says: "fact",
    shows: "A Highball's Cinder stays in the discard pile while the draw pile lasts, turn after turn, burns nobody there, and is shuffled in with it.",
    plays: [
      {
        setup: fightOf("a2_model", ONE, [c("Head", "headbutt"), ...spare(19)]),
        script: [end("{Head}@1:hb"), now(ashEvents("dropped:1"), lyingAre(1), hp(HP - CLUB[0])), end(), now(ashEvents(), lyingAre(1), hp(HP - CLUB[0] - CLUB[1])), end(), now(ashEvents(), lyingAre(1)), end(), now(lyingAre(0))],
      },
    ],
  },
  "cinder-play": {
    says: "fact",
    shows: `Played, a Cinder takes nothing of Model One. With the Gloves it takes ${GLOVED}, with a Slingshot coupled ${SLUNG}, and with both the two together.`,
    plays: [
      { setup: fightOf("a2_model", ONE, [...cinders(1), ...spare(9)]), script: [play("Ash1"), now(energy(eco.energy - ash.costs), cindersAre(0), foeHp("One", healthOf("model_one")))] },
      { setup: fightOf("a2_model", ONE, [...cinders(1), ...spare(9)], bolted("asbestos_gloves")), script: [play("Ash1", "One"), now(energy(eco.energy - ash.costs), foeHp("One", healthOf("model_one") - GLOVED))] },
      ...([[[], SLUNG], [["asbestos_gloves"], SLUNG + GLOVED]] as const).map(([with_, deals]): Play => ({
        setup: fightOf("a2_model", ONE, [c("Sling", "slingshot"), ...spare(4), ...cinders(1), ...spare(9, 5)], bolted(...with_)),
        script: [end("{Sling}@1"), play("Ash1", "One"), now(energy(eco.energy - ash.costs), foeHp("One", healthOf("model_one") - deals))],
      })),
    ],
  },
  "cinder-use": {
    says: "yes",
    shows: "Clinker's Rake with a Cinder in the hand and one in the discard pile burns the one in the hand, and a second Rake the other.",
    plays: [
      {
        setup: fightOf("a2_model", ONE, [c("Head", "headbutt"), ...spare(4), c("Rake1", "clinkers_rake"), c("Rake2", "clinkers_rake"), ...cinders(1), ...spare(12, 5)]),
        script: [end("{Head}@1:hb"), now(lyingAre(1), cindersAre(1)), play("Rake1", "One"), now(lyingAre(1), cindersAre(0)), play("Rake2", "One"), now(lyingAre(0), cindersAre(0))],
      },
    ],
  },
  "cinder-why": {
    says: "fact",
    shows: `A Highball with a carriage drops one, and so does Wide open. Open Her Up played drops them as its Highball does, and Second Wind played drops ${BLOWS}. As carriages, each of the two drops one as it couples and one in the pass. The cards that give any, played or laid, are those the answer names, and no foe in any fight gives one but Old Bessemer.`,
    plays: [
      ...([":hb", ":wo"] as const).map((lever): Play => ({ setup: fightOf("a2_model", ONE, [c("Head", "headbutt"), ...spare(14)]), script: [end("{Head}@1"), now(cindersAre(0)), end(lever), now(ashEvents("dropped:1"), lyingAre(1))] })),
      { setup: fightOf("a2_model", ONE, [c("Head", "headbutt"), ...spare(4), c("Open", "open_her_up"), ...spare(9, 5)]), script: [end("{Head}@1"), play("Open"), now(ashEvents("dropped:1"), lyingAre(1))] },
      { setup: fightOf("a2_model", ONE, [c("Blow", "blowdown"), ...spare(14)]), script: [play("Blow"), now(ashEvents(`dropped:${BLOWS}`), lyingAre(BLOWS))] },
      ...(["open_her_up", "blowdown"] as const).map((k): Play => ({
        // One as it couples and one in the pass, then one in the next pass.
        setup: fightOf("a2_model", ONE, [c("Card", k), ...spare(14)]),
        script: [end("{Card}@1"), now(ashEvents("dropped:1", "dropped:1")), end(), now(ashEvents("dropped:1"), lyingAre(3))],
      })),
    ],
    run: () => {
      const throws = new Set<string>();
      for (const key of (Object.keys(KINDS) as CardKey[]).filter((k) => !couplesItself(k))) {
        const dealt = buildExampleState(game, fightOf("a2_model", ONE, [c("Card", key), ...spare(14)]));
        const played = observe(game, dealt).legal.find((l) => /^play:1(:|$)/.test(l.key))?.key;
        const mid = played === undefined ? null : take(dealt, played).state;
        for (const s of [take(dealt, "endTurn:1@1").state, ...(mid === null ? [] : [mid, take(mid, "endTurn:").state])]) if (cardsOf(s, CINDER).length > 0) throws.add(key);
      }
      const { a } = QUESTIONS["t:cinder"]!.find((q) => q.id === "cinder-why")!;
      expect([...throws].sort()).toEqual((Object.keys(KINDS) as CardKey[]).filter((k) => a.includes(KINDS[k].name)).sort());
      for (const [room, foes] of Object.entries(ROOMS)) {
        let s = buildExampleState(game, fightOf(room as FightKey, Object.fromEntries(foes.map((_, i) => [`Foe${i + 1}`, i + 1])), spare(15)));
        if (room === "a2_furnace") {
          expect(lyingIn(take(s, "endTurn:").state)).toBeGreaterThan(0);
          continue;
        }
        for (let turn = 1; turn <= 6 && s.screen.screen === "encounter"; turn++) {
          s = take(s, turn === 1 ? "endTurn:1@1,2@2,3@3" : "endTurn:").state;
          expect(cardsOf(s, CINDER), room).toEqual([]);
        }
      }
    },
  },
  "cinder-gone": {
    says: "no",
    shows: "A Highball's two Cinders are shuffled into the fight's deck. The fight won, the deck is the ten cards it was.",
    run: () => {
      const deck = [c("Head1", "headbutt"), c("Head2", "headbutt"), ...many("More", "headbutt", 3), ...spare(5)];
      let s = buildExampleState(game, fightOf("a2_model", ONE, deck));
      s = take(s, "endTurn:1@1,2@2").state;
      s = take(s, "endTurn::hb").state;
      expect(cardsOf(s, CINDER)).toHaveLength(2);
      const won = winFight(s).state;
      expect(won.run.lastEncounter?.result).toBe("victory");
      expect(deckCards(won.run).map((x) => x.uid)).toEqual(deck.map((_, i) => i + 1));
    },
  },
  "cinder-burned": {
    says: "no",
    shows: "Clinker's Rake burns one of two Cinders and no health goes, then or later. The other, still in the hand as the turn ends, costs its burn.",
    plays: [
      {
        setup: fightOf("a2_model", ONE, [c("Rake", "clinkers_rake"), ...cinders(2), ...spare(7)]),
        script: [play("Rake", "One"), now(hp(HP), cindersAre(1)), end(), now(ashEvents("burned:1/Ash2"), hp(HP - ash.burn - CLUB[0]))],
      },
    ],
  },
  "cinder-hopper": {
    says: "yes",
    shows: "Ash Hopper laid with two Cinders in hand burns both as it couples, one drawn next turn in the pass, and one drawn after the pass in a Highball. The one that Highball drops burns out of the discard pile in the next pass. No health goes to a burn.",
    plays: [
      {
        setup: fightOf("a2_model", ONE, [c("Hopper", "ash_hopper"), ...cinders(2), ...spare(2), ...cinders(1, 3), c("Mail", "mail_car"), ...spare(3, 3), ...cinders(1, 4), ...spare(8, 6)]),
        script: [
          end("{Hopper}@1"),
          // The first two as it couples, and the third, drawn as turn 2 starts.
          now(ashEvents(), hp(HP - CLUB[0]), cindersAre(0), foeHp("One", healthOf("model_one") - 3 * HOPPER)),
          // Mail Car draws the fourth, and the Highball burns it; the one the Highball drops burns in the next pass, out of the discard pile. Your health is short only of Model One's hits.
          play("Mail"),
          now(cindersAre(1)),
          end(":hb"),
          now(ashEvents("dropped:1", "out:1/#20"), lyingAre(0), foeHp("One", healthOf("model_one") - 5 * HOPPER), hp(HP - CLUB[0] - CLUB[1]), cindersAre(0)),
        ],
      },
    ],
  },
  "cinder-kill": {
    says: "yes",
    shows: `At ${ash.burn} health with a Cinder in the hand and Block enough for the foe's hit, the run is lost as the turn ends. At ${ash.burn + 1} it goes on.`,
    plays: [
      { setup: fightOf("a2_model", ONE, [...cinders(1), ...spare(9)], { hp: ash.burn }), script: [play("Spare1"), play("Spare2"), end(), now(ended("loss"))] },
      { setup: fightOf("a2_model", ONE, [...cinders(1), ...spare(9)], { hp: ash.burn + 1 }), script: [play("Spare1"), play("Spare2"), end(), now(hp(1), turn(2))] },
    ],
  },
  "ash-good": {
    says: "yes",
    shows: `Ash Hopper played hits for ${HOPPER_PLAYED} for each of two Cinders. Clinker's Rake burns one of two to hit for ${RAKE} and draws a card. With the Gloves, a coupled Slingshot and the Cinder Pan a Cinder deals ${GLOVED + SLUNG} with no energy left.`,
    plays: [
      {
        setup: fightOf("a3_drovers", DROVE, [c("Hopper", "ash_hopper"), ...cinders(2), ...spare(7)]),
        script: [play("Hopper", "Drovers"), now(foeHp("Drovers", healthOf("drover") - 2 * HOPPER_PLAYED), cindersAre(0))],
      },
      {
        setup: fightOf("a3_drovers", DROVE, [c("Rake", "clinkers_rake"), ...cinders(2), ...spare(7)]),
        script: [play("Rake", "Drovers"), now(foeHp("Drovers", healthOf("drover") - RAKE), cindersAre(1), seen("drawnPast", 1))],
      },
      {
        setup: fightOf("a2_model", ONE, [c("Sling", "slingshot"), ...spare(4), ...cinders(1), ...spare(9, 5)], bolted("asbestos_gloves", "ash_pan")),
        script: [end("{Sling}@1"), play("Spare5"), play("Spare6"), play("Spare7"), now(energy(0)), play("Ash1", "One"), now(foeHp("One", healthOf("model_one") - GLOVED - SLUNG))],
      },
    ],
  },
  // ---- a dead carriage ---------------------------------------------------------------------------------------------------
  "dead-soaks": {
    says: "yes",
    shows: `The Drovers go for the middle carriage, the front one of two and a Cinder, for ${blow("drover", 3)} against ${BRACE} Block. The Cinder soaks up ${t.hold} and is destroyed, and the Headbutt behind it stays.`,
    plays: [
      {
        setup: fightOf("a3_drovers", DROVE, [...spare(5), ...cinders(1), c("Head", "headbutt"), ...spare(8, 6)]),
        script: [
          end(),
          end("{Ash1}@1,{Head}@2"),
          now(hp(HP - blow("drover", 1) - blow("drover", 2)), deadOn(1)),
          play("Spare9"),
          end(),
          now(events(loose("Ash1", 1), "run:0"), hp(HP - blow("drover", 1) - blow("drover", 2) - (blow("drover", 3) - BRACE - t.hold)), car(1, null), car(2, "headbutt")),
        ],
      },
    ],
  },
  "ash-pan-keep": {
    says: "yes",
    shows: "With the Cinder Pan and an Ash Blanket coupled, a Cinder held as the turn ends costs no health, gives the Blanket's Block, and is gone.",
    plays: [
      {
        setup: fightOf("a2_model", ONE, [c("Blanket", "ash_blanket"), ...spare(4), ...cinders(1), ...spare(9, 5)], bolted("ash_pan")),
        script: [end("{Blanket}@1"), end(), now(ashEvents("burned:1/Ash1"), cindersAre(0), lyingAre(0), hp(HP - Math.max(0, CLUB[0] - BLANKET_CAR) - Math.max(0, CLUB[1] - BLANKET_CAR - BLANKET)))],
      },
    ],
  },
  "dead-work": {
    says: "yes",
    shows: "Headbutt, two Cinders and Dead Ringers: each Cinder hits as the Headbutt does. With a Cinder at the front, that one does nothing.",
    plays: [
      {
        setup: fightOf("a2_model", ONE, [c("Head", "headbutt"), c("Ring", "dead_ringers"), ...cinders(1), ...spare(2), ...cinders(1, 2), ...spare(9, 3)], bolted("old_flatcar")),
        script: [end("{Head}@1,{Ash1}@2,{Ring}@4"), end("{Ash2}@3"), now(seen("flatcars.1.chip", `Does what carriage 1 does: Deal ${BUTT} damage.`), seen("flatcars.2.chip", `Does what carriage 1 does: Deal ${BUTT} damage.`))],
      },
      {
        setup: fightOf("a2_model", ONE, [c("Head", "headbutt"), c("Ring", "dead_ringers"), ...cinders(1), ...spare(12)]),
        script: [end("{Ash1}@1,{Head}@2,{Ring}@3"), end(), now(events(...fires("Head", 2, [], BUTT), ...fires("Ring", 3), "run:2"))],
      },
    ],
  },
  "dead-shift": {
    says: "no",
    shows: "Double Shift coupled right behind a Headbutt activates it again; with a Cinder between them it activates nothing. Played, it activates a Headbutt at the back, and nothing with a Cinder at the back, but the Cinder with Dead Ringers coupled.",
    plays: [
      {
        setup: fightOf("a2_model", ONE, [c("Head", "headbutt"), ...cinders(1), c("Ring", "dead_ringers"), ...spare(2), c("Shift", "double_shift"), ...spare(4, 3)]),
        script: [end("{Head}@2,{Ash1}@3,{Ring}@1"), play("Shift"), now(events(...fires("Ash1", 3, [], BUTT)))],
      },
      {
        setup: fightOf("a2_model", ONE, [c("Head", "headbutt"), ...cinders(1), c("Shift", "double_shift"), ...spare(7)]),
        script: [
          now(forecast("{Head}@1,{Shift}@2", "Head@0:0", "Shift@1:0", "Head@0:0x2"), forecast("{Head}@1,{Ash1}@2,{Shift}@3", "Head@0:0", "Shift@2:0")),
          end("{Head}@1,{Ash1}@2,{Shift}@3"),
          now(events(couples("Head", 1), couples("Ash1", 2), couples("Shift", 3), ...fires("Head", 1, [], BUTT), ...fires("Shift", 3), ...fires("Head", 1, [], BUTT), ...fires("Shift", 3), "run:2")),
        ],
      },
      {
        setup: fightOf("a2_model", ONE, [c("Head", "headbutt"), ...cinders(1), ...spare(3), c("Shift", "double_shift"), ...spare(4, 4)]),
        script: [end("{Head}@1,{Ash1}@2"), play("Shift"), now(events())],
      },
      {
        setup: fightOf("a2_model", ONE, [c("Head", "headbutt"), ...cinders(1), ...spare(3), c("Shift", "double_shift"), ...spare(4, 4)]),
        script: [end("{Ash1}@1,{Head}@2"), play("Shift"), now(events(...fires("Head", 2, [], BUTT)))],
      },
    ],
  },
  // ---- the turn ----------------------------------------------------------------------------------------------------------
  "turn-hand": {
    says: "no",
    shows: "One of five cards played: the other four go to the discard pile, and the next hand is the next five of the draw pile.",
    plays: [
      {
        setup: fightOf("a2_model", ONE, [c("Head", "headbutt"), ...spare(14)]),
        script: [
          play("Head", "One"),
          end(),
          now(pile("discard", "Head", "Spare1", "Spare2", "Spare3", "Spare4"), { check: "hand", is: ["Spare5", "Spare6", "Spare7", "Spare8", "Spare9"] }),
        ],
      },
    ],
  },
  "turn-left": {
    says: "fact",
    shows: `With a Headbutt coupled the Drovers' second number is ${BUTT} below their health, which is what they have after the next pass. With ${BUTT} health left they are under the skull with their move as it stands, and it lands before the pass wins the fight. With the Headbutt only just laid the train fells them as the turn ends: the same skull, their whole move struck out, and nothing lands.`,
    run: async () => {
      const standing = (s: GameState, hp: number): GameState => {
        if (s.screen.screen !== "encounter") throw new Error("the Headbutt won the fight");
        const { enc } = s.screen;
        return { ...s, screen: { ...s.screen, enc: { ...enc, enemies: enc.enemies.map((e) => ({ ...e, hp })) } } };
      };
      const fought = (hp: number): GameState => {
        const s = buildExampleState(game, fightOf("a3_drovers", DROVE, [c("Head", "headbutt"), ...spare(9)]));
        if (s.screen.screen !== "encounter") throw new Error("the Drovers' fight has no fight");
        const { state: laid } = take(s, `endTurn:${s.screen.enc.piles.hand[0]!.uid}@1,${s.screen.enc.piles.hand[1]!.uid}@2`);
        return standing(laid, hp);
      };
      const ended = (s: GameState): GameState => take(s, "endTurn:").state;
      const well = fought(50);
      expect((await signsOf(well)).left(1)).toEqual({ n: 50 - BUTT, skull: false });
      const next = ended(well);
      expect(next.screen.screen === "encounter" && next.screen.enc.enemies[0]!.hp).toBe(50 - BUTT);
      const low = fought(BUTT);
      const under = await signsOf(low);
      expect(under.left(1)).toEqual({ n: 0, skull: true });
      expect(under.next(1).filter((x) => x.struck)).toEqual([]);
      const won = ended(low);
      expect([won.screen.screen === "encounter", won.run.hp < low.run.hp]).toEqual([false, true]);
      // Laid and not coupled yet, it hits as the turn ends, before they act.
      const dealt = standing(buildExampleState(game, fightOf("a3_drovers", DROVE, [c("Head", "headbutt"), ...spare(9)])), BUTT);
      const laid = step(game, dealt, { t: "mech", id: TRAIN, payload: "lay:1@1" });
      if (!laid.ok) throw new Error(laid.rejected.reason);
      const first = laid.state, gone = await signsOf(first);
      expect(gone.left(1)).toEqual({ n: 0, skull: true });
      expect(gone.next(1).length).toBeGreaterThan(0);
      expect(gone.next(1).filter((x) => !x.struck)).toEqual([]);
      const freed = ended(first);
      expect([freed.screen.screen === "encounter", freed.run.hp < first.run.hp]).toEqual([false, false]);
    },
  },
  "turn-last-foe": {
    says: "no",
    shows: "Steam Hammer couples and fells the Yard Bull: the fight is won and his first hit never lands. With a Brace laid instead he is left standing, and it lands.",
    plays: [true, false].map((wins): Play => ({
      setup: fightOf("a1_gate", BULL, [...STRIKE, c("Laid", "steam_hammer"), ...spare(7)], { hp: 50 }),
      script: [
        ...strikes("Bull"),
        end(wins ? "{Laid}@1" : "{Spare1}@1"),
        wins ? now(ended("victory"), hp(50 + eco.healAfterCase.regular)) : now(foesAre("Bull"), hp(50 - (blow("yard_bull", 1) - BRACE_CAR))),
      ],
    })),
  },
  "boiler-last-foe": {
    says: "no",
    shows: "Runaway Boiler played, and Steam Hammer laid. It fells the Yard Bull as it couples, and the Boiler costs nothing. With a Brace laid instead it costs its damage.",
    plays: [true, false].map((wins): Play => {
      const left = SHOVEL_BETTER - (Number(actOf("steam_hammer", "played", "spend").n));
      const heat = (left + SHOVEL_BETTER) * TRIPLE;
      return {
        setup: fightOf("a1_gate", BULL, [...STRIKE, ...spare(4), c("Coal2", "coal_shovel", true), c("Boiler", "runaway_boiler", true), c("Laid", "steam_hammer"), ...spare(7, 5)], { hp: 50 }),
        script: [
          ...strikes("Bull"),
          end(),
          now(hp(50 - blow("yard_bull", 1)), seen("heat", left)),
          play("Coal2"),
          play("Boiler"),
          now(seen("heat", heat)),
          end(wins ? "{Laid}@1" : "{Spare5}@1"),
          wins ? now(ended("victory"), hp(50 - blow("yard_bull", 1) + eco.healAfterCase.regular)) : now(hp(50 - blow("yard_bull", 1) - boils(heat) - (blow("yard_bull", 2) - BRACE_CAR))),
        ],
      };
    }),
  },
  "energy-carries": {
    says: "no",
    shows: `Two of ${eco.energy} energy left: gone as the turn ends, and the next turn starts with ${eco.energy}. With a Carry On coupled they are there next turn.`,
    plays: [
      { setup: fightOf("a2_model", ONE, spare(10)), script: [play("Spare1"), now(energy(eco.energy - 1)), end(), after(energy(0)), now(energy(eco.energy))] },
      { setup: fightOf("a2_model", ONE, [c("Top", "brace"), c("Carry", "carry_on"), ...spare(8)]), script: [play("Spare1"), now(energy(eco.energy - 1)), end(), now(energy(2 * eco.energy - 1))] },
    ],
  },
  "energy-coupled": {
    says: "yes",
    shows: "Second Wind gives 1 energy as it couples: too late to pay for a Highball, and there next turn. In the pass it gives 1 more to spend.",
    plays: [
      {
        setup: fightOf("a2_model", ONE, [c("Blow", "blowdown"), ...spare(9)]),
        script: [
          play("Spare1"),
          play("Spare2"),
          // Laying it takes the last energy, and what it gives can't pay for the Highball.
          now(energy(t.highball), can("{Blow}@1", true), can("{Blow}@1:hb", false)),
          end("{Blow}@1"),
          after(energy(0)),
          now(energy(eco.energy + 2 * actOf("blowdown", "coupled", "energy").n)),
        ],
      },
    ],
  },
  // ---- Block and a hit on a carriage ---------------------------------------------------------------------------------------
  "block-carriages": {
    says: "yes",
    shows: `A Committee Man hits the front carriage for ${MAN_FRONT}. ${COW} Block stops all of it and the carriage stays, and what is left meets the Chair's hit. ${SWITCHBACK} lets 1 past, and it is destroyed.`,
    plays: [true, false].map((whole): Play => ({
      setup: fightOf("a2_committee", COMMITTEE, [c("Head", "headbutt"), c("Block", whole ? "cowcatcher" : "switchback"), ...spare(8)]),
      script: [play("Block"), end("{Head}@1"), after(hp(HP - MAN_YOU + (whole ? COW - MAN_FRONT : 0)), block(0)), now(car(1, whole ? "headbutt" : null))],
    })),
  },
  "block-dodge": {
    says: "no",
    shows: `Three better Cowcatchers' Block stops the Drovers' ${blow("drover", 1)} whole. Whichever card of the pack is played first, what reaches you is their hit less the Block you hold, counted with the Strength or the Rattled that card gave them, and what the Cinders in your hand burn you for; with Holy Cow played, no hit does. Of two Heelers, the one beaten first never bites.`,
    plays: [
      {
        setup: fightOf("a3_drovers", DROVE, [c("Cow1", "cowcatcher", true), c("Cow2", "cowcatcher", true), c("Cow3", "cowcatcher", true), ...spare(7)]),
        script: [play("Cow1"), play("Cow2"), play("Cow3"), end(), now(hp(HP))],
      },
      ...[true, false].map((beaten): Play => ({
        setup: fightOf("a1_heelers", HEELERS, [...STRIKE, ...spare(8)]),
        script: [...(beaten ? [...strikes("HeelerB"), now(foesAre("HeelerA"))] : []), end(), now(hp(HP - (beaten ? 0 : SNAP)))],
      })),
    ],
    run: () => {
      for (const key of Object.keys(KINDS) as CardKey[]) {
        const dealt = buildExampleState(game, fightOf("a3_drovers", DROVE, [c("Card", key), ...spare(9)]));
        const way = observe(game, dealt).legal.find((l) => /^play:1(:|$)/.test(l.key))?.key;
        const s = way === undefined ? dealt : take(dealt, way).state;
        const up = s.screen.screen === "encounter" ? s.screen.enc.player.block : 0;
        const marks: Readonly<Partial<Record<string, number>>> = s.screen.screen === "encounter" ? s.screen.enc.enemies[0]!.statuses : {};
        const cinders = s.screen.screen === "encounter" ? s.screen.enc.piles.hand.filter((x) => cardsOf(s, CINDER).includes(x.uid)).length : 0;
        const whole = blow("drover", 1) + (marks[STRENGTH] ?? 0);
        const hit = key === "holy_cow" ? 0 : (marks[RATTLED] ?? 0) > 0 ? Math.floor((whole * 3) / 4) : whole;
        expect(take(s, "endTurn:").state.run.hp, key).toBe(s.run.hp - Math.max(0, hit - up) - ash.burn * cinders);
      }
    },
  },
  "block-carries": {
    says: "no",
    shows: "Two Braces played and one laid leave Block over after Model One's hit. The next turn starts with the carriage's from the pass alone, and that meets the next hit.",
    plays: [
      {
        setup: fightOf("a2_model", ONE, spare(15)),
        script: [play("Spare1"), play("Spare2"), end("{Spare3}@1"), after(block(2 * BRACE + BRACE_CAR - CLUB[0])), now(block(BRACE_CAR)), end(), now(hp(HP - (CLUB[1] - BRACE_CAR)), block(BRACE_CAR))],
      },
    ],
  },
  "block-laid": {
    says: "yes",
    shows: "The Drovers' Stampede on turn 1 takes less by the Block of a Cowcatcher laid that turn.",
    plays: [
      { setup: fightOf("a3_drovers", DROVE, [c("Cow", "cowcatcher"), ...spare(9)]), script: [end("{Cow}@1"), now(hp(HP - (blow("drover", 1) - COW_CAR)))] },
      { setup: fightOf("a3_drovers", DROVE, [c("Cow", "cowcatcher"), ...spare(9)]), script: [end(), now(hp(HP - blow("drover", 1)))] },
    ],
  },
  "block-boiler": {
    says: "no",
    shows: `Runaway Boiler at ${SHOVEL_BETTER * TRIPLE} Heat costs its damage behind ${COW_BETTER} Block, and all of the Block is there to meet Model One's hit.`,
    plays: [
      {
        setup: fightOf("a2_model", ONE, [c("Shovel", "coal_shovel", true), c("Boiler", "runaway_boiler", true), c("Cow", "cowcatcher", true), ...spare(7)]),
        script: [play("Shovel"), play("Boiler"), play("Cow"), end(), after(block(COW_BETTER - CLUB[0]), hp(HP - boils(SHOVEL_BETTER * TRIPLE)))],
      },
    ],
  },
  "block-foe": {
    says: "fact",
    shows: "The Hangman Express gains its Block on turn 2. A carriage's hit in turn 3's pass and a card's after it take Block first. Left with some as turn 3 ends, it has none in turn 4's pass.",
    plays: [true, false].map((played): Play => ({
      setup: fightOf("a1_hangman", HANGMAN, [c("Head", "headbutt"), ...cinders(1), ...spare(3), ...spare(5, 4), c("Card", "headbutt", true), ...cinders(1, 2), ...spare(8, 9)]),
      script: [
        aim(1),
        end("{Head}@1,{Ash1}@2"),
        end(),
        now(enemyBlock("Engine", STOKED - BUTT), foeHp("Engine", healthOf("hangman") - 2 * BUTT)),
        ...(played
          ? [play("Card", "Engine"), now(enemyBlock("Engine", 0), foeHp("Engine", healthOf("hangman") - 2 * BUTT - (HEADBUTT_BETTER - (STOKED - BUTT))))]
          : // The hook takes the Cinder at the back, so the Headbutt still rides.
            [end("{Ash2}@2"), now(car(1, "headbutt"), enemyBlock("Engine", 0), foeHp("Engine", healthOf("hangman") - 3 * BUTT))]),
      ],
    })),
  },
  "loose-why": {
    says: "fact",
    shows: `A hit of ${MAN_FRONT} on the front carriage: with ${COW_BETTER} Block it stays, and with none it is gone and its card is in the discard pile. So is one set alight, as the next turn ends. The hook takes the back carriage whatever the Block, and holds its card until the Hook Car falls.`,
    plays: [
      { setup: fightOf("a2_committee", COMMITTEE, [c("Head", "headbutt"), c("Cow", "cowcatcher", true), ...spare(8)]), script: [play("Cow"), end("{Head}@1"), now(car(1, "headbutt"))] },
      { setup: fightOf("a2_committee", COMMITTEE, [c("Head", "headbutt"), ...spare(9)]), script: [end("{Head}@1"), after(pile("discard", "Spare1", "Spare2", "Spare3", "Spare4", "Head")), now(car(1, null))] },
      {
        setup: fightOf("a2_model", ONE, [c("Head", "headbutt"), ...spare(4), c("Oil", "kerosene"), ...spare(9, 5)]),
        script: [end("{Head}@1"), play("Oil"), end(), now(car(1, "headbutt")), end(), now(events("burnUp:0@0/Head", "returned:0/Head", "run:0")), now(car(1, null))],
      },
      {
        setup: fightOf("a1_hangman", HANGMAN, [c("Rear", "headbutt"), c("Cow", "cowcatcher", true), ...spare(3), ...BLAST, ...spare(12, 4)]),
        script: [
          aim(1),
          play("Cow"),
          play("Spare1"),
          end("{Rear}@1"),
          now(car(1, null), seen("hook", [KINDS.headbutt.name])),
          play("Coal"),
          now(seen("hook", [KINDS.headbutt.name])),
          play("Strike", "Hook"),
          now(seen("hook", []), events("drop:1")),
        ],
      },
    ],
  },
  "loose-lost": {
    says: "no",
    shows: "A Headbutt destroyed on turn 1 is in the discard pile, comes back into the hand on turn 2, can be played, and is laid again and activates.",
    plays: [
      {
        // Five cards, so turn 2 draws the discard pile whole.
        setup: fightOf("a2_committee", COMMITTEE, [c("Head", "headbutt"), ...spare(4)]),
        script: [end("{Head}@1"), after(pile("discard", "Spare1", "Spare2", "Spare3", "Spare4", "Head")), now(car(1, null), canPlay("Head", true), can("{Head}@2", true)), end("{Head}@2"), now(events(couples("Head", 2), ...fires("Head", 2, [], BUTT), loose("Head", 2), "run:0"))],
      },
    ],
  },
  "loose-foes": {
    says: "yes",
    shows: `A Committee Man hits the front carriage for ${MAN_FRONT}. With ${COW} Block it stays. With ${SWITCHBACK}, 1 gets past and it is destroyed. Its card is in the discard pile, is drawn again and is laid again.`,
    plays: [
      { setup: fightOf("a2_committee", COMMITTEE, [c("Head", "headbutt"), c("Cow", "cowcatcher"), ...spare(8)]), script: [play("Cow"), end("{Head}@1"), now(car(1, "headbutt"))] },
      {
        // Five cards, so turn 2 draws the discard pile whole.
        setup: fightOf("a2_committee", COMMITTEE, [c("Head", "headbutt"), c("Back", "switchback"), ...spare(3)]),
        script: [
          play("Back"),
          now(block(MAN_FRONT - 1)),
          end("{Head}@1"),
          after(hp(HP - MAN_YOU), pile("discard", "Back", "Spare1", "Spare2", "Spare3", "Head")),
          now(car(1, null), can("{Head}@1", true)),
          end("{Head}@1"),
          now(events(couples("Head", 1), ...fires("Head", 1, [], BUTT), loose("Head", 1), "run:0")),
        ],
      },
    ],
  },
  "loose-soaks": {
    says: "fact",
    shows: `A hit of ${blow("drover", 3)} on the only carriage: with ${BRACE} Block you take ${blow("drover", 3) - BRACE - t.hold}, with none ${blow("drover", 3) - t.hold}, and the carriage is destroyed both times.`,
    plays: [BRACE, 0].map((up): Play => ({
      setup: fightOf("a3_drovers", DROVE, [...spare(5), c("Head", "headbutt"), ...spare(9, 6)]),
      script: [
        end(),
        end("{Head}@1"),
        ...(up > 0 ? [play("Spare10")] : []),
        now(block(up)),
        end(),
        now(events(loose("Head", 1), "run:0"), hp(HP - blow("drover", 1) - blow("drover", 2) - (blow("drover", 3) - up - t.hold))),
      ],
    })),
  },
  "loose-big": {
    says: "fact",
    shows: `The Brand Inspector's third move hits the carriage he stands on for ${blow("brand_inspector", 3)}. With no Block you lose ${blow("brand_inspector", 3) - t.hold} and the carriage is destroyed.`,
    plays: [
      {
        setup: fightOf("a1_inspector", INSPECTOR, [c("Head", "headbutt"), ...spare(14)]),
        script: [
          end("{Head}@1"),
          end(),
          now(hp(HP - blow("brand_inspector", 2)), block(0), car(1, "headbutt")),
          end(),
          now(hp(HP - blow("brand_inspector", 2) - (blow("brand_inspector", 3) - t.hold)), events(loose("Head", 1), "run:0")),
        ],
      },
    ],
    // The question's own number is this hit's (wiki/questions.ts `BIG`).
    run: () => expect(blow("brand_inspector", 3)).toBe(t.hold + 6),
  },
  "loose-any": {
    says: "no",
    shows: `A hit of ${MAN_FRONT} on the front carriage against ${SWITCHBACK} Block: 1 gets past, and the carriage is destroyed.`,
    plays: [
      {
        setup: fightOf("a2_committee", COMMITTEE, [c("Head", "headbutt"), c("Back", "switchback"), ...spare(8)]),
        script: [play("Back"), now(block(MAN_FRONT - 1)), end("{Head}@1"), after(hp(HP - MAN_YOU), block(0)), now(car(1, null), events(couples("Head", 1), ...fires("Head", 1, [], BUTT), loose("Head", 1), "run:0"))],
      },
    ],
  },
  "uncouple-how": {
    says: "yes",
    shows: "Cut Loose takes the back one of two carriages off, and its card is in the hand. With Swing Coupling a card can be laid on each of three carriages, and the card it is laid on is in the hand at once. Without it, on none.",
    plays: [
      {
        setup: fightOf("a2_model", ONE, [c("Head", "headbutt"), c("Shovel", "coal_shovel"), ...spare(3), c("Cut", "cut_loose"), ...spare(9, 4)]),
        script: [end("{Head}@1,{Shovel}@2"), play("Cut"), now(car(1, "headbutt"), car(2, null), { check: "hand", is: ["Spare4", "Spare5", "Spare6", "Spare7", "Shovel"] })],
      },
      ...([1, 2, 3] as const).map((on): Play => ({
        setup: fightOf("a2_model", ONE, [...many("Head", "headbutt", 3), ...spare(2), c("Shovel", "coal_shovel"), ...spare(9, 3)], bolted("swing_coupling")),
        script: [end("{Head1}@1,{Head2}@2,{Head3}@3"), layNow("Shovel", on), now(car(on, "coal_shovel"), hand("Spare3", "Spare4", "Spare5", "Spare6", `Head${on}`))],
      })),
      {
        setup: fightOf("a2_model", ONE, [...many("Head", "headbutt", 3), ...spare(2), c("Shovel", "coal_shovel"), ...spare(9, 3)]),
        script: [end("{Head1}@1,{Head2}@2,{Head3}@3"), now(...([1, 2, 3] as const).flatMap((on) => [can(`{Shovel}@${on}`, false), canLayNow("Shovel", on, false)]))],
      },
    ],
  },
  "uncouple-again": {
    says: "yes",
    shows: "Cut Loose takes the Headbutt off carriage 1. The same turn it can be played for 1, or laid on carriage 3 for 1. One a laid Cut Loose takes off as the turn ends is in the discard pile.",
    plays: [
      {
        setup: fightOf("a2_model", ONE, [c("Head", "headbutt"), ...spare(4), c("Cut", "cut_loose"), ...spare(9, 5)]),
        script: [end("{Head}@1"), play("Cut"), now(car(1, null), energy(eco.energy + CUT_ENERGY)), play("Head", "One"), now(foeHp("One", healthOf("model_one") - 2 * BUTT - HEADBUTT), energy(eco.energy + CUT_ENERGY - KINDS.headbutt.cost[0]))],
      },
      {
        setup: fightOf("a2_model", ONE, [c("Head", "headbutt"), ...spare(4), c("Cut", "cut_loose"), ...spare(9, 5)]),
        script: [end("{Head}@1"), play("Cut"), end("{Head}@3"), now(car(1, null), car(3, "headbutt"))],
      },
      {
        setup: fightOf("a2_model", ONE, [c("Cut", "cut_loose"), c("Head", "headbutt"), ...spare(13)]),
        script: [end("{Cut}@1,{Head}@2"), now(car(2, null), canPlay("Head", false), pile("discard", "Spare1", "Spare2", "Spare3", "Head"))],
      },
    ],
  },
  "uncouple-relay": {
    says: "yes",
    shows: "A Coal Shovel makes its Heat in the pass. Cut Loose takes it off, and laid again it makes its Heat once more as the turn ends. Behind a Headbutt laid again the same way a Flywheel hits for one repeat, and behind one laid for the first time for none.",
    plays: [
      {
        setup: fightOf("a2_model", ONE, [c("Shovel", "coal_shovel"), ...spare(4), c("Cut", "cut_loose"), ...spare(9, 5)]),
        script: [end("{Shovel}@1"), now(seen("heat", 2 * SHOVEL)), play("Cut"), now(car(1, null)), end("{Shovel}@1"), now(events(couples("Shovel", 1), ...fires("Shovel", 1, [heat("Shovel", 1, SHOVEL)]), ...fires("Shovel", 1, [heat("Shovel", 1, SHOVEL)]), "run:1"), seen("heat", 4 * SHOVEL))],
      },
      ...([true, false] as const).map((again): Play => ({
        setup: fightOf("a2_model", ONE, [c("Head", "headbutt"), ...spare(4), c("Cut", "cut_loose"), c("Fly", "flywheel"), c("New", "headbutt"), ...spare(7, 5)]),
        script: [
          end("{Head}@1"),
          play("Cut"),
          end(`{${again ? "Head" : "New"}}@1,{Fly}@2`),
          now(events(...[couples(again ? "Head" : "New", 1), couples("Fly", 2)], ...fires(again ? "Head" : "New", 1, [], BUTT), ...fires("Fly", 2, [], again ? actOf("flywheel", "coupled", "hit").n : 0), ...fires(again ? "Head" : "New", 1, [], BUTT), ...fires("Fly", 2), "run:2")),
        ],
      })),
    ],
  },
  "uncouple-swing": {
    says: "yes",
    shows: "With Swing Coupling a Rivet Gun is laid on a Headbutt: the Headbutt is in the hand at once, and is played, or laid on another carriage. The Rivet Gun activates as the turn ends. Laid on a Cinder, the Cinder is in the hand and burns.",
    plays: [
      ...[true, false].map((played): Play => ({
        setup: fightOf("a2_model", ONE, [c("Head", "headbutt"), ...spare(4), c("Rivet", "rivet_gun"), ...spare(9, 5)], bolted("swing_coupling")),
        script: [
          end("{Head}@1"),
          now(canPlay("Head", false)),
          layNow("Rivet", 1),
          now(car(1, "rivet_gun"), canPlay("Head", true), foeHp("One", healthOf("model_one") - 2 * BUTT - SWING)),
          ...(played
            ? [play("Head", "One"), now(foeHp("One", healthOf("model_one") - 2 * BUTT - SWING - HEADBUTT)), end(), now(events(...fires("Rivet", 1, [], RIVET), ...fires("Rivet", 1, [], RIVET), "run:1"))]
            : [end("{Head}@2"), now(car(1, "rivet_gun"), car(2, "headbutt"))]),
        ],
      })),
      {
        setup: fightOf("a2_model", ONE, [...cinders(1), ...spare(4), c("Rivet", "rivet_gun"), ...spare(9, 5)], bolted("swing_coupling")),
        script: [end("{Ash1}@1"), now(hp(HP - CLUB[0])), layNow("Rivet", 1), now(cindersAre(1)), end(), now(ashEvents("burned:1/Ash1"), hp(HP - CLUB[0] - CLUB[1] - ash.burn))],
      },
    ],
  },
  "swing-when": {
    says: "fact",
    shows: "A Coal Shovel laid on the carriage on flatcar 2 makes no Heat until the turn ends. Then the Headbutt laid on flatcar 1 activates, the Shovel after it, and the Headbutt laid on flatcar 3 last.",
    plays: [
      {
        setup: fightOf("a2_model", ONE, [...spare(5), c("Shovel", "coal_shovel"), ...many("Head", "headbutt", 2), ...spare(7, 6)], bolted("swing_coupling")),
        script: [
          end("{Spare1}@2"),
          layNow("Shovel", 2),
          now(car(2, "coal_shovel"), seen("heat", 0)),
          end("{Head1}@1,{Head2}@3"),
          now(events(couples("Head1", 1), couples("Head2", 3), ...fires("Head1", 1, [], BUTT), ...fires("Shovel", 2, [heat("Shovel", 2, SHOVEL)]), ...fires("Head2", 3, [], BUTT), ...fires("Head1", 1, [], BUTT), ...fires("Shovel", 2, [heat("Shovel", 2, SHOVEL)]), ...fires("Head2", 3, [], BUTT), "run:3")),
        ],
      },
    ],
  },
  "holy-twice": {
    says: "yes",
    shows: "With a Return Ticket on the train, Holy Cow is back in the hand the turn after it is played. Played on turn 2, the model's club deals nothing. Played again on turn 3 it lands, and with a second Holy Cow played there instead it doesn't.",
    plays: [true, false].map((again): Play => ({
      setup: fightOf("a2_model", ONE, [c("Ticket", "return_ticket"), ...spare(4), c("Holy1", "holy_cow"), ...spare(4, 5), c("Holy2", "holy_cow"), ...spare(6, 9)]),
      script: [
        end("{Ticket}@1"),
        now(hp(HP - CLUB[0])),
        play("Holy1"),
        end(),
        now(hp(HP - CLUB[0]), canPlay("Holy1", true), canPlay("Holy2", true)),
        play(again ? "Holy1" : "Holy2"),
        end(),
        now(hp(HP - CLUB[0] - (again ? blow("model_one", 3) : 0))),
      ],
    })),
  },
  "swing-twice": {
    says: "no",
    shows: "With Swing Coupling a Brace is coupled on a loaded carriage. No other card can be coupled there that turn, but one can on the loaded carriage behind it. The next turn one can there too.",
    plays: [
      {
        setup: fightOf("a2_model", ONE, [...spare(4), c("Shovel", "coal_shovel"), ...spare(10, 5)], bolted("swing_coupling")),
        script: [
          end("{Spare1}@1,{Spare2}@2"),
          now(canLayNow("Spare5", 1, true), canLayNow("Spare5", 2, true)),
          layNow("Spare5", 1),
          now(canLayNow("Spare6", 1, false), can("{Spare6}@1", false), canLayNow("Spare6", 2, true)),
          end(),
          now(canLayNow("Spare10", 1, true)),
        ],
      },
    ],
  },
  // ---- foes ----------------------------------------------------------------------------------------------------------------
  "intent-decoy": {
    says: "yes",
    shows: "A Heeler names the back carriage. With a Cinder laid behind it, the Cinder is destroyed and the Headbutt stays; with none, the Headbutt goes. A Committee Man names the front one, and a card behind it changes nothing.",
    plays: [
      ...[true, false].map((decoy): Play => ({
        // Nothing goes for the back carriage on turn 1, and the first Heeler does on turn 2.
        setup: fightOf("a1_heelers", HEELERS, [c("Head", "headbutt"), ...spare(4), ...(decoy ? cinders(1) : spare(1, 14)), ...spare(9, 5)]),
        script: [
          end("{Head}@1"),
          now(car(1, "headbutt"), seen("named", [1])),
          end(decoy ? "{Ash1}@2" : ""),
          now(car(1, decoy ? "headbutt" : null), car(2, null), events(...(decoy ? [couples("Ash1", 2), loose("Ash1", 2), ...fires("Head", 1, [], BUTT), "run:1"] : [loose("Head", 1), "run:0"]))),
        ],
      })),
      {
        setup: fightOf("a2_committee", COMMITTEE, [c("Head", "headbutt"), ...cinders(1), ...spare(8)]),
        script: [end("{Head}@1,{Ash1}@2"), now(car(1, null), deadOn(2))],
      },
    ],
  },
  "locomotive-hit": {
    says: "no",
    shows: "Every hit of every foe in the pack names a carriage or nothing. A Committee Man's at the front carriage lands on it. On an empty train it lands on you whole, beside the Chair's.",
    plays: [
      { setup: fightOf("a2_committee", COMMITTEE, [c("Head", "headbutt"), ...spare(9)]), script: [end("{Head}@1"), now(events(couples("Head", 1), ...fires("Head", 1, [], BUTT), loose("Head", 1), "run:0"), hp(HP - MAN_YOU))] },
      { setup: fightOf("a2_committee", COMMITTEE, spare(10)), script: [end(), now(hp(HP - MAN_YOU - MAN_FRONT))] },
    ],
    run: () => {
      const moves = Object.values(FOES).flatMap((f) => [...(f.first === undefined ? [] : [f.first]), ...f.cycle]);
      const at = new Set(moves.flatMap((m) => m.does).flatMap((d) => ("hit" in d ? [d.car ?? "you"] : [])));
      expect([...at].filter((x) => x !== "you" && !x.startsWith("car:"))).toEqual([]);
    },
  },
  "intent-number": {
    says: "fact",
    shows: `Of two Heelers the second has an arrow with ${SNAP} and the first none, each with a fist of ${FOES.heeler.cycle[0]!.grow ?? 0}. With no Block Daisy loses that much, a Brace takes ${BRACE} of it, and after it each has that much Strength. The turn after, the first has an arrow with ${NIP}, and with no carriage she loses that.`,
    run: async () => {
      const start = buildExampleState(game, fightOf("a1_heelers", HEELERS, spare(15)));
      const signs = await signsOf(start);
      const grows = { glyph: "grit", n: FOES.heeler.cycle[0]!.grow };
      expect([signs.next(1), signs.next(2)]).toEqual([[grows], [{ glyph: "hit", n: SNAP }, grows]]);
      const hit = take(start, "endTurn:").state;
      expect(start.run.hp - hit.run.hp).toBe(SNAP);
      expect(start.run.hp - take(take(start, "play:1").state, "endTurn:").state.run.hp).toBe(SNAP - BRACE);
      const later = await signsOf(hit);
      expect([later.beside(1), later.beside(2)]).toEqual([[grows], [grows]]);
      expect([later.next(1), later.next(2)]).toEqual([[{ glyph: "hit", n: NIP }, grows], [grows]]);
      expect(hit.run.hp - take(hit, "endTurn:").state.run.hp).toBe(NIP);
    },
  },
  "intent-order": {
    says: "fact",
    shows: "Every fight of the first two acts for seven turns: each foe's moves come in the order its page gives, and in the order a pointer on it shows as the fight starts.",
    run: () => FIGHT_KEYS.filter((k) => FIGHTS[k].act < 3).forEach(keepsItsOrder),
  },
  "intent-arrow": {
    says: "fact",
    shows: `With no carriage the page draws the arrow of a hit on you with ${MAN_FRONT} over the Committee Man. With a Brace coupled a Heeler has the arrow on a carriage alone, and the same arrow with ${NIP} stands on the Brace. The Committee Man's hit takes ${MAN_FRONT} of the Block that keeps the front carriage on. With less Block it is destroyed. The second Heeler's arrow is on no carriage, and lands on you past one.`,
    plays: [COW_BETTER, COW].map((up): Play => ({
      setup: fightOf("a2_committee", COMMITTEE, [c("Head", "headbutt"), c("Cow", "cowcatcher", up === COW_BETTER), ...spare(8)]),
      script: [play("Cow"), now(block(up)), end("{Head}@1"), after(hp(HP - MAN_YOU + Math.max(0, up - MAN_FRONT)), block(0)), now(car(1, up >= MAN_FRONT ? "headbutt" : null))],
    })),
    run: async () => {
      const aims = (signs: readonly Sign[]): readonly Sign[] => signs.filter((x) => x.glyph !== "grit");
      const men = await signsOf(buildExampleState(game, fightOf("a2_committee", COMMITTEE, spare(10))));
      expect([aims(men.next(1)), aims(men.next(2))]).toEqual([[{ glyph: "hit", n: MAN_FRONT }], [{ glyph: "hit", n: MAN_YOU }]]);
      const heelers = buildExampleState(game, fightOf("a1_heelers", HEELERS, spare(10)));
      expect(aims((await signsOf(heelers)).next(2))).toEqual([{ glyph: "hit", n: SNAP }]);
      // The Brace laid gives its Block first, and the first Heeler goes for its carriage next.
      const bitten = take(heelers, "endTurn:1@1").state;
      expect(bitten.run.hp).toBe(HP - (SNAP - BRACE_CAR));
      const nips = await signsOf(bitten);
      expect([aims(nips.next(1)), nips.struck(1)]).toEqual([[{ glyph: "car-hit", n: null }], [{ glyph: "car-hit", n: NIP }]]);
    },
  },
  "intent-none": {
    says: "fact",
    shows: "A Committee Man names the front carriage and a Heeler the back one. With an empty train both hits land on you.",
    plays: [
      { setup: fightOf("a2_committee", COMMITTEE, spare(10)), script: [end(), now(hp(HP - MAN_FRONT - MAN_YOU))] },
      { setup: fightOf("a1_heelers", HEELERS, spare(15)), script: [end(), now(hp(HP - SNAP), seen("named", [])), end(), now(hp(HP - SNAP - NIP))] },
    ],
  },
  "intent-falls": {
    says: "fact",
    shows: "On Hard the third Vulture, felled on turn 1 from all its health, bites first; on Regular it falls without a bite. The second on Hard, felled on turn 2, bites first where it starts that turn with 1 more than half its health, and not where it starts it with half.",
    plays: (["regular", "hard"] as const).map((difficulty): Play => ({
      setup: fightOf("a3_birds", VULTURES, [...KILLER, ...spare(10)], { difficulty }),
      script: [...kill("VultureC"), now(foesAre("VultureA", "VultureB"), hp(HP - (difficulty === "hard" ? blow("vulture", 1, 2, HARD) : 0)))],
    })),
    run: () => {
      const half = Math.floor(HARD.vulture.hp / 2);
      /** What felling the second bird on turn 2 costs her, begun with this health. The deck's cards have the uids of their places. */
      const costs = (health: number): number => {
        const whole = buildExampleState(game, fightOf("a3_birds", VULTURES, [...spare(5), ...KILLER, ...spare(5, 6)], { difficulty: "hard" }));
        const two = take(edit(whole, (es) => void (es.enc.enemies[1]!.hp = health), game), "endTurn:").state;
        const felled = ["play:6", "play:7", "play:8", "play:9", "play:10:e2"].reduce((s, key) => take(s, key).state, two);
        expect(felled.screen.screen === "encounter" && felled.screen.enc.enemies.map((e) => e.uid as number)).toEqual([1, 3]);
        return two.run.hp - felled.run.hp;
      };
      expect([costs(half), costs(half + 1)]).toEqual([0, blow("vulture", 2, 1, HARD)]);
    },
  },
  "hound-more": {
    says: "fact",
    shows: "Three Hounds, each felled in its turn by a Headbutt. On Hard the paw beside them says how many wait. One falls: three stand, the one in its place with all its health, and the paw says one fewer. Once none waits there is no paw, and the next to fall leaves two. As the turn ends each that stands bites, the new ones too. On Regular there is no paw, and the first to fall leaves two.",
    run: async () => {
      const [behind, whole] = [HARD.hound.data.behind!, HARD.hound.hp];
      const from = (difficulty: Difficulty): GameState => edit(buildExampleState(game, fightOf("a3_hounds", HOUNDS, [...many("Butt", "headbutt", 5), ...spare(5)], { difficulty })), (es) => { es.enc.player.energy = 9; for (const e of es.enc.enemies) e.hp = 1; }, game);
      const room = (s: GameState) => (s.screen.screen !== "encounter" ? [] : s.screen.enc.enemies);
      const packs = (s: GameState): readonly number[] => room(s).map((e) => e.hp);
      /** The first of them felled by the nth Headbutt, whatever health it has. */
      const fell = (s: GameState, nth: number): GameState => take(edit(s, (es) => void (es.enc.enemies[0]!.hp = 1), game), `play:${nth}:e${room(s)[0]!.uid}`).state;
      const bites = (s: GameState): number => s.run.hp - take(s, "endTurn:").state.run.hp;
      /** What the paw says, where one is drawn. */
      const paw = async (s: GameState): Promise<number> => { const signs = await signsOf(s); return Array.from({ length: behind }, (_, i) => i + 1).find((n) => signs.says(`${TRAIT_SIGNS.behind.title}: ${n}`) !== null) ?? 0; };
      /** The turn's first move bites this much for each that stands, by each that stands. */
      const each = (n: number): number => n * n * HARD.hound.cycle[0]!.does.reduce((sum, d) => sum + ("train" in d && d.train === "pack" ? (d.n ?? 0) : 0), 0);
      const hunt = [from("hard")];
      for (let nth = 1; nth <= behind + 1; nth++) hunt.push(fell(hunt.at(-1)!, nth));
      expect(hunt.map(packs)).toEqual(hunt.map((_, fallen) => (fallen === 0 ? [1, 1, 1] : fallen <= behind ? [whole, 1, 1] : [1, 1])));
      expect(await Promise.all(hunt.map(paw))).toEqual(hunt.map((_, fallen) => Math.max(0, behind - fallen)));
      expect(hunt.map(bites)).toEqual(hunt.map((_, fallen) => each(fallen <= behind ? 3 : 2)));
      const plain = from("regular");
      expect([await paw(plain), packs(fell(plain, 1))]).toEqual([0, [1, 1]]);
    },
  },
  "rider-song": {
    says: "fact",
    shows: "On Hard a Night Rider is hit on turn 2 for all it has: it is left with 1 health, and has 71 again as the turn ends. The other, on 100, has 100. On turn 3 the same hit fells it. On Regular it falls on turn 2.",
    run: () => {
      const { sings, hp: most } = { sings: HARD.night_rider.data.sings!, hp: HARD.night_rider.hp };
      /** The two riders on turn 2 of 5 cards a turn, the hand of the turn named one that fells any foe. */
      const from = (difficulty: Difficulty, killer: 2 | 3): GameState => {
        const whole = buildExampleState(game, fightOf("a3_herd", RIDERS, [...spare(5), ...(killer === 2 ? [...KILLER, ...spare(5, 6)] : [...spare(5, 6), ...KILLER]), ...spare(5, 11)], { difficulty }));
        return edit(take(whole, "endTurn:").state, (es) => void ([20, 100].forEach((n, i) => (es.enc.enemies[i]!.hp = n))), game);
      };
      const riders = (s: GameState): number[] => (s.screen.screen !== "encounter" ? [] : [1, 2].map((uid) => (s.screen as { enc: { enemies: readonly { uid: number; hp: number }[] } }).enc.enemies.find((e) => (e.uid as number) === uid)?.hp ?? 0));
      const strike = (s: GameState, first: number): GameState => ["", "", "", "", ":e1"].reduce((x, at, i) => take(x, `play:${first + i}${at}`).state, s);
      const sung = strike(from("hard", 2), 6);
      expect([most, riders(sung), riders(take(sung, "endTurn:").state)]).toEqual([2 * sings.health, [1, 100], [sings.health, 100]]);
      expect(riders(strike(take(from("hard", 3), "endTurn:").state, 11))).toEqual([0, 100]);
      expect(riders(strike(from("regular", 2), 6))).toEqual([0, 100]);
    },
  },
  "intent-two": {
    says: "no",
    shows: "Two carriages are laid on turn 3, and the Company Town and its first model both go for the back one. The Town's hit destroys it, the model's lands on you, and the carriage ahead is untouched.",
    plays: [
      {
        setup: fightOf("a2_town", MODELS, [...spare(10), c("Head", "headbutt"), c("Rear", "brace"), ...spare(8, 11)]),
        script: [
          ...guard(1),
          end(),
          ...guard(6),
          end(),
          now(hp(BY_TURN_3)),
          // The back carriage's Block goes to the Town's hit on you, and what the carriage does not soak up of the other is yours.
          end("{Head}@1,{Rear}@2"),
          now(events(couples("Head", 1), couples("Rear", 2), ...fires("Head", 1, [], BUTT), ...fires("Rear", 2), loose("Rear", 2), ...fires("Head", 1, [], BUTT), "run:1"), hp(BY_TURN_3 - (SHELL - BRACE_CAR) - Math.max(0, SHELL - t.hold) - blow("town_model", 2) - blow("town_model", 1) - HARDER), car(1, "headbutt")),
        ],
      },
    ],
  },
  "aboard-off": {
    says: "fact",
    shows: "A Rustler stands on the back carriage. The sight on him, the other carriage hits him in the pass. Felled, his carriage works again. Cut Loose takes that carriage off, and his next hit is yours. The Brand Inspector stands on the front one, and Cut Loose takes the other. A card laid on his carriage with Swing Coupling leaves him nothing to stand on: it works, and his next hit is yours.",
    plays: [
      {
        setup: fightOf("a1_rustlers", RUSTLERS, [c("Head", "headbutt"), c("Rear", "headbutt"), ...spare(3), ...STRIKE, ...spare(8, 4)]),
        script: [
          aim(1),
          end("{Head}@1,{Rear}@2"),
          now(boarded(2, true), sits(2, "boarder"), foeHp("Rustler", healthOf("rustler") - 3 * BUTT), foeHp("Second", healthOf("rustler"))),
          ...strikes("Rustler"),
          now(foesAre("Second"), boarded(2, false), sits(2, null)),
        ],
      },
      {
        setup: fightOf("a1_rustlers", RUSTLERS, [c("Head", "headbutt"), ...spare(4), c("Cut", "cut_loose"), ...spare(9, 5)]),
        script: [
          end("{Head}@1"),
          now(boarded(1, true), hp(HP - blow("rustler", 1) - blow("rustler", 1, 1))),
          play("Cut"),
          now(car(1, null), boarded(1, false)),
          end(),
          now(hp(HP - blow("rustler", 1) - blow("rustler", 1, 1) - blow("rustler", 2) - blow("rustler", 2, 1))),
        ],
      },
      {
        setup: fightOf("a1_inspector", INSPECTOR, [c("Head", "headbutt"), c("Rear", "headbutt"), ...spare(3), c("Cut", "cut_loose"), ...spare(9, 4)]),
        script: [end("{Head}@1,{Rear}@2"), now(boarded(1, true)), play("Cut"), now(car(1, "headbutt"), car(2, null), boarded(1, true))],
      },
      {
        setup: fightOf("a1_inspector", INSPECTOR, [c("Head", "headbutt"), ...spare(4), c("Shovel", "coal_shovel"), ...spare(9, 5)], bolted("swing_coupling")),
        script: [
          end("{Head}@1"),
          now(boarded(1, true), sits(1, "boarder"), hp(HP)),
          layNow("Shovel", 1),
          now(boarded(1, false), sits(1, null)),
          end(),
          now(events(...fires("Shovel", 1, [heat("Shovel", 1, SHOVEL)]), ...fires("Shovel", 1, [heat("Shovel", 1, SHOVEL)]), "run:1"), hp(HP - blow("brand_inspector", 2)), car(1, "coal_shovel")),
        ],
      },
    ],
  },
  "aboard-hurts": {
    says: "no",
    shows: "A carriage and a card hit the Rustler where he stands, and his carriage stays. His own hit destroys it, and the second Rustler climbs onto the one ahead. Dead Man's Switch played destroys it too.",
    plays: [
      {
        setup: fightOf("a1_rustlers", RUSTLERS, [c("Head", "headbutt"), c("Rear", "headbutt"), ...spare(3), c("Card", "headbutt"), c("Switch", "dead_mans_switch"), ...spare(8, 4)]),
        script: [
          end("{Head}@1,{Rear}@2"),
          play("Card", "Rustler"),
          now(foeHp("Rustler", healthOf("rustler") - 3 * BUTT - HEADBUTT), car(2, "headbutt"), boarded(2, true)),
          play("Switch"),
          now(events(loose("Rear", 2), ...fires("Head", 1, [], BUTT)), car(2, null)),
        ],
      },
      {
        setup: fightOf("a1_rustlers", RUSTLERS, [c("Head", "headbutt"), c("Rear", "headbutt"), ...spare(13)]),
        script: [end("{Head}@1,{Rear}@2"), end(), now(events(loose("Rear", 2), climbs(1), "run:0"))],
      },
    ],
  },
  "aboard-dead": {
    says: "yes",
    shows: "The Rustler names the back carriage, a Cinder, and climbs onto it. The Headbutt ahead activates in the pass. With the Headbutt alone he climbs onto that, and it doesn't.",
    plays: [
      {
        setup: fightOf("a1_rustlers", RUSTLERS, [c("Head", "headbutt"), ...cinders(1), ...spare(8)]),
        script: [end("{Head}@1,{Ash1}@2"), now(boarded(2, true), boarded(1, false), events(couples("Head", 1), couples("Ash1", 2), ...fires("Head", 1, [], BUTT), "board:0@1", ...fires("Head", 1, [], BUTT), "run:1"))],
      },
      {
        setup: fightOf("a1_rustlers", RUSTLERS, [c("Head", "headbutt"), ...spare(9)]),
        script: [end("{Head}@1"), now(boarded(1, true), sits(1, "boarder"), events(couples("Head", 1), ...fires("Head", 1, [], BUTT), "board:0@0", "run:0"))],
      },
    ],
  },
  "aboard-empty": {
    says: "fact",
    shows: "An empty train: the Rustler boards nothing, and his hit on the carriage he stands on lands on you.",
    plays: [
      {
        setup: fightOf("a1_rustlers", RUSTLERS, spare(15)),
        script: [end(), now(events("run:0"), hp(HP - blow("rustler", 1) - blow("rustler", 1, 1))), end(), now(hp(HP - blow("rustler", 1) - blow("rustler", 1, 1) - blow("rustler", 2) - blow("rustler", 2, 1)))],
      },
    ],
  },
  "aboard-again": {
    says: "fact",
    shows: "The Brand Inspector finds no carriage to climb onto. One laid the turn after activates in every pass while his hits land on you, till he climbs on as his moves come round. A carriage taken off from under a Coyote and laid again is free of him, till his move to climb comes round.",
    plays: [
      {
        setup: fightOf("a1_inspector", INSPECTOR, [...spare(5), c("Head", "headbutt"), ...spare(19, 6)]),
        script: [
          end(),
          end("{Head}@1"),
          now(boarded(1, false), sits(1, null), hp(HP - blow("brand_inspector", 2))),
          // His hit at the carriage he stands on, with none stood on.
          end(),
          now(events(...fires("Head", 1, [], BUTT), "run:1"), boarded(1, false), hp(HP - blow("brand_inspector", 2) - blow("brand_inspector", 3))),
          end(),
          now(boarded(1, true), sits(1, "boarder")),
        ],
      },
      {
        setup: fightOf("a3_coyotes", COYOTES, [c("Head", "headbutt"), ...spare(9), c("Cut", "cut_loose"), ...spare(9, 10)]),
        // They climb on the first turn and again on the second: it is taken from under them on the third, when they gnaw.
        script: [
          end("{Head}@1"),
          now(boarded(1, true)),
          ...["Spare5", "Spare6", "Spare7"].map((k) => play(k)),
          end(),
          now(boarded(1, true)),
          play("Cut"),
          end("{Head}@1"),
          now(car(1, "headbutt"), boarded(1, false), sits(1, null), hp(HP - 2 * blow("coyote", 1) - 2 * blow("coyote", 2) + 3 * BRACE - 2 * blow("coyote", 3))),
          ...["Spare14", "Spare15", "Spare16"].map((k) => play(k)),
          end(),
          now(boarded(1, true)),
        ],
      },
    ],
  },
  // ---- the aim -------------------------------------------------------------------------------------------------------------
  "aim-who": {
    says: "fact",
    shows: "Of two Heelers the second has less health: a Headbutt carriage hits him. The sight set on the first, it hits the first.",
    plays: [false, true].map((set): Play => ({
      setup: fightOf("a1_heelers", HEELERS, [c("Card", "headbutt"), c("Head", "headbutt"), ...spare(8)]),
      script: [
        play("Card", "HeelerB"),
        ...(set ? [aim(1)] : []),
        end("{Head}@1"),
        after(foeHp("HeelerA", healthOf("heeler") - (set ? BUTT : 0)), foeHp("HeelerB", healthOf("heeler") - HEADBUTT - (set ? 0 : BUTT))),
      ],
    })),
  },
  "aim-choose": {
    says: "yes",
    shows: "The sight is moved to the second Heeler, then the first, in one turn. A carriage that Double Shift activates after each hits the one it is on, and no energy goes but the cards'.",
    plays: [
      {
        setup: fightOf("a1_heelers", HEELERS, [c("Head", "headbutt"), ...spare(1, 12), ...spare(3), ...many("Shift", "double_shift", 2), ...spare(8, 4)]),
        script: [
          end("{Head}@1"),
          now(foeHp("HeelerA", healthOf("heeler") - 2 * BUTT), foeHp("HeelerB", healthOf("heeler")), energy(eco.energy)),
          aim(2),
          play("Shift1"),
          now(foeHp("HeelerA", healthOf("heeler") - 2 * BUTT), foeHp("HeelerB", healthOf("heeler") - BUTT)),
          aim(1),
          play("Shift2"),
          now(foeHp("HeelerA", healthOf("heeler") - 3 * BUTT), foeHp("HeelerB", healthOf("heeler") - BUTT), energy(eco.energy - 2 * KINDS.double_shift.cost[0])),
        ],
      },
    ],
  },
  "aim-behind": {
    says: "fact",
    shows: "With a model ahead of the Town, a Headbutt can be played at either and hits the one it is played at. A Headbutt carriage hits the model.",
    plays: [
      {
        setup: fightOf("a2_town", MODELS, [c("Head", "headbutt"), ...spare(4), c("Card1", "headbutt"), c("Card2", "headbutt"), ...spare(8, 5)]),
        script: [
          end("{Head}@1,{Spare1}@2"),
          now(foeHp("Town", townAfter(1) - BUTT), foeHp("Model1", FIRST_MODEL - BUTT)),
          play("Card1", "Town"),
          now(foeHp("Town", townAfter(1) - BUTT - HEADBUTT), foeHp("Model1", FIRST_MODEL - BUTT)),
          play("Card2", "Model1"),
          now(foeHp("Town", townAfter(1) - BUTT - HEADBUTT), foesAre("Town", "Model1"), foeHp("Model1", FIRST_MODEL - BUTT - HEADBUTT)),
        ],
      },
      { setup: fightOf("a1_heelers", HEELERS, [c("Card", "headbutt"), ...spare(9)]), script: [play("Card", "HeelerB"), now(foeHp("HeelerA", healthOf("heeler")), foeHp("HeelerB", healthOf("heeler") - HEADBUTT))] },
    ],
  },
  "aim-extra": {
    says: "no",
    shows: `A better Steam Hammer couples and hits the first Heeler, at ${healthOf("heeler") - RAKE} health, for ${HAMMER}: he falls. The second takes the next hit, the Headbutt's behind it, and nothing else.`,
    plays: [
      {
        setup: fightOf("a1_heelers", HEELERS, [c("Rake", "clinkers_rake"), ...cinders(1), c("Box", "hot_box"), c("Hammer", "steam_hammer", true), c("Head", "headbutt"), ...spare(6)]),
        script: [
          play("Rake", "HeelerA"),
          play("Box"),
          now(foeHp("HeelerA", healthOf("heeler") - RAKE)),
          end("{Hammer}@1,{Head}@2"),
          after(foesAre("HeelerB"), foeHp("HeelerB", healthOf("heeler") - BUTT)),
        ],
      },
    ],
  },
  // ---- the bosses, Strength and the smoke ------------------------------------------------------------------------------------
  "strength-fist": {
    says: "fact",
    shows: "A Heeler's next move shows a fist with 1, and none stands by its health. Once it has moved, a fist with 1 does. Its next hit is then drawn, and lands, for 1 more than the move's own number.",
    run: async () => {
      const fists = (signs: readonly Sign[]): readonly (number | null)[] => signs.filter((x) => x.glyph === "grit").map((x) => x.n);
      const first = buildExampleState(game, fightOf("a1_heelers", HEELERS, spare(15)));
      const before = await signsOf(first);
      expect([fists(before.next(1)), fists(before.beside(1))]).toEqual([[1], []]);
      const second = take(first, "endTurn:").state;
      expect(second.run.hp).toBe(HP - SNAP);
      const now2 = await signsOf(second);
      expect(fists(now2.beside(1))).toEqual([1]);
      const own = FOES.heeler.cycle[0]!.does.flatMap((d) => ("hit" in d ? [d.hit] : []))[0]!;
      expect(now2.next(1).filter((x) => x.glyph !== "grit")).toEqual([{ glyph: "hit", n: own + 1 }]);
      expect(second.run.hp - take(second, "endTurn:").state.run.hp).toBe(own + 1 + blow("heeler", 2, 1));
    },
  },
  "strength-lose": {
    says: "fact",
    shows: "The Hangman Express has 1 Strength from its move and 1 from the hook. The Hook Car falls and it has 1, and that stays and grows. A Vulture has 1 for the carriage another holds, until that one falls. A Heeler's never goes.",
    plays: [
      {
        setup: fightOf("a1_hangman", HANGMAN, [c("Rear", "brace"), ...spare(4), ...BLAST, ...spare(12, 5)]),
        script: [
          end("{Rear}@1"),
          now(strength("Engine", 1 + t.hangmanStep)),
          ...strikes("Hook"),
          now(foesAre("Engine"), strength("Engine", 1)),
          end(),
          now(strength("Engine", 2)),
        ],
      },
      {
        setup: fightOf("a3_birds", VULTURES, [c("Head", "headbutt"), ...spare(9), ...KILLER, ...spare(5, 10)]),
        script: [end("{Spare1}@1,{Head}@2"), end(), now(strength("VultureA", t.hangmanStep)), ...kill("VultureC"), now(foesAre("VultureA", "VultureB"), strength("VultureA", 0))],
      },
      { setup: fightOf("a1_heelers", HEELERS, spare(20)), script: [end(), now(strength("HeelerA", 1)), end(), now(strength("HeelerA", 2)), end(), now(strength("HeelerA", 3))] },
    ],
  },
  "hook-decoy": {
    says: "yes",
    shows: "With a Cinder at the back the hook takes the Cinder, and with a Brace there the Brace. The Headbutt ahead stays.",
    plays: [
      { setup: fightOf("a1_hangman", HANGMAN, [c("Head", "headbutt"), ...cinders(1), ...spare(8)]), script: [end("{Head}@1,{Ash1}@2"), now(seen("hook", [game.content.cards[CINDER]!.name]), car(1, "headbutt"), car(2, null))] },
      { setup: fightOf("a1_hangman", HANGMAN, [c("Head", "headbutt"), ...spare(9)]), script: [end("{Head}@1,{Spare1}@2"), now(seen("hook", [KINDS.brace.name]), car(1, "headbutt"), car(2, null))] },
    ],
  },
  "hook-stop": {
    says: "fact",
    shows: "The hook takes the back carriage on turns 1 and 3 and none on turn 2. With the Hook Car beaten on turn 2 it takes no second one. With a Cinder laid at the back for turn 3, it takes the Cinder.",
    plays: [
      {
        setup: hangmanWith(),
        script: [
          end("{Head}@1,{Rear}@2"),
          now(seen("hook", [KINDS.brace.name]), car(1, "headbutt"), car(2, null)),
          end(),
          now(seen("hook", [KINDS.brace.name]), car(1, "headbutt")),
          end(),
          now(seen("hook", [KINDS.brace.name, KINDS.headbutt.name]), car(1, null)),
        ],
      },
      {
        setup: hangmanWith(),
        script: [aim(1), end("{Head}@1,{Rear}@2"), ...strikes("Hook"), now(foesAre("Engine")), end(), end(), now(seen("hook", []), car(1, "headbutt"))],
      },
      {
        setup: hangmanWith(),
        script: [end("{Head}@1,{Rear}@2"), end(), end("{Ash1}@2"), now(seen("hook", [KINDS.brace.name, game.content.cards[CINDER]!.name]), car(1, "headbutt"), car(2, null))],
      },
    ],
  },
  "hook-back": {
    says: "yes",
    shows: "The Hook Car felled drops the Headbutt it took into the discard pile, or both cards it has taken by turn 4. With the Hangman Express felled first the fight is won, and the card is in the deck.",
    plays: [
      {
        setup: fightOf("a1_hangman", HANGMAN, [c("Rear", "headbutt"), ...spare(4), ...BLAST, ...spare(12, 5)]),
        script: [
          aim(1),
          end("{Rear}@1"),
          now(seen("hook", [KINDS.headbutt.name])),
          ...strikes("Hook"),
          now(events("drop:1"), seen("hook", []), pile("discard", "Spare1", "Spare2", "Spare3", "Spare4", "Coal", "Rear", "Strike")),
        ],
      },
      {
        setup: hangmanWith(4),
        script: [aim(1), end("{Head}@1,{Rear}@2"), end(), end(), now(seen("hook", [KINDS.brace.name, KINDS.headbutt.name])), ...strikes("Hook"), now(events("drop:2"), seen("hook", []))],
      },
      { setup: hookedThenWon, script: [end("{Rear}@1"), now(seen("hook", [KINDS.headbutt.name])), ...kill("Engine"), now(ended("victory"), inDeck("Rear", true))] },
    ],
  },
  "hook-both": {
    says: "no",
    shows: "The Hangman Express felled with the Hook Car standing, the fight is won. The Hook Car felled first, the Hangman Express fights on.",
    plays: [
      { setup: hookedThenWon, script: [end("{Rear}@1"), now(foesAre("Engine", "Hook")), ...kill("Engine"), now(ended("victory"), turn(2))] },
      { setup: fightOf("a1_hangman", HANGMAN, [...BLAST, ...spare(12)]), script: [...strikes("Hook"), now(foesAre("Engine")), end(), now(hp(HP - blow("hangman", 1)), foesAre("Engine"))] },
    ],
  },
  "queen-bet": {
    says: "fact",
    shows: "Dealt her bet to the point, she loses as much again and hits nobody. Dealt one less, she hits for the bet.",
    run: () => {
      const s = river(BET);
      expect([hers(s).hp, s.run.hp]).toEqual([healthOf("riverboat_queen") - 2 * BET, HP]);
      const short = river(BET - 1);
      expect([hers(short).hp, short.run.hp]).toEqual([healthOf("riverboat_queen") - BET + 1, HP - BET]);
    },
  },
  "queen-block": {
    says: "fact",
    shows: "A Headbutt that takes her to two thirds with her bet not met calls it off, and she bets on Block, a step above her first bet. As much Block as that when the turn ends costs her as much health and no hit lands. With 1 Block she hits for the bet less that 1. Where a Highball takes her there, she does neither, whatever the Block, and the same bet is there the turn after.",
    run: () => {
      const there = changesAt(healthOf("riverboat_queen"));
      const start = edit(buildExampleState(game, fightOf("a1_queen", QUEEN, [...many("Head", "headbutt", 5), ...spare(25)])), (es, t) => {
        const her = es.enc.enemies[0]!;
        her.hp = there + HEADBUTT;
        t.fight.notes[`betMark:${her.uid}`] = her.hp;
      }, game);
      const played = take(start, `play:${Object.values(start.run.deck)[0]!.uid}:e1`).state;
      const second = BET + QUEENS_STEP;
      expect([hers(start), hers(played)]).toEqual([{ hp: there + HEADBUTT, on: "damage", bet: BET, count: 0 }, { hp: there, on: "block", bet: second, count: 0 }]);
      const after = (block: number) => take(edit(played, (es) => void (es.enc.player.block = block), game), "endTurn:").state;
      const [met, less] = [after(second), after(1)];
      expect([hers(met), met.run.hp]).toMatchObject([{ hp: there - second, on: "block", bet: 2 * second }, HP]);
      expect([hers(less), less.run.hp]).toMatchObject([{ hp: there, on: "block", bet: second + QUEENS_STEP }, HP - (second - 1)]);
      // A Headbutt coupled and the Highball after it take her there, and it activates once more as the next turn starts.
      const near = (block: number) => edit(start, (es, t) => {
        const her = es.enc.enemies[0]!;
        her.hp = t.fight.notes[`betMark:${her.uid}`] = there + 1;
        es.enc.player.block = block;
      }, game);
      for (const block of [0, second]) {
        const pulled = take(near(block), `endTurn:${Object.values(start.run.deck)[0]!.uid}@1:hb`).state;
        expect([hers(pulled), pulled.run.hp]).toMatchObject([{ hp: there + 1 - 3 * BUTT, on: "block", bet: second }, HP]);
      }
    },
  },
  "queen-next": {
    says: "fact",
    shows: "Met twice, she bets four times her first. Then not met, she starts again a step above her first start. Never met, she climbs by the step, and by more from the fifth bet on.",
    run: () => {
      expect([hers(river(BET)).bet, hers(river(BET, 2 * BET)).bet, hers(river(BET, 2 * BET, 0)).bet]).toEqual([2 * BET, 4 * BET, BET + QUEENS_STEP]);
      let s = river();
      const starts = Array.from({ length: 6 }, () => hers((s = take({ ...s, run: { ...s.run, hp: 999, maxHp: 999 } }, "endTurn:").state)).bet);
      const steps = starts.map((n, i) => n - (starts[i - 1] ?? BET));
      expect([steps[0], steps.at(-1)! > QUEENS_STEP]).toEqual([QUEENS_STEP, true]);
    },
  },
  "queen-counts": {
    says: "fact",
    shows: "A Headbutt played, one that activates as the turn starts and one on a Highball each count for what they deal. What she paid for the last bet leaves the count at nothing.",
    run: () => {
      const start = buildExampleState(game, fightOf("a1_queen", QUEEN, [...many("Head", "headbutt", 5), ...spare(25)]));
      const [a, b] = Object.values(start.run.deck).map((x) => x.uid);
      const played = take(start, `play:${a}:e1`).state;
      expect(hers(played).count).toBe(HEADBUTT);
      // It activates as it is coupled, on the pass of a Highball, and as the next turn starts, for the next bet.
      const [plain, pulled] = ["", ":hb"].map((notch) => hers(take(start, `endTurn:${b}@1${notch}`).state));
      expect([plain, pulled].map((x) => [healthOf("riverboat_queen") - x!.hp, x!.count])).toEqual([[2 * BUTT, BUTT], [3 * BUTT, BUTT]]);
      expect(hers(river(BET)).count).toBe(0);
    },
  },
  "queen-miss": {
    says: "no",
    shows: "Two Braces played, a bet that isn't met costs the bet less their Block, and the next is one step above her first and not double.",
    run: () => {
      const start = buildExampleState(game, fightOf("a1_queen", QUEEN, spare(30)));
      const [a] = Object.values(start.run.deck).map((x) => x.uid);
      const s = take(take(start, `play:${a}`).state, "endTurn:").state;
      expect([s.run.hp, hers(s).bet]).toEqual([HP - (BET - BRACE), BET + QUEENS_STEP]);
    },
  },
  "show-bottle": {
    says: "fact",
    shows: "One bottle on turn 1, two on turns 2 and 3, three from turn 4. Horsepower gives its energy and Eye-Opener draws its cards. One drunk on turn 1, his one hit lands twice.",
    run: () => {
      let s = showAt(1);
      const given = Array.from({ length: 6 }, () => {
        const n = bottlesIn(s).length;
        s = take({ ...s, run: { ...s.run, hp: 999, maxHp: 999 } }, "endTurn:").state;
        return n;
      });
      expect(given).toEqual([1, 2, 2, 3, 3, 3]);
      const start = showAt(1), one = drinks(start, 1), two = showAt(2);
      expect(handOf(one)).toHaveLength(handOf(start).length - 1 + BOTTLES.eye_opener.played[0][0].n);
      expect(energyOf(drinks(two, 1)) - energyOf(two)).toBe(BOTTLES.horsepower.played[0][0].n);
      expect([start, one].map((x) => HP - take(x, "endTurn:").state.run.hp)).toEqual([blow("medicine_show", 1), 2 * blow("medicine_show", 1)]);
    },
  },
  "show-left": {
    says: "fact",
    shows: "One left on turn 1 gives him 1 Strength, which he still has on turn 4, and each one left after it 1 more. The bottle is in no pile.",
    run: () => {
      const start = showAt(1), [mine] = bottlesIn(start);
      const after = take(start, "endTurn:").state;
      if (after.screen.screen !== "encounter") throw new Error("the fight is over");
      const { piles } = after.screen.enc;
      expect([strengthOf(start), strengthOf(after), strengthOf(showAt(4))]).toEqual([0, 1, 5]);
      expect([...piles.hand.map((h) => h.uid), ...piles.discard, ...piles.unseen].includes(mine!)).toBe(false);
    },
  },
  "show-which": {
    says: "fact",
    shows: "On turn 1 a bottle costs one more hit. On turn 2 it costs three more, each with the Strength of the one left on turn 1. On turn 3 it costs no health, and he has twice the Block.",
    run: () => {
      const costs = (t: number): number => take(showAt(t), "endTurn:").state.run.hp - take(drinks(showAt(t), 1), "endTurn:").state.run.hp;
      const act = FOES.medicine_show.cycle[1]!.does.find((d) => "hit" in d) as { readonly times: number };
      expect([costs(1), costs(2) % act.times, costs(2) / act.times, costs(3)]).toEqual([blow("medicine_show", 1), 0, blow("medicine_show", 2) + 1, 0]);
      const blockOf = (s: GameState): number => (s.screen.screen === "encounter" ? s.screen.enc.enemies[0]!.block : 0);
      const [plain, twice] = [showAt(3), drinks(showAt(3), 1)].map((s) => blockOf(take(s, "endTurn:").state));
      expect([plain! > 0, twice]).toEqual([true, 2 * plain!]);
    },
  },
  "show-keep": {
    says: "no",
    shows: "No place on the train takes one, and one left in the hand is not there on the next turn.",
    run: () => {
      const start = showAt(1), [mine] = bottlesIn(start);
      expect(legalActions(game, start).map((l) => l.key).filter((k) => k.includes(`${mine}@`))).toEqual([]);
      expect(handOf(take(start, "endTurn:").state)).not.toContain(mine);
    },
  },
  "furnace-pan": {
    says: "fact",
    shows: "With no Highball it drops its Cinders on turns 1 and 4, and has 1 Strength for each beside what it gains by its moves. A Highball drops one more, and it hits 1 harder that turn.",
    plays: [
      { setup: fightOf("a2_furnace", FURNACE, spare(30), { hp: 900 }), script: [end(), now(lyingAre(LUMPS), strength("Furnace", LUMPS + GAINS)), end(), now(lyingAre(LUMPS)), end(), now(lyingAre(LUMPS)), end(), now(lyingAre(2 * LUMPS))] },
      { setup: fightOf("a2_furnace", FURNACE, [c("Head", "headbutt"), ...spare(29)]), script: [end("{Head}@1:hb"), now(hp(HP - blow("bessemer", 1) - 1), lyingAre(LUMPS + 1), strength("Furnace", LUMPS + 1 + GAINS))] },
    ],
  },
  "furnace-cool": {
    says: "fact",
    shows: "Clinker's Rake burns one out of the discard pile, and it has 1 Strength less at once. When the draw pile runs out and they are shuffled in, it has none for them.",
    plays: [
      { setup: fightOf("a2_furnace", FURNACE, [...spare(5), c("Rake", "clinkers_rake"), ...spare(24, 6)]), script: [end(), now(lyingAre(LUMPS), strength("Furnace", LUMPS + GAINS)), play("Rake", "Furnace"), now(lyingAre(LUMPS - 1), strength("Furnace", LUMPS - 1 + GAINS))] },
      { setup: fightOf("a2_furnace", FURNACE, spare(10)), script: [end(), end(), now(lyingAre(0), strength("Furnace", 2 * GAINS + Math.floor((LUMPS + GAINS) / PRESS)))] },
    ],
  },
  "furnace-burst": {
    says: "fact",
    shows: "One Cinder short, it attacks. With enough it loses health for each, deals no damage, and they are gone. The next time it takes more.",
    run: () => {
      const { at, step, per } = FOES.bessemer.data.bursts!;
      const fed = (s: GameState, n: number): GameState => edit(s, (es) => dropCinders(es, n), game);
      const start = buildExampleState(game, fightOf("a2_furnace", FURNACE, spare(30)));
      const foeOn = (s: GameState) => (s.screen.screen === "encounter" ? s.screen.enc.enemies[0]!.hp : 0);
      const short = take(fed(start, at - 1), "endTurn:").state;
      expect([foeOn(short), short.run.hp]).toEqual([healthOf("bessemer"), HP - blow("bessemer", 1) - (at - 1)]);
      let s = take(fed(start, at), "endTurn:").state;
      expect([foeOn(s), s.run.hp, lyingIn(s)]).toEqual([healthOf("bessemer") - at * per, HP, 0]);
      const again = take(fed(s, at + step - 1), "endTurn:").state;
      expect(foeOn(again)).toBe(foeOn(s));
      s = take(fed(s, at + step), "endTurn:").state;
      expect(foeOn(s)).toBe(healthOf("bessemer") - at * per - (at + step) * per);
    },
  },
  "copies-hit": {
    says: "fact",
    shows: "A Slag Shot coupled on turn 1 is copied. On turn 2 it activates once, and half its damage comes back beside the foe's own number and Strength. A Headbutt played that turn adds nothing, and a train of Braces gives nothing back.",
    plays: [
      { setup: fightOf("a2_copies", WORKS, [c("Slag", "slag_shot"), ...spare(4), c("Head", "headbutt"), ...spare(24, 5)]), script: [end("{Slag}@1"), now(hp(HP - CASTS), seen("flatcars.0.copied", SLAG)), play("Head", "Works"), end(), now(hp(HP - CASTS - COPIES - 1 - SLAG / 2))] },
      { setup: fightOf("a2_copies", WORKS, spare(30)), script: [end("{Spare1}@1"), now(hp(HP - CASTS + BRACE_CAR)), end(), now(hp(HP - CASTS + BRACE_CAR - (COPIES + 1 - BRACE_CAR)))] },
    ],
  },
  "copies-highball": {
    says: "fact",
    shows: "A Highball on turn 1, when it casts, costs no health more than a plain end. One on turn 2 brings half of what it dealt back.",
    plays: [
      { setup: fightOf("a2_copies", WORKS, [c("Slag", "slag_shot"), ...spare(29)]), script: [end("{Slag}@1:hb"), now(hp(HP - CASTS)), end(), now(hp(HP - CASTS - COPIES - 1 - SLAG / 2))] },
      { setup: fightOf("a2_copies", WORKS, [c("Slag", "slag_shot"), ...spare(29)]), script: [end("{Slag}@1"), end(":hb"), now(hp(HP - CASTS - COPIES - 1 - (2 * SLAG) / 2))] },
    ],
  },
  "copies-gone": {
    says: "fact",
    shows: "Loose Coupling destroys the copied carriage, and nothing comes back. Wide open on turn 3 burns the train up as turn 4 ends, and the hit after it has nothing of the copies in it.",
    plays: [
      { setup: fightOf("a2_copies", WORKS, [c("Slag", "slag_shot"), ...spare(4), c("Loose", "loose_coupling"), ...spare(24, 5)]), script: [end("{Slag}@1"), play("Loose"), end(), now(hp(HP - CASTS - Math.max(0, COPIES + 1 - actOf("loose_coupling", "played", "block").n)))] },
      { setup: fightOf("a2_copies", WORKS, [c("Slag", "slag_shot"), ...spare(29)]), script: [end("{Slag}@1"), end(), end(":wo"), now(hp(HP - 2 * CASTS - 2 - COPIES - 1 - SLAG / 2)), end(), now(hp(HP - 2 * CASTS - 2 - 2 * COPIES - 1 - 3 - SLAG / 2))] },
    ],
  },
  "copies-new": {
    says: "fact",
    shows: "A Headbutt coupled on turn 2 has no copy as turn 3 starts, and has one as turn 4 does.",
    plays: [{ setup: fightOf("a2_copies", WORKS, [c("Slag", "slag_shot"), ...spare(4), c("Head", "headbutt"), ...spare(24, 5)]), script: [end("{Slag}@1"), end("{Head}@2"), now(seen("flatcars.0.copied", SLAG), seen("flatcars.1.copied", null)), end(), now(seen("flatcars.1.copied", BUTT))] }],
  },
  "table-reach": {
    says: "fact",
    shows: "A Headbutt on carriage 1 hits him and one on carriage 3 does not. A Steam Hammer on carriage 3 keeps the Heat a Coal Shovel made. A Headbutt played reaches him, and so does a carriage 3 that burns up.",
    plays: [
      { setup: fightOf("a3_devil_table", TABLE, [c("Head", "headbutt"), ...spare(29)]), script: [end("{Head}@1"), now(seen("beside", PLACES - 1), foeHp("Devil", healthOf("devil_table") - 2 * BUTTS))] },
      { setup: fightOf("a3_devil_table", TABLE, [c("Head", "headbutt"), ...spare(29)]), script: [end("{Head}@3"), now(foeHp("Devil", healthOf("devil_table")))] },
      { setup: fightOf("a3_devil_table", TABLE, [c("Shovel", "coal_shovel"), c("Hammer", "steam_hammer"), ...spare(28)]), script: [end("{Shovel}@1,{Hammer}@3"), now(seen("heat", 2 * actOf("coal_shovel", "coupled", "heat").n), foeHp("Devil", healthOf("devil_table")))] },
      { setup: fightOf("a3_devil_table", TABLE, [c("Head", "headbutt"), ...spare(29)]), script: [play("Head", "Devil"), now(foeHp("Devil", healthOf("devil_table") - actOf("headbutt", "played", "hit").n))] },
    ],
  },
  "table-more": {
    says: "fact",
    shows: "A Highball on turn 1 brings up a third place, and the Headbutt on it hits in that pass. Open Her Up does the same at once. Turns only ended leave one place.",
    plays: [
      { setup: fightOf("a3_devil_table", TABLE, [c("Head", "headbutt"), ...spare(29)]), script: [end("{Head}@3:hb"), now(seen("beside", PLACES + 1), foeHp("Devil", healthOf("devil_table") - 3 * BUTTS))] },
      { setup: fightOf("a3_devil_table", TABLE, [c("Open", "open_her_up"), ...spare(29)]), script: [play("Open"), now(seen("beside", PLACES + 1))] },
      { setup: fightOf("a3_devil_table", TABLE, spare(30), { hp: 900 }), script: [end(), end(), now(seen("beside", 1))] },
    ],
  },
  "table-dinner": {
    says: "fact",
    shows: "His dinner on an empty train costs his number once for each place: 1 where turn 1 is only ended, 3 where it Highballs.",
    plays: [
      { setup: fightOf("a3_devil_table", TABLE, spare(30)), script: [end(), now(hp(HP - DINNER * (PLACES - 1)))] },
      { setup: fightOf("a3_devil_table", TABLE, spare(30)), script: [end(":hb"), now(hp(HP - DINNER * (PLACES + 1)))] },
    ],
  },
  "table-fork": {
    says: "fact",
    shows: "With 3 places beside him as turn 2 starts, ending it loses her the Headbutt on carriage 2, and a Highball the one on carriage 3.",
    plays: [
      { setup: fightOf("a3_devil_table", TABLE, [c("Two", "headbutt"), c("Three", "headbutt"), ...spare(28)], { hp: 900 }), script: [end("{Two}@2,{Three}@3:hb"), end(), now(car(2, null), car(3, "headbutt"))] },
      { setup: fightOf("a3_devil_table", TABLE, [c("Two", "headbutt"), c("Three", "headbutt"), ...spare(28)], { hp: 900 }), script: [end("{Two}@2,{Three}@3:hb"), end(":hb"), now(car(2, "headbutt"), car(3, null))] },
    ],
  },
  "table-half": {
    says: "fact",
    shows: "A Headbutt that takes him to half on turn 1, when his dinner is served, costs him the dinner: ending the turn takes no health off her, and all her places are beside him. The fork, the gravy and then the dinner come on the next three turns, and he drops back no second time.",
    run: () => {
      const half = Math.floor(healthOf("devil_table") / 2);
      const start = edit(buildExampleState(game, fightOf("a3_devil_table", TABLE, [...many("Head", "headbutt", 5), ...spare(25)], { hp: 900 })), (es) => void (es.enc.enemies[0]!.hp = half + HEADBUTT), game);
      const played = take(start, `play:${Object.values(start.run.deck)[0]!.uid}:e1`).state;
      const ends = [0, 0, 0, 0].reduce<GameState[]>((xs) => [...xs, take(xs.at(-1)!, "endTurn:").state], [played]);
      const all = trainIn(start, game).flatcars;
      expect(ends.map((s) => trainIn(s, game).fight.notes["beside"] ?? PLACES)).toEqual([PLACES, ...[0, 1, 2, 3].map((n) => Math.max(1, all - n))]);
      const costs = ends.slice(1).map((s, i) => ends[i]!.run.hp - s.run.hp);
      expect([costs[0], costs[3]! > DINNER * Math.max(1, all - 3)]).toEqual([0, true]);
    },
  },
  "vulture-bag": {
    says: "fact",
    shows: "A Brace at the front gained Block and a Headbutt behind it none: the Vulture takes the Brace. Of two Headbutts it takes the back one. Its blow the turn after is its hardest, and its fall drops the card into the discard pile.",
    plays: [
      {
        setup: fightOf("a3_birds", VULTURES, [c("Head", "headbutt"), ...spare(9), ...KILLER, ...spare(5, 10)]),
        script: [
          end("{Spare1}@1,{Head}@2"),
          now(car(1, "brace"), car(2, "headbutt")),
          end(),
          // 1 more for the one it holds, and 1 for the one the bird before it takes first this turn.
          now(car(1, null), car(2, "headbutt"), { check: "intent", actor: "VultureC", is: `Main Course: ${blow("vulture", 3, 2) + 2 * t.hangmanStep} damage and gains 2 Strength` }),
          ...kill("VultureC"),
          now(foesAre("VultureA", "VultureB"), events("drop:1"), pile("discard", ...["Spare2", "Spare3", "Spare4", "Spare5", "Spare6", "Spare7", "Spare8", "Spare9"], "#21", "Steam", "Coal", "Boiler1", "Boiler2", "Spare1", "Firebox")),
        ],
      },
      { setup: fightOf("a3_birds", VULTURES, [c("Head", "headbutt"), c("Butt", "headbutt"), ...spare(14)]), script: [end("{Head}@1,{Butt}@2"), end(), now(car(1, "headbutt"), car(2, null))] },
    ],
    run: async () => {
      const hits = FOES.vulture.cycle.map((m) => m.does.flatMap((d) => ("hit" in d ? [d.hit * (d.times ?? 1)] : [0]))[0]!);
      expect(hits.indexOf(Math.max(...hits))).toBe(hits.indexOf(0) + 1);
    },
  },
  "model-win": {
    says: "no",
    shows: "The Town falls with its model at full health, and the model goes with it. The house it threw as it fell comes down, the train runs into it, and the fight is won.",
    plays: [{ setup: fightOf("a2_town", THROWN, [...spare(5), ...KILLER, ...spare(11, 6)]), script: [end(), now(foesAre("Town", "Model1"), foeHp("Model1", FIRST_MODEL)), ...kill("Town"), now(foesAre("House"), events(`throw:${HOUSE}`, "sendOff:1")), end(), now(foesAre("House")), end(), now(ended("victory"))] }],
  },
  "model-reach": {
    says: "fact",
    shows: "The pass hits the model in the way. A Headbutt played at the Town hits it, and Powder Car played hits both.",
    plays: [
      {
        setup: fightOf("a2_town", MODELS, [c("Head", "headbutt"), ...spare(4), c("Card", "headbutt"), c("Powder", "powder_car"), ...spare(8, 5)]),
        script: [
          end("{Head}@1,{Spare1}@2"),
          now(foeHp("Town", townAfter(1) - BUTT), foeHp("Model1", FIRST_MODEL - BUTT)),
          play("Card", "Town"),
          now(foeHp("Town", townAfter(1) - BUTT - HEADBUTT), foeHp("Model1", FIRST_MODEL - BUTT)),
          play("Powder"),
          now(foeHp("Town", townAfter(1) - BUTT - HEADBUTT - POWDER), foeHp("Model1", FIRST_MODEL - BUTT - POWDER)),
        ],
      },
    ],
  },
  "town-crane": {
    says: "fact",
    shows: `Over the Town the page draws the crane with the health of the model it builds, which it pays out of its own, beside its two hits: ${SHELL} on you, and the ${SHELL} for your back carriage on you too while there is none. With two models standing it draws the hits alone, and builds none.`,
    plays: [
      {
        // With no carriage to hit, both shells land on you.
        setup: fightOf("a2_town", MODELS, spare(20)),
        script: [
          ...guard(1),
          end(),
          now(foesAre("Town", "Model1"), foeHp("Town", townAfter(1)), hp(HP - (2 * SHELL - 3 * BRACE))),
          ...guard(6),
          end(),
          now(foesAre("Town", "Model1", "Model2"), foeHp("Town", townAfter(2)), hp(BY_TURN_3)),
          ...guard(11),
          end(),
          now(foesAre("Town", "Model1", "Model2"), foeHp("Town", townAfter(2))),
        ],
      },
    ],
    run: async () => {
      let s = buildExampleState(game, fightOf("a2_town", { Town: 1 }, spare(15)));
      const { hp: first, step: more } = FOES.company_town.data.town!;
      const health = (x: typeof s): number => (x.screen.screen === "encounter" ? x.screen.enc.enemies[0]!.hp : 0);
      for (const model of [first, first + more, null]) {
        const signs = await signsOf(s);
        expect(signs.next(1)).toEqual([...(model === null ? [] : [{ glyph: "build", n: model }]), { glyph: "hit", n: SHELL }, { glyph: "hit", n: SHELL }]);
        if (model === null) break;
        const then = take(s, "endTurn:").state;
        expect(health(s) - health(then)).toBe(model);
        s = then;
      }
    },
  },
  "town-house": {
    says: "fact",
    shows: `One turn's cards take the Town from full health to nothing. Its house stands there with ${HOUSE}, no card can be aimed at it before it is down, and the fight goes on. The turn after, cards that fell it win the fight; with none played it hits you for all of that, and the fight is won too.`,
    plays: [
      { setup: fightOf("a2_town", THROWN, [...spare(5), ...KILLER, ...spare(2, 6), ...KILLER.map((d) => ({ ...d, label: `${d.label}2` }))]), script: [end(), ...kill("Town"), now(foesAre("House"), foeHp("House", HOUSE)), end(), ...["Steam2", "Coal2", "Boiler12", "Boiler22"].map((x) => play(x)), play("Firebox2", "House"), now(ended("victory"))] },
      { setup: fightOf("a2_town", THROWN, [...spare(5), ...KILLER, ...spare(11, 6)]), script: [...guard(1), end(), ...kill("Town"), end(), now(hp(HP - (2 * SHELL - 3 * BRACE)), foeHp("House", HOUSE)), end(), now(ended("victory"), hp(HP - (2 * SHELL - 3 * BRACE) - HOUSE + eco.healAfterCase.regular))] },
    ],
  },
  "smoke-see": {
    says: "fact",
    shows: "The Drovers' intent is hidden until a card hits them, hidden again next turn when nothing does, and shown on a turn a carriage's hit lands in the pass.",
    plays: [
      {
        setup: fightOf("a3_drovers", DROVE, [c("Card", "headbutt"), c("Head", "headbutt"), ...spare(18)]),
        script: [now(hidden), play("Card", "Drovers"), now({ check: "incoming", is: blow("drover", 1) }), end(), now(hidden)],
      },
      { setup: fightOf("a3_drovers", DROVE, [c("Card", "headbutt"), c("Head", "headbutt"), ...spare(18)]), script: [end("{Head}@1"), now({ check: "incoming", is: blow("drover", 2) })] },
    ],
  },
  // ---- the run ---------------------------------------------------------------------------------------------------------------
  "berth-first": {
    says: "yes",
    shows: "The Berth's Headbutt, last in the pile, stands coupled on carriage 1 for nothing beside a whole hand, and hits the Town in the first pass.",
    plays: [
      {
        setup: fightOf("a2_model", ONE, [c("Head", "headbutt"), ...spare(9)], berthOn(1, [...spare(9), c("Head", "headbutt")].map((d) => d.label))),
        script: [now({ check: "turn", is: 1 }, car(1, "headbutt"), energy(eco.energy), foeHp("One", healthOf("model_one") - BUTT), { check: "hand", is: ["Spare1", "Spare2", "Spare3", "Spare4", "Spare5"] })],
      },
    ],
  },
  "berth-loose": {
    says: "no",
    shows: `The Berth's Headbutt is destroyed on turn 1. Drawn again, it stays in the hand, and costs ${KINDS.headbutt.cost[0]} to lay. The fight won, the next one starts with it coupled.`,
    plays: [
      {
        setup: fightOf("a2_committee", COMMITTEE, [c("Head", "headbutt"), ...spare(4)], berthOn(1)),
        script: [
          now(car(1, "headbutt")),
          end(),
          now(car(1, null), canPlay("Head", true), can("{Head}@1", true)),
          play("Spare1"),
          play("Spare2"),
          play("Spare3"),
          now(energy(0), can("{Head}@1", false)),
        ],
      },
    ],
    run: () => {
      const s = buildExampleState(game, fightOf("a2_committee", COMMITTEE, [c("Head", "headbutt"), ...spare(4)], berthOn(1)));
      expect(fightTrain(s).cars).toEqual({ "1": 1 });
      const lost = take(s, "endTurn:").state;
      expect(fightTrain(lost).cars).toEqual({});
      expect(fightTrain(stopAt(winFight(lost).state, "fight")).cars).toEqual({ "1": 1 });
    },
  },
  "berth-sold": {
    says: "fact",
    shows: "The shop takes the Berth's card out of the deck. The train then offers the Berth to each card left, and the one chosen starts the next fight coupled on the carriage chosen for it.",
    run: () => {
      const won = afterFight(HP, { ...berthOn(1), gold: eco.removal.base });
      const offers = (s: GameState): string[] => Object.values(s.run.deck).flatMap((x) => (x !== undefined && legal(s, `mech:${TRAIN}:berth:${x.uid}`) ? [String(x.uid)] : []));
      const shop = stopAt(won, "shop");
      expect(offers(won)).toEqual([]);
      const without = take(shop, "removeCard:1").state;
      const board = without.screen.screen === "fence" ? take(without, "leaveFence").state : without;
      const open = offers(board);
      expect(open.length).toBeGreaterThan(0);
      const chosen = take(take(board, `mech:${TRAIN}:berth:${open[0]}`).state, `mech:${TRAIN}:berth_2:${open[0]}`).state;
      expect(offers(chosen)).toEqual([]);
      expect(fightTrain(stopAt(chosen, "fight")).cars).toEqual({ "2": Number(open[0]) });
    },
  },
  "water-heal": {
    says: "fact",
    shows: `A station heals a third of 80 on Regular and on Hard. A fight heals its number. Act 1's boss heals the rest on Regular and ${eco.bossHealMissing.hard / 100}% of it on Hard, where a fight heals less.`,
    run: () => {
      const third = Math.floor(HP / 3);
      const healed = { regular: 0, hard: 0 };
      for (const difficulty of ["regular", "hard"] as const) {
        const won = afterFight(20, {}, difficulty);
        healed[difficulty] = won.run.hp - 20;
        expect(healed[difficulty]).toBe(eco.healAfterCase[difficulty]);
        const at = stopAt(won, "water");
        expect(take(at, "offDuty:rest").state.run.hp).toBe(won.run.hp + third);
      }
      expect(healed.hard).toBeLessThan(healed.regular);
      for (const difficulty of ["regular", "hard"] as const) {
        const won = winFight(stopAt(afterFight(20, {}, difficulty), LAST_STOP)).state;
        const next = take(take(won, "leaveRelic").state, "skipCard").state;
        expect([won.run.act, next.run.act]).toEqual([1, 2]);
        const lost = HP - won.run.hp;
        expect(next.run.hp - won.run.hp).toBe(difficulty === "regular" ? lost : Math.floor((lost * eco.bossHealMissing.hard) / 10000));
      }
    },
  },
  "water-better": {
    says: "fact",
    shows: "At a station the engine shed makes one Headbutt better and ends the stop with no health healed. The Headbutt is still better in the next fight.",
    run: () => {
      const at = stopAt(afterFight(20), "water");
      expect([legal(at, "offDuty:rest"), legal(at, "offDuty:study")]).toEqual([true, true]);
      const shed = take(at, "offDuty:study").state;
      const done = take(shed, "upgrade:1").state;
      expect([done.run.deck[1 as CardUid]!.tier, done.run.deck[2 as CardUid]!.tier]).toEqual([1, 0]);
      expect(done.run.hp).toBe(at.run.hp);
      expect([legal(done, "offDuty:rest"), legal(done, "upgrade:2")]).toEqual([false, false]);
      const next = winFight(stopAt(done, "fight")).state;
      expect(next.run.deck[1 as CardUid]!.tier).toBe(1);
    },
  },
  "shop-remove": {
    says: "fact",
    shows: "The shop takes one card for its price and no second one that visit. The next visit costs more. It buys one card a visit for half its price, but none you started with.",
    run: () => {
      const { base, step } = eco.removal;
      const won = afterFight(HP, { gold: 1000 });
      const shop = stopAt(won, "shop");
      const once = take(shop, "removeCard:1").state;
      expect([once.run.deck[1 as CardUid], shop.run.gold - once.run.gold]).toEqual([undefined, base]);
      expect([legal(shop, "removeCard:2"), legal(once, "removeCard:2")]).toEqual([true, false]);
      const again = stopAt(take(once, "leaveFence").state, "shop");
      const twice = take(again, "removeCard:2").state;
      expect([twice.run.deck[2 as CardUid], again.run.gold - twice.run.gold]).toEqual([undefined, base + step]);
      // The deck of this run is ten starters, and she buys none of them: one of her own, bought, she buys back at half.
      const buys = (at: GameState): string[] => legalActions(game, at).map((l) => l.key as string).filter((k) => k.startsWith(`mech:${TRAIN}:road:sell/`));
      expect(buys(shop)).toEqual([]);
      const own = take(shop, legalActions(game, shop).find((l) => l.key.startsWith("buyCard:"))!.key).state;
      expect(buys(own)).toHaveLength(1);
      const card = own.run.deck[Number(buys(own)[0]!.split("/")[1]) as CardUid]!;
      const sold = take(own, buys(own)[0]!).state;
      const price = eco.cardPrice[game.content.cards[card.card]!.rarity as keyof typeof eco.cardPrice];
      expect([sold.run.deck[card.uid], sold.run.gold - own.run.gold]).toEqual([undefined, Math.ceil(price / 2)]);
      expect(buys(sold)).toEqual([]);
    },
  },
  "hard-what": {
    says: "fact",
    shows: `In every fight of Acts 1 and 2 the foes have more health on Hard, in none of Act 3 less, and each hit of the first turn does more; from Act 2 on some fights bring more foes, and some foes have words of their own there. A fight heals ${eco.healAfterCase.hard} for ${eco.healAfterCase.regular}, the way to the next act less than all, and a Hard run starts with an Ear Tag.`,
    run: () => {
      for (const [room, foes] of Object.entries(ROOMS)) {
        const dealt = (difficulty: Difficulty): { readonly health: number; readonly lost: number } => {
          const s = buildExampleState(game, fightOf(room as FightKey, Object.fromEntries(foes.map((_, i) => [`Foe${i + 1}`, i + 1])), spare(10), { difficulty }));
          const more = foes.map((k) => (difficulty === "hard" ? HARD : FOES)[k]).find((f) => f.data.behind !== undefined);
          return { health: (s.screen.screen === "encounter" ? s.screen.enc.enemies : []).reduce((n, e) => n + e.maxHp, more === undefined ? 0 : more.data.behind! * more.hp), lost: s.run.hp - take(s, "endTurn:").state.run.hp };
        };
        const [plain, hard] = [dealt("regular"), dealt("hard")];
        const { act, onHard } = FIGHTS[room as FightKey];
        expect(hard.health, room).toBeGreaterThanOrEqual(plain.health + (act < 3 || onHard !== undefined ? 1 : 0));
        expect(act === 1 && onHard !== undefined, room).toBe(false);
        // Every hit of the first turn, on an empty train: each foe's, from the move it starts on.
        const hits = foes.map((k, i) => {
          const f = FOES[k];
          const moves = [f.waits, f.first, ...f.cycle].flatMap((m) => (m === undefined ? [] : [m]));
          return moves[startOf(k, foes.slice(0, i).filter((x) => x === k).length)]!.does.reduce((n, d) => n + ("hit" in d ? (d.times ?? 1) : 0), 0);
        });
        expect(hard.lost - plain.lost, room).toBeGreaterThanOrEqual(hits.reduce((n, x) => n + x, 0));
      }
      const more = FOE_KEYS.filter((k) => traitsOf(HARD[k].data).length > traitsOf(FOES[k].data).length);
      expect([more.length > 0, more.filter((k) => FOES[k].act === 1)]).toEqual([true, []]);
      const healed = (difficulty: Difficulty) => {
        const won = afterFight(20, {}, difficulty);
        const boss = winFight(stopAt(won, LAST_STOP)).state;
        return [won.run.hp - 20, HP - toNextAct(boss).run.hp];
      };
      const [plain, hard] = [healed("regular"), healed("hard")];
      expect([plain[0]! > hard[0]!, plain[1], hard[1]! > 0]).toEqual([true, 0, true]);
      const tags = (difficulty: Difficulty): number => cardsOf(newRun(game, { seed: seed(1), difficulty }), game.content.hardJunk).length;
      expect([game.content.cards[game.content.hardJunk]!.name, tags("regular"), tags("hard")]).toEqual(["Ear Tag", 0, 1]);
    },
  },
  "run-saved": {
    says: "yes",
    shows: "A run begun and played into its first fight, its page closed after three presses there and another opened: the title offers the run, and CONTINUE opens the same fight at the same moment.",
    run: async () => {
      const stop = (legal: readonly string[]): string => legal.find((k) => k.startsWith("play:")) ?? legal.find((k) => k.startsWith("lay:")) ?? legal[0]!;
      const { left, offered, back } = await closedAndOpened(4, stop);
      expect((left as { readonly inner: { readonly screen: { readonly view: string } } }).inner.screen.view).toBe("encounter");
      expect(offered).toBe(true);
      expect(back).toEqual(left);
    },
  },
  "deck-start": {
    says: "fact",
    shows: "A new run's deck on Regular and on Hard. On Hard the Ear Tag can't be played, and the shop takes any card but that one.",
    run: () => {
      const names = (difficulty: Difficulty): string[] => deckCards(newRun(game, { seed: seed(1), difficulty }).run).map((x) => game.content.cards[x.card]!.name).sort();
      const five = (k: CardKey): string[] => Array.from({ length: 5 }, () => KINDS[k].name);
      expect(names("regular")).toEqual([...five("brace"), ...five("headbutt")].sort());
      const tag = game.content.cards[game.content.hardJunk]!;
      expect(names("hard")).toEqual([...names("regular"), tag.name].sort());
      const run = newRun(game, { seed: seed(1), difficulty: "hard" });
      const uid = cardsOf(run, tag.id as string)[0]!;
      const start = { ...run, run: { ...run.run, gold: 999 } };
      const takes = (s: GameState): string[] => observe(game, s).legal.map((l) => l.key).filter((k) => k.startsWith("removeCard:"));
      const shop = stopAt(winFight(start).state, "shop");
      expect(takes(shop).length).toBeGreaterThan(0);
      expect(takes(shop)).not.toContain(`removeCard:${uid}`);
    },
  },
  "map-unknown": {
    says: "fact",
    shows: "The maps of ten runs: a stop shown as Unknown says nothing of itself until it is reached. There it lists what may be done, each with what it gives, and rolling on changes nothing.",
    run: () => {
      for (let n = 1; n <= 10; n++)
        for (const act of [1, 2, 3]) {
          const s = cloneState(firstFight(newRun(game, { seed: seed(n), difficulty: "regular" })));
          s.run.act = act as 1 | 2 | 3;
          s.run.map = makeMap(game, s.run);
          const seen = observe(game, s).run.map!;
          const unknown = seen.stops.filter((x) => x.kind === UNKNOWN_STOP);
          expect(unknown.length, `run ${n}, act ${act}`).toBeGreaterThan(0);
          for (const x of unknown) expect([x.name, x.says]).toEqual([undefined, ""]);
          expect(seen.kinds[UNKNOWN_STOP]).toBe("Unknown");
          const there = stopAt(s, "unknown");
          const { hub } = observe(game, there).screen as { readonly hub: readonly { readonly name: string; readonly gives?: string }[] };
          expect(hub.length).toBeGreaterThan(1);
          for (const h of hub.slice(0, -1)) expect(h.gives).toMatch(/\.$/);
          const left = take(there, observe(game, there).legal.at(-1)!.key).state;
          expect([deckCards(left.run), left.run.gold, left.run.hp]).toEqual([deckCards(s.run), there.run.gold, there.run.hp]);
        }
    },
  },
  "run-long": {
    says: "fact",
    shows: "A run walked to its end: twelve stops taken in each of three acts, the last a boss, and the run is won when the third falls. On every sheet of ten seeds each way on goes one row on, so no line is shorter or longer.",
    run: () => {
      let s = newRun(game, { seed: seed(1), difficulty: "regular" });
      const taken: number[] = [];
      for (const act of [1, 2, 3]) {
        expect(s.run.act).toBe(act);
        const won = beatBoss(s).state;
        taken.push(won.run.map!.taken.length);
        expect(game.content.cases[won.run.lastEncounter!.case]!.tier).toBe("boss");
        s = toNextAct(won);
      }
      expect(taken).toEqual([12, 12, 12]);
      expect(s.screen).toMatchObject({ screen: "over", result: "won" });
      for (let n = 1; n <= 10; n++)
        for (const act of [1, 2, 3] as const) {
          const { stops } = makeMap(game, { ...initialRun(game, { seed: seed(n), difficulty: "regular" }), act }, act);
          const row = new Map(stops.map((x) => [x.id, x.row]));
          expect(stops.filter((x) => x.to.some((to) => row.get(to) !== x.row + 1) || (x.to.length === 0 && x.row !== 11))).toEqual([]);
        }
    },
  },
  "moon-dark": {
    says: "fact",
    shows: "A Headbutt played on turn 1 deals him nothing, on turn 2 its number, on turn 3 twice that, and on turn 4 nothing again.",
    plays: [
      {
        setup: underMoon(c("HeadA", "headbutt"), c("HeadB", "headbutt"), c("HeadC", "headbutt"), c("HeadD", "headbutt")),
        script: [
          play("HeadA", "Devil"), now(foeHp("Devil", MOONS)), end(),
          play("HeadB", "Devil"), now(foeHp("Devil", MOONS - HEADBUTT)), end(),
          play("HeadC", "Devil"), now(foeHp("Devil", MOONS - 3 * HEADBUTT)), end(),
          play("HeadD", "Devil"), now(foeHp("Devil", MOONS - 3 * HEADBUTT)),
        ],
      },
    ],
  },
  "moon-save": {
    says: "fact",
    shows: "Turns only ended leave her the energy of each and every card of the hand, and once that is ten no other comes.",
    plays: [{ setup: underMoon(c("Head", "headbutt")), script: [now(hand("Head", "Spare1", "Spare2", "Spare3", "Spare4")), end(), now(energy(6), hand("Head", "Spare1", "Spare2", "Spare3", "Spare4", "Spare5", "Spare6", "Spare7", "Spare8", "Spare9")), end(), now(energy(9), hand("Head", "Spare1", "Spare2", "Spare3", "Spare4", "Spare5", "Spare6", "Spare7", "Spare8", "Spare9"))] }],
  },
  "moon-cards": {
    says: "fact",
    shows: "With no carriage to take his bite, it costs her as much more as the five cards she keeps come to, and one less with one played. The energy she keeps adds nothing.",
    plays: [
      { setup: underMoon(c("Head", "headbutt")), script: [end(), now(energy(6), hp(900 - BITE - 5 * KEPT))] },
      { setup: underMoon(c("Head", "headbutt")), script: [play("Head", "Devil"), end(), now(energy(5), hp(900 - BITE - 4 * KEPT))] },
    ],
  },
  "moon-when": {
    says: "fact",
    shows: "A Headbutt coupled at half moon with a Highball hits twice for its number, and as the next turn opens under the full moon once for double. Coupled with a Highball in the dark it does nothing in that pass.",
    plays: [
      { setup: underMoon(c("Head", "headbutt")), script: [end(), end("{Head}@1:hb"), now(foeHp("Devil", MOONS - (2 + 2) * BUTT))] },
      { setup: underMoon(c("Head", "headbutt")), script: [end("{Head}@1,{Spare1}@2:hb"), now(foeHp("Devil", MOONS - BUTT))] },
    ],
  },
  "moon-out": {
    says: "fact",
    shows: "Under the full moon a Headbutt takes him to half and no further, and the one after it takes nothing. His hit that turn is the full moon's. The next turn a Headbutt deals nothing, the one after its number, and the third twice that. Where the pass that opens a turn takes him there, a Headbutt deals nothing in that turn, and its number in the next.",
    run: () => {
      const half = Math.floor(MOONS / 2);
      const dark = buildExampleState(game, underMoon(...many("Head", "headbutt", 5)));
      const full = edit(take(take(dark, "endTurn:").state, "endTurn:").state, (es) => void (es.enc.enemies[0]!.hp = half + HEADBUTT), game);
      const him = (s: GameState): number => (s.screen.screen === "encounter" ? s.screen.enc.enemies[0]!.hp : 0);
      /** One Headbutt after another on him, as many as are said: what each takes. */
      const butts = (from: GameState, n: number): { readonly state: GameState; readonly takes: readonly number[] } =>
        Object.values(from.run.deck).slice(0, 5).filter((x) => from.screen.screen === "encounter" && from.screen.enc.piles.hand.some((h) => h.uid === x.uid)).slice(0, n).reduce<{ state: GameState; takes: readonly number[] }>((a, x) => { const next = take(a.state, `play:${x.uid}:e1`).state; return { state: next, takes: [...a.takes, him(a.state) - him(next)] }; }, { state: from, takes: [] });
      const out = butts(full, 2);
      const turns = [1, 2, 3].reduce<GameState[]>((xs) => [...xs, take(butts(xs.at(-1)!, xs.length === 1 ? 0 : 1).state, "endTurn:").state], [out.state]);
      expect([out.takes, turns.slice(1).flatMap((s) => butts(s, 1).takes)]).toEqual([[HEADBUTT, 0], [0, HEADBUTT, 2 * HEADBUTT]]);
      expect(out.state.run.hp - turns[1]!.run.hp).toBeGreaterThan(blow("devil_moon", 3));
      // Two coupled, the last of them for his bite; then the full moon opens with him a point over half.
      const [front, back] = Object.values(dark.run.deck).map((x) => x.uid);
      const opens = take(edit(take(dark, `endTurn:${front}@1,${back}@2`).state, (es) => void (es.enc.enemies[0]!.hp = half + 1), game), "endTurn:").state;
      expect([him(opens), butts(opens, 1).takes, butts(take(opens, "endTurn:").state, 1).takes]).toEqual([half, [0], [HEADBUTT]]);
    },
  },
  "moon-marks": {
    says: "yes",
    shows: "Semaphore flags him in the dark, and he keeps it.",
    plays: [{ setup: underMoon(c("Flag", "semaphore")), script: [play("Flag", "Devil"), now(flagged("Devil", actOf("semaphore", "played", "flag").n), foeHp("Devil", MOONS))] }],
  },
  "boss-last": {
    says: "fact",
    shows: "The last boss's moves come for seven turns in the order its page gives, and a pointer on him shows.",
    run: () => FIGHT_KEYS.filter((k) => FIGHTS[k].act === 3 && FIGHTS[k].tier === "boss").forEach(keepsItsOrder),
  },
  "fight-win": {
    says: "fact",
    shows: "One Heeler felled, the fight goes on; the second felled, it is won. The Town felled with its model standing, it is won once the house it threw is gone.",
    plays: [
      {
        setup: fightOf("a1_heelers", HEELERS, [...STRIKE, ...spare(4), ...STRIKE.map((d) => ({ ...d, label: `${d.label}2` })), ...spare(3, 5)]),
        script: [...strikes("HeelerA"), now(foesAre("HeelerB")), end(), play("Coal2"), now(foesAre("HeelerB")), play("Strike2", "HeelerB"), now(ended("victory"))],
      },
      { setup: fightOf("a2_town", THROWN, [...spare(5), ...KILLER, ...spare(11, 6)]), script: [end(), now(foesAre("Town", "Model1")), ...kill("Town"), now(foesAre("House")), end(), end(), now(ended("victory"))] },
    ],
  },
};
