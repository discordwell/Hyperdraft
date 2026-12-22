// The proofs of the answers on the train's own pages (wiki/questions.ts): the flatcars, laying and coupling, the pass,
// activating, Heat, Drag, the highball, and the cards that count what the train does (test/helpers/proof.ts says how one
// is written).
//
// Most play the Drovers (100 health): their first move hits Daisy alone, their second lays 1 Drag as well, and their
// third hits the front carriage. The Yard Bull's first move lays 2 Drag, the Rail Gang's 1. The Rustler climbs onto the
// rear carriage first, then hits the carriage he stands on, while the Heeler beside him bites Daisy, then the rear
// carriage. Bellows, Runaway Boiler and Firebox Blast, each made better, deal 48 for a turn's energy (`BLAST`), which
// wins the Yard Bull's fight and fells any foe that stands in a proof's way.

import { expect } from "vitest";
import type { DeckEntry, ExampleSetup, Game, GameState, Json } from "../../../../packages/core/src/index.ts";
import { buildExampleState, observe, runExample } from "../../../../packages/core/src/index.ts";
import { FOES } from "../../content/foes.ts";
import { ROOMS } from "../../content/fights.ts";
import { FITTINGS } from "../../content/fittings.ts";
import { game } from "../../content/index.ts";
import type { CardKey, FightKey, FoeKey } from "../../content/keys.ts";
import { CINDER, fight, fitting, foe } from "../../content/keys.ts";
import { KINDS } from "../../mechanics/train/cards.ts";
import { trainTuning } from "../../mechanics/train/tuning.ts";
import type { Act, TrainRun } from "../../mechanics/types.ts";
import { TRAIN } from "../../mechanics/types.ts";
import { QUESTIONS } from "../../wiki/questions.ts";
import { fightTrain, take } from "../helpers/chart-walk.ts";
import type { Play, Proofs, Step } from "../helpers/proof.ts";
import { DROVE, actOf, c, can, canLayOver, car, couples, end, events, exampleOf, fightOf, fires, flatcars, forecast, healthOf, heat, layOver, many, now, play, seen, swaps } from "../helpers/proof.ts";
import { clientEngine, signsOf } from "../helpers/signs.ts";

const t = trainTuning(game);
const ENERGY = game.content.economy.energy;
const DRAW = game.content.tuning.draw;
const DAISY = 80;

// ---- the cards' numbers ------------------------------------------------------------------------------------------------

const VALVE = KINDS.pressure_valve;
const SHOVEL = actOf("coal_shovel", "coupled", "heat").n;
const SHOVEL_PLAYED = actOf("coal_shovel", "played", "heat").n;
const HAMMER = actOf("steam_hammer", "coupled", "hit").n;
const HAMMER_PLAYED = actOf("steam_hammer", "played", "hit").n;
const HAMMER_SPENDS = actOf("steam_hammer", "coupled", "spend").heat;
/** A played Steam Hammer's hit with no Heat to spend. */
const HAMMER_COLD = KINDS.steam_hammer.played[0].flatMap((a) => (a.do === "spend" ? (a.else ?? []) : [])).flatMap((a) => (a.do === "hit" ? [a.n] : []))[0]!;
const HEAD = actOf("headbutt", "coupled", "hit").n;
const HEAD_PLAYED = actOf("headbutt", "played", "hit").n;
const BELLOWS_PLAYED = actOf("bellows", "played", "heat").n;
const BELLOWS_BETTER = actOf("bellows", "played", "heat", 1).n;
const FLYWHEEL = actOf("flywheel", "played", "hit").n;
const FLYWHEEL_EACH = actOf("flywheel", "played", "hitPer").n;
const JET = actOf("scalding_jet", "coupled", "hitAll").n;
const HOPPER = actOf("ash_hopper", "coupled", "hit").n;
const RAM = actOf("ram", "coupled", "ram") as { readonly hit: number; readonly lose: number };
const CUT_ENERGY = actOf("cut_loose", "played", "energy").n;
const DINING = actOf("dining_car", "coupled", "on").then.flatMap((a) => (a.do === "energy" ? [a.n] : []))[0]!;
const MAIL = actOf("mail_car", "coupled", "draw").n;
const MAIL_PLAYED = actOf("mail_car", "played", "draw").n;

const DROVERS = healthOf("drover");
/** The hit of a foe's nth move (from 0), with the Strength it has gained by then: 1 with each move it makes. */
const hitsFor = (k: FoeKey, move: number): number => FOES[k].cycle[move]!.does.flatMap((d) => ("hit" in d ? [d.hit] : []))[0]! + move;

// ---- the setups --------------------------------------------------------------------------------------------------------

const spares = (n: number): DeckEntry[] => many("Spare", "brace", n);
/** A Cinder dealt with the deck, so a proof can name it. */
const cinder = (label: string): DeckEntry => ({ label, card: CINDER, upgraded: false });
const drovers = (deck: readonly DeckEntry[], rest: Partial<ExampleSetup> = {}): ExampleSetup => fightOf("a3_drovers", DROVE, deck, rest);
const bull = (deck: readonly DeckEntry[], rest: Partial<ExampleSetup> = {}): ExampleSetup => fightOf("a1_gate", { Bull: 1 }, deck, rest);
const gang = (deck: readonly DeckEntry[], rest: Partial<ExampleSetup> = {}): ExampleSetup => fightOf("a2_gang", { Gang: 1 }, deck, rest);
const rustlers = (deck: readonly DeckEntry[], rest: Partial<ExampleSetup> = {}): ExampleSetup => fightOf("a1_rustlers", { Rustler: 1, Heeler: 2 }, deck, rest);
const heelers = (deck: readonly DeckEntry[], rest: Partial<ExampleSetup> = {}): ExampleSetup => fightOf("a1_heelers", { HeelerA: 1, HeelerB: 2 }, deck, rest);

/** Three cards that together deal 48 for a turn's energy: 6 Heat, doubled, spent at 4 each. `n` tells a second three from the first. */
const blastCards = (n = ""): readonly DeckEntry[] => [c(`Bellows${n}`, "bellows", true), c(`Boiler${n}`, "runaway_boiler", true), c(`Blast${n}`, "firebox_blast", true)];
const BLAST = blastCards();
const blast = (target: string, n = ""): Step[] => [play(`Bellows${n}`), play(`Boiler${n}`), play(`Blast${n}`, target)];
/** The next fight on the map, once this one is won. */
const nextFight: Step = { act: { do: "stop", kind: "fight" } };
const pickUp: Step = { act: { do: "stop", kind: "pickup" } };

/** The run's train with this many flatcars and a card of the deck (its place in it, from 1) in the Berth on flatcar 2. */
const berthOn2 = (n: number, uid: number): Readonly<Record<string, Json>> => ({ [TRAIN]: { flatcars: n, backCar: "home", berths: { berth_2: uid } } satisfies TrainRun as unknown as Json });

