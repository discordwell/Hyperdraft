// A test game for the acts and settings between fights that core gives a module (asks T3-settings, T3-button-screens,
// T3-ways; LN2066): the map's fixture pack (games/stub-map) whose defining module keeps basic cards by a setting. Shared
// by core's tests and the text game's (packages/protocol/test).

import type { ActionCardDef, CardId, Game, GameState, Mechanic, Settings } from "../../src/index.ts";
import { cardId, createCard, deckCards, gainPlace, legalAction, legalActions, newRun, seed, step } from "../../src/index.ts";
import { game as stubMap } from "../../../../games/stub-map/content/index.ts";

export { stubMap };

export const BASIC: CardId = cardId("scaffold_basic");
const strike = Object.values(stubMap.content.cards).find((c): c is ActionCardDef => c.type === "attack" && c.rarity === "starter")!;
const basicDef: ActionCardDef = { ...strike, id: BASIC, name: "Scaffold Basic", basic: true };

export const held = (s: Pick<GameState, "run">): number => deckCards(s.run).filter((c) => c.card === BASIC).length;

/** Add a basic, and take one out while the deck holds one: on the board and every reward screen, never elsewhere. */
export const basics: Settings = {
  menu: (_game, run, _r, at) => {
    if (at.screen !== "board" && at.screen !== "reward") return [];
    const n = held({ run });
    return [{ payload: "add", name: "Add a Scaffold Basic", now: `${n} held` }, ...(n > 0 ? [{ payload: "remove:1", name: "Take out a Scaffold Basic" }] : [])];
  },
  apply: (sim, r, payload) => {
    const run = sim.state.run;
    if (payload === "add") createCard(run, BASIC, 0, "run", gainPlace(sim.state, run.nextCardUid));
    else {
      const one = deckCards(run).find((c) => c.card === BASIC);
      if (one === undefined) throw new Error("no basic to take out");
      delete run.deck[one.uid];
    }
    return r;
  },
};

export function withSettings(game: Game, settings: Settings): Game {
  const m = game.rules.mechanics;
  const defining: Mechanic = { ...m.defining, settings };
  return { ...game, rules: { ...game.rules, mechanics: { ...m, defining } }, content: { ...game.content, cards: { ...game.content.cards, [BASIC]: basicDef } } };
}

export const game = withSettings(stubMap, basics);
export const ID = game.rules.mechanics.defining.id;
export const ADD = `setting:${ID}:add`;
export const REMOVE = `setting:${ID}:remove:1`;

/** Walks a run by its first legal action until `at` holds, or null. */
export function walk(n: number, at: (s: GameState) => boolean, g: Game = game): GameState | null {
  let s = newRun(g, { seed: seed(n), difficulty: "regular" });
  for (let i = 0; i < 3000 && s.screen.screen !== "over"; i++) {
    if (at(s)) return s;
    const r = step(g, s, legalActions(g, s)[0]!.action, { events: false });
    if (!r.ok) throw new Error("refused");
    s = r.state;
  }
  return null;
}

/** Takes a setting by its key, as a replay or a typed command does. */
export function set(s: GameState, key: string): GameState {
  const l = legalAction(game, s, key);
  if (l === null) throw new Error(`${key} is not taken here`);
  const r = step(game, s, l.action, { events: true });
  if (!r.ok) throw new Error(`${key} refused`);
  return r.state;
}
