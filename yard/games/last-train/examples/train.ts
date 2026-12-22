// The train's own examples (A1 unit examples-train): the train, the lay, the coupled card out of the draw, a car leaving,
// the pass, activations, the whistle, the highball, Heat and a spender short. Owed, by id:
// - three-flatcars (train.cars: a fight starts with three flatcars, numbered 1 to 3);
// - play-or-lay, lay-floor (train.lay, promise 1: the same cost either way; a 0-cost card lays for 1);
// - marked-until-whistle (train.lay, train.whistle, promise 2: a laid card changes nothing before the whistle, a lay on
//   a taken flatcar is refused, and a plain end of the turn couples nothing);
// - whistle-order (train.whistle, promise 3: cards laid on flatcars 2 and 1 couple and each fires once, 1 then 2);
// - forecast-is-whistle (train.whistle, promise 16: the forecast before the end is what the whistle fires);
// - coupled-out-of-draw (train.coupled, promise 4: out of the draw pile for the fight, in the deck after it);
// - couple-twice (train.coupled's `twice`, promise 4, L26: a second card coupled beside the first, the deck drawn as
//   two fewer, neither drawn across the reshuffle that follows);
// - run-order, drawn-into-hand (train.run, promise 5: after the draw every car fires from flatcar 1 to the last; a Mail
//   Car's draw lands in this turn's hand);
// - double-shift, two-shifts, rod-fires-no-rod (train.again, promise 7);
// - highball-runs-all (train.highball, promise 9: 2 energy at the end, every car runs again past the Drag, Drag 0);
// - heat-stays (train.heat, promise 8); spend-short (train.spend, promise 8: a Steam Hammer car with 1 Heat spends none);
// - loose-comes-round (train.leaves' `shuffle`: a car knocked loose goes to the discard pile and is drawn again after
//   the reshuffle); cut-loose (train.leaves: Cut Loose takes the rear car off to the hand);
// - switch-fires-all, switch-uncoupled (train.leaves, promise 13: Dead Man's Switch knocked loose, and uncoupled by Cut
//   Loose, fires every other car);
// - worked-example (train.run, train.whistle, train.highball: mechanic synthesis section 9's fight as the pack plays it
//   now, test/example.test.ts's script);
// - berth-turn-one (train.berth, promise 21: a Berth's card, shuffled to the bottom, starts on top of the draw pile,
//   couples free after the first draw, and its car runs in the fight's first pass).
//
// Each plays a fight of the pack (content/keys.ts `FIGHTS`, content/fights.ts) on Regular through the real `step`, at the
// pack's numbers, the deck dealt in its listed order unless the example states its shuffle.
//
// The numbers a check holds are read from the pack where it states them: a card's acts at tier 0 (mechanics/train/
// cards.ts `KINDS`), a foe's health (content/foes.ts `FOES`), the train's rules (mechanics/train/tuning.ts). A turn has
// the pack's 3 energy and draws 5. Each fight is chosen so that nothing but the rule shown touches the train in the turns
// it plays: the Drovers' first move hits only Daisy, the Company Town builds its models and touches no car before its
// third move, the Yard Bull's first move lays 2 Drag, and a Committee Man's first move hits the front car.
//
// A train event is written `ev:n@place/Card`, the place its flatcar counted from 0 (port.ts `emit`): flatcar 1 is `@0`.
// A car's fire is told as it starts (`firing`, its hits after it) and as it ends (`fire`, with the health it took). The
// events of an end of the turn run on through the foes' turn to the next turn's pass.

import type { CaseId, DeckEntry, ExampleSetup, ExampleStep, Json, MechAction, MechCheck, ModuleExample } from "../../../packages/core/src/index.ts";
import type { CardKey, FightKey } from "../content/keys.ts";
import { EXAMPLE, card, fight, fitting } from "../content/keys.ts";
import { FOES } from "../content/foes.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import { TRAIN_TUNING } from "../mechanics/train/tuning.ts";
import type { Act, TrainRun } from "../mechanics/types.ts";
import { TRAIN } from "../mechanics/types.ts";

// ---- the pack's numbers --------------------------------------------------------------------------------------------

/** The first act `d` of a kind's face at tier 0, looked for inside what a spend or an uncouple then does. */
function actOf<D extends Act["do"]>(key: CardKey, face: "played" | "coupled", d: D): Extract<Act, { readonly do: D }> {
  const find = (acts: readonly Act[]): Act | undefined => {
    for (const a of acts) {
      if (a.do === d) return a;
      const then = a.do === "spend" || a.do === "uncouple" ? (a.then ?? []) : [];
      const inner = find(then);
      if (inner !== undefined) return inner;
    }
    return undefined;
  };
  const found = find(KINDS[key][face][0]);
  if (found === undefined) throw new Error(`examples/train.ts: ${key}'s ${face} face has no ${d}`);
  return found as Extract<Act, { readonly do: D }>;
}