/** The pack with other foes in a room, for a meeting of the rules that no fight of the pack deals yet. */
function withRoom(room: FightKey, ...foes: readonly FoeKey[]): Game {
  const id = fight(room);
  const had = game.content.cases[id]!;
  const enemies = foes.map((k) => ({ ...had.enemies[0]!, enemy: foe(k) })) as unknown as typeof had.enemies;
  return { ...game, content: { ...game.content, cases: { ...game.content.cases, [id]: { ...had, enemies } } } };
}
const playedIn = (g: Game, p: Play): void => expect(runExample(g, exampleOf("made-room", "a room made for the proof", p)).failures).toEqual([]);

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
/** Why the carriage on a flatcar (from 1) sits out, or null. */
const sits = (flatcar: number, why: "boarder" | "drag" | null) => seen(`flatcars.${flatcar - 1}.sits`, why);
const ashEvents = (...are: string[]) => ({ check: "events", id: "ash", are }) as const;
/** After the foes have acted and before the next turn starts. */
const afterFoes = (...checks: Extract<Step, { readonly afterEnemyTurn: unknown }>["afterEnemyTurn"]): Step => ({ afterEnemyTurn: checks });
/** A Coal Shovel carriage activating; a Headbutt's. */
const shovels = (label: string, flatcar: number): string[] => fires(label, flatcar, [heat(label, flatcar, SHOVEL)]);
const butts = (label: string, flatcar: number): string[] => fires(label, flatcar, [], HEAD);
const loose = (label: string, flatcar: number): string => `loose:0@${flatcar - 1}/${label}`;
const uncouples = (label: string, flatcar: number): string => `uncouple:0@${flatcar - 1}/${label}`;
const climbs = (flatcar: number): string => `board:0@${flatcar - 1}`;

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
const answerOf = (id: string): string => Object.values(QUESTIONS).flat().find((x) => x.id === id)!.a;
/** A card played with a better Bellows's Heat made and a Cinder (`ASH_UID`) in hand. */
const ASH_UID = 3;
function playedWithBoth(key: CardKey): GameState {
  const s = take(buildExampleState(game, drovers([c("Card", key), c("Bellows", "bellows", true), cinder("Ash"), ...spares(7)])), "play:2").state;
  expect([fightTrain(s).heat, handOf(s).includes(ASH_UID)]).toEqual([BELLOWS_BETTER, true]);
  return take(s, playKey(s, 1)!).state;
}

