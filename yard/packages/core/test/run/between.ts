// A test game for the acts and settings between fights that core gives a module (asks T3-settings, T3-button-screens,
// T3-ways; LN2066): the map's fixture pack (games/stub-map) whose defining module keeps basic cards by a setting. The text
// game's test plays it (packages/protocol/test/between-text.test.ts).

import type { ActionCardDef, CardId, Game, GameState, HubActs, Mechanic, Settings } from "../../src/index.ts";
import { cardId, createCard, deckCards, gainPlace, legalActions, newRun, rollFenceStock, seed, step } from "../../src/index.ts";
import { game as stubMap } from "../../../../games/stub-map/content/index.ts";

export { stubMap };

export const BASIC: CardId = cardId("scaffold_basic");
const strike = Object.values(stubMap.content.cards).find((c): c is ActionCardDef => c.type === "attack" && c.rarity === "starter")!;
const basicDef: ActionCardDef = { ...strike, id: BASIC, name: "Scaffold Basic", basic: true };

export const held = (s: Pick<GameState, "run">): number => deckCards(s.run).filter((c) => c.card === BASIC).length;

/** Add a basic, and take one out while the deck holds one: on every screen between fights it is asked on. */
export const basics: Settings = {
  menu: (_game, run) => {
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

/** Sets the deck's basics to two, a button as pelagic's (its 11.2): listed while the deck holds another count. */
export const button: HubActs = {
  menu: (_game, run) => (held({ run }) === 2 ? [] : [{ payload: "balance", name: "Balance the basics", price: "free" }]),
  apply: (sim, r) => {
    const run = sim.state.run;
    while (held(sim.state) < 2) createCard(run, BASIC, 0, "run", gainPlace(sim.state, run.nextCardUid));
    while (held(sim.state) > 2) delete run.deck[deckCards(run).find((c) => c.card === BASIC)!.uid];
    return r;
  },
};

export function withSettings(game: Game, settings: Settings, hub?: HubActs): Game {
  const m = game.rules.mechanics;
  const defining: Mechanic = { ...m.defining, settings, ...(hub === undefined ? {} : { hub }) };
  return { ...game, rules: { ...game.rules, mechanics: { ...m, defining } }, content: { ...game.content, cards: { ...game.content.cards, [BASIC]: basicDef } } };
}

export const game = withSettings(stubMap, basics);
export const ADD = `setting:${game.rules.mechanics.defining.id}:add`;

/** The first state of a run, its first legal action taken again and again, where `at` holds; null where it never does. */
export function walk(n: number, at: (s: GameState) => boolean): GameState | null {
  for (let s = newRun(game, { seed: seed(n), difficulty: "regular" }), i = 0; i < 3000 && s.screen.screen !== "over"; i++) {
    if (at(s)) return s;
    const r = step(game, s, legalActions(game, s)[0]!.action, { events: false });
    if (!r.ok) throw new Error("refused");
    s = r.state;
  }
  return null;
}

/** The Fence opened on a run's board, as a shop stop opens it, with `gold` to spend. */
export function atFence(g: Game, board: GameState, gold: number): GameState {
  const run = { ...board.run, gold };
  return { ...board, run, screen: { screen: "fence", stock: rollFenceStock(g, run) } };
}