/** Coal Shovel's car makes this much Heat; played, it makes `SHOVEL_PLAYED`. */
const SHOVEL = actOf("coal_shovel", "coupled", "heat").n;
const SHOVEL_PLAYED = actOf("coal_shovel", "played", "heat").n;
/** Steam Hammer's car spends this much Heat to hit for `HAMMER`; played, it spends the same for `HAMMER_PLAYED`. */
const HAMMER_SPENDS = actOf("steam_hammer", "coupled", "spend").heat;
const HAMMER = actOf("steam_hammer", "coupled", "hit").n;
const HAMMER_PLAYED = actOf("steam_hammer", "played", "hit").n;
/** A played Headbutt's hit; a Brace car's Block; a Bellows car's Heat with no Heat made ahead of it. */
const HEADBUTT = actOf("headbutt", "played", "hit").n;
const BRACE_CAR = actOf("brace", "coupled", "block").n;
const BELLOWS = actOf("bellows", "coupled", "heat").n;
/** The energy a played Cut Loose gives once it has taken a car off. */
const CUT_ENERGY = actOf("cut_loose", "played", "energy").n;
/** Stoker's Pride's cost and Pressure Valve's, at tier 0. */
const PRIDE_COST = KINDS.stokers_pride.cost[0];
const VALVE_COST = KINDS.pressure_valve.cost[0];
/** A turn's energy (the pack's economy). */
const ENERGY = 3;
/** The flatcars a fight starts with. */
const START = TRAIN_TUNING.startFlatcars;

const DROVERS = FOES.drover.hp;
const BULL = FOES.yard_bull.hp;
const COMMITTEE = FOES.committee_man.hp;
/** A Committee Man's first move: a hit on the front car. */
const STRIKE = (FOES.committee_man.cycle[0].does[0] as { readonly hit: number }).hit;

// ---- the setups ----------------------------------------------------------------------------------------------------

type Step = ExampleStep<MechCheck, MechAction>;

/** A deck card: its label and its kind, at tier 0. */
const c = (label: string, key: CardKey): DeckEntry => ({ label, card: card(key), upgraded: false });
/** Cards of one kind, labelled `<prefix>1` to `<prefix>n`. */
const many = (prefix: string, key: CardKey, n: number): DeckEntry[] => Array.from({ length: n }, (_, i) => c(`${prefix}${i + 1}`, key));

/** The run's train with this many flatcars, the back car home and no Berth (types.ts `TrainRun`). */
const flatcars = (n: number): Readonly<Record<string, Json>> => ({ [TRAIN]: { flatcars: n, backCar: "home", berths: {} } satisfies TrainRun as unknown as Json });

/** A fight of the pack on Regular, Daisy at 80 with no scrip, the deck drawn in its listed order. */
function fightOf(room: FightKey, enemies: Readonly<Record<string, number>>, deck: readonly DeckEntry[], rest: Partial<ExampleSetup> = {}): ExampleSetup {
  const id: CaseId = fight(room);
  return { case: id, difficulty: "regular", hp: 80, gold: 0, deck, relics: [], flags: [], shuffles: [deck.map((d) => d.label)], picks: [], enemies, ...rest };
}

/** The Drovers (one foe in the smoke; their first move hits Daisy and nothing of the train). */
const DROVE = { Drovers: 1 };
/** The Company Town (no car touched before its third move). */
const TOWN = { Town: 1 };

// ---- the steps -----------------------------------------------------------------------------------------------------

const play = (label: string, target: string | null = null): Step => ({ act: { do: "play", card: label, target } });
/** The end of the turn on a payload: each `{Label}@n` a lay on flatcar n, `:hb` last for a highball, "" the plain end. */
const end = (payload = ""): Step => ({ act: { do: "endTurn", payload } });
/** What the train shows at a dotted path of its view (words.ts `TrainView`). */
const seen = (at: string, is: Json): MechCheck => ({ check: "observed", id: TRAIN, at, is });
/** The train's events of the last action, in order. */
const events = (...are: string[]): MechCheck => ({ check: "events", id: TRAIN, are });
/** Whether the train takes this end of the turn now. */
const can = (payload: string, is: boolean): MechCheck => ({ check: "can", do: { do: "endTurn", payload }, is });
/** What ending the turn on this payload would fire, in order: `Label@place:tier`, `x2` on a card's second fire. */
const forecast = (payload: string, ...fires: string[]): MechCheck => ({ check: "forecast", payload, fires });
/** The kind coupled on a flatcar (from 1), or null for a free one. */
const car = (flatcar: number, key: CardKey | null): MechCheck => seen(`flatcars.${flatcar - 1}.card${key === null ? "" : ".key"}`, key);

/** A car's fire as the events tell it: it starts, then what it did, then it ends with the health it took, on the flatcar it stands on then (`endsOn`, where a rod fired inside it moved it). */
const fires = (label: string, flatcar: number, did: readonly string[] = [], took = 0, endsOn = flatcar): string[] => [`firing:0@${flatcar - 1}/${label}`, ...did, `fire:${took}@${endsOn - 1}/${label}`];
/** Heat a car made. */
const heat = (label: string, flatcar: number, n: number): string => `heat:${n}@${flatcar - 1}/${label}`;
/** A card coupling on a flatcar. */
const couples = (label: string, flatcar: number): string => `couple:0@${flatcar - 1}/${label}`;
/** A Coupling Rod's swap of the cars on flatcars a and b, a the nearer the locomotive. */
const swaps = (a: number, b: number): string => `swap:${b}@${a - 1}`;

