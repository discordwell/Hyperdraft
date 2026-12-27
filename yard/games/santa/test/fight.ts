// A fight as a player has it, for the tests of this game: cards are played by their names, by the ways the game itself lists.

import type { Action, GameState } from "../../../packages/core/src/index.ts";
import { caseId, createLog, newRun, observe, relicId, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { nightOf } from "../content/limit.ts";

export { game };

/** A fight as he comes in, with health enough to stand there for as long as one likes. */
export function into(room: string, deck?: readonly string[], relics: readonly string[] = [], difficulty: "regular" | "hard" = "regular", gave: readonly string[] = []): GameState {
  const state = newRun(game, { seed: seed(7), difficulty, hp: 4000, relics: relics.map(relicId), ...(deck === undefined ? {} : { deck: deck.map((card) => ({ card, upgraded: false })) }) } as never);
  Object.assign(nightOf(state.run)!, { gave });
  startEncounter({ game, state, log: createLog(false) }, { caseId: caseId(room), soured: false, street: null });
  return state;
}
export function after(state: GameState, ...actions: readonly Action[]): GameState {
  return actions.reduce((s, a) => { const r = step(game, s, a); if (!r.ok) throw new Error(`refused ${JSON.stringify(a)}`); return r.state; }, state);
}
export const END: Action = { t: "endTurn", payload: "" } as Action, OPEN: Action = { t: "mech", id: "limit", payload: "open" } as Action;
export const enc = (s: GameState) => { if (s.screen.screen !== "encounter") throw new Error("the fight is over"); return s.screen.enc; };
export const left = (s: GameState): number => enc(s).player.energy;
export const hand = (s: GameState): readonly number[] => enc(s).piles.hand.map((h) => h.uid);
export const held = (s: GameState, card: string): number | undefined => hand(s).find((u) => s.run.deck[u as never]!.card === card);
/** Plays the first card of this kind in the hand; one that is not there is the test's own fault. */
export const play = (s: GameState, card: string, how?: string): GameState => {
  const uid = held(s, card), foe = enc(s).enemies[0]!.uid;
  const way = observe(game, s).legal.find((l) => l.action.t === "play" && l.action.card === uid && (l.action.target === null || l.action.target === foe) && (how === undefined || l.action.how === how));
  if (way === undefined) throw new Error(`no ${card} to play`);
  return after(s, way.action);
};
