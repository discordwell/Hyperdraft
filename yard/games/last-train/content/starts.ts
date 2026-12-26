// Fights the game opens by themselves, each a whole start: the run as it stands, its deck, the carriages coupled before
// the first turn, and the fight. A link opens one (the page), and the text game by `--start <id>`; `startState` makes its
// state with no client. There are six: the Slag Run, nine cards, four of them coupled, against a fight that sets
// carriages alight; Milk It, Moove Over and Go Down Swinging, against a fight that goes for carriages; Twice Cooked, All
// Change! and Carry On, against the one that sets carriages alight again; You're Hired, Déjà Moo and Look, No Hooves,
// against two that hit in turn; Dead Ringers and Cowpower, against one that hits and drags; and the tutorial, a run's own
// first fight with the lesson on it (client/lesson.ts).
//
// The run is a real one: Act 2's chart is made for its seed and the fight stands on its first stop, so it is started as
// any fight is (core `startDay`) and a run that wins it goes on up the line. The coupled carriages are on the train before
// its turn 1 begins, so the train's own rules do the rest: the foes' moves name them, and the first pass runs them.
//
// A start is made in two steps, so a page can show the second as it happens: the run waiting at the fight (`startRun`),
// then the fight opened, with the log of its first pass (`openFight`).

import type { Difficulty, EncSim, EventBlock, Game, GameState, Json, Mechanic } from "../../../packages/core/src/index.ts";
import { SCHEMA, contentHash, createLog, deckCards, initialRun, makeMap, seed, startDay, step, toExhausted } from "../../../packages/core/src/index.ts";
import { ctxOf } from "../mechanics/train/port.ts";
import { climb } from "../mechanics/train/run.ts";
import { TRAIN_ACTS } from "../mechanics/train/runstate.ts";
import type { TrainRun, TrainState } from "../mechanics/types.ts";
import { TRAIN, at } from "../mechanics/types.ts";
import type { CardKey, FightKey } from "./keys.ts";
import { FIGHTS, card, fight } from "./keys.ts";

/**
 * A fight opened by itself. `coupled` stands on the train from the front, with `cows` aboard by carriage; null leaves a
 * carriage empty for what couples by itself. `hand` is the first hand, after what Carry On brings, and `rest` the draw pile, shuffled.
 */
export type Start = {
  readonly fight: FightKey;
  readonly flatcars: number;
  readonly coupled: readonly (CardKey | null)[];
  readonly cows?: Readonly<Record<number, number>>;
  readonly hand: readonly CardKey[];
  readonly rest: readonly CardKey[];
};

export type StartId = "slag" | "milk" | "cook" | "hired" | "ringers" | "tutorial";

