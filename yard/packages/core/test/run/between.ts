// A test game for the acts and settings between fights that core gives a module (asks T3-settings, T3-button-screens,
// T3-ways; LN2066): the map's fixture pack (games/stub-map) whose defining module keeps basic cards by a setting. Shared
// by core's tests and the text game's (packages/protocol/test).

import type { Action, ActionCardDef, CardId, Game, GameState, HubActs, Json, Mechanic, Settings } from "../../src/index.ts";
import { cardId, createCard, deckCards, eventAt, gainGold, gainPlace, legalAction, legalActions, newRun, rollFenceStock, seed, step } from "../../src/index.ts";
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
export const ID = game.rules.mechanics.defining.id;
export const ADD = `setting:${ID}:add`;
export const REMOVE = `setting:${ID}:remove:1`;

/** The map's kind of event stop: a prize stop that pays nothing (core run/map.ts eventAt). */
export const EVENT = "unknown";

/** The game with an event stop on its map, drawn often. */
export function withEvent(g: Game): Game {
  const map = g.content.map!;
  return { ...g, content: { ...g.content, map: { ...map, kinds: { ...map.kinds, [EVENT]: { does: { does: "prize" }, word: "Unknown", weight: 8 } } } } };
}

const decided = (r: Json | null): string[] => ((r as { decided?: string[] } | null)?.decided ?? []);

/** An event stop's ways, two forced acts while the player stands on one not yet decided: a purse of 10 gold, or none. */
export const ways: HubActs = {
  menu: (g, run, r) => {
    const e = eventAt(g, run);
    if (e === null || decided(r).includes(e.stop.id)) return [];
    return [
      { payload: "purse", name: "Take the purse", price: "free", forced: true },
      { payload: "walk", name: "Walk on", price: "free", forced: true },
    ];
  },
  apply: (sim, r, payload) => {
    const e = eventAt(sim.game, sim.state.run);
    if (e === null) throw new Error("no event here");
    if (payload === "purse") gainGold(sim, 10);
    return { decided: [...decided(r), e.stop.id] };
  },
};

/**
 * Walks a run until `at` holds, or null: a fight by its first legal action, and between fights a travel `prefer` picks
 * where one does, else the first legal action.
 */
export function walk(n: number, at: (s: GameState) => boolean, g: Game = game, prefer: (a: Action, s: GameState) => boolean = () => false): GameState | null {
  let s = newRun(g, { seed: seed(n), difficulty: "regular" });
  for (let i = 0; i < 3000 && s.screen.screen !== "over"; i++) {
    if (at(s)) return s;
    const legal = legalActions(g, s);
    const r = step(g, s, (legal.find((l) => prefer(l.action, s)) ?? legal[0]!).action, { events: false });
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

/** Takes an action by its key, as a replay or a typed command does. */
export function set(s: GameState, key: string, g: Game = game): GameState {
  const l = legalAction(g, s, key);
  if (l === null) throw new Error(`${key} is not taken here`);
  const r = step(g, s, l.action, { events: true });
  if (!r.ok) throw new Error(`${key} refused`);
  return r.state;
}
