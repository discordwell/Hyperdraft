// The proofs of the answers on the pages of what the train meets (wiki/questions.ts): Cinders and the ash, the turn,
// Block and a hit on a carriage, the foes and what they do, and the run's stops (test/helpers/proof.ts says how one is
// written).
//
// The fights, by what they leave alone: the Company Town touches nothing on its first turn and builds a model, whose
// Stamp lands on the second; the Drovers hit Daisy alone until their third move, a hit on the front carriage; each
// Committee Man's first move hits the front carriage; the Heelers' second hits the rear one; the Coyotes climb aboard
// and touch no carriage they don't stand on. A foe's hit is read with the Strength its earlier moves gave it (`blow`).

import { expect } from "vitest";
import type { CardUid, DeckEntry, Difficulty, ExampleSetup, GameState, Json, MechCheck, StopKind } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, UNKNOWN_STOP, buildExampleState, cloneState, createLog, deckCards, initialRun, legalAction, makeMap, newRun, observe, seed, standOnStop } from "../../../../packages/core/src/index.ts";
import { ROOMS } from "../../content/fights.ts";
import { FOES } from "../../content/foes.ts";
import { game } from "../../content/index.ts";
import type { CardKey, FightKey, FittingKey, FoeKey } from "../../content/keys.ts";
import { CINDER, FIGHTS, FIGHT_KEYS, fight, fitting, foe } from "../../content/keys.ts";
import { foeOrder } from "../../../../packages/wiki/src/behaviour.ts";
import { ashTuning } from "../../mechanics/ash/tuning.ts";
import { aimOf } from "../../mechanics/train/aim.ts";
import { KINDS } from "../../mechanics/train/cards.ts";
import { trainTuning } from "../../mechanics/train/tuning.ts";
import { terms } from "../../wiki/terms.ts";
import type { TrainRun } from "../../mechanics/types.ts";
import { ASH, TRAIN } from "../../mechanics/types.ts";
import { beatBoss, fightTrain, take, toNextAct, winFight } from "../helpers/chart-walk.ts";
import { addCard, fakeCtx, fakeFight, onFlatcar } from "../helpers/fake-port.ts";
import type { Play, Proofs, Step } from "../helpers/proof.ts";
import { DROVE, TOWN, actOf, c, can, canLayOver, car, couples, end, events, fightOf, fires, forecast, healthOf, heat, layOver, many, now, play, seen } from "../helpers/proof.ts";
import type { Sign } from "../helpers/signs.ts";
import { closedAndOpened, signsOf } from "../helpers/signs.ts";

const t = trainTuning(game);
const ash = ashTuning(game);
const eco = game.content.economy;
/** Daisy's health as each fight starts, unless its setup says otherwise. */
const HP = 80;

// ---- the pack's numbers ------------------------------------------------------------------------------------------------

/** What the hit of a foe's move takes on this turn (from 1), before Block: its number and the Strength its moves before it gave. */
function blow(k: FoeKey, turn: number): number {
  const f = FOES[k];
  const at = (i: number) => (f.first === undefined ? f.cycle[i % f.cycle.length]! : i === 0 ? f.first : f.cycle[(i - 1) % f.cycle.length]!);
  const hit = at(turn - 1).does.flatMap((d) => ("hit" in d ? [d.hit] : []))[0];
  if (hit === undefined) throw new Error(`${k}'s move on turn ${turn} hits nothing`);
  let grown = 0;
  for (let i = 0; i < turn - 1; i++) grown += at(i).grow ?? 0;
  return hit + grown;
}
/** The model's first hit, on the turn after the Town builds it. */
const STAMP = blow("town_model", 1);
const BUTT = actOf("headbutt", "coupled", "hit").n;
const SHOVEL = actOf("coal_shovel", "coupled", "heat").n;
const HEADBUTT = actOf("headbutt", "played", "hit").n;
const HEADBUTT_BETTER = actOf("headbutt", "played", "hit", 1).n;
const BRACE = actOf("brace", "played", "block").n;
const COW = actOf("cowcatcher", "played", "block").n;
const COW_BETTER = actOf("cowcatcher", "played", "block", 1).n;
const SHOVEL_BETTER = actOf("coal_shovel", "played", "heat", 1).n;
const BELLOWS_BETTER = actOf("bellows", "played", "heat", 1).n;
const COW_CAR = actOf("cowcatcher", "coupled", "block").n;
const BLOWS = actOf("blowdown", "played", "throw").n;
const HOPPER = actOf("ash_hopper", "coupled", "hit").n;
const HOPPER_PLAYED = actOf("ash_hopper", "played", "hit").n;
const HAMMER = actOf("steam_hammer", "coupled", "hit").n;
const CUT_ENERGY = actOf("cut_loose", "played", "energy").n;
/** The Block the Hangman Express gains with its second move. */
const STOKED = FOES.hangman.cycle[1]!.does.flatMap((d) => ("block" in d ? [d.block] : []))[0]!;
/** The Town's first two models as it builds them. */
const FIRST_MODEL = FOES.company_town.data.town!.hp;
const SHELL = FOES.company_town.data.town!.shell;
const SECOND_MODEL = FIRST_MODEL + FOES.company_town.data.town!.step;
/** The Town after Firebox Blast spends Bellows+'s and Coal Shovel+'s Heat, doubled: below its first model's health. */
const TOWN_LOW = healthOf("company_town") - 2 * (BELLOWS_BETTER + SHOVEL_BETTER) * actOf("firebox_blast", "played", "blast").per;

// ---- the setups and the checks -----------------------------------------------------------------------------------------

const cinders = (n: number, from = 1): DeckEntry[] => Array.from({ length: n }, (_, i) => ({ label: `Ash${i + from}`, card: CINDER, upgraded: false }));
const spare = (n: number, from = 1): DeckEntry[] => Array.from({ length: n }, (_, i) => c(`Spare${i + from}`, "brace"));
/** The fittings bolted on. */
const bolted = (...keys: FittingKey[]): Partial<ExampleSetup> => ({ relics: keys.map(fitting) });
/** A Berth holding the deck's card `uid` (its place in the deck, from 1), the deck dealt in `order` where that is stated. */
const berthOn = (key: FittingKey, uid: number, order?: readonly string[]): Partial<ExampleSetup> => ({
  ...bolted(key),
  mech: { [TRAIN]: { flatcars: t.startFlatcars, backCar: "home", berths: { [key]: uid } } satisfies TrainRun as unknown as Json },
  ...(order === undefined ? {} : { shuffles: [order] }),
});

const hp = (is: number) => ({ check: "hp", is }) as const;
const block = (is: number) => ({ check: "block", is }) as const;
const energy = (is: number) => ({ check: "energy", is }) as const;
const foeHp = (enemy: string, is: number) => ({ check: "enemyHp", enemy, is }) as const;
const enemyBlock = (enemy: string, is: number) => ({ check: "enemyBlock", enemy, is }) as const;
/** The Drovers' intent, hidden in the smoke. */
const hidden = { check: "intent", actor: "Drovers", is: "none" } as const;
const foesAre = (...are: string[]) => ({ check: "enemies", are }) as const;
const pile = (p: "draw" | "discard", ...is: string[]) => ({ check: "pile", pile: p, is }) as const;
const canPlay = (label: string, is: boolean) => ({ check: "canPlay", card: label, is }) as const;
const ended = (result: "victory" | "loss") => ({ check: "ended", result }) as const;
const inDeck = (label: string, is: boolean): MechCheck => ({ check: "inDeck", card: label, is });
const strength = (unit: string, is: number) => ({ check: "status", unit, status: "grit", is }) as const;
/** A foe's first `turns` moves as the line on it gives them (`foeOrder`): "It opens with A. After that its moves go in order: B, then C, then round again." */
function orderOf(line: string, turns: number): string[] {
  const names = (x: string | undefined): string[] => (x === undefined ? [] : x.split(", then "));
  const opener = names(/^It opens with (.+?)\. After that /.exec(line)?.[1]);
  const round = names(/moves go in order: (.+), then round again\.$/.exec(line)?.[1] ?? /does the same every turn: (.+)\.$/.exec(line)?.[1]);
  return Array.from({ length: turns }, (_, i) => opener[i] ?? round[(i - opener.length) % round.length]!);
}

/** Seven turns of a fight: every foe's moves come in the order its hover's line gives (behaviour.ts `foeOrder`). */
function keepsItsOrder(room: FightKey): void {
  const kinds = ROOMS[room];
  let s = buildExampleState(game, fightOf(room, Object.fromEntries(kinds.map((k, i) => [`${k}${i}`, i + 1])), spare(15)));
  s = { ...s, run: { ...s.run, hp: 999, maxHp: 999 } };
  const seen = kinds.map((): string[] => []);
  for (let turn = 0; turn < 7; turn++) {
    const { screen } = observe(game, s);
    if (screen.view !== "encounter") throw new Error(`${room} ended on turn ${turn}`);
    screen.enemies.slice(0, kinds.length).forEach((e, i) => seen[i]!.push(e.intent!.name));
    s = take(s, "endTurn:").state;
  }
  kinds.forEach((k, i) => expect(orderOf(foeOrder(game, game.content.enemies[foe(k)]!), 7), `${room}: ${k}`).toEqual(seen[i]));
}

/** The state as the foes have acted, before the next turn starts. */
const after = (...checks: Extract<Step, { readonly afterEnemyTurn: unknown }>["afterEnemyTurn"]): Step => ({ afterEnemyTurn: checks });
/** The Cinders in the draw pile and the hand. */
const cindersAre = (is: number): MechCheck => ({ check: "observed", id: ASH, at: "cinders", is });
const ashEvents = (...are: string[]): MechCheck => ({ check: "events", id: ASH, are });
/** A Cinder coupled on a flatcar (from 1). */
const deadOn = (flatcar: number): MechCheck => seen(`flatcars.${flatcar - 1}.card.key`, "cinder");
const boarded = (flatcar: number, is: boolean): MechCheck => seen(`flatcars.${flatcar - 1}.boarded`, is);
const sits = (flatcar: number, why: "boarder" | "drag" | null): MechCheck => seen(`flatcars.${flatcar - 1}.sits`, why);
const loose = (label: string, flatcar: number): string => `loose:0@${flatcar - 1}/${label}`;

const HEELERS = { HeelerA: 1, HeelerB: 2 };
const COMMITTEE = { ManA: 1, ManB: 2 };
const RUSTLERS = { Rustler: 1, Heeler: 2 };
const COYOTES = { CoyoteA: 1, CoyoteB: 2 };
const HANGMAN = { Engine: 1, Hook: 2 };
const INSPECTOR = { Inspector: 1 };
const BULL = { Bull: 1 };
const MODELS = { Town: 1, Model1: 2, Model2: 3 };