/**
 * The Slag Run's train and deck, chosen so the first turns show what is new.
 * - Coupled, from the front: Cowhand, whose cows grow its hits and climb back to Buckshot when it burns up; Buckshot, the
 *   gun each cow counts three times on, with one aboard; Powder Car, which blows up when it goes; Kerosene, which sets the Powder Car
 *   alight on the first pass. One Ladle burns the front carriage and the other the one that hits hardest, so on turn 1
 *   they name two carriages, Cowhand and Buckshot.
 * - The sight has two foes to choose between, and every carriage but the Powder Car's blast hits the one in it.
 * - Two empty carriages, and a first hand with something to lay, something to play and the energy to pull the lever
 *   instead: the starter's two plain cards among it, for a hand that never held a card of the game. The other new cards
 *   come by turn 3; the Coal Shovels and Bellows make the 8 Heat Well Done asks for.
 * - On Regular a hand that plays and lays at random wins in 3 to 5 turns with 58 of 80 health left, and the first Wide
 *   open, pulled on turn 3, ends the fight for one in two (40 seeds, 2026-12-22): it ends the fight while the lever is new.
 * Milk It's shows its three cards on the first turn. The two of the Committee go for the front carriage and the third by
 * turns, so with Go Down Swinging coupled one carriage always shows what it does as it is destroyed: Buffalo Wings hits
 * every foe, the Bull Bar gives Block and hits. The Powder Car stands last, for the Go Down Swinging in the hand: its Play
 * line twice and its own blast. Milk It has Buckshot to go before, two empty carriages, and Moove Over changes who is hit.
 * Twice Cooked's has a carriage of each of its cards' uses: the Ladles set the front carriage alight and the one that hit
 * hardest, and Twice Cooked stands behind them, so both are back a turn later, upgraded and for nothing. A Headbutt stands
 * last, and goes with the carriage ahead of it for the Twice Cooked in the hand. Dead Man's Switch, in front, goes first
 * when All Change! takes the train off, and sends the rest once more. Carry On is in the draw pile, and Cowhand on top of
 * it, so the fight starts with the two coupled by Carry On's own rule, on the carriages left for them.
 * You're Hired's stands its foe ready: the train leaves the Bailiff 12 health on Regular, about to hit for 11, so the card
 * fells him and he rides along. The Déjà Moo coupled does it again as the next turn starts, or whatever was played last, and
 * the other in the hand holds the Repossessor to a move. Three empty carriages: one for the man hired, one for each card more.
 * Dead Ringers' has a turn's energy for all it shows. The back carriage is Buckshot, so played it hits six times more by two
 * new Cinders; the other in the hand goes on the last place, and from the next pass on both Cinders are Buckshots too. A
 * Coal Shovel with two cows leads, Cowpower behind it, so its Heat is five from the first pass and feeds the Steam Hammer;
 * the Cowpower in the hand puts two more aboard and sets it off. The Gang's Drag holds the last carriage until the lever.
 * The tutorial is the fight a player's first run opens on, with the deck and the four empty carriages he has there and one
 * of Buck's cards: a hammer that hits by itself every turn once it is laid, so the first thing taught is seen to work. It
 * is in the first hand, with cards to play at a foe and one to keep him whole.
 */
export const STARTS: Readonly<Record<StartId, Start>> = {
  slag: {
    fight: "a2_slag",
    flatcars: 6,
    coupled: ["cowhand", "buckshot", "powder_car", "kerosene"],
    // Without it the Cowhand's next hit and the Buckshot's three come to the same, and both Ladles go for the front.
    cows: { 2: 1 },
    hand: ["headbutt", "brace", "cowhand", "trip_hammer", "coal_shovel"],
    rest: ["kitchen_car", "well_done", "ash_blanket", "cow_tipping", "coal_shovel", "bellows", "mail_car", "headbutt", "brace", "brace"],
  },
  milk: {
    fight: "a2_committee",
    flatcars: 6,
    coupled: ["buffalo_wings", "go_down_swinging", "bull_bar", "powder_car"],
    hand: ["milk_it", "moove_over", "go_down_swinging", "buckshot", "headbutt"],
    rest: ["milk_it", "moove_over", "cowhand", "straw_cow", "cowcatcher", "rivet_gun", "trip_hammer", "headbutt", "headbutt", "brace", "brace", "brace"],
  },
  cook: {
    fight: "a2_slag",
    flatcars: 7,
    coupled: ["dead_mans_switch", "buckshot", "twice_cooked", null, null, "headbutt"],
    hand: ["cowhand", "all_change", "twice_cooked", "trip_hammer", "headbutt", "brace"],
    rest: ["carry_on", "all_change", "cowcatcher", "kerosene", "mail_car", "coal_shovel", "headbutt", "brace", "brace", "brace"],
  },
  hired: {
    fight: "a2_repo",
    flatcars: 7,
    coupled: ["deja_moo", "buffalo_gun", "buffalo_gun", "slag_shot"],
    hand: ["youre_hired", "deja_moo", "look_no_hooves", "headbutt", "brace"],
    rest: ["youre_hired", "look_no_hooves", "cowhand", "slag_shot", "mail_car", "cowcatcher", "headbutt", "headbutt", "brace", "brace"],
  },
  ringers: {
    fight: "a2_gang",
    flatcars: 7,
    coupled: ["coal_shovel", "cowpower", "steam_hammer", "buckshot"],
    cows: { 1: 2 },
    hand: ["dead_ringers", "dead_ringers", "cowpower", "headbutt", "brace"],
    rest: ["dead_ringers", "cowpower", "cattle_car", "mail_car", "slag_shot", "cowhand", "headbutt", "headbutt", "brace", "brace"],
  },
  tutorial: {
    fight: "a1_heelers",
    // And the one Buck couples on before the fight.
    flatcars: 3,
    coupled: [],
    hand: ["trip_hammer", "headbutt", "headbutt", "brace", "headbutt"],
    rest: ["headbutt", "headbutt", "brace", "brace", "brace", "brace"],
  },
};