export const PROOFS: Proofs = {
  // ---- the train --------------------------------------------------------------------------------------------------------
  "train-keeps": {
    says: "no",
    shows: "A Headbutt coupled in a won fight is still in the deck, and the next fight starts with every flatcar free and no card out of the draw.",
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
    ],
  },
  "locomotive-flame": {
    says: "fact",
    shows: `The flame's number is the Heat the train holds: 0, then ${BELLOWS_PLAYED} with a Bellows played, less once a Steam Hammer has spent some, and what is left is still there next turn.`,
    run: async () => {
      let s = buildExampleState(game, drovers([c("Bellows", "bellows"), c("Hammer", "steam_hammer"), ...spares(8)]));
      const flame = async (is: number): Promise<void> => expect([(await signsOf(s)).flame, fightTrain(s).heat]).toEqual([is, is]);
      await flame(0);
      s = take(s, "play:1").state;
      await flame(BELLOWS_PLAYED);
      s = take(s, "play:2:e1").state;
      await flame(BELLOWS_PLAYED - HAMMER_SPENDS);
      s = take(s, "endTurn:").state;
      await flame(BELLOWS_PLAYED - HAMMER_SPENDS);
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
    shows: "On a full train a card can be played and not laid, and Cut Loose frees the rear flatcar. With Swing Coupling a card can be laid on a carriage, whose card is back in the hand at once.",
    plays: [
      {
        setup: drovers([...spares(2), c("Shovel", "coal_shovel"), ...many("Fill", "brace", 2), c("Head", "headbutt"), c("Cut", "cut_loose"), ...many("Next", "brace", 5)]),
        script: [
          end("{Spare1}@1,{Spare2}@2,{Shovel}@3"),
          now(seen("free", 0), can("{Next1}@1", false), can("{Next1}@2", false), can("{Next1}@3", false), canLayOver("Next1", 3, false)),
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
          now(seen("free", 0), canLayOver("Next1", 3, true)),
          layOver("Next1", 3),
          now(car(3, "brace"), handIs("Next2", "Next3", "Next4", "Next5", "Shovel")),
        ],
      },
    ],
  },
  "carriage-more": {
    says: "fact",
    shows: `A Pick-up makes ${t.startFlatcars} flatcars ${t.startFlatcars + 1}, in the next fight too. At ${t.cap} it adds none, and Long Siding still adds its ${t.longSiding}.`,
    plays: [
      {
        setup: bull([...BLAST, ...spares(7)]),
        script: [now(seen("free", t.startFlatcars)), ...blast("Bull"), pickUp, now({ check: "carried", id: TRAIN, at: "flatcars", is: t.startFlatcars + 1 }), nextFight, now(seen("free", t.startFlatcars + 1))],
      },
      {
        setup: bull([...BLAST, ...spares(7)], { mech: flatcars(t.cap) }),
        script: [now(seen("free", t.cap)), ...blast("Bull"), pickUp, now({ check: "carried", id: TRAIN, at: "flatcars", is: t.cap })],
      },
      { setup: bull(spares(10), { mech: flatcars(t.cap), relics: [fitting("long_siding")] }), script: [now(seen("free", t.cap + t.longSiding))] },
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
    shows: "Coupling Rod swaps the carriages on flatcars 1 and 2. Cut Loose then takes the rear one off, and its card is laid again on flatcar 3. Every other card of the pack, played or laid, leaves each carriage that still rides where it was.",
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
      for (const key of Object.keys(KINDS) as CardKey[]) {
        // The Yard Bull's Drag keeps the pass still, and his second move hits Daisy alone.
        const dealt = take(buildExampleState(game, bull([c("Head", "headbutt"), c("Shovel", "coal_shovel"), ...spares(3), c("Card", key), ...many("Next", "brace", 9)])), "endTurn:1@1,2@2").state;
        const before = fightTrain(dealt).cars;
        const after = [playKey(dealt, 6), "endTurn:6@3"].flatMap((k) => (k === null ? [] : [fightTrain(take(dealt, k).state).cars]));
        expect(after.length, `${key} was played or laid`).toBeGreaterThan(0);
        const at = (cars: typeof before, uid: number): string | undefined => Object.keys(cars).find((f) => cars[f] === uid);
        if (after.some((cars) => [1, 2].some((uid) => at(cars, uid) !== undefined && at(cars, uid) !== at(before, uid)))) moves.push(key);
      }
      expect(moves).toEqual(["coupling_rod"]);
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

  // ---- laying and coupling ----------------------------------------------------------------------------------------------
  "play-cant": {
    says: "fact",
    shows: "With 3 energy a Headbutt can be played, and neither a Cinder nor Hard's Ear Tag can, though both can be laid. With no energy left the Headbutt can't, and says so when pointed at.",
    run: async () => {
      const tag: DeckEntry = { label: "Tag", card: game.content.hardJunk, upgraded: false };
      const start = buildExampleState(game, drovers([...many("Head", "headbutt", 3), cinder("Ash"), tag, ...spares(10)]));
      expect([1, 4, 5].map((uid) => playKey(start, uid) !== null)).toEqual([true, false, false]);
      for (const uid of [4, 5]) expect(fightTrain(take(start, `endTurn:${uid}@1`).state).cars).toMatchObject({ "1": uid });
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
      const start = { inner: buildExampleState(game, drovers([c("Head", "headbutt"), ...spares(14)])), lays: [], seam: [] };
      const laid = after(start, "lay:1@1");
      expect([on(start).fight.energy, on(laid).fight.energy, on(laid).lays, lifts(laid)]).toEqual([ENERGY, ENERGY - 1, [{ card: 1, flatcar: 1 }], ["lift:1"]]);
      expect(on(after(laid, "lift:1"))).toEqual(on(start));
      expect(lifts(after(laid, "endTurn:1@1"))).toEqual([]);
      const swinging = { inner: buildExampleState(game, drovers([c("Head", "headbutt"), ...spares(14)], { relics: [fitting("swing_coupling")] })), lays: [], seam: [] };
      const coupled = after(after(swinging, "lay:1@1"), "endTurn:1@1");
      const over = engine.legal(engine.observe(coupled as never)).find((l) => /^lay:\d+@1$/.test(l.key as string));
      const r = engine.step(coupled as never, over!.key);
      if (!r.ok) throw new Error(`${over!.key as string}: ${r.reason}`);
      expect([lifts(r.state), engine.undoable(r.action, r.log)]).toEqual([[], true]);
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
    shows: "A Headbutt laid against the Yard Bull couples and hits once, and only then does the Bull lay his Drag, which keeps it out of the next pass.",
    plays: [{ setup: bull([c("Head", "headbutt"), ...spares(9)]), script: [end("{Head}@1"), now(events(couples("Head", 1), ...butts("Head", 1), "drag:2", "run:0"), foeHp("Bull", healthOf("yard_bull") - HEAD))] }],
  },
  "lay-many": {
    says: "fact",
    shows: "With 3 energy, three Headbutts can be laid at once and four can't, until Blowdown gives the energy for the fourth. On two flatcars only two can be laid.",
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
    shows: "A Headbutt laid with a highball hits as it couples and again in the highball, before the Yard Bull acts. Against the Drovers, who lay no Drag that turn, the next pass makes it three.",
    plays: [
      { setup: bull([c("Head", "headbutt"), ...spares(9)]), script: [end("{Head}@1:hb"), now(events(couples("Head", 1), ...butts("Head", 1), ...butts("Head", 1), "highball:1", "drag:2", "run:0"))] },
      { setup: drovers([c("Head", "headbutt"), ...spares(9)]), script: [end("{Head}@1:hb"), now(events(couples("Head", 1), ...butts("Head", 1), ...butts("Head", 1), "highball:1", ...butts("Head", 1), "run:1"), foeHp("Drovers", DROVERS - 3 * HEAD))] },
    ],
  },
  "lay-switch": {
    says: "fact",
    shows: "With Flying Switch and 1 energy, Stoker's Pride (2) can be laid ahead of a Headbutt (1), named first or last. The Headbutt ahead of the Pride can't be paid for. With Swing Coupling a Headbutt laid on a carriage is free, and after it the Pride costs its 2 at the front, so two Headbutts more can't be laid with it.",
    plays: [
      {
        setup: drovers([c("Pride", "stokers_pride"), ...many("Head", "headbutt", 4), ...spares(5)], { relics: [fitting("flying_switch")] }),
        script: [
          play("Head1", "Drovers"),
          play("Head2", "Drovers"),
          now(energyIs(1), can("{Pride}@1,{Head3}@2", true), can("{Head3}@2,{Pride}@1", true), can("{Head3}@1,{Pride}@2", false), can("{Pride}@2,{Head3}@1", false)),
          end("{Head3}@2,{Pride}@1"),
          now(car(1, "stokers_pride"), car(2, "headbutt")),
        ],
      },
      {
        setup: drovers([...spares(5), c("Pride", "stokers_pride"), ...many("Head", "headbutt", 4), ...many("Next", "brace", 5)], { relics: [fitting("flying_switch"), fitting("swing_coupling")], mech: flatcars(5) }),
        script: [
          end("{Spare1}@4"),
          now(energyIs(ENERGY), can("{Pride}@1,{Head1}@2,{Head2}@3", true)),
          layOver("Head3", 4),
          now(energyIs(ENERGY), can("{Pride}@1,{Head1}@2", true), can("{Pride}@1,{Head1}@2,{Head2}@3", false)),
          layOver("Head4", 4),
          now(energyIs(ENERGY - KINDS.headbutt.cost[0])),
        ],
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
          now(events(...butts("Head", 1)), heatIs(0)),
          end("{Shovel}@2"),
          now(events(couples("Shovel", 2), ...shovels("Shovel", 2), "highball:1", "drag:1", ...butts("Head", 1), "run:1")),
        ],
      },
      {
        setup: drovers([c("Head", "headbutt"), ...spares(4), c("Shovel", "coal_shovel"), c("Shift", "double_shift"), c("Open", "open_her_up"), ...many("Next", "brace", 7)], { relics: [fitting("swing_coupling")] }),
        script: [
          end("{Head}@1,{Spare1}@2"),
          layOver("Shovel", 2),
          now(events(uncouples("Spare1", 2), couples("Shovel", 2)), heatIs(0)),
          play("Shift"),
          now(events(...shovels("Shovel", 2)), heatIs(SHOVEL)),
          play("Open"),
          now(events(...butts("Head", 1), ...shovels("Shovel", 2)), heatIs(2 * SHOVEL)),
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
    shows: "A fight opens with a pass that runs no carriage. With a Coal Shovel in the Second Berth the same first turn starts with its Heat made.",
    plays: [
      { setup: bull([...BLAST, ...spares(7)]), script: [now(heatIs(0), seen("free", t.startFlatcars)), ...blast("Bull"), nextFight, now({ check: "turn", is: 1 }, events("run:0"))] },
      { setup: drovers([c("Shovel", "coal_shovel"), ...spares(9)], { relics: [fitting("berth_2")], mech: berthOn2(t.startFlatcars, 1) }), script: [now({ check: "turn", is: 1 }, car(2, "coal_shovel"), heatIs(SHOVEL))] },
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
    shows: `Mail Car's carriage draws in the pass, so the turn starts with ${DRAW + MAIL} cards, and the last of them can be played.`,
    plays: [
      {
        setup: drovers([c("Mail", "mail_car"), ...spares(4), c("AsItCouples", "brace"), ...many("Next", "brace", 5), c("Drawn", "headbutt"), ...many("Back", "brace", 3)]),
        script: [end("{Mail}@1"), now({ check: "turn", is: 2 }, handIs("Next1", "Next2", "Next3", "Next4", "Next5", "Drawn")), play("Drawn", "Drovers"), now(foeHp("Drovers", DROVERS - HEAD_PLAYED))],
      },
    ],
  },
  "pass-end-draw": {
    says: "no",
    shows: "The card Mail Car draws as it couples, and the one it draws in a highball at the end of the turn, go to the discard pile with the hand. The one it draws in Open Her Up's highball can be played.",
    plays: [
      {
        setup: drovers([c("Mail", "mail_car"), ...spares(4), c("AsItCouples", "headbutt"), ...many("Next", "brace", 5), c("InThePass", "headbutt"), c("InTheHighball", "headbutt"), ...many("Back", "brace", 5)]),
        script: [
          end("{Mail}@1"),
          now(discardIs("Spare1", "Spare2", "Spare3", "Spare4", "AsItCouples"), handIs("Next1", "Next2", "Next3", "Next4", "Next5", "InThePass")),
          end(":hb"),
          afterFoes(discardIs("Spare1", "Spare2", "Spare3", "Spare4", "AsItCouples", "Next1", "Next2", "Next3", "Next4", "Next5", "InThePass", "InTheHighball")),
        ],
      },
      {
        setup: drovers([c("Mail", "mail_car"), ...spares(4), c("AsItCouples", "headbutt"), c("Open", "open_her_up"), ...many("Next", "brace", 4), c("InThePass", "headbutt"), c("InTheHighball", "headbutt"), ...many("Back", "brace", 5)]),
        script: [end("{Mail}@1"), play("Open"), now(handIs("Next1", "Next2", "Next3", "Next4", "InThePass", "InTheHighball")), play("InTheHighball", "Drovers"), now(foeHp("Drovers", DROVERS - HEAD_PLAYED))],
      },
    ],
  },

  // ---- activating -------------------------------------------------------------------------------------------------------
  "activate-boarded": {
    says: "no",
    shows: "The Rustler stands on a Coal Shovel at the rear: a played Double Shift and an Open Her Up make no Heat from it. Once he is beaten, a second Double Shift does.",
    plays: [
      {
        setup: rustlers([c("Head", "headbutt"), c("Shovel", "coal_shovel"), ...spares(3), c("Shift1", "double_shift", true), ...BLAST, c("Shift2", "double_shift", true), ...many("Back", "brace", 5)]),
        script: [
          end("{Head}@1,{Shovel}@2"),
          now(sits(2, "boarder"), heatIs(SHOVEL)),
          play("Shift1"),
          now(events(), heatIs(SHOVEL)),
          ...blast("Rustler"),
          now({ check: "enemies", are: ["Heeler"] }, sits(2, null), heatIs(0)),
          play("Shift2"),
          now(events(...shovels("Shovel", 2)), heatIs(SHOVEL)),
        ],
      },
      {
        setup: rustlers([c("Head", "headbutt"), c("Shovel", "coal_shovel"), ...spares(3), c("Open", "open_her_up"), ...many("Back", "brace", 9)]),
        script: [end("{Head}@1,{Shovel}@2"), play("Open"), now(events(...butts("Head", 1)), heatIs(SHOVEL))],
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
          now(events(couples("Open", 1), couples("Shovel", 2), ...fires("Open", 1, shovels("Shovel", 2)), ...shovels("Shovel", 2), "throw:1", "drag:1", ...fires("Open", 1), "run:1"), sits(2, "drag"), heatIs(2 * SHOVEL)),
          play("Shift"),
          now(events(...shovels("Shovel", 2)), dragIs(1), heatIs(3 * SHOVEL)),
        ],
      },
    ],
  },
  "activate-listens": {
    says: "fact",
    shows: "A played Double Shift activates each of the four at the rear, and nothing follows: no energy, no card, no Heat and no other carriage.",
    plays: (["dining_car", "salvage_crew", "stokers_pride", "dead_mans_switch"] as const).map((k): Play => ({
      setup: drovers([c("Shovel", "coal_shovel"), c("Listens", k), ...spares(3), c("Shift", "double_shift", true), ...many("Next", "brace", 9)]),
      script: [
        end("{Shovel}@1,{Listens}@2"),
        now(energyIs(ENERGY + (k === "dining_car" ? DINING : 0)), handIs("Shift", "Next1", "Next2", "Next3", "Next4")),
        play("Shift"),
        now(events(...fires("Listens", 2)), energyIs(ENERGY + (k === "dining_car" ? DINING : 0)), handIs("Next1", "Next2", "Next3", "Next4"), seen("repeats", 1)),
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
    shows: `A Headbutt activates in the pass and again in Open Her Up's highball: a played Flywheel then deals ${FLYWHEEL_EACH} more than its plain ${FLYWHEEL}, and after a Double Shift ${FLYWHEEL_EACH} more again. Cowbell's extra activation in the pass is one too.`,
    plays: [
      {
        setup: drovers([c("Head", "headbutt"), ...spares(4), c("Open", "open_her_up"), c("Fly1", "flywheel"), c("Shift", "double_shift", true), c("Fly2", "flywheel"), ...many("Next", "brace", 6)]),
        script: [
          end("{Head}@1"),
          play("Open"),
          now(events(...butts("Head", 1)), foeHp("Drovers", DROVERS - 3 * HEAD)),
          play("Fly1", "Drovers"),
          now(foeHp("Drovers", DROVERS - 3 * HEAD - FLYWHEEL - FLYWHEEL_EACH)),
          play("Shift"),
          play("Fly2", "Drovers"),
          now(foeHp("Drovers", DROVERS - 4 * HEAD - 2 * FLYWHEEL - 3 * FLYWHEEL_EACH)),
        ],
      },
      {
        setup: drovers([c("Head", "headbutt"), ...spares(4), c("Fly", "flywheel"), ...many("Next", "brace", 9)], { relics: [fitting("brass_bell")] }),
        script: [end("{Head}@1"), now(foeHp("Drovers", DROVERS - 3 * HEAD)), play("Fly", "Drovers"), now(foeHp("Drovers", DROVERS - 3 * HEAD - FLYWHEEL - FLYWHEEL_EACH))],
      },
    ],
  },
  "repeat-first": {
    says: "fact",
    shows: `The Rail Gang's Drag holds a Coal Shovel out of the pass. A Double Shift activates it for the first time this turn, and a played Flywheel deals its plain ${FLYWHEEL}. A second Double Shift makes it a repeat, and the next Flywheel deals ${FLYWHEEL_EACH} more. A carriage that activated in the pass is a repeat at the first.`,
    plays: [
      {
        setup: gang([c("Shovel", "coal_shovel"), ...spares(4), c("Shift1", "double_shift", true), c("Fly1", "flywheel"), c("Shift2", "double_shift", true), c("Fly2", "flywheel"), ...many("Next", "brace", 6)]),
        script: [
          end("{Shovel}@1"),
          now(sits(1, "drag"), foeHp("Gang", healthOf("rail_gang"))),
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
  "repeat-spends": {
    says: "yes",
    shows: `Double Shift behind Steam Hammer: with ${BELLOWS_PLAYED} Heat both hits land and the Heat is spent. With ${SHOVEL_PLAYED}, the second finds too little and does nothing.`,
    plays: [
      { setup: drovers([c("Bellows", "bellows"), c("Hammer", "steam_hammer"), c("Shift", "double_shift"), ...spares(7)]), script: [play("Bellows"), end("{Hammer}@1,{Shift}@2"), now(foeHp("Drovers", DROVERS - 2 * HAMMER), heatIs(BELLOWS_PLAYED - 2 * HAMMER_SPENDS))] },
      { setup: drovers([c("Shovel", "coal_shovel"), c("Hammer", "steam_hammer"), c("Shift", "double_shift"), ...spares(7)]), script: [play("Shovel"), end("{Hammer}@1,{Shift}@2"), now(foeHp("Drovers", DROVERS - HAMMER), heatIs(SHOVEL_PLAYED - HAMMER_SPENDS))] },
    ],
  },
  "flywheel-where": {
    says: "fact",
    shows: "A Double Shift repeats a Headbutt. Flywheel behind them counts the repeat, as they couple and in the pass, and ahead of them it counts none. In a highball, behind two Headbutts, it counts both and itself, and in front only itself.",
    plays: [
      {
        setup: drovers([c("Head", "headbutt"), c("Shift", "double_shift"), c("Fly", "flywheel"), ...spares(7)]),
        script: [end("{Head}@1,{Shift}@2,{Fly}@3"), now(foeHp("Drovers", DROVERS - 4 * HEAD - 2 * actOf("flywheel", "coupled", "hitPer").n))],
      },
      { setup: drovers([c("Head", "headbutt"), c("Shift", "double_shift"), c("Fly", "flywheel"), ...spares(7)]), script: [end("{Fly}@1,{Head}@2,{Shift}@3"), now(foeHp("Drovers", DROVERS - 4 * HEAD))] },
      ...([1, 3] as const).map((at): Play => ({
        setup: drovers([...many("Head", "headbutt", 2), c("Fly", "flywheel"), ...spares(7)]),
        script: [end(at === 1 ? "{Fly}@1,{Head1}@2,{Head2}@3" : "{Head1}@1,{Head2}@2,{Fly}@3"), end(":hb"), afterFoes(foeHp("Drovers", DROVERS - 6 * HEAD - at * actOf("flywheel", "coupled", "hitPer").n))],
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
        setup: drovers([c("Shovel", "coal_shovel"), c("Hammer", "steam_hammer"), ...spares(8)]),
        script: [play("Shovel"), end("{Hammer}@1"), now(events(couples("Hammer", 1), ...fires("Hammer", 1, [], HAMMER), ...fires("Hammer", 1), "run:1"), heatIs(SHOVEL_PLAYED - HAMMER_SPENDS))],
      },
      { setup: drovers([c("Steer", "ram"), ...spares(9)]), script: [play("Spare1"), end("{Steer}@1"), now(events(couples("Steer", 1), ...fires("Steer", 1, [], RAM.hit), ...fires("Steer", 1), "run:1"))] },
      { setup: drovers([c("Hopper", "ash_hopper"), cinder("Ash"), ...spares(8)]), script: [end("{Hopper}@1"), now(events(couples("Hopper", 1), ...fires("Hopper", 1, [], HOPPER), ...fires("Hopper", 1), "run:1"))] },
      {
        setup: drovers([c("Head", "headbutt"), c("Fly", "flywheel"), ...spares(8)]),
        script: [end("{Head}@1,{Fly}@2"), now(events(couples("Head", 1), couples("Fly", 2), ...butts("Head", 1), ...fires("Fly", 2), ...butts("Head", 1), ...fires("Fly", 2), "run:2"))],
      },
    ],
  },
  "sit-out-hit": {
    says: "yes",
    shows: "The Drovers' Drag holds a lone Coal Shovel out of the pass, and their whip still knocks it loose from the front. The Rustler stands on your rear carriage, and the Heeler still bites that one, not the carriage at work ahead of it.",
    plays: [
      {
        setup: drovers([c("Shovel", "coal_shovel"), ...spares(19)]),
        script: [end("{Shovel}@1"), end(), now(sits(1, "drag"), events("drag:1", "run:0")), end(), now(events(loose("Shovel", 1), "run:0"), car(1, null))],
      },
      {
        // 10 Block meets the Rustler's 9 on the carriage he stands on, and the Heeler's 9 on the rear one finds 1 left.
        setup: rustlers([c("Shovel", "coal_shovel"), c("Head", "headbutt"), ...spares(13)]),
        script: [end("{Shovel}@1,{Head}@2"), now(sits(2, "boarder")), play("Spare4"), play("Spare5"), end(), now(events(loose("Head", 2), ...shovels("Shovel", 1), "run:1"), car(1, "coal_shovel"), car(2, null))],
      },
    ],
  },
  "sit-out-listens": {
    says: "no",
    shows: "Salvage Crew held by Drag draws nothing for a Headbutt in the pass, and draws for one when the Drag is not there. Under Drag, Dead Man's Switch still goes off when Cut Loose takes it. With the Rustler on it, a Semaphore still sends the train's hits to the weakest foe.",
    plays: [
      { setup: gang([c("Head", "headbutt"), c("Crew", "salvage_crew"), ...spares(9)]), script: [end("{Head}@1,{Crew}@2"), now(sits(2, "drag"), foeHp("Gang", healthOf("rail_gang") - 2 * HEAD), seen("drawnPast", 0))] },
      { setup: drovers([c("Head", "headbutt"), c("Crew", "salvage_crew"), ...spares(9)]), script: [end("{Head}@1,{Crew}@2"), now(sits(2, null), seen("drawnPast", 1))] },
      {
        setup: bull([c("Shovel", "coal_shovel"), c("Switch", "dead_mans_switch"), ...spares(3), c("Cut", "cut_loose"), ...many("Next", "brace", 6)]),
        script: [end("{Shovel}@1,{Switch}@2"), now(sits(1, "drag"), sits(2, "drag"), heatIs(SHOVEL)), play("Cut"), now(events(uncouples("Switch", 2), ...shovels("Shovel", 1)), heatIs(2 * SHOVEL))],
      },
      // The Heeler has less health than the Rustler, who stands on a carriage and would be hit first without the Semaphore.
      { setup: rustlers([c("Head", "headbutt"), c("Signal", "semaphore"), ...spares(8)]), script: [end("{Head}@1,{Signal}@2"), now(sits(2, "boarder"), foeHp("Heeler", healthOf("heeler") - 2 * HEAD), foeHp("Rustler", healthOf("rustler")))] },
      { setup: rustlers([c("Head", "headbutt"), c("Plain", "brace"), ...spares(8)]), script: [end("{Head}@1,{Plain}@2"), now(sits(2, "boarder"), foeHp("Heeler", healthOf("heeler") - HEAD), foeHp("Rustler", healthOf("rustler") - HEAD))] },
    ],
  },

  // ---- Heat -------------------------------------------------------------------------------------------------------------
  "heat-carries": {
    says: "yes",
    shows: "A played Coal Shovel's Heat is there two turns later, until a Steam Hammer spends some of it. A fight won with Heat left over is followed by one that starts with none.",
    plays: [
      {
        setup: drovers([c("Shovel", "coal_shovel"), ...spares(9), c("Hammer", "steam_hammer"), ...many("Back", "brace", 4)]),
        script: [play("Shovel"), end(), now(heatIs(SHOVEL_PLAYED)), end(), now(heatIs(SHOVEL_PLAYED)), play("Hammer", "Drovers"), now(heatIs(SHOVEL_PLAYED - HAMMER_SPENDS))],
      },
      {
        // 24 Heat, half of it spent at 4 each as the Blast couples: 48 beats the Yard Bull with 12 Heat unspent.
        setup: bull([...BLAST, c("Boiler2", "runaway_boiler", true), ...spares(6)]),
        script: [play("Bellows"), play("Boiler"), play("Boiler2"), now(heatIs(4 * BELLOWS_BETTER)), end("{Blast}@1"), now({ check: "ended", result: "victory" }), nextFight, now(heatIs(0))],
      },
    ],
  },
  "heat-hurts": {
    says: "no",
    shows: `Twelve Heat costs nothing on a turn without Runaway Boiler, and ${Math.floor((2 * BELLOWS_BETTER) / t.boilerEvery)} health on the turn it is played. As a carriage it costs health on a turn it activates. The Heat counted is what is left once the cards laid, and a highball, have run.`,
    plays: [
      {
        setup: drovers([c("Bellows", "bellows", true), c("Boiler", "runaway_boiler", true), ...spares(13)]),
        script: [
          play("Bellows"),
          play("Boiler"),
          now(heatIs(2 * BELLOWS_BETTER)),
          end(),
          now(hpIs(DAISY - Math.floor((2 * BELLOWS_BETTER) / t.boilerEvery) - hitsFor("drover", 0)), heatIs(2 * BELLOWS_BETTER)),
          end(),
          now(hpIs(DAISY - Math.floor((2 * BELLOWS_BETTER) / t.boilerEvery) - hitsFor("drover", 0) - hitsFor("drover", 1)), heatIs(2 * BELLOWS_BETTER)),
        ],
      },
      {
        // The Boiler activates in the pass with no Heat to double, then Bellows makes 6. The turn after, Drag holds it.
        setup: drovers([c("Boiler", "runaway_boiler"), ...spares(4), c("Bellows", "bellows", true), ...many("Next", "brace", 9)]),
        script: [
          end("{Boiler}@1"),
          now(hpIs(DAISY - hitsFor("drover", 0)), heatIs(0)),
          play("Bellows"),
          end(),
          now(hpIs(DAISY - hitsFor("drover", 0) - Math.floor(BELLOWS_BETTER / t.boilerEvery) - hitsFor("drover", 1)), sits(1, "drag"), heatIs(BELLOWS_BETTER)),
        ],
      },
      ...([[null, 0], ["Shovel", SHOVEL]] as const).map(([laid, more]): Play => ({
        setup: drovers([c("Bellows", "bellows"), c("Boiler", "runaway_boiler", true), c("Shovel", "coal_shovel"), ...spares(7)]),
        script: [play("Bellows"), play("Boiler"), now(heatIs(2 * BELLOWS_PLAYED)), end(laid === null ? "" : `{${laid}}@1`), afterFoes(hpIs(DAISY - Math.floor((2 * BELLOWS_PLAYED + more) / t.boilerEvery) - hitsFor("drover", 0)))],
      })),
      ...([["", 0], [":hb", SHOVEL]] as const).map(([call, more]): Play => ({
        setup: drovers([c("Shovel", "coal_shovel"), ...spares(4), c("Boiler", "runaway_boiler", true), ...many("Next", "brace", 9)]),
        script: [
          end("{Shovel}@1"),
          play("Boiler"),
          now(heatIs(4 * SHOVEL)),
          end(call),
          afterFoes(hpIs(DAISY - hitsFor("drover", 0) - Math.floor((4 * SHOVEL + more) / t.boilerEvery) - hitsFor("drover", 1))),
        ],
      })),
    ],
  },
  "heat-short": {
    says: "fact",
    shows: `With 1 Heat, a played Steam Hammer deals ${HAMMER_COLD} and spends none, and a coupled one hits nothing. With 3, a played one deals ${HAMMER_PLAYED}.`,
    plays: [
      {
        setup: drovers([c("Rake", "clinkers_rake"), c("Hammer1", "steam_hammer"), c("Hammer2", "steam_hammer"), ...spares(7)]),
        script: [
          play("Rake"),
          now(heatIs(1)),
          play("Hammer1", "Drovers"),
          now(foeHp("Drovers", DROVERS - HAMMER_COLD), heatIs(1)),
          end("{Hammer2}@1"),
          now(events(couples("Hammer2", 1), ...fires("Hammer2", 1), ...fires("Hammer2", 1), "run:1"), foeHp("Drovers", DROVERS - HAMMER_COLD), heatIs(1)),
        ],
      },
      { setup: drovers([c("Shovel", "coal_shovel"), c("Hammer", "steam_hammer"), ...spares(8)]), script: [play("Shovel"), play("Hammer", "Drovers"), now(foeHp("Drovers", DROVERS - HAMMER_PLAYED), heatIs(SHOVEL_PLAYED - HAMMER_SPENDS))] },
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
    shows: `Playing Coal Shovel takes 1 energy and makes ${SHOVEL_PLAYED} Heat. Next turn the energy is ${ENERGY} again and the Heat is the same. Playing Steam Hammer takes 1 of the one and ${HAMMER_SPENDS} of the other, and laying a Brace takes energy and no Heat.`,
    plays: [
      {
        setup: drovers([c("Shovel", "coal_shovel"), ...spares(4), c("Hammer", "steam_hammer"), ...many("Next", "brace", 9)]),
        script: [
          now(energyIs(ENERGY), heatIs(0)),
          play("Shovel"),
          now(energyIs(ENERGY - 1), heatIs(SHOVEL_PLAYED)),
          end(),
          now(energyIs(ENERGY), heatIs(SHOVEL_PLAYED)),
          play("Hammer", "Drovers"),
          now(energyIs(ENERGY - 1), heatIs(SHOVEL_PLAYED - HAMMER_SPENDS)),
          play("Next1"),
          now(can("{Next2}@1,{Next3}@2", false), can("{Next2}@1", true)),
          end("{Next2}@1"),
          now(energyIs(ENERGY), heatIs(SHOVEL_PLAYED - HAMMER_SPENDS)),
        ],
      },
    ],
  },
  "heat-cards": {
    says: "fact",
    shows: "Each card of the pack played with 6 Heat and a Cinder in hand: the cards that spend Heat are the four the answer names, and the cards that burn the Cinder the three. The same cards and no others do so as carriages.",
    run: () => {
      const heats = KEYS.filter((k) => fightTrain(playedWithBoth(k)).heat < BELLOWS_BETTER);
      const burns = KEYS.filter((k) => !handOf(playedWithBoth(k)).includes(ASH_UID));
      const [first, second] = answerOf("heat-cards").split(". ") as [string, string];
      expect([namesOf(heats), namesOf(burns)]).toEqual([KEYS.map((k) => KINDS[k].name).filter((n) => first.includes(n)).sort(), KEYS.map((k) => KINDS[k].name).filter((n) => second.includes(n)).sort()]);
      expect([first.endsWith("spend Heat"), second.endsWith("burn Cinders.")]).toEqual([true, true]);
      const coupled = (...what: Act["do"][]): CardKey[] => KEYS.filter((k) => KINDS[k].coupled[0].some((a) => what.includes(a.do)));
      expect([coupled("spend", "blast").sort(), coupled("burn").sort()]).toEqual([[...heats].sort(), [...burns].sort()]);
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
    shows: "Under the Yard Bull's 2 Drag both carriages sit out the pass. Both run in the highball, the Drag is gone, and both run in the next pass.",
    plays: [
      {
        setup: bull([c("Head", "headbutt"), c("Shovel", "coal_shovel"), ...spares(13)]),
        script: [
          end("{Head}@1,{Shovel}@2"),
          now(dragIs(2), sits(1, "drag"), sits(2, "drag")),
          end(":hb"),
          now(events(...butts("Head", 1), ...shovels("Shovel", 2), "highball:2", ...butts("Head", 1), ...shovels("Shovel", 2), "run:2"), dragIs(0)),
        ],
      },
    ],
  },
  "drag-clear": {
    says: "fact",
    shows: "The Yard Bull's Drag stays through a turn he lays none, and a highball clears it. Beside a Heeler and a Rustler, a room made for the proof, it goes when the Bull and the Heeler are both beaten, with the Rustler still aboard.",
    plays: [
      { setup: bull([c("Head", "headbutt"), ...spares(14)]), script: [end("{Head}@1"), now(dragIs(2)), end(), now(events("run:0"), dragIs(2))] },
      { setup: bull([c("Head", "headbutt"), ...spares(14)]), script: [end("{Head}@1"), now(dragIs(2)), end(":hb"), now(dragIs(0))] },
    ],
    run: () => dragWithCompany(),
  },
  "drag-grows": {
    says: "fact",
    shows: "The Yard Bull lays 2 Drag on his first and third moves and the Rail Gang 1 on theirs. On the turns between, the Drag stays as it was.",
    plays: [
      { setup: bull(spares(20)), script: [now(dragIs(0)), end(), now(dragIs(2)), end(), now(dragIs(2)), end(), now(dragIs(4)), end(), now(dragIs(4))] },
      { setup: gang(spares(20)), script: [now(dragIs(0)), end(), now(dragIs(1)), end(), now(dragIs(1)), end(), now(dragIs(2)), end(), now(dragIs(2))] },
    ],
  },
  "drag-build": {
    says: "no",
    shows: "Of three carriages, 1 Drag holds one out of the pass, 2 hold two and 4 hold all. One highball clears the 4. No card and no fitting names Drag.",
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
        setup: bull([c("Head", "headbutt"), c("Shovel", "coal_shovel"), ...spares(23)]),
        script: [
          end("{Head}@1,{Shovel}@2,{Spare1}@3"),
          end(),
          end(),
          now(dragIs(4), sits(1, "drag"), sits(2, "drag"), sits(3, "drag")),
          end(":hb"),
          now(dragIs(0), sits(1, null), sits(2, null), sits(3, null)),
        ],
      },
    ],
    run: () => expect([...Object.values(KINDS), ...Object.values(FITTINGS)].filter((x) => /drag/i.test(JSON.stringify(x))).map((x) => x.name)).toEqual([]),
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
    shows: "In a room made for the proof, the Yard Bull beside a Heeler and a Rustler: beating the Bull leaves his 2 Drag, and beating the Heeler too clears it.",
    run: () => dragWithCompany(),
  },
  "drag-again": {
    says: "fact",
    shows: "The Yard Bull's intent shows his 2 Drag before his first and third moves and not before his second. A highball on turn 2 leaves the next pass free. One on turn 3 runs past the Drag he has laid, he lays 2 more, and the next pass runs no carriage.",
    plays: [
      {
        setup: bull([c("Head", "headbutt"), c("Shovel", "coal_shovel"), ...spares(18)]),
        script: [
          end("{Head}@1,{Shovel}@2"),
          end(":hb"),
          now(dragIs(0), sits(1, null), sits(2, null)),
          end(":hb"),
          now(events(...butts("Head", 1), ...shovels("Shovel", 2), "highball:2", "drag:2", "run:0"), dragIs(2), sits(1, "drag"), sits(2, "drag")),
        ],
      },
    ],
    run: async () => {
      let s = buildExampleState(game, bull([c("Head", "headbutt"), c("Shovel", "coal_shovel"), ...spares(18)]));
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
    shows: "Two Heelers would each bite for 6. A highball's Steam Hammer beats the first before he bites, so Daisy takes one bite. Without the highball she takes both.",
    plays: [":hb", ""].map((call): Play => ({
      setup: heelers([c("Blow", "blowdown"), c("Shovel", "coal_shovel"), c("Hammer", "steam_hammer"), ...spares(7)]),
      script: [
        play("Blow"),
        end(`{Shovel}@1,{Hammer}@2${call}`),
        afterFoes({ check: "enemies", are: call === "" ? ["HeelerA", "HeelerB"] : ["HeelerB"] }, hpIs(DAISY - hitsFor("heeler", 0) * (call === "" ? 2 : 1))),
      ],
    })),
  },
  "highball-boarded": {
    says: "no",
    shows: "With the Rustler on the Coal Shovel, a highball runs the Headbutt alone. Once he is beaten, a highball runs both.",
    plays: [
      {
        setup: rustlers([c("Head", "headbutt"), c("Shovel", "coal_shovel"), ...spares(3), c("Open1", "open_her_up", true), ...BLAST, c("Open2", "open_her_up", true), ...many("Back", "brace", 5)]),
        script: [
          end("{Head}@1,{Shovel}@2"),
          now(sits(2, "boarder")),
          play("Open1"),
          now(events(...butts("Head", 1)), heatIs(SHOVEL)),
          ...blast("Rustler"),
          play("Open2"),
          now(events(...butts("Head", 1), ...shovels("Shovel", 2))),
        ],
      },
      {
        setup: rustlers([c("Head", "headbutt"), c("Shovel", "coal_shovel"), ...spares(13)]),
        // The Rustler then pries the carriage he stands on loose.
        script: [end("{Head}@1,{Shovel}@2"), end(":hb"), now(events(...butts("Head", 1), "highball:1", loose("Shovel", 2), ...butts("Head", 1), "run:1"))],
      },
    ],
  },
  "highball-cinders": {
    says: "fact",
    shows: "Three carriages, one of them a Cinder: a highball throws two Cinders. Two carriages, the Rustler on one: it throws one.",
    plays: [
      { setup: bull([c("Head", "headbutt"), cinder("Ash"), c("Shovel", "coal_shovel"), ...spares(12)]), script: [end("{Head}@1,{Ash}@2,{Shovel}@3"), end(":hb"), now(ashEvents("thrown:2", "landed:2"))] },
      { setup: rustlers([c("Head", "headbutt"), c("Shovel", "coal_shovel"), ...spares(13)]), script: [end("{Head}@1,{Shovel}@2"), now(sits(2, "boarder")), end(":hb"), now(ashEvents("thrown:1", "landed:1"))] },
    ],
  },
  "highball-idle": {
    says: "yes",
    shows: "Steam Hammer with no Heat and Salvage Crew with no hit to hear do nothing in a highball, and it throws a Cinder for each.",
    plays: [
      {
        setup: drovers([c("Hammer", "steam_hammer"), c("Crew", "salvage_crew"), ...spares(13)]),
        script: [end("{Hammer}@1,{Crew}@2"), end(":hb"), now(events(...fires("Hammer", 1), ...fires("Crew", 2), "highball:2", "drag:1", ...fires("Hammer", 1), "run:1"), foeHp("Drovers", DROVERS), ashEvents("thrown:2", "landed:2"))],
      },
    ],
  },
  "highball-twice": {
    says: "yes",
    shows: "Open Her Up runs the two carriages, a highball called as the turn ends runs them again, and four Cinders land.",
    plays: [
      {
        setup: drovers([c("Head", "headbutt"), c("Shovel", "coal_shovel"), ...spares(3), c("Open", "open_her_up"), ...many("Next", "brace", 9)]),
        script: [
          end("{Head}@1,{Shovel}@2"),
          play("Open"),
          now(events(...butts("Head", 1), ...shovels("Shovel", 2)), can(":hb", true)),
          end(":hb"),
          now(events(...butts("Head", 1), ...shovels("Shovel", 2), "highball:2", "highball:2", "drag:1", ...butts("Head", 1), "run:1"), ashEvents("thrown:4", "landed:4")),
        ],
      },
    ],
  },
  "highball-often": {
    says: "fact",
    shows: `A highball at the end of four turns running, and it can be called on the fifth with ${t.highball} energy left and not with 1.`,
    plays: [
      {
        setup: bull([c("Head", "headbutt"), ...spares(24)]),
        script: [
          end("{Head}@1:hb"),
          now(events(couples("Head", 1), ...butts("Head", 1), ...butts("Head", 1), "highball:1", "drag:2", "run:0")),
          end(":hb"),
          now(events(...butts("Head", 1), "highball:1", ...butts("Head", 1), "run:1")),
          end(":hb"),
          now(events(...butts("Head", 1), "highball:1", "drag:2", "run:0")),
          end(":hb"),
          now(events(...butts("Head", 1), "highball:1", ...butts("Head", 1), "run:1"), { check: "turn", is: 5 }, can(":hb", true)),
        ],
      },
      { setup: bull(spares(10)), script: [play("Spare1"), now(energyIs(t.highball), can(":hb", true)), play("Spare2"), now(energyIs(1), can(":hb", false))] },
    ],
  },
  "highball-cost": {
    says: "fact",
    shows: `With ${t.highball} energy left a highball can be called and with 1 it can't. With Bigger Whistle 1 is enough and none is not. Two carriages run in one, and next turn two of the ${DRAW} cards drawn are Cinders.`,
    plays: [
      { setup: drovers(spares(10)), script: [play("Spare1"), now(energyIs(t.highball), can(":hb", true)), play("Spare2"), now(energyIs(1), can(":hb", false))] },
      { setup: drovers(spares(10), { relics: [fitting("bigger_whistle")] }), script: [play("Spare1"), play("Spare2"), now(energyIs(1), can(":hb", true)), play("Spare3"), now(energyIs(0), can(":hb", false))] },
      {
        setup: drovers([c("Head", "headbutt"), c("Shovel", "coal_shovel"), ...spares(18)]),
        script: [end("{Head}@1,{Shovel}@2"), now({ check: "observed", id: "ash", at: "cinders", is: 0 }), end(":hb"), now(ashEvents("thrown:2", "landed:2"), { check: "observed", id: "ash", at: "cinders", is: 2 }, { check: "pile", pile: "draw", is: Array.from({ length: 7 }, (_, i) => `Spare${i + 12}`) })],
      },
    ],
  },
  "highball-new-pass": {
    says: "yes",
    shows: "A Headbutt already coupled hits in the highball at the end of the turn and again in the pass that starts the next.",
    plays: [
      {
        setup: bull([c("Head", "headbutt"), ...spares(14)]),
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
        script: [play("Stop1", "Drovers"), now(foeHp("Drovers", DROVERS)), play("Mail"), now(seen("drawnPast", MAIL_PLAYED)), play("Stop2", "Drovers"), now(foeHp("Drovers", DROVERS - MAIL_PLAYED * actOf("whistle_stop", "played", "hitPer").n))],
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
    shows: `The first draw gives Dining Car's energy. Two Mail Cars, free once made better, take the turn's draws to ${DRAW + 2 * MAIL_PLAYED}, and no more comes.`,
    plays: [
      {
        setup: drovers([c("Dining", "dining_car"), ...spares(4), c("Mail1", "mail_car", true), c("Mail2", "mail_car", true), ...many("Next", "brace", 9)]),
        script: [end("{Dining}@1"), now(energyIs(ENERGY + DINING)), play("Mail1"), now(energyIs(ENERGY + DINING)), play("Mail2"), now(seen("drawnPast", 2 * MAIL_PLAYED), energyIs(ENERGY + DINING))],
      },
    ],
  },
  "switch-when": {
    says: "fact",
    shows: "Dead Man's Switch beside a Coal Shovel, taken off five ways: a hit, the hook, a foe that pulls it off, Cut Loose, and a card laid on it with Swing Coupling. Each time the Shovel activates at once. Under the Yard Bull's Drag, where the Switch sits out, it goes off all the same.",
    plays: [
      {
        setup: fightOf("a2_committee", { ManA: 1, ManB: 2 }, [c("Switch", "dead_mans_switch"), c("Shovel", "coal_shovel"), ...spares(8)]),
        // The second Committee Man finds no front carriage left of those that stood as the turn ended.
        script: [end("{Switch}@1,{Shovel}@2"), now(events(couples("Switch", 1), couples("Shovel", 2), ...fires("Switch", 1), ...shovels("Shovel", 2), loose("Switch", 1), ...shovels("Shovel", 2), ...shovels("Shovel", 2), "run:1"))],
      },
      {
        setup: fightOf("a1_hangman", { Engine: 1, Hook: 2 }, [c("Shovel", "coal_shovel"), c("Switch", "dead_mans_switch"), ...spares(8)]),
        script: [end("{Shovel}@1,{Switch}@2"), now(events(couples("Shovel", 1), couples("Switch", 2), ...shovels("Shovel", 1), ...fires("Switch", 2), "hook:0@1/Switch", ...shovels("Shovel", 1), ...shovels("Shovel", 1), "run:1"))],
      },
      {
        setup: fightOf("a3_devil", { Devil: 1 }, [c("Switch", "dead_mans_switch"), c("Shovel", "coal_shovel"), ...spares(18)]),
        script: [end("{Switch}@1,{Shovel}@2"), end(), end(), now(events("pull:0@0/Switch", ...shovels("Shovel", 2), "run:0"))],
      },
      {
        setup: bull([c("Shovel", "coal_shovel"), c("Switch", "dead_mans_switch"), ...spares(3), c("Cut", "cut_loose"), ...many("Next", "brace", 6)]),
        script: [end("{Shovel}@1,{Switch}@2"), now(sits(2, "drag")), play("Cut"), now(events(uncouples("Switch", 2), ...shovels("Shovel", 1)))],
      },
      {
        setup: drovers([c("Shovel", "coal_shovel"), c("Switch", "dead_mans_switch"), ...spares(13)], { relics: [fitting("swing_coupling")] }),
        script: [
          end("{Shovel}@1,{Switch}@2"),
          layOver("Spare4", 2),
          now(events(uncouples("Switch", 2), ...shovels("Shovel", 1), couples("Spare4", 2))),
        ],
      },
    ],
  },
  "switch-drag": {
    says: "no",
    shows: "The Drovers' whip knocks Dead Man's Switch loose from the front, and the Headbutt their Drag holds at the rear hits all the same. A carriage the Rustler stands on doesn't activate when the Switch goes off.",
    plays: [
      {
        setup: drovers([c("Switch", "dead_mans_switch"), c("Shovel", "coal_shovel"), c("Head", "headbutt"), ...spares(17)]),
        script: [
          end("{Switch}@1,{Shovel}@2,{Head}@3"),
          end(),
          now(dragIs(1), sits(3, "drag")),
          end(),
          now(events(loose("Switch", 1), ...shovels("Shovel", 2), ...butts("Head", 3), ...shovels("Shovel", 2), "run:1"), sits(3, "drag")),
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
    shows: `A Runaway Boiler doubles ${BELLOWS_BETTER} Heat as it couples and again in the pass, and costs 1 health for every ${t.boilerEvery} left as each of those turns ends, behind Block too. Held by Drag it doubles nothing and costs nothing. At 2 health the first 2 it costs lose the run, and at 3 they don't.`,
    plays: [
      {
        setup: drovers([c("Bellows", "bellows", true), c("Boiler", "runaway_boiler"), ...spares(18)]),
        script: [
          play("Bellows"),
          end("{Boiler}@1"),
          now(heatIs(4 * BELLOWS_BETTER), hpIs(DAISY - Math.floor((2 * BELLOWS_BETTER) / t.boilerEvery) - hitsFor("drover", 0))),
          play("Spare4"),
          play("Spare5"),
          end(),
          // The Block stops the Drovers' hit whole, and the Boiler's cost goes past it.
          now(hpIs(DAISY - Math.floor((2 * BELLOWS_BETTER) / t.boilerEvery) - hitsFor("drover", 0) - Math.floor((4 * BELLOWS_BETTER) / t.boilerEvery)), sits(1, "drag"), heatIs(4 * BELLOWS_BETTER)),
          end(),
          // Their whip at the front carriage: what it soaks up aside, only the hit is paid.
          afterFoes(hpIs(DAISY - Math.floor((2 * BELLOWS_BETTER) / t.boilerEvery) - hitsFor("drover", 0) - Math.floor((4 * BELLOWS_BETTER) / t.boilerEvery) - (hitsFor("drover", 2) - t.hold))),
        ],
      },
      ...([2, 3] as const).map((health): Play => ({
        setup: fightOf("a2_town", { Town: 1 }, [c("Bellows", "bellows", true), c("Boiler", "runaway_boiler"), ...spares(8)], { hp: health }),
        script: [play("Bellows"), end("{Boiler}@1"), health === 2 ? now({ check: "ended", result: "loss" }) : now(hpIs(1), { check: "turn", is: 2 })],
      })),
    ],
  },
  "boiler-twice": {
    says: "yes",
    shows: "Twelve Heat and a Runaway Boiler carriage. The pass doubles it to 24, which costs 4 as the turn ends. With a Double Shift as well it is 48, and each of the two costs 9.",
    plays: [false, true].map((again): Play => {
      const first = 2 * BELLOWS_BETTER;
      const costs = (heatLeft: number, times: number): number => times * Math.floor(heatLeft / t.boilerEvery);
      const left = first * (again ? 4 : 2);
      const before = DAISY - costs(first, 1) - hitsFor("drover", 0);
      return {
        setup: drovers([c("Bellows", "bellows", true), c("Boiler", "runaway_boiler"), ...spares(3), c("Shift", "double_shift", true), ...many("Next", "brace", 9)]),
        script: [
          play("Bellows"),
          end("{Boiler}@1"),
          now(heatIs(2 * first), hpIs(before)),
          ...(again ? [play("Shift")] : []),
          now(heatIs(left)),
          end(),
          afterFoes(hpIs(before - costs(left, again ? 2 : 1) - hitsFor("drover", 1))),
        ],
      };
    }),
  },
  "salvage-each": {
    says: "no",
    shows: "Scalding Jet hits two Heelers in one activation, and Salvage Crew draws one card. A Headbutt activated twice draws two. Against the Hangman's Block a Headbutt hurts nobody, and no card comes.",
    plays: [
      {
        setup: heelers([c("Shovel", "coal_shovel"), c("Jet", "scalding_jet"), c("Crew", "salvage_crew"), ...spares(12)]),
        script: [end("{Shovel}@1,{Jet}@2,{Crew}@3"), now(foeHp("HeelerA", healthOf("heeler") - 2 * JET), foeHp("HeelerB", healthOf("heeler") - 2 * JET), seen("drawnPast", 1))],
      },
      { setup: drovers([c("Head", "headbutt"), c("Shift", "double_shift"), c("Crew", "salvage_crew"), ...spares(12)]), script: [end("{Head}@1,{Shift}@2,{Crew}@3"), now(seen("drawnPast", 2))] },
      {
        // The hook takes the Brace at the rear. The engine's second move gives it Block.
        setup: fightOf("a1_hangman", { Engine: 1, Hook: 2 }, [c("Head", "headbutt"), c("Crew", "salvage_crew"), ...spares(18)]),
        script: [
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
  // Each foe that lays Drag fights alone in the pack. When one doesn't, its own fight can take this room's place.
  const lays = (k: FoeKey): boolean => FOES[k].cycle.some((m) => m.does.some((d) => "train" in d && d.train === "drag"));
  expect(Object.values(ROOMS).filter((r) => r.length > 1 && r.some(lays))).toEqual([]);
  playedIn(withRoom("a1_gate", "yard_bull", "heeler", "rustler"), {
    setup: fightOf("a1_gate", { Bull: 1, Heeler: 2, Rustler: 3 }, [c("Head", "headbutt"), ...spares(4), ...BLAST, ...many("Next", "brace", 2), ...blastCards("2"), ...many("Back", "brace", 7)]),
    script: [
      end("{Head}@1"),
      now(dragIs(2)),
      ...blast("Bull"),
      now({ check: "enemies", are: ["Heeler", "Rustler"] }, dragIs(2)),
      end(),
      now(dragIs(2)),
      ...blast("Heeler", "2"),
      now({ check: "enemies", are: ["Rustler"] }, dragIs(0)),
    ],
  });
}
