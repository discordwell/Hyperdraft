// A run between fights, for the tests of what lasts from one fight to the next: a reward page or the shop opened where the
// test wants it, and an action taken by its key with its events held to the state they come to.

import type { CardId, CardUid, Game, GameState, RewardChoice } from "../../../../packages/core/src/index.ts";
import { cardId, cloneState, deckCards, foldEvents, legalAction, newRun, projectView, rollFenceStock, seed, statusTableOf, step } from "../../../../packages/core/src/index.ts";
import { idOf } from "../../mechanics/fall/data.ts";
import { fallRunOf } from "../../mechanics/state.ts";
import type { FallRun } from "../../mechanics/types.ts";

export const fresh = (g: Game, n = 1): GameState => newRun(g, { seed: seed(n), difficulty: "regular" });
export const runOf = (s: GameState): FallRun => fallRunOf(s.run);
export const id = (key: string): CardId => cardId(idOf(key));

/** A copy of the state with a card reward open that offers these cards by key, and one more page after it for each list beyond the first. */
export function offered(s: GameState, ...pages: readonly (readonly string[])[]): GameState {
  const queue = pages.map((keys): RewardChoice => ({ choice: "card", options: keys.map((k) => ({ card: id(k), tier: 0 })) }));
  return { ...cloneState(s), screen: { screen: "reward", queue, later: [], followUps: [], bossClosed: false } };
}

/** A copy of the state at the shop, with this much catch. */
export function shopping(g: Game, s: GameState, gold: number): GameState {
  const c = cloneState(s);
  c.run.gold = gold;
  return { ...c, screen: { screen: "fence", stock: rollFenceStock(g, c.run) } };
}

/** Takes the action by its key and returns the state after it; throws when it is refused, or when the step's events do not add up to the new state: the screen keeps a view it folds them into (core view.ts), so an act that changes the deck and says nothing leaves it on the old deck. */
export function take(g: Game, s: GameState, key: string): GameState {
  const l = legalAction(g, s, key);
  if (l === null) throw new Error(`${key} is not taken here`);
  const r = step(g, s, l.action);
  if (!r.ok) throw new Error(`${key} was refused: ${r.rejected.reason}`);
  const folded = JSON.stringify(foldEvents(projectView(s), r.events, statusTableOf(g)));
  if (folded !== JSON.stringify(projectView(r.state))) throw new Error(`${key}: the step's events do not add up to the new state`);
  return r.state;
}
/** Takes these cards one after another, each from a page of its own that offers it alone. */
export const taking = (g: Game, s: GameState, keys: readonly string[]): GameState =>
  keys.reduce((at, k) => ({ ...take(g, offered(at, [k], [k]), `takeCard:${id(k)}`), screen: { screen: "board" } }) as GameState, s);

export const uidOf = (s: GameState, key: string): CardUid => {
  const c = deckCards(s.run).find((x) => x.card === id(key));
  if (c === undefined) throw new Error(`no ${key} in the deck`);
  return c.uid;
};