export const TRAIN_EXAMPLES: readonly ModuleExample[] = [
  // ---- train.cars ---------------------------------------------------------------------------------------------------
  {
    id: "three-flatcars",
    title: `A fight starts with ${START} flatcars, numbered 1 to ${START}: a card can be laid on flatcar ${START}, and there is no flatcar ${START + 1}`,
    teaches: [],
    setup: fightOf("a3_drovers", DROVE, [...many("Brace", "brace", 5), ...many("Head", "headbutt", 5)]),
    script: [
      {
        expect: [
          { check: "carried", id: TRAIN, at: "flatcars", is: START },
          ...Array.from({ length: START }, (_, i) => seen(`flatcars.${i}.flatcar`, i + 1)),
          seen(`flatcars.${START}`, null),
          seen("free", START),
          can(`{Brace1}@${START}`, true),
          can(`{Brace1}@${START + 1}`, false),
        ],
      },
      end(`{Brace1}@${START}`),
      { expect: [car(1, null), car(START, "brace"), seen("free", START - 1)] },
    ],
  },

  // ---- train.lay (promise 1) ----------------------------------------------------------------------------------------
  {
    id: "play-or-lay",
    title: `Stoker's Pride costs ${PRIDE_COST} played or laid: with ${ENERGY - 2} energy left it can be neither, and a Headbutt can still be laid`,
    teaches: [],
    setup: fightOf("a3_drovers", DROVE, [c("Pride", "stokers_pride"), ...many("Head", "headbutt", 3), c("Brace", "brace"), ...many("Spare", "brace", 5)]),
    script: [
      // 3 energy: the Pride alone, or with a Headbutt beside it, but not with two.
      { expect: [{ check: "energy", is: ENERGY }, { check: "canPlay", card: "Pride", is: true }, can("{Pride}@1", true), can("{Pride}@1,{Head1}@2", true), can("{Pride}@1,{Head1}@2,{Head2}@3", false)] },
      play("Head1", "Drovers"),
      { expect: [{ check: "energy", is: ENERGY - 1 }, { check: "canPlay", card: "Pride", is: true }, can("{Pride}@1", true), can("{Pride}@1,{Head2}@2", false)] },
      play("Head2", "Drovers"),
      { expect: [{ check: "energy", is: ENERGY - 2 }, { check: "canPlay", card: "Pride", is: false }, can("{Pride}@1", false), can("{Head3}@1", true)] },
      end("{Head3}@1"),
      { expect: [car(1, "headbutt")] },
    ],
  },
  {
    id: "lay-floor",
    title: `Pressure Valve costs ${VALVE_COST} to play and ${TRAIN_TUNING.layFloor} to lay: with no energy left it can be played but not laid`,
    teaches: [],
    setup: fightOf("a3_drovers", DROVE, [c("Valve", "pressure_valve"), ...many("Head", "headbutt", 3), c("Brace", "brace"), ...many("Spare", "brace", 5)]),
    script: [
      play("Head1", "Drovers"),
      play("Head2", "Drovers"),
      // 1 energy: the Valve's lay alone, but not beside the Brace's.
      { expect: [{ check: "energy", is: ENERGY - 2 }, can("{Valve}@1", true), can("{Valve}@1,{Brace}@2", false)] },
      play("Head3", "Drovers"),
      { expect: [{ check: "energy", is: 0 }, { check: "canPlay", card: "Valve", is: true }, can("{Valve}@1", false)] },
    ],
  },

  // ---- train.lay, train.whistle (promise 2) -------------------------------------------------------------------------
  {
    id: "marked-until-whistle",
    title: "Naming Coal Shovel and Steam Hammer for the whistle changes nothing before it blows; a plain end couples neither, and a taken flatcar takes no second card",
    teaches: [],
    setup: fightOf("a3_drovers", DROVE, [
      c("Shovel", "coal_shovel"), c("Hammer", "steam_hammer"), c("Head1", "headbutt"), c("Brace1", "brace"), c("Brace2", "brace"),
      c("Head2", "headbutt"), c("Head3", "headbutt"), c("Brace3", "brace"), c("Head4", "headbutt"), c("Brace4", "brace"),
      c("Head5", "headbutt"), c("Brace5", "brace"), c("Head6", "headbutt"), c("Head7", "headbutt"), c("Brace6", "brace"),
    ]),
    script: [
      // The screen shows what the lays would fire; reading it couples nothing.
      { expect: [forecast("{Shovel}@1,{Hammer}@2", "Shovel@0:0", "Hammer@1:0"), seen("free", START), { check: "hand", is: ["Shovel", "Hammer", "Head1", "Brace1", "Brace2"] }, { check: "energy", is: ENERGY }] },
      // The plain end: nothing couples, the hand goes to the discard pile, and the next pass runs no car.
      end(),
      { expect: [events("run:0"), seen("free", START), { check: "enemyHp", enemy: "Drovers", is: DROVERS }, { check: "pile", pile: "discard", is: ["Shovel", "Hammer", "Head1", "Brace1", "Brace2"] }] },
      end("{Brace3}@1"),
      { expect: [car(1, "brace"), can("{Head5}@1", false), can("{Head5}@2", true)] },
    ],
  },

  // ---- train.whistle (promise 3) ------------------------------------------------------------------------------------
  {
    id: "whistle-order",
    title: `Steam Hammer laid on flatcar 2 and Coal Shovel on flatcar 1: the whistle fires flatcar 1 first, so the Hammer has the Shovel's ${SHOVEL} Heat to spend for ${HAMMER}`,
    teaches: [],
    setup: fightOf("a3_drovers", DROVE, [c("Shovel", "coal_shovel"), c("Hammer", "steam_hammer"), c("Head1", "headbutt"), c("Brace1", "brace"), c("Brace2", "brace"), ...many("Spare", "brace", 5)]),
    script: [
      end("{Hammer}@2,{Shovel}@1"),
      {
        expect: [
          events(
            couples("Shovel", 1),
            couples("Hammer", 2),
            ...fires("Shovel", 1, [heat("Shovel", 1, SHOVEL)]),
            ...fires("Hammer", 2, [], HAMMER),
            // The next turn's pass, after the draw: the same order.
            ...fires("Shovel", 1, [heat("Shovel", 1, SHOVEL)]),
            ...fires("Hammer", 2, [], HAMMER),
            "run:2",
          ),
          { check: "enemyHp", enemy: "Drovers", is: DROVERS - 2 * HAMMER },
          seen("heat", 2 * (SHOVEL - HAMMER_SPENDS)),
        ],
      },
    ],
  },

  // ---- train.whistle (promise 16) -----------------------------------------------------------------------------------
  {
    id: "forecast-is-whistle",
    title: "Before the whistle the screen shows Coal Shovel, Double Shift, the Shovel again, then Steam Hammer, and the whistle fires them in that order",
    teaches: [],
    setup: fightOf("a3_drovers", DROVE, [c("Shovel", "coal_shovel"), c("Shift", "double_shift"), c("Hammer", "steam_hammer"), c("Brace1", "brace"), c("Brace2", "brace"), ...many("Spare", "brace", 5)]),
    script: [
      { expect: [forecast("{Shovel}@1,{Shift}@2,{Hammer}@3", "Shovel@0:0", "Shift@1:0", "Shovel@0:0x2", "Hammer@2:0")] },
      end("{Shovel}@1,{Shift}@2,{Hammer}@3"),
      {
        expect: [
          events(
            couples("Shovel", 1),
            couples("Shift", 2),
            couples("Hammer", 3),
            // The whistle: what the screen showed.
            ...fires("Shovel", 1, [heat("Shovel", 1, SHOVEL)]),
            ...fires("Shift", 2, fires("Shovel", 1, [heat("Shovel", 1, SHOVEL)])),
            ...fires("Hammer", 3, [], HAMMER),
            // The next turn's pass.
            ...fires("Shovel", 1, [heat("Shovel", 1, SHOVEL)]),
            ...fires("Shift", 2, fires("Shovel", 1, [heat("Shovel", 1, SHOVEL)])),
            ...fires("Hammer", 3, [], HAMMER),
            "run:3",
          ),
          { check: "enemyHp", enemy: "Drovers", is: DROVERS - 2 * HAMMER },
        ],
      },
    ],
  },

  // ---- train.coupled (promise 4) ------------------------------------------------------------------------------------
  {
    id: "coupled-out-of-draw",
    title: "Brace coupled on turn 1 is out of the draw: the deck of ten draws as nine across the reshuffle, and the Brace is still in the deck once the fight is won",
    teaches: [],
    // The Yard Bull's Drag holds the Brace car from turn 2; the example reads only where the Brace is.
    setup: fightOf("a1_gate", { Bull: 1 }, [c("Brace", "brace"), ...many("Head", "headbutt", 9)], {
      shuffles: [["Brace", "Head1", "Head2", "Head3", "Head4", "Head5", "Head6", "Head7", "Head8", "Head9"], ["Head1", "Head2", "Head3", "Head4", "Head5", "Head6", "Head7", "Head8", "Head9"]],
    }),
    script: [
      play("Head1", "Bull"),
      play("Head2", "Bull"),
      end("{Brace}@1"),
      { expect: [{ check: "pile", pile: "exhausted", is: ["Brace"] }, { check: "hand", is: ["Head5", "Head6", "Head7", "Head8", "Head9"] }, { check: "pile", pile: "draw", is: [] }] },
      play("Head5", "Bull"),
      play("Head6", "Bull"),
      play("Head7", "Bull"),
      end(),
      // The reshuffle takes the nine Headbutts; the Brace stays on its flatcar.
      { expect: [{ check: "pile", pile: "exhausted", is: ["Brace"] }, { check: "hand", is: ["Head1", "Head2", "Head3", "Head4", "Head5"] }, { check: "pile", pile: "draw", is: ["Head6", "Head7", "Head8", "Head9"] }] },
      play("Head1", "Bull"),
      play("Head2", "Bull"),
      play("Head3", "Bull"),
      { expect: [{ check: "ended", result: "victory" }, { check: "inDeck", card: "Brace", is: true }] },
    ],
  },
  {
    id: "couple-twice",
    title: `A second Brace coupled beside the first: the deck of ten draws as nine, then as eight across the reshuffle, and each pass gives ${BRACE_CAR} Block, then ${2 * BRACE_CAR}`,
    teaches: [],
    setup: fightOf("a2_town", TOWN, [c("Brace1", "brace"), c("Head1", "headbutt"), c("Head2", "headbutt"), c("Brace2", "brace"), c("Head3", "headbutt"), c("Brace3", "brace"), c("Head4", "headbutt"), c("Brace4", "brace"), c("Head5", "headbutt"), c("Brace5", "brace")], {
      shuffles: [
        ["Brace1", "Head1", "Head2", "Brace2", "Head3", "Brace3", "Head4", "Brace4", "Head5", "Brace5"],
        ["Head1", "Head2", "Brace2", "Head3", "Head4", "Brace4", "Head5", "Brace5"],
      ],
    }),
    script: [
      // The first: nine cards come round.
      end("{Brace1}@1"),
      {
        expect: [
          { check: "block", is: BRACE_CAR },
          { check: "pile", pile: "exhausted", is: ["Brace1"] },
          { check: "hand", is: ["Brace3", "Head4", "Brace4", "Head5", "Brace5"] },
          { check: "pile", pile: "draw", is: [] },
          { check: "pile", pile: "discard", is: ["Head1", "Head2", "Brace2", "Head3"] },
        ],
      },
      // The second, beside it: eight come round, and the reshuffle deals neither.
      end("{Brace3}@2"),
      {
        expect: [
          car(1, "brace"),
          car(2, "brace"),
          { check: "block", is: 2 * BRACE_CAR },
          { check: "pile", pile: "exhausted", is: ["Brace1", "Brace3"] },
          { check: "hand", is: ["Head1", "Head2", "Brace2", "Head3", "Head4"] },
          { check: "pile", pile: "draw", is: ["Brace4", "Head5", "Brace5"] },
          { check: "pile", pile: "discard", is: [] },
        ],
      },
    ],
  },

  // ---- train.run (promise 5) ----------------------------------------------------------------------------------------
  {
    id: "run-order",
    title: `Steam Hammer coupled on flatcar 3, then Coal Shovel on flatcar 1: each pass fires flatcar 1 first, so the Hammer has ${SHOVEL} Heat to spend for ${HAMMER}`,
    teaches: [],
    setup: fightOf("a2_town", TOWN, [c("Hammer", "steam_hammer"), ...many("Spare", "brace", 4), c("Shovel", "coal_shovel"), ...many("Head", "headbutt", 4), ...many("Back", "brace", 5)]),
    script: [
      end("{Hammer}@3"),
      end("{Shovel}@1"),
      {
        expect: [
          events(
            couples("Shovel", 1),
            ...fires("Shovel", 1, [heat("Shovel", 1, SHOVEL)]),
            // The Town builds its second model.
            "build:2",
            // The pass after turn 3's draw: flatcar 1, then flatcar 3, though the Hammer was coupled first.
            ...fires("Shovel", 1, [heat("Shovel", 1, SHOVEL)]),
            ...fires("Hammer", 3, [], HAMMER),
            "run:2",
          ),
          seen("heat", 2 * SHOVEL - HAMMER_SPENDS),
        ],
      },
    ],
  },
  {
    id: "drawn-into-hand",
    title: "Mail Car's car draws in the pass after the turn's draw, so its card is a sixth in this turn's hand",
    teaches: [],
    setup: fightOf("a3_drovers", DROVE, [c("Mail", "mail_car"), ...many("Head", "headbutt", 2), ...many("Brace", "brace", 2), c("Whistle", "headbutt"), ...many("Next", "headbutt", 5), c("Sixth", "brace"), ...many("Spare", "brace", 3)]),
    script: [
      end("{Mail}@1"),
      { expect: [{ check: "hand", is: ["Next1", "Next2", "Next3", "Next4", "Next5", "Sixth"] }, seen("drawnPast", 1)] },
    ],
  },

  // ---- train.again (promise 7) --------------------------------------------------------------------------------------
  {
    id: "double-shift",
    title: `Double Shift fires the car ahead of it again: Coal Shovel makes ${SHOVEL} Heat twice each pass`,
    teaches: [],
    setup: fightOf("a3_drovers", DROVE, [c("Shovel", "coal_shovel"), c("Shift", "double_shift"), ...many("Spare", "brace", 8)]),
    script: [
      end("{Shovel}@1,{Shift}@2"),
      {
        expect: [
          events(
            couples("Shovel", 1),
            couples("Shift", 2),
            ...fires("Shovel", 1, [heat("Shovel", 1, SHOVEL)]),
            ...fires("Shift", 2, fires("Shovel", 1, [heat("Shovel", 1, SHOVEL)])),
            ...fires("Shovel", 1, [heat("Shovel", 1, SHOVEL)]),
            ...fires("Shift", 2, fires("Shovel", 1, [heat("Shovel", 1, SHOVEL)])),
            "run:2",
          ),
          seen("heat", 4 * SHOVEL),
          seen("repeats", 1),
        ],
      },
    ],
  },
  {
    id: "two-shifts",
    title: `Two Double Shifts behind Coal Shovel: the first fires the Shovel again, the second fires the first, which fires the Shovel once more, ${3 * SHOVEL} Heat a pass`,
    teaches: [],
    setup: fightOf("a3_drovers", DROVE, [c("Shovel", "coal_shovel"), c("Shift1", "double_shift"), c("Shift2", "double_shift"), ...many("Spare", "brace", 7)]),
    script: [
      end("{Shovel}@1,{Shift1}@2,{Shift2}@3"),
      {
        expect: [
          events(
            couples("Shovel", 1),
            couples("Shift1", 2),
            couples("Shift2", 3),
            ...fires("Shovel", 1, [heat("Shovel", 1, SHOVEL)]),
            ...fires("Shift1", 2, fires("Shovel", 1, [heat("Shovel", 1, SHOVEL)])),
            ...fires("Shift2", 3, fires("Shift1", 2, fires("Shovel", 1, [heat("Shovel", 1, SHOVEL)]))),
            ...fires("Shovel", 1, [heat("Shovel", 1, SHOVEL)]),
            ...fires("Shift1", 2, fires("Shovel", 1, [heat("Shovel", 1, SHOVEL)])),
            ...fires("Shift2", 3, fires("Shift1", 2, fires("Shovel", 1, [heat("Shovel", 1, SHOVEL)]))),
            "run:3",
          ),
          seen("heat", 6 * SHOVEL),
          seen("repeats", 3),
        ],
      },
    ],
  },
  {
    id: "rod-fires-no-rod",
    title: "A Coupling Rod fires the Coupling Rod beside it, and that Rod swaps and fires the cars either side of it but the first Rod",
    teaches: [],
    // Four flatcars: two Braces coupled on turn 1, two Coupling Rods laid behind them on turn 2. No Rod fires at an end
    // of the train here, so each swaps the car ahead of it with the car behind it.
    setup: fightOf("a2_town", TOWN, [c("BraceA", "brace"), c("BraceB", "brace"), ...many("Head", "headbutt", 3), c("RodA", "coupling_rod"), c("RodB", "coupling_rod"), ...many("Spare", "brace", 3)], { mech: flatcars(4) }),
    script: [
      end("{BraceA}@1,{BraceB}@2"),
      end("{RodA}@3,{RodB}@4"),
      {
        expect: [
          events(
            couples("RodA", 3),
            couples("RodB", 4),
            // The whistle. RodA swaps BraceB and RodB, then fires RodB, now on flatcar 2. RodB swaps BraceA and RodA and
            // fires BraceA, but not RodA. Then RodA fires BraceB, now on flatcar 4. (A fire's end names the flatcar the
            // car stands on then: RodB moved RodA to flatcar 1.)
            ...fires("RodA", 3, [swaps(2, 4), ...fires("RodB", 2, [swaps(1, 3), ...fires("BraceA", 3)]), ...fires("BraceB", 4)], 0, 1),
            // RodB, on flatcar 2, fires as it couples: it swaps RodA and BraceA back and fires both. RodA swaps RodB and
            // BraceB back and fires BraceB, but not RodB, so RodB's fire ends on flatcar 4. The train stands as it was laid.
            ...fires("RodB", 2, [swaps(1, 3), ...fires("BraceA", 1), ...fires("RodA", 3, [swaps(2, 4), ...fires("BraceB", 2)])], 0, 4),
            // The Town builds its second model.
            "build:2",
            // The next pass: each Brace, then RodA, which fires RodB as at the whistle; RodB fires BraceA but not RodA.
            ...fires("BraceA", 1),
            ...fires("BraceB", 2),
            ...fires("RodA", 3, [swaps(2, 4), ...fires("RodB", 2, [swaps(1, 3), ...fires("BraceA", 3)]), ...fires("BraceB", 4)], 0, 1),
            "run:4",
          ),
          car(1, "coupling_rod"),
          car(2, "coupling_rod"),
          car(3, "brace"),
          car(4, "brace"),
        ],
      },
    ],
  },

  // ---- train.highball (promise 9) -----------------------------------------------------------------------------------
  {
    id: "highball-runs-all",
    title: `Under the Yard Bull's Drag 2 neither car runs; a highball for ${TRAIN_TUNING.highball} energy runs both past the Drag and clears it`,
    teaches: [],
    setup: fightOf("a1_gate", { Bull: 1 }, [c("Shovel", "coal_shovel"), c("Hammer", "steam_hammer"), ...many("Spare", "brace", 3), ...many("Head", "headbutt", 2), ...many("Back", "brace", 8)]),
    script: [
      end("{Shovel}@1,{Hammer}@2"),
      // The Bull laid 2 Drag: the pass ran neither car.
      { expect: [seen("drag", 2), seen("flatcars.0.sits", "drag"), seen("flatcars.1.sits", "drag"), { check: "enemyHp", enemy: "Bull", is: BULL - HAMMER }] },
      play("Head1", "Bull"),
      { expect: [can(":hb", true), can("{Head2}@3:hb", false)] },
      end(":hb"),
      {
        expect: [
          seen("drag", 0),
          // The highball's Hammer, then the next pass's.
          { check: "enemyHp", enemy: "Bull", is: BULL - HAMMER - HEADBUTT - 2 * HAMMER },
        ],
      },
    ],
  },

  // ---- train.heat, train.spend (promise 8) --------------------------------------------------------------------------
  {
    id: "heat-stays",
    title: `A played Coal Shovel's ${SHOVEL_PLAYED} Heat stays through two turns and costs nothing to hold; then a played Steam Hammer spends ${HAMMER_SPENDS} of it for ${HAMMER_PLAYED}`,
    teaches: [],
    setup: fightOf("a3_drovers", DROVE, [c("Shovel", "coal_shovel"), ...many("Brace", "brace", 4), ...many("Next", "brace", 5), c("Hammer", "steam_hammer"), ...many("Last", "brace", 4)]),
    script: [
      play("Shovel"),
      { expect: [seen("heat", SHOVEL_PLAYED)] },
      end(),
      { expect: [seen("heat", SHOVEL_PLAYED)] },
      end(),
      { expect: [seen("heat", SHOVEL_PLAYED)] },
      play("Hammer", "Drovers"),
      { expect: [seen("heat", SHOVEL_PLAYED - HAMMER_SPENDS), { check: "enemyHp", enemy: "Drovers", is: DROVERS - HAMMER_PLAYED }] },
    ],
  },
  {
    id: "spend-short",
    title: `Steam Hammer's car with ${BELLOWS} Heat spends none and hits nothing; on the next pass, with ${2 * BELLOWS}, it spends ${HAMMER_SPENDS} for ${HAMMER}`,
    teaches: [],
    setup: fightOf("a3_drovers", DROVE, [c("Bellows", "bellows"), c("Hammer", "steam_hammer"), ...many("Spare", "brace", 8)]),
    script: [
      end("{Bellows}@1,{Hammer}@2"),
      {
        expect: [
          events(
            couples("Bellows", 1),
            couples("Hammer", 2),
            ...fires("Bellows", 1, [heat("Bellows", 1, BELLOWS)]),
            ...fires("Hammer", 2),
            ...fires("Bellows", 1, [heat("Bellows", 1, BELLOWS)]),
            ...fires("Hammer", 2, [], HAMMER),
            "run:2",
          ),
          seen("heat", 2 * BELLOWS - HAMMER_SPENDS),
          { check: "enemyHp", enemy: "Drovers", is: DROVERS - HAMMER },
        ],
      },
    ],
  },

  // ---- train.leaves (promise 13) ------------------------------------------------------------------------------------
  {
    id: "loose-comes-round",
    title: "A Committee Man knocks the Headbutt car loose: its card goes to the discard pile and is drawn again after the reshuffle",
    teaches: [],
    setup: fightOf("a2_committee", { Committee1: 1, Committee2: 2 }, [c("Car", "headbutt"), ...many("Brace", "brace", 4), c("Last", "brace")], {
      shuffles: [
        ["Car", "Brace1", "Brace2", "Brace3", "Brace4", "Last"],
        ["Car", "Brace1", "Brace2", "Brace3", "Brace4"],
      ],
    }),
    script: [
      end("{Car}@1"),
      // The first Committee Man's hit on the front car passed no Block: the car went loose. The next draw took the
      // last card, then the reshuffled discard pile, the Headbutt first.
      { expect: [car(1, null), { check: "hand", is: ["Last", "Car", "Brace1", "Brace2", "Brace3"] }, { check: "pile", pile: "exhausted", is: [] }] },
    ],
  },
  {
    id: "cut-loose",
    title: `Cut Loose takes the rear car, Steam Hammer, off the train to your hand and gives ${CUT_ENERGY} energy`,
    teaches: [],
    setup: fightOf("a3_drovers", DROVE, [c("Shovel", "coal_shovel"), c("Hammer", "steam_hammer"), ...many("Spare", "brace", 3), c("Cut", "cut_loose"), ...many("Head", "headbutt", 4), ...many("Back", "brace", 5)]),
    script: [
      end("{Shovel}@1,{Hammer}@2"),
      play("Cut"),
      {
        expect: [
          events("uncouple:0@1/Hammer"),
          car(1, "coal_shovel"),
          car(2, null),
          { check: "hand", is: ["Head1", "Head2", "Head3", "Head4", "Hammer"] },
          { check: "energy", is: ENERGY + CUT_ENERGY },
        ],
      },
    ],
  },
  {
    id: "switch-fires-all",
    title: `A Committee Man knocks Dead Man's Switch loose from the front, and every other car fires at once: Coal Shovel's Heat, then Steam Hammer's ${HAMMER}, which fells him`,
    teaches: [],
    setup: fightOf("a2_committee", { Committee1: 1, Committee2: 2 }, [c("Switch", "dead_mans_switch"), c("Shovel", "coal_shovel"), c("Hammer", "steam_hammer"), ...many("Spare", "brace", 2), ...many("Back", "brace", 5)]),
    script: [
      end("{Switch}@1,{Shovel}@2,{Hammer}@3"),
      {
        expect: [
          events(
            couples("Switch", 1),
            couples("Shovel", 2),
            couples("Hammer", 3),
            ...fires("Switch", 1),
            ...fires("Shovel", 2, [heat("Shovel", 2, SHOVEL)]),
            ...fires("Hammer", 3, [], HAMMER),
            // The first Committee Man hits the front car past no Block: the Switch goes loose, and the others fire.
            "loose:0@0/Switch",
            ...fires("Shovel", 2, [heat("Shovel", 2, SHOVEL)]),
            ...fires("Hammer", 3, [], HAMMER),
            // He falls, and the second one's hit finds no front car and lands on Daisy. Then the next pass.
            ...fires("Shovel", 2, [heat("Shovel", 2, SHOVEL)]),
            ...fires("Hammer", 3, [], HAMMER),
            "run:2",
          ),
          { check: "enemies", are: ["Committee2"] },
          { check: "hp", is: 80 - STRIKE },
          car(1, null),
          { check: "pile", pile: "exhausted", is: ["Shovel", "Hammer"] },
          { check: "enemyHp", enemy: "Committee2", is: COMMITTEE - HAMMER },
        ],
      },
    ],
  },
  {
    id: "switch-uncoupled",
    title: `Cut Loose uncouples Dead Man's Switch from the rear, and every other car fires at once: Coal Shovel's ${SHOVEL} Heat, then Steam Hammer's ${HAMMER}`,
    teaches: [],
    setup: fightOf("a3_drovers", DROVE, [c("Shovel", "coal_shovel"), c("Hammer", "steam_hammer"), c("Switch", "dead_mans_switch"), ...many("Spare", "brace", 2), c("Cut", "cut_loose"), ...many("Head", "headbutt", 4), ...many("Back", "brace", 5)]),
    script: [
      end("{Shovel}@1,{Hammer}@2,{Switch}@3"),
      { expect: [{ check: "enemyHp", enemy: "Drovers", is: DROVERS - 2 * HAMMER }] },
      play("Cut"),
      {
        expect: [
          events("uncouple:0@2/Switch", ...fires("Shovel", 1, [heat("Shovel", 1, SHOVEL)]), ...fires("Hammer", 2, [], HAMMER)),
          { check: "enemyHp", enemy: "Drovers", is: DROVERS - 3 * HAMMER },
          { check: "energy", is: ENERGY + CUT_ENERGY },
        ],
      },
    ],
  },

  // ---- train.run, train.whistle, train.highball: section 9 ----------------------------------------------------------
  {
    id: "worked-example",
    title: "The Rail Gang, played card for card: Coal Shovel and Steam Hammer coupled on turn 1, Salvage Crew on turn 2, and two highballs fell the Gang on turn 4 with Daisy at 63",
    teaches: [],
    // content/keys.ts `EXAMPLE`: the Rail Gang at 75, Daisy at 80, four flatcars, the starter and the owner's three. The
    // two shuffles are test/example.test.ts's, so each hand is section 9's.
    setup: fightOf("a2_gang", { Gang: 1 }, [...many("Head", "headbutt", 5), ...many("Brace", "brace", 5), c("Shovel", "coal_shovel"), c("Hammer", "steam_hammer"), c("Crew", "salvage_crew")], {
      hp: EXAMPLE.hp,
      mech: flatcars(EXAMPLE.flatcars),
      shuffles: [
        ["Shovel", "Hammer", "Head1", "Brace1", "Brace2", "Crew", "Head2", "Head3", "Head4", "Brace3", "Head5", "Brace4", "Brace5"],
        ["Head1", "Head2", "Brace1", "Brace2", "Head3", "Head4", "Brace3"],
      ],
    }),
    script: [
      { expect: [{ check: "enemyHp", enemy: "Gang", is: EXAMPLE.foeHp }, { check: "hand", is: ["Shovel", "Hammer", "Head1", "Brace1", "Brace2"] }] },
      // Turn 1: a Brace, then the Shovel and the Hammer laid. The whistle: 2 Heat, then 12. The Gang lays 1 Drag and hits 6.
      play("Brace1"),
      end("{Shovel}@1,{Hammer}@2"),
      { expect: [{ check: "enemyHp", enemy: "Gang", is: 63 }, { check: "hp", is: 79 }, seen("heat", 2), car(1, "coal_shovel"), car(2, "steam_hammer")] },
      // Turn 2: the Shovel ran and the Hammer sat out for the Drag. Two Headbutts, and the Crew laid on flatcar 4.
      play("Head2", "Gang"),
      play("Head3", "Gang"),
      end("{Crew}@4"),
      { expect: [{ check: "enemyHp", enemy: "Gang", is: 39 }, { check: "hp", is: 70 }, seen("heat", 2), seen("drag", 1), { check: "pile", pile: "exhausted", is: ["Shovel", "Hammer", "Crew"] }] },
      // Turn 3: a Headbutt, then a highball: the whole train runs past the Drag, the Crew draws, and three Cinders follow.
      play("Head5", "Gang"),
      end(":hb"),
      { expect: [{ check: "enemyHp", enemy: "Gang", is: 9 }, { check: "hp", is: 63 }, seen("heat", 2), seen("drag", 1)] },
      // Turn 4: a Headbutt, then a highball whose Hammer fells the Gang.
      play("Head3", "Gang"),
      end(":hb"),
      { expect: [{ check: "ended", result: "victory" }, { check: "turn", is: 4 }] },
    ],
  },

  // ---- train.berth (promise 21) -------------------------------------------------------------------------------------
  {
    id: "berth-turn-one",
    title: "A Coal Shovel chosen for the Berth on flatcar 2, shuffled to the bottom of the draw pile, starts the fight on top of it, couples free on flatcar 2 after the first draw, and its car runs in the fight's first pass",
    teaches: [],
    setup: fightOf("a3_drovers", DROVE, [c("Shovel", "coal_shovel"), ...many("Brace", "brace", 5), ...many("Head", "headbutt", 4)], {
      relics: [fitting("berth_2")],
      // The deck's uids are its order from 1: the Shovel is card 1.
      mech: { [TRAIN]: { flatcars: START, backCar: "home", berths: { berth_2: 1 } } satisfies TrainRun as unknown as Json },
      shuffles: [["Brace1", "Brace2", "Brace3", "Brace4", "Brace5", "Head1", "Head2", "Head3", "Head4", "Shovel"]],
    }),
    script: [
      {
        expect: [
          car(2, "coal_shovel"),
          car(1, null),
          seen("heat", SHOVEL),
          { check: "energy", is: ENERGY },
          { check: "hand", is: ["Brace1", "Brace2", "Brace3", "Brace4"] },
          { check: "pile", pile: "exhausted", is: ["Shovel"] },
        ],
      },
    ],
  },
];
