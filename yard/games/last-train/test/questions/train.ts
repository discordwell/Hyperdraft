// The proofs of the answers on the train's own pages (wiki/questions.ts): the flatcars, laying and coupling, the pass,
// activating, Heat, Drag, the highball, and the cards that count what the train does (test/helpers/proof.ts says how one
// is written).
//
// Most play the Drovers: their first move hits Daisy alone, their second lays 1 Drag as well, and their third hits the
// front carriage. The Rail Gang lays 1 Drag on its first and third moves, and the Yard Bull on his second. Of the two
// Rustlers the first climbs onto the back carriage with his first move, then hits the carriage he stands on, while the
// second hits Daisy and climbs aboard a turn later. Coal Shovel, Steam Hammer and Kitchen Car, each made better, win the
// Yard Bull's fight for a turn's energy (`BLAST`), and the first two alone fell a Rustler (`strikes`).

import { expect } from "vitest";
import type { DeckEntry, ExampleSetup, GameState, Json } from "../../../../packages/core/src/index.ts";
import { buildExampleState, legalAction, legalActions, newRun, observe, seed, step } from "../../../../packages/core/src/index.ts";
import { FOES, HARD } from "../../content/foes.ts";
import { FITTINGS } from "../../content/fittings.ts";
import { game } from "../../content/index.ts";
import type { CardKey, FoeKey } from "../../content/keys.ts";
import { CINDER, fitting } from "../../content/keys.ts";
import { KINDS } from "../../mechanics/train/cards.ts";
import { turnAhead } from "../../mechanics/train/forecast.ts";
import { trainTuning } from "../../mechanics/train/tuning.ts";
import type { Act, TrainRun } from "../../mechanics/types.ts";
import { TRAIN, flatActs } from "../../mechanics/types.ts";
import { QUESTIONS } from "../../wiki/questions.ts";
import { fightTrain, runTrain, take } from "../helpers/chart-walk.ts";
import type { Play, Proofs, Step } from "../helpers/proof.ts";
import { DROVE, ONE, actOf, c, can, canLayNow, car, couples, end, events, fightOf, fires, flatcars, forecast, healthOf, heat, layNow, many, now, play, seen, swaps } from "../helpers/proof.ts";
import type { Scene } from "../helpers/scene.ts";
import { bites, foe, hits, idle, scene } from "../helpers/scene.ts";
import { drag, hit } from "../../content/foes/rows.ts";
import { clientEngine, signsOf } from "../helpers/signs.ts";
import { edit } from "../helpers/train-fixture.ts";
import { BLAST, STRIKE, aim, ashEvents, blast, blow, bolted, climbs, loose, playedIn, sits, strikes, withRoom } from "./moves.ts";

const t = trainTuning(game);
const ENERGY = game.content.economy.energy;
const DRAW = game.content.tuning.draw;
const DAISY = 80;

// ---- the cards' numbers ------------------------------------------------------------------------------------------------

const VALVE = KINDS.pressure_valve;
const VALVE_SPENDS = Number(actOf("pressure_valve", "played", "spend").n);
const SHOVEL = actOf("coal_shovel", "coupled", "heat").n;
const SHOVEL_PLAYED = actOf("coal_shovel", "played", "heat").n;
const HAMMER = actOf("steam_hammer", "coupled", "hit").n;
/** What a played Hot Box makes: a Steam Hammer carriage's Heat for one blow. */
const BOXED = Number(actOf("hot_box", "played", "heat").n);
const HAMMER_SPENDS = Number(actOf("steam_hammer", "coupled", "spend").n);
/** A played Steam Hammer: what it deals with this much Heat, and the Heat it takes, at most `STEAM_TAKES`. */
const STEAM = actOf("steam_hammer", "played", "hit");
const STEAM_TAKES = Number(actOf("steam_hammer", "played", "spend").n);
const steamTakes = (heat: number): number => Math.min(heat, STEAM_TAKES);
const steamHits = (heat: number): number => STEAM.plus! + STEAM.n * steamTakes(heat);
const HEAD = actOf("headbutt", "coupled", "hit").n;
const BRACE = actOf("brace", "played", "block").n;
const HEAD_PLAYED = actOf("headbutt", "played", "hit").n;
const SLAG = actOf("slag_shot", "played", "hit").n;
const TRIP = actOf("trip_hammer", "coupled", "hit").n;
/** Daisy's health as a scene is set, and what it has dealt the first foe of one. */
const WHOLE = scene({}).health;
const dealt = (s: Scene): number => 200 - s.foes[0]!;
const HANDFUL_PLAYED = actOf("handful_of_coal", "played", "heat").n;
const SHOVEL_BETTER = actOf("coal_shovel", "played", "heat", 1).n;
const TRIPLE = actOf("runaway_boiler", "played", "multiply", 1).by;
const FLYWHEEL = actOf("flywheel", "played", "hit").plus!;
const FLYWHEEL_EACH = actOf("flywheel", "played", "hit").n;
const FLYWHEEL_RIDES = actOf("flywheel", "coupled", "hit").n;
const JET = actOf("scalding_jet", "coupled", "hit").n;
const HOPPER = actOf("ash_hopper", "coupled", "hit").n;
/** What a coupled Steer Into It deals with this much Block. */
const steers = (block: number): number => Math.floor(block / 2) * actOf("ram", "coupled", "hit").n;
const DINING = actOf("dining_car", "coupled", "on").then.flatMap((a) => (a.do === "energy" ? [a.n] : []))[0]!;
const MAIL_PLAYED = actOf("mail_car", "played", "draw").n;

/** The empty carriages Long Siding adds. */
const SIDING = FITTINGS.long_siding.rules[0].n;
/** The carriages Old Flatcar adds. */
const OLD = FITTINGS.old_flatcar.rules[0].n;

/** What one Runaway Boiler costs with this much Heat left. */
const boils = (heat: number): number => Math.floor(heat / t.boilerEvery);

const DROVERS = healthOf("drover");
/** The hit of a foe's nth move round its order (from 0), with the Strength the moves before it gave. */
const hitsFor = (k: FoeKey, move: number): number => FOES[k].cycle[move]!.does.flatMap((d) => ("hit" in d ? [d.hit] : []))[0]! + [...(FOES[k].first === undefined ? [] : [FOES[k].first]), ...FOES[k].cycle.slice(0, move)].reduce((n, m) => n + (m.grow ?? 0), 0);

/** What the Drovers' second hit takes past three Braces. */
const unmet = Math.max(0, hitsFor("drover", 1) - 3 * actOf("brace", "played", "block").n);

// ---- the setups --------------------------------------------------------------------------------------------------------

const spares = (n: number): DeckEntry[] => many("Spare", "brace", n);
/** A Cinder dealt with the deck, so a proof can name it. */
const cinder = (label: string): DeckEntry => ({ label, card: CINDER, upgraded: false });
const drovers = (deck: readonly DeckEntry[], rest: Partial<ExampleSetup> = {}): ExampleSetup => fightOf("a3_drovers", DROVE, deck, rest);
const bull = (deck: readonly DeckEntry[], rest: Partial<ExampleSetup> = {}): ExampleSetup => fightOf("a1_gate", { Bull: 1 }, deck, rest);
const gang = (deck: readonly DeckEntry[], rest: Partial<ExampleSetup> = {}): ExampleSetup => fightOf("a2_gang", { Gang: 1 }, deck, rest);
const rustlers = (deck: readonly DeckEntry[], rest: Partial<ExampleSetup> = {}): ExampleSetup => fightOf("a1_rustlers", { Rustler: 1, Second: 2 }, deck, rest);
const heelers = (deck: readonly DeckEntry[], rest: Partial<ExampleSetup> = {}): ExampleSetup => fightOf("a1_heelers", { HeelerA: 1, HeelerB: 2 }, deck, rest);

/** The next fight on the map, once this one is won. */
const nextFight: Step = { act: { do: "stop", kind: "fight" } };
/** A Pick-up reached, and the first of its two riders taken. */
const pickUp: readonly Step[] = [{ act: { do: "stop", kind: "pickup" } }, { act: { do: "hub", id: TRAIN, payload: "road:mabel" } }];

/** The run's train with this many flatcars and a card of the deck (its place in it, from 1) in the Berth on flatcar 2. */
const berthOn2 = (n: number, uid: number): Readonly<Record<string, Json>> => ({ [TRAIN]: { flatcars: n, backCar: "home", berths: { berth_2: uid }, byFive: true } satisfies TrainRun as unknown as Json });

// ---- the checks --------------------------------------------------------------------------------------------------------

const heatIs = (n: number) => seen("heat", n);
const dragIs = (n: number) => seen("drag", n);
const energyIs = (n: number) => ({ check: "energy", is: n }) as const;
const hpIs = (n: number) => ({ check: "hp", is: n }) as const;
const foeHp = (enemy: string, is: number) => ({ check: "enemyHp", enemy, is }) as const;
const handIs = (...is: string[]) => ({ check: "hand", is }) as const;
const discardIs = (...is: string[]) => ({ check: "pile", pile: "discard", is }) as const;
/** The cards riding on the train or gone from the fight, in the order they went. */
const outOfDraw = (...is: string[]) => ({ check: "pile", pile: "exhausted", is }) as const;
/** After the foes have acted and before the next turn starts. */
const afterFoes = (...checks: Extract<Step, { readonly afterEnemyTurn: unknown }>["afterEnemyTurn"]): Step => ({ afterEnemyTurn: checks });
/** A Coal Shovel carriage activating; a Headbutt's. */
const shovels = (label: string, flatcar: number): string[] => fires(label, flatcar, [heat(label, flatcar, SHOVEL)]);
const butts = (label: string, flatcar: number): string[] => fires(label, flatcar, [], HEAD);
const uncouples = (label: string, flatcar: number): string => `uncouple:0@${flatcar - 1}/${label}`;

/** A Coupling Rod between two Headbutts, as the three couple and then in the pass: HeadA, behind the Rod by then, moves ahead of it and activates only as the Rod's own. */
const rodFires = (ahead: string, behind: string): string[] => fires("Rod", 2, [swaps(1, 3), ...butts(behind, 1), ...butts(ahead, 3)]);
const between: readonly string[] = [
  ...[couples("HeadA", 1), couples("Rod", 2), couples("HeadB", 3), ...butts("HeadA", 1), ...rodFires("HeadA", "HeadB"), ...butts("HeadB", 1)],
  ...[...butts("HeadB", 1), ...rodFires("HeadB", "HeadA"), "run:3"],
];

// ---- each card of the pack in turn -------------------------------------------------------------------------------------

const KEYS = Object.keys(KINDS) as readonly CardKey[];
const namesOf = (keys: readonly CardKey[]): string[] => keys.map((k) => KINDS[k].name).sort();
/** The key that plays a card of the hand, at the first foe where it is aimed; null for one that can't be played now. */
const playKey = (s: GameState, uid: number): string | null => observe(game, s).legal.find((l) => l.action.t === "play" && new RegExp(`^play:${uid}(:|$)`).test(l.key))?.key ?? null;
const handOf = (s: GameState): readonly number[] => (s.screen.screen === "encounter" ? s.screen.enc.piles.hand.map((x) => Number(x.uid)) : []);
/** The answer the wiki gives to a question. */
/** Whether the Cinder is out of the fight: a card that moves it (Greener Grass to the discard pile, Loading Dock to a carriage) has not burned it. */
const ashIsBurned = (s: GameState): boolean => {
  if (s.screen.screen !== "encounter") return false;
  const { hand, window, unseen, discard } = s.screen.enc.piles;
  return ![...hand.map((x) => x.uid), ...window, ...unseen, ...discard].some((uid) => Number(uid) === ASH_UID) && !Object.values(fightTrain(s).cars).includes(ASH_UID);
};
const answerOf = (id: string): string => Object.values(QUESTIONS).flat().find((x) => x.id === id)!.a;
/** A card played with a better Coal Shovel's Heat made and a Cinder (`ASH_UID`) in hand. */
const ASH_UID = 3;
function playedWithBoth(key: CardKey): GameState {
  const dealt = buildExampleState(game, drovers([c("Card", key), c("Coal", "coal_shovel", true), cinder("Ash"), ...spares(7)]));
  // Enough for the dearest card after the Shovel.
  if (dealt.screen.screen === "encounter") dealt.screen.enc.player.energy = ENERGY + 1;
  const s = take(dealt, "play:2").state;
  expect([fightTrain(s).heat, handOf(s).includes(ASH_UID)]).toEqual([SHOVEL_BETTER, true]);
  return take(s, playKey(s, 1)!).state;
}

