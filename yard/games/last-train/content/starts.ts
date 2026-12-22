// Fights the game opens by themselves, each a whole start: the run as it stands, its deck, the carriages coupled before
// the first turn, and the fight. A link opens one (the page), and the text game by `--start <id>`; `startState` makes its
// state with no client. The Slag Run is the one there is: the nine new cards, four of them coupled, against a fight that
// sets carriages alight.
//
// The run is a real one: Act 2's chart is made for its seed and the fight stands on its first stop, so it is started as
// any fight is (core `startDay`) and a run that wins it goes on up the line. The coupled carriages are on the train before
// its turn 1 begins, so the train's own rules do the rest: the foes' moves name them, and the first pass runs them.

import type { CardUid, Difficulty, EncSim, Game, GameState, Json, Mechanic } from "../../../packages/core/src/index.ts";
import { SCHEMA, contentHash, createLog, deckCards, initialRun, makeMap, seed, startDay, toExhausted } from "../../../packages/core/src/index.ts";
import type { TrainRun, TrainState } from "../mechanics/types.ts";
import { TRAIN, at } from "../mechanics/types.ts";
import type { CardKey, FightKey } from "./keys.ts";
import { FIGHTS, card, fight } from "./keys.ts";

/** A fight opened by itself. `coupled` stands on the train from the front, `hand` is the first hand, `rest` the draw pile, shuffled. */
export type Start = {
  readonly fight: FightKey;
  readonly flatcars: number;
  readonly coupled: readonly CardKey[];
  readonly hand: readonly CardKey[];
  readonly rest: readonly CardKey[];
};

export type StartId = "slag";

/**
 * The Slag Run's train and deck, chosen so the first turns show what is new.
 * - Coupled, from the front: Cowhand, whose cows grow its hits and climb back to Buckshot when it burns up; Buckshot, the
 *   gun each cow counts three times on; Powder Car, which blows up when it goes; Kerosene, which sets the Powder Car
 *   alight on the first pass. One Ladle burns the front carriage and the other the one that hit hardest, so on turn 1
 *   they name two carriages, Cowhand and Buckshot.
 * - The sight has two foes to choose between, and every carriage but the Powder Car's blast hits the one in it.
 * - Two empty carriages, and a first hand with something to lay, something to play and the energy to pull the lever
 *   instead. The other new cards come by turn 3; the Coal Shovels and Bellows make the 12 Heat Well Done asks for.
 */
export const STARTS: Readonly<Record<StartId, Start>> = {
  slag: {
    fight: "a2_slag",
    flatcars: 6,
    coupled: ["cowhand", "buckshot", "powder_car", "kerosene"],
    hand: ["trip_hammer", "cowhand", "kitchen_car", "coal_shovel", "brace"],
    rest: ["well_done", "ash_blanket", "cow_tipping", "coal_shovel", "bellows", "mail_car", "headbutt", "headbutt", "brace", "brace"],
  },
};

/** The start's deck, the coupled cards first, then the first hand: `initialRun` numbers its cards in this order. */
export const deckOf = (s: Start): readonly CardKey[] => [...s.coupled, ...s.hand, ...s.rest];

/** The game with the start's carriages coupled and its first hand on top of the draw pile as turn 1 begins, before the train's own rules read the turn. */
function standing(game: Game, start: Start): Game {
  const train: Mechanic = game.rules.mechanics.defining;
  let stood = false;
  const stand = (es: EncSim, s: TrainState): void => {
    const uids = deckCards(es.run).map((c) => c.uid);
    const coupled = uids.slice(0, start.coupled.length);
    const hand = uids.slice(start.coupled.length, start.coupled.length + start.hand.length);
    coupled.forEach((uid: CardUid, i) => {
      toExhausted(es, uid);
      s.cars[at(i + 1)] = uid;
    });
    es.enc.piles.unseen = [...hand, ...es.enc.piles.unseen.filter((uid) => !hand.includes(uid))];
  };
  const turnStart = (es: EncSim, s: Json): void => {
    if (!stood) stand(es, s as unknown as TrainState);
    stood = true;
    train.hooks.turnStart?.(es, s);
  };
  return { ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, defining: { ...train, hooks: { ...train.hooks, turnStart } } } } };
}

/** Each start as the text game opens it (`--start <id>`): its state on a seed and a difficulty. */
export const starts: Readonly<Record<StartId, (game: Game, runSeed: number, difficulty: Difficulty) => GameState>> = { slag: (game, runSeed, difficulty) => startState(game, "slag", runSeed, difficulty) };

/** The start's state on turn 1, its first pass done, on a seed and a difficulty: as `newRun` gives a run's. */
export function startState(game: Game, id: StartId, runSeed: number, difficulty: Difficulty = "regular"): GameState {
  const start = STARTS[id];
  const { act } = FIGHTS[start.fight];
  const deck = deckOf(start).map((key) => ({ card: card(key), upgraded: false }));
  const run = initialRun(game, { seed: seed(runSeed), difficulty, deck: difficulty === "hard" ? [...deck, { card: game.content.hardJunk, upgraded: false }] : deck });
  run.act = act;
  run.mech = { ...run.mech, [TRAIN]: { flatcars: start.flatcars, backCar: "home", berths: {} } satisfies TrainRun as unknown as Json };
  const map = makeMap(game, run);
  run.map = { ...map, stops: map.stops.map((s) => (s.row === 0 ? { ...s, case: fight(start.fight) } : s)) };
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(game.content), run, screen: { screen: "board" } };
  startDay({ game: standing(game, start), state, log: createLog(false) });
  return state;
}