/** Damage enough for any foe of the pack's first two acts: 6 Heat, doubled twice for nothing, and all of it spent on the foe. */
const KILLER: readonly DeckEntry[] = [c("Bellows", "bellows", true), c("Boiler1", "runaway_boiler", true), c("Boiler2", "runaway_boiler", true), c("Blast", "firebox_blast", true)];
const kill = (foe: string): Step[] => [play("Bellows"), play("Boiler1"), play("Boiler2"), play("Blast", foe)];

/** The Hangman Express felled on turn 2 with a Headbutt on the hook, then the Hook Car on turn 3. */
const engineFirst = fightOf("a1_hangman", HANGMAN, [c("Rear", "headbutt"), ...spare(4), ...KILLER, ...spare(1, 5), ...many("Card", "headbutt", 3).map((d) => ({ ...d, upgraded: true })), ...spare(7, 6)]);
const engineFalls: readonly Step[] = [end("{Rear}@1"), ...kill("Engine")];
/** A Headbutt and a Brace to couple, and three better Headbutts for the Hook Car in this turn's hand, with a Cinder in turn 3's. */
const hangmanWith = (turn: 2 | 4 = 2): ExampleSetup => {
  const cards = many("Card", "headbutt", 3).map((d) => ({ ...d, upgraded: true }));
  const later = [...spare(2, 4), ...cinders(1), ...spare(4, 6)];
  return fightOf("a1_hangman", HANGMAN, [c("Head", "headbutt"), c("Rear", "brace"), ...spare(3), ...(turn === 2 ? [...cards, ...later] : [...spare(3, 10), ...later, ...cards]), ...spare(7, 13)]);
};
const hookFalls: readonly Step[] = [end(), play("Card1", "Hook"), play("Card2", "Hook"), play("Card3", "Hook")];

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