/** The start's deck, the coupled cards first, then the first hand: `initialRun` numbers its cards in this order. */
export const deckOf = (s: Start): readonly CardKey[] => [...s.coupled.flatMap((k) => k ?? []), ...s.hand, ...s.rest];

/** The game with the start's carriages coupled and its first hand on top of the draw pile as turn 1 begins, before the train's own rules read the turn. */
function standing(game: Game, start: Start): Game {
  const train: Mechanic = game.rules.mechanics.defining;
  let stood = false;
  const stand = (es: EncSim, s: TrainState): void => {
    const uids = deckCards(es.run).map((c) => c.uid);
    const on = start.coupled.flatMap((k, i) => (k === null ? [] : [i]));
    const hand = uids.slice(on.length, on.length + start.hand.length);
    const ctx = ctxOf(es, s), { port } = ctx;
    on.forEach((i, n) => {
      const uid = uids[n]!;
      toExhausted(es, uid);
      s.cars[at(i + 1)] = uid;
      port.emit("couple", 0, { card: uid, flatcar: i + 1 });
      climb(ctx, i + 1, start.cows?.[i + 1] ?? 0);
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
export const starts: Readonly<Record<StartId, (game: Game, runSeed: number, difficulty: Difficulty) => GameState>> = { slag: (game, runSeed, difficulty) => startState(game, "slag", runSeed, difficulty), milk: (game, runSeed, difficulty) => startState(game, "milk", runSeed, difficulty), cook: (game, runSeed, difficulty) => startState(game, "cook", runSeed, difficulty), hired: (game, runSeed, difficulty) => startState(game, "hired", runSeed, difficulty), ringers: (game, runSeed, difficulty) => startState(game, "ringers", runSeed, difficulty), tutorial: (game, runSeed, difficulty) => startState(game, "tutorial", runSeed, difficulty) };

/** The start's run as it comes to its fight, on a seed and a difficulty: its deck, its train and its act's map, with nothing met yet. */
export function startRun(game: Game, id: StartId, runSeed: number, difficulty: Difficulty = "regular"): GameState {
  const start = STARTS[id];
  const { act } = FIGHTS[start.fight];
  const deck = deckOf(start).map((key) => ({ card: card(key), upgraded: false }));
  // Its own cards on both difficulties: Hard's Ear Tag is a run's to carry.
  const run = initialRun(game, { seed: seed(runSeed), difficulty, deck });
  run.act = act;
  run.mech = { ...run.mech, [TRAIN]: { flatcars: start.flatcars, backCar: "home", berths: {}, byFive: true } satisfies TrainRun as unknown as Json };
  const map = makeMap(game, run);
  run.map = { ...map, stops: map.stops.map((s) => (s.row === 0 ? { ...s, case: fight(start.fight) } : s)) };
  return { schema: SCHEMA, contentHash: contentHash(game.content), run, screen: { screen: "board" } };
}

/** The fight that run comes to, opened: the state on turn 1, its first pass done, and the log that tells how (as core `step` gives an action's). */
export function openFight(game: Game, id: StartId, at: GameState): { readonly state: GameState; readonly events: readonly EventBlock[] } {
  const state = structuredClone(at);
  const log = createLog(true);
  const opens = standing(game, STARTS[id]);
  startDay({ game: opens, state, log });
  const events = log.take();
  if (state.screen.screen !== "board") return { state, events };
  // Act 1 begins at Buck's switch: he couples a carriage on and holds out his cards. The start's hand has its card of his already.
  const r = step(opens, state, { t: "mech", id: TRAIN, payload: `${TRAIN_ACTS.buck}:pass` });
  if (!r.ok) throw new Error(`the start ${id} does not come to its fight: ${JSON.stringify(r.rejected)}`);
  return { state: r.state, events: [...events, ...r.events] };
}

/** The start's state on turn 1, its first pass done: as `newRun` gives a run's. */
export const startState = (game: Game, id: StartId, runSeed: number, difficulty: Difficulty = "regular"): GameState => openFight(game, id, startRun(game, id, runSeed, difficulty)).state;