export const PROOFS: Proofs = {
  // ---- the train --------------------------------------------------------------------------------------------------------
  "train-keeps": {
    says: "no",
    shows: "A Headbutt coupled in a won fight is still in the deck, and the next fight starts with every flatcar free and no card out of the draw. With a Carry On coupled behind it, both start the next fight coupled.",
    plays: [
      {
        setup: bull([c("Head", "headbutt"), ...spares(4), ...BLAST, ...many("Back", "brace", 4)]),
        script: [
          end("{Head}@1"),
          now(car(1, "headbutt"), outOfDraw("Head")),
          ...blast("Bull"),
          now({ check: "ended", result: "victory" }, { check: "inDeck", card: "Head", is: true }),
          nextFight,
          now(seen("free", t.startFlatcars), car(1, null), outOfDraw()),
        ],
      },
      {
        setup: bull([c("Head", "headbutt"), c("Carry", "carry_on"), ...spares(3), ...BLAST, ...many("Back", "brace", 4)]),
        script: [end("{Head}@1,{Carry}@2"), ...blast("Bull"), now({ check: "ended", result: "victory" }), nextFight, now(car(1, "headbutt"), car(2, "carry_on"), outOfDraw("Head", "Carry"))],
      },
    ],
  },
  "locomotive-flame": {
    says: "fact",
    shows: `The flame's number is the Heat the train holds: 0, then ${SHOVEL_BETTER} with a Coal Shovel+ played, less once a Steam Hammer has spent some, and what is left is still there next turn. With neither in the deck there is no flame.`,
    run: async () => {
      expect((await signsOf(buildExampleState(game, drovers(spares(10))))).flame).toBe(null);
      let s = buildExampleState(game, drovers([c("Shovel", "coal_shovel", true), c("Hammer", "steam_hammer"), ...spares(8)]));
      const flame = async (is: number): Promise<void> => expect([(await signsOf(s)).flame, fightTrain(s).heat]).toEqual([is, is]);
      await flame(0);
      s = take(s, "play:1").state;
      await flame(SHOVEL_BETTER);
      s = take(s, "play:2:e1").state;
      await flame(SHOVEL_BETTER - STEAM_TAKES);
      s = take(s, "endTurn:").state;
      await flame(SHOVEL_BETTER - STEAM_TAKES);
    },
  },
  "carriage-gap": {
    says: "no",
    shows: "With every flatcar free a card can go on any of them. A Double Shift on flatcar 3 activates the Coal Shovel on flatcar 1 past the empty one, and makes the same Heat as right behind it.",
    plays: [3, 2].map((behind): Play => ({
      setup: drovers([c("Shovel", "coal_shovel"), c("Shift", "double_shift"), ...spares(8)]),
      script: [
        now(can("{Shift}@1", true), can("{Shift}@2", true), can("{Shift}@3", true)),
        end(`{Shovel}@1,{Shift}@${behind}`),
        now(car(behind, "double_shift"), car(5 - behind, null), heatIs(4 * SHOVEL)),
      ],
    })),
  },
  "carriage-full": {
    says: "fact",
    shows: "On a full train a card can be played and not laid, and Cut Loose frees the back carriage. With Swing Coupling a card is laid on a full carriage inside the turn, and the old card is in the hand.",
    plays: [
      {
        setup: drovers([...spares(2), c("Shovel", "coal_shovel"), ...many("Fill", "brace", 2), c("Head", "headbutt"), c("Cut", "cut_loose"), ...many("Next", "brace", 5)]),
        script: [
          end("{Spare1}@1,{Spare2}@2,{Shovel}@3"),
          now(seen("free", 0), can("{Next1}@1", false), can("{Next1}@2", false), can("{Next1}@3", false), canLayNow("Next1", 3, false)),
          play("Head", "Drovers"),
          now(foeHp("Drovers", DROVERS - HEAD_PLAYED)),
          play("Cut"),
          now(events(uncouples("Shovel", 3)), handIs("Next1", "Next2", "Next3", "Shovel"), can("{Next1}@1", false), can("{Next1}@3", true)),
        ],
      },
      {
        setup: drovers([...spares(2), c("Shovel", "coal_shovel"), ...many("Fill", "brace", 2), ...many("Next", "brace", 10)], { relics: [fitting("swing_coupling")] }),
        script: [
          end("{Spare1}@1,{Spare2}@2,{Shovel}@3"),
          now(seen("free", 0)),
          layNow("Next1", 3),
          now(car(3, "brace"), handIs("Next2", "Next3", "Next4", "Next5", "Shovel"), energyIs(ENERGY - 1)),
        ],
      },
    ],
  },
  "carriage-more": {
    says: "fact",
    shows: `A Pick-up makes ${t.startFlatcars} flatcars ${t.startFlatcars + 1}, in the next fight too. At ${t.cap} it adds none, and Old Flatcar still adds its ${OLD}. Long Siding adds none to lay on: its ${SIDING} ride behind, taken.`,
    plays: [
      {
        setup: bull([...BLAST, ...spares(7)]),
        script: [now(seen("free", t.startFlatcars)), ...blast("Bull"), ...pickUp, now({ check: "carried", id: TRAIN, at: "flatcars", is: t.startFlatcars + 1 }), nextFight, now(seen("free", t.startFlatcars + 1))],
      },
      {
        setup: bull([...BLAST, ...spares(7)], { mech: flatcars(t.cap) }),
        script: [now(seen("free", t.cap)), ...blast("Bull"), ...pickUp, now({ check: "carried", id: TRAIN, at: "flatcars", is: t.cap })],
      },
      { setup: bull(spares(10), { mech: flatcars(t.cap), relics: [fitting("old_flatcar")] }), script: [now(seen("free", t.cap + OLD))] },
      { setup: bull(spares(10), { mech: flatcars(t.cap), relics: [fitting("long_siding")] }), script: [now(seen("free", t.cap), { check: "carried", id: TRAIN, at: "flatcars", is: t.cap })] },
    ],
  },

  "carriage-most": {
    says: "fact",
    shows: `A full train of ${t.cap} fights with ${t.cap}, with ${t.cap + OLD} beside Old Flatcar and with ${t.cap - 1} beside Flying Switch or Gravity Yard, and the next rider pays ${t.pickUpAtCap} money.`,
    plays: [
      {
        setup: bull([...BLAST, ...spares(7)], { mech: flatcars(t.cap) }),
        script: [now(seen("free", t.cap)), ...blast("Bull"), ...pickUp, now({ check: "events", id: TRAIN, are: ["pickUp:0"] }, { check: "carried", id: TRAIN, at: "flatcars", is: t.cap })],
      },
      ...([["old_flatcar", t.cap + OLD], ["flying_switch", t.cap - 1], ["gravity_yard", t.cap - 1]] as const).map(([key, has]) => ({ setup: bull(spares(10), { mech: flatcars(t.cap), relics: [fitting(key)] }), script: [now(seen("free", has))] })),
    ],
  },
  "carriage-few": {
    says: "fact",
    shows: `A run starts with ${t.startFlatcars}, and Buck's makes it ${t.startFlatcars + 1} before its first fight. A rider's makes one more, and once the Hangman has the back one a fight starts with one fewer than the run has.`,
    plays: [
      {
        setup: bull([...BLAST, ...spares(7)], { mech: flatcars(5) }),
        script: [now(seen("free", 5)), ...blast("Bull"), ...pickUp, now({ check: "carried", id: TRAIN, at: "flatcars", is: 6 }), { act: { do: "scene", id: "a1-late" } }, nextFight, now(seen("free", 5))],
      },
    ],
    run: () => {
      expect(runTrain(newRun(game, { seed: seed(1), difficulty: "regular" })).flatcars).toBe(t.startFlatcars + 1);
    },
  },
  "switch-riders": {
    says: "no",
    shows: `Flying Switch on, a rider makes a run's 5 carriages 6, and the fights go from 4 to 5. A full train has ${t.cap - 1} in a fight, with Gravity Yard too.`,
    plays: [
      {
        setup: bull([...BLAST, ...spares(7)], { mech: flatcars(5), relics: [fitting("flying_switch")] }),
        script: [now(seen("free", 4)), ...blast("Bull"), ...pickUp, now({ check: "carried", id: TRAIN, at: "flatcars", is: 6 }), nextFight, now(seen("free", 5))],
      },
      ...(["flying_switch", "gravity_yard"] as const).map((key) => ({ setup: bull(spares(10), { mech: flatcars(t.cap), relics: [fitting(key)] }), script: [now(seen("free", t.cap - 1))] })),
    ],
  },

  // ---- the carriages ----------------------------------------------------------------------------------------------------
  "carriage-free": {
    says: "no",
    shows: "A Coal Shovel takes 1 energy to lay. It activates in the next two passes, twice in each with a Double Shift behind it, and each turn still starts with all its energy.",
    plays: [
      {
        setup: drovers([c("Shovel", "coal_shovel"), c("Shift", "double_shift"), c("Rear", "brace"), ...many("Head", "headbutt", 2), ...spares(10)]),
        script: [
          now(can("{Shovel}@1,{Shift}@2,{Rear}@3", true)),
          end("{Shovel}@1,{Shift}@2,{Rear}@3"),
          now(energyIs(ENERGY), heatIs(4 * SHOVEL)),
          end(),
          // The Drovers' 1 Drag holds the Brace at the rear.
          now(energyIs(ENERGY), heatIs(6 * SHOVEL)),
        ],
      },
      {
        setup: drovers([c("Shovel", "coal_shovel"), ...many("Head", "headbutt", 3), ...spares(6)]),
        script: [play("Head1", "Drovers"), play("Head2", "Drovers"), now(energyIs(1), can("{Shovel}@1", true)), play("Head3", "Drovers"), now(energyIs(0), can("{Shovel}@1", false))],
      },
    ],
  },
  "carriage-when": {
    says: "yes",
    shows: "A Headbutt activates as the turn it was laid ends, in the pass that follows and in the next one. The Brace behind it does too, until the Drovers' Drag holds it. A Coal Shovel the Rustler climbs onto activates as it couples and not in the pass.",
    plays: [
      {
        setup: drovers([c("Head", "headbutt"), ...spares(14)]),
        script: [
          end("{Head}@1,{Spare1}@2"),
          now(events(couples("Head", 1), couples("Spare1", 2), ...butts("Head", 1), ...fires("Spare1", 2), ...butts("Head", 1), ...fires("Spare1", 2), "run:2")),
          end(),
          now(events("drag:1", ...butts("Head", 1), "run:1"), sits(2, "drag")),
        ],
      },
      {
        setup: rustlers([c("Head", "headbutt"), c("Shovel", "coal_shovel"), ...spares(8)]),
        script: [end("{Head}@1,{Shovel}@2"), now(events(couples("Head", 1), couples("Shovel", 2), ...butts("Head", 1), ...shovels("Shovel", 2), climbs(2), ...butts("Head", 1), "run:1"), sits(2, "boarder"))],
      },
    ],
  },
  "carriage-move": {
    says: "yes",
    shows: "Coupling Rod swaps the carriages on flatcars 1 and 2. Cut Loose then takes the rear one off, and its card is laid again on flatcar 3. Moove Over, played or laid, lists moves to make (play-lines.test.ts makes them). Every other card the game offers leaves each carriage that still rides where it was, and lists none.",
    plays: [
      {
        setup: drovers([c("Head", "headbutt"), c("Shovel", "coal_shovel"), ...spares(3), c("Rod", "coupling_rod"), c("Cut", "cut_loose"), ...many("Next", "brace", 8)]),
        script: [
          end("{Head}@1,{Shovel}@2"),
          play("Rod"),
          now(car(1, "coal_shovel"), car(2, "headbutt")),
          play("Cut"),
          now(car(1, "coal_shovel"), car(2, null), handIs("Next1", "Next2", "Next3", "Head")),
          end("{Head}@3"),
          now(car(1, "coal_shovel"), car(2, null), car(3, "headbutt")),
        ],
      },
    ],
    run: () => {
      const moves: CardKey[] = [];
      for (const key of (Object.keys(KINDS) as CardKey[]).filter((k) => KINDS[k].rarity !== "special")) {
        // The Yard Bull's Drag keeps the pass still, and his second move hits Daisy alone.
        const dealt = take(buildExampleState(game, bull([c("Head", "headbutt"), c("Shovel", "coal_shovel"), ...spares(3), c("Card", key), ...many("Next", "brace", 9)])), "endTurn:1@1,2@2").state;
        const before = fightTrain(dealt).cars;
        const after = [playKey(dealt, 6), "endTurn:6@3"].flatMap((k) => (k === null ? [] : [fightTrain(take(dealt, k).state).cars]));
        expect(after.length, `${key} was played or laid`).toBeGreaterThan(0);
        const at = (cars: typeof before, uid: number): string | undefined => Object.keys(cars).find((f) => cars[f] === uid);
        const lets = [playKey(dealt, 6), "endTurn:6@3"].some((k) => k !== null && legalActions(game, take(dealt, k).state).some((l) => l.key.startsWith("mech:train:move:")));
        if (lets || after.some((cars) => [1, 2].some((uid) => at(cars, uid) !== undefined && at(cars, uid) !== at(before, uid)))) moves.push(key);
      }
      expect(moves.sort()).toEqual(["coupling_rod", "moove_over"]);
    },
  },
  "carriage-draw": {
    says: "no",
    shows: "A deck of six draws around its coupled Headbutt when it reshuffles. Played, the Headbutt is drawn again. Off the train it is back in the hand, and after the fight nothing is out of the draw.",
    plays: [
      {
        setup: drovers([c("Head", "headbutt"), ...spares(4), c("Cut", "cut_loose")], { shuffles: [["Head", "Spare1", "Spare2", "Spare3", "Spare4", "Cut"], ["Spare1", "Spare2", "Spare3", "Spare4"]] }),
        script: [end("{Head}@1"), now(outOfDraw("Head"), handIs("Cut", "Spare1", "Spare2", "Spare3", "Spare4")), play("Cut"), now(outOfDraw(), handIs("Spare1", "Spare2", "Spare3", "Spare4", "Head"))],
      },
      {
        setup: drovers([c("Head", "headbutt"), ...spares(4), c("Cut", "cut_loose")], { shuffles: [["Head", "Spare1", "Spare2", "Spare3", "Spare4", "Cut"], ["Head", "Spare1", "Spare2", "Spare3", "Spare4"]] }),
        script: [play("Head", "Drovers"), end(), now(handIs("Cut", "Head", "Spare1", "Spare2", "Spare3"))],
      },
      {
        setup: bull([c("Head", "headbutt"), ...spares(4), ...BLAST, ...many("Back", "brace", 4)]),
        script: [end("{Head}@1"), now(outOfDraw("Head")), ...blast("Bull"), nextFight, now(outOfDraw(), { check: "inDeck", card: "Head", is: true })],
      },
    ],
  },
  "carriage-worth": {
    says: "fact",
    shows: `A Headbutt played deals ${HEAD_PLAYED}. Coupled, it has dealt ${2 * HEAD} after the first pass and ${3 * HEAD} after the second, with a Brace behind it to take the Drovers' Drag.`,
    plays: [
      { setup: drovers([c("Head", "headbutt"), ...spares(9)]), script: [play("Head", "Drovers"), now(foeHp("Drovers", DROVERS - HEAD_PLAYED)), end(), end(), now(foeHp("Drovers", DROVERS - HEAD_PLAYED))] },
      {
        setup: drovers([c("Head", "headbutt"), ...spares(14)]),
        script: [
          end("{Head}@1,{Spare1}@2"),
          now(events(couples("Head", 1), couples("Spare1", 2), ...butts("Head", 1), ...fires("Spare1", 2), ...butts("Head", 1), ...fires("Spare1", 2), "run:2"), foeHp("Drovers", DROVERS - 2 * HEAD)),
          end(),
          now(foeHp("Drovers", DROVERS - HEAD_PLAYED)),
        ],
      },
    ],
  },

  "play-lost": {
    says: "fact",
    shows: "With Go Down Swinging coupled, Cut Loose takes a Headbutt off and it deals its Play line's damage. Laid again and taken off again in that turn it deals nothing, and destroyed by a foe as the turn ends it deals the damage once more. A Cinder destroyed deals nothing.",
    run: () => {
      const twice = scene({ hand: ["cut_loose", "cut_loose"], cars: ["go_down_swinging", "headbutt"], energy: 9, foes: [bites(3)] }).play("cut_loose");
      expect(dealt(twice)).toBe(HEAD_PLAYED);
      const again = scene({ hand: ["cut_loose", "cut_loose"], cars: ["go_down_swinging", "brace", "headbutt"], energy: 9, fittings: ["swing_coupling"], foes: [bites(BRACE + 3)] }).play("cut_loose").lay("headbutt", 2).play("cut_loose");
      const before = dealt(again);
      expect(before).toBe(HEAD_PLAYED);
      // It couples again as the turn ends, for its own hit and the 1 of Swing Coupling, and the bite destroys it.
      expect(dealt(again.lay("headbutt", 2).end()) - before).toBeGreaterThanOrEqual(HEAD + HEAD_PLAYED);
      expect(dealt(scene({ cars: ["go_down_swinging", "cinder"], foes: [bites(3)] }).end())).toBe(0);
    },
  },

  // ---- laying and coupling ----------------------------------------------------------------------------------------------
  "play-cant": {
    says: "fact",
    shows: "With 3 energy a Headbutt can be played, and neither a Cinder nor Hard's Ear Tag can, though both can be laid. With Slingshot played the Cinder can be. With no energy left the Headbutt can't, and says so when pointed at.",
    run: async () => {
      const tag: DeckEntry = { label: "Tag", card: game.content.hardJunk, upgraded: false };
      const start = buildExampleState(game, drovers([...many("Head", "headbutt", 3), cinder("Ash"), tag, ...spares(10)]));
      expect([1, 4, 5].map((uid) => playKey(start, uid) !== null)).toEqual([true, false, false]);
      for (const uid of [4, 5]) expect(fightTrain(take(start, `endTurn:${uid}@1`).state).cars).toMatchObject({ "1": uid });
      const slung = buildExampleState(game, drovers([c("Sling", "slingshot"), cinder("Ash"), tag, ...spares(10)]));
      expect([slung, take(slung, playKey(slung, 1)!).state].map((s) => [2, 3].map((uid) => playKey(s, uid) !== null))).toEqual([[false, false], [true, false]]);
      const one = buildExampleState(game, drovers([...many("Head", "headbutt", 4), ...spares(6)]));
      const out = [1, 2, 3].reduce((s, uid) => take(s, playKey(s, uid)!).state, one);
      expect(handOf(out).map((uid) => playKey(out, uid))).toEqual([null, null]);
      const said = async (s: GameState): Promise<string> => (await signsOf(s)).says(KINDS.headbutt.name) ?? "";
      expect(await said(one)).not.toContain("energy");
      expect(await said(out)).toBe(`${KINDS.headbutt.name} costs 1 energy, and you have none left.`);
    },
  },
  "lay-back": {
    says: "yes",
    shows: "A Headbutt laid on flatcar 1 is out of the hand and 1 energy is gone. Pressed there, it is back in the hand with its energy, and the page is as it was. Once the turn has ended it can't be taken back. One laid over it with Swing Coupling can't be pressed off, and UNDO takes it back.",
    run: async () => {
      const engine = await clientEngine();
      const after = (s: unknown, key: string): unknown => {
        const r = engine.step(s as never, key as never);
        if (!r.ok) throw new Error(`${key}: ${r.reason}`);
        return r.state;
      };
      type Seen = { readonly fight: { readonly energy: number }; readonly lays: readonly unknown[] };
      const on = (s: unknown): Seen => engine.observe(s as never) as unknown as Seen;
      const lifts = (s: unknown): readonly string[] => engine.legal(engine.observe(s as never)).map((l) => l.key as string).filter((k) => k.startsWith("lift:"));
      const start = { inner: buildExampleState(game, drovers([c("Head", "headbutt"), ...spares(14)])), seam: [] };
      const laid = after(start, "lay:1@1");
      expect([on(start).fight.energy, on(laid).fight.energy, on(laid).lays, lifts(laid)]).toEqual([ENERGY, ENERGY - 1, [{ card: 1, flatcar: 1 }], ["lift:1"]]);
      expect(on(after(laid, "lift:1"))).toEqual(on(start));
      expect(lifts(after(laid, "endTurn:"))).toEqual([]);
      const swinging = { inner: buildExampleState(game, drovers([c("Head", "headbutt"), ...spares(14)], { relics: [fitting("swing_coupling")] })), seam: [] };
      const coupled = after(after(swinging, "lay:1@1"), "endTurn:");
      const over = engine.legal(engine.observe(coupled as never)).find((l) => /^lay:\d+@1$/.test(l.key as string));
      const r = engine.step(coupled as never, over!.key);
      if (!r.ok) throw new Error(`${over!.key as string}: ${r.reason}`);
      expect([lifts(r.state), engine.undoable(r.action, r.log, coupled as never)]).toEqual([[], true]);
    },
  },
  "lay-zero": {
    says: "yes",
    shows: `Pressure Valve costs ${VALVE.cost[0]} to play. With no energy left it can be played and can't be laid, and with ${t.layFloor} left it can be laid.`,
    plays: [
      {
        setup: drovers([c("Valve", "pressure_valve"), ...many("Head", "headbutt", 4), ...spares(5)]),
        script: [
          play("Head1", "Drovers"),
          play("Head2", "Drovers"),
          now(energyIs(t.layFloor), can("{Valve}@1", true)),
          play("Head3", "Drovers"),
          now(energyIs(0), { check: "canPlay", card: "Valve", is: true }, can("{Valve}@1", false)),
        ],
      },
    ],
  },
  "lay-now": {
    says: "yes",
    shows: "A Headbutt laid against the Rail Gang couples and hits once, and only then do they lay their Drag, which keeps it out of the next pass.",
    plays: [{ setup: gang([c("Head", "headbutt"), ...spares(9)]), script: [end("{Head}@1"), now(events(couples("Head", 1), ...butts("Head", 1), "drag:1", "run:0"), foeHp("Gang", healthOf("rail_gang") - HEAD))] }],
  },
  "lay-many": {
    says: "fact",
    shows: "With 3 energy, three Headbutts can be laid at once and four can't, until Second Wind gives the energy for the fourth. On two flatcars only two can be laid.",
    plays: [
      {
        setup: drovers([c("Blow", "blowdown"), ...many("Head", "headbutt", 4), ...spares(5)], { mech: flatcars(4) }),
        script: [
          now(energyIs(ENERGY), can("{Head1}@1,{Head2}@2,{Head3}@3", true), can("{Head1}@1,{Head2}@2,{Head3}@3,{Head4}@4", false)),
          play("Blow"),
          now(can("{Head1}@1,{Head2}@2,{Head3}@3,{Head4}@4", true)),
          end("{Head1}@1,{Head2}@2,{Head3}@3,{Head4}@4"),
          now(seen("free", 0)),
        ],
      },
      { setup: drovers([...many("Head", "headbutt", 5), ...spares(5)], { mech: flatcars(2) }), script: [now(energyIs(ENERGY), can("{Head1}@1,{Head2}@2", true), can("{Head1}@1,{Head2}@2,{Head3}@3", false))] },
    ],
  },
  "lay-order": {
    says: "fact",
    shows: "Two Headbutts laid with the rear one named first: both couple, then the one on flatcar 1 activates, then the one on 3.",
    plays: [
      {
        setup: drovers([c("Front", "headbutt"), c("Back", "headbutt"), ...spares(8)]),
        script: [
          end("{Back}@3,{Front}@1"),
          now(events(couples("Front", 1), couples("Back", 3), ...butts("Front", 1), ...butts("Back", 3), ...butts("Front", 1), ...butts("Back", 3), "run:2"), car(1, "headbutt"), car(2, null), car(3, "headbutt")),
        ],
      },
    ],
  },
  "lay-one-highball": {
    says: "fact",
    shows: "A Headbutt laid with a Highball hits as it couples and again in the Highball, before the Rail Gang act. Against the Drovers, who lay no Drag that turn, the next pass makes it three.",
    plays: [
      { setup: gang([c("Head", "headbutt"), ...spares(9)]), script: [end("{Head}@1:hb"), now(events(couples("Head", 1), ...butts("Head", 1), ...butts("Head", 1), "highball:1", "drag:1", "run:0"))] },
      { setup: drovers([c("Head", "headbutt"), ...spares(9)]), script: [end("{Head}@1:hb"), now(events(couples("Head", 1), ...butts("Head", 1), ...butts("Head", 1), "highball:1", ...butts("Head", 1), "run:1"), foeHp("Drovers", DROVERS - 3 * HEAD))] },
    ],
  },
  "lay-switch": {
    says: "fact",
    shows: "With Flying Switch and 1 energy, Buffalo Gun (2) laid first is free, behind a Headbutt (1) or not, and the Headbutt takes the energy. With the Headbutt laid first the Gun can't be paid for. A Headbutt laid on a loaded carriage with Swing Coupling is the first one as well, and the Gun after it costs its 2.",
    plays: [
      ...([true, false] as const).map((gun): Play => ({
        setup: drovers([c("Gun", "buffalo_gun"), ...many("Head", "headbutt", 4), ...spares(5)], { relics: [fitting("flying_switch")] }),
        script: [
          play("Head1", "Drovers"),
          play("Head2", "Drovers"),
          now(energyIs(1)),
          ...(gun
            ? [layNow("Gun", 2), now(energyIs(1)), layNow("Head3", 1), now(energyIs(0)), end(), now(car(1, "headbutt"), car(2, "buffalo_gun"))]
            : [layNow("Head3", 1), now(energyIs(1), canLayNow("Gun", 2, false), canLayNow("Head4", 2, true))]),
        ],
      })),
      {
        setup: drovers([...spares(5), c("Gun", "buffalo_gun"), ...many("Head", "headbutt", 4), ...many("Next", "brace", 5)], { relics: [fitting("flying_switch"), fitting("swing_coupling")], mech: flatcars(5) }),
        script: [end("{Spare1}@4"), now(energyIs(ENERGY)), layNow("Head3", 4), now(energyIs(ENERGY)), layNow("Gun", 1), now(energyIs(ENERGY - KINDS.buffalo_gun.cost[0]))],
      },
    ],
  },
  "lay-activate": {
    says: "no",
    shows: "With a Headbutt coupled and a Coal Shovel to lay behind it, Double Shift and Open Her Up activate the Headbutt alone. The Shovel first activates as it couples. Laid with Swing Coupling on the Brace at the back it is coupled at once, and both activate it.",
    plays: [
      {
        setup: drovers([c("Head", "headbutt"), ...spares(4), c("Shovel", "coal_shovel"), c("Shift", "double_shift"), c("Open", "open_her_up"), ...many("Next", "brace", 7)]),
        script: [
          end("{Head}@1"),
          now(can("{Shovel}@2", true)),
          play("Shift"),
          now(events(...butts("Head", 1))),
          play("Open"),
          now(events(...butts("Head", 1), "highball:1"), heatIs(0)),
          end("{Shovel}@2"),
          now(events(couples("Shovel", 2), ...shovels("Shovel", 2), "drag:1", ...butts("Head", 1), "run:1")),
        ],
      },
      {
        setup: drovers([c("Head", "headbutt"), ...spares(4), c("Shovel", "coal_shovel"), c("Shift", "double_shift"), c("Open", "open_her_up"), ...many("Next", "brace", 7)], { relics: [fitting("swing_coupling")] }),
        script: [
          end("{Head}@1,{Spare1}@2"),
          layNow("Shovel", 2),
          now(events(uncouples("Spare1", 2), couples("Shovel", 2)), heatIs(0)),
          play("Shift"),
          now(events(...shovels("Shovel", 2)), heatIs(SHOVEL)),
          play("Open"),
          now(events(...butts("Head", 1), ...shovels("Shovel", 2), "highball:2"), heatIs(2 * SHOVEL)),
        ],
      },
    ],
  },
  "couple-play": {
    says: "fact",
    shows: `Coal Shovel played makes its ${SHOVEL_PLAYED} Heat once and goes to the discard pile. Laid, it makes nothing until the turn ends, then ${SHOVEL} as it couples and ${SHOVEL} in each of the next two passes.`,
    plays: [
      { setup: drovers([c("Shovel", "coal_shovel"), ...spares(14)]), script: [play("Shovel"), now(heatIs(SHOVEL_PLAYED), discardIs("Shovel")), end(), now(heatIs(SHOVEL_PLAYED)), end(), now(heatIs(SHOVEL_PLAYED))] },
      {
        setup: drovers([c("Shovel", "coal_shovel"), ...spares(14)]),
        script: [now(heatIs(0)), end("{Shovel}@1,{Spare1}@2"), now(events(couples("Shovel", 1), couples("Spare1", 2), ...shovels("Shovel", 1), ...fires("Spare1", 2), ...shovels("Shovel", 1), ...fires("Spare1", 2), "run:2"), heatIs(2 * SHOVEL)), end(), now(heatIs(3 * SHOVEL))],
      },
    ],
  },

  // ---- the pass ---------------------------------------------------------------------------------------------------------
  "pass-first": {
    says: "yes",
    shows: "A fight opens with a pass that runs no carriage. With a Coal Shovel in the Berth the same first turn starts with its Heat made.",
    plays: [
      { setup: bull([...BLAST, ...spares(7)]), script: [now(heatIs(0), seen("free", t.startFlatcars)), ...blast("Bull"), nextFight, now({ check: "turn", is: 1 }, events("run:0"))] },
      { setup: drovers([c("Shovel", "coal_shovel"), ...spares(9)], { relics: [fitting("first_class_berth")], mech: berthOn2(t.startFlatcars, 1) }), script: [now({ check: "turn", is: 1 }, car(2, "coal_shovel"), heatIs(SHOVEL))] },
    ],
  },
  "pass-order": {
    says: "yes",
    shows: "Coal Shovel ahead of Steam Hammer: the Hammer hits each time, with the Heat just made. Behind it, the Hammer has nothing as they couple, and in the pass it spends the Heat the Shovel made before.",
    plays: [
      {
        setup: drovers([c("Shovel", "coal_shovel"), c("Hammer", "steam_hammer"), ...spares(8)]),
        script: [
          end("{Shovel}@1,{Hammer}@2"),
          now(events(couples("Shovel", 1), couples("Hammer", 2), ...shovels("Shovel", 1), ...fires("Hammer", 2, [], HAMMER), ...shovels("Shovel", 1), ...fires("Hammer", 2, [], HAMMER), "run:2"), heatIs(2 * (SHOVEL - HAMMER_SPENDS))),
        ],
      },
      {
        setup: drovers([c("Shovel", "coal_shovel"), c("Hammer", "steam_hammer"), ...spares(8)]),
        script: [
          end("{Hammer}@1,{Shovel}@2"),
          now(events(couples("Hammer", 1), couples("Shovel", 2), ...fires("Hammer", 1), ...shovels("Shovel", 2), ...fires("Hammer", 1, [], HAMMER), ...shovels("Shovel", 2), "run:2"), heatIs(2 * SHOVEL - HAMMER_SPENDS)),
        ],
      },
    ],
  },
  "pass-draw": {
    says: "yes",
    shows: "Mail Car's carriage draws in the pass, one card past the hand and the one it drew as it coupled, and that last card can be played.",
    plays: [
      {
        setup: drovers([c("Mail", "mail_car"), ...spares(4), c("AsItCouples", "brace"), ...many("Next", "brace", 5), c("Drawn", "headbutt"), ...many("Back", "brace", 3)]),
        script: [end("{Mail}@1"), now({ check: "turn", is: 2 }, handIs("AsItCouples", "Next1", "Next2", "Next3", "Next4", "Next5", "Drawn")), play("Drawn", "Drovers"), now(foeHp("Drovers", DROVERS - HEAD_PLAYED))],
      },
    ],
  },
  "pass-end-draw": {
    says: "no",
    shows: `Mail Car draws as it couples, in the pass, and in a Highball as the turn ends. What it drew as the turn ended is in the next hand, on top of the ${DRAW} and the one of the pass. What it draws in Open Her Up's Highball is in the hand at once, and can be played.`,
    plays: [
      {
        setup: drovers([c("Mail", "mail_car"), ...spares(4), c("Kept", "headbutt"), ...many("Next", "brace", 5), c("InThePass", "headbutt"), c("KeptAgain", "headbutt"), ...many("Then", "brace", 4), ...many("Back", "brace", 5)]),
        script: [
          end("{Mail}@1"),
          now(events(couples("Mail", 1), ...fires("Mail", 1), "later:1", ...fires("Mail", 1), "run:1"), handIs("Kept", "Next1", "Next2", "Next3", "Next4", "Next5", "InThePass")),
          end(":hb"),
          // Drag holds Mail Car out of the pass.
          now(sits(1, "drag"), { check: "canPlay", card: "KeptAgain", is: true }, { check: "pile", pile: "draw", is: many("Back", "brace", 5).slice(1).map((d) => d.label) }),
        ],
      },
      {
        setup: drovers([c("Mail", "mail_car"), ...spares(4), c("Kept", "brace"), c("Open", "open_her_up"), ...many("Next", "brace", 4), c("InThePass", "headbutt"), c("InTheHighball", "headbutt"), ...many("Back", "brace", 5)]),
        script: [end("{Mail}@1"), play("Open"), now(handIs("Kept", "Next1", "Next2", "Next3", "Next4", "InThePass", "InTheHighball")), play("InTheHighball", "Drovers"), now(foeHp("Drovers", DROVERS - HEAD_PLAYED))],
      },
    ],
  },

  // ---- activating -------------------------------------------------------------------------------------------------------
  "activate-boarded": {
    says: "no",
    shows: "The Rustler stands on a Coal Shovel at the rear: a played Double Shift and an Open Her Up make no Heat from it. Once he is beaten, a second Double Shift does.",
    plays: [
      {
        setup: rustlers([c("Head", "headbutt"), c("Shovel", "coal_shovel"), ...spares(3), c("Shift1", "double_shift"), c("Blow", "blowdown"), ...STRIKE, c("Shift2", "double_shift"), ...many("Back", "brace", 5)]),
        script: [
          end("{Head}@1,{Shovel}@2"),
          now(sits(2, "boarder"), heatIs(SHOVEL)),
          play("Shift1"),
          now(events(), heatIs(SHOVEL)),
          play("Blow"),
          ...strikes("Rustler"),
          now({ check: "enemies", are: ["Second"] }, sits(2, null), heatIs(SHOVEL + SHOVEL_BETTER - STEAM_TAKES)),
          play("Shift2"),
          now(events(...shovels("Shovel", 2)), heatIs(2 * SHOVEL + SHOVEL_BETTER - STEAM_TAKES)),
        ],
      },
      {
        setup: rustlers([c("Head", "headbutt"), c("Shovel", "coal_shovel"), ...spares(3), c("Open", "open_her_up"), ...many("Back", "brace", 9)]),
        script: [end("{Head}@1,{Shovel}@2"), play("Open"), now(events(...butts("Head", 1), "highball:1"), heatIs(SHOVEL))],
      },
    ],
  },
  "activate-dragged": {
    says: "yes",
    shows: "The Rail Gang's 1 Drag holds a Coal Shovel at the rear. In the pass the Open Her Up ahead of it can't activate it. After the pass a played Double Shift does, with the Drag still there.",
    plays: [
      {
        setup: gang([c("Open", "open_her_up"), c("Shovel", "coal_shovel"), ...spares(3), c("Shift", "double_shift"), ...many("Next", "brace", 9)]),
        script: [
          end("{Open}@1,{Shovel}@2"),
          now(events(couples("Open", 1), couples("Shovel", 2), ...fires("Open", 1, shovels("Shovel", 2)), ...shovels("Shovel", 2), "drag:1", ...fires("Open", 1), "run:1"), sits(2, "drag"), heatIs(2 * SHOVEL)),
          play("Shift"),
          now(events(...shovels("Shovel", 2)), dragIs(1), heatIs(3 * SHOVEL)),
        ],
      },
    ],
  },
  "activate-number": {
    says: "fact",
    shows: "A Cowhand behind which an Overtime rides hits for 2 as the turn ends and, with the cow it then has, for 3 as the next starts: 2 stands over it and 3 behind, in outline. A foe with 1 Block loses 1 less, and the numbers are the same.",
    run: () => {
      const COWHAND = actOf("cowhand", "coupled", "hit").n;
      const s = scene({ cars: ["cowhand", "overtime"] });
      const guarded = edit(s.s, (es) => void (es.enc.enemies[0]!.block = 1), s.game);
      for (const [state, blocked] of [[s.s, 0], [guarded, 1]] as const) {
        const said = turnAhead(s.game, state, "")!;
        const uid = said.cars.find((x) => x.flatcar === 1)!.card;
        expect(said.works[String(uid)]).toEqual({ now: { hit: [COWHAND] }, then: { hit: [COWHAND + 1] } });
        const foe = (x: GameState): number => (x.screen.screen === "encounter" ? x.screen.enc.enemies[0]!.hp : 0);
        const r = step(s.game, state, legalAction(s.game, state, "endTurn:")!.action);
        if (!r.ok) throw new Error("the turn does not end");
        expect(foe(state) - foe(r.state)).toBe(COWHAND + COWHAND + 1 - blocked);
      }
    },
  },
  "activate-listens": {
    says: "fact",
    shows: "A played Double Shift activates each of the three at the rear, and nothing follows: no energy, no card, no Heat and no other carriage.",
    plays: (["dining_car", "salvage_crew", "dead_mans_switch"] as const).map((k): Play => ({
      setup: drovers([c("Shovel", "coal_shovel"), c("Listens", k), ...spares(3), c("Shift", "double_shift"), ...many("Next", "brace", 9)]),
      script: [
        end("{Shovel}@1,{Listens}@2"),
        now(energyIs(ENERGY + (k === "dining_car" ? DINING : 0)), handIs("Shift", "Next1", "Next2", "Next3", "Next4")),
        play("Shift"),
        now(events(...fires("Listens", 2)), energyIs(ENERGY + (k === "dining_car" ? DINING : 0) - KINDS.double_shift.cost[0]), handIs("Next1", "Next2", "Next3", "Next4"), seen("repeats", 1)),
      ],
    })),
  },
  "activate-loop": {
    says: "no",
    shows: "Open Her Up activates the carriage behind it, and Double Shift the one ahead. Side by side, each sets the other off and is set off once more, and the chain ends there. Two Double Shifts behind a Coal Shovel stop as well.",
    plays: [
      {
        setup: drovers([c("Open", "open_her_up"), c("Shift", "double_shift"), ...spares(8)]),
        script: [now(forecast("{Open}@1,{Shift}@2", "Open@0:0", "Shift@1:0", "Open@0:0x2", "Shift@1:0x2", "Open@0:0x3", "Shift@1:0x3")), end("{Open}@1,{Shift}@2"), now({ check: "turn", is: 2 }, foeHp("Drovers", DROVERS))],
      },
      {
        setup: drovers([c("Shovel", "coal_shovel"), c("ShiftA", "double_shift"), c("ShiftB", "double_shift"), ...spares(7)]),
        script: [now(forecast("{Shovel}@1,{ShiftA}@2,{ShiftB}@3", "Shovel@0:0", "ShiftA@1:0", "Shovel@0:0x2", "ShiftB@2:0", "ShiftA@1:0x2", "Shovel@0:0x3"))],
      },
    ],
  },
  "activate-rods": {
    says: "yes",
    shows: "Two Coupling Rods behind a Headbutt: the first activates the second, which swaps and activates the Headbutt and not the first Rod.",
    plays: [
      {
        setup: drovers([c("Head", "headbutt"), c("RodA", "coupling_rod"), c("RodB", "coupling_rod"), ...spares(7)]),
        script: [
          // RodA swaps the Headbutt and RodB and activates RodB, now on flatcar 1; RodB swaps RodA and the Headbutt and activates the Headbutt alone; then RodA activates the Headbutt.
          now(forecast("{Head}@1,{RodA}@2,{RodB}@3", "Head@0:0", "RodA@1:0", "RodB@0:0", "Head@1:0x2", "Head@1:0x3", "RodB@0:0x2", "RodA@1:0x2", "Head@0:0x4", "Head@0:0x5")),
        ],
      },
    ],
  },

  // ---- repeats ----------------------------------------------------------------------------------------------------------
  "repeat-highball": {
    says: "yes",
    shows: `A Headbutt that hit in the pass hits again in Open Her Up's Highball: a Flywheel played before it deals its plain ${FLYWHEEL}, and one after it ${FLYWHEEL_EACH} more. A Flywheel at the back of three deals ${3 * FLYWHEEL_RIDES} in a Highball, for the two ahead and itself.`,
    plays: [
      {
        setup: drovers([c("Head", "headbutt"), ...spares(4), c("Fly1", "flywheel"), c("Open", "open_her_up"), c("Fly2", "flywheel"), ...many("Next", "brace", 7)]),
        script: [
          end("{Head}@1"),
          now(seen("repeats", 0)),
          play("Fly1", "Drovers"),
          now(foeHp("Drovers", DROVERS - 2 * HEAD - FLYWHEEL)),
          play("Open"),
          now(events(...butts("Head", 1), "highball:1"), seen("repeats", 1)),
          play("Fly2", "Drovers"),
          now(foeHp("Drovers", DROVERS - 3 * HEAD - 2 * FLYWHEEL - FLYWHEEL_EACH)),
        ],
      },
      {
        setup: drovers([c("HeadA", "headbutt"), c("HeadB", "headbutt"), c("Fly", "flywheel"), ...spares(12)]),
        script: [end("{HeadA}@1,{HeadB}@2,{Fly}@3"), now(foeHp("Drovers", DROVERS - 4 * HEAD)), end(":hb"), afterFoes(foeHp("Drovers", DROVERS - 6 * HEAD - 3 * FLYWHEEL_RIDES))],
      },
    ],
  },
  "repeat-first": {
    says: "fact",
    shows: `The Rail Gang's Drag holds a Coal Shovel out of the pass. A Double Shift activates it for the first time this turn, and a played Flywheel deals its plain ${FLYWHEEL}. A second Double Shift makes it a repeat, and the next Flywheel deals ${FLYWHEEL_EACH} more. A carriage that activated in the pass is a repeat at the first.`,
    plays: [
      {
        setup: gang([c("Shovel", "coal_shovel"), ...spares(4), c("Shift1", "double_shift"), c("Fly1", "flywheel"), c("Shift2", "double_shift"), c("Fly2", "flywheel"), c("Blow", "blowdown"), ...many("Next", "brace", 6)]),
        script: [
          end("{Shovel}@1"),
          now(sits(1, "drag"), foeHp("Gang", healthOf("rail_gang"))),
          play("Blow"),
          play("Shift1"),
          now(events(...shovels("Shovel", 1))),
          play("Fly1", "Gang"),
          now(foeHp("Gang", healthOf("rail_gang") - FLYWHEEL)),
          play("Shift2"),
          play("Fly2", "Gang"),
          now(foeHp("Gang", healthOf("rail_gang") - 2 * FLYWHEEL - FLYWHEEL_EACH)),
        ],
      },
      {
        setup: drovers([c("Shovel", "coal_shovel"), ...spares(4), c("Shift", "double_shift"), c("Fly", "flywheel"), ...many("Next", "brace", 8)]),
        script: [end("{Shovel}@1"), play("Shift"), play("Fly", "Drovers"), now(foeHp("Drovers", DROVERS - FLYWHEEL - FLYWHEEL_EACH))],
      },
    ],
  },
  "repeat-laid": {
    says: "fact",
    shows: `A Headbutt and a Flywheel laid together: neither has repeated, and the Flywheel hits nothing. Laid with a Highball both repeat in it, and the Flywheel deals ${2 * FLYWHEEL_RIDES}.`,
    plays: (["", ":hb"] as const).map((call): Play => ({
      setup: drovers([c("Head", "headbutt"), c("Fly", "flywheel"), c("Blow", "blowdown"), ...spares(12)]),
      script: [play("Blow"), end(`{Head}@1,{Fly}@2${call}`), afterFoes(foeHp("Drovers", DROVERS - (call === "" ? HEAD : 2 * HEAD + 2 * FLYWHEEL_RIDES)))],
    })),
  },
  "repeat-spends": {
    says: "yes",
    shows: `Double Shift behind Steam Hammer: with ${SHOVEL_PLAYED} Heat both hits land as they couple, each for ${HAMMER_SPENDS}. With the ${HANDFUL_PLAYED} of a Handful of Coal the first spends it all and the repeat does nothing.`,
    plays: [
      { setup: drovers([c("Shovel", "coal_shovel"), c("Hammer", "steam_hammer"), c("Shift", "double_shift"), ...spares(7)]), script: [play("Shovel"), end("{Hammer}@1,{Shift}@2"), now(foeHp("Drovers", DROVERS - 2 * HAMMER), heatIs(SHOVEL_PLAYED - 2 * HAMMER_SPENDS))] },
      { setup: drovers([c("Handful", "handful_of_coal"), c("Hammer", "steam_hammer"), c("Shift", "double_shift"), ...spares(7)]), script: [play("Handful"), end("{Hammer}@1,{Shift}@2"), now(foeHp("Drovers", DROVERS - HAMMER), heatIs(HANDFUL_PLAYED - HAMMER_SPENDS))] },
    ],
  },
  "flywheel-where": {
    says: "fact",
    shows: "A Double Shift repeats a Headbutt. Flywheel behind them counts the repeat, as they couple and in the pass, and ahead of them it counts none. In a Highball, behind two Headbutts, it counts both and itself, and in front only itself. A Double Shift played on it then hits for its own repeat and no longer for the Headbutt's.",
    plays: [
      {
        setup: drovers([c("Head", "headbutt"), c("Shift", "double_shift"), c("Fly", "flywheel"), ...spares(7)]),
        script: [end("{Head}@1,{Shift}@2,{Fly}@3"), now(foeHp("Drovers", DROVERS - 4 * HEAD - 2 * actOf("flywheel", "coupled", "hit").n))],
      },
      {
        setup: drovers([c("Head", "headbutt"), c("Shift", "double_shift"), c("Fly", "flywheel"), ...spares(2), ...many("More", "double_shift", 2), ...many("Next", "brace", 5)]),
        script: [end("{Head}@1,{Shift}@2,{Fly}@3"), play("More1"), now(foeHp("Drovers", DROVERS - 4 * HEAD - 3 * actOf("flywheel", "coupled", "hit").n))],
      },
      { setup: drovers([c("Head", "headbutt"), c("Shift", "double_shift"), c("Fly", "flywheel"), ...spares(7)]), script: [end("{Fly}@1,{Head}@2,{Shift}@3"), now(foeHp("Drovers", DROVERS - 4 * HEAD))] },
      ...([1, 3] as const).map((at): Play => ({
        setup: drovers([...many("Head", "headbutt", 2), c("Fly", "flywheel"), ...spares(7)]),
        script: [end(at === 1 ? "{Fly}@1,{Head1}@2,{Head2}@3" : "{Head1}@1,{Head2}@2,{Fly}@3"), end(":hb"), afterFoes(foeHp("Drovers", DROVERS - 6 * HEAD - at * actOf("flywheel", "coupled", "hit").n))],
      })),
    ],
  },
  "bell-first": {
    says: "fact",
    shows: "The Brand Inspector stands on the Headbutt in front, so Cowbell repeats the Coal Shovel behind it, in the pass and in a highball.",
    plays: [
      {
        setup: fightOf("a1_inspector", { Inspector: 1 }, [c("Head", "headbutt"), c("Shovel", "coal_shovel"), ...spares(13)], { relics: [fitting("brass_bell")] }),
        script: [
          end("{Head}@1,{Shovel}@2"),
          now(events(couples("Head", 1), couples("Shovel", 2), ...butts("Head", 1), ...shovels("Shovel", 2), climbs(1), ...shovels("Shovel", 2), ...shovels("Shovel", 2), "run:1"), sits(1, "boarder")),
          end(":hb"),
          now(events(...shovels("Shovel", 2), ...shovels("Shovel", 2), "highball:1", ...shovels("Shovel", 2), ...shovels("Shovel", 2), "run:1")),
        ],
      },
      { setup: drovers([c("Head", "headbutt"), c("Shovel", "coal_shovel"), ...spares(8)], { relics: [fitting("brass_bell")] }), script: [end("{Head}@1,{Shovel}@2"), now(foeHp("Drovers", DROVERS - 3 * HEAD), heatIs(2 * SHOVEL))] },
    ],
  },
  "shift-front": {
    says: "fact",
    shows: "Double Shift on flatcar 1 activates and nothing follows: the Headbutt behind it hits once as they couple and once in the pass. With the Headbutt ahead of it, twice each time.",
    plays: [
      {
        setup: drovers([c("Shift", "double_shift"), c("Head", "headbutt"), ...spares(8)]),
        script: [
          end("{Shift}@1,{Head}@2"),
          now(events(couples("Shift", 1), couples("Head", 2), ...fires("Shift", 1), ...butts("Head", 2), ...fires("Shift", 1), ...butts("Head", 2), "run:2"), foeHp("Drovers", DROVERS - 2 * HEAD)),
        ],
      },
      { setup: drovers([c("Shift", "double_shift"), c("Head", "headbutt"), ...spares(8)]), script: [end("{Head}@1,{Shift}@2"), now(foeHp("Drovers", DROVERS - 4 * HEAD))] },
    ],
  },
  "moo-which": {
    says: "fact",
    shows: "Headbutt played, then Slag Shot, with Déjà Moo coupled: it deals Slag Shot's damage in the pass, and again in the next, with another Déjà Moo played after them too. A Highball doesn't have it do so.",
    run: () => {
      const s = scene({ hand: ["headbutt", "slag_shot", "deja_moo"], cars: ["deja_moo"] }).play("headbutt").play("slag_shot").play("deja_moo").end();
      expect([dealt(s), dealt(s.end())]).toEqual([HEAD_PLAYED + 2 * SLAG, HEAD_PLAYED + 3 * SLAG]);
      expect(dealt(scene({ hand: ["headbutt"], cars: ["deja_moo"] }).play("headbutt").end({ lever: "highball" }))).toBe(2 * HEAD_PLAYED);
    },
  },
  "moo-played": {
    says: "no",
    shows: "The pass has Déjà Moo do Headbutt's Play line, and a coupled Trip Hammer, which activates on the first card played each turn, activates once in it and not twice. Holy Cow stops one hit, and its line done again stops none.",
    run: () => {
      const s = scene({ hand: ["headbutt"], cars: ["deja_moo", "trip_hammer"] }).play("headbutt");
      expect(dealt(s.end()) - dealt(s)).toBe(HEAD_PLAYED + TRIP);
      expect([true, false].map((had) => scene({ hand: ["holy_cow"], cars: ["deja_moo"], foes: [hits(9)] }).play("holy_cow").end().change({ block: 0 }).end().health - (had ? 9 : 0))).toEqual([WHOLE - 9 - 9, WHOLE - 9]);
    },
  },
  "moo-hooves": {
    says: "fact",
    shows: "Look, No Hooves played with Déjà Moo coupled: no hand on any turn after it, and four passes in each. After a Highball in one of them the next has a hand, and with a Headbutt played from it the turn after next has a hand and one pass.",
    run: () => {
      const s = scene({ hand: ["look_no_hooves"], draw: ["headbutt", "headbutt", "headbutt", "headbutt"], cars: ["deja_moo", "headbutt"] }).play("look_no_hooves");
      let on = s;
      for (let turn = 1; turn <= 4; turn++) {
        on = on.end();
        expect([on.hand.length, dealt(on)]).toEqual([0, HEAD * 4 * turn]);
      }
      const back = on.end({ lever: "highball" });
      expect([back.hand.length, dealt(back) - dealt(on)]).toEqual([5, HEAD * 5]);
      const played = back.play("headbutt");
      const [one, two] = [played.end(), played.end().end()];
      expect([one.hand.length, dealt(one) - dealt(played)]).toEqual([0, HEAD * 4 + HEAD_PLAYED]);
      expect([two.hand.length, dealt(two) - dealt(one)]).toEqual([5, HEAD + HEAD_PLAYED]);
    },
  },
  "moo-foe": {
    says: "fact",
    shows: "A foe that hits for 5, then 9, held by Déjà Moo on its 5: it hits for 5 twice, and then for 9.",
    run: () => {
      const s = scene({ hand: ["deja_moo"], foes: [foe([[hit(5)], [hit(9)]])] }).play("deja_moo").change({ block: 0 });
      const [one, two, three] = [s.end(), s.end().end(), s.end().end().end()];
      expect([one.health, two.health, three.health]).toEqual([WHOLE - 5, WHOLE - 10, WHOLE - 19]);
    },
  },
  "hired-who": {
    says: "fact",
    shows: "You're Hired fells a foe about to hit for 9, and he is on the train. One about to give Drag falls and is not, nor is one that falls after its hit.",
    run: () => {
      const hired = (s: Scene): boolean => s.train.includes("hired_hand");
      expect([hits(9, 10), idle(10)].map((f) => hired(scene({ hand: ["youre_hired"], foes: [f, idle()] }).play("youre_hired")))).toEqual([true, false]);
      expect(hired(scene({ cars: ["youre_hired", "headbutt"], foes: [foe([[hit(9)], [drag(0)]], HEAD), idle()] }).end())).toBe(false);
    },
  },
  "hired-number": {
    says: "fact",
    shows: "A foe about to hit for 4 and 7 joins, and deals 11 to the other as he couples and 11 in the next pass. The fight won, his card is in the deck no more.",
    run: () => {
      const s = scene({ hand: ["youre_hired"], foes: [foe([[hit(4), hit(7)]], 10), idle(22)] }).play("youre_hired");
      const won = s.end();
      expect([s.foes[1], won.foes[1]]).toEqual([11, 0]);
      expect([s, won].map((x) => Object.values(x.s.run.deck).some((d) => String(d.card).endsWith("hired_hand")))).toEqual([true, false]);
    },
  },
  "hired-full": {
    says: "fact",
    shows: "Two carriages, both full: the foe felled is a card in the hand, played for its damage.",
    run: () => {
      const s = scene({ hand: ["youre_hired"], cars: ["brace", "headbutt"], flatcars: 2, energy: 3, foes: [hits(9, 10), idle(50)] }).play("youre_hired");
      expect(s.hand).toEqual(["hired_hand"]);
      expect(s.play("hired_hand", 1)).toMatchObject({ foes: [0, 41], energy: 0 });
    },
  },
  "hooves-cards": {
    says: "fact",
    shows: "With Look, No Hooves coupled the hand is empty as the turn starts; a Mail Car behind it draws in each of the passes. After a Highball there are five.",
    run: () => {
      expect([scene({ cars: ["look_no_hooves", "headbutt"] }).end(), scene({ cars: ["look_no_hooves", "headbutt"] }).end({ lever: "highball" })].map((s) => s.hand.length)).toEqual([0, 5]);
      expect(scene({ cars: ["look_no_hooves", "mail_car"] }).end().hand).toHaveLength(3);
    },
  },
  "hooves-stop": {
    says: "fact",
    shows: "A Highball or Wide open, and the next turn has a hand. Its carriage destroyed by a foe, the next turn has a hand and one pass, and so it has with the carriage taken off by Cut Loose; once it has burned up, each turn has one.",
    run: () => {
      const s = scene({ cars: ["look_no_hooves"] });
      const wide = s.end({ lever: "wide" });
      expect([s.end({ lever: "highball" }).hand.length, wide.hand.length, wide.end().train, wide.end().hand.length, wide.end().end().hand.length]).toEqual([5, 5, [], 5 + 1, 5]);
      const bitten = scene({ cars: ["headbutt", "look_no_hooves"], foes: [bites(9)] }).end();
      const cut = scene({ hand: ["cut_loose"], cars: ["headbutt", "look_no_hooves"] }).play("cut_loose").end();
      for (const x of [bitten, cut]) expect([x.train, dealt(x), x.hand.length]).toEqual([["headbutt"], HEAD, 5]);
    },
  },
  "shift-two": {
    says: "fact",
    shows: "A Coal Shovel ahead of two Double Shifts activates three times as they couple and three times in the pass. Ahead of one, twice each time.",
    plays: [
      {
        setup: drovers([c("Shovel", "coal_shovel"), c("ShiftA", "double_shift"), c("ShiftB", "double_shift"), ...spares(7)]),
        script: [now(forecast("{Shovel}@1,{ShiftA}@2,{ShiftB}@3", "Shovel@0:0", "ShiftA@1:0", "Shovel@0:0x2", "ShiftB@2:0", "ShiftA@1:0x2", "Shovel@0:0x3")), end("{Shovel}@1,{ShiftA}@2,{ShiftB}@3"), now(heatIs(6 * SHOVEL))],
      },
      { setup: drovers([c("Shovel", "coal_shovel"), c("Shift", "double_shift"), ...spares(8)]), script: [end("{Shovel}@1,{Shift}@2"), now(heatIs(4 * SHOVEL))] },
    ],
  },
  "rod-where": {
    says: "fact",
    shows: "Two Headbutts and a Coupling Rod: with the Rod at the front or the back, a pass has four hits, and with the Rod between them three, as the one moved ahead has no turn of its own.",
    plays: (
      [
        ["{Rod}@1,{HeadA}@2,{HeadB}@3", 4],
        ["{HeadA}@1,{HeadB}@2,{Rod}@3", 4],
        ["{HeadA}@1,{Rod}@2,{HeadB}@3", 3],
      ] as const
    ).map(([lays, inThePass]): Play => ({
      setup: drovers([c("HeadA", "headbutt"), c("HeadB", "headbutt"), c("Rod", "coupling_rod"), ...spares(7)]),
      // As they couple, each laid card has its turn wherever it stands: four hits each way.
      script: [end(lays), now(foeHp("Drovers", DROVERS - (4 + inThePass) * HEAD), ...(inThePass === 3 ? [events(...between)] : []))],
    })),
  },

  // ---- sitting out ------------------------------------------------------------------------------------------------------
  "sit-out-why": {
    says: "fact",
    shows: "A Coal Shovel does nothing in the pass with the Rustler on it, or at the rear under the Rail Gang's Drag. Steam Hammer, Steer Into It and Ash Hopper each hit as they couple, then do nothing once their Heat, Block or Cinder is gone. Flywheel with no repeat to count does nothing at all.",
    plays: [
      { setup: rustlers([c("Head", "headbutt"), c("Shovel", "coal_shovel"), ...spares(8)]), script: [end("{Head}@1,{Shovel}@2"), now(sits(1, null), sits(2, "boarder"), heatIs(SHOVEL))] },
      { setup: gang([c("Head", "headbutt"), c("Shovel", "coal_shovel"), ...spares(8)]), script: [end("{Head}@1,{Shovel}@2"), now(sits(1, null), sits(2, "drag"), heatIs(SHOVEL))] },
      {
        setup: drovers([c("Box", "hot_box"), c("Hammer", "steam_hammer"), ...spares(8)]),
        script: [play("Box"), end("{Hammer}@1"), now(events(couples("Hammer", 1), ...fires("Hammer", 1, [], HAMMER), ...fires("Hammer", 1), "run:1"), heatIs(BOXED - HAMMER_SPENDS))],
      },
      { setup: drovers([c("Steer", "ram"), ...spares(9)]), script: [play("Spare1"), end("{Steer}@1"), now(events(couples("Steer", 1), ...fires("Steer", 1, [], steers(BRACE)), ...fires("Steer", 1), "run:1"))] },
      { setup: drovers([c("Hopper", "ash_hopper"), cinder("Ash"), ...spares(8)]), script: [end("{Hopper}@1"), now(events(couples("Hopper", 1), ...fires("Hopper", 1, ["burned:1/Ash"], HOPPER), ...fires("Hopper", 1), "run:1"))] },
      {
        setup: drovers([c("Head", "headbutt"), c("Fly", "flywheel"), ...spares(8)]),
        script: [end("{Head}@1,{Fly}@2"), now(events(couples("Head", 1), couples("Fly", 2), ...butts("Head", 1), ...fires("Fly", 2), ...butts("Head", 1), ...fires("Fly", 2), "run:2"))],
      },
    ],
  },
  "sit-out-hit": {
    says: "yes",
    shows: "The Drovers' Drag holds a lone Coal Shovel out of the pass, and the hit on the middle of the train still destroys it. The Rustler destroys the carriage he stands on, which sits out for him.",
    plays: [
      {
        setup: drovers([c("Shovel", "coal_shovel"), ...spares(19)]),
        script: [end("{Shovel}@1"), end(), now(sits(1, "drag"), events("drag:1", "run:0")), end(), now(events(loose("Shovel", 1), "run:0"), car(1, null))],
      },
      { setup: rustlers([c("Shovel", "coal_shovel"), c("Head", "headbutt"), ...spares(13)]), script: [end("{Shovel}@1,{Head}@2"), now(sits(2, "boarder")), end(), now(events(loose("Head", 2), climbs(1), "run:0"), car(2, null))] },
    ],
  },
  "sit-out-listens": {
    says: "no",
    shows: "Salvage Crew held by Drag draws nothing for a Headbutt in the pass, and draws for one when the Drag is not there. Under Drag, Dead Man's Switch and Powder Car still go off when Cut Loose takes them, and Dead Ringers still has a Cinder hit as the Headbutt ahead of it does.",
    plays: [
      { setup: gang([c("Head", "headbutt"), cinder("Ash"), c("Ring", "dead_ringers"), ...spares(12)]), script: [end("{Head}@1,{Ash}@2,{Ring}@3"), now(sits(3, "drag"), foeHp("Gang", healthOf("rail_gang") - 4 * HEAD))] },
      { setup: gang([c("Head", "headbutt"), c("Crew", "salvage_crew"), ...spares(9)]), script: [end("{Head}@1,{Crew}@2"), now(sits(2, "drag"), foeHp("Gang", healthOf("rail_gang") - 2 * HEAD), seen("drawnPast", 0))] },
      { setup: drovers([c("Head", "headbutt"), c("Crew", "salvage_crew"), ...spares(9)]), script: [end("{Head}@1,{Crew}@2"), now(sits(2, null), seen("drawnPast", 1))] },
      {
        setup: gang([c("Shovel", "coal_shovel"), c("Switch", "dead_mans_switch"), ...spares(3), c("Cut", "cut_loose"), ...many("Next", "brace", 6)]),
        script: [end("{Shovel}@1,{Switch}@2"), now(sits(2, "drag"), heatIs(2 * SHOVEL)), play("Cut"), now(events(uncouples("Switch", 2), ...shovels("Shovel", 1)), heatIs(3 * SHOVEL))],
      },
      {
        setup: gang([c("Powder", "powder_car"), ...spares(4), c("Cut", "cut_loose"), ...many("Next", "brace", 6)]),
        script: [end("{Powder}@1"), now(sits(1, "drag"), foeHp("Gang", healthOf("rail_gang"))), play("Cut"), now(foeHp("Gang", healthOf("rail_gang") - actOf("powder_car", "coupled", "hit").n))],
      },
    ],
  },

  // ---- Heat -------------------------------------------------------------------------------------------------------------
  "heat-carries": {
    says: "yes",
    shows: "A played Coal Shovel's Heat is there two turns later, until a Steam Hammer spends it. A fight won with Heat left over is followed by one that starts with none.",
    plays: [
      {
        setup: drovers([c("Shovel", "coal_shovel"), ...spares(10), c("Hammer", "steam_hammer"), ...many("Back", "brace", 4)]),
        script: [play("Shovel"), end(), now(heatIs(SHOVEL_PLAYED)), end(), now(heatIs(SHOVEL_PLAYED)), play("Hammer", "Drovers"), now(heatIs(SHOVEL_PLAYED - steamTakes(SHOVEL_PLAYED)))],
      },
      {
        // The Steam Hammer spends 5 of the 8 Heat, and the fight is won with 3 unspent.
        setup: bull([...BLAST, ...spares(7)]),
        script: [...strikes("Bull"), now(heatIs(SHOVEL_BETTER - STEAM_TAKES)), play("Cook", "Bull"), now({ check: "ended", result: "victory" }), nextFight, now(heatIs(0))],
      },
    ],
  },
  "heat-hurts": {
    says: "no",
    shows: `${TRIPLE * SHOVEL_BETTER} Heat costs nothing on a turn without Runaway Boiler, and ${Math.floor((TRIPLE * SHOVEL_BETTER) / t.boilerEvery)} health on the turn it is played. As a carriage it costs health on a turn it activates. The Heat counted is what is left once the cards laid, and a Highball, are done.`,
    plays: [
      {
        setup: drovers([c("Coal", "coal_shovel", true), c("Boiler", "runaway_boiler", true), ...spares(13)]),
        script: [
          play("Coal"),
          play("Boiler"),
          now(heatIs(TRIPLE * SHOVEL_BETTER)),
          end(),
          now(hpIs(DAISY - boils(TRIPLE * SHOVEL_BETTER) - hitsFor("drover", 0)), heatIs(TRIPLE * SHOVEL_BETTER)),
          end(),
          now(hpIs(DAISY - boils(TRIPLE * SHOVEL_BETTER) - hitsFor("drover", 0) - hitsFor("drover", 1)), heatIs(TRIPLE * SHOVEL_BETTER)),
        ],
      },
      {
        // The Boiler activates in the pass with no Heat to double, then the Coal Shovel makes some. The turn after, Drag holds it.
        setup: drovers([c("Boiler", "runaway_boiler"), ...spares(4), c("Coal", "coal_shovel", true), ...many("Next", "brace", 9)]),
        script: [
          end("{Boiler}@1"),
          now(hpIs(DAISY - hitsFor("drover", 0)), heatIs(0)),
          play("Coal"),
          end(),
          now(hpIs(DAISY - hitsFor("drover", 0) - boils(SHOVEL_BETTER) - hitsFor("drover", 1)), sits(1, "drag"), heatIs(SHOVEL_BETTER)),
        ],
      },
      ...([[null, 0], ["Shovel", SHOVEL]] as const).map(([laid, more]): Play => ({
        setup: drovers([c("Coal", "coal_shovel", true), c("Boiler", "runaway_boiler", true), c("Shovel", "coal_shovel"), ...spares(7)]),
        script: [play("Coal"), play("Boiler"), now(heatIs(TRIPLE * SHOVEL_BETTER)), end(laid === null ? "" : `{${laid}}@1`), afterFoes(hpIs(DAISY - boils(TRIPLE * SHOVEL_BETTER + more) - hitsFor("drover", 0)))],
      })),
      ...([["", 0], [":hb", SHOVEL]] as const).map(([call, more]): Play => ({
        setup: drovers([c("Shovel", "coal_shovel"), ...spares(4), c("Boiler", "runaway_boiler", true), ...many("Next", "brace", 9)]),
        script: [
          end("{Shovel}@1"),
          play("Boiler"),
          now(heatIs(TRIPLE * 2 * SHOVEL)),
          end(call),
          afterFoes(hpIs(DAISY - hitsFor("drover", 0) - boils(TRIPLE * 2 * SHOVEL + more) - hitsFor("drover", 1))),
        ],
      })),
    ],
  },
  "heat-short": {
    says: "fact",
    shows: `With no Heat a played Steam Hammer deals ${steamHits(0)}, with the ${HANDFUL_PLAYED} of a Handful of Coal ${steamHits(HANDFUL_PLAYED)} and spends them, and with a Coal Shovel's ${SHOVEL_PLAYED} ${steamHits(SHOVEL_PLAYED)}. A Pressure Valve with none of the ${VALVE_SPENDS} it asks for draws nothing, and a coupled Steam Hammer with no Heat hits nothing.`,
    plays: [
      {
        setup: drovers([c("Hammer1", "steam_hammer"), c("Hammer2", "steam_hammer"), ...spares(8)]),
        script: [play("Hammer1", "Drovers"), now(foeHp("Drovers", DROVERS - steamHits(0)), heatIs(0)), end("{Hammer2}@1"), now(events(couples("Hammer2", 1), ...fires("Hammer2", 1), ...fires("Hammer2", 1), "run:1"), foeHp("Drovers", DROVERS - steamHits(0)))],
      },
      {
        setup: drovers([c("Handful", "handful_of_coal"), c("Valve", "pressure_valve"), c("Hammer", "steam_hammer"), ...spares(7)]),
        script: [play("Valve"), now(heatIs(0), handIs("Handful", "Hammer", "Spare1", "Spare2"), energyIs(ENERGY)), play("Handful"), play("Hammer", "Drovers"), now(foeHp("Drovers", DROVERS - steamHits(HANDFUL_PLAYED)), heatIs(0))],
      },
      { setup: drovers([c("Shovel", "coal_shovel"), c("Hammer", "steam_hammer"), ...spares(8)]), script: [play("Shovel"), play("Hammer", "Drovers"), now(foeHp("Drovers", DROVERS - steamHits(SHOVEL_PLAYED)), heatIs(SHOVEL_PLAYED - steamTakes(SHOVEL_PLAYED)))] },
    ],
  },
  "heat-same-pass": {
    says: "yes",
    shows: "Coal Shovel ahead of Steam Hammer, no Heat before: the Hammer hits as they couple and again in the pass. The other way round, it does nothing as they couple.",
    plays: [
      {
        setup: drovers([c("Shovel", "coal_shovel"), c("Hammer", "steam_hammer"), ...spares(8)]),
        script: [now(heatIs(0)), end("{Shovel}@1,{Hammer}@2"), now(foeHp("Drovers", DROVERS - 2 * HAMMER))],
      },
      { setup: drovers([c("Shovel", "coal_shovel"), c("Hammer", "steam_hammer"), ...spares(8)]), script: [end("{Hammer}@1,{Shovel}@2"), now(foeHp("Drovers", DROVERS - HAMMER))] },
    ],
  },
  "heat-energy": {
    says: "fact",
    shows: `Playing Coal Shovel takes 1 energy and makes ${SHOVEL_PLAYED} Heat. Next turn the energy is ${ENERGY} again and the Heat is the same. Playing Steam Hammer takes 1 of the one and ${steamTakes(SHOVEL_PLAYED)} of the other, and laying a Brace takes energy and no Heat.`,
    plays: [
      {
        setup: drovers([c("Shovel", "coal_shovel"), ...spares(5), c("Hammer", "steam_hammer"), ...many("Next", "brace", 9)]),
        script: [
          now(energyIs(ENERGY), heatIs(0)),
          play("Shovel"),
          now(energyIs(ENERGY - 1), heatIs(SHOVEL_PLAYED)),
          end(),
          now(energyIs(ENERGY), heatIs(SHOVEL_PLAYED)),
          play("Hammer", "Drovers"),
          now(energyIs(ENERGY - 1), heatIs(SHOVEL_PLAYED - steamTakes(SHOVEL_PLAYED))),
          play("Next1"),
          now(can("{Next2}@1,{Next3}@2", false), can("{Next2}@1", true)),
          end("{Next2}@1"),
          now(energyIs(ENERGY), heatIs(SHOVEL_PLAYED - steamTakes(SHOVEL_PLAYED))),
        ],
      },
    ],
  },
  "heat-cards": {
    says: "fact",
    shows: `Each card of the pack played with ${SHOVEL_BETTER} Heat and a Cinder in hand: the cards that spend Heat are those the answer names, and the cards that burn the Cinder the three. As carriages the same do, and Well Done, which waits for more Heat.`,
    run: () => {
      const heats = KEYS.filter((k) => fightTrain(playedWithBoth(k)).heat < SHOVEL_BETTER || k === "well_done");
      const burns = KEYS.filter((k) => ashIsBurned(playedWithBoth(k)));
      const [first, second] = answerOf("heat-cards").split(". ") as [string, string];
      expect([namesOf(heats), namesOf(burns)]).toEqual([KEYS.map((k) => KINDS[k].name).filter((n) => first.includes(n)).sort(), KEYS.map((k) => KINDS[k].name).filter((n) => second.includes(n)).sort()]);
      expect([first.endsWith("spend Heat"), second.endsWith("burn Cinders.")]).toEqual([true, true]);
      const coupled = (does: (a: Act) => boolean): CardKey[] => KEYS.filter((k) => flatActs(KINDS[k].coupled[0]).some(does)).sort();
      expect(coupled((a) => a.do === "spend" && a.what === undefined)).toEqual([...heats].sort());
      expect(coupled((a) => a.do === "burn").filter((k) => !burns.includes(k))).toEqual([]);
    },
  },
  "heat-highball": {
    says: "yes",
    shows: "In a highball Coal Shovel makes its Heat again and Steam Hammer spends it again.",
    plays: [
      {
        setup: drovers([c("Shovel", "coal_shovel"), c("Hammer", "steam_hammer"), ...spares(13)]),
        script: [
          end("{Shovel}@1,{Hammer}@2"),
          now(heatIs(2 * (SHOVEL - HAMMER_SPENDS))),
          end(":hb"),
          now(events(...shovels("Shovel", 1), ...fires("Hammer", 2, [], HAMMER), "highball:2", "drag:1", ...shovels("Shovel", 1), "run:1"), foeHp("Drovers", DROVERS - 3 * HAMMER), heatIs(4 * SHOVEL - 3 * HAMMER_SPENDS)),
        ],
      },
    ],
  },

  // ---- Drag -------------------------------------------------------------------------------------------------------------
  "drag-highball": {
    says: "no",
    shows: "Under the Rail Gang's 1 Drag the carriage at the back sits out the pass. Both activate in the Highball, the Drag is gone, and both activate in the next pass.",
    plays: [
      {
        setup: gang([c("Head", "headbutt"), c("Shovel", "coal_shovel"), ...spares(13)]),
        script: [
          end("{Head}@1,{Shovel}@2"),
          now(dragIs(1), sits(1, null), sits(2, "drag")),
          end(":hb"),
          now(events(...butts("Head", 1), ...shovels("Shovel", 2), "highball:2", ...butts("Head", 1), ...shovels("Shovel", 2), "run:2"), dragIs(0)),
        ],
      },
    ],
  },
  "drag-clear": {
    says: "fact",
    shows: "The Rail Gang's Drag stays through a turn they lay none, and a Highball or a played Release the Brakes clears it. With a Heeler and a Rustler beside the Yard Bull, a room made for the proof, it goes when the Bull and the Heeler are both beaten, with the Rustler still aboard.",
    plays: [
      { setup: gang([c("Head", "headbutt"), ...spares(14)]), script: [end("{Head}@1"), now(dragIs(1)), end(), now(events("run:0"), dragIs(1))] },
      { setup: gang([c("Head", "headbutt"), ...spares(14)]), script: [end("{Head}@1"), now(dragIs(1)), end(":hb"), now(dragIs(0))] },
      { setup: gang([c("Head", "headbutt"), ...spares(4), c("Sand", "sand_the_rails"), ...many("Next", "brace", 9)]), script: [end("{Head}@1"), now(dragIs(1)), play("Sand"), now(dragIs(0))] },
    ],
    run: () => dragWithCompany(),
  },
  "drag-grows": {
    says: "fact",
    shows: "The Rail Gang lay 1 Drag on their first and third moves, and the Yard Bull on his second and fifth. On the turns between, the Drag stays as it was.",
    plays: [
      { setup: gang(spares(20)), script: [now(dragIs(0)), end(), now(dragIs(1)), end(), now(dragIs(1)), end(), now(dragIs(2)), end(), now(dragIs(2))] },
      { setup: bull(spares(30)), script: [end(), now(dragIs(0)), end(), now(dragIs(1)), end(), end(), now(dragIs(1)), end(), now(dragIs(2))] },
    ],
  },
  "drag-build": {
    says: "no",
    shows: "Of three carriages, 1 Drag holds one out of the pass, 2 hold two and 3 hold all. One Highball clears the 3. The cards and fittings that name Drag take it off or keep it off, and none counts it.",
    plays: [
      {
        setup: gang([c("Head", "headbutt"), c("Shovel", "coal_shovel"), ...spares(18)]),
        script: [
          end("{Head}@1,{Shovel}@2,{Spare1}@3"),
          now(dragIs(1), sits(1, null), sits(2, null), sits(3, "drag")),
          end(),
          end(),
          now(dragIs(2), sits(1, null), sits(2, "drag"), sits(3, "drag"), events("drag:1", ...butts("Head", 1), "run:1")),
        ],
      },
      {
        setup: gang([c("Brace", "brace"), c("Shovel", "coal_shovel"), ...spares(33)]),
        script: [
          end("{Brace}@1,{Shovel}@2,{Spare1}@3"),
          ...Array.from({ length: 4 }, () => end()),
          now(dragIs(3), sits(1, "drag"), sits(2, "drag"), sits(3, "drag")),
          end(":hb"),
          now(dragIs(0), sits(1, null), sits(2, null), sits(3, null)),
        ],
      },
    ],
    run: () => {
      const lines = [...Object.values(KINDS).flatMap((k) => [...k.played, ...k.coupled].map((acts) => [k.name, acts] as const)), ...Object.values(FITTINGS).map((f) => [f.name, f.rules as readonly Act[]] as const)];
      expect(lines.filter(([, acts]) => flatActs(acts).some((a) => a.do === "drag" && a.n !== "none" && a.n >= 0)).map(([name]) => name)).toEqual([]);
    },
  },
  "drag-new": {
    says: "fact",
    shows: "Under the Rail Gang's 1 Drag, a Coal Shovel laid at the rear makes its Heat as it couples and sits out the next pass.",
    plays: [
      {
        setup: gang([c("Head", "headbutt"), ...spares(4), c("Shovel", "coal_shovel"), ...many("Next", "brace", 9)]),
        script: [end("{Head}@1"), now(dragIs(1)), end("{Shovel}@2"), now(events(couples("Shovel", 2), ...shovels("Shovel", 2), ...butts("Head", 1), "run:1"), sits(2, "drag"), heatIs(SHOVEL))],
      },
    ],
  },
  "drag-dead": {
    says: "yes",
    shows: "Under 1 Drag a Coal Shovel alone sits out. With a Cinder laid behind it, the Cinder sits out and the Shovel makes its Heat.",
    plays: [
      { setup: gang([c("Shovel", "coal_shovel"), cinder("Ash"), ...spares(8)]), script: [end("{Shovel}@1"), now(dragIs(1), sits(1, "drag"), heatIs(SHOVEL))] },
      { setup: gang([c("Shovel", "coal_shovel"), cinder("Ash"), ...spares(8)]), script: [end("{Shovel}@1,{Ash}@2"), now(dragIs(1), sits(1, null), sits(2, "drag"), heatIs(2 * SHOVEL))] },
    ],
  },
  "drag-kill": {
    says: "fact",
    shows: "In a room made for the proof, the Yard Bull beside a Heeler and a Rustler: beating the Bull leaves his Drag, and beating the Heeler too clears it.",
    run: () => dragWithCompany(),
  },
  "drag-again": {
    says: "fact",
    shows: "The Rail Gang show their Drag before their first and third moves and not before their second. A Highball on turn 2 leaves the next pass free. One on turn 3 comes before they lay 1 more, which holds the back carriage in the next pass.",
    plays: [
      {
        setup: gang([c("Head", "headbutt"), c("Shovel", "coal_shovel"), ...spares(18)]),
        script: [
          end("{Head}@1,{Shovel}@2"),
          end(":hb"),
          now(dragIs(0), sits(1, null), sits(2, null)),
          end(":hb"),
          now(events(...butts("Head", 1), ...shovels("Shovel", 2), "highball:2", "drag:1", ...butts("Head", 1), "run:1"), dragIs(1), sits(1, null), sits(2, "drag")),
        ],
      },
    ],
    run: async () => {
      let s = buildExampleState(game, gang([c("Head", "headbutt"), c("Shovel", "coal_shovel"), ...spares(18)]));
      const drag: boolean[] = [];
      for (const key of ["endTurn:1@1,2@2", "endTurn::hb", "endTurn::hb"]) {
        const shown = (await signsOf(s)).next(1).some((x) => x.glyph === "drag");
        s = take(s, key).state;
        drag.push(shown);
        expect(fightTrain(s).drag > 0, "the highball holds until a foe that shows Drag acts").toBe(shown);
      }
      expect(drag).toEqual([true, false, true]);
    },
  },

  // ---- the highball -----------------------------------------------------------------------------------------------------
  "highball-before-foes": {
    says: "yes",
    shows: "Of two Heelers the second is about to snap at Daisy, and the sight is on it. A Highball's Steam Hammer beats it before it does, and she takes nothing. Without the Highball she takes the hit.",
    plays: [":hb", ""].map((call): Play => ({
      setup: heelers([c("Blow", "blowdown"), c("Shovel", "coal_shovel"), c("Hammer", "steam_hammer"), ...spares(7)]),
      script: [
        play("Blow"),
        aim(2),
        end(`{Shovel}@1,{Hammer}@2${call}`),
        afterFoes({ check: "enemies", are: call === "" ? ["HeelerA", "HeelerB"] : ["HeelerA"] }, hpIs(DAISY - (call === "" ? blow("heeler", 1, 1) : 0))),
      ],
    })),
  },
  "highball-stronger": {
    says: "fact",
    shows: "On Hard each Hound has gained its Strength after a Highball, and after Wide open, and nothing after a plain end of the turn. On Regular a Highball gives them none.",
    plays: ([["hard", ":hb"], ["hard", ":wo"], ["hard", ""], ["regular", ":hb"]] as const).map(([difficulty, call]): Play => ({
      setup: fightOf("a3_hounds", { HoundA: 1, HoundB: 2, HoundC: 3 }, spares(15), { difficulty, ...bolted("cab_lantern") }),
      script: [
        end(`{Spare1}@1${call}`),
        now(...["HoundA", "HoundB", "HoundC"].map((unit) => ({ check: "status", unit, status: "grit", is: difficulty === "hard" && call !== "" ? HARD.hound.data.riled! : 0 }) as const)),
      ],
    })),
  },
  "highball-boarded": {
    says: "no",
    shows: "With the Rustler on the Coal Shovel, a highball runs the Headbutt alone. Once he is beaten, a highball runs both.",
    plays: [
      {
        setup: rustlers([c("Head", "headbutt"), c("Shovel", "coal_shovel"), ...spares(3), c("Open1", "open_her_up", true), c("Blow", "blowdown"), ...STRIKE, c("Open2", "open_her_up", true), ...many("Back", "brace", 5)]),
        script: [
          end("{Head}@1,{Shovel}@2"),
          now(sits(2, "boarder")),
          play("Open1"),
          now(events(...butts("Head", 1)), heatIs(SHOVEL)),
          play("Blow"),
          ...strikes("Rustler"),
          play("Open2"),
          now(events(...butts("Head", 1), ...shovels("Shovel", 2))),
        ],
      },
      {
        setup: rustlers([c("Head", "headbutt"), c("Shovel", "coal_shovel"), ...spares(13)]),
        // The Rustler then destroys the carriage he stands on, and the second climbs onto the one left.
        script: [end("{Head}@1,{Shovel}@2"), end(":hb"), now(events(...butts("Head", 1), "highball:1", loose("Shovel", 2), climbs(1), "run:0"))],
      },
    ],
  },
  "highball-cinders": {
    says: "fact",
    shows: "Three carriages activate in a Highball and it drops three Cinders. With a dead carriage for one of them it drops two, and with a foe on one of two it drops one. With Dead Ringers on the train the dead carriage counts too, and so does Dead Ringers.",
    plays: [
      { setup: gang([c("Head", "headbutt"), cinder("Ash"), c("Ring", "dead_ringers"), ...spares(12)]), script: [end("{Head}@1,{Ash}@2,{Ring}@3"), end(":hb"), now(ashEvents("dropped:3"))] },
      { setup: gang([c("Head", "headbutt"), c("Shovel", "coal_shovel"), ...spares(13)]), script: [end("{Head}@1,{Shovel}@2,{Spare1}@3"), end(":hb"), now(ashEvents("dropped:3"))] },
      { setup: gang([c("Head", "headbutt"), cinder("Ash"), c("Shovel", "coal_shovel"), ...spares(12)]), script: [end("{Head}@1,{Ash}@2,{Shovel}@3"), end(":hb"), now(ashEvents("dropped:2"))] },
      { setup: rustlers([c("Head", "headbutt"), c("Shovel", "coal_shovel"), ...spares(13)]), script: [end("{Head}@1,{Shovel}@2"), now(sits(2, "boarder")), end(":hb"), now(ashEvents("dropped:1"))] },
    ],
  },
  "highball-idle": {
    says: "yes",
    shows: "Steam Hammer with no Heat, Salvage Crew with no hit to hear and Dining Car do nothing in a Highball, and it drops three Cinders for the three.",
    plays: [
      {
        setup: gang([c("Hammer", "steam_hammer"), c("Crew", "salvage_crew"), c("Dining", "dining_car"), ...spares(12)]),
        script: [end("{Hammer}@1,{Crew}@2,{Dining}@3"), end(":hb"), now(foeHp("Gang", healthOf("rail_gang")), ashEvents("dropped:3"))],
      },
    ],
  },
  "highball-twice": {
    says: "yes",
    shows: "Both carriages activate in Open Her Up's Highball and again in the one called as the turn ends. Each drops two Cinders.",
    plays: [
      {
        setup: drovers([c("Head", "headbutt"), c("Shovel", "coal_shovel"), ...spares(3), c("Open", "open_her_up"), ...many("Next", "brace", 9)]),
        script: [
          end("{Head}@1,{Shovel}@2"),
          play("Open"),
          now(events(...butts("Head", 1), ...shovels("Shovel", 2), "highball:2"), ashEvents("dropped:2"), can(":hb", true)),
          end(":hb"),
          now(events(...butts("Head", 1), ...shovels("Shovel", 2), "highball:2", "drag:1", ...butts("Head", 1), "run:1"), ashEvents("dropped:2")),
        ],
      },
    ],
  },
  "highball-often": {
    says: "fact",
    shows: `A Highball at the end of four turns running, and it can be called on the fifth with ${t.highball} energy left and not with none.`,
    plays: [
      {
        setup: bull([c("Head", "headbutt"), ...spares(24)]),
        script: [end("{Head}@1:hb"), ...[2, 3, 4].flatMap((turn): Step[] => [now({ check: "turn", is: turn }, can(":hb", true)), end(":hb"), now(foeHp("Bull", healthOf("yard_bull") - [0, 0, 4, 6, 8][turn]! * HEAD))]), now({ check: "turn", is: 5 }, can(":hb", true))],
      },
      { setup: bull(spares(10)), script: [play("Spare1"), play("Spare2"), now(energyIs(t.highball), can(":hb", true)), play("Spare3"), now(energyIs(0), can(":hb", false))] },
    ],
  },
  "highball-cost": {
    says: "fact",
    shows: `With ${t.highball} energy left a highball can be called and with none it can't. With Bigger Whistle none is enough. Two carriages activate in one, and it drops two Cinders into the ash pan.`,
    plays: [
      { setup: drovers(spares(10)), script: [play("Spare1"), play("Spare2"), now(energyIs(t.highball), can(":hb", true)), play("Spare3"), now(energyIs(0), can(":hb", false))] },
      { setup: drovers(spares(10), { relics: [fitting("bigger_whistle")] }), script: [play("Spare1"), play("Spare2"), play("Spare3"), now(energyIs(0), can(":hb", true))] },
      {
        setup: drovers([c("Head", "headbutt"), c("Shovel", "coal_shovel"), ...spares(18)]),
        script: [end("{Head}@1,{Shovel}@2"), now({ check: "observed", id: "ash", at: "pan", is: 0 }), end(":hb"), now(ashEvents("dropped:2"), { check: "observed", id: "ash", at: "pan", is: 2 }, { check: "pile", pile: "draw", is: Array.from({ length: 5 }, (_, i) => `Spare${i + 14}`) })],
      },
    ],
  },
  "highball-new-pass": {
    says: "yes",
    shows: "A Headbutt already coupled hits in the highball at the end of the turn and again in the pass that starts the next.",
    plays: [
      {
        setup: gang([c("Head", "headbutt"), ...spares(14)]),
        script: [end("{Head}@1"), end(":hb"), now({ check: "turn", is: 3 }, events(...butts("Head", 1), "highball:1", ...butts("Head", 1), "run:1"))],
      },
    ],
  },

  // ---- the cards that count ---------------------------------------------------------------------------------------------
  "past-whistle": {
    says: "no",
    shows: `Whistle Stop played on the ${DRAW} cards of the first draw deals nothing. After a Mail Car draws ${MAIL_PLAYED} it hits for each of them.`,
    plays: [
      {
        setup: drovers([c("Stop1", "whistle_stop"), c("Mail", "mail_car"), c("Stop2", "whistle_stop"), ...spares(7)]),
        script: [play("Stop1", "Drovers"), now(foeHp("Drovers", DROVERS)), play("Mail"), now(seen("drawnPast", MAIL_PLAYED)), play("Stop2", "Drovers"), now(foeHp("Drovers", DROVERS - MAIL_PLAYED * actOf("whistle_stop", "played", "hit").n))],
      },
    ],
  },
  "dining-opening": {
    says: "yes",
    shows: `A Dining Car carriage starts the turn with ${ENERGY + DINING} energy, on the first draw alone. Held by the Rail Gang's Drag, or with the Rustler on it, it gives none.`,
    plays: [
      { setup: drovers([c("Dining", "dining_car"), ...spares(9)]), script: [now(energyIs(ENERGY)), end("{Dining}@1"), now(seen("drawnPast", 0), energyIs(ENERGY + DINING))] },
      { setup: gang([c("Dining", "dining_car"), ...spares(9)]), script: [end("{Dining}@1"), now(sits(1, "drag"), energyIs(ENERGY))] },
      { setup: rustlers([c("Dining", "dining_car"), ...spares(9)]), script: [end("{Dining}@1"), now(sits(1, "boarder"), energyIs(ENERGY))] },
    ],
  },
  "dining-once": {
    says: "no",
    shows: `The first draw gives Dining Car's energy. Two Mail Cars take the turn's draws to ${DRAW + 2 * MAIL_PLAYED}, and no more comes.`,
    plays: [
      {
        setup: drovers([c("Dining", "dining_car"), ...spares(4), c("Mail1", "mail_car"), c("Mail2", "mail_car"), ...many("Next", "brace", 9)]),
        script: [end("{Dining}@1"), now(energyIs(ENERGY + DINING)), play("Mail1"), now(energyIs(ENERGY + DINING - 1)), play("Mail2"), now(seen("drawnPast", 2 * MAIL_PLAYED), energyIs(ENERGY + DINING - 2))],
      },
    ],
  },
  "switch-when": {
    says: "fact",
    shows: "Dead Man's Switch beside a Coal Shovel, destroyed six ways: a hit, the hook, a foe that pulls it off, Cut Loose, a card laid over it with Swing Coupling, and burning up. Each time the Shovel activates at once. Under the Rail Gang's Drag, where the Switch sits out, it goes off all the same.",
    plays: [
      {
        setup: fightOf("a2_committee", { ManA: 1, ManB: 2 }, [c("Switch", "dead_mans_switch"), c("Shovel", "coal_shovel"), ...spares(8)]),
        // The Committee Man hits the front carriage, and the Chair hits Daisy.
        script: [end("{Switch}@1,{Shovel}@2"), now(events(couples("Switch", 1), couples("Shovel", 2), ...fires("Switch", 1), ...shovels("Shovel", 2), loose("Switch", 1), ...shovels("Shovel", 2), ...shovels("Shovel", 2), "run:1"))],
      },
      {
        setup: fightOf("a1_hangman", { Engine: 1, Hook: 2 }, [c("Shovel", "coal_shovel"), c("Switch", "dead_mans_switch"), ...spares(8)]),
        script: [end("{Shovel}@1,{Switch}@2"), now(events(couples("Shovel", 1), couples("Switch", 2), ...shovels("Shovel", 1), ...fires("Switch", 2), "hook:0@1/Switch", ...shovels("Shovel", 1), ...shovels("Shovel", 1), "run:1"))],
      },
      {
        setup: fightOf("a3_devil", { Devil: 1 }, [c("Switch", "dead_mans_switch"), c("Shovel", "coal_shovel"), ...spares(18)]),
        // He pulls on his second turn.
        script: [play("Spare1"), end("{Switch}@1,{Shovel}@2"), end(), now(events("pull:0@0/Switch", ...shovels("Shovel", 2), "run:0"))],
      },
      {
        setup: gang([c("Shovel", "coal_shovel"), c("Switch", "dead_mans_switch"), ...spares(3), c("Cut", "cut_loose"), ...many("Next", "brace", 6)]),
        script: [end("{Shovel}@1,{Switch}@2"), now(sits(2, "drag")), play("Cut"), now(events(uncouples("Switch", 2), ...shovels("Shovel", 1)))],
      },
      {
        setup: drovers([c("Shovel", "coal_shovel"), c("Switch", "dead_mans_switch"), ...spares(13)], { relics: [fitting("swing_coupling")] }),
        script: [end("{Shovel}@1,{Switch}@2"), layNow("Spare4", 2), now(events(uncouples("Switch", 2), ...shovels("Shovel", 1), couples("Spare4", 2)))],
      },
      {
        // The Kerosene behind the Switch sets it alight as they couple, and it burns up as the next turn ends.
        setup: drovers([c("Switch", "dead_mans_switch"), c("Kero", "kerosene"), c("Shovel", "coal_shovel"), ...spares(12)]),
        script: [end("{Switch}@1,{Kero}@2,{Shovel}@3"), now(seen("flatcars.0.alight", 1), heatIs(2 * SHOVEL)), end(), now(car(1, null), sits(3, "drag"), heatIs(3 * SHOVEL))],
      },
    ],
  },
  "switch-drag": {
    says: "no",
    shows: "The Drovers cut Dead Man's Switch out of the middle of the train, and the Headbutt their Drag holds at the rear hits all the same. A carriage the Rustler stands on doesn't activate when the Switch goes off.",
    plays: [
      {
        setup: drovers([c("Shovel", "coal_shovel"), c("Switch", "dead_mans_switch"), c("Head", "headbutt"), ...spares(17)]),
        script: [
          end("{Shovel}@1,{Switch}@2,{Head}@3"),
          end(),
          now(dragIs(1), sits(3, "drag")),
          end(),
          now(events(loose("Switch", 2), ...shovels("Shovel", 1), ...butts("Head", 3), ...shovels("Shovel", 1), "run:1"), sits(3, "drag")),
        ],
      },
      {
        // Coupling Rod puts the Switch at the rear, and the Shovel with the Rustler on it at the front.
        setup: rustlers([c("Switch", "dead_mans_switch"), c("Shovel", "coal_shovel"), ...spares(3), c("Rod", "coupling_rod"), c("Cut", "cut_loose"), ...many("Next", "brace", 8)]),
        script: [end("{Switch}@1,{Shovel}@2"), now(sits(2, "boarder")), play("Rod"), now(events(swaps(1, 2), ...fires("Switch", 2)), sits(1, "boarder")), play("Cut"), now(events(uncouples("Switch", 2)))],
      },
    ],
  },
  "boiler-every": {
    says: "yes",
    shows: `A Runaway Boiler doubles ${SHOVEL_BETTER} Heat as it couples and again in the pass, and costs 1 health for every ${t.boilerEvery} left as each of those turns ends, behind Block too. Held by Drag it doubles nothing and costs nothing. At ${boils(2 * SHOVEL_BETTER)} health what it costs loses the run, and at ${boils(2 * SHOVEL_BETTER) + 1} it doesn't.`,
    plays: [
      {
        setup: drovers([c("Coal", "coal_shovel", true), c("Boiler", "runaway_boiler"), ...spares(18)]),
        script: [
          play("Coal"),
          end("{Boiler}@1"),
          now(heatIs(4 * SHOVEL_BETTER), hpIs(DAISY - boils(2 * SHOVEL_BETTER) - hitsFor("drover", 0))),
          play("Spare5"),
          play("Spare6"),
          play("Spare7"),
          end(),
          // Three Braces stop all of the Drovers' hit they can, and the Boiler's cost goes past them.
          now(hpIs(DAISY - boils(2 * SHOVEL_BETTER) - hitsFor("drover", 0) - unmet - boils(4 * SHOVEL_BETTER)), sits(1, "drag"), heatIs(4 * SHOVEL_BETTER)),
          end(),
          // Their hit on the middle carriage, the front one of two: what it soaks up aside, only the hit is paid.
          afterFoes(hpIs(DAISY - boils(2 * SHOVEL_BETTER) - hitsFor("drover", 0) - unmet - boils(4 * SHOVEL_BETTER) - (hitsFor("drover", 2) - t.hold))),
        ],
      },
      ...([0, 1] as const).map((more): Play => ({
        setup: fightOf("a2_model", ONE, [c("Coal", "coal_shovel", true), c("Boiler", "runaway_boiler"), ...spares(8)], { hp: boils(2 * SHOVEL_BETTER) + more * (1 + hitsFor("model_one", 0)) }),
        script: [play("Coal"), end("{Boiler}@1"), more === 0 ? now({ check: "ended", result: "loss" }) : now(hpIs(1), { check: "turn", is: 2 })],
      })),
    ],
  },
  "boiler-twice": {
    says: "yes",
    shows: "A Runaway Boiler carriage doubles your Heat in the pass and costs its damage as the turn ends. With a Double Shift as well the Heat is doubled twice, and each of the two costs that much.",
    plays: [false, true].map((again): Play => {
      const first = 2 * SHOVEL_BETTER;
      const left = first * (again ? 4 : 2);
      const before = DAISY - boils(first) - hitsFor("drover", 0);
      return {
        setup: drovers([c("Coal", "coal_shovel", true), c("Boiler", "runaway_boiler"), ...spares(4), c("Shift", "double_shift"), ...many("Next", "brace", 9)]),
        script: [
          play("Coal"),
          end("{Boiler}@1"),
          now(heatIs(2 * first), hpIs(before)),
          ...(again ? [play("Shift")] : []),
          now(heatIs(left)),
          end(),
          afterFoes(hpIs(before - (again ? 2 : 1) * boils(left) - hitsFor("drover", 1))),
        ],
      };
    }),
  },
  "salvage-each": {
    says: "no",
    shows: "Scalding Jet hits two Heelers in one activation, and Salvage Crew draws one card. A Headbutt activated twice draws two. Against the Hangman's Block a Headbutt hurts nobody, and no card comes.",
    plays: [
      {
        // The first Heeler takes the back carriage on turn 2, so the Jet activates once.
        setup: heelers([...spares(5), c("Crew", "salvage_crew"), c("Shovel", "coal_shovel"), c("Jet", "scalding_jet"), ...many("Held", "brace", 2), ...many("Next", "brace", 10)]),
        script: [end(), end("{Crew}@1,{Shovel}@2,{Jet}@3"), now(foeHp("HeelerA", healthOf("heeler") - JET), foeHp("HeelerB", healthOf("heeler") - JET), handIs("Next1", "Next2", "Next3", "Next4", "Next5", "Next6"))],
      },
      { setup: drovers([c("Head", "headbutt"), c("Shift", "double_shift"), c("Crew", "salvage_crew"), ...spares(12)]), script: [end("{Head}@1,{Shift}@2,{Crew}@3"), now(seen("drawnPast", 2))] },
      {
        // The hook takes the Brace at the rear. The engine's second move gives it Block.
        setup: fightOf("a1_hangman", { Engine: 1, Hook: 2 }, [c("Head", "headbutt"), c("Crew", "salvage_crew"), ...spares(18)]),
        script: [
          aim(1),
          end("{Head}@1,{Crew}@2,{Spare1}@3"),
          now(foeHp("Engine", healthOf("hangman") - 2 * HEAD), seen("drawnPast", 1)),
          end(),
          now(foeHp("Engine", healthOf("hangman") - 2 * HEAD), events(...fires("Head", 1), ...fires("Crew", 2), "run:2"), seen("drawnPast", 0)),
        ],
      },
    ],
  },
  "salvage-where": {
    says: "no",
    shows: "Salvage Crew draws a card in the pass for a Headbutt behind it, and for one ahead of it.",
    plays: ["{Crew}@1,{Head}@2", "{Head}@1,{Crew}@2"].map((lays): Play => ({
      setup: drovers([c("Crew", "salvage_crew"), c("Head", "headbutt"), ...spares(12)]),
      script: [end(lays), now(foeHp("Drovers", DROVERS - 2 * HEAD), seen("drawnPast", 1))],
    })),
  },
};

/** The Yard Bull's Drag with a Heeler alongside and a Rustler aboard: it stays when the Bull falls, and goes when the Heeler does. */
function dragWithCompany(): void {
  // No fight of the pack has one that lays Drag, one alongside and one aboard together.
  playedIn(withRoom("a1_gate", "yard_bull", "heeler", "rustler"), {
    setup: fightOf("a1_gate", { Bull: 1, Heeler: 2, Rustler: 3 }, [c("Head", "headbutt"), ...spares(4), ...many("Next", "brace", 5), ...BLAST, ...many("Then", "brace", 3), c("Coal2", "coal_shovel", true), c("Strike2", "steam_hammer", true), ...many("Back", "brace", 8)]),
    script: [
      end("{Head}@1"),
      end(),
      now(dragIs(1)),
      ...blast("Bull"),
      now({ check: "enemies", are: ["Heeler", "Rustler"] }, dragIs(1)),
      end(),
      now(dragIs(1)),
      play("Coal2"),
      play("Strike2", "Heeler"),
      now({ check: "enemies", are: ["Rustler"] }, dragIs(0)),
    ],
  });
}