export const PROOFS: Proofs = {
  // ---- Cinders and the ash ----------------------------------------------------------------------------------------------
  "cinder-rid": {
    says: "fact",
    shows: `With two Cinders in hand: Ash Hopper and Spark Shower burn both, Clinker's Rake one; both laid with ${2 * t.layFloor} energy cost no health; held, each costs ${ash.burn}.`,
    plays: [
      ...(
        [
          ["ash_hopper", "Drovers", 0],
          ["spark_shower", null, 0],
          ["clinkers_rake", null, 1],
        ] as const
      ).map(
        ([key, target, left]): Play => ({
          setup: fightOf("a3_drovers", DROVE, [c("Burner", key), ...cinders(2), ...spare(7)]),
          script: [now(cindersAre(2)), play("Burner", target), now(cindersAre(left), hp(HP)), end(), now(hp(HP - blow("drover", 1) - left * ash.burn), cindersAre(0))],
        }),
      ),
      {
        setup: fightOf("a3_drovers", DROVE, [...cinders(2), ...spare(8)]),
        script: [
          play("Spare1"),
          now(energy(2 * t.layFloor), can("{Ash1}@1,{Ash2}@2", true)),
          end("{Ash1}@1,{Ash2}@2"),
          now(hp(HP - (blow("drover", 1) - BRACE)), deadOn(1), deadOn(2)),
        ],
      },
      {
        setup: fightOf("a3_drovers", DROVE, [...cinders(2), ...spare(8)]),
        script: [play("Spare1"), play("Spare2"), now(energy(t.layFloor), can("{Ash1}@1", true), can("{Ash1}@1,{Ash2}@2", false))],
      },
      {
        setup: fightOf("a3_drovers", DROVE, [...cinders(2), ...spare(8)]),
        script: [end(), after(hp(HP - blow("drover", 1))), now(hp(HP - blow("drover", 1) - 2 * ash.burn), cindersAre(0))],
      },
    ],
  },
  "cinder-block": {
    says: "no",
    shows: `The Town hits nobody on turn 1. A Cinder held behind ${2 * BRACE} Block that nothing touched still costs ${ash.burn} health.`,
    plays: [
      {
        setup: fightOf("a2_town", TOWN, [...cinders(1), ...spare(9)]),
        script: [play("Spare1"), play("Spare2"), end(), after(hp(HP), block(2 * BRACE)), now(hp(HP - ash.burn))],
      },
    ],
  },
  "cinder-laid": {
    says: "no",
    shows: "Of two Cinders, the one laid costs nothing, that turn or the next, and the one held burns. One laid at the front is knocked loose by a Committee Man, is drawn again and burns.",
    plays: [
      {
        setup: fightOf("a2_town", TOWN, [...cinders(2), ...spare(13)]),
        script: [
          end("{Ash1}@1"),
          now(ashEvents(`burned:${ash.burn}/Ash2`), hp(HP - ash.burn), deadOn(1)),
          end(),
          now(ashEvents(), hp(HP - ash.burn - STAMP), deadOn(1)),
        ],
      },
      {
        // Five cards, so turn 2 draws the discard pile whole, the Cinder with it.
        setup: fightOf("a2_committee", COMMITTEE, [...cinders(1), ...spare(4)]),
        script: [
          end("{Ash1}@1"),
          after(hp(HP - blow("committee_man", 1)), pile("discard", "Spare1", "Spare2", "Spare3", "Spare4", "Ash1")),
          now(hp(HP - blow("committee_man", 1)), cindersAre(1)),
          end(),
          now(ashEvents(`burned:${ash.burn}/Ash1`), hp(HP - blow("committee_man", 1) - 2 * blow("committee_man", 2) - ash.burn)),
        ],
      },
    ],
  },
  "cinder-draw": {
    says: "yes",
    shows: "Two carriages run in a highball. Turn 3 draws the two Cinders and three cards, where it drew five with no highball.",
    plays: [
      {
        setup: fightOf("a2_town", TOWN, [c("Head1", "headbutt"), c("Head2", "headbutt"), ...spare(13)]),
        script: [
          end("{Head1}@1,{Head2}@2"),
          now(pile("draw", "Spare9", "Spare10", "Spare11", "Spare12", "Spare13")),
          end(":hb"),
          now(ashEvents("thrown:2", "landed:2"), cindersAre(2), pile("draw", "Spare12", "Spare13"), canPlay("Spare9", true), canPlay("Spare10", true), canPlay("Spare11", true)),
        ],
      },
      {
        setup: fightOf("a2_town", TOWN, [c("Head1", "headbutt"), c("Head2", "headbutt"), ...spare(13)]),
        script: [end("{Head1}@1,{Head2}@2"), end(), now(cindersAre(0), pile("draw"), { check: "hand", is: ["Spare9", "Spare10", "Spare11", "Spare12", "Spare13"] })],
      },
    ],
  },
  "cinder-why": {
    says: "fact",
    shows: `A highball throws one for each carriage that ran. Open Her Up played throws them as its highball does, and Blowdown played throws ${BLOWS}. As carriages, each of the two throws one as it couples and one in the pass. No other card of the pack, played or laid, throws any, and no foe in any fight does.`,
    plays: [
      { setup: fightOf("a2_town", TOWN, [c("Head", "headbutt"), ...spare(14)]), script: [end("{Head}@1"), now(cindersAre(0)), end(":hb"), now(ashEvents("thrown:1", "landed:1"), cindersAre(1))] },
      { setup: fightOf("a2_town", TOWN, [c("Head", "headbutt"), ...spare(4), c("Open", "open_her_up"), ...spare(9, 5)]), script: [end("{Head}@1"), play("Open"), end(), now(ashEvents("thrown:1", "landed:1"), cindersAre(1))] },
      { setup: fightOf("a2_town", TOWN, [c("Blow", "blowdown"), ...spare(14)]), script: [play("Blow"), end(), now(ashEvents(`thrown:${BLOWS}`, `landed:${BLOWS}`), cindersAre(BLOWS))] },
      ...(["open_her_up", "blowdown"] as const).map((k): Play => ({
        // The one thrown as it couples lands on turn 2's draw and burns. The one thrown in the pass lands on turn 3's.
        setup: fightOf("a2_town", TOWN, [c("Card", k), ...spare(14)]),
        script: [end("{Card}@1"), now(ashEvents("thrown:1", "landed:1")), end(), now(ashEvents("thrown:1", `burned:${ash.burn}/#16`, "landed:1"))],
      })),
    ],
    run: () => {
      const throws = new Set<string>();
      for (const key of Object.keys(KINDS) as CardKey[]) {
        const dealt = buildExampleState(game, fightOf("a2_town", TOWN, [c("Card", key), ...spare(14)]));
        const played = observe(game, dealt).legal.find((l) => /^play:1(:|$)/.test(l.key))?.key;
        for (const s of [take(dealt, "endTurn:1@1").state, ...(played === undefined ? [] : [take(take(dealt, played).state, "endTurn:").state])]) if (cardsOf(s, CINDER).length > 0) throws.add(key);
      }
      expect([...throws].sort()).toEqual(["blowdown", "open_her_up"]);
      for (const [room, foes] of Object.entries(ROOMS)) {
        let s = buildExampleState(game, fightOf(room as FightKey, Object.fromEntries(foes.map((_, i) => [`Foe${i + 1}`, i + 1])), spare(15)));
        for (let turn = 1; turn <= 6 && s.screen.screen === "encounter"; turn++) {
          s = take(s, turn === 1 ? "endTurn:1@1,2@2,3@3" : "endTurn:").state;
          expect(cardsOf(s, CINDER), room).toEqual([]);
        }
      }
    },
  },
  "cinder-gone": {
    says: "no",
    shows: "A highball throws two Cinders into the fight's deck. The fight won, the deck is the ten cards it was.",
    run: () => {
      const deck = [c("Head1", "headbutt"), c("Head2", "headbutt"), ...many("More", "headbutt", 3), ...spare(5)];
      let s = buildExampleState(game, fightOf("a2_town", TOWN, deck));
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
    shows: "Clinker's Rake burns one of two Cinders and no health goes, then or later. The other, still held, costs its burn.",
    plays: [
      {
        setup: fightOf("a2_town", TOWN, [c("Rake", "clinkers_rake"), ...cinders(2), ...spare(7)]),
        script: [play("Rake"), now(hp(HP), cindersAre(1)), end(), now(ashEvents(`burned:${ash.burn}/Ash2`), hp(HP - ash.burn))],
      },
    ],
  },
  "cinder-hopper": {
    says: "yes",
    shows: "Ash Hopper laid with two Cinders in hand burns both as it couples, one drawn next turn in the pass, and one drawn after the pass in a highball. No health goes to a burn.",
    plays: [
      {
        setup: fightOf("a2_town", MODELS, [c("Hopper", "ash_hopper"), ...cinders(2), ...spare(2), ...cinders(1, 3), c("Mail", "mail_car"), ...spare(3, 3), ...cinders(1, 4), ...spare(8, 6)]),
        script: [
          end("{Hopper}@1"),
          // The first two on the Town as it couples; the third, drawn as turn 2 starts, on the model ahead.
          now(ashEvents(), hp(HP), cindersAre(1), foeHp("Town", healthOf("company_town") - 2 * HOPPER), foeHp("Model1", FIRST_MODEL - HOPPER)),
          // Mail Car draws the fourth, and the highball burns it on the model, which falls.
          play("Mail"),
          now(cindersAre(1)),
          end(":hb"),
          now(ashEvents("thrown:1", "landed:1"), foesAre("Town", "Model2"), hp(HP), cindersAre(0)),
        ],
      },
    ],
  },
  "cinder-kill": {
    says: "yes",
    shows: `At ${ash.burn} health with a Cinder held, the run is lost as the next turn starts. At ${ash.burn + 1} it goes on.`,
    plays: [
      { setup: fightOf("a2_town", TOWN, [...cinders(1), ...spare(9)], { hp: ash.burn }), script: [end(), after(hp(ash.burn)), now(ended("loss"))] },
      { setup: fightOf("a2_town", TOWN, [...cinders(1), ...spare(9)], { hp: ash.burn + 1 }), script: [end(), now(hp(1), { check: "turn", is: 2 })] },
    ],
  },
  "ash-good": {
    says: "yes",
    shows: `Ash Hopper played hits for ${HOPPER_PLAYED} for each of two Cinders. Clinker's Rake burns one of two for its Heat. With Ash Pan two Cinders riding make ${2 * t.ashPan} Heat in each pass, and none without it.`,
    plays: [
      {
        setup: fightOf("a3_drovers", DROVE, [c("Hopper", "ash_hopper"), ...cinders(2), ...spare(7)]),
        script: [play("Hopper", "Drovers"), now(foeHp("Drovers", healthOf("drover") - 2 * HOPPER_PLAYED), cindersAre(0))],
      },
      {
        setup: fightOf("a3_drovers", DROVE, [c("Rake", "clinkers_rake"), ...cinders(2), ...spare(7)]),
        script: [now(seen("heat", 0)), play("Rake"), now(seen("heat", actOf("clinkers_rake", "played", "heat").n), cindersAre(1))],
      },
      {
        setup: fightOf("a2_town", TOWN, [...cinders(2), ...spare(13)], bolted("ash_pan")),
        script: [end("{Ash1}@1,{Ash2}@2"), now(seen("heat", 2 * t.ashPan)), end(), now(seen("heat", 4 * t.ashPan))],
      },
      { setup: fightOf("a2_town", TOWN, [...cinders(2), ...spare(13)]), script: [end("{Ash1}@1,{Ash2}@2"), now(seen("heat", 0))] },
    ],
  },
  // ---- a dead carriage ---------------------------------------------------------------------------------------------------
  "dead-soaks": {
    says: "yes",
    shows: `The Drovers' whip hits the front carriage, a Cinder, for ${blow("drover", 3)} against ${BRACE} Block. The Cinder soaks up ${t.hold} and is knocked loose, and the Headbutt behind it stays.`,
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
  "ash-pan-drag": {
    says: "yes",
    shows: `Ash Pan's ${t.ashPan} Heat comes in the pass from a Cinder the Yard Bull's Drag holds, and from one a Rustler stands on.`,
    plays: [
      { setup: fightOf("a1_gate", BULL, [...cinders(1), ...spare(9)], bolted("ash_pan")), script: [end("{Ash1}@1"), now(sits(1, "drag"), seen("heat", t.ashPan))] },
      { setup: fightOf("a1_rustlers", RUSTLERS, [...cinders(1), ...spare(9)], bolted("ash_pan")), script: [end("{Ash1}@1"), now(sits(1, "boarder"), seen("heat", t.ashPan))] },
    ],
  },
  "dead-shift": {
    says: "no",
    shows: "Double Shift coupled right behind a Headbutt activates it again; with a Cinder between them it activates nothing. Played, it activates a Headbutt at the back, and nothing with a Cinder at the back.",
    plays: [
      {
        setup: fightOf("a2_town", TOWN, [c("Head", "headbutt"), ...cinders(1), c("Shift", "double_shift"), ...spare(7)]),
        script: [
          now(forecast("{Head}@1,{Shift}@2", "Head@0:0", "Shift@1:0", "Head@0:0x2"), forecast("{Head}@1,{Ash1}@2,{Shift}@3", "Head@0:0", "Shift@2:0")),
          end("{Head}@1,{Ash1}@2,{Shift}@3"),
          now(events(couples("Head", 1), couples("Ash1", 2), couples("Shift", 3), ...fires("Head", 1, [], BUTT), ...fires("Shift", 3), "build:1", ...fires("Head", 1, [], BUTT), ...fires("Shift", 3), "run:2")),
        ],
      },
      {
        setup: fightOf("a2_town", TOWN, [c("Head", "headbutt"), ...cinders(1), ...spare(3), c("Shift", "double_shift"), ...spare(4, 4)]),
        script: [end("{Head}@1,{Ash1}@2"), play("Shift"), now(events())],
      },
      {
        setup: fightOf("a2_town", TOWN, [c("Head", "headbutt"), ...cinders(1), ...spare(3), c("Shift", "double_shift"), ...spare(4, 4)]),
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
        setup: fightOf("a2_town", TOWN, [c("Head", "headbutt"), ...spare(14)]),
        script: [
          play("Head", "Town"),
          end(),
          now(pile("discard", "Head", "Spare1", "Spare2", "Spare3", "Spare4"), { check: "hand", is: ["Spare5", "Spare6", "Spare7", "Spare8", "Spare9"] }),
        ],
      },
    ],
  },
  "turn-left": {
    says: "fact",
    shows: `With a Headbutt coupled the Drovers' second number is ${BUTT} below their health, which is what they have after the next pass. With ${BUTT} health left they are under the skull, and the pass wins the fight.`,
    run: async () => {
      const fought = (hp: number): GameState => {
        const s = buildExampleState(game, fightOf("a3_drovers", DROVE, [c("Head", "headbutt"), ...spare(9)]));
        if (s.screen.screen !== "encounter") throw new Error("the Drovers' fight has no fight");
        const { state: laid } = take(s, `endTurn:${s.screen.enc.piles.hand[0]!.uid}@1,${s.screen.enc.piles.hand[1]!.uid}@2`);
        if (laid.screen.screen !== "encounter") throw new Error("the Headbutt won the fight");
        const { enc } = laid.screen;
        return { ...laid, screen: { ...laid.screen, enc: { ...enc, enemies: enc.enemies.map((e) => ({ ...e, hp })) } } };
      };
      const ended = (s: GameState): GameState => take(s, "endTurn:").state;
      const well = fought(50);
      expect((await signsOf(well)).left(1)).toEqual({ n: 50 - BUTT, skull: false });
      const next = ended(well);
      expect(next.screen.screen === "encounter" && next.screen.enc.enemies[0]!.hp).toBe(50 - BUTT);
      const low = fought(BUTT);
      expect((await signsOf(low)).left(1)).toEqual({ n: 0, skull: true });
      expect(ended(low).screen.screen).not.toBe("encounter");
    },
  },
  "turn-last-foe": {
    says: "no",
    shows: "Firebox Blast couples and fells the Yard Bull: the fight is won and his Bull Rush never lands. With 6 Heat less he is left standing, and it lands.",
    plays: [true, false].map((enough): Play => ({
      setup: fightOf("a1_gate", BULL, [...[1, 2, 3].map((i) => c(`Bellows${i}`, "bellows", true)), ...spare(2), c("Bellows4", "bellows", true), c("Blast", "firebox_blast", true), ...spare(3, 3)], { hp: 50 }),
      script: [
        play("Bellows1"),
        play("Bellows2"),
        play("Bellows3"),
        end(),
        now(hp(50 - blow("yard_bull", 1)), seen("heat", 3 * BELLOWS_BETTER)),
        ...(enough
          ? [play("Bellows4"), end("{Blast}@1"), now(ended("victory"), { check: "turn", is: 2 } as const, hp(50 - blow("yard_bull", 1) + eco.healAfterCase.regular))]
          : [end("{Blast}@1"), now(foesAre("Bull"), hp(50 - blow("yard_bull", 1) - blow("yard_bull", 2)))]),
      ],
    })),
  },
  "boiler-last-foe": {
    says: "no",
    shows: `Two Runaway Boilers played with ${4 * BELLOWS_BETTER} Heat, and Firebox Blast laid. It fells the Yard Bull as it couples, and the Boilers cost nothing. With a Brace laid instead they cost their damage.`,
    plays: [true, false].map((wins): Play => ({
      setup: fightOf("a1_gate", BULL, [...KILLER, ...spare(6)], { hp: 50 }),
      script: [
        play("Bellows"),
        play("Boiler1"),
        play("Boiler2"),
        now(seen("heat", 4 * BELLOWS_BETTER)),
        end(wins ? "{Blast}@1" : "{Spare1}@1"),
        wins
          ? now(ended("victory"), hp(50 + eco.healAfterCase.regular))
          : now(hp(50 - 2 * Math.floor((4 * BELLOWS_BETTER) / t.boilerEvery) - (blow("yard_bull", 1) - actOf("brace", "coupled", "block").n))),
      ],
    })),
  },
  "energy-carries": {
    says: "no",
    shows: `Two of ${eco.energy} energy left: gone as the turn ends, and the next turn starts with ${eco.energy}.`,
    plays: [{ setup: fightOf("a2_town", TOWN, spare(10)), script: [play("Spare1"), now(energy(eco.energy - 1)), end(), after(energy(0)), now(energy(eco.energy))] }],
  },
  "energy-coupled": {
    says: "yes",
    shows: "Blowdown gives 1 energy as it couples: too late to pay for a highball, and gone before the next turn. In the pass it gives 1 more to spend.",
    plays: [
      {
        setup: fightOf("a2_town", TOWN, [c("Blow", "blowdown"), ...spare(9)]),
        script: [
          play("Spare1"),
          // Laying it leaves 1 of the highball's 2, and the 1 it would give can't be used.
          now(energy(t.highball), can("{Blow}@1", true), can("{Blow}@1:hb", false)),
          end("{Blow}@1"),
          after(energy(0)),
          now(energy(eco.energy + actOf("blowdown", "coupled", "energy").n)),
        ],
      },
    ],
  },
  // ---- Block and a hit on a carriage ---------------------------------------------------------------------------------------
  "block-carriages": {
    says: "yes",
    shows: `Both Committee Men hit the front carriage for ${blow("committee_man", 1)}. ${COW_BETTER + BRACE} Block stops both and it stays. ${COW_BETTER} stops one and part of the other, and it is knocked loose.`,
    plays: [true, false].map((whole): Play => ({
      setup: fightOf("a2_committee", COMMITTEE, [c("Head", "headbutt"), c("Cow", "cowcatcher", true), ...spare(8)]),
      script: [
        play("Cow"),
        ...(whole ? [play("Spare1")] : []),
        end("{Head}@1"),
        after(hp(HP), block(whole ? COW_BETTER + BRACE - 2 * blow("committee_man", 1) : 0)),
        now(car(1, whole ? "headbutt" : null)),
      ],
    })),
  },
  "block-dodge": {
    says: "no",
    shows: `Three cards' Block stops the Drovers' ${blow("drover", 1)} whole. Whichever card of the pack is played first, what reaches you is their hit less the Block you hold. Of two Heelers, the one beaten first never bites.`,
    plays: [
      {
        setup: fightOf("a3_drovers", DROVE, [c("Cow", "cowcatcher"), ...spare(9)]),
        script: [play("Cow"), play("Spare1"), play("Spare2"), end(), now(hp(HP))],
      },
      ...[true, false].map((beaten): Play => ({
        setup: fightOf("a1_heelers", HEELERS, [...many("Card", "headbutt", 2).map((d) => ({ ...d, upgraded: true })), ...spare(8)]),
        script: [...(beaten ? [play("Card1", "HeelerA"), play("Card2", "HeelerA"), now(foesAre("HeelerB"))] : []), end(), now(hp(HP - (beaten ? 1 : 2) * blow("heeler", 1)))],
      })),
    ],
    run: () => {
      for (const key of Object.keys(KINDS) as CardKey[]) {
        const dealt = buildExampleState(game, fightOf("a3_drovers", DROVE, [c("Card", key), ...spare(9)]));
        const way = observe(game, dealt).legal.find((l) => /^play:1(:|$)/.test(l.key))?.key;
        const s = way === undefined ? dealt : take(dealt, way).state;
        const up = s.screen.screen === "encounter" ? s.screen.enc.player.block : 0;
        expect(take(s, "endTurn:").state.run.hp, key).toBe(HP - (blow("drover", 1) - up));
      }
    },
  },
  "block-carries": {
    says: "no",
    shows: "A Brace played and a Cowcatcher laid leave Block that nothing touches. The next turn starts with the Cowcatcher's from the pass alone, and that meets the model's Stamp.",
    plays: [
      {
        setup: fightOf("a2_town", TOWN, [c("Cow", "cowcatcher"), ...spare(14)]),
        script: [play("Spare1"), end("{Cow}@1"), after(block(BRACE + COW_CAR)), now(block(COW_CAR)), end(), now(hp(HP - (STAMP - COW_CAR)), block(COW_CAR))],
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
    shows: `Runaway Boiler at ${2 * BELLOWS_BETTER} Heat costs its damage behind ${COW_BETTER + BRACE} Block, and the Block is all still there.`,
    plays: [
      {
        setup: fightOf("a2_town", TOWN, [c("Bellows", "bellows", true), c("Boiler", "runaway_boiler", true), c("Cow", "cowcatcher", true), ...spare(7)]),
        script: [play("Bellows"), play("Boiler"), play("Cow"), play("Spare1"), end(), after(block(COW_BETTER + BRACE), hp(HP - Math.floor((2 * BELLOWS_BETTER) / t.boilerEvery)))],
      },
    ],
  },
  "block-foe": {
    says: "fact",
    shows: "The Hangman Express gains its Block on turn 2. A carriage's hit in turn 3's pass and a card's after it take only Block. Left with some as turn 3 ends, it has none in turn 4's pass.",
    plays: [true, false].map((played): Play => ({
      setup: fightOf("a1_hangman", HANGMAN, [c("Head", "headbutt"), ...cinders(1), ...spare(3), ...spare(5, 4), c("Card", "headbutt"), ...cinders(1, 2), ...spare(8, 9)]),
      script: [
        end("{Head}@1,{Ash1}@2"),
        end(),
        now(enemyBlock("Engine", STOKED - BUTT), foeHp("Engine", healthOf("hangman") - 2 * BUTT)),
        ...(played
          ? [play("Card", "Engine"), now(enemyBlock("Engine", 0), foeHp("Engine", healthOf("hangman") - 2 * BUTT - (HEADBUTT - (STOKED - BUTT))))]
          : // The hook takes the Cinder at the back, so the Headbutt still rides.
            [end("{Ash2}@2"), now(car(1, "headbutt"), enemyBlock("Engine", 0), foeHp("Engine", healthOf("hangman") - 3 * BUTT))]),
      ],
    })),
  },
  "loose-why": {
    says: "fact",
    shows: `Two hits of ${blow("committee_man", 1)} on the front carriage: with ${COW_BETTER + BRACE} Block it stays, and with none it is gone and its card is in the discard pile. The hook takes the rear carriage whatever the Block, and holds its card until the Hook Car falls.`,
    plays: [
      { setup: fightOf("a2_committee", COMMITTEE, [c("Head", "headbutt"), c("Cow", "cowcatcher", true), ...spare(8)]), script: [play("Cow"), play("Spare1"), end("{Head}@1"), now(car(1, "headbutt"))] },
      { setup: fightOf("a2_committee", COMMITTEE, [c("Head", "headbutt"), ...spare(9)]), script: [end("{Head}@1"), after(pile("discard", "Spare1", "Spare2", "Spare3", "Spare4", "Head")), now(car(1, null))] },
      {
        setup: fightOf("a1_hangman", HANGMAN, [c("Rear", "headbutt"), c("Cow", "cowcatcher", true), ...spare(3), ...many("Card", "headbutt", 3).map((d) => ({ ...d, upgraded: true })), ...spare(12, 4)]),
        script: [
          play("Cow"),
          play("Spare1"),
          end("{Rear}@1"),
          now(car(1, null), seen("hook", [KINDS.headbutt.name])),
          play("Card1", "Hook"),
          play("Card2", "Hook"),
          now(seen("hook", [KINDS.headbutt.name])),
          play("Card3", "Hook"),
          now(seen("hook", []), events("drop:1")),
        ],
      },
    ],
  },
  "loose-lost": {
    says: "no",
    shows: "A Headbutt knocked loose on turn 1 is in the discard pile, comes back into the hand on turn 2, can be played, and is laid again.",
    plays: [
      {
        // Five cards, so turn 2 draws the discard pile whole.
        setup: fightOf("a2_committee", COMMITTEE, [c("Head", "headbutt"), ...spare(4)]),
        script: [end("{Head}@1"), after(pile("discard", "Spare1", "Spare2", "Spare3", "Spare4", "Head")), now(car(1, null), canPlay("Head", true), can("{Head}@2", true)), end("{Head}@2"), now(car(2, "headbutt"))],
      },
    ],
  },
  "loose-foes": {
    says: "yes",
    shows: `Both Committee Men hit the front carriage for ${blow("committee_man", 1)}. With ${COW_BETTER + BRACE} Block it stays. With ${COW + BRACE}, 1 gets past and it is knocked loose. Its card is in the discard pile, is drawn again and is laid again.`,
    plays: [
      { setup: fightOf("a2_committee", COMMITTEE, [c("Head", "headbutt"), c("Cow", "cowcatcher", true), ...spare(8)]), script: [play("Cow"), play("Spare1"), end("{Head}@1"), now(car(1, "headbutt"))] },
      {
        // Five cards, so turn 2 draws the discard pile whole.
        setup: fightOf("a2_committee", COMMITTEE, [c("Head", "headbutt"), c("Cow", "cowcatcher"), ...spare(3)]),
        script: [
          play("Cow"),
          play("Spare1"),
          now(block(2 * blow("committee_man", 1) - 1)),
          end("{Head}@1"),
          after(hp(HP), pile("discard", "Cow", "Spare1", "Spare2", "Spare3", "Head")),
          now(car(1, null), can("{Head}@1", true)),
          end("{Head}@1"),
          now(car(1, "headbutt")),
        ],
      },
    ],
  },
  "loose-soaks": {
    says: "fact",
    shows: `A hit of ${blow("drover", 3)} on the front carriage: with ${BRACE} Block you take ${blow("drover", 3) - BRACE - t.hold}, with none ${blow("drover", 3) - t.hold}, and the carriage is knocked loose both times.`,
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
    shows: `The Brand Inspector's third move hits the carriage he stands on for ${blow("brand_inspector", 3)}. With no Block you lose ${blow("brand_inspector", 3) - t.hold} and the carriage is knocked loose.`,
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
    shows: `Two hits of ${blow("committee_man", 1)} on the front carriage against ${COW + BRACE} Block: 1 gets past, and the carriage is knocked loose.`,
    plays: [
      {
        setup: fightOf("a2_committee", COMMITTEE, [c("Head", "headbutt"), c("Cow", "cowcatcher"), ...spare(8)]),
        script: [play("Cow"), play("Spare1"), now(block(2 * blow("committee_man", 1) - 1)), end("{Head}@1"), after(hp(HP), block(0)), now(car(1, null), events(couples("Head", 1), ...fires("Head", 1, [], BUTT), loose("Head", 1), "run:0"))],
      },
    ],
  },
  "uncouple-how": {
    says: "yes",
    shows: "Cut Loose takes the rear one of two carriages off, and its card is in the hand. With Swing Coupling a card can be laid on each of three carriages, and the card it is laid on is back in the hand. Without it, on none.",
    plays: [
      {
        setup: fightOf("a2_town", TOWN, [c("Head", "headbutt"), c("Shovel", "coal_shovel"), ...spare(3), c("Cut", "cut_loose"), ...spare(9, 4)]),
        script: [end("{Head}@1,{Shovel}@2"), play("Cut"), now(car(1, "headbutt"), car(2, null), { check: "hand", is: ["Spare4", "Spare5", "Spare6", "Spare7", "Shovel"] })],
      },
      ...([1, 2, 3] as const).map((on): Play => ({
        setup: fightOf("a2_town", TOWN, [...many("Head", "headbutt", 3), ...spare(2), c("Shovel", "coal_shovel"), ...spare(9, 3)], bolted("swing_coupling")),
        script: [end("{Head1}@1,{Head2}@2,{Head3}@3"), layOver("Shovel", on), now(car(on, "coal_shovel"), { check: "hand", is: ["Spare3", "Spare4", "Spare5", "Spare6", `Head${on}`] })],
      })),
      {
        setup: fightOf("a2_town", TOWN, [...many("Head", "headbutt", 3), ...spare(2), c("Shovel", "coal_shovel"), ...spare(9, 3)]),
        script: [end("{Head1}@1,{Head2}@2,{Head3}@3"), now(...([1, 2, 3] as const).flatMap((on) => [can(`{Shovel}@${on}`, false), canLayOver("Shovel", on, false)]))],
      },
    ],
  },
  "uncouple-again": {
    says: "yes",
    shows: "Cut Loose takes the Headbutt off flatcar 1. The same turn it can be played for 1, or laid on flatcar 3 for 1. One a laid Cut Loose takes off as the turn ends is in the discard pile.",
    plays: [
      {
        setup: fightOf("a2_town", TOWN, [c("Head", "headbutt"), ...spare(4), c("Cut", "cut_loose"), ...spare(9, 5)]),
        script: [end("{Head}@1"), play("Cut"), now(car(1, null), energy(eco.energy + CUT_ENERGY)), play("Head", "Town"), now(foeHp("Town", healthOf("company_town") - BUTT - HEADBUTT), energy(eco.energy + CUT_ENERGY - KINDS.headbutt.cost[0]))],
      },
      {
        setup: fightOf("a2_town", TOWN, [c("Head", "headbutt"), ...spare(4), c("Cut", "cut_loose"), ...spare(9, 5)]),
        script: [end("{Head}@1"), play("Cut"), end("{Head}@3"), now(car(1, null), car(3, "headbutt"))],
      },
      {
        setup: fightOf("a2_town", TOWN, [c("Cut", "cut_loose"), c("Head", "headbutt"), ...spare(13)]),
        script: [end("{Cut}@1,{Head}@2"), now(car(2, null), canPlay("Head", false), pile("discard", "Spare1", "Spare2", "Spare3", "Head"))],
      },
    ],
  },
  "uncouple-relay": {
    says: "yes",
    shows: "A Coal Shovel makes its Heat in the pass. Cut Loose takes it off, and laid again it makes its Heat once more as the turn ends. Behind a Headbutt laid again the same way a Flywheel hits for one repeat, and behind one laid for the first time for none.",
    plays: [
      {
        setup: fightOf("a2_town", TOWN, [c("Shovel", "coal_shovel"), ...spare(4), c("Cut", "cut_loose"), ...spare(9, 5)]),
        script: [end("{Shovel}@1"), now(seen("heat", 2 * SHOVEL)), play("Cut"), now(car(1, null)), end("{Shovel}@1"), now(events(couples("Shovel", 1), ...fires("Shovel", 1, [heat("Shovel", 1, SHOVEL)]), "build:2", ...fires("Shovel", 1, [heat("Shovel", 1, SHOVEL)]), "run:1"), seen("heat", 4 * SHOVEL))],
      },
      ...([true, false] as const).map((again): Play => ({
        setup: fightOf("a2_town", TOWN, [c("Head", "headbutt"), ...spare(4), c("Cut", "cut_loose"), c("Fly", "flywheel"), c("New", "headbutt"), ...spare(7, 5)]),
        script: [
          end("{Head}@1"),
          play("Cut"),
          end(`{${again ? "Head" : "New"}}@1,{Fly}@2`),
          now(events(...[couples(again ? "Head" : "New", 1), couples("Fly", 2)], ...fires(again ? "Head" : "New", 1, [], BUTT), ...fires("Fly", 2, [], again ? actOf("flywheel", "coupled", "hitPer").n : 0), "build:2", ...fires(again ? "Head" : "New", 1, [], BUTT), ...fires("Fly", 2), "run:2")),
        ],
      })),
    ],
  },
  "uncouple-swing": {
    says: "yes",
    shows: `With Swing Coupling a Rivet Gun is laid on a Headbutt. The Headbutt is in the hand at once: it can be played for its cost, or laid on flatcar 2. A Cinder comes back the same way, and burns for ${ash.burn} if it is still in the hand as the turn ends.`,
    plays: [
      ...([false, true] as const).map((laid): Play => ({
        setup: fightOf("a2_town", TOWN, [c("Head", "headbutt"), ...spare(4), c("Rivet", "rivet_gun"), ...spare(9, 5)], bolted("swing_coupling")),
        script: [
          end("{Head}@1"),
          now(canPlay("Head", false)),
          layOver("Rivet", 1),
          now(car(1, "rivet_gun"), canPlay("Head", true), energy(eco.energy - KINDS.rivet_gun.cost[0])),
          ...(laid ? [end("{Head}@2"), now(car(1, "rivet_gun"), car(2, "headbutt"))] : [play("Head", "Town"), now(energy(eco.energy - KINDS.rivet_gun.cost[0] - KINDS.headbutt.cost[0]), foeHp("Town", healthOf("company_town") - BUTT - HEADBUTT))]),
        ],
      })),
      {
        setup: fightOf("a2_town", TOWN, [...cinders(1), ...spare(4), c("Rivet", "rivet_gun"), ...spare(9, 5)], bolted("swing_coupling")),
        script: [end("{Ash1}@1"), now(hp(HP)), layOver("Rivet", 1), now({ check: "hand", is: ["Spare5", "Spare6", "Spare7", "Spare8", "Ash1"] }), end(), now(ashEvents(`burned:${ash.burn}/Ash1`), hp(HP - STAMP - ash.burn))],
      },
    ],
  },
  "swing-when": {
    says: "fact",
    shows: "A Coal Shovel laid on the carriage on flatcar 2 makes no Heat until the turn ends. Then the Headbutt laid on flatcar 1 activates, the Shovel after it, and the Headbutt laid on flatcar 3 last.",
    plays: [
      {
        setup: fightOf("a2_town", TOWN, [...spare(5), c("Shovel", "coal_shovel"), ...many("Head", "headbutt", 2), ...spare(7, 6)], bolted("swing_coupling")),
        script: [
          end("{Spare1}@2"),
          layOver("Shovel", 2),
          now(car(2, "coal_shovel"), seen("heat", 0)),
          end("{Head1}@1,{Head2}@3"),
          now(events(couples("Head1", 1), couples("Head2", 3), ...fires("Head1", 1, [], BUTT), ...fires("Shovel", 2, [heat("Shovel", 2, SHOVEL)]), ...fires("Head2", 3, [], BUTT), "build:2", ...fires("Head1", 1, [], BUTT), ...fires("Shovel", 2, [heat("Shovel", 2, SHOVEL)]), ...fires("Head2", 3, [], BUTT), "run:3")),
        ],
      },
    ],
  },
  // ---- foes ----------------------------------------------------------------------------------------------------------------
  "intent-decoy": {
    says: "yes",
    shows: "The Heelers name the rear carriage. With a Cinder laid behind it, the Cinder is knocked loose and the Headbutt stays; with none, the Headbutt goes. A Committee Man names the front one, and a card behind it changes nothing.",
    plays: [
      ...[true, false].map((decoy): Play => ({
        setup: fightOf("a1_heelers", HEELERS, [c("Head", "headbutt"), ...spare(4), ...cinders(1), ...spare(9, 5)]),
        script: [
          end("{Head}@1"),
          now(seen("named", [1])),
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
    shows: "Every hit of every foe in the pack names a carriage or nothing. A Committee Man's at the front carriage lands on it, and the next man's, with none left, on you. On an empty train both land on you whole.",
    plays: [
      { setup: fightOf("a2_committee", COMMITTEE, [c("Head", "headbutt"), ...spare(9)]), script: [end("{Head}@1"), now(events(couples("Head", 1), ...fires("Head", 1, [], BUTT), loose("Head", 1), "run:0"), hp(HP - blow("committee_man", 1)))] },
      { setup: fightOf("a2_committee", COMMITTEE, spare(10)), script: [end(), now(hp(HP - 2 * blow("committee_man", 1)))] },
    ],
    run: () => {
      const moves = Object.values(FOES).flatMap((f) => [...(f.first === undefined ? [] : [f.first]), ...f.cycle]);
      const at = new Set(moves.flatMap((m) => m.does).flatMap((d) => ("hit" in d ? [d.car ?? "you"] : [])));
      expect([...at].sort()).toEqual(["car:front", "car:mine", "car:rear", "you"]);
    },
  },
  "intent-number": {
    says: "fact",
    shows: `Each of two Heelers has an arrow with ${blow("heeler", 1)} and a fist with ${FOES.heeler.cycle[0]!.grow ?? 0}. With no Block Daisy loses that much to each, a Brace takes ${BRACE} of it, and after it each has that much Strength.`,
    run: async () => {
      const start = buildExampleState(game, fightOf("a1_heelers", HEELERS, spare(15)));
      const signs = await signsOf(start);
      for (const foe of [1, 2]) expect(signs.next(foe)).toEqual([{ glyph: "hit", n: blow("heeler", 1) }, { glyph: "grit", n: FOES.heeler.cycle[0]!.grow }]);
      const hit = take(start, "endTurn:").state;
      expect(start.run.hp - hit.run.hp).toBe(2 * blow("heeler", 1));
      expect(start.run.hp - take(take(start, "play:1").state, "endTurn:").state.run.hp).toBe(2 * blow("heeler", 1) - BRACE);
      expect((await signsOf(hit)).beside(1)).toEqual([{ glyph: "grit", n: FOES.heeler.cycle[0]!.grow }]);
    },
  },
  "intent-order": {
    says: "fact",
    shows: "Every fight of the first two acts for seven turns: each foe's moves come in the order the line of its hover and its page gives.",
    run: () => FIGHT_KEYS.filter((k) => FIGHTS[k].act < 3).forEach(keepsItsOrder),
  },
  "intent-arrow": {
    says: "fact",
    shows: `Over each Committee Man the page draws an arrow on a flatcar with ${blow("committee_man", 1)}, and each takes ${blow("committee_man", 1)} of the Block that keeps the front carriage on. With less Block it is knocked loose. The Heelers' first arrow is on no flatcar, and lands on you past a carriage.`,
    plays: [COW_BETTER + BRACE, COW + BRACE].map((up): Play => ({
      setup: fightOf("a2_committee", COMMITTEE, [c("Head", "headbutt"), c("Cow", "cowcatcher", up > COW + BRACE), ...spare(8)]),
      script: [play("Cow"), play("Spare1"), now(block(up)), end("{Head}@1"), after(hp(HP), block(Math.max(0, up - 2 * blow("committee_man", 1)))), now(car(1, up >= 2 * blow("committee_man", 1) ? "headbutt" : null))],
    })),
    run: async () => {
      const aims = (signs: readonly Sign[]): readonly Sign[] => signs.filter((x) => x.glyph !== "grit");
      const men = await signsOf(buildExampleState(game, fightOf("a2_committee", COMMITTEE, spare(10))));
      expect([aims(men.next(1)), aims(men.next(2))]).toEqual([[{ glyph: "car-hit", n: blow("committee_man", 1) }], [{ glyph: "car-hit", n: blow("committee_man", 1) }]]);
      const heelers = buildExampleState(game, fightOf("a1_heelers", HEELERS, spare(10)));
      expect(aims((await signsOf(heelers)).next(1))).toEqual([{ glyph: "hit", n: blow("heeler", 1) }]);
      const bitten = take(heelers, "endTurn:1@1").state;
      expect([bitten.run.hp, fightTrain(bitten).cars]).toEqual([HP - (2 * blow("heeler", 1) - actOf("brace", "coupled", "block").n), { "1": 1 }]);
      expect(aims((await signsOf(bitten)).next(1))).toEqual([{ glyph: "car-hit", n: blow("heeler", 2) }]);
    },
  },
  "intent-none": {
    says: "fact",
    shows: "The Committee Men name the front carriage and the Heelers the rear one. With an empty train both hits land on you.",
    plays: [
      { setup: fightOf("a2_committee", COMMITTEE, spare(10)), script: [end(), now(hp(HP - 2 * blow("committee_man", 1)))] },
      { setup: fightOf("a1_heelers", HEELERS, spare(15)), script: [end(), now(hp(HP - 2 * blow("heeler", 1)), seen("named", [])), end(), now(hp(HP - 2 * blow("heeler", 1) - 2 * blow("heeler", 2)))] },
    ],
  },
  "intent-two": {
    says: "no",
    shows: "Two carriages, and two Heelers that name the rear one. The first knocks it loose, the second's hit lands on you, and the carriage ahead is untouched.",
    plays: [
      {
        setup: fightOf("a1_heelers", HEELERS, [c("Head", "headbutt"), c("Rear", "headbutt"), ...spare(13)]),
        script: [
          end("{Head}@1,{Rear}@2"),
          now(seen("named", [2]), hp(HP - 2 * blow("heeler", 1))),
          end(),
          now(events(loose("Rear", 2), ...fires("Head", 1, [], BUTT), "run:1"), hp(HP - 2 * blow("heeler", 1) - blow("heeler", 2)), car(1, "headbutt")),
        ],
      },
    ],
  },
  "aboard-off": {
    says: "fact",
    shows: "A Rustler on the rear carriage is hit in the pass before the Heeler beside the train. Felled, his carriage works in the next pass. Cut Loose takes that carriage off, and his next hit is yours. The Brand Inspector stands on the front one, and Cut Loose takes the other. A card laid on his carriage with Swing Coupling leaves him nothing to stand on: it works, and his next hit is yours.",
    plays: [
      {
        setup: fightOf("a1_rustlers", RUSTLERS, [c("Head", "headbutt"), c("Rear", "headbutt"), ...spare(3), ...KILLER, ...spare(6, 4)]),
        script: [
          end("{Head}@1,{Rear}@2"),
          now(boarded(2, true), sits(2, "boarder"), foeHp("Rustler", healthOf("rustler") - BUTT), foeHp("Heeler", healthOf("heeler") - 2 * BUTT)),
          ...kill("Rustler"),
          now(foesAre("Heeler"), boarded(2, false), sits(2, null)),
        ],
      },
      {
        // One carriage, so the Heeler's nip at the rear one is the only other hit on it: with it off the train, both land on you.
        setup: fightOf("a1_rustlers", RUSTLERS, [c("Head", "headbutt"), ...spare(4), c("Cut", "cut_loose"), ...spare(9, 5)]),
        script: [
          end("{Head}@1"),
          now(boarded(1, true), hp(HP - blow("heeler", 1))),
          play("Cut"),
          now(car(1, null), boarded(1, false)),
          end(),
          now(hp(HP - blow("heeler", 1) - blow("rustler", 2) - blow("heeler", 2))),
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
          layOver("Shovel", 1),
          now(boarded(1, false), sits(1, null)),
          end(),
          now(events(...fires("Shovel", 1, [heat("Shovel", 1, SHOVEL)]), ...fires("Shovel", 1, [heat("Shovel", 1, SHOVEL)]), "run:1"), hp(HP - blow("brand_inspector", 2)), car(1, "coal_shovel")),
        ],
      },
    ],
  },
  "aboard-hurts": {
    says: "no",
    shows: "A carriage and a card hit the Rustler where he stands, and his carriage stays. His own hit knocks it loose. So does Dead Man's Switch, played.",
    plays: [
      {
        setup: fightOf("a1_rustlers", RUSTLERS, [c("Head", "headbutt"), c("Rear", "headbutt"), ...spare(3), c("Card", "headbutt"), c("Switch", "dead_mans_switch"), ...spare(8, 4)]),
        script: [
          end("{Head}@1,{Rear}@2"),
          play("Card", "Rustler"),
          now(foeHp("Rustler", healthOf("rustler") - BUTT - HEADBUTT), car(2, "headbutt"), boarded(2, true)),
          play("Switch"),
          now(events(loose("Rear", 2), ...fires("Head", 1, [], BUTT)), car(2, null)),
        ],
      },
      {
        setup: fightOf("a1_rustlers", RUSTLERS, [c("Head", "headbutt"), c("Rear", "headbutt"), ...spare(13)]),
        script: [end("{Head}@1,{Rear}@2"), end(), now(events(loose("Rear", 2), ...fires("Head", 1, [], BUTT), "run:1"))],
      },
    ],
  },
  "aboard-dead": {
    says: "yes",
    shows: "The Rustler names the rear carriage, a Cinder, and climbs onto it. The Headbutt ahead activates in the pass. With the Headbutt alone he climbs onto that, and it doesn't.",
    plays: [
      {
        setup: fightOf("a1_rustlers", RUSTLERS, [c("Head", "headbutt"), ...cinders(1), ...spare(8)]),
        script: [end("{Head}@1,{Ash1}@2"), now(boarded(2, true), boarded(1, false), events(couples("Head", 1), couples("Ash1", 2), ...fires("Head", 1, [], BUTT), "board:0@1", ...fires("Head", 1, [], BUTT), "run:1"))],
      },
      {
        setup: fightOf("a1_rustlers", RUSTLERS, [c("Head", "headbutt"), ...cinders(1), ...spare(8)]),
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
        script: [end(), now(events("run:0"), hp(HP - blow("heeler", 1))), end(), now(hp(HP - blow("heeler", 1) - blow("rustler", 2) - blow("heeler", 2)))],
      },
    ],
  },
  "aboard-again": {
    says: "no",
    shows: "Two Coyotes leap at an empty train. A carriage laid the turn after is never boarded, and activates in every pass while their hits land on you. One taken off from under a Coyote and laid again is free of him too.",
    plays: [
      {
        setup: fightOf("a3_coyotes", COYOTES, [...spare(5), c("Head", "headbutt"), ...spare(19, 6)]),
        script: [
          end(),
          end("{Head}@1"),
          now(boarded(1, false), sits(1, null), hp(HP - 2 * blow("coyote", 2))),
          end(),
          now(boarded(1, false), sits(1, null)),
          end(),
          // Their second gnaw at the carriage each stands on, with none stood on.
          now(events(...fires("Head", 1, [], BUTT), "run:1"), boarded(1, false), hp(HP - 2 * (blow("coyote", 2) + blow("coyote", 3) + blow("coyote", 4)))),
        ],
      },
      {
        setup: fightOf("a3_coyotes", COYOTES, [c("Head", "headbutt"), ...spare(4), c("Cut", "cut_loose"), ...spare(9, 5)]),
        script: [end("{Head}@1"), now(boarded(1, true)), play("Cut"), end("{Head}@1"), now(car(1, "headbutt"), boarded(1, false), sits(1, null), hp(HP - 2 * blow("coyote", 2)))],
      },
    ],
  },
  // ---- the aim -------------------------------------------------------------------------------------------------------------
  "aim-who": {
    says: "fact",
    shows: "A Headbutt carriage hits the Rustler on a carriage and not the Heeler beside the train, the model ahead and not the Town beside it, and the first of two Heelers. With no carriage under the Rustler, it hits the Heeler. With a foe of each kind at once: the one on a carriage, the one ahead, the first alongside.",
    plays: [
      {
        setup: fightOf("a1_rustlers", RUSTLERS, [c("Head", "headbutt"), ...cinders(1), ...spare(8)]),
        script: [end("{Head}@1,{Ash1}@2"), now(foeHp("Heeler", healthOf("heeler") - BUTT), foeHp("Rustler", healthOf("rustler") - BUTT))],
      },
      {
        // The Rustler with no carriage under him: the Heeler beside the train is hit first (his nip takes the Cinder).
        setup: fightOf("a1_rustlers", RUSTLERS, [...spare(5), c("Head", "headbutt"), ...cinders(1), ...spare(8, 6)]),
        script: [end(), end("{Head}@1,{Ash1}@2"), now(foeHp("Heeler", healthOf("heeler") - 2 * BUTT), foeHp("Rustler", healthOf("rustler")))],
      },
      { setup: fightOf("a2_town", MODELS, [c("Head", "headbutt"), ...spare(9)]), script: [end("{Head}@1"), now(foeHp("Town", healthOf("company_town") - BUTT), foeHp("Model1", FIRST_MODEL - BUTT))] },
      { setup: fightOf("a1_heelers", HEELERS, [c("Head", "headbutt"), ...spare(9)]), script: [end("{Head}@1"), now(foeHp("HeelerA", healthOf("heeler") - 2 * BUTT), foeHp("HeelerB", healthOf("heeler")))] },
    ],
    // No fight of the pack has a foe ahead beside one that climbs aboard: the rule on a board that has.
    run: () => {
      const f = fakeFight([
        { key: "heeler", hp: 18, at: "alongside" },
        { key: "heeler", hp: 18, at: "alongside" },
        { key: "yard_bull", hp: 44, at: "ahead" },
        { key: "rustler", hp: 28, at: "aboard" },
      ]);
      const [first, second, bull, rustler] = f.foes as [(typeof f.foes)[0], (typeof f.foes)[0], (typeof f.foes)[0], (typeof f.foes)[0]];
      const ctx = fakeCtx(f);
      onFlatcar(ctx, f, 1, addCard(f, 1, "headbutt"));
      ctx.s.boarders = { "1": rustler.uid };
      const fells: number[] = [];
      for (const _ of f.foes) {
        const hit = aimOf(ctx)!;
        fells.push(hit);
        f.foes.find((x) => x.uid === hit)!.hp = 0;
      }
      expect(fells).toEqual([rustler.uid, bull.uid, first.uid, second.uid]);
    },
  },
  "aim-choose": {
    says: "yes",
    shows: "Semaphore played at the second Heeler: a carriage hits him, that turn and in the pass, and not the first. Once he falls, it hits the first.",
    plays: [
      {
        setup: fightOf("a1_heelers", HEELERS, [c("Sem", "semaphore"), c("Card1", "headbutt"), c("Card2", "headbutt"), c("Head", "headbutt"), ...spare(1), c("Card3", "headbutt"), c("Late", "headbutt"), ...spare(8, 2)]),
        script: [
          play("Sem", "HeelerB"),
          play("Card1", "HeelerB"),
          play("Card2", "HeelerB"),
          end("{Head}@1"),
          now(foeHp("HeelerA", healthOf("heeler")), foeHp("HeelerB", healthOf("heeler") - 2 * HEADBUTT - 2 * BUTT)),
          play("Card3", "HeelerB"),
          now(foesAre("HeelerA")),
          end("{Late}@2"),
          now(foeHp("HeelerA", healthOf("heeler") - 2 * BUTT)),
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
          end("{Head}@1"),
          now(foeHp("Town", healthOf("company_town") - BUTT), foeHp("Model1", FIRST_MODEL - BUTT)),
          play("Card1", "Town"),
          now(foeHp("Town", healthOf("company_town") - BUTT - HEADBUTT), foeHp("Model1", FIRST_MODEL - BUTT)),
          play("Card2", "Model1"),
          now(foeHp("Town", healthOf("company_town") - BUTT - HEADBUTT), foesAre("Town", "Model1"), foeHp("Model1", FIRST_MODEL - BUTT - HEADBUTT)),
        ],
      },
      { setup: fightOf("a1_heelers", HEELERS, [c("Card", "headbutt"), ...spare(9)]), script: [play("Card", "HeelerB"), now(foeHp("HeelerA", healthOf("heeler")), foeHp("HeelerB", healthOf("heeler") - HEADBUTT))] },
    ],
  },
  "aim-extra": {
    says: "no",
    shows: `Steam Hammer couples and hits the first Heeler, at ${healthOf("heeler") - HEADBUTT_BETTER} health, for ${HAMMER}: he falls and the second is unhurt. The Hammer's next hit, in the pass, lands on the second.`,
    plays: [
      {
        setup: fightOf("a1_heelers", HEELERS, [c("Card", "headbutt", true), c("Shovel", "coal_shovel", true), c("Hammer", "steam_hammer"), ...spare(7)]),
        script: [
          play("Card", "HeelerA"),
          play("Shovel"),
          now(foeHp("HeelerA", healthOf("heeler") - HEADBUTT_BETTER), seen("heat", SHOVEL_BETTER)),
          end("{Hammer}@1"),
          after(foesAre("HeelerB"), foeHp("HeelerB", healthOf("heeler"))),
          now(foeHp("HeelerB", healthOf("heeler") - HAMMER)),
        ],
      },
    ],
  },
  "aim-two": {
    says: "fact",
    shows: "Semaphore coupled, the Town hurt below its models: a carriage hits the Town. One played at the second model: the carriage hits that model until it falls, then the Town again, never the first model ahead.",
    plays: [
      {
        setup: fightOf("a2_town", MODELS, [
          c("Bellows", "bellows", true), c("Shovel", "coal_shovel", true), c("Boiler", "runaway_boiler", true), c("SemCoupled", "semaphore"), ...spare(1),
          c("Blast", "firebox_blast"), c("Head", "headbutt"), ...spare(3, 2),
          c("SemPlayed", "semaphore"), c("Shift1", "double_shift"), c("Card1", "headbutt", true), ...cinders(1), ...spare(1, 5),
          c("Card2", "headbutt", true), c("Shift2", "double_shift", true), ...spare(5, 6),
        ]),
        script: [
          play("Bellows"),
          play("Shovel"),
          play("Boiler"),
          end("{SemCoupled}@1"),
          play("Blast", "Town"),
          now(foeHp("Town", TOWN_LOW)),
          end("{Head}@2"),
          // The least health of the three: as it couples and in the pass.
          now(foeHp("Town", TOWN_LOW - 2 * BUTT), foeHp("Model1", FIRST_MODEL), foeHp("Model2", SECOND_MODEL)),
          play("SemPlayed", "Model2"),
          play("Shift1"),
          now(foeHp("Model2", SECOND_MODEL - BUTT), foeHp("Town", TOWN_LOW - 2 * BUTT)),
          play("Card1", "Model2"),
          // The Cinder takes the Town's shell at the back.
          end("{Ash1}@3"),
          now(foeHp("Model2", SECOND_MODEL - 2 * BUTT - HEADBUTT_BETTER), foeHp("Town", TOWN_LOW - 2 * BUTT)),
          play("Card2", "Model2"),
          now(foesAre("Town", "Model1")),
          play("Shift2"),
          now(foeHp("Town", TOWN_LOW - 3 * BUTT), foeHp("Model1", FIRST_MODEL)),
        ],
      },
    ],
  },
  // ---- the bosses, Strength and the smoke ------------------------------------------------------------------------------------
  "strength-fist": {
    says: "fact",
    shows: "A Heeler's next move shows a fist with 1, and none stands by its health. Once it has moved, a fist with 1 does. Its next hit is then drawn, and lands, for 1 more than the move's own number, from each of the two.",
    run: async () => {
      const fists = (signs: readonly Sign[]): readonly (number | null)[] => signs.filter((x) => x.glyph === "grit").map((x) => x.n);
      const first = buildExampleState(game, fightOf("a1_heelers", HEELERS, spare(15)));
      const before = await signsOf(first);
      expect([fists(before.next(1)), fists(before.beside(1))]).toEqual([[1], []]);
      const second = take(first, "endTurn:").state;
      expect(second.run.hp).toBe(HP - 2 * blow("heeler", 1));
      const now2 = await signsOf(second);
      expect(fists(now2.beside(1))).toEqual([1]);
      const own = FOES.heeler.cycle[1]!.does.flatMap((d) => ("hit" in d ? [d.hit] : []))[0]!;
      expect(now2.next(1).filter((x) => x.glyph !== "grit")).toEqual([{ glyph: "car-hit", n: own + 1 }]);
      expect(second.run.hp - take(second, "endTurn:").state.run.hp).toBe(2 * (own + 1));
    },
  },
  "strength-lose": {
    says: "fact",
    shows: "The Hangman Express has 1 Strength from its move and 1 from the hook. The Hook Car falls and it has 1, and that stays and grows. A Heeler's never goes.",
    plays: [
      {
        setup: fightOf("a1_hangman", HANGMAN, [c("Rear", "brace"), ...spare(4), ...many("Card", "headbutt", 3).map((d) => ({ ...d, upgraded: true })), ...spare(12, 5)]),
        script: [
          end("{Rear}@1"),
          now(strength("Engine", 1 + t.hangmanStep)),
          play("Card1", "Hook"),
          play("Card2", "Hook"),
          play("Card3", "Hook"),
          now(foesAre("Engine"), strength("Engine", 1)),
          end(),
          now(strength("Engine", 2)),
        ],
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
    shows: "The hook takes the rear carriage on turns 1 and 3 and none on turn 2. With the Hook Car beaten on turn 2 it takes no second one. With a Cinder laid at the back for turn 3, it takes the Cinder.",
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
        script: [end("{Head}@1,{Rear}@2"), play("Card1", "Hook"), play("Card2", "Hook"), play("Card3", "Hook"), now(foesAre("Engine")), end(), end(), now(seen("hook", []), car(1, "headbutt"))],
      },
      {
        setup: hangmanWith(),
        script: [end("{Head}@1,{Rear}@2"), end(), end("{Ash1}@2"), now(seen("hook", [KINDS.brace.name, game.content.cards[CINDER]!.name]), car(1, "headbutt"), car(2, null))],
      },
    ],
  },
  "hook-back": {
    says: "yes",
    shows: "The Hook Car felled drops the Headbutt it took into the discard pile. With the Hangman Express felled first the fight goes on, and once the Hook Car falls the card is in the deck.",
    plays: [
      {
        setup: fightOf("a1_hangman", HANGMAN, [c("Rear", "headbutt"), ...spare(4), ...many("Card", "headbutt", 3).map((d) => ({ ...d, upgraded: true })), ...spare(12, 5)]),
        script: [
          end("{Rear}@1"),
          now(seen("hook", [KINDS.headbutt.name])),
          play("Card1", "Hook"),
          play("Card2", "Hook"),
          play("Card3", "Hook"),
          now(events("drop:1"), seen("hook", []), pile("discard", "Spare1", "Spare2", "Spare3", "Spare4", "Card1", "Card2", "Rear", "Card3")),
        ],
      },
      { setup: engineFirst, script: [...engineFalls, now(seen("hook", [KINDS.headbutt.name])), ...hookFalls, now(ended("victory"), inDeck("Rear", true))] },
      {
        // Two cards on the hook by turn 4, and both in the discard pile when it falls.
        setup: hangmanWith(4),
        script: [
          end("{Head}@1,{Rear}@2"),
          end(),
          end(),
          now(seen("hook", [KINDS.brace.name, KINDS.headbutt.name]), inDeck("Head", true)),
          play("Card1", "Hook"),
          play("Card2", "Hook"),
          play("Card3", "Hook"),
          now(events("drop:2"), seen("hook", [])),
        ],
      },
    ],
  },
  "hook-both": {
    says: "yes",
    shows: "The Hangman Express felled, the Hook Car still stands and acts, and the fight is won when it falls. The Hook Car felled first, the Hangman Express fights on.",
    plays: [
      { setup: engineFirst, script: [...engineFalls, now(foesAre("Hook")), end(), after(hp(HP - blow("hangman", 1) - blow("hook_car", 2))), now(foesAre("Hook")), ...hookFalls.slice(1), now(ended("victory"))] },
      {
        setup: fightOf("a1_hangman", HANGMAN, [...many("Card", "headbutt", 3).map((d) => ({ ...d, upgraded: true })), ...spare(12)]),
        script: [play("Card1", "Hook"), play("Card2", "Hook"), play("Card3", "Hook"), now(foesAre("Engine")), end(), now(hp(HP - blow("hangman", 1)), foesAre("Engine"))],
      },
    ],
  },
  "model-win": {
    says: "no",
    shows: "The Town falls with its model at full health, and the fight is won.",
    plays: [{ setup: fightOf("a2_town", MODELS, [...spare(5), ...KILLER, ...spare(6, 6)]), script: [end(), now(foesAre("Town", "Model1"), foeHp("Model1", FIRST_MODEL)), ...kill("Town"), now(ended("victory"), events("sendOff:1"))] }],
  },
  "model-reach": {
    says: "fact",
    shows: "The pass hits the model ahead. A Headbutt aimed at the Town hits it, and with Semaphore played on the Town a carriage does too.",
    plays: [
      {
        setup: fightOf("a2_town", MODELS, [c("Head", "headbutt"), ...spare(4), c("Card", "headbutt"), c("Sem", "semaphore"), c("Shift", "double_shift"), ...spare(7, 5)]),
        script: [
          end("{Head}@1"),
          now(foeHp("Town", healthOf("company_town") - BUTT), foeHp("Model1", FIRST_MODEL - BUTT)),
          play("Card", "Town"),
          now(foeHp("Town", healthOf("company_town") - BUTT - HEADBUTT)),
          play("Sem", "Town"),
          play("Shift"),
          now(foeHp("Town", healthOf("company_town") - 2 * BUTT - HEADBUTT), foeHp("Model1", FIRST_MODEL - BUTT)),
        ],
      },
    ],
  },
  "town-crane": {
    says: "fact",
    shows: `Over the Town the page draws the crane with ${SHELL} each turn. With none and with one model standing it builds, and hits nobody. With two it builds none: ${SHELL} lands on you and ${SHELL} on your rear carriage, beside the models' own hits.`,
    plays: [
      {
        // Three better Cowcatchers' Block meets the two shells, the first model's hit at the rear carriage and the second's at you.
        setup: fightOf("a2_town", MODELS, [c("Head", "headbutt"), c("Rear", "headbutt"), ...spare(8), ...many("Cow", "cowcatcher", 3).map((d) => ({ ...d, upgraded: true })), ...spare(7, 9)]),
        script: [
          end("{Head}@1,{Rear}@2"),
          now(foesAre("Town", "Model1"), hp(HP)),
          end(),
          now(foesAre("Town", "Model1", "Model2"), hp(HP - STAMP)),
          play("Cow1"),
          play("Cow2"),
          play("Cow3"),
          end(),
          after(foesAre("Town", "Model1", "Model2"), hp(HP - STAMP), block(3 * COW_BETTER - 2 * SHELL - blow("town_model", 1) - blow("town_model", 2))),
          now(car(1, "headbutt"), car(2, "headbutt")),
        ],
      },
      {
        // No Block: the Town acts first, so its shell takes the rear carriage off, and the model's hit finds the one ahead.
        setup: fightOf("a2_town", MODELS, [c("Head", "headbutt"), c("Rear", "headbutt"), ...spare(18)]),
        script: [end("{Head}@1,{Rear}@2"), end(), end(), now(events(loose("Rear", 2), ...fires("Head", 1, [], BUTT), "run:1"))],
      },
    ],
    run: async () => {
      let s = buildExampleState(game, fightOf("a2_town", TOWN, spare(15)));
      for (const standing of [0, 1, 2]) {
        const signs = await signsOf(s);
        expect([standing, signs.next(1)]).toEqual([standing, [{ glyph: "build", n: SHELL }]]);
        s = take(s, "endTurn:").state;
      }
    },
  },
  "smoke-see": {
    says: "fact",
    shows: "The Drovers' intent is hidden until a card hits them, hidden again next turn when nothing does, and shown on a turn a carriage's hit lands in the pass. With Headlamp it shows untouched.",
    plays: [
      {
        setup: fightOf("a3_drovers", DROVE, [c("Card", "headbutt"), c("Head", "headbutt"), ...spare(18)]),
        script: [now(hidden), play("Card", "Drovers"), now({ check: "incoming", is: blow("drover", 1) }), end(), now(hidden)],
      },
      { setup: fightOf("a3_drovers", DROVE, [c("Card", "headbutt"), c("Head", "headbutt"), ...spare(18)]), script: [end("{Head}@1"), now({ check: "incoming", is: blow("drover", 2) })] },
      { setup: fightOf("a3_drovers", DROVE, spare(20), bolted("headlamp")), script: [now({ check: "incoming", is: blow("drover", 1) }), end(), now({ check: "incoming", is: blow("drover", 2) })] },
    ],
  },
  // ---- the run ---------------------------------------------------------------------------------------------------------------
  "berth-first": {
    says: "yes",
    shows: "The Berth's Headbutt, last in the pile, is drawn first, couples on flatcar 1 for nothing, and hits the Town in the first pass.",
    plays: [
      {
        setup: fightOf("a2_town", TOWN, [c("Head", "headbutt"), ...spare(9)], berthOn("berth_1", 1, [...spare(9), c("Head", "headbutt")].map((d) => d.label))),
        script: [now({ check: "turn", is: 1 }, car(1, "headbutt"), energy(eco.energy), foeHp("Town", healthOf("company_town") - BUTT), { check: "hand", is: ["Spare1", "Spare2", "Spare3", "Spare4"] })],
      },
    ],
  },
  "berth-loose": {
    says: "no",
    shows: `The Berth's Headbutt is knocked loose on turn 1. Drawn again, it stays in the hand, and costs ${KINDS.headbutt.cost[0]} to lay. The fight won, the next one starts with it coupled.`,
    plays: [
      {
        setup: fightOf("a2_committee", COMMITTEE, [c("Head", "headbutt"), ...spare(4)], berthOn("berth_1", 1)),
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
      const s = buildExampleState(game, fightOf("a2_committee", COMMITTEE, [c("Head", "headbutt"), ...spare(4)], berthOn("berth_1", 1)));
      expect(fightTrain(s).cars).toEqual({ "1": 1 });
      const lost = take(s, "endTurn:").state;
      expect(fightTrain(lost).cars).toEqual({});
      expect(fightTrain(stopAt(winFight(lost).state, "fight")).cars).toEqual({ "1": 1 });
    },
  },
  "berth-sold": {
    says: "fact",
    shows: "The shop takes the Berth's card out of the deck. The train then offers the Berth to each card left, and the one chosen starts the next fight coupled.",
    run: () => {
      const won = afterFight(HP, { ...berthOn("berth_1", 1), gold: eco.removal.base });
      const offers = (s: GameState): string[] => Object.values(s.run.deck).flatMap((x) => (x !== undefined && legal(s, `mech:${TRAIN}:berth_1:${x.uid}`) ? [String(x.uid)] : []));
      const shop = stopAt(won, "shop");
      expect(offers(won)).toEqual([]);
      const without = take(shop, "removeCard:1").state;
      const board = without.screen.screen === "fence" ? take(without, "leaveFence").state : without;
      const open = offers(board);
      expect(open.length).toBeGreaterThan(0);
      const chosen = take(board, `mech:${TRAIN}:berth_1:${open[0]}`).state;
      expect(offers(chosen)).toEqual([]);
      expect(fightTrain(stopAt(chosen, "fight")).cars).toEqual({ "1": Number(open[0]) });
    },
  },
  "water-heal": {
    says: "fact",
    shows: `Water heals a third of 80 on Regular and on Hard. A fight heals its number. Act 1's boss heals the rest on Regular and ${eco.bossHealMissing.hard / 100}% of it on Hard, where a fight heals less.`,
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
        const next = take(won, "skipCard").state;
        expect([won.run.act, next.run.act]).toEqual([1, 2]);
        const lost = HP - won.run.hp;
        expect(next.run.hp - won.run.hp).toBe(difficulty === "regular" ? lost : Math.floor((lost * eco.bossHealMissing.hard) / 10000));
      }
    },
  },
  "water-better": {
    says: "fact",
    shows: "At Water the engine shed makes one Headbutt better and ends the stop with no health healed. The Headbutt is still better in the next fight.",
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
    shows: "The shop takes one card for its price and no second one that visit. The next visit costs more. The Offer takes a card and pays for it.",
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
      const offer = stopAt(toNextAct(stopAt(won, LAST_STOP)), "deal");
      const sold = take(offer, `mech:${TRAIN}:offer:1`).state;
      expect([sold.run.deck[1 as CardUid], sold.run.gold - offer.run.gold]).toEqual([undefined, eco.cardPrice.common]);
    },
  },
  "hard-what": {
    says: "fact",
    shows: `In each fight of the pack, a boss and a hard fight's foes have ${eco.hard.eliteBossHp / 100}% of their health on Hard, and a plain fight's foes the same. A fight heals ${eco.healAfterCase.hard} for ${eco.healAfterCase.regular}, the way to the next act less than all, and a Hard run starts with an Ear Tag.`,
    run: () => {
      for (const [room, foes] of Object.entries(ROOMS)) {
        const tier = game.content.cases[fight(room as FightKey)]!.tier;
        const healths = (difficulty: Difficulty): number[] => {
          const s = buildExampleState(game, fightOf(room as FightKey, Object.fromEntries(foes.map((_, i) => [`Foe${i + 1}`, i + 1])), spare(10), { difficulty }));
          return s.screen.screen === "encounter" ? s.screen.enc.enemies.map((e) => e.maxHp) : [];
        };
        expect([room, healths("hard")]).toEqual([room, healths("regular").map((n) => (tier === "normal" ? n : Math.ceil((n * eco.hard.eliteBossHp) / 10000)))]);
      }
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
    shows: "The maps of ten runs: Act 2 has one stop shown as Unknown, and Acts 1 and 3 none. On the way there it says what it is: The Offer, which can be left with every card kept.",
    run: () => {
      for (let n = 1; n <= 10; n++)
        for (const act of [1, 2, 3]) {
          const s = cloneState(newRun(game, { seed: seed(n), difficulty: "regular" }));
          s.run.act = act as 1 | 2 | 3;
          s.run.map = makeMap(game, s.run);
          const seen = observe(game, s).run.map!;
          const unknown = seen.stops.filter((x) => x.kind === UNKNOWN_STOP).map((x) => s.run.map!.stops.find((m) => m.id === x.id)!.kind);
          expect(unknown, `run ${n}, act ${act}`).toEqual(act === 2 ? ["deal"] : []);
          if (n > 1 || act !== 2) continue;
          expect(seen.kinds[UNKNOWN_STOP]).toBe("Unknown");
          const there = stopAt(s, "deal");
          const view = observe(game, there).run.map!;
          expect(view.kinds[view.stops.find((x) => x.id === view.at)!.kind]).toBe(terms.terms.find((x) => x.id === "the-offer")!.name);
          const left = take(there, observe(game, there).legal.find((l) => l.action.t === "travel")!.key).state;
          expect(deckCards(left.run)).toEqual(deckCards(s.run));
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
  "boss-last": {
    says: "fact",
    shows: "The last boss's moves come for seven turns in the order the line of its hover gives.",
    run: () => FIGHT_KEYS.filter((k) => FIGHTS[k].act === 3 && FIGHTS[k].tier === "boss").forEach(keepsItsOrder),
  },
  "fight-win": {
    says: "fact",
    shows: "One Heeler felled, the fight goes on; the second felled, it is won. The Town felled with its model standing, it is won.",
    plays: [
      {
        setup: fightOf("a1_heelers", HEELERS, [...many("Card", "headbutt", 2), ...spare(3), ...many("Late", "headbutt", 2), ...spare(3, 4)].map((d) => (d.label.startsWith("Spare") ? d : { ...d, upgraded: true }))),
        script: [play("Card1", "HeelerA"), play("Card2", "HeelerA"), now(foesAre("HeelerB")), end(), play("Late1", "HeelerB"), now(foesAre("HeelerB")), play("Late2", "HeelerB"), now(ended("victory"))],
      },
      { setup: fightOf("a2_town", MODELS, [...spare(5), ...KILLER, ...spare(6, 6)]), script: [end(), now(foesAre("Town", "Model1")), ...kill("Town"), now(ended("victory"))] },
    ],
  },
};
