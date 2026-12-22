// A run between fights, for the tests of what lasts from one fight to the next: the pack with cards that can stay at home
// or without, a reward page or the shop opened where the test wants it, and an action taken by its key with its events
// held to the state they come to.

import type { CardId, CardUid, Game, GameState, RewardChoice } from "../../../../packages/core/src/index.ts";
import { cardId, cloneState, deckCards, newRun, rollFenceStock, seed } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { BASIC } from "../../content/keys.ts";
import { idOf } from "../../mechanics/fall/data.ts";
import { fallTuning } from "../../mechanics/fall/tuning.ts";
import { fallRunOf } from "../../mechanics/state.ts";
import type { Colour, FallRun, FallTuning, PelagicTuning } from "../../mechanics/types.ts";
import { COLOURS, FALL } from "../../mechanics/types.ts";
import { takeAddingUp } from "./fold.ts";

/** The pack with some of the fall's tuning changed. */
export function tuned(change: Partial<FallTuning>, g: Game = game): Game {
  const t = g.content.tuning as PelagicTuning;
  const tuning: PelagicTuning = { ...t, mech: { ...t.mech, [FALL]: { ...fallTuning(g), ...change } } };
  return { ...g, content: { ...g.content, tuning } };
}

/** The pack with the collection on or off, whichever way its own switch stands, and what goes with it: the pass pays and the shop takes no card out. */
export function collecting(on: boolean): Game {
  const g = tuned({ collection: on });
  const { passPays: _pay, ...eco } = g.content.economy;
  const { removal: _none, ...fence } = eco.fence;
  const pass = fallTuning(g).pass;
  const economy = on ? { ...eco, fence: { ...fence, removal: "none" as const }, passPays: { health: pass.heal, gold: pass.catch } } : { ...eco, fence };
  return { ...g, content: { ...g.content, economy } };
}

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

export const take = takeAddingUp;
/** Takes these cards one after another, each from a page of its own that offers it alone. */
export const taking = (g: Game, s: GameState, keys: readonly string[]): GameState =>
  keys.reduce((at, k) => ({ ...take(g, offered(at, [k], [k]), `takeCard:${id(k)}`), screen: { screen: "board" } }) as GameState, s);

/** Her plain sources by colour. */
export function plain(s: GameState): Record<Colour, number> {
  const n = { glow: 0, drift: 0, heat: 0 };
  for (const c of COLOURS) n[c] = deckCards(s.run).filter((x) => x.card === id(BASIC[c])).length;
  return n;
}
export const uidOf = (s: GameState, key: string): CardUid => {
  const c = deckCards(s.run).find((x) => x.card === id(key));
  if (c === undefined) throw new Error(`no ${key} in the deck`);
  return c.uid;
};
/** The followers and tricks that go into the next fight, by id. */
export const down = (g: Game, s: GameState): string[] =>
  deckCards(s.run)
    .filter((c) => !runOf(s).home.includes(c.uid) && !Object.values(BASIC).some((b) => id(b) === c.card) && g.content.cards[c.card]?.type !== "junk")
    .map((c) => c.card as string);
